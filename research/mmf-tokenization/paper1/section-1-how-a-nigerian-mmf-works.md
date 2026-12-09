# Section 1: How a Nigerian money market fund works

Draft 1, 6 December 2026. Every claim has a source, a page and the exact wording in the claims log at the bottom. Anything not found in a source is marked **UNKNOWN**.

## The question this section answers

Before we can ask whether tokenizing a fund's units widens access, improves liquidity or adds run risk, we have to know what a unit is, what stands behind it, and how a person gets their money out. This section answers that from fund documents, not from articles.

## Sources used

| ID | Document | What it is |
|---|---|---|
| S1 | Stanbic IBTC Money Market Fund, *Annual Report for the Year Ended 31 December 2024* (audited statements, approved by the trustee 28 March 2025) | A real, audited report from the largest fund in the country |
| S2 | Legacy Money Market Fund, *Prospectus*, dated 26 November 2018 | A real offer document (this fund is now run by FCMB Asset Management; the SEC weekly files show it renamed in April 2026) |
| S3 | Norrenberger Money Market Fund, *Prospectus* (PDF published July 2025) | **Caution:** its dates are still blank placeholders (`[Day] [Month], 2021`), so treat it as a template or draft offer document, not proof of a launched fund |

Files and SHA-256 hashes are in [sources/manifest.csv](../sources/manifest.csv). The raw PDFs are not committed; re-download them from the links in the manifest.

## 1. What you own when you hold a unit

You own a share of a pot. The fund (a **unit trust**) holds money market assets, and each unit is a slice of that pot. S1 says the units "entitle the holder to a pro rata share of the Fund's net assets in the event of the Fund's liquidation" (p. 27) and that holders have "the right to require redemption for cash at a value proportionate to the investor's share in the Fund's net assets" (p. 27).

Four parties hold the structure together:

| Party | Job | Example in S1 |
|---|---|---|
| Fund manager | Chooses the investments | Stanbic IBTC Asset Management |
| Trustee | Protects unitholders; checks the manager follows the rules | FBNQuest Trustees (p. 3) |
| Custodian | Holds the assets and cash | UBA Global Investor Services (p. 30) |
| Registrar | Keeps the list of who owns what | Named in S2 and S3; not named in S1's pages we read |

In a Norrenberger-style document the register is the legal record: "Unitholders will be issued with Unit Statements, which shall constitute evidence of title" (S3, p. 18). **For tokenization this is the key fact:** today, ownership lives on a register kept by the registrar. A token would have to be tied legally to that register.

## 2. What the fund owns

At 31 December 2024 (S1, pp. 20 and 32), in ₦ billion:

| Item | ₦bn | Share of total assets |
|---|---|---|
| Placements with banks | 349.9 | 44.2% |
| Cash at bank | 23.0 | 2.9% |
| Money market investments (Treasury bills, commercial paper and similar) | 413.3 | 52.2% |
| Bonds | 5.1 | 0.6% |
| Impairment allowance | −0.04 | |
| **Total assets** | **791.1** | |
| Payables | −6.8 | |
| **Net assets attributable to unitholders** | **784.4** | |

The manager describes the mix as "Nigerian Treasury Bills, short-term FGN Bonds, Fixed Deposits and Commercial papers" (S1, p. 8). The report says "only treasury bills and Federal Government of Nigeria bonds were classified under the AAA rating category" (p. 30), so the rest, including most bank placements, carries bank credit risk, not government risk.

**Rules on what a fund may hold** (S3, p. 15): only instruments with "a term to maturity of not greater than 366 days at the time of issuance", and "the weighted average maturity of the portfolio assets shall not exceed 90 days". S2 (p. 6) allows treasury bills at 25 to 100% of the fund, other money market instruments 0 to 75%, and cash 0 to 5%.

## 3. The price of a unit

Two prospectuses describe a **fixed price of ₦1.00** per unit:

- S2 (p. 13): "The Fund Manager and Trustee shall ensure a stable NAV per unit or ANAV of the Fund of N1.00 is determined on the basis of the amortised cost method." It adds: "the value per unit will always be maintained at N1.00 per unit."
- S3 (p. 16 to 17) uses units of ₦100 and values the fund as "total value of current investments" plus cash and undistributed income, less liabilities, divided by units.

So the unit price does not move; the income you earn arrives either as new units or as cash dividends. S3 says income is distributed "on a quarterly basis" with a choice of cash or reinvestment (p. 16). S2 says it pays "100% of its profit as dividends on quarterly basis" (p. 19). The SEC weekly files show a *rate*, so what you earn is not read from the price.

**Amortised cost** means an asset is carried at what you paid plus the interest accrued each day, so value rises smoothly and does not fall when market rates move. S1 says the fund's bills and money market placements are "held to collect contractual cash flow" and measured at amortised cost (p. 25).

**A puzzle for later.** S1 shows unitholders' capital "at par" of ₦785.95bn and retained earnings of **minus** ₦1.59bn (p. 20). If units are valued at ₦1 par, net assets per unit were then about ₦784.36bn / ₦785.95bn = **₦0.998**. This is our own inference. It depends on the number of units equalling the par amount, which the report does not state in the pages we read. **UNKNOWN: the published unit price at 31 December 2024.** The SEC weekly files give bid and offer prices, so we can check this.

## 4. How you get money out

What the documents say about redemption:

| Term | S1 Stanbic (audited report) | S2 Legacy (2018) | S3 Norrenberger (draft) |
|---|---|---|---|
| Frequency | "daily creation and cancellation of units" (p. 30) | "at any time after allotment" (p. 6) | "on any Business Day" (p. 16) |
| Payment time | "contractual obligation to redeem within five days" (p. 30) | "within five (5) Business Days" (p. 6) | "within 5 (five) Business Days" (p. 16) |
| Price used | not stated in the pages read | "prevailing Net Asset Value" (p. 6) | "Bid Price" on the day the form is lodged; after 4:00 pm, the next business day (p. 17) |
| Early-exit penalty | not stated in the pages read | 25% of interest earned if within 30 days (p. 6) | 20% of accrued dividend if within 180 days (p. 16) |
| Large withdrawals | A request "up to 25% of the Net Asset Value" may take longer; the fund "has the ability to suspend redemptions" in "extraordinary circumstances" (p. 33) | not stated in the pages read | not stated in the pages read |

Two things stand out.

1. **"Daily" does not mean "instant".** Redemption is a request on a form that is paid in up to five business days.
2. **Redemption can be paused.** S1 says the manager can suspend redemptions if it is "in the best interest of all unitholders" (p. 33). In plain words, the right to get cash back is strong but not unconditional. A token that trades instantly would offer something the underlying unit does not.

## 5. How big a test this has already had

S1 reports in ₦ billion for 2024 (p. 33):

| Item | ₦bn |
|---|---|
| Net assets, 1 Jan 2024 | 381.0 |
| Profit | +97.6 |
| Subscriptions (money in) | +979.9 |
| Redemptions (money out) | −572.2 |
| Distributions | −101.9 |
| Net assets, 31 Dec 2024 | 784.4 |

Check: 381.0 + 97.6 + 979.9 − 572.2 − 101.9 = 784.4. The report adds up.

Our own arithmetic:

- Redemptions were **150% of the opening net assets** (572.2 / 381.0). Against the average of opening and closing size (582.7), they were 98%.
- Per business day, roughly ₦2.3bn went out, or **0.3% of year-end net assets** (572.2 / 250 business days; the 250 is our assumption, not from the report).
- The fund held cash and bank placements of ₦372.8bn, **47.5% of net assets**. The 25% threshold in the report is ₦196bn. That is a liquidity cushion on paper. **UNKNOWN:** when the bank placements mature, and whether they can be broken early.
- Management fee ₦8.58bn on average assets of ₦582.7bn is 1.47%, close to the stated 1.5% (pp. 32, 34). So the fund's own numbers hang together on this point.

The report also claims investors "are held by unitholders on a medium- or long-term basis, that is, greater than one year" (p. 30), while redemptions in 2024 equalled about the whole average fund. Both can be true (new money that arrived in 2024 may have left in 2024), but **the report does not tell us how long money stayed in**. This matters for run risk. It cannot be settled from the annual report.

## 6. How rates affect the fund

S1 (p. 29) says that "a 1% rise in interest rate, with all other variables remaining constant, would lead to a drop in net asset value by about N4.73bn". That is 0.60% of net assets. A fund valued at a fixed ₦1 is hiding this; a mark-to-market rule would show it. The SEC has approved a two-year transition to mark-to-market for these funds (KPMG, see 01-literature.md D3). **The Stanbic report does not say that the transition applied to the 2024 accounts.** We still need the SEC circular itself.

## 7. What this means for the research question

These are working notes, not conclusions.

- **Access.** The minimum for S1 is **UNKNOWN**. S2 required 1,000 units (₦1,000) and S3 requires 50 units of ₦100 (₦5,000). So access is already low in naira terms; the barrier for many people is the process (forms, bank accounts), not the size.
- **Liquidity.** The unit already has a daily price and a five-day cash-out. A token gives a faster second route only if someone (a market maker or the fund) buys it back at once.
- **Run risk.** The fund can pause redemptions; a token on an open market cannot be paused by the manager in the same way. Whether that is better or worse for unitholders is the paper's real question.

## Claims log

Rule: no source, no claim. "Verified" means we read the wording on the page ourselves.

| # | Claim | Source and page | Exact wording | Status |
|---|---|---|---|---|
| 1 | Units give a pro rata share of net assets | S1 p. 27 | "it entitles the holder to a pro rata share of the Fund's net assets in the event of the Fund's liquidation" | Verified |
| 2 | Trustee and custodian named | S1 pp. 3, 30 | "FBNQuest Trustees Limited"; "custodian, UBA Global Investor Services" | Verified |
| 3 | Asset mix at 31 Dec 2024 | S1 pp. 20, 32 | Placements with banks 349,875,445; money market 413,267,085; cash at bank 22,955,919 (₦'000) | Verified from page image |
| 4 | Only T-bills and FGN bonds rated AAA | S1 p. 30 | "only treasury bills and Federal Government of Nigeria bonds were classified under the AAA rating category" | Verified |
| 5 | Redemption paid within five days; may exceed at 25% | S1 p. 30 | "contractual obligation to redeem within five days of the redemption requests. However, where a significant proportion (25%) of the Fund is being redeemed, the redemption process could exceed five days" | Verified |
| 6 | Redemptions can be suspended | S1 p. 33 | "the Fund also has the ability to suspend redemptions if this is deemed to be in the best interest of all unitholders" | Verified |
| 7 | 100% of assets liquidate within five days | S1 p. 30 | "investing 100% of its net assets in securities with an expected liquidation period within five days" | Verified as the manager's claim. **Not independently tested.** 44% of assets are bank placements |
| 8 | 2024 flows (subscriptions, redemptions, distributions) | S1 p. 33 | 979,893,000; (572,225,601); (101,854,968) (₦'000) | Verified; reconciles |
| 9 | 1% rate rise cuts NAV by ₦4.73bn | S1 p. 29 | "a 1% rise in interest rate ... would lead to a drop in net asset value by about N4.73bn" | Verified |
| 10 | Stable ₦1.00 unit price by amortised cost (Legacy) | S2 p. 13 | "a stable NAV per unit or ANAV of the Fund of N1.00 is determined on the basis of the amortised cost method" | Verified |
| 11 | 366-day maximum maturity, 90-day average | S3 p. 15 | "term to maturity of not greater than 366 days"; "weighted average maturity ... shall not exceed 90 days" | Verified. S3 is an undated template |
| 12 | Redemption price and 4:00 pm cut-off | S3 p. 17 | "Bid price published by the Fund Manager on the day of the lodgement"; "after 4:00 pm, the redemption price for the following business day shall apply" | Verified. S3 is an undated template |
| 13 | Early-redemption penalties | S2 p. 6; S3 p. 16 | 25% of interest earned within 30 days; 20% of accrued dividend within 180 days | Verified |
| 14 | Unit statements are evidence of title | S3 p. 18 | "Unit Statements, which shall constitute evidence of title" | Verified |
| 15 | Stanbic net assets per unit about ₦0.998 | Our inference from S1 p. 20 | 784,362,995 / 785,952,914 | **Inference. Check against SEC unit price** |
| 16 | Management fee about 1.47% of average assets | S1 pp. 32, 34 | 8,578,927 / average of 380,975,998 and 784,362,995; stated rate "1.5%" | Our arithmetic; matches |

## Unknowns to close

1. Stanbic fund's minimum investment, redemption price rule and any early-exit penalty. Needs the offer document or fund page. The fund page and redemption terms exist online but we have not opened them.
2. Maturity profile of the ₦349.9bn bank placements.
3. Unit price at year end, from the SEC weekly files (columns `bid_price_ngn`, `offer_price_ngn`).
4. The SEC circular on mark-to-market, to confirm dates and scope.
5. How long money stays in the fund (holding periods). Possibly never published.
6. Whether Section 1's three funds are typical. Three documents are an example, not a survey.

## Your turn

Before we go on to Section 2, answer these in your own words so I can see where my explanation failed:

1. If you hold 10,000 units of a ₦1 fund and the fund manager says "redemption within five business days", what do you actually have between asking and being paid? Is it units, cash or something else?
2. Almost half of the Stanbic fund's assets are bank placements, not Treasury bills. Why might that matter to someone who wants to buy and sell tokens all day?
3. The fund can suspend redemptions. Should a tokenized version be able to pause trading too? Give one reason on each side.

## Your answers, 6 December 2026

| Question | Your answer | Result |
|---|---|---|
| Q1: what do you hold while a redemption is pending? | "Nothing" | Not quite. You hold a claim for cash. Whether the units are cancelled on request or on payment is **UNKNOWN** in all three documents; added to the unknowns list |
| Q2: why do bank placements matter for token trading? | "Placements can't be sold quickly" | Correct, with a limit: whether placements can be broken early is **UNKNOWN** |
| Q3: should a tokenized fund be able to pause trading? | "Yes: it protects remaining holders" | A valid argument for one side. The other side (it traps leavers) and the question of who triggers the pause go into Section 4 |

New unknown 7: the status of units between a redemption request and payment.

## Update from Section 2, 6 December 2026

Unknown 3 (unit price at year end) is partly closed. The SEC weekly files show Stanbic's bid and offer price as a flat ₦100.00 in all 46 weeks of 2026, so claim 15 (about ₦0.998 per unit) is **not supported by the published price**. The ₦1.59bn deficit in the 2024 accounts remains a fact. Details in [Section 2](section-2-where-the-yield-comes-from.md).
