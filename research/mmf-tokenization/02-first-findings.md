# First findings

As of 2026-11-25. Source IDs (A1, D1 and so on) point to [01-literature.md](01-literature.md). Confidence: `HIGH` primary document read; `MEDIUM` reputable secondary or partly read; `LOW` vendor, blog or search summary only.

## 1. What the instruments are, in Nigeria today

**Money market funds.** Open-ended funds that hold short-dated government securities, bank placements and similar paper. Oct 2026: 50 funds, ₦6.90trn in assets (68.31% of all mutual fund assets), 959,866 unitholders (D1). Unit prices are ₦1 or ₦100. `MEDIUM`

**Treasury bills (NTBs).** Government discount instruments, 91, 182 and 364 days, auctioned by the CBN. The 364-day stop rate fell through 2026 from about 18.5% to 15.89% on 7 Oct (D2). `MEDIUM`

**Fixed deposits.** Bank liabilities with a fixed tenor. Reported 3-month average deposit rate 11.36% in March 2026 (D4); specialised providers are claimed to pay 20 to 27% but the source is a commercial blog (D5). `LOW`

## 2. Your 16 to 24% brief, checked against the data

| Instrument | What we found | Reading |
|---|---|---|
| MMFs | Top 10 reported YTD yields 18.93% to 21.17% (Oct 2026); First Ally 21.17%; the 10th place entry bar slipped from 19.01% to 18.93% in a month (D1) | **16 to 21% is real. 24% was not seen in the top 10.** |
| T-bills | 364-day stop rate 15.89%. Stop rates are *discount* rates; on a 365-day count the true yield is about **18.9%** (see [03-math-notes.md](03-math-notes.md), convention to confirm) | In range once converted |
| Fixed deposits | Mainstream 8 to 15% (blog) or about 11% average (CBN data via Trading Economics) | **Below your range** at ordinary banks |

**Update, 27 November (official data, [data/](data/README.md)):** 51 funds, ₦7.02 trillion and 965,906 unitholders on 13 November; median weekly yield 17.16%. In 98.9% of 2026 fund-weeks the weekly and year-to-date yield columns are identical, so they behave as annualised rates. `HIGH` for the data; the column definition is still unconfirmed. This replaces the press-based inference in the first caution below.

Cautions:

- **"YTD yield" is ambiguous.** For STL, 18.93% YTD turned ₦5,000,000 into ₦5,946,645 (D1). That equals an annual rate, not a 10-month return (which would annualise to about 23%). The official dataset now supports reading it as an annualised yield (see the update above); the SEC's written definition is still to be obtained.
- **The trend is down.** Policy rate cuts and falling bill rates are compressing yields. One source says the MPR fell from 26.5% to 23% in September 2026; another says it stayed at 26.5%. Unresolved. `LOW`
- **Real yield is thin.** With headline inflation at 15.69% in April 2026 (search summary), an 18.93% nominal yield is about 2.8% real, and a 15.89% one about 0.2%.
- **"Monthly return" needs checking fund by fund.** Many funds accrue daily; payout is by price accrual or unit distribution depending on the fund. We have not seen prospectuses.
- **Mark-to-market is arriving.** The SEC's two-year transition (D3) will make reported yields and unit prices more volatile, which changes what "monthly return" means.

## 3. How tokenization works for each instrument

The ECB (A3) breaks a fund into five processes (issuance, subscription and redemption, record-keeping, settlement, governance) and shows each can be on- or off-chain. Tokenization is mostly on the *liability* side (the fund share); the assets stay in traditional markets. `HIGH`

| | MMF units | T-bills | Fixed deposits |
|---|---|---|---|
| What the token would be | A unit of a registered fund | A claim on a fund or trust that holds bills (not the bill itself) | A receipt for a deposit, or a deposit token issued by the bank |
| Who must issue | SEC-registered fund manager, or a licensed platform acting for one | Same, via a fund or trust | The deposit-taking bank |
| Daily value | NAV per unit | Discount accreting to par | Accrued interest on principal |
| Natural secondary market | Yes, through a redemption pool and market makers | Yes, if wrapped in a fund | Weak: deposits are usually not transferable and break early with a penalty |
| Main regulator | SEC Nigeria (draft RATOP rules cover money market instruments) | SEC and the fund's rules | CBN |
| Our first read | **Start here** | Through the same fund structure | Last, and likely as a bank-issued deposit token |

Two design patterns appear in the evidence:

1. **Issuer-native.** The fund manager issues tokenized units itself (BUIDL, Franklin's FOBXX).
2. **Wrapper or feeder.** A product holds other tokenized funds and issues its own token (Ondo's OUSG holds mostly BUIDL, and planned to hold other tokenized MMFs) (A1). `HIGH`

## 4. How liquidity works

Three layers, from the evidence:

1. **Primary redemption with the issuer.** Subject to cut-off times and off-chain steps; a token holder can *request* any hour but the fund processes in business hours (A3). `HIGH`
2. **Secondary pools.** Issuers or partners run smart-contract pools where tokens swap instantly for a stablecoin (BUIDL and FOBXX for USDC) (A1). `HIGH` Capacity is limited: one source says instant redemption is "subject to available capacity". `LOW`
3. **Open secondary markets.** Holders can sell on-chain without the fund manager (A3), so liquidity then depends on whoever is quoting. `HIGH`

**Why this is fragile.** The Fed framework (A2) names five features that make products run-prone: liquidity transformation, threshold effects, moneyness, contagion, reactive investors. A tokenized MMF with instant exit and 24/7 trading scores high on speed and reactivity while its assets still settle in business hours. The BIS (A4) says the risks "mirror, and potentially amplify" conventional MMFs. Nigeria's own mark-to-market reform (D3) adds a visible-volatility trigger. `HIGH` for the framework; `MEDIUM` for the Nigerian application.

## 5. How market makers work

What we can say:

- When minting and redemption are liquid and after-hours swap lines exist, **arbitrage anchors the token to NAV**; market makers ready to swap holders into stablecoins narrow the premium or discount. `LOW` (commentary)
- Third parties have offered BUIDL-to-stablecoin swaps at a small discount to NAV, outside the issuer's official redemption. `LOW`
- A June 2026 preprint (B2) argues observed "discounts" to Treasuries mix measurement error with economics, of similar size, so token-to-NAV gaps must be measured carefully. `MEDIUM` (abstract)

What we cannot say: **no source we found shows how market makers actually behaved in a real redemption stress.** The Big Whale piece (E3) argues that scenario is untested. This is a gap and a research opportunity: our simulation (Paper 2) can model it.

## 6. Where liquidity comes from

| Source | Mechanism | Notes |
|---|---|---|
| Fund's own assets | Sell bills or let paper mature to meet redemptions | The only real source; sets the buffer size |
| Stablecoin facility | Sponsor-funded pool that swaps tokens for a stablecoin (A1) | Needs a stablecoin the users can access; in Nigeria this runs into CBN stablecoin rules |
| Market makers | Inventory of tokens and cash, quoting two ways | Need hedges and an exit; see maths |
| AMM pools | Passive liquidity providers in a pool | Slippage rises in stress |
| Collateral demand | Tokens accepted as collateral for loans and derivatives (A1 use case III) | Creates sticky holders |

For a naira product the stablecoin leg is the hard part: the CBN's Class 1 (naira) and Class 2 (foreign-currency) issuers need ₦10bn and ₦15bn of capital, and payment use of a listed stablecoin needs separate CBN authorisation (see [../nigeria-rules-verification.md](../nigeria-rules-verification.md)). `HIGH`

## 7. What you need to tokenize, versus holding the real thing

| Need | Real fund unit | Tokenized unit |
|---|---|---|
| Legal rights | Registered unit in the fund's register | Same, **plus** a clear legal link between token and unit (IMF flags this, A5) |
| Record of ownership | Registrar or fund administrator | Either the chain (fully on-chain) or the register with the chain reconciled (about half of funds today, A3) |
| Transfer agent | Existing registrar | A transfer agent that reconciles chain and register (over half use third parties, A3) |
| Investor identity | KYC at the manager | KYC plus an **allow-list** or on-chain identity (ERC-3643, C1; BIS notes allow-lists only limit direct holding, A4) |
| Custody | Custodian for fund assets | Same, **plus** key custody for the issuer and admin keys |
| Price source | Fund's daily NAV | A signed NAV feed on-chain, with a defined update rule |
| Liquidity | Fund redemption | Redemption **plus** a pool or market maker |
| Approvals | SEC fund registration | SEC approval as a tokenization platform; draft rules put capital at ₦500m for a RATOP (verified, draft) |
| Settlement money | Naira through banks | Naira rails or a stablecoin; each has CBN implications |
| Security | Operational controls | Smart-contract audits, key management, monitoring, upgrade control |

Draft SEC rules matter for the design: tokenized money market instruments need SEC approval (14(5)); every token must carry a liquidity classification and a token is not "liquid" just because it is tokenized (14(6)); secondary trading of tokenized money market instruments needs SEC authorisation and conditions (14(7)(b)). `HIGH` (draft text)

## 8. Tokenizing the monthly returns

Four design options, with what each means:

| Option | What it is | Fits | Key issue |
|---|---|---|---|
| A. Accumulating NAV token | One token whose price rises daily | Simplest; matches floating-NAV funds | Return is hidden in the price |
| B. Distributing or rebasing token | Balance grows, or a payout token is paid monthly | Matches "monthly return" | Tax, accounting and wallet complexity |
| C. Principal and yield strips | Split into a principal token (discount bond) and a yield token (the future returns) | Lets holders sell their yield or lock a rate (B1) | **May be a synthetic or derivative product** |
| D. Monthly coupon tokens | Twelve zero-coupon tokens, one per month | Cleanest way to *sell* a specific month's return | Needs a deep market per maturity; same legal question as C |

Legal flag: the draft SEC rules prohibit exchanges from operating derivatives, leveraged tokens and synthetic exposure products without prior approval (reported in the law-firm note, rule 15(10)(d)). Whether strips count is a question for counsel, not an assumption. `MEDIUM`

Empirical warning for C and D: Pendle's yield-trading data show heavy-tailed returns and a shift to stablecoin-dominated flight to quality (B3). `MEDIUM` (abstract)

## 9. Post-quantum, in one paragraph

NIST finalised ML-KEM, ML-DSA and SLH-DSA in 2024; FN-DSA and HQC are still in progress. Ethereum is planning a migration through account abstraction rather than a flag day. A fund token's records and issuer keys must survive for years, so signature choice and crypto-agility belong in the design from day one. Details in [04-post-quantum-notes.md](04-post-quantum-notes.md). `MEDIUM`

## Gaps to close before writing

1. Read the full BIS bulletin, both IMF papers and the Fed paper body.
2. Read the Pendle documentation for the real AMM curve and expiry mechanics.
3. SEC Nigeria 2026 weekly data is now in [data/](data/README.md). Still needed: FMAN data, earlier years, the written definition of "YTD yield", payout frequency.
4. Read two or three Nigerian MMF prospectuses: assets held, redemption terms, distribution method, fees.
5. Confirm the T-bill stop-rate convention and day count from a CBN auction result sheet.
6. Get actual bank fixed-deposit rate sheets by tenor; the evidence so far is thin.
7. Read the SEC Nigeria collective investment scheme rules for money market fund liquidity and redemption provisions.
8. Find any evidence of market-maker behaviour in stress; otherwise build it by simulation.
9. Take legal advice on strips (options C and D), on our licensing route, and on the token-to-unit legal link.
10. Resolve the policy-rate conflict (26.5% to 23% versus unchanged).
