# Annotated bibliography

As of 2026-11-25. First pass: 13 papers and reports, 4 standards and protocol references, 6 Nigerian data and regulation sources, 3 industry pieces. **Read depth** is stated for each entry; do not cite beyond it.

## A. Central bank and international institution work on tokenized funds

| # | Source | Read | What it gives us |
|---|---|---|---|
| A1 | Azar, Carapella, Perez-Sangimino, Swem, Vardoulakis, "The Emergence of Tokenized Investment Funds and Their Use Cases", *Liberty Street Economics* (New York Fed), 24 Sep 2025. [Link](https://libertystreeteconomics.newyorkfed.org/?p=37056), DOI 10.59576/lse.20250924a | Full | Best short account of how tokenized MMFs are used. Three use cases: (I) secondary market and instant liquidity pools, e.g. a smart-contract pool where BUIDL and FOBXX swap for USDC; (II) reserve asset for DeFi products; (III) collateral for derivatives. Notes that private funds escape 1940 Act liquidity rules. Figures: FOBXX $708M, USYC $488M, WTGXX $10.8M, BUIDL $2.5B (Sep 2025). |
| A2 | Anadu, McCabe, Perez-Sangimino, Swem, "A Framework for Understanding the Vulnerabilities of New Money-Like Products", FEDS 2026-002, draft of 22 Dec 2025. [PDF](https://www.federalreserve.gov/econres/feds/files/2026002pap.pdf), DOI 10.17016/FEDS.2026.002 | Partial (abstract and introduction) | Five-feature framework for judging vulnerability: liquidity transformation, threshold effects, moneyness, contagion, reactive investors. Applied to tokenized MMFs, money market ETFs and stablecoins. Our checklist for the risk section. Still to read: the body, for how each feature is measured. |
| A3 | ECB, "Tokenised money market funds: new technology, familiar risks?", Macroprudential Bulletin, April 2026. [Link](https://www.ecb.europa.eu/press/financial-stability-publications/macroprudential-bulletin/html/ecb.mpbu202604_04.en.html) | Partial (text searched on liquidity, ledger, transfer-agent and redemption passages) | Market about €7bn; ten largest funds exceed 90%; value roughly doubled in a year. Table 1: each core process (issuance, subscription and redemption, record-keeping, settlement, governance) can be off-chain or on-chain. About half the funds still keep a traditional book-entry ledger as the legal record, so a transfer agent reconciles it with the chain. Redemption with the issuer can need off-chain steps in business hours. Our best evidence for "what stays off-chain". |
| A4 | Aquilina, Lewrick, Ravenna, Schönleber, "The rise of tokenised money market funds", BIS Bulletin No. 115, 26 Nov 2025. [Link](https://www.bis.org/publ/bisbull115.htm) | Key takeaways only (page body did not load) | Tokenized MMFs serve DeFi protocols as collateral and savings, rely on wallet **allow-listing** that only limits direct holding, and carry liquidity-mismatch, operational and AML risks. Re-read the 8-page PDF. |
| A5 | Adrian, Cabedo, Mancini-Griffoli, "The Rise of Tokenization", IMF Note 2026/006. [PDF](https://www.imf.org/-/media/files/publications/imf-notes/2026/english/insea2026006.pdf) | Summary only (server refused download) | Three-layer framework for tokenized finance; flags the legal link between token and underlying asset. |
| A6 | IMF, Global Financial Stability Report, October 2026, Chapter 3, "Scaling Tokenization". [PDF](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch3.pdf) | Summary only | Covers tokenized MMFs with bonds, equities and repo; recommends monitoring operational and governance risks and links to traditional markets. |
| A7 | IMF Working Paper WP/26/5, "From Par to Pressure". [PDF](https://www.imf.org/-/media/files/publications/wp/2026/english/wpiea2026005-source-pdf.pdf) | Summary only | Closest formal model of reserve, redemption and fire-sale loops for a stablecoin issuer; levers are buffers, reserve composition and gates. A model template for our liquidity chapter. Authors not confirmed. |

## B. Academic and technical papers

| # | Source | Read | What it gives us |
|---|---|---|---|
| B1 | Nadkarni and Viswanath, "Split the Yield, Share the Risk: Pricing, Hedging and Fixed rates in DeFi", arXiv:2505.22784v3, 6 Aug 2025. [Link](https://arxiv.org/abs/2505.22784) | Partial (abstract, definitions, Theorem 1) | First formal treatment of yield tokenization: yield-bearing token, yield function, yield tokenizer (deposit, mint principal token and yield token), no-arbitrage pricing as a discounted expectation under a risk-neutral SDE, AMM design with a menu of bonding curves, fixed-rate lending. The spine of our maths for monthly-return tokens. |
| B2 | Alkhamov and Kriuk, "Price-Discovery Admissibility in Tokenized Fixed Income: Identification, Affine Characterization, and the Structure of the Token-to-Fiat Mapping", arXiv:2606.13822, 11 Jun 2026. [Link](https://arxiv.org/abs/2606.13822) | Abstract only | Tests whether an on-chain tokenized Treasury series carries recoverable information about the off-chain portfolio. Argues the reported "discount" to Treasuries mixes measurement artefacts with real economics. Preprint; treat as provisional. |
| B3 | Jia, You, Liu, Luo, Sun, "A Multi-Asset Dataset and Tail-Risk Framework for DeFi Yield Trading Derivatives", arXiv:2610.34930, 26 Oct 2026. [Link](https://arxiv.org/abs/2610.34930) | Abstract only | First large benchmark dataset for Pendle (24 months, 340 markets); heavy-tailed yield data and a shift to stablecoin-dominated flight to quality. Empirical base for yield-strip risk. |
| B4 | Boston Fed working paper, "Runs and Flights to Safety: Are Stablecoins the New Money Market Funds?", 2023. [Link](https://www.bostonfed.org/publications/research-department-working-paper/2023/runs-and-flights-to-safety-are-stablecoins-the-new-money-market-funds.aspx) | Summary only | Stablecoins behave like MMFs in runs; estimates a discrete "break-the-buck" threshold. Authors not confirmed. |
| B5 | NBER conference paper, "Stablecoin Runs and the Centralization of Arbitrage". [PDF](https://conference.nber.org/conf_papers/f188661/f188661.pdf) | Summary only | Run risk rises as arbitrage becomes more efficient: a stability versus run-risk trade-off. Authors not confirmed. |
| B6 | "Stablecoins 2.0: Economic Foundations and Risk-based Models", arXiv:2006.12388. [PDF](https://arxiv.org/pdf/2006.12388) | Title only | Possible background on stablecoin risk models. Check relevance. |

## C. Standards and protocol references

| # | Source | Read | What it gives us |
|---|---|---|---|
| C1 | ERC-3643 (formerly T-REX), permissioned token standard. [EIP](https://eips.ethereum.org/EIPS/eip-3643), [association](https://www.erc3643.org/) | Summary only | ERC-20-compatible token that checks an identity registry and compliance contract before every transfer; on-chain identities (ONCHAINID); trusted issuers and claim topics; agent roles for freeze, forced transfer and recovery. Candidate base for allow-listed fund units. |
| C2 | Pendle documentation (SY, PT, YT; fixed-rate AMM). **To retrieve:** docs.pendle.finance | Not opened | Search summaries say: wrap into a standardized yield token, split into principal and yield tokens with a common expiry, PT price converges to 1 at expiry. We have not seen the AMM curve; read the primary docs. |
| C3 | Ethereum Foundation post-quantum pages. [pq.ethereum.org](https://pq.ethereum.org/), [ethereum.org roadmap](https://ethereum.org/roadmap/future-proofing/quantum-resistance/) | Summary only | PQ team formed Jan 2026; account abstraction as the migration path (EIP-8141); ML-DSA proposed as the main signature, SLH-DSA as a conservative fallback; signature size and aggregation are the open problems. Timing is inconsistent across pages. |
| C4 | NIST Post-Quantum Cryptography project. [Standardization page](https://csrc.nist.gov/projects/post-quantum-cryptography/post-quantum-cryptography-standardization) | Summary only | FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA) final 13 Aug 2024; FN-DSA (FIPS 206) in development; HQC selected 11 Mar 2025; crypto-agility guidance CSWP 39 final in 2026. |

## D. Nigerian market and regulation sources

| # | Source | Read | What it gives us |
|---|---|---|---|
| D1 | Nairametrics Research, "Best performing money market funds in Nigeria as of October 2026", 13 Nov 2026. [Link](https://nairametrics.com/2026/11/13/best-performing-money-market-funds-in-nigeria-as-of-october-2026/) | Full (first part) | 50 MMFs, ₦6.90trn NAV, 68.31% of mutual fund assets (₦10.09trn), 959,866 unitholders. Top 10 reported YTD yields 18.93% to 21.17%. Press analysis of SEC data, not the SEC dataset itself. |
| G1 | **Stanbic IBTC Money Market Fund, annual report for 2024** (audited). [PDF](https://fmdqgroup.com/exchange/download/1278/corporate-disclosure/1085692/money-market-fund-annual-report-december-31-2024.pdf) | Full | Assets, flows, liquidity and redemption terms of the largest fund. Basis of Section 1 (S1). |
| G2 | **Legacy Money Market Fund prospectus, 26 Nov 2018.** [PDF](https://doclib.ngxgroup.com/Listings-site/Offer%20Documents/Legacy%20Money%20Market%20Fund%20-%20Prospectus.pdf) | Summary and valuation pages | Stable ₦1 price, redemption and penalty terms (S2). |
| G3 | **Norrenberger Money Market Fund prospectus (undated template).** [PDF](https://assetmanagement.norrenberger.com/wp-content/uploads/2025/07/NORRENBERGER-MONEY-MARKET-FUND-PROSPECTUS.pdf) | Pages 1 to 19 | Redemption mechanics and fund rules. Dates are blank placeholders (S3). |
| G4 | **SEC Nigeria, New Rules and Amendments, 23 Dec 2019** (CIS rules). [PDF](https://home.sec.gov.ng/documents/41/SEC-New-Rules-and-Ammendments-23-December-2019.pdf) | Searched for yield; read the advertising rule | Requires a stated basis for advertised yield; no formula found (S4). |
| G5 | **Coronation Money Market Fund FAQ** (undated). [PDF](https://eu-assets.contentstack.com/v3/assets/bltacf39601912ccb86/blta48abc156a00276d/6915f1bdbc48dd33d8b0507a/Coronation_Money_Market_Fund_FAQs.pdf) | Full (3 pages) | Daily annualised yield, quarterly payout (S5). |
| G6 | **SEC mark-to-market reform, summaries:** [KPMG](https://kpmg.com/ng/en/insights/2025/10/sec-market-to-market-reform.html), [Blueprint](https://blueprint.ng/sec-overhauls-fixed-income-fund-valuation/), [The Whistler](https://thewhistler.ng/sec-orders-two-year-transition-to-market-based-bond-valuation) | Full (short articles) | Terms of the 22 Sep 2025 approval. Secondary sources; the SEC circular itself is still to be found (S6 to S8). |
| D7 | **SEC Nigeria, weekly NAV and unit price files, 2026** (primary data). [Page](https://sec.gov.ng/for-operators/keep-track-of-capital-market-data/net-asset-value-data/weekly-net-asset-value-for-cis/2026-weekly-nav-for-cis/) | Full: 46 files extracted and checked | The official fund-level data: value, prices, investors and yields for every fund, weekly. Built into [data/](data/README.md). Supersedes press summaries for fund figures. |
| D2 | Nairametrics, 364-day T-bill auction reports, e.g. 10 Sep 2026 (stop rate 16.62%). [Link](https://nairametrics.com/2026/09/10/cbn-allots-n1-05-trillion-as-364-day-ntb-stop-rate-falls-to-16-62-third-straight-cut/) | Summary only | Stop-rate path through 2026: about 18.47% in January, 17.59% in August, 17.15% on 26 Aug, 16.62% on 9 Sep, 15.89% on 7 Oct (the October figure's source was not opened). |
| D3 | KPMG Nigeria, "SEC mark-to-market reform", Oct 2025. [Link](https://kpmg.com/ng/en/insights/2025/10/sec-market-to-market-reform.html) | Summary only | SEC approved a two-year transition to mark-to-market valuation of fixed income held by collective investment schemes (22 Sep 2025); expected to raise reported volatility and may change distributions and liquidity. Directly relevant to NAV and redemption design. |
| D4 | Trading Economics, Nigeria deposit rate. [Link](https://tradingeconomics.com/nigeria/deposit-interest-rate) | Summary only | CBN weighted-average 3-month deposit rate 11.36% (Mar 2026). |
| D5 | nairaCompare, fixed deposit guides. [Link](https://nairacompare.ng/blogs/savings/best-banks-for-fixed-deposit-in-nigeria) | Summary only | Claims commercial banks 8 to 15%, merchant banks 15 to 20%, specialised providers 20 to 27%. **Commercial blog, low reliability.** |
| D6 | SEC Nigeria draft rules and CBN regulations. See [../nigeria-rules-verification.md](../nigeria-rules-verification.md) | Full (primary text) | RATOP rules for tokenizing money market instruments; stablecoin classes; capital requirements; the CBN and SEC split. |

## E. Industry material (vendor and press, low reliability)

| # | Source | Use |
|---|---|---|
| E1 | rwa.xyz tokenized Treasury tracker. [Link](https://app.rwa.xyz/treasuries) | Market size and fund list. Verify definitions. |
| E2 | WisdomTree, "How tokenized funds finish". [Link](https://www.wisdomtree.com/onchain/insights/blog/how-tokenized-funds-finish) | Issuer's view of settlement mechanics. |
| E3 | The Big Whale, "Tokenised Money Market Funds: The Coupon is Proven, the Redemption Promise is Not". [Link](https://www.thebigwhale.io/article/tokenised-money-market-funds-the-coupon-is-proven-the-redemption-promise-is-not) | Commentary on untested redemption in stress. Opinion piece. |

## F. Classics to retrieve and cite properly (not yet opened)

- Diamond and Dybvig (1983), bank runs and liquidity transformation.
- Avellaneda and Stoikov (2008), market making in a limit order book.
- Curve StableSwap invariant whitepaper; Uniswap v2 and v3 papers.
- Heath-Jarrow-Morton, Vasicek and Cox-Ingersoll-Ross for interest-rate dynamics.
- FIPS 203, 204 and 205 themselves.
- SEC Nigeria consolidated collective investment scheme rules; FMAN and SEC fund data.

## Search method

Searches were run on 2026-11-25. Papers were downloaded from arXiv, the Federal Reserve, the ECB, the BIS and the New York Fed and read as extracted text; the IMF refused automated downloads (HTTP 403), so IMF items are abstract-level only. Several search results carried inconsistent dates and figures; those are flagged where they matter.
