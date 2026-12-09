# Course: money market funds and tokenization

Eight short lessons, built from the research in this folder. Audio versions are in `audio/`. Each lesson ends with questions; answers are at the bottom of the file.
General finance explanations are standard background. Nigerian figures and rules carry the same confidence and gaps recorded in `02-first-findings.md`. Nothing here is investment, legal or tax advice.

## Lesson 1. What is a money market fund?

*Listen: `audio/01-money-market-funds.wav`*

Start with a problem. You have some money that you do not need today, but you may need it soon. If you leave it in your wallet, it earns nothing, and inflation eats it. If you buy a long investment, you may not get it back quickly. A money market fund sits in the middle.

A fund is a pool. Many people put money into one pot. A professional, called the fund manager, invests the whole pot on their behalf. A money market fund is a fund that only buys short term, relatively safe things. Typically these are government treasury bills, deposits placed with banks, and short term debt from strong companies, called commercial paper.

When you put money in, you receive units. A unit is your slice of the pot. Suppose one unit costs one hundred naira, and you invest one hundred thousand naira. You receive one thousand units.

The value of the whole pot, minus costs, divided by the number of units, is called the net asset value, or NAV. It is the fair price of one unit.

The fund earns interest on what it holds. You receive that income in one of two ways. In the first way, the unit price rises slowly, and you keep the same number of units. In the second way, the unit price stays flat, for example at one naira, and your income is paid to you as extra units or as cash. Both can be worth exactly the same. They only look different.

Here is an example. If a fund earns nineteen percent a year, then after one month your one hundred thousand naira is worth about one hundred and one thousand, four hundred and sixty naira. After twelve months it is worth one hundred and nineteen thousand naira, if the rate never changes. In real life the rate does change.

Why do people use these funds? You can usually withdraw within a few days, the risk is lower than shares, and small savers get access to instruments that normally need large sums. In Nigeria, in October twenty twenty six, there were fifty money market funds holding about six point nine trillion naira, for roughly nine hundred and sixty thousand investors.

Remember what it is not. It is not a bank deposit. The return is not guaranteed. The value can fall if the things it holds lose value, or if too many people withdraw at once. That last risk becomes very important when we put a fund on a blockchain.

**Key facts**

| Term | Meaning |
|---|---|
| Fund | A shared pool of money invested by a manager |
| Money market fund | A fund holding short-term, relatively safe instruments |
| Unit | Your slice of the pool |
| NAV per unit | (Value of holdings − costs) ÷ number of units |

Example: ₦100,000 at ₦100 per unit = 1,000 units. At 19% a year: about ₦101,460 after one month, ₦119,000 after twelve (if the rate held).
Nigeria, Oct 2026: 50 funds, ₦6.90 trillion, 959,866 unitholders (press analysis of SEC data).

**Check yourself**

1. A fund is worth 5 billion naira and has 50 million units. What is one unit worth?
2. Name two differences between a money market fund and a bank deposit.

## Lesson 2. Returns, compounding and YTD yield

*Listen: `audio/02-returns-and-ytd-yield.wav`*

A yield is the income an investment pays, written as a percentage of what you put in. The important question is always: over what period?

An annual yield is the rate for a full year. A monthly yield is the rate for one month. You cannot simply divide an annual rate by twelve if the income is reinvested, because each month you also earn on last month's income. That is compounding. Nineteen percent a year, compounded, is about one point four six percent a month, not one point five eight percent.

Now YTD. It stands for year to date. It means from the first of January up to a stated day. So a year to date figure on the thirty first of October covers ten months.

Here is the trap. A YTD yield can mean two different things.

Meaning one: the actual gain you made from January to today. If that is nineteen percent after ten months, it is a very strong result.

Meaning two: the pace of earnings so far, converted into a yearly rate. This is called an annualised yield. If the annualised yield is nineteen percent, then after ten months you have actually earned only about fifteen and a half percent.

On the same five million naira, those two meanings differ by about one hundred and seventy thousand naira.

In the Nigerian ranking we read, one fund showed eighteen point nine three percent year to date, and the article multiplied five million naira by that full figure. If that number had truly been earned in only ten months, it would equal about twenty three percent a year, which is well above treasury bills. So my judgement is that it is most likely an annual rate. But that is an inference. Before you invest, or before we publish, ask the fund manager: is this annualised, or the actual return since January, and is it after fees?

One more idea: real yield. Inflation is the speed at which prices rise. If your fund pays nineteen percent, and prices rise by fifteen point six nine percent, your purchasing power grows by only about two point nine percent. The big number you see is mostly inflation compensation.

So whenever you see a yield, ask four questions. Over what period? Annualised or actual? Before or after fees and tax? And how much is left after inflation?

**Key facts**

```
monthly rate = (1 + annual)^(1/12) − 1        19% a year → 1.4602% a month
10 months at 19% annualised = (1.19)^(10/12) − 1 = 15.60%
real yield = (1 + yield) ÷ (1 + inflation) − 1 = 1.19 ÷ 1.1569 − 1 = 2.86%
```

On ₦5,000,000 at 18.93%: ₦946,500 if it is the actual gain; about ₦777,000 after ten months if it is annualised.
Inflation figure used: 15.69% (April 2026, from a search summary).

**Check yourself**

1. A fund shows 12% annualised. Roughly what have you earned after 6 months?
2. A fund pays 20% and inflation is 25%. What happened to your purchasing power?

## Lesson 3. Treasury bills and fixed deposits

*Listen: `audio/03-treasury-bills-and-fixed-deposits.wav`*

A treasury bill is a short loan to the government. In Nigeria they run for ninety one, one hundred and eighty two, or three hundred and sixty four days, and they are sold at auction.

A bill pays no monthly interest. Instead you buy it below its face value, and receive the full face value at the end. The gap is your income.

Nigerian auction results quote a stop rate. This is a discount rate: it is measured against the face value, not against the money you actually pay. That makes it look smaller than your real return.

Example. The stop rate is fifteen point eight nine percent for three hundred and sixty four days. For a bill that repays one hundred thousand naira, you pay about eighty four thousand, one hundred and fifty four naira. You gain fifteen thousand, eight hundred and forty six naira. But that gain is on eighty four thousand, not on one hundred thousand. So your true yield is about eighteen point nine percent. I used the usual day count of three hundred and sixty five, and we still need to confirm it against an official auction sheet.

The lesson: never compare a fund's yield with a bill's stop rate. Compare true yield with true yield.

A fixed deposit is different. You lend money to a bank for a fixed period at an agreed rate. If you break it early, you usually lose some interest. Your risk is the bank. Data we found put the average three month deposit rate at about eleven percent in March twenty twenty six. One commercial blog claims some providers pay up to twenty seven percent, but that is weak evidence.

Now put all three side by side. The money market fund is a pool, you can usually leave quickly, and it spreads your risk across many holdings. The treasury bill is a single government claim that you can hold to maturity or sell. The fixed deposit is a promise from one bank, locked for a term, and usually not transferable to someone else.

That last point matters for tokenization. Something that cannot be transferred is hard to turn into a tradable token. That is one reason we chose to begin with money market funds.

**Key facts**

```
price = face × (1 − stop rate × 364/365) = 100,000 × (1 − 0.1589 × 364/365) ≈ 84,154
true yield = (100,000 / 84,154 − 1) × 365/364 ≈ 18.88%
```

| | Money market fund | Treasury bill | Fixed deposit |
|---|---|---|---|
| What you hold | Units of a pool | A government claim | A bank's promise |
| Income | Daily accrual or payouts | Discount to face value | Agreed interest |
| Getting out | Redeem, usually within days | Sell or wait | Break early with a penalty |
| Transferable | Units, through the fund | Yes, in the market | Usually no |

The day-count convention still needs confirming.

**Check yourself**

1. Why is a bill's true yield higher than its stop rate?
2. Which of the three is hardest to tokenize as a tradable token, and why?

## Lesson 4. Tokenization: what changes

*Listen: `audio/04-tokenization.wav`*

A token is a digital record on a blockchain. When we tokenize a fund, a token stands for your claim on a fund unit. The blockchain records who holds the token.

Notice what has not changed. The treasury bills and bank deposits inside the fund are still in the traditional financial system, held by a custodian. In most cases it is the fund share that goes on chain, not the assets underneath.

A fund has five basic jobs: creating units, handling money coming in and going out, keeping the ownership record, settling transfers, and governance. Each job can be done on chain or off chain. A European Central Bank study found that about half of tokenized money market funds still treat a traditional register as the official legal record. A transfer agent keeps that register and the blockchain in agreement. So holding a token does not automatically make you the legal owner. The legal link between the token and the unit must be written down and enforceable.

There is also identity. Most tokenized funds only let approved wallets hold the token. This is called allow listing. One technical standard for it is called ERC-3643. Before any transfer, the token checks that the receiver is verified. It also lets an authorised agent freeze tokens, or recover them if a holder loses a key.

There are two main designs. In the first, the fund manager issues the tokens itself. BlackRock and Franklin Templeton have products of this kind. In the second, a wrapper holds other tokenized funds and issues its own token. Ondo Finance has done this.

Why bother? The New York Federal Reserve describes three uses so far. First, holders can swap fund tokens for digital dollars instantly through special pools. Second, other products hold the tokens as reserves. Third, the tokens can be pledged as collateral for trades.

So to tokenize a real fund, you need more than code. You need the legal rights, a trusted ownership record, a transfer agent, identity checks, custody of the assets and of the keys, a daily signed price, a way to get cash out, regulatory approval, and security audits. The code is the smallest part.

**Key facts**

| The real unit already has | The token also needs |
|---|---|
| A registrar | A transfer agent that reconciles chain and register |
| Investor checks | KYC plus a wallet allow-list |
| A custodian | Key custody for issuer and admin keys |
| A daily NAV | A signed on-chain price feed |
| Redemption | Redemption plus a pool or market maker |
| Fund registration | Approval to operate as a tokenization platform |

**Check yourself**

1. Does holding a fund token always make you the legal owner? Why or why not?
2. What is allow-listing?

## Lesson 5. Liquidity and runs

*Listen: `audio/05-liquidity-and-runs.wav`*

Liquidity means how quickly you can turn something into spendable money, without losing value.

A money market fund makes a quiet promise: you can leave soon. But some of what it holds takes time to turn into cash. This gap is called liquidity transformation, and it is the heart of the risk.

A tokenized fund can have three layers of exit. Layer one: ask the fund to redeem your units. This is the real source of cash, but it may only be processed in business hours. Layer two: a pool, funded by the issuer or a partner, swaps your token for digital dollars instantly, as long as the pool has money. Layer three: you sell to another person in an open market, at whatever price they offer.

To handle withdrawals, a fund keeps a buffer: cash or things that mature very soon. As an illustration only, if daily withdrawals typically vary by one and a half percent of the fund, a buffer of about three and a half percent covers ninety nine days out of one hundred. Real withdrawals are lumpier than that simple model, so we must stress test.

Now the run. Imagine withdrawals exceed the buffer. The fund must sell assets quickly, at a discount. That loss lowers the value for those who stayed. Seeing the value fall, more people leave. In our simple model, if the extra panic multiplied by the selling loss is less than one, the stress calms down. If it is one or more, it spirals. That is a run.

Researchers at the Federal Reserve give five warning signs. Liquidity transformation, which we just met. Threshold effects, meaning a line that triggers panic when crossed. Moneyness, meaning people treat the product like cash. Contagion, meaning trouble spreads to others. And reactive investors, who move fast and all together.

Tokens trade at all hours and move in seconds, while the assets underneath settle slowly. So tokenization can make several of these stronger. Nigeria's funds are also moving to market based valuation, which will make price changes more visible. Our first paper must take this seriously.

**Key facts**

```
buffer b = z × daily sigma × sqrt(days)     z = 2.33 for 99%
illustration: 2.33 × 1.5% × 1 ≈ 3.49% of the fund   (sigma is assumed, not measured)

toy run model:  next withdrawals = baseline + κ·λ·(withdrawals − buffer)
calm if κ·λ < 1, spiral if κ·λ ≥ 1      (our own simplified model; needs checking)
```

Five warning signs (Fed framework): liquidity transformation, thresholds, moneyness, contagion, reactive investors.

**Check yourself**

1. In the run model, name two ways a designer could make a run less likely.
2. Why can instant token transfers add risk?

## Lesson 6. Market makers and arbitrage

*Listen: `audio/06-market-makers.wav`*

A market maker is a firm that stands ready both to buy from you and to sell to you. It quotes two prices: a lower one at which it buys, the bid, and a higher one at which it sells, the ask. The gap is the spread, and it pays the market maker for taking risk.

The risk is inventory. If everyone sells to the market maker, it ends up holding a large pile of tokens that may lose value or be hard to turn into cash. So when its pile grows, it lowers its prices to attract buyers and discourage sellers.

For a fund token there is a natural anchor: the net asset value. If the token trades below it, someone can profit by buying cheaply and redeeming at full value. This is arbitrage, and it pulls the price back.

Example. The fund unit is worth one hundred. The token trades at ninety nine point two. You buy it and redeem. The fee is zero point two, and you wait three days. Your borrowing costs more than the token earns while you wait, which costs about zero point zero five. Your profit is about zero point five five. People will keep doing this until the gap shrinks to roughly the cost of doing it.

That gives a useful rule. The discount that can survive is about the fee, plus the cost of waiting, plus a payment for the risk that redemption fails. If redemption is instant and reliable, the discount stays tiny. If redemption is slow, queued, or blocked, the discount can grow large.

In calm markets, a token of a money market fund should barely move, so spreads can be narrow. The real danger for the market maker is not daily price swings. It is being stuck when redemption is delayed.

An honest gap: in all our searching, I found no solid record of how market makers behaved during a real redemption crisis in these products. That is a chance for our research. We can simulate it.

**Key facts**

```
profit ≈ discount − fee − (funding cost − token yield) × wait − risk premium
example: 0.80 − 0.20 − 0.05 − 0 ≈ 0.55 per 100
funding 25%, token yield 19%, wait 3 days

no-arbitrage band:  |discount| ≤ fee + (c − y)·Δ + ρ(Δ)      (our derivation; needs checking)
```

**Check yourself**

1. If redemption is suspended for a week, what happens to the allowed discount?
2. What is the spread paying the market maker for?

## Lesson 7. Splitting and selling monthly returns

*Listen: `audio/07-splitting-monthly-returns.wav`*

You asked how to tokenize the monthly returns. The key idea is that one investment can be split into pieces.

Think of a unit as two bundles. Bundle one is your original money, returned at the end. Bundle two is the stream of monthly income along the way. We can give each its own token. The first is called the principal token. The second is called the yield token.

To price them, we need one more idea: present value. Money later is worth less than money now, because money now can earn interest. So we shrink each future payment back to today.

Example. One hundred naira pays one point five naira at the end of every month for a year, and then returns the one hundred. Suppose investors demand twenty percent a year. The first month's payment is worth about one point four eight today. The twelfth is worth only one point two five. All twelve together are worth about sixteen point three three. The one hundred returned after a year is worth about eighty three point three three. Add them, and the whole unit is worth about ninety nine point six six.

So you could sell the monthly income to someone who wants cash flow, and keep the principal, or the opposite. Someone who buys the principal token at eighty three and receives one hundred has locked in a fixed return. Someone who buys the yield token wins if future rates turn out higher than the price assumed, and loses if they turn out lower.

You can even make twelve separate tokens, one for each month.

Two warnings. First, a money market fund's income is not fixed. It moves with interest rates, so the yield token carries real risk. Research on a large yield trading market shows that large surprises happen more often than a normal bell curve suggests. Second, the draft Nigerian securities rules restrict synthetic and derivative style products without approval. These split tokens may fall inside that. We need a lawyer's view before building them.

**Key facts**

```
monthly discount factor v = 1.20^(−1/12)
yield strip  = 1.5 × (v + v² + ... + v¹²) = 16.330
principal    = 100 × v¹² = 83.333
whole unit   = 99.663
month 1 payment today = 1.477      month 12 payment today = 1.250
```

Principal token = locks a fixed return. Yield token = a bet on future income.

**Check yourself**

1. Why is the month-12 payment worth less today than the month-1 payment?
2. Who gains if interest rates fall sharply: the principal token holder who already locked in, or the yield token buyer?

## Lesson 8. Nigerian rules, post-quantum, and what we do not know

*Listen: `audio/08-nigeria-rules-and-post-quantum.wav`*

In Nigeria, two regulators matter. The Securities and Exchange Commission, the SEC, covers securities, including funds. The Central Bank, the CBN, covers payments and stablecoins. A stablecoin is a digital token designed to hold a steady value, such as one naira or one dollar.

The central bank issued rules in November twenty twenty six. Issuers of naira stablecoins need at least ten billion naira of capital, and issuers of foreign currency stablecoins need fifteen billion. The SEC has published draft rules. They are not yet law. In that draft, a platform that tokenizes real assets needs five hundred million naira of capital. Tokenizing money market instruments needs approval, every token needs a liquidity rating, and trading these tokens between investors needs authorisation. So we should not assume we can issue anything ourselves. Partnering with a licensed fund manager is one route to study.

Now quantum computers. Today's blockchains prove who owns what using digital signatures. A powerful enough quantum computer could break the common ones. A fund record has to stay trustworthy for years. The United States standards body published new quantum resistant standards in twenty twenty four. Their signatures are much larger, so they cost more to use on a blockchain. The design lesson is crypto agility: build so that the signature method can be replaced without rebuilding everything. Protect the most powerful keys, the issuer's and the price publisher's, most strongly.

Finally, what we do not know yet. Our fund data comes from press reports, not the SEC's own files. We have not read a fund's prospectus, so we do not know exactly how each one pays income. We need to confirm the treasury bill convention. Reports disagree on the current central bank policy rate. And we have no evidence on how market makers behave in a crisis.

Good research begins by being precise about what you do not know. Your next step is to answer the questions after each lesson without looking. Then we start writing the first paper, on money market funds.

**Key facts**

| Item | Figure | Status |
|---|---|---|
| CBN naira stablecoin issuer capital | ₦10bn | In force (5 Nov 2026) |
| CBN foreign-currency stablecoin issuer capital | ₦15bn | In force |
| SEC tokenization platform (RATOP) capital | ₦500m | Draft, not law |
| NIST standards ML-KEM, ML-DSA, SLH-DSA | published Aug 2024 | Final |

**Check yourself**

1. Which regulator covers a money market fund, and which covers a naira stablecoin?
2. What does crypto-agility mean?

---

## Answers

**Lesson 1**

1. 5,000,000,000 ÷ 50,000,000 = ₦100.
2. It is a share of a pool of securities, not a loan to one bank; its return is not guaranteed and its value can change.

**Lesson 2**

1. (1.12)^0.5 − 1 = 5.83%.
2. (1.20 ÷ 1.25) − 1 = −4%. You lost purchasing power.

**Lesson 3**

1. The stop rate divides the gain by face value; true yield divides it by the smaller price you paid.
2. The fixed deposit, because it is usually not transferable.

**Lesson 4**

1. No. In about half of tokenized funds the legal record is a traditional register; the token's legal link must be defined.
2. Only approved wallets can hold or receive the token.

**Lesson 5**

1. Raise the buffer; reduce selling losses (hold assets that sell cheaply); reduce panic withdrawals with notice periods, gates or fees.
2. Holders can leave much faster than the underlying assets can be turned into cash.

**Lesson 6**

1. It widens, because waiting costs more and the risk premium rises.
2. For holding inventory risk, including being stuck when redemption is slow.

**Lesson 7**

1. It is further away, so it is discounted more.
2. The one who locked in. The yield token buyer receives less income than they paid for.

**Lesson 8**

1. The SEC covers the fund; the CBN covers the stablecoin.
2. Being able to replace the cryptographic method without rebuilding the system.
