"""Cross-check: run five scenarios on the Python reference model and write the numbers
the Solidity contracts must reproduce (contracts/test/conformance.json).

Then run:  cd contracts; forge test --match-contract Conformance -vv

Amounts are written as strings of whole numbers scaled by 1e18 (the contract's unit).
Dates are Python day numbers (day 0 is a Monday, like the contract test's day 361).
"""
import json
import os
import sys
from fractions import Fraction as F

sys.dont_write_bytecode = True
from mmf_model import Fund

WAD = 10 ** 18
out = {}


def put(key, value):
    out[key] = str(int(F(value) * WAD)) if isinstance(value, (F, int)) and key.startswith("amt_") else str(value)


def amt(key, value):
    out["amt_" + key] = str(int(F(value) * WAD))


def run(fund, days):
    for _ in range(days):
        fund.next_day()


def entitlement(fund, holder):
    """Everything the holder is owed in income right now, penalty share included."""
    supply = fund.supply()
    accrued = sum((lot.accrued for lot in fund.lots[holder]), F(0))
    pot = fund.penalty_pot * fund.balance(holder) / supply if supply > 0 else F(0)
    return fund.payable[holder] + accrued + pot


def fresh(*people):
    f = Fund()
    for p in people:
        f.verify(p)
    return f


# S1: the seller keeps the income she earned (Ada, 40 days, then Bola 50 days)
f = fresh("ada", "bola")
f.subscribe("ada", 100_000)
run(f, 40)
f.transfer("ada", "bola", 100_000)
amt("s1_ada_at_transfer", entitlement(f, "ada"))
run(f, 50)
amt("s1_ada_end", entitlement(f, "ada"))
amt("s1_bola_end", entitlement(f, "bola"))

# S2: penalty on redemption, shared with the holders who stay (day 10)
f = fresh("ada", "bola", "chidi")
f.subscribe("ada", 100_000)
f.subscribe("bola", 200_000)
f.subscribe("chidi", 700_000)
run(f, 10)
f.request_redemption("ada", 100_000)
amt("s2_ada", entitlement(f, "ada"))
amt("s2_bola", entitlement(f, "bola"))
amt("s2_chidi", entitlement(f, "chidi"))

# S3: market maker cash shared between two sellers
f = fresh("ada", "bola", "chidi")
f.subscribe("ada", 100_000)
f.subscribe("bola", 200_000)
f.subscribe("chidi", 700_000)
f.fund_maker(60_000)
run(f, 31)
oa = f.sell_to_maker("ada", 100_000, max_discount=F(1), queue_rest=True)
ob = f.sell_to_maker("bola", 200_000, max_discount=F(1), queue_rest=True)
f.close_day()
amt("s3_ada_filled", oa.filled)
amt("s3_bola_filled", ob.filled)
amt("s3_ada_queued", oa.queued)
amt("s3_bola_queued", ob.queued)
amt("s3_discount", oa.discount)
amt("s3_ada_cash", f.wallet["ada"])
amt("s3_bola_cash", f.wallet["bola"])
amt("s3_maker_cash_left", f.maker_cash)

# S4: one large day of redemption requests gets the same date
f = fresh("ada", "bola")
f.subscribe("ada", 300)
f.subscribe("bola", 700)
r0 = f.request_redemption("ada", 100)
f.next_day()
r1 = f.request_redemption("ada", 50)
r2 = f.request_redemption("bola", 200)
f.next_day()
out["s4_due_small"] = str(r0.due)
out["s4_due_large_ada"] = str(r1.due)
out["s4_due_large_bola"] = str(r2.due)

# S5: the fund is short of cash, so everyone who asked on the same day gets the same fraction
f = fresh("ada", "bola")
f.subscribe("ada", 500_000)
f.subscribe("bola", 500_000)
ra = f.request_redemption("ada", 400_000)
rb = f.request_redemption("bola", 400_000)
seen = {}
original = f._pay_due


def spy():
    before = (sum(f.wallet.values(), F(0)), f.liquid)
    original()
    if "liquid" not in seen and sum(f.wallet.values(), F(0)) > before[0]:
        seen["liquid"] = before[1]
        seen["ada"], seen["bola"] = f.wallet["ada"], f.wallet["bola"]


f._pay_due = spy
run(f, 20)
amt("s5_cash_before_paying", seen["liquid"])
amt("s5_ada_paid", seen["ada"])      # first payment day only
amt("s5_bola_paid", seen["bola"])
out["s5_due"] = str(ra.due)

path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "contracts", "test", "conformance.json")
with open(path, "w") as fh:
    json.dump(out, fh, indent=2, sort_keys=True)
print("wrote", path)
for k in sorted(out):
    v = out[k]
    print(f"{k:28s}", f"{int(v) / WAD:,.8f}" if k.startswith("amt_") else v)
