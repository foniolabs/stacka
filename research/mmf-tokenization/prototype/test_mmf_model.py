import unittest
from fractions import Fraction as F

from mmf_model import Fund, Rejected, Rules


def fund(*people, maker=0, **kw):
    f = Fund(**kw)
    for name in people:
        f.verify(name)
    if maker:
        f.fund_maker(maker)
    return f


def days(f, n):
    for _ in range(n):
        f.next_day()


class SellerKeepsIncome(unittest.TestCase):
    def test_ada_keeps_her_40_days(self):
        f = fund("ada", "bola")
        f.subscribe("ada", 100_000)
        days(f, 40)
        f.transfer("ada", "bola", 100_000)
        self.assertAlmostEqual(float(f.payable["ada"]), 1863.01, places=2)
        days(f, 50)
        f.distribute()
        self.assertAlmostEqual(float(f.wallet["ada"]), 1863.01, places=2)
        self.assertAlmostEqual(float(f.wallet["bola"]), 2328.77, places=2)
        self.assertTrue(f.books_balance())


class Penalty(unittest.TestCase):
    """Leaving early costs the same whichever door is used."""

    def leave_after(self, n, route):
        f = fund("ada", "bola", maker=200_000)
        f.subscribe("ada", 100_000)
        f.subscribe("bola", 900_000)
        days(f, n)
        if route == "redeem":
            f.request_redemption("ada", 100_000)
        elif route == "transfer":
            f.transfer("ada", "bola", 100_000)
        else:
            f.sell_to_maker("ada", 100_000)
            f.settle_sales()
        return f

    def test_same_penalty_on_all_three_routes(self):
        earned = F(100_000) * F(17, 100) * 10 / 365
        for route in ("redeem", "transfer", "maker"):
            with self.subTest(route=route):
                f = self.leave_after(10, route)
                self.assertAlmostEqual(float(f.penalty_pot), float(earned / 4), places=4)
                self.assertAlmostEqual(float(f.payable["ada"]), float(earned * 3 / 4), places=4)

    def test_no_penalty_from_day_30(self):
        for route in ("redeem", "transfer", "maker"):
            with self.subTest(route=route):
                self.assertEqual(self.leave_after(30, route).penalty_pot, 0)

    def test_receiver_clock_restarts(self):
        f = fund("ada", "bola")
        f.subscribe("ada", 100_000)
        days(f, 60)
        f.transfer("ada", "bola", 100_000)
        days(f, 5)
        f.request_redemption("bola", 100_000)
        self.assertGreater(f.penalty_pot, 0)


class Pause(unittest.TestCase):
    def test_stops_every_way_out_and_in(self):
        f = fund("ada", "bola", maker=50_000)
        f.subscribe("ada", 100_000)
        f.pause("bank default under review", 5, True, True)
        for action in (lambda: f.transfer("ada", "bola", 1),
                       lambda: f.sell_to_maker("ada", 1),
                       lambda: f.request_redemption("ada", 1),
                       lambda: f.subscribe("bola", 1)):
            self.assertRaises(Rejected, action)

    def test_needs_two_parties_a_reason_and_a_limit(self):
        f = fund()
        self.assertRaises(Rejected, f.pause, "x", 5, True, False)
        self.assertRaises(Rejected, f.pause, "  ", 5, True, True)
        self.assertRaises(Rejected, f.pause, "x", 11, True, True)

    def test_ends_by_itself_and_income_continues(self):
        f = fund("ada")
        f.subscribe("ada", 100_000)
        f.pause("review", 5, True, True)
        days(f, 7)
        self.assertFalse(f.paused)
        self.assertGreater(f.lots["ada"][0].accrued, 0)

    def test_accepted_requests_are_still_paid(self):
        f = fund("ada", "bola")
        f.subscribe("ada", 100_000)
        f.subscribe("bola", 900_000)
        f.request_redemption("ada", 100_000)
        f.pause("review", 10, True, True)
        days(f, 8)
        self.assertTrue(f.paused)
        self.assertEqual(f.wallet["ada"], 100_000)


class MakerRunsOut(unittest.TestCase):
    def setup_fund(self):
        f = fund("ada", "bola", maker=40_000)
        f.subscribe("ada", 100_000)
        f.subscribe("bola", 900_000)
        days(f, 31)
        return f

    def sell(self, f, name, units, **kw):
        order = f.sell_to_maker(name, units, **kw)
        f.settle_sales()
        return order

    def test_part_filled_rest_queued(self):
        f = self.setup_fund()
        o = self.sell(f, "ada", 100_000)
        self.assertLess(o.filled, 100_000)
        self.assertEqual(o.filled + o.queued, 100_000)
        self.assertLess(f.maker_cash, F(1, 100))
        days(f, 20)
        self.assertAlmostEqual(
            float(f.wallet["ada"]), float(o.filled * (1 - o.discount) + o.queued), places=4)

    def test_empty_maker_does_not_fail(self):
        f = self.setup_fund()
        self.sell(f, "ada", 100_000)
        o = self.sell(f, "bola", 1_000)
        self.assertEqual((o.filled, o.queued), (0, 1_000))

    def test_maker_refills_after_redeeming(self):
        f = self.setup_fund()
        self.sell(f, "ada", 100_000)
        days(f, 14)
        self.assertGreater(f.maker_cash, 39_000)

    def test_seller_can_refuse_the_price(self):
        f = self.setup_fund()
        o = self.sell(f, "ada", 100_000, max_discount=F(1, 1000), queue_rest=False)
        self.assertEqual((o.filled, o.kept), (0, 100_000))
        self.assertEqual(f.balance("ada"), 100_000)

    def test_price_worsens_as_cash_runs_down(self):
        f = self.setup_fund()
        first = f.maker_discount(1_000)
        self.sell(f, "ada", 30_000)
        self.assertGreater(f.maker_discount(1_000), first)
        self.assertLessEqual(f.maker_discount(10 ** 9), Rules().maker_max_discount)


class CashIsShared(unittest.TestCase):
    def setup_fund(self, maker=60_000):
        f = fund("ada", "bola", "chidi", maker=maker)
        f.subscribe("ada", 100_000)
        f.subscribe("bola", 200_000)
        f.subscribe("chidi", 700_000)
        days(f, 31)
        return f

    def test_same_fraction_and_price_whatever_the_order(self):
        results = []
        for first, second in (("ada", "bola"), ("bola", "ada")):
            f = self.setup_fund()
            size = {"ada": 100_000, "bola": 200_000}
            orders = {n: f.sell_to_maker(n, size[n]) for n in (first, second)}
            f.settle_sales()
            self.assertEqual(orders["ada"].discount, orders["bola"].discount)
            self.assertAlmostEqual(float(orders["bola"].filled / orders["ada"].filled), 2, places=6)
            results.append((orders["ada"].filled, orders["bola"].filled))
        self.assertEqual(results[0], results[1])

    def test_nothing_moves_before_the_cut_off(self):
        f = self.setup_fund()
        f.sell_to_maker("ada", 100_000)
        self.assertEqual((f.balance("ada"), f.wallet["ada"]), (100_000, 0))

    def test_ordered_units_cannot_be_used_twice(self):
        f = self.setup_fund()
        f.sell_to_maker("ada", 100_000)
        self.assertRaises(Rejected, f.transfer, "ada", "bola", 1)
        self.assertRaises(Rejected, f.request_redemption, "ada", 1)
        self.assertRaises(Rejected, f.sell_to_maker, "ada", 1)

    def test_pause_cancels_waiting_orders(self):
        f = self.setup_fund()
        o = f.sell_to_maker("ada", 100_000)
        f.pause("review", 5, True, True)
        f.next_day()
        self.assertEqual((o.status, f.balance("ada"), f.wallet["ada"]), ("cancelled", 100_000, 0))

    def test_one_seller_refusing_leaves_more_for_the_others(self):
        f = self.setup_fund()
        fussy = f.sell_to_maker("ada", 100_000, max_discount=0, queue_rest=False)
        other = f.sell_to_maker("bola", 200_000)
        f.settle_sales()
        self.assertEqual(fussy.filled, 0)
        self.assertGreater(other.filled, 59_000)

    def test_short_fund_cash_is_shared_too(self):
        f = fund("ada", "bola", liquid_share=F(1, 100), maturity_days=1000)
        f.subscribe("ada", 500_000)
        f.subscribe("bola", 500_000)
        f.request_redemption("ada", 400_000)
        f.request_redemption("bola", 400_000)
        days(f, 14)
        self.assertGreater(f.wallet["ada"], 0)
        self.assertLess(f.wallet["ada"], 400_000)
        self.assertEqual(f.wallet["ada"], f.wallet["bola"])
        self.assertTrue(f.books_balance())


class OtherGuards(unittest.TestCase):
    def test_unverified_cannot_receive(self):
        f = fund("ada")
        f.subscribe("ada", 100)
        self.assertRaises(Rejected, f.transfer, "ada", "stranger", 1)

    def test_cannot_sell_more_than_held_or_a_negative_amount(self):
        f = fund("ada", "bola", maker=100)
        f.subscribe("ada", 100)
        self.assertRaises(Rejected, f.transfer, "ada", "bola", 101)
        self.assertRaises(Rejected, f.sell_to_maker, "ada", -5)
        self.assertRaises(Rejected, f.request_redemption, "ada", 0)

    def test_large_redemption_takes_longer(self):
        f = fund("ada", "bola")
        f.subscribe("ada", 300)
        f.subscribe("bola", 700)
        small = f.request_redemption("ada", 100)
        f.close_day()
        self.assertEqual(small.due, 7)                    # 5 business days
        f.next_day()
        first = f.request_redemption("ada", 50)
        second = f.request_redemption("bola", 200)
        f.close_day()
        self.assertEqual(first.due, second.due)           # same day, same terms
        self.assertEqual(first.due, 15)                   # 10 business days


class BooksAlwaysBalance(unittest.TestCase):
    def test_through_a_mixed_month(self):
        people = [f"p{i}" for i in range(8)]
        f = fund(*people, maker=5_000)
        for p in people:
            f.subscribe(p, 10_000)
        for i in range(45):
            p, other = people[i % 8], people[(i + 3) % 8]
            if f.balance(p) >= 900:
                if i % 3 == 0:
                    f.transfer(p, other, 700)
                elif i % 3 == 1:
                    f.sell_to_maker(p, 900)
                else:
                    f.request_redemption(p, 400)
            f.next_day()
            self.assertTrue(f.books_balance(), f"day {i}")
        f.distribute()
        self.assertTrue(f.books_balance())


if __name__ == "__main__":
    unittest.main()
