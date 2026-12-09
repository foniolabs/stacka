# Section 3: What can go wrong

Draft 1, 6 December 2026. Every claim has a source, a page and the exact wording in the claims log at the bottom. Anything not found in a source is marked **UNKNOWN**. Source IDs continue from [Section 1](section-1-how-a-nigerian-mmf-works.md) and [Section 2](section-2-where-the-yield-comes-from.md).

## The question this section answers

The third part of the research question asks whether tokenizing units can happen "without increasing run risk". To answer it we first need to know what the risks already are in an ordinary fund, how large they look in the data, and what protections the fund has today.

## New sources

| ID | Document | What it is |
|---|---|---|
| S6 | KPMG in Nigeria, *SEC Mark-to-Market Reform*, October 2025 (web page) | A professional-services summary of the SEC approval. Secondary source |
| S7 | Blueprint Newspapers, "SEC overhauls fixed-income fund valuation" | News report. Secondary |
| S8 | The Whistler, "SEC Orders Two-Year Transition To Market-Based Bond Valuation", 22 Sep 2025 | News report. Secondary |
| D7 | SEC weekly NAV files, 2026 | Our dataset |

**We have not read the SEC's own circular.** Our search did not find it. S6 to S8 agree with each other, but they are not the rule itself. Saved copies and hashes are in [sources/manifest.csv](../sources/manifest.csv).

## 1. Credit risk: the borrower does not repay

**What the documents say.** The Norrenberger draft lists the risk as one where "an asset/security in which the Fund Manager may invest becomes unable to make returns or interest as at when due", and adds "the fund manager offers no guarantee that the ratings of the issuer of the instrument will remain the same" (S3, p. 19).

**What Stanbic reported.** Its ratings table for 31 December 2024 (S1, p. 29, read from the page image) shows exposure as a share of total fixed income instruments:

| Rating | 2024 | 2023 |
|---|---|---|
| AAA | 35.00% | 27.78% |
| AA | 0.00% | 0.91% |
| A | 26.00% | 19.56% |
| BBB | 39.00% | 47.06% |
| B | 0.00% | 4.69% |

The report says "only treasury bills and Federal Government of Nigeria bonds were classified under the AAA rating category" (p. 30). So **about 65% of the fixed income exposure in 2024 was rated A or BBB, not government risk**, and 39% was at BBB, the lowest investment-grade band. In 2023 4.69% was rated B, below investment grade. **UNKNOWN:** whether these are national-scale or international-scale ratings (they differ a great deal), and what the "total" in the table includes (the report does not say whether bank placements are inside it).

**What the fund has set aside for losses.** The impairment allowance at 31 December 2024 was ₦39.4 million (S1, p. 32), about 0.005% of total assets of ₦791.1bn. The report states that "all financial assets of the Fund are neither past due nor impaired" (p. 30).

**An illustration, not data.** At a 17% yield, a week of income is about 0.33% of net assets (17% × 7 / 365). If a default wiped out 1% of the fund's assets, it would take about **3 weeks of income** to earn that back. A 10% loss would take about 31 weeks. Because the unit price is held fixed (Section 2), unit holders do not see this until the fund writes the loss down. **That is the credit risk question in one line: who bears a loss first, the people who leave early or the people who stay?**

## 2. Interest-rate risk: market prices move against the fund

S1 (p. 29) gives its own estimate: "a 1% rise in interest rate, with all other variables remaining constant, would lead to a drop in net asset value by about N4.73bn."

Our arithmetic:

- That is **0.60%** of net assets of ₦784.4bn: about **1.8 weeks of income** at 17%.
- Against the ₦418.3bn of investment securities, it is **1.13%** per 1% rise, implying a "duration" of about 1.1 years.

**A tension worth a question.** A duration above one year is long for a fund that holds paper of up to 364 days, and S3 says "the weighted average maturity of the portfolio assets shall not exceed 90 days" (p. 15). S3 is another fund's draft, not a rule we have verified. **UNKNOWN:** how Stanbic computed its sensitivity, and which rule applies. We should ask the manager, not guess.

## 3. The valuation rule is changing

On 22 September 2025 the SEC approved a two-year transition to mark-to-market valuation for fixed income securities held by collective investment schemes (S6). The reported terms:

- New purchases are valued "at market price immediately" (S6).
- For existing holdings, the permitted ratio of market value to amortised cost "is relaxed from 70:30 to 50:50" during the transition (S6; S8 words it as a "flexible 50:50 balance").
- "By 2027, full adoption is expected, with all fixed income securities required to be measured at fair value" (S6). S7 says legacy portfolios "will gradually transition until September 2027".
- Managers had to send implementation plans to the SEC by 2 October 2025 (S6, S8).

**Does it apply to money market funds?** The three articles speak of "fixed income securities held by collective investment schemes" and "fixed-income funds". None mentions money market funds by name. **UNKNOWN.**

**What the 2026 data shows.** Fund prices stay flat in the SEC weekly files: only 3 of the 51 funds ever changed price in 2026 (Section 2). Either money market funds fall outside the change, or the change is not yet visible in their published prices. We cannot tell which.

**Why it matters for tokens.** If prices begin to move, a token's value could drop on a bad day, and holders would see it. A fixed price conceals losses and also removes a signal that makes people run. A moving price does the reverse.

## 4. Run risk: many holders leave at once

**The protections that exist today** (from the documents):

| Protection | Source | What it does |
|---|---|---|
| Payment delay: up to five business days | S1 p. 30; S2 p. 6; S3 p. 16 | Gives the manager time to raise cash |
| 25% rule: a request of "up to 25% of the Net Asset Value" may take longer | S1 p. 33 | Slows large exits |
| Power to suspend | S1 p. 33 | "the Fund also has the ability to suspend redemptions" |
| Early-exit penalty | S2 p. 6 (25% of interest if within 30 days); S3 p. 16 (20% of accrued dividend if within 180 days) | Discourages quick exits |
| Cut-off time | S3 p. 17 | Orders after 4:00 pm get the next day's price |

**What happens to each when a token can be sold to someone else:**

- The **penalty** applies to the fund's units. A buyer on a market would not pay it, so the deterrent could disappear unless the token carries it. 
- The **delay and the 25% rule** apply to redemption from the fund, not to a sale to another person.
- The **suspension power** is the fund's. Whether a token on an open market can be paused is a design question (Section 1, question 3).

These are our reading of the documents, not tested claims.

**What the 2026 SEC data shows.** From `mmf_weekly_2026.csv`:

| Measure | Result |
|---|---|
| Largest fund (Stanbic), weekly change in net assets | Fell in 2 of 45 weeks; worst −0.30%; median +0.70% |
| Ten largest funds combined, weekly change | Worst −0.41%; median +0.77% |
| Funds of ₦1bn or more: weekly falls of 5% or more | 51 of 1,864 fund-weeks (2.7%) |
| Falls of 5% or more where holder counts also fell | Only 12% of those 51; median holder change in those weeks was +0.81% |
| Worst four-week fall among funds above ₦100bn at the start | EDC Money Market Fund Class A, −15.2% (to 13 Nov 2026); next worst −6.4% (Meristem) |
| Falls of 5% or more that regained at least half the drop the next week | 14 of 49 |

**How to read this.** We see **no sector-wide run in 2026**, and the largest fund has been growing. We do see large single-fund falls, mostly from smaller funds. But **a fall in a fund's value is not the same as withdrawals**: it can also be a payout of income to investors, a switch of one big client, or a reporting change (see "Limits" in the [dataset README](../data/README.md)). Two clues:

- In the 51 big falls, the number of investors usually did **not** fall, which fits a few large investors leaving or a payout, not a crowd leaving.
- Payouts of income are quarterly in the documents we read (about 4.2% of net assets at 17%: 17% × 91 / 365). Only 11% of the gaps between a fund's repeated falls of 2% or more were about a quarter long, so quarterly payouts do not explain most of the falls.

**UNKNOWN:** the cause of any particular fall. This needs fund-level cash-flow data, not weekly values.

**The framework we are using.** The Fed paper and the BIS bulletin in [01-literature.md](../01-literature.md) (A2, A4) name features that make a product run-prone: liquidity transformation, threshold effects, moneyness, contagion and reactive investors. We have not yet added page numbers to the claims log for these; that is a task for the paper's text. Applied here: a fund that promises daily cash from assets that settle in days has liquidity transformation, a fixed price creates a threshold effect, and a token that trades all day makes investors more reactive.

## 5. What this means for the research question

Working notes, not conclusions.

1. **The risks come before the token.** Credit, rate and valuation risks sit in the fund. Tokenizing does not remove or create them. It changes who finds out, and how fast.
2. **Run risk is the one a token can change.** Today the exits are slowed by forms, cut-offs, five-day payment and penalties. A token that trades all day removes most of that friction. Whether that makes the fund safer or less safe is **the paper's central empirical question**.
3. **The data to test it is thin.** 2026 shows no run, so it cannot show how a fund and a token market behave in one. A simulation (Paper 2 in the README) would need to use stress levels from outside this year.
4. **A design option: pass the protections through.** A token could carry the penalty, the 25% rule or a pause, but each of these has a cost to the holder and a legal question.

## Claims log

"Verified" means we read the wording on the page ourselves.

| # | Claim | Source and page | Exact wording | Status |
|---|---|---|---|---|
| 29 | Credit risk described | S3 p. 19 | "becomes unable to make returns or interest as at when due"; "no guarantee that the ratings of the issuer of the instrument will remain the same" | Verified. S3 is an undated template |
| 30 | Stanbic rating mix, 2024 | S1 p. 29 | AAA 35.00%; A 26.00%; BBB 39.00% (2023: AAA 27.78%, AA 0.91%, A 19.56%, BBB 47.06%, B 4.69%) | Verified from page image |
| 31 | Only T-bills and FGN bonds are AAA | S1 p. 30 | "only treasury bills and Federal Government of Nigeria bonds were classified under the AAA rating category" | Verified |
| 32 | Impairment allowance ₦39.4m | S1 p. 32 | "ECL impairment allowance (39,401)" (₦'000) | Verified from page image |
| 33 | Nothing past due | S1 p. 30 | "All financial assets of the Fund are neither past due nor impaired" | Verified |
| 34 | Rate sensitivity: 1% rise = −₦4.73bn | S1 p. 29 | "a 1% rise in interest rate ... would lead to a drop in net asset value by about N4.73bn" | Verified |
| 35 | 90-day average maturity rule | S3 p. 15 | "weighted average maturity of the portfolio assets shall not exceed 90 days" | Verified for S3 only; not tested against Stanbic |
| 36 | SEC mark-to-market approval, 22 Sep 2025, two-year transition | S6; S8 | "On 22 September 2025, the Securities and Exchange Commission of Nigeria (SEC) approved a two-year transition to mark-to-market (MTM) valuation for fixed income securities held by collective investment schemes" | Verified in the article. **Circular not read** |
| 37 | New purchases at market immediately; 70:30 relaxed to 50:50 | S6; S8 | "all new fixed income securities purchases to be valued at market price immediately"; "relaxed from 70:30 to 50:50" | Verified in the article. **Circular not read** |
| 38 | Full adoption by 2027 | S6; S7 | "By 2027, full adoption is expected"; "until September 2027" | Verified in the articles |
| 39 | Suspension and 25% rule | S1 p. 33 | "the Fund also has the ability to suspend redemptions"; "except where the cash redemption request is up to 25% of the Net Asset Value of the Fund" | Verified |
| 40 | Early-exit penalties | S2 p. 6; S3 p. 16 | 25% of interest earned within 30 days; 20% of accrued dividend within 180 days | Verified |
| 41 | Weekly changes of the largest funds in 2026 | D7, our dataset | Stanbic: 2 falls in 45 weeks, worst −0.30%. Top ten combined worst −0.41% | Our computation |
| 42 | Large falls and holder counts | D7, our dataset | 51 falls of 5% or more in 1,864 fund-weeks; holders fell in 12% of them | Our computation |
| 43 | Falls are not mainly quarterly payouts | D7, our dataset | 11% of 123 gaps between repeated falls were 77 to 105 days | Our computation; weak test, payout dates may vary |
| 44 | Worst four-week fall, funds above ₦100bn | D7, our dataset | EDC Class A −15.2% to 13 Nov 2026; next −6.4% | Our computation |

## Unknowns to close

14. The SEC's own mark-to-market circular, and whether it covers money market funds.
15. Whether Stanbic's ratings are national-scale or international-scale, and what the table includes.
16. How Stanbic's ₦4.73bn sensitivity was computed, and the real maturity profile (the implied duration looks long).
17. The reasons behind particular large falls (payouts, one big client, or a crowd). Needs fund-level data.
18. How funds behaved in a past stress. 2026 has none, so earlier years or other markets are needed.
19. Which of the existing protections could legally and practically pass through to a token.

## Your turn

Questions follow as multiple choice, as before.

## Your answers, 7 December 2026

| Question | Your answer | Result |
|---|---|---|
| Q1: weeks of income to earn back a 2% loss | About 6 weeks | Correct (2 / 0.33 ≈ 6) |
| Q2: what a one-week 8% fall in fund value tells us | "The fund lost 8% on its investments" | Incorrect. Fund value also falls when investors withdraw or income is paid out. The weekly data cannot tell these apart |
| Q3: what happens to an early-exit penalty when the token trades | "A buyer on the market would not pay it, so the deterrent could vanish" | Correct |

Section 3 is not marked as understood until Q2 is re-tested.

## Re-test, 7 December 2026

| Question | Your answer | Result |
|---|---|---|
| A fund shrinks 10% and only weekly size is known: what is safe to say? | "The fund got 10% smaller; the cause is not known" | Correct |
| A pension firm withdraws ₦2bn and investments repay in full: what happens to your ₦100,000? | It stays ₦100,000 | Correct |
| What evidence separates a loss from a withdrawal? | The fund's records of money in, money out and losses | Correct |

Section 3 is now marked as understood. The first-attempt error above is kept as a record.
