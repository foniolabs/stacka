# Section 4: What the token would be

Draft 1, 7 December 2026. Every claim has a source, a page and the exact wording in the claims log at the bottom. Anything not found in a source is marked **UNKNOWN**. Source IDs continue from Sections [1](section-1-how-a-nigerian-mmf-works.md), [2](section-2-where-the-yield-comes-from.md) and [3](section-3-what-can-go-wrong.md). Nothing here is legal advice.

## The question this section answers

If a Nigerian money market fund unit became a token, what exactly would the holder own, how would the return reach them, how would they get out, and what do the rules allow?

## New sources

| ID | Document | What it is |
|---|---|---|
| S9 | SEC Nigeria, *Proposed Rules on Digital and Virtual Assets Operations, Custody and Markets* (85-page PDF). Page numbers below are the printed ones | **A draft, not law.** A web search on 7 December 2026 found no final or gazetted version |
| S10 | ERC-3643 "T-REX", Ethereum token standard, status Final | A standard for permissioned security tokens |
| S11 | CBN, *Regulations for the Operations of Non-Security Virtual Assets in Nigeria*, 5 November 2026 | In force. Read on 20 November; see [nigeria-rules-verification.md](../../nigeria-rules-verification.md) |
| A3 | ECB, *Tokenised money market funds*, April 2026 | From our earlier reading notes (partial read) |

## 1. What the holder would own

Today ownership is an entry on the fund's register (Section 1). A token can relate to that entry in three ways:

| Design | The legal record is | The token is | Trade-off |
|---|---|---|---|
| **A. Mirror** | The registrar's register | A copy that is reconciled with the register | Least legal change; the token alone proves nothing |
| **B. Native** | The blockchain | The unit itself | Cleanest to transfer; needs the law, trust deed and registrar to accept the chain as the record |
| **C. Wrapper** | The wrapper's own register or chain | A claim on a vehicle that holds fund units | Does not need the fund to change; adds a second layer that can fail |

The ECB reports that about half the tokenised money market funds it looked at still keep a traditional ledger as the legal record (A3). That is design A.

**What the draft rules ask, whichever design.** Token holders' rights must be "created and evidenced by the terms of the token and the applicable trust, contractual or legal structure" and be enforceable, including protection "in the event of issuer insolvency, platform failure, custodian default" (S9, rule 14(4)(c), p. 56). Each project needs "an independent legal opinion from a solicitor registered by the Commission", updated annually (rule 14(4)(a) and (b), p. 56).

So **the token cannot stand on its own**. A legal document has to say what it entitles you to.

## 2. How the return reaches the holder

The unit price is flat and income is paid out quarterly (Section 2). That creates a problem a normal fund does not have: **what happens to income already earned if the token changes hands mid-quarter?**

A worked example, our own arithmetic at 17%:

- You hold ₦100,000 of tokens for 40 days of a quarter. Income earned so far: 100,000 × 0.17 × 40 / 365 = **₦1,863**.
- You sell the token at its flat price, ₦100,000.
- If the fund pays the quarter's income to whoever holds the token on payment day, **the buyer receives your ₦1,863**.

Three ways to fix it:

| Fix | How it works | Catch |
|---|---|---|
| **Accruing price** | The token's price rises daily; no payouts | The token price no longer equals the fund's flat unit price |
| **Daily crediting** | New tokens are added to your wallet each day (or the balance is scaled up) | Many wallets and exchanges handle changing balances badly |
| **Accrual ledger** | The contract records what each holder earned and pays it on payment day | More code, more to audit |

**UNKNOWN:** how Nigerian funds allocate income when units are transferred between people today, and the tax treatment of each option.

## 3. How the holder gets out

| Route | Speed | What the draft rules say |
|---|---|---|
| Redeem with the fund | Up to five business days (Section 1) | The fund's existing terms apply |
| Transfer to another verified holder | Immediate once approved | For money market instruments, a tokenisation platform "may facilitate restricted transfer or secondary trading only where authorised by the Commission and subject to such conditions" (rule 14(7)(b), p. 58) |
| Sell to a market maker or pool | Immediate in general; at the day's cut-off in our design (part 7) | A Digital Asset Exchange "shall not operate ... automated market maker, liquidity-pool mechanism, dealer or liquidity provision ... unless expressly approved by the Commission" (rule 15(1)(b), p. 58) |

Conditions on trading "may include limits on participant access, trading volume, frequency of transactions" and others (rule 14(7)(c), p. 58). And a token "shall not be classified as liquid merely because it is represented by a digital token" (rule 14(6)(c), p. 57).

**So instant exit is not something you get by building a token.** It needs separate permission.

**What a market maker would charge.** If a maker buys your token today and redeems it with the fund, their money is tied up for up to about 7 calendar days (five business days). At an assumed cost of money of 17% a year, that is 0.17 × 7 / 365 = **0.33%**, or ₦326 on ₦100,000. This is the discount needed if the units stop earning once redemption is requested. If they keep earning until payment, the cost is largely offset. Section 1's unknown 7 (what happens to units while redemption is pending) therefore decides the price of instant liquidity. Real quotes would add a profit margin and a charge for risk.

## 4. Which protections carry over

ERC-3643 is built for tokens that only approved people may hold. A transfer needs the receiver to be verified in an identity registry, the token not to be paused, and a compliance contract's `canTransfer` to return true (S10). The standard also requires the ability to pause the token, to freeze wallets, and a recovery system for lost keys.

| Protection today | Token equivalent | Built into ERC-3643? |
|---|---|---|
| Investor identity checks | Identity registry (`isVerified`) | Yes |
| Power to suspend redemptions | `pause()` | Yes, but pause stops transfers; stopping **redemption** is a separate rule at the fund |
| 25% large-withdrawal rule | Limit coded in the redemption process | No. Must be written |
| Early-exit penalty | Track how long each token has been held and charge at redemption or transfer | No. Must be written |
| 4:00 pm cut-off and bid price | Rules in the redemption process | No. Must be written |
| Lost statement or access | Recovery function | Yes |

One caution from the standard: `forcedTransfer` and `mint` "bypass the compliance rules", and `burn` bypasses all eligibility checks (S10). Whoever holds those keys has great power. Key management is part of the investor-protection design, and it is where the post-quantum question will matter ([04-post-quantum-notes.md](../04-post-quantum-notes.md)).

## 5. Who is allowed to do this

- **Platform licence.** The draft creates a Real-World Asset Tokenisation Platform (RATOP). Eligible assets, subject to approval, include "money market instruments" (rule 14(5)(a)(iv), p. 57).
- **A platform licence is not a custody licence.** Registration "shall not, by itself, authorise the platform to own, hold, control ... or take custody of any underlying real-world asset, digital asset, or subscription monies" (rule 14(2)(a), p. 55).
- **Other parties are required.** The platform must engage "trustees, custodians, valuers, auditors, solicitors and other professional service providers, where applicable" (rule 14(3)(b), p. 55).
- **Partnering helps.** The Commission "may permit" an existing capital market operator that adds digital asset functions to skip the incubation programme (rule 2(2)(j)(i), p. 13). It is permission, not a right.
- **Capital.** Schedule I of the draft puts RATOP at ₦500m. Secondary sources report ₦1bn under separate capital guidelines. **Unresolved.**
- **The money leg is the CBN's.** Settlement of a security transaction in naira or a stablecoin falls under the CBN (S11, s4.4).
- **Do not design the fund token as a stablecoin.** Under the CBN rules a naira stablecoin may not pay interest or yield (S11, s3.8 with s13.3). A token that passes on fund income is a security and belongs with the SEC.

## 6. The first version: with trading

**Decided on 7 December 2026:** the first build includes trading, because it is a core part of what tokenisation is for. This replaces the earlier proposal of a version without trading.

**What it contains** (the details are design proposals, open to change):

- The registrar's register stays the legal record (design A). Every transfer is reported back to it.
- A permissioned token on a **test network**, with pretend money. No real investors and no public offer.
- Subscribe and redeem through the fund, with the five-day payment, the 25% rule and the pause.
- **Transfers between verified holders.**
- **A market maker** that buys below the unit price at a daily cut-off, and redeems with the fund later.
- An accrual ledger, so a seller keeps the income earned up to the moment of the sale.
- A test token standing in for naira on the money side.

A **liquidity pool** is left out of the first build and compared with the market maker by simulation.

**What it can test:** access, record reconciliation, accrual across transfers, whether holders get cash faster, what discount the market maker needs, and what happens when many sell at once.

**What it cannot show:** how real people behave. On a test network with pretend money, sellers and the market maker are our own assumptions, and 2026 gives us no run to calibrate them.

**Running it for real is a different matter.** Under the draft rules, secondary trading of a tokenised money market instrument needs the Commission's authorisation (rule 14(7)(b)), and market making or a pool on an exchange needs express approval (rule 15(1)(b)). The build is evidence to take to a fund manager and the SEC, not a product to launch.

## 7. The three safeguards

Added on 7 December 2026 at your instruction, and built as a tested model in [prototype/](../prototype/README.md). The numbers in them are design choices unless a source is named.

**Safeguard 1: the penalty follows every way out.** Leaving within 30 days costs 25% of the income earned on those units (the terms in the Legacy prospectus, S2), whether the holder redeems, sells to the market maker or sends the tokens to someone else. The buyer's own 30 days start when they receive them. Penalties are shared among the holders who stayed.

**Safeguard 2: a pause stops trading too.** It stops subscriptions, transfers, market-maker sales and new redemption requests. It needs both the manager and the trustee, a stated reason, and ends by itself after at most 10 business days. Income keeps adding up, and requests already accepted are still paid.

**Safeguard 3: the market maker's cash is shared.** Changed on 7 December 2026 from "first come, first served" at your instruction.

- Sell orders are collected during the day and settled together at one cut-off.
- If the maker cannot buy everything, **each seller gets the same fraction of their order at the same price**. Placing your order first gives no advantage.
- The rest joins the fund's redemption queue (or stays with the seller, if they choose).
- Redemption follows the same rule: everyone who asked on the same day gets the same payment date, and if the fund's cash is short, the same fraction.
- The price gets worse as the maker's cash runs down, never worse than 2%, and a seller can set their own limit.
- The maker then redeems the tokens it bought and refills.

**What the model shows.** A fund of ₦1,000m with 200 equal holders, all selling on one day:

| Holders selling | Maker cash | Fund cash at start | Share of each order paid at cut-off | Discount on that share | Rest paid after |
|---|---|---|---|---|---|
| Calm: 2% | 5% of fund | 30% | 100% | 0.49% | nobody queued |
| Busy: 10% | 5% of fund | 30% | 50% | 0.93% | 7 days |
| Panic: 40% | 5% of fund | 30% | 13% | 0.93% | 14 days |
| Panic: 40% | 2% of fund | 30% | 5% | 0.93% | 14 days |
| Panic: 40% | 10% of fund | 30% | 25% | 0.93% | 14 days |
| Severe: 80% | 5% of fund | 10% | 6% | 0.93% | 72 days |

These are illustrations. They depend on assumptions: how much cash the fund holds, that its other money matures evenly over about 90 days, and that nobody changes behaviour as the price worsens.

**What we learn.**

- A market maker covers calm days and very little of a panic.
- Sharing removes the reward for being first **within a day**. It does not remove it **across days**: those who ask today are served before those who ask tomorrow.
- The price of fairness is that nobody gets cash the instant they ask. They wait for the cut-off.
- How long the queue takes depends mostly on the fund's own cash, not on the token.

## 8. Still open

1. What time should the daily cut-off be, and does it run at weekends? The model settles every day.
2. A seller who expects to be cut back could order more than they want. Do we need a rule against that?
3. A pause can be renewed with both approvals. Should there be a limit on the total time?
4. Who funds the market maker, and why would they accept the risk?

## Claims log

"Verified" means we read the wording on the page ourselves.

| # | Claim | Source and page | Exact wording | Status |
|---|---|---|---|---|
| 45 | Token holder rights must be created by token terms and legal structure | S9 rule 14(4)(c), p. 56 | "created and evidenced by the terms of the token and the applicable trust, contractual or legal structure" | Verified. Draft |
| 46 | Annual independent legal opinion | S9 rule 14(4)(a),(b), p. 56 | "an independent legal opinion from a solicitor registered by the Commission"; "shall be updated annually" | Verified. Draft |
| 47 | Money market instruments are eligible | S9 rule 14(5)(a)(iv), p. 57 | "financial assets, including equities, bonds, loans, receivables or money market instruments" | Verified. Draft |
| 48 | Not liquid merely because tokenised | S9 rule 14(6)(c), p. 57 | "shall not be classified as liquid merely because it is represented by a digital token" | Verified. Draft |
| 49 | Secondary trading only where authorised | S9 rule 14(7)(b), p. 58 | "may facilitate restricted transfer or secondary trading only where authorised by the Commission" | Verified. Draft |
| 50 | Pools and market making need express approval on exchanges | S9 rule 15(1)(b), p. 58 | "shall not operate OTC trading, peer-to-peer trading, automated market maker, liquidity-pool mechanism, dealer or liquidity provision ... unless expressly approved" | Verified. Draft |
| 51 | RATOP registration is not custody | S9 rule 14(2)(a), p. 55 | "shall not, by itself, authorise the platform to own, hold, control ... or take custody" | Verified. Draft |
| 52 | Professional parties | S9 rule 14(3)(b), p. 55 | "trustees, custodians, valuers, auditors, solicitors" | Verified. Draft |
| 53 | Existing operators may skip incubation | S9 rule 2(2)(j)(i), p. 13 | "the Commission may permit an applicant to bypass ARIP ... an existing capital market operator" | Verified. Draft |
| 54 | ERC-3643 transfer conditions and controls | S10 | "MUST be able to freeze tokens"; "MUST have the possibility to pause the token"; "MUST have a recovery system"; receiver "MUST be whitelisted ... and verified" | Verified |
| 55 | Some functions bypass checks | S10 | "forcedTransfer ... (they bypass the compliance rules). The burn function bypasses all checks on eligibility" | Verified |
| 56 | CBN governs the money leg; no yield on naira stablecoin | S11 s4.4, s3.8, s13.3 | See verification note | Verified 20 November |
| 57 | About half of tokenised funds keep a traditional legal ledger | A3 | From reading notes | **Not re-read for this section** |

## Unknowns to close

20. How income is allocated today when units pass from one person to another.
21. Tax treatment of an accruing price, daily crediting and an accrual ledger.
22. Whether a registrar and trustee would accept a token mirror, and on what terms.
23. The RATOP capital figure (₦500m or ₦1bn), and whether the final rules change Part 14 or rule 15.
24. Whether the SEC would authorise transfers of a tokenised money market fund at all.

## Your turn

Questions follow as multiple choice.

## Your answers, 7 December 2026

| Question | Your answer | Result |
|---|---|---|
| Q1: selling at the flat price mid-quarter | "Nothing; you were paid in full" | Incorrect. You got your ₦100,000 back but lose the ₦1,863 earned in your 40 days; the buyer receives it on payment day |
| Q2: can the token trade on a pool straight away? | "No; trading and pools need the SEC's permission" | Correct (under the draft rules) |
| Q3: what version 1 cannot test | "Whether income can be tracked daily in code" | Incorrect. Version 1 includes the accrual ledger. It cannot test faster exit, because there are no transfers |

Section 4 is not marked as understood until Q1 and Q3 are re-tested.

## Re-test, 7 December 2026

| Question | Your answer | Result |
|---|---|---|
| Chidi sells after 30 days with no accrual ledger | Dayo gets Chidi's income, about ₦2,800 | Correct (200,000 × 0.17 × 30 / 365 = ₦2,795) |
| The fix | A record of what each holder earned, paid to each on the date | Correct |
| What version 1 cannot answer | Whether a holder can get cash faster by selling to someone else | Correct |

Section 4 is now marked as understood. The first-attempt errors above are kept as a record.
