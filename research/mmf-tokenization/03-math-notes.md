# Mathematics notes (working draft for Paper 2)

As of 2026-11-25. Every formula carries a tag:

- **[paper]** taken from a paper we read, transcribed from extracted text. Check symbols against the original before use.
- **[standard]** textbook result, written from memory. Retrieve and cite the primary source before publishing.
- **[ours]** our own derivation or toy model. Needs checking, and ideally a counter-example hunt.
- **[arithmetic]** a computed example. Numbers were produced by a script on 2026-11-25.

Time is in years unless stated. `τ = T − t`. All yields are effective annual unless stated.

## 1. Returns and conversion

**Monthly equivalent of an annual yield [standard].**

```
r_m = (1 + y)^(1/12) − 1          (compounding)
r_m^simple = y / 12                (simple, overstates the compounded monthly rate)
```

**[arithmetic]**

| Annual y | Compounded monthly | Simple y/12 |
|---|---|---|
| 16.00% | 1.2445% | 1.3333% |
| 18.93% | 1.4552% | 1.5775% |
| 20.00% | 1.5309% | 1.6667% |
| 21.17% | 1.6131% | 1.7642% |
| 24.00% | 1.8088% | 2.0000% |

Paying the compounded monthly amount and reinvesting returns exactly y over twelve months. Paying simple y/12 monthly and reinvesting would return more than y, so a "monthly payout" must state which convention it uses.

## 2. Bills: discount rate versus true yield

For a bill of tenor `t` days, quoted discount rate `d`, face 100, day count 365 [standard; **convention to confirm** against a CBN auction result sheet]:

```
P = 100 · (1 − d · t / 365)
true yield  y = (100 / P − 1) · 365 / t
```

**[arithmetic]** for a 364-day bill:

| Stop rate (discount) | Price | True yield |
|---|---|---|
| 15.89% | 84.154 | 18.88% |
| 16.62% | 83.426 | 19.92% |
| 17.15% | 82.897 | 20.69% |

Why it matters: comparing an MMF's yield to a bill's *stop rate* understates the bill. Compare true yields.

## 3. NAV tokens

**Accumulating token.** Price grows, balance is fixed. **Rebasing token.** Price is 1, balance grows. With daily rates `r_s`:

```
accumulating:  NAV_t = NAV_0 · Π_{s≤t} (1 + r_s)        units = u
rebasing:      balance_t = u · Π_{s≤t} (1 + r_s)         price = 1
value_t = u · NAV_t = balance_t  (equal in both)
```

[ours] Equivalent in value; they differ in wallet behaviour, tax lots, accounting, DeFi integration, and what a "monthly return" looks like.

**Premium or discount** [ours]:

```
d_t = P_t / NAV_t − 1
```

**Mark-to-market sensitivity [standard].** If the fund's assets have modified duration `D`, then for a small yield move `Δy`:

```
ΔNAV / NAV ≈ − D · Δy
```

For a weighted average maturity of 90 days, `D ≈ 0.25 / (1 + y) ≈ 0.21` at y = 19%. A 300bp rise in yields cuts NAV by about `0.21 × 3% ≈ 0.63%` **[arithmetic]**. For a fund whose users expect a stable unit price, that is visible. This is why Nigeria's move to mark-to-market valuation matters (D3).

## 4. Yield tokenization

### 4.1 What the paper gives us

Nadkarni and Viswanath (B1). **[paper]**

- *Yield-bearing token* `A`: accrues a reward paid in `A`, a numeraire `N`, or a mix.
- *Yield function* `Y(t, X_t)`: continuously accrued yield, depending on underlying price processes `X_t`.
- *Yield tokenizer*: deposit `A` for a time to maturity `T`; mint a **principal token** `P` and a **yield token** `Y`.
- **Theorem 1:** the price of the yield token with maturity `T` at time `t` is

```
P_YT(t, X_t) = E*[ ∫_t^T exp(−∫_t^s r(u) du) · Y(s, X_s) · X_s  ds | X_t ]
dX_t = r(t) X_t dt + σ_t dW_t        (risk-neutral dynamics)
```

- A corollary says prices across different maturities are consistent (no risk-free arbitrage).
- The paper designs AMMs with a menu of bonding curves and a fixed-rate lending protocol. **We have not read those sections.**

Secondary sources state the identity `P_SY = P_PT + P_YT` (the wrapped token equals principal plus yield) and that the PT price converges to 1 at expiry. We have not seen these in a primary source.

### 4.2 A deterministic version for a naira MMF [ours]

Assumptions: a unit pays monthly returns `c` (as a fraction of principal) at the end of months `k = 1..12`, then returns principal 1; the discount rate is a constant effective annual `y_d`, so the monthly factor is `v = (1 + y_d)^(−1/12)`.

```
P_PT = v^12                       (zero-coupon principal strip)
P_YT = c · Σ_{k=1..12} v^k        (strip of the twelve monthly returns)
P_SY = P_PT + P_YT                (value of the whole unit)
implied APY of the PT:  (1 / P_PT)^(1/τ) − 1
```

**[arithmetic]** with `c = 1.5%` per month and `y_d = 20%`, per 100 of principal:

| Piece | Value |
|---|---|
| PV of 12 monthly returns (yield strip) | 16.330 |
| PV of principal (principal strip) | 83.333 |
| Whole unit | 99.663 |

The whole unit trades a little under par because `c = 1.5%` per month is about 19.56% simple annual, below the 20% discount rate.

**Individual monthly strips (option D in the findings).** The twelve payments are twelve zero-coupon claims. The price of the month-`k` strip is `c · v^k`. A holder can sell any month's return, and the strip prices form a discount curve.

**Break-even for a yield-token holder** [ours]: the holder gains if the realised sum of returns exceeds the price paid, i.e. if realised yields beat the yield implied by the price. This is the exposure the draft SEC rules may treat as synthetic (see findings, section 8).

### 4.3 With rate uncertainty

Replace constant `y_d` by the Theorem 1 expectation and let rates move. Questions for the paper:

1. Is a flat-rate discount enough for a short-dated naira product, or do we need a short-rate model (Vasicek or Cox-Ingersoll-Ross [standard]) calibrated to bill auctions?
2. B3's heavy-tailed yield data suggest Gaussian shocks understate risk. Compare against a heavy-tailed model.
3. What is the right numeraire for a naira product with a dollar-stablecoin settlement leg?

## 5. Liquidity

### 5.1 Buffer sizing, simple form [ours, standard approximation]

Let `R_h` be redemptions over horizon `h` as a fraction of AUM, approximately normal with standard deviation `σ_R·√h`. To cover redemptions with probability `1 − ε`:

```
b = z_{1−ε} · σ_R · √h
```

**[arithmetic]** with an *illustrative* daily `σ_R = 1.5%` (not measured):

| Confidence | Horizon | Buffer (share of AUM) |
|---|---|---|
| 95% | 1 day | 2.47% |
| 99% | 1 day | 3.49% |
| 99% | 5 days | 7.80% |

Caveats: redemptions are fat-tailed and cluster, so a normal approximation understates tail risk. Use stress scenarios, `b ≥ max over scenarios` of stressed outflow, and a liquidity-coverage form: `liquid assets / stressed net outflows ≥ 1`.

### 5.2 A toy run-and-fire-sale model [ours]

Let `x₀` be baseline redemptions (fraction of AUM), `b` the liquid buffer, `λ` the price impact per unit of forced sale, and `κ` the extra redemptions triggered per unit of NAV loss. If redemptions `x` exceed `b`, the fund sells `s = x − b` at a loss `λ·s` to remaining holders. Next-round redemptions:

```
x' = x₀ + κ · λ · (x − b)^+
```

- If `κλ < 1`, a fixed point exists: `x* = (x₀ − κλb) / (1 − κλ)` for `x₀ > b`. Stress is finite.
- If `κλ ≥ 1`, the sequence diverges once `x > b`: a run. The threshold effect in the Fed framework (A2) appears as the kink at `x = b`.

Design levers read off the model: raise `b` (buffer), cut `λ` (assets that sell with little impact), cut `κ` (gates, fees, notice periods). IMF WP/26/5 (A7) models the same loop for stablecoin issuers; read it and compare. **Needs checking, including whether the linear forms are reasonable.**

### 5.3 Bank-run background [standard]

Diamond and Dybvig (1983): liquidity transformation creates multiple equilibria, one of them a run. Retrieve and cite.

## 6. Market making and arbitrage

### 6.1 The no-arbitrage band around NAV [ours]

An arbitrageur buys a token at a discount `d < 0` and redeems at NAV after a delay `Δ` (years), paying fee `f` and funding cost `c`. If the token accrues yield `y` while waiting:

```
profit ≈ |d| − f − (c − y) · Δ − ρ(Δ)
no-arbitrage band:   |d| ≤ f + (c − y) · Δ + ρ(Δ)
```

`ρ(Δ)` is a risk premium for redemption failure or gating over the delay. Wider `Δ` (redemption only in business hours, queues) widens the band. If `c > y` the carry is a cost; if the token accrues yield faster than funding costs, waiting is cheap. This is why instant redemption pools shrink the band and why a gated redemption lets discounts open.

### 6.2 Quoting model [standard, from memory]

Avellaneda and Stoikov (2008), inventory `q`, mid `s`, risk aversion `γ`, volatility `σ`, arrival-intensity parameter `k`:

```
reservation price:  r(s, q, t) = s − q · γ · σ² · (T − t)
optimal total spread:  δ = γ · σ² · (T − t) + (2 / γ) · ln(1 + γ / k)
```

Adapting it to a NAV-anchored asset: `s ≈ NAV`, ordinary `σ` is tiny, so quotes are tight in calm markets. The real inventory risk is **gate and delay risk** (section 6.1), which the classic model omits. The research task is to add a redemption-state variable and see how spreads and inventory limits change. **Retrieve the original paper before relying on the formulas above.**

### 6.3 AMMs for pegged and expiring assets

- Constant-sum curves give zero slippage but can be drained; hybrid invariants (Curve StableSwap [standard]) blend constant-sum and constant-product to give low slippage near the peg and rising slippage away from it. **Retrieve the whitepaper.**
- For principal tokens the curve must move over time so the price converges to 1 at expiry (secondary summary of Pendle). **We have not seen the formula; read Pendle's docs and B1 section 4.**

## 7. FX and real returns

For a naira-denominated product held by someone whose cost basis or exit is in dollars.

**Real yield [standard]:**

```
real = (1 + y) / (1 + π) − 1
```

**[arithmetic]** with the April 2026 headline inflation of 15.69% (from a search summary): a nominal 18.93% gives 2.80% real; 21.17% gives 4.74%; 15.89% gives 0.17%.

**Dollar return [standard]:** with `S` the dollar value of one naira, over the holding period

```
USD return = (1 + y) · (S_T / S_0) − 1
```

**[arithmetic]** with y = 18.93% and a 10% naira depreciation (`S_T/S_0 = 0.9`): `1.1893 × 0.9 − 1 = 7.04%`.

**Covered interest parity [standard]:** `F / S = (1 + i_NGN) / (1 + i_USD)`. The forward discount the market charges for holding naira is roughly the interest differential. A naira yield that looks high is largely this compensation. Retrieve a source and the Nigerian forward data before using it.

## 8. Simulation study (plan)

1. Calibrate a short-rate model to 2026 bill auction data (needs the primary auction results).
2. Simulate daily NAV under the mark-to-market rule for a fund with a stated duration.
3. Simulate redemption flows with clustering and a regime switch; run the toy run model and a richer agent-based version.
4. Quote a market maker with the adapted model; measure premium and discount in calm and stressed regimes.
5. Price the monthly strips under flat and stochastic rates; test the no-arbitrage identity numerically.
6. Report buffer size, discount distribution, and run thresholds as functions of buffer, gate and fee design.

## 9. Verification list

- [ ] Transcribe B1's equations from the PDF and re-derive Theorem 1; read sections 3 to 5.
- [ ] Read Pendle docs for SY, PT, YT definitions and the AMM curve.
- [ ] Re-derive the no-arbitrage band and the run model; look for failure cases.
- [ ] Retrieve Avellaneda and Stoikov, Diamond and Dybvig, Curve StableSwap.
- [ ] Confirm the bill day count and the stop-rate convention.
- [ ] Replace the illustrative `σ_R = 1.5%` with measured fund flow data.
- [ ] Decide the numeraire and FX treatment for a naira product with a dollar leg.
