"""What happens when many holders sell on the same day.

A fund of NGN 1,000m with 200 equal holders, all past the penalty window.
These are illustrations built on assumptions, not forecasts.
"""

from fractions import Fraction as F

from mmf_model import Fund

HOLDERS, EACH = 200, 5_000_000
SIZE = HOLDERS * EACH


def run(sellers_share, maker_share, liquid_share=F(30, 100)):
    f = Fund(liquid_share=liquid_share)
    for i in range(HOLDERS):
        f.verify(f"h{i}")
        f.subscribe(f"h{i}", EACH)
    f.fund_maker(F(SIZE) * maker_share)
    for _ in range(35):              # day 35 is a Monday
        f.next_day()
    sellers = int(HOLDERS * sellers_share)
    results = [f.sell_to_maker(f"h{i}", EACH) for i in range(sellers)]
    f.settle_sales()
    assert f.books_balance()
    filled = sum(r.filled for r in results)
    queued = sum(r.queued for r in results)
    cost = sum(r.filled * r.discount for r in results if r.filled)
    start = f.day
    while any(x.paid_on < 0 and x.holder != f.MAKER for x in f.queue) and f.day < start + 200:
        f.next_day()
    assert f.books_balance()
    mine = [x for x in f.queue if x.holder != f.MAKER]
    unpaid = sum(1 for x in mine if x.paid_on < 0)
    last = max((x.paid_on - start for x in mine if x.paid_on >= 0), default=0)
    return {
        "instant": float(filled / (filled + queued)) * 100,
        "discount": float(cost / filled) * 100 if filled else 0.0,
        "last_paid": last,
        "unpaid": unpaid,
    }


if __name__ == "__main__":
    print("| Holders selling | Maker cash | Fund cash at start | Share of each order paid at cut-off | "
          "Discount on that share | Rest paid after |")
    print("|---|---|---|---|---|---|")
    for label, sellers, maker, liquid in (
            ("Calm: 2%", F(2, 100), F(5, 100), F(30, 100)),
            ("Busy: 10%", F(10, 100), F(5, 100), F(30, 100)),
            ("Panic: 40%", F(40, 100), F(5, 100), F(30, 100)),
            ("Panic: 40%", F(40, 100), F(2, 100), F(30, 100)),
            ("Panic: 40%", F(40, 100), F(10, 100), F(30, 100)),
            ("Severe: 80%", F(80, 100), F(5, 100), F(10, 100))):
        r = run(sellers, maker, liquid)
        after = "nobody queued" if r["instant"] > 99.99 else (
            f"{r['last_paid']} days" if not r["unpaid"] else f"{r['unpaid']} still unpaid at 200 days")
        print(f"| {label} | {float(maker):.0%} of fund | {float(liquid):.0%} | "
              f"{r['instant']:.0f}% | {r['discount']:.2f}% | {after} |")
