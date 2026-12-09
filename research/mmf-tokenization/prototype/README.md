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
- `test/TokenizedFund.t.sol` — 29 tests mirroring the Python ones. Run: `cd contracts; forge test`.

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
