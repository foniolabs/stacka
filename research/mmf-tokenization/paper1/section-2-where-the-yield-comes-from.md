# Section 2: Where the yield comes from and what the number means

Draft 1, 6 December 2026. Every claim has a source, a page and the exact wording in the claims log at the bottom. Anything not found in a source is marked **UNKNOWN**. Source IDs S1 to S3 continue from [Section 1](section-1-how-a-nigerian-mmf-works.md).

## The question this section answers

When a fund shows "16.6%", what has actually been earned, what will you receive, and when? Without that we cannot say what "tokenizing the return" means.

## New sources

| ID | Document | What it is |
|---|---|---|
| S4 | SEC Nigeria, *New Rules and Amendments*, 23 December 2019 (97-page PDF) | The collective investment scheme rules |
| S5 | Coronation Money Market Fund, *Frequently Asked Questions* (3 pages, undated) | A fund manager's plain-language description of how its yield works |
| D7 | SEC Nigeria weekly NAV files, 2026 | Our dataset, described in [data/README.md](../data/README.md) |

Files and hashes are in [sources/manifest.csv](../sources/manifest.csv).

## 1. The yield is a daily rate, quoted per year

S5 explains the arithmetic: "The returns in the Money Market Fund are calculated on a daily annualized yield basis." Its example: invest ₦1,000,000 at a 20% daily annualised yield and the first day accrues "547.95 (1,000,000 x 20% / 365)".

Check: 1,000,000 × 0.20 / 365 = 547.95. ✓

So the number is **not** what you earned over a year or since January. It is today's rate expressed as if it lasted a year. The fund adds up each day's accrual and, according to S5, the sum is "summed up at the end of every quarter" and paid out then, "either withdrawn as cash or recapitalized".

This matches what our dataset shows: the SEC's "weekly" and "year-to-date" yield columns are identical in 98.9% of fund-weeks. Both are the current annualised rate. The SEC file does not define them; S4 does not either (below).

**Is there an official formula?** We searched the SEC rules text (S4) for "yield" and found no formula. What we did find, in rule 452 as amended, is that if an advertisement shows past performance, "the basis for computing the rates of return/yield, and adjustments made (if any) shall be expressly indicated" (S4, p. 57). So each fund states its own basis. **UNKNOWN:** whether the SEC publishes a standard method elsewhere (for example in the weekly-file instructions).

## 2. What that means in naira

The latest weekly yield for the Stanbic IBTC fund is 16.57% (13 November 2026). On ₦100,000, our own arithmetic:

| Method | Result | Note |
|---|---|---|
| 30 days of daily accrual | ₦1,361.92 | 100,000 × 0.1657 × 30 / 365; this is how S5 describes it |
| One twelfth of the year | ₦1,380.83 | 100,000 × 0.1657 / 12; close, but not the same |
| 90 days, paid at quarter end | ₦4,086 | 100,000 × 0.1657 × 90 / 365 |
| Effective annual rate if monthly payouts are reinvested | 17.89% | (1 + 0.1657/12)^12 − 1 |
| Effective annual rate if reinvested daily | 18.02% | (1 + 0.1657/365)^365 − 1 |

All of this assumes the rate stays fixed, which it does not (section 4). So 16.57% on a quoted basis can become about 18% a year if you reinvest, and you do not receive "16.57% of ₦100,000 per year" unless the rate holds.

**"Monthly return."** Your brief mentioned monthly returns. The three documents here (S2, S3, S5) all describe **quarterly** payouts. The Stanbic report (S1, p. 34) says "total distributions paid in 2024 amounted to 101.9 billion" but the pages we read do not give the payment frequency. **UNKNOWN:** whether any Nigerian money market fund pays monthly. A monthly stream could be built by a token or platform from the daily accrual, but it is not what the documents describe.

## 3. Where the income comes from

For Stanbic in 2024 (S1, pp. 21 and 32), in ₦ billion:

| Item | ₦bn |
|---|---|
| Interest on money market investments | 109.12 |
| Interest on bonds | 0.46 |
| Interest from local banks | 0.36 |
| Other income, gains, impairment write-back | 0.37 |
| Total income | 110.30 |
| Management fee | −8.58 |
| Other expenses (custody, trustee, SEC fees, tax on fixed income and so on) | −4.16 |
| **Profit for the year** | **97.57** |

Check: 110.30 − 8.58 − 4.16 = 97.56; the report says 97.57. ✓ (rounding).

Our arithmetic, using the average of opening and closing net assets (₦582.7bn) as a rough denominator:

- Income before costs: 109.58 / 582.7 = **18.8%**.
- Fees and expenses: 12.73 / 582.7 = **2.2 percentage points**.
- Profit: 97.57 / 582.7 = **16.7%**.

The fund's own text reports an "effective yield of 20.98%p.a" at the close of 2024 (S1, p. 8). That is higher than our 16.7%, and the gap needs an explanation we do not have. Two possible causes, neither confirmed: (a) the yield is the **year-end rate**, and rates rose during 2024, while our figure averages a whole year; (b) the fund's net assets **doubled during 2024**, so the average of two year-end figures is a poor denominator. **UNKNOWN:** the monthly net assets needed to compute a proper time-weighted return.

**What to take from it.** The asset side earns interest from Treasury bills, bank placements and similar paper. Costs then come off (the 1.5% management fee in S1 and S3, plus other charges), and the result is shared among the unitholders. In Stanbic's 2024 numbers, costs took about 2.2 points out of an 18.8% gross yield.

## 4. What the 2026 SEC data says about the number

All figures from `mmf_weekly_2026.csv`. Week ending 13 November 2026, 51 funds:

| Measure | Value |
|---|---|
| Median yield | 17.16% |
| Weighted by fund size | 16.77% |
| Range across all 51 funds | 10.50% to 21.13% |
| Largest fund (Stanbic IBTC, ₦3.32tn, 406,212 holders) | 16.57% |

**Size.** Median yield by fund size (latest week): under ₦1bn 15.92% (5 funds); ₦1bn to 10bn 16.98% (21); ₦10bn to 100bn 17.51% (15); above ₦100bn 16.77% (10). There is no clean pattern in these buckets.

**The largest fund usually pays less than the middle.** Across the 46 weeks, Stanbic's yield was on average **1.08 percentage points below that week's median** (from 2.09 below to 0.08 above). On ₦1,000,000 that is about ₦10,800 a year. Possible reasons (cost, cash held, size): none tested. **UNKNOWN.**

**Leaders change.** For the 37 funds above ₦1bn in both 2 January and 13 November, the rank correlation of yields between the two dates is **0.45**. A fund that tops the list one month often does not stay there.

**Weekly movement.** For funds above ₦1bn, the median week-to-week change is 0.20 points; one week in twenty moves by more than 1.46 points.

**An outlier to check.** Coronation's yield rose from 16.19% to 20.38% across the year (mean 19.0%) while the sector median stayed near 17%. It is the third-highest fund above ₦1bn in the latest week, with ₦134bn. A real edge or a different basis? **UNKNOWN.**

**The ₦ unit price barely moves.** The SEC files list a bid and an offer price for every fund. They were equal in all 2,159 rows with prices. Stanbic's was ₦100.00 in all 46 weeks. Of the 51 funds, **only three** ever changed price (GTI 1.00, 1.01, 1.16; Nova Prime 1.00 to 1.01; Apel Wealth 11 to 100, which looks like a relabelling). So the return does not arrive through a rising price; it arrives as **distributions or extra units**. This closes an unknown from Section 1 in part: the published price for Stanbic is a flat ₦100.00, so our earlier inference of ₦0.998 per unit (claim 15) is **not supported by the published price**. The ₦1.59bn deficit in the accounts is real, but the price list does not reflect it.

## 5. What this means for the research question

Working notes, not conclusions.

- **The thing to tokenize is a stream, not a price.** Because unit prices stay flat, a token that copied only the unit price would carry no return. A faithful token has to either grow in balance, pay out, or be a claim on an accrued amount.
- **Quarterly, not monthly, is the documented norm.** A monthly-return product would be a design choice by the platform. It must be tested against how the fund actually pays.
- **A headline yield compares badly across funds.** Funds can use different bases (rule 452 only requires that the basis is stated). Any ranking of "highest yield" needs a common method. Our data cannot yet provide one.
- **A yield of 16.6% is a rate that moves.** Because leaders change and weekly yields move, a token advertised at a fixed rate would be a promise the fund does not make.

## Claims log

"Verified" means we read the wording on the page ourselves.

| # | Claim | Source and page | Exact wording | Status |
|---|---|---|---|---|
| 17 | Returns are a daily annualised rate | S5 p. 2 | "The returns in the Money Market Fund are calculated on a daily annualized yield basis." | Verified. Coronation's description only |
| 18 | Daily accrual = principal × rate / 365 | S5 p. 2 | "1,000,000 x 20% / 365" = 547.95 | Verified; our check matches |
| 19 | Interest summed and paid quarterly, cash or reinvested | S5 p. 2 | "summed up at the end of every quarter"; "pays out interest at the end of every quarter ... withdrawn as cash or recapitalized" | Verified |
| 20 | Quarterly dividends | S2 p. 19; S3 p. 16 | "pay 100% of its profit as dividends on quarterly basis"; "distributed periodically on a quarterly basis" | Verified |
| 21 | SEC rules require a stated basis for advertised yield, no formula found | S4 pp. 57 to 58 | "the basis for computing the rates of return/yield, and adjustments made (if any) shall be expressly indicated" | Verified. Absence of a formula is "not found in this document", not "does not exist" |
| 22 | Stanbic 2024 income and costs | S1 pp. 21, 32 | Interest on money market investments 109,120,603; management fees 8,578,927; operating expenses 4,155,413 (₦'000) | Verified from page image |
| 23 | Stanbic reported effective yield 20.98% | S1 p. 8 | "closed the year with an effective yield of 20.98%p.a" | Verified; does not reconcile with our 16.7% average-NAV figure |
| 24 | Distributions of ₦101.9bn in 2024 | S1 p. 34 | "total distributions paid in 2024 amounted to 101.9 billion" | Verified |
| 25 | WTD and YTD yield identical in 98.9% of rows | D7, our dataset | 2,135 of 2,159 rows | Our computation |
| 26 | Prices flat in the SEC files | D7, our dataset | Bid equals offer in 2,159 rows; three funds changed price | Our computation |
| 27 | Largest fund averages 1.08 points below the weekly median | D7, our dataset | 46 weeks, range −2.09 to +0.08 | Our computation |
| 28 | Rank correlation of yield, Jan vs Nov, 0.45 | D7, our dataset | 37 funds above ₦1bn | Our computation |

## Unknowns to close

8. A standard SEC method for the weekly yield columns.
9. Payment frequency of Stanbic's distributions, and whether any fund pays monthly.
10. Why Stanbic's reported 20.98% effective yield exceeds the 16.7% our arithmetic gives.
11. Why the largest fund averages about one point below the median.
12. Coronation's rising yield: real, or a different basis.
13. Whether three funds (S5, S2, S3) are typical of how funds describe their yield.

## Your turn

Questions follow as multiple choice, as you asked.

## Your answers, 6 December 2026

| Question | Your answer | Result |
|---|---|---|
| Q1: earnings on ₦100,000 for 30 days at 16.57% | About ₦16,570 | Incorrect. 16.57% is a yearly rate. Correct is about ₦1,362 (100,000 × 0.1657 × 30 / 365) |
| Q2: how does the return reach you when the price is flat? | "It never reaches you" | Incorrect. Income arrives as payouts or extra units; each unit keeps the same price |
| Q3: what does 16.57% mean? | "What the fund has earned since January" | Incorrect. It is today's rate shown as if it lasted a year |

Pattern: the "annualised versus actual" idea was answered correctly earlier in the course (lesson 2) but slipped here, as it did with the 24% over six months example. Treat as the main gap to fix. Section 2 is not marked as understood until a re-test passes.

## Re-test, 6 December 2026

| Question | Your answer | Result |
|---|---|---|
| Q1: 21% for 45 days on ₦200,000 | About ₦5,180 | Correct (200,000 × 0.21 × 45 / 365 = ₦5,178) |
| Q2: Fund A 21% against Fund B 17% | "Higher rate today, not necessarily more since January" | Correct |
| Q3: 2,000 units become 2,080 at a flat ₦100 | ₦208,000; income arrived as 80 new units | Correct |

Section 2 is now marked as understood. The first-attempt errors above are kept as a record.
