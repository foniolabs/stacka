# Base "Stocks Maxxing Season": participation plan

Researched 2026-11-26 from Base's official page and Official Rules (both read in full), Base's B20 tokenized-stocks spec (read in full), and press and search results (lower confidence, marked). Not legal advice.

## 1. What it is

A month-long builder competition run by Base (sponsor: Coinbase Technologies, Inc.) for **tokenized stock products on Base**. $100,000+ in rewards across three tracks. Partners add their own prizes and support.

## 2. Verified facts (official page and rules)

| Item | What the official sources say |
|---|---|
| **Dates** | Quest Period **5 Nov to 12 Dec 2026**. Applications open 5 Nov; partner brainstorm 6 to 13 Nov; build and launch 13 Nov to 12 Dec. **Submit by 11:59 PM UTC on 12 Dec 2026.** |
| **Conflict with the X thread** | The thread you pasted says submissions close **5 December**. The official page and rules say **12 December**. The rules say dates may change; check the page again before the last week and treat the earlier date as your safety margin. |
| **Tracks and prize pools** | Meme and Community Economies **$61,000** (9 partners). Agentic Stock Finance **$21,000** (3 partners). Programmable Stock Markets **$23,000** (4 partners). |
| **Where the $100,000+ comes from** | $50,000 Base-track prizes, $48,000 partner prizes, $6,000 community-voted build-in-public award. |
| **Programmable Stock Markets, official description** | "Net-new stock market primitives, e.g., custom portfolios, indexes, structured products, financing tools, prediction markets, and market infrastructure." |
| **Agentic Stock Finance, official description** | "Agents that research, earn or trade around tokenized stocks in novel ways." |
| **Who can enter** | Individuals **18+**, or teams of **up to five**, who are **not residents of OFAC-sanctioned countries or regions**. Base employees and their households are excluded. One named Team Representative receives any prize. |
| **New or existing projects** | New tokenized-stock products, or live projects that add a stock-linked feature during the season. A token launch is optional. Teams that launched a token before the season are not eligible by default; a token launched 5 Aug to 4 Nov can enter if a new stock-linked product ships during the season. |
| **How to submit** | (1) Post on X with a **video demo** (e.g. Loom) explaining how it works, tagging **@buildonbase**. (2) Complete the **Submission Form** with the X post link and the track(s). One submission per track per team. The form must clearly say what was built **during** the season. Registration beforehand is optional ("Didn't register? You can still submit"). |
| **Testnet** | Allowed. No purchase, wallet funding or token holding is needed to enter, and testnet submissions are not judged less favourably. |
| **Must** | Be built on, or meaningfully integrate with, Base. Be original work. Comply with all applicable laws (securities, derivatives, lending, money transmission and others). Not claim rights in a public company (such as voting rights) that the token does not give. Not misrepresent endorsement by Base, partners or issuers. |
| **US users** | The FAQ says projects that **enable trading for US users are not eligible.** |
| **Judging** | Judges score against the criteria on the Quest Page, equally weighted unless the page says otherwise. Manipulating engagement or traction metrics can disqualify you. |
| **Judging weights, claimed** | The X thread says 50% traction (real usage, verified onchain), 25% product, 25% build in public. **I did not find these weights on the official page text I read.** Confirm before planning around them. |
| **Prizes** | USD amounts paid in **USDC on Base**, normally within 30 days of verification. Winners must respond within 7 days with identity proof, sanctions screening, a tax form (W-9 or W-8) and a declaration. Winners are responsible for taxes and for any local legal limits on receiving the prize. |
| **Build-in-public award** | $6,000, community vote. Post progress on X through the season tagging @buildonbase. Voting rules are published separately; I have not read them. |
| **Terms to know** | Base gets a licence to use your public materials for the quest and two years after. Disputes go to binding arbitration under California law with a class action waiver. Partner tracks and rewards follow each partner's own terms. |
| **Compliance** | The page says teams are solely responsible for any licence needed for lending, derivatives, structured products, prediction markets or market infrastructure. |

## 3. The technical ground you build on

From Base's B20 spec (read in full).

- **Tokenized stocks are B20 tokens**, an ERC-20 extension, issued by Coinbase, backed by real shares. They are native precompiles, so there is no per-token contract on Basescan. Identify tokens by address.
- **A multiplier** passes dividends and splits through: one token is not permanently one share. `Token price = underlying price × multiplier`.
- **Secondary trading is permissionless; KYC happens only when Authorized Participants mint or redeem.** Onchain policies can block addresses, and admins can pause functions.
- **Reference prices come from Chainlink equity feeds**, which run **24/5**, hold the last value on weekends and holidays, freeze during corporate actions, and update on a 0.5% deviation or at least every 24 hours. The API's `nav_price` is "not a live bid/ask or execution price".
- **Public Tokenized Stocks API, no key needed:** `GET https://api.coinbase.com/v1/tokenized-stocks` returns contract addresses, supply, multipliers, `nav_price` and `nav_price_updated_at`.
- Where liquidity lives: Aerodrome has dominated tokenized-stock volume; Uniswap v4 is growing (search-based figures, conflicting).
- Coinbase restricts Base stock tokens to eligible **non-US** users under Regulation S (press reports).

Official entry points: [Quest page](https://www.base.org/stocksmaxxing), [Official Rules](https://www.base.org/stocksmaxxing/rules), [B20 spec](https://docs.base.org/specifications/b20/tokenized-stocks-on-base), [Tokenized Stocks API overview](https://docs.base.org/sdks/tokenized-stocks/overview), [Builder Codes](https://docs.base.org/build-on-base/assign-user-attributes), [Integrate tokenized stocks](https://docs.base.org/build-on-base/integrate-defi/list-tokenized-stocks), [Builder Stack](https://docs.base.org/get-started/builder-stack). The page links eight partner Telegram support groups, in partner order.

## 4. Partners (what I could and could not confirm)

| Partner | Confirmed | Not confirmed |
|---|---|---|
| Bankr | Platform for AI agents; launched natural-language liquidity provision for tokenized stocks on Aerodrome (sponsored press release, 28 Aug 2026) | Terms of its partner prize |
| BaseStonk | Launchpad where each token opens in a Uniswap v4 pool, per a directory listing | What stock pairings it offers; no primary source found |
| Stonks Exchange | Launchpad and trading platform on Base for memecoins paired with tokenized equities (aggregator descriptions) | Reliable market data |
| o1 Exchange | Trading API for swaps on Base (Base's own docs) | Its prize terms |
| Hydropump by Hydrex | Hydrex is a Base-native DEX/aggregator | What Hydropump is |
| Feel.cash, Clanker, Sento | Named as partners on the page | Nothing found about what they do for this season |

The Meme and Community track has nine partners and the biggest pool; it is also the most crowded and least aligned with a research-led brand.

## 5. Does your research qualify?

**Not directly.** Tokenized money market funds, T-bills and fixed deposits in Nigeria are not stock-linked, and the season requires a tokenized-stock product on Base. To enter, the work must be tied to tokenized stocks. Where your research gives a real edge:

| Option | What it is | Track | Fit with your work | Main risk |
|---|---|---|---|---|
| **A. Premium/discount and staleness monitor for Base tokenized stocks** | Reads the Tokenized Stocks API (`nav_price`, multiplier, update time) and DEX prices, computes the gap, flags stale off-hours references and corporate-action changes, publishes it as an API, a dashboard and an onchain feed. Uses our no-arbitrage band from `03-math-notes.md`. | Programmable Stock Markets (market infrastructure) | **Strongest.** It is Engineering Tool B from the Stacka site, applied to a live market. The method carries over to tokenized MMFs later. | Traction. Infrastructure is harder to show real usage for than a launchpad. |
| B. Research agent for tokenized stocks | An agent that reads the same data and explains premium, discount and market-hours risk, optionally with onchain attestations | Agentic Stock Finance | Good; can sit on top of A | Crowded space; weak without real usage |
| C. Yield-bearing cash leg for stock traders | Idle stablecoin earns a short-term-securities yield while waiting to buy stock tokens | Programmable Stock Markets (financing tools) | Closest to your fund research | Needs a tokenized yield asset on Base, and is a regulated-product design; heavy for 16 days |
| D. Meme or community product | A community token or game around stock tokens | Meme and Community | Weak fit | Crowded; off-brand |

**Recommendation: build A, with B as a thin interface on top, entered in Programmable Stock Markets.** A single project can normally be entered in one track and win in one track.

## 6. The honest weak spot: traction

If the thread's weights are right, half the score is real, onchain-verified usage. A monitor does not generate transactions by itself. Ways to create verifiable use without gaming it (gaming metrics can disqualify you):

1. Ship an **onchain registry contract** that publishes signed snapshots (premium, discount, staleness flags). Other contracts, agents and partners can read it; reads and writes are attributable.
2. Use **Builder Codes** to attribute any onchain activity to the app.
3. Get **two or three partner integrations**: a launchpad or agent from the partner Telegram groups that reads the feed or the API.
4. Be explicit in the submission about what usage is real and how it can be verified.

Also: build in public from day one. The community-voted **$6,000 award** and the build-in-public share of the score are the part of this competition most within your control.

## 7. Compliance, for a Nigerian research project

- **Keep it information-only.** A monitor that publishes data and does not offer, trade or advise is the lowest-exposure path. Do not market tokenized stocks to Nigerians as an offer, and do not enable trading for US users (an eligibility bar).
- **Nigeria's rules are moving.** The SEC's draft digital-asset rules and the CBN's stablecoin regulations are covered in `../nigeria-rules-verification.md` and the site tracker. Re-check them before launching anything that touches trading or settlement.
- **Receiving USDC prizes:** the rules put local legal limits on the winner. Check how receiving USDC as an individual or a company sits with CBN rules before you rely on the prize.
- **Do not claim rights** in the underlying companies, and do not imply Base, Coinbase or partners endorse you.
- **Eligibility:** the rule is residency in an OFAC-sanctioned country or region. As far as I know Nigeria is not one, but confirm with the form and, if in doubt, Base.

## 8. Plan: 26 Nov to 12 Dec (16 days)

Use **7 Dec** as an internal finish line, with the rest as buffer. The earlier date from the X thread is a good reason for that margin.

| Days | Work | Output |
|---|---|---|
| 26 to 27 Nov | Decide the entry. Join the partner Telegram groups. Open the Quest Page and re-check dates and judging criteria. Register on the form. Pull the API and look at the real data. | Decision; first public post (tag @buildonbase) |
| 28 Nov to 1 Dec | Data layer: API ingest, pool price reads, premium and discount calculation, staleness flags | Working backend; progress post with a chart |
| 2 to 4 Dec | Onchain registry contract and attestation flow; Builder Codes; tests on Base testnet | Deployed contract; progress post |
| 5 to 7 Dec | Dashboard and public API; partner integration; docs | Live demo; Loom script |
| 8 to 10 Dec | Hardening, usage evidence, record the Loom, write the submission text (what was built during the season) | Submission draft |
| 11 to 12 Dec | Post the X video tagging @buildonbase; submit the form before **11:59 PM UTC on 12 Dec** | Submission |

## 9. Checklist

- [ ] X account for the project; first post tagging @buildonbase
- [ ] Decide team (up to five) and name the Team Representative
- [ ] Re-read the Quest Page for dates, weights and any Track Section requirements
- [ ] Register through the Apply form (optional but useful)
- [ ] Join partner Telegram groups for feedback and integrations
- [ ] Build on the API and B20 data; use Builder Codes
- [ ] Post dated progress updates regularly (the $6,000 award)
- [ ] Record the Loom demo; post to X; submit the form on time
- [ ] Prepare identity, sanctions and tax documents in case you win (W-8 for non-US persons)

## 10. Open questions

1. Confirm the closing date (12 Dec per the rules; 5 Dec per the X thread) and the judging weights.
2. Read the build-in-public voting rules.
3. Read the Track Section for Programmable Stock Markets in full, including "show us" guidance (the page text I fetched did not include it).
4. Decide whether to build alone or form a team.
5. Check how receiving USDC prizes sits with Nigerian rules.
