# Tokenizing short-term naira fixed income: research workspace

Started 2026-11-25. Owner: Fonio Labs / Stacka Research. Nothing here is investment, legal or tax advice.

## The question

How do you tokenize money market funds, treasury bills and fixed deposits, and the monthly returns they pay, so that people in an emerging market can hold, trade and use them? Starting with Nigeria. What does liquidity look like, who makes the market, what do you need that the "real" asset does not, and what changes if the system must survive quantum computers?

## Research questions (from the brief)

1. **What they are.** Money market funds (MMFs), treasury bills (T-bills) and fixed deposits: structure, who issues, who regulates, how returns are earned and paid.
2. **How tokenization works for each.** What exactly becomes a token, and what stays off-chain.
3. **How liquidity works.** Primary redemption, secondary markets, buffers, stress behaviour.
4. **How market makers work.** Who quotes, what inventory they carry, what they are exposed to.
5. **Where liquidity comes from.** Funding sources for redemption and for secondary trading.
6. **What you need to tokenize versus holding the real thing.** Legal wrapper, ledger of record, custody, compliance, approvals.
7. **Access to funds yielding roughly 16 to 24%, with monthly returns.** What exists in Nigeria today and how reliable the numbers are.
8. **Tokenizing the monthly returns.** Yield strips, principal and yield tokens, coupon tokens.
9. **The mathematics.** NAV, accrual, pricing, liquidity buffers, market making, no-arbitrage bands.
10. **Post-quantum design.** What changes for keys, signatures and long-lived records.

## Files

| File | What it holds |
|---|---|
| [01-literature.md](01-literature.md) | Annotated bibliography. Every entry says how deeply it was read. |
| [02-first-findings.md](02-first-findings.md) | First-pass answers to each question, with confidence labels and gaps. |
| [03-math-notes.md](03-math-notes.md) | The maths we will build Paper 2 from, with worked numbers and what still needs checking. |
| [04-post-quantum-notes.md](04-post-quantum-notes.md) | Post-quantum considerations ahead of any build. |
| [../nigeria-rules-verification.md](../nigeria-rules-verification.md) | Verified CBN and SEC Nigeria rule findings (feeds the legal section). |

## Conventions

- **Confidence labels:** `HIGH` = read in a primary document. `MEDIUM` = from a reputable secondary source, or a primary document read only in part. `LOW` = vendor, blog or search summary only. Treat `LOW` as a lead.
- **Read depth in the bibliography:** *full*, *partial*, *abstract only*, or *summary only (not opened)*.
- **Formulas:** marked **[from paper]**, **[standard]** (textbook, to be re-derived and cited) or **[ours]** (our own derivation, to be checked).
- **Dates:** today is 2026-11-25. Several sources carry inconsistent dates; figures are quoted with their source date.

## Plan

| Phase | Output | Status |
|---|---|---|
| 1. Literature and landscape | `01-literature.md`, `02-first-findings.md` | First pass done |
| 2. Close the gaps | Read the IMF papers, Pendle docs, Avellaneda and Stoikov, SEC Nigeria MMF rules in full; collect Nigerian fund, T-bill and deposit data from primary sources | Not started |
| 3. Paper 1: why it matters | Market and benefits paper | Outline below |
| 4. Models and simulation | Python notebook for NAV, strips, liquidity buffer, market making | Not started |
| 5. Paper 2: the mathematics | Formal paper with derivations and simulations | Outline below |
| 6. Post-quantum design note | Threat model and architecture before any build | Notes started |
| 7. Build | Only after 3 to 6 | Not started |

## Paper 1 outline: benefits and market structure

Working title: *Tokenized Naira Money-Market Instruments: Liquidity, Market Structure and Benefits*

1. Introduction: savings, inflation and access in Nigeria
2. The instruments: MMFs, T-bills, fixed deposits, and what each is legally
3. What tokenization changes and what it does not (ECB's ledger-of-record finding, allow-listing)
4. Liquidity: primary redemption, secondary pools, buffers
5. Market making and arbitrage: why a token tracks NAV, and when it will not
6. Benefits: access, settlement, collateral use, programmability, transparency
7. Risks: liquidity mismatch, legal link, operational, run dynamics, FX
8. The Nigerian regulatory picture (CBN, SEC Nigeria, the RATOP draft)
9. Design options and what we recommend
10. Limits and open questions

## Paper 2 outline: the mathematics

Working title: *The Mathematics of Tokenized Short-Term Fixed Income: NAV, Yield Strips, Liquidity Buffers and Market Making*

1. Setting and notation
2. Returns: accrual, compounding, monthly versus annual, discount versus true yield
3. Pricing: NAV tokens, rebasing versus accumulating, premium and discount
4. Yield tokenization: principal and yield strips, monthly coupon strips, no-arbitrage pricing
5. Liquidity: redemption flow models, buffer sizing, run thresholds
6. Market making: inventory models adapted to a NAV-anchored asset, AMM design
7. FX and real returns: naira versus dollar legs, covered interest parity
8. Simulation study
9. Implications for design

## Decisions we need to make together

1. **Market scope.** Naira-denominated Nigerian instruments only, or also a dollar leg?
2. **Who can hold it.** Retail, accredited only, or institutions first?
3. **Our role.** Issuer, platform operator, or technology provider to a licensed fund manager? This drives the licences we need.
4. **Public or permissioned chain.** Open chain with allow-listing (the current norm) or a permissioned network?
5. **Which instrument first.** MMF units, T-bills, or fixed deposits? Our first read favours MMF units (see findings).
6. **How far to go with yield strips.** They may count as synthetic or derivative products under the draft SEC rules.

## Gaps to close before writing

See the end of [02-first-findings.md](02-first-findings.md).
