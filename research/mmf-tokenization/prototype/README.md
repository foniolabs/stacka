# Prototype: tokenised money market fund with trading and safeguards

A **reference model in Python**, not a smart contract and not a product. It states the rules precisely and tests them before they are written in Solidity. No network, no real money, no real investors.

## Run it

Python 3, standard library only. From this folder:

```bash
python -m unittest test_mmf_model
```

```bash
python run_scenarios.py
```

## What is in it

| File | Content |
|---|---|
| `mmf_model.py` | The fund: verified holders, daily income, transfers, market maker, redemption queue, penalty, pause |
| `test_mmf_model.py` | 23 tests, one group per safeguard, plus a check that the books balance day after day |
| `run_scenarios.py` | Calm, busy, panic and severe selling days |

## Safeguards

| Safeguard | Rule |
|---|---|
| Early-exit penalty | 25% of income if held under 30 days, on redemption, transfer or market-maker sale |
| Pause | Stops every way in and out; needs manager and trustee, a reason and an end date; accepted requests are still paid |
| Market maker cash | Orders settle together at a daily cut-off; everyone gets the same fraction and price; the rest is queued with the fund; price worsens up to 2%; seller can refuse |
| Redemption queue | Same day, same payment date; if fund cash is short, same fraction |

Where the numbers come from, and which are our own choices, is marked in the code and in [Section 4](../paper1/section-4-what-the-token-would-be.md).

## What it does not do yet

- No blockchain code. The next step is Solidity contracts on a test network.
- No tax, fees, losses from default or interest-rate moves.
- Behaviour is not modelled: sellers do not react to the price or to each other.
- A pause can be renewed without a total limit.
- A seller could order more than they want to get a bigger share. Nothing stops this yet.

## Smart contracts (test network only)

`contracts/` holds a Solidity version of the same rules (Foundry project).

- `src/TokenizedFund.sol` — the fund: verified holders only, no approve/transferFrom, income lots, penalty on every exit, two-party pause with expiry, daily pro-rata market-maker settlement, redemption queue with same-day-same-terms.
- `src/TestNaira.sol` — pretend naira, anyone can mint, no value.
- `test/TokenizedFund.t.sol` — 30 tests mirroring the Python ones, plus 5 cross-check tests (`Conformance.t.sol`) and 3 playground tests. Run: `cd contracts; forge test`.

Not done yet: no deployment script or testnet deployment, no audit, identity check is a simple allow-list (not full ERC-3643), the fund's real investments are off-chain (the contract only holds cash it is given), maker funding and over-ordering are still open, tests use whole-naira amounts with a small rounding tolerance, and the contract is not yet cross-checked number-for-number against the Python model.

### Deploying
Local check (done, works): `anvil`, then
`forge script script/Deploy.s.sol --rpc-url http://127.0.0.1:8545 --broadcast --private-key <anvil dev key>` with `MANAGER`, `TRUSTEE`, `MAKER` set to three different addresses.

Public testnet (e.g. Base Sepolia): same command with the testnet RPC URL and a throwaway wallet funded from a faucet. Use a new wallet that holds nothing real, and never reuse a real key. Pretend naira is minted with `TestNaira.mint`.

### Public test deployment (Base Sepolia, chain 84532), 9 December 2026
Pretend money only. Unaudited. Throwaway wallets; keys not stored in this repository.

| Item | Address |
|---|---|
| TestNaira | `0x4Cf7E403D37C873c9fEe076Dc360c8F81c54a156` |
| TokenizedFund | `0xa423401B0BD260b4877a69e45A704D3E791c6DAb` |
| Manager | `0x7B9dB63641e1e1341AD7110B73bBb47De44cD85e` |
| Trustee | `0xde6711768631290c6C6bF9C25e23aFd45ed40485` |
| Market maker | `0xc905c86121F41123581cA8165e335e3b37312a90` |

Smoke test on-chain: verify a holder, subscribe 1,000 tNGN (1,000 units issued), one signature does not pause, manager plus trustee do, and a subscription while paused is refused. The pause was set for one business day, so the fund is paused until it ends by itself.


## Cross-check: contract against Python model (9 December 2026)

`crosscheck.py` runs five scenarios on the Python model and writes the expected numbers to `contracts/test/conformance.json`. `contracts/test/Conformance.t.sol` replays each scenario on the contract and compares. Run: `python crosscheck.py` then `cd contracts; forge test --match-contract Conformance -vv`.

| Scenario | What is compared | Largest gap |
|---|---|---|
| S1 Seller keeps income | Ada's income at transfer and at day 90, Bola's income | ₦0.0000003 |
| S2 Penalty on redemption | Income of Ada, Bola, Chidi after the penalty is shared | ₦0.00000004 |
| S3 Maker cash shared | Units sold, units queued, price, cash paid, maker cash left | ₦0.00014 on units; price differs by 0.0000000033 |
| S4 Large redemption day | Due dates of three requests | exactly equal |
| S5 Fund short of cash | Cash before paying, amount each holder receives | ₦0.000000005 |

The gaps are rounding: the Python model rounds down to ₦0.00000001 at each step and prices to 8 decimals, while the contract works to 18 decimals. Tolerances are written in the test (₦0.000001 for income and payments, ₦0.001 for market-maker sales, 1e-8 on price).

Known differences that the five scenarios do not exercise:
- **Penalty sharing.** The contract shares a penalty at once, by units held at that moment. The Python model keeps it in a pot and shares it by units held when income is paid. They agree when holders do not change in between.
- **Where the fund's cash comes from.** The Python model adds income and maturing investments to cash by itself. The contract's cash only changes when the manager moves it.
- **Weekends.** The Python model pays only on business days. The contract pays any day once a request is due; due dates are always business days.

**What the cross-check found.** It led to one fix in the contract: the 25% large-redemption test could run after a later subscription had changed the fund's size. It now runs before any change to supply, with its own regression test.

## Playground (Base Sepolia)

`contracts/src/PlaygroundFund.sol` is the same fund with a shared test clock (anyone can move it forward 1 to 60 days), open verification, and open manager, trustee and market-maker actions, so anyone can try every case without waiting. The rules are inherited unchanged. The website page `/playground` calls it from a browser wallet.

| Item | Address |
|---|---|
| PlaygroundFund | `0x7e8Df68C3CEe893e73327f15886D0433a265b2bB` |
| TestNaira (playground) | `0x2CCC57D07AD445A1eaC22b4596FeCB5CCB6aA241` |

### Live run of the timing rules (clock moved with the playground)
Three holders (₦100,000, ₦200,000, ₦700,000) and a market maker with ₦60,000, run on the public chain:
- **Penalty.** After 10 days Ada redeemed 20,000 units and kept ₦69.8630 (hand calculation ₦69.8630). Bola's income was ₦936.2594, equal to the hand calculation including his share of the penalty.
- **Sharing.** At day 31 Ada ordered 80,000 and Bola 200,000. Both sold 21.63% at a 0.9333% discount, and the maker's cash was fully used. The rest went to the fund's queue.
- **Short fund cash.** With the fund's cash cut to ₦150,000, Ada's older request was paid first. The two same-day requests were each paid 59.24% of what they asked.
- **Pause.** One signature did not pause. Two did. A purchase while paused was refused, and the pause ended by itself.

Note: the first public deployment (`TokenizedFund` at `0xa423…6DAb`) was made before the large-redemption fix described above. The playground contract includes the fix.


### Playground without a wallet
The default mode of `/playground` ("Try it now") runs the compiled `PlaygroundFund` bytecode on an in-memory EVM (`@ethereumjs/evm`) inside the visitor's browser: no wallet, no gas, no shared state. Visitors switch between three savers and the manager, trustee and market maker, and four guided stories set up each case. Moving time forward also runs the fund's daily routine (settle sell orders, pay due withdrawals, maker redeems). Numbers match the live-chain run above.

After changing the contracts: `forge build` in `contracts/`, then `npm run sandbox:artifacts` at the repository root to refresh the bytecode used by the website.
