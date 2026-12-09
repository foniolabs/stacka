"""Reference model of a tokenised money market fund with trading and safeguards.

Not a smart contract and not a product: it states the rules precisely so they can
be tested before they are written in Solidity. Money is rounded down to a hundred
millionth of a naira, the same figure moves on both sides so the books balance
exactly, one unit is worth NGN 1, and day 0 is a Monday.

Rules that are design choices (not found in any fund document) are marked CHOICE.
"""

from dataclasses import dataclass
from fractions import Fraction as F


GRID = 10 ** 8


def q(amount):
    """Round down to the money grid."""
    return F((amount.numerator * GRID) // amount.denominator, GRID)


class Rejected(Exception):
    """An action the rules do not allow."""


@dataclass
class Rules:
    annual_rate: F = F(17, 100)
    penalty_days: int = 30             # Legacy prospectus: 30 days
    penalty_rate: F = F(25, 100)       # Legacy prospectus: 25% of interest earned
    payment_business_days: int = 5     # Stanbic report: within five days
    large_redemption_share: F = F(25, 100)   # Stanbic report: 25% of net assets
    extended_business_days: int = 10   # CHOICE: the report only says "could exceed five days"
    max_pause_business_days: int = 10  # CHOICE: a pause ends by itself
    maker_base_discount: F = F(40, 10000)    # CHOICE: 0.33% funding cost plus a margin
    maker_slope: F = F(160, 10000)           # CHOICE: how fast the price worsens
    maker_max_discount: F = F(200, 10000)    # CHOICE: never worse than 2%


@dataclass
class Lot:
    units: F
    acquired: int
    accrued: F = F(0)


@dataclass
class Redemption:
    holder: str
    units: F
    requested: int
    due: int
    left: F = F(0)          # still to be paid
    paid_on: int = -1       # the day it was paid in full


@dataclass
class SellOrder:
    seller: str
    units: F
    max_discount: F
    queue_rest: bool
    filled: F = F(0)
    queued: F = F(0)
    kept: F = F(0)
    discount: F = None
    status: str = "waiting"     # waiting, settled or cancelled


class Fund:
    MAKER = "market-maker"

    def __init__(self, rules=None, liquid_share=F(30, 100), maturity_days=90):
        self.rules = rules or Rules()
        self.day = 0
        self.lots = {}          # holder -> list of Lot, oldest first
        self.verified = set()
        self.payable = {}       # income a holder has earned on units they no longer hold
        self.wallet = {}        # naira received by each holder
        self.queue = []         # redemption requests, oldest day first
        self.orders = []        # sell orders waiting for today's cut-off
        self.penalty_pot = F(0)
        self.liquid = F(0)      # fund cash available today
        self.locked = F(0)      # fund money still invested, maturing over time
        self.liquid_share = liquid_share     # CHOICE: share kept as cash
        self.maturity_days = maturity_days   # CHOICE: locked money matures evenly
        self.paused_until = -1
        self.pause_reason = ""
        self.paid_in = F(0)
        self.income_earned = F(0)
        self.maker_cash = F(0)
        self.maker_funding = F(0)
        self.verify(self.MAKER)

    # ---- people and balances ------------------------------------------------
    def verify(self, holder):
        self.verified.add(holder)
        self.lots.setdefault(holder, [])
        self.payable.setdefault(holder, F(0))
        self.wallet.setdefault(holder, F(0))

    def balance(self, holder):
        return sum((lot.units for lot in self.lots.get(holder, [])), F(0))

    def available(self, holder):
        """Units not already promised to a waiting sell order."""
        return self.balance(holder) - sum(
            (o.units for o in self.orders if o.seller == holder), F(0))

    def supply(self):
        return sum((self.balance(h) for h in self.lots), F(0))

    def subscribe(self, holder, naira):
        self._open()
        self._need_verified(holder)
        naira = F(naira)
        self._need_positive(naira)
        self.lots[holder].append(Lot(naira, self.day))
        self.paid_in += naira
        self.liquid += naira * self.liquid_share
        self.locked += naira * (1 - self.liquid_share)

    # ---- safeguard 1: the penalty follows every way out ----------------------
    def _take(self, holder, units):
        """Remove units oldest first. The leaver keeps the income earned on them,
        less the penalty if held for fewer than penalty_days. This runs for a
        redemption, a transfer and a market-maker sale alike. CHOICE."""
        units = F(units)
        self._need_positive(units)
        if units > self.available(holder):
            raise Rejected("not enough free units")
        left, penalty = units, F(0)
        while left > 0:
            lot = self.lots[holder][0]
            part = min(left, lot.units)
            share = lot.accrued if part == lot.units else q(lot.accrued * part / lot.units)
            earned = share
            if holder != self.MAKER and self.day - lot.acquired < self.rules.penalty_days:
                fee = q(earned * self.rules.penalty_rate)
                penalty += fee
                self.penalty_pot += fee
                earned -= fee
            self.payable[holder] += earned
            lot.accrued -= share
            lot.units -= part
            left -= part
            if lot.units == 0:
                self.lots[holder].pop(0)
        return penalty

    # ---- trading -------------------------------------------------------------
    def transfer(self, sender, receiver, units):
        self._open()
        self._need_verified(sender)
        self._need_verified(receiver)
        if sender == receiver:
            raise Rejected("cannot transfer to yourself")
        penalty = self._take(sender, units)
        self.lots[receiver].append(Lot(F(units), self.day))
        return penalty

    def fund_maker(self, naira):
        self.maker_cash += F(naira)
        self.maker_funding += F(naira)

    def maker_discount(self, units=0):
        """Average discount for buying `units` more. It rises as the maker's money
        turns into tokens. CHOICE."""
        r = self.rules
        stock = self.balance(self.MAKER) + sum(
            (x.left for x in self.queue if x.holder == self.MAKER), F(0))
        total = stock + self.maker_cash
        if total <= 0:
            return r.maker_max_discount
        before = stock / total
        after = min(F(1), (stock + F(units)) / total)
        curve = (before * before + before * after + after * after) / 3
        return q(min(r.maker_max_discount, r.maker_base_discount + r.maker_slope * curve))

    # ---- safeguard 3: the maker's cash is shared, and running out is handled ---
    def sell_to_maker(self, seller, units, max_discount=None, queue_rest=True):
        """Place a sell order. It settles at the day's cut-off together with every
        other order, so being first gives no advantage. The units are held until
        then. CHOICE."""
        self._open()
        self._need_verified(seller)
        units = F(units)
        self._need_positive(units)
        if units > self.available(seller):
            raise Rejected("not enough free units")
        limit = self.rules.maker_max_discount if max_discount is None else F(max_discount)
        order = SellOrder(seller, units, limit, queue_rest)
        self.orders.append(order)
        return order

    def settle_sales(self):
        """Everyone gets the same price and the same fraction of their order. What
        the maker cannot buy joins the redemption queue, or stays with the seller."""
        orders, self.orders = self.orders, []
        if not orders:
            return
        buyers = list(orders)
        while buyers:
            wanted = sum((o.units for o in buyers), F(0))
            fill = min(wanted, self.maker_cash)
            for _ in range(6):      # price and quantity depend on each other
                discount = self.maker_discount(fill)
                fill = min(wanted, q(self.maker_cash / (1 - discount)))
            still_in = [o for o in buyers if o.max_discount >= discount]
            if len(still_in) == len(buyers):
                break
            buyers = still_in
        if not buyers or fill < min(wanted, 1):
            fill = F(0)             # no dust trades below NGN 1
        for order in orders:
            if fill > 0 and order in buyers:
                order.filled = order.units if fill == wanted else q(order.units * fill / wanted)
            if order.filled > 0:
                order.discount = discount
                self._take(order.seller, order.filled)
                self.lots[self.MAKER].append(Lot(order.filled, self.day))
                cash = q(order.filled * (1 - discount))
                self.maker_cash -= cash
                self.wallet[order.seller] += cash
        for order in orders:
            rest = order.units - order.filled
            if rest > 0 and order.queue_rest:
                self.request_redemption(order.seller, rest)
                order.queued = rest
            order.kept = rest - order.queued
            order.status = "settled"

    # ---- redemption with the fund -------------------------------------------
    def request_redemption(self, holder, units):
        """Units are cancelled on request and stop earning. CHOICE: no fund
        document we read says what happens to units while payment is pending."""
        self._open()
        self._need_verified(holder)
        units = F(units)
        self._take(holder, units)
        request = Redemption(holder, units, self.day,
                             self._business_days_ahead(self.rules.payment_business_days),
                             left=units)
        self.queue.append(request)
        return request

    def _set_due_dates(self):
        """The large-redemption test uses the whole day's requests, so everyone
        who asked that day gets the same date. CHOICE."""
        today = [x for x in self.queue if x.requested == self.day]
        pending = sum((x.left for x in self.queue), F(0))
        if today and pending >= self.rules.large_redemption_share * (self.supply() + pending):
            due = self._business_days_ahead(self.rules.extended_business_days)
            for x in today:
                x.due = due

    def close_day(self):
        """The daily cut-off."""
        self.settle_sales()
        self._set_due_dates()

    def _pay_due(self):
        """Oldest day first. If cash is short, everyone who asked on the same day
        receives the same fraction."""
        due = [x for x in self.queue if x.left > 0 and x.due <= self.day]
        for requested in sorted({x.requested for x in due}):
            group = [x for x in due if x.requested == requested]
            need = sum((x.left for x in group), F(0))
            short = need > self.liquid
            ratio = self.liquid / need if short else F(1)
            for x in group:
                amount = q(x.left * ratio) if short else x.left
                x.left -= amount
                self.liquid -= amount
                if x.left == 0:
                    x.paid_on = self.day
                if x.holder == self.MAKER:
                    self.maker_cash += amount
                else:
                    self.wallet[x.holder] += amount
            if short:
                break

    # ---- safeguard 2: pause ---------------------------------------------------
    def pause(self, reason, business_days, manager_agrees, trustee_agrees):
        """Stops subscriptions, transfers, maker sales and new redemptions.
        Income keeps accruing and requests already accepted are still paid.
        Needs two parties, a stated reason and an end date. CHOICE."""
        if not (manager_agrees and trustee_agrees):
            raise Rejected("a pause needs both the manager and the trustee")
        if not reason.strip():
            raise Rejected("a pause needs a stated reason")
        if not 1 <= business_days <= self.rules.max_pause_business_days:
            raise Rejected("pause length outside the allowed range")
        self.paused_until = self._business_days_ahead(business_days)
        self.pause_reason = reason
        for order in self.orders:       # waiting orders are cancelled, units freed
            order.status, order.kept = "cancelled", order.units
        self.orders = []

    @property
    def paused(self):
        return self.day < self.paused_until

    def _open(self):
        if self.paused:
            raise Rejected("paused: " + self.pause_reason)

    # ---- time ------------------------------------------------------------------
    def next_day(self):
        self.close_day()
        daily = self.rules.annual_rate / 365
        for lots in self.lots.values():
            for lot in lots:
                gain = q(lot.units * daily)
                lot.accrued += gain
                self.income_earned += gain
                self.liquid += gain     # CHOICE: income arrives as cash each day
        self.day += 1
        maturing = q(self.locked / self.maturity_days)
        self.locked -= maturing
        self.liquid += maturing
        if self.day % 7 < 5:
            self._pay_due()
            # the maker turns the tokens it bought back into cash
            if self.balance(self.MAKER) > 0 and not self.paused:
                self.request_redemption(self.MAKER, self.balance(self.MAKER))

    def distribute(self):
        """Pay all earned income. Penalties go to the holders who stayed."""
        staying = self.supply()
        pot = self.penalty_pot if staying > 0 else F(0)
        paid, shared = F(0), F(0)
        for holder, lots in self.lots.items():
            amount = self.payable[holder] + sum((lot.accrued for lot in lots), F(0))
            if staying > 0:
                share = q(pot * self.balance(holder) / staying)
                amount += share
                shared += share
            for lot in lots:
                lot.accrued = F(0)
            self.payable[holder] = F(0)
            if holder == self.MAKER:
                self.maker_cash += amount
            else:
                self.wallet[holder] += amount
            paid += amount
        if paid > self.liquid:
            raise Rejected("fund does not have the cash to distribute")
        self.liquid -= paid
        self.penalty_pot -= shared
        return paid

    # ---- checks ----------------------------------------------------------------
    def owed(self):
        """Everything the fund still owes."""
        accrued = sum((lot.accrued for lots in self.lots.values() for lot in lots), F(0))
        pending = sum((x.left for x in self.queue), F(0))
        return (self.supply() + accrued + sum(self.payable.values(), F(0))
                + self.penalty_pot + pending)

    def books_balance(self):
        return self.liquid + self.locked == self.owed()

    def _business_days_ahead(self, count):
        day = self.day
        while count:
            day += 1
            if day % 7 < 5:
                count -= 1
        return day

    def _need_verified(self, holder):
        if holder not in self.verified:
            raise Rejected(f"{holder} is not a verified holder")

    @staticmethod
    def _need_positive(amount):
        if amount <= 0:
            raise Rejected("amount must be more than zero")
