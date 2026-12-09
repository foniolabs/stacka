# Post-quantum notes (before any build)

As of 2026-11-25. Sources are thin: official NIST pages and Ethereum Foundation material, read as search summaries only. Treat every date as provisional until checked against the primary page.

## What is settled and what is not

| Item | Status | Source |
|---|---|---|
| FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), FIPS 205 (SLH-DSA) | Final, published 13 Aug 2024 | NIST (C4) |
| FN-DSA (Falcon, FIPS 206) | In development; one non-official source says a final is expected late 2026 or early 2027 | NIST, Wikipedia (weak) |
| HQC (backup key-establishment) | Selected 11 Mar 2025; draft and final dates unconfirmed | NIST |
| NIST IR 8547, transition to PQC | Draft | NIST |
| CSWP 39, crypto-agility guidance | Final, June 2026 | NIST |
| SP 800-230, extra SLH-DSA parameter sets | Draft | NIST |
| Ethereum migration path | Account abstraction (EIP-8141), no flag day; timing inconsistent across pages (Hegotá 2H 2026 versus 2027) | pq.ethereum.org, ethereum.org (C3) |
| Signature scheme for transactions | ML-DSA primary, SLH-DSA conservative fallback (an Ethereum Foundation-commissioned brief, reported secondhand) | C3 |
| Signature size | ML-DSA-44 about 2,420 bytes against 65 for ECDSA, adding roughly 37,680 gas of calldata per transaction (one analysis) | secondary |
| Signature aggregation | Unsolved at the consensus layer | C3 |

## Why post-quantum matters for a fund token

1. **Long-lived records.** A tokenized fund unit is a legal claim recorded for years. Ownership records signed with a scheme that falls later could be forged retroactively ("harvest now, forge later" on public keys).
2. **Concentrated, high-value keys.** The issuer, the agent that can freeze or force-transfer (ERC-3643 agent role), the NAV oracle signer and the custody keys are few and valuable. A forged issuer or oracle signature is far worse than one forged user signature.
3. **Investor wallets.** Retail keys matter, but users can migrate over time if the account model allows it.
4. **Regulatory direction.** NIST and other bodies are setting transition timelines; a regulated product will be expected to show a migration plan.

## Where cryptography sits in the system

| Component | What is signed or encrypted | PQ concern |
|---|---|---|
| Investor wallet | Transaction signatures | Account model must allow swapping the signature scheme (account abstraction) |
| Allow-list / identity registry | KYC claims signed by trusted issuers | Claim signatures need a PQ or hybrid option |
| Issuer and agent keys | Mint, burn, freeze, forced transfer, pause | Highest value; use conservative hash-based or hybrid schemes, multi-party control |
| NAV oracle | Signed price feed | Signature must stay verifiable for the record's life; consider hash-based |
| Custody and HSM | Key storage and signing | Needs HSM support for ML-DSA, SLH-DSA, ML-KEM |
| Off-chain record and APIs | TLS, document signing, backups | ML-KEM hybrid key exchange; long-term archival signatures |
| Bridges and cross-chain messages | Message attestations | Often the weakest link; avoid or design for PQ |
| Smart-contract upgrades | Admin multisig | PQ or hybrid multisig |

## Design principles to carry forward

1. **Crypto-agility first.** Design so that signature schemes can be replaced without redeploying assets (NIST CSWP 39).
2. **Hybrid transition.** Combine a classical and a PQ signature for high-value operations so that security holds if either survives.
3. **Hash-based for the few, lattice for the many.** SLH-DSA (large signatures, conservative assumptions) for issuer, oracle and archival signatures where size is acceptable; ML-DSA for higher-volume signing.
4. **Account abstraction for users.** Let each account choose its verification logic, so migration is per-account, not a flag day.
5. **Mind the cost.** Signature size drives gas and storage. Batch, aggregate where possible, or settle on a chain or rollup where the cost is tolerable.
6. **Keep the legal record independent of any one scheme.** If the register is off-chain with the chain reconciled (as about half of tokenized funds do today), the legal record does not rest entirely on one signature scheme.

## Questions for the research

1. Which parts of a tokenized MMF genuinely need PQ protection on day one, and which can be migrated?
2. What is the on-chain cost per transaction of ML-DSA or SLH-DSA on the candidate chains, and does it suit small retail balances?
3. Is there a PQ-ready identity and claim format compatible with ERC-3643, or do we extend it?
4. Which HSMs and custodians support the NIST algorithms today?
5. What migration deadlines or guidance will Nigerian regulators adopt?
6. Do we need a permissioned chain to control cost and migration, and what do we give up?

## To retrieve and read

FIPS 203, 204 and 205; the NIST IR 8547 draft; CSWP 39; pq.ethereum.org and the EIP-8141 text; the Ethereum Foundation brief on signature choice; any custodian or HSM PQ support statements.
