# Ethereum, the EVM, and Wallets — Deep Research Notes

> Source material for interactive DeFi tutorial, module 02.
> Audience: software engineers who want ELI12 analogies AND real technical depth.
> All facts verified against 2025–2026 sources; source URLs listed per section.

---

## Table of Contents

- [Part A: Ethereum & the EVM](#part-a-ethereum--the-evm)
  - [A1. Ethereum as a World Computer / Global State Machine](#a1-ethereum-as-a-world-computer--global-state-machine)
  - [A2. Account Types: EOA vs Contract Accounts](#a2-account-types-eoa-vs-contract-accounts)
  - [A3. Transactions: Fields, Lifecycle, Mempool](#a3-transactions-fields-lifecycle-mempool)
  - [A4. Smart Contracts: Bytecode, Solidity, Immutability](#a4-smart-contracts-bytecode-solidity-immutability)
  - [A5. The EVM Execution Model: Opcodes, Stack, Gas per Opcode](#a5-the-evm-execution-model-opcodes-stack-gas-per-opcode)
  - [A6. Gas in Depth: Metering, EIP-1559, Base Fee, Tips, Out-of-Gas](#a6-gas-in-depth-metering-eip-1559-base-fee-tips-out-of-gas)
  - [A7. Nonce, Ordering, and the Mempool](#a7-nonce-ordering-and-the-mempool)
  - [A8. How Blocks Get Built (PBS, MEV)](#a8-how-blocks-get-built-pbs-mev)
- [Part B: Wallets & Keys](#part-b-wallets--keys)
  - [B1. Public/Private Key Cryptography (ECDSA / secp256k1)](#b1-publicprivate-key-cryptography-ecdsa--secp256k1)
  - [B2. Ethereum Address Derivation](#b2-ethereum-address-derivation)
  - [B3. Seed Phrases & HD Wallets (BIP-39 / BIP-32 / BIP-44)](#b3-seed-phrases--hd-wallets-bip-39--bip-32--bip-44)
  - [B4. Signing Transactions and Messages (EIP-191, EIP-712)](#b4-signing-transactions-and-messages-eip-191-eip-712)
  - [B5. Custodial vs Non-Custodial Wallets](#b5-custodial-vs-non-custodial-wallets)
  - [B6. Hot vs Cold Wallets, Hardware Wallets](#b6-hot-vs-cold-wallets-hardware-wallets)
  - [B7. Browser Wallets & WalletConnect](#b7-browser-wallets--walletconnect)
  - [B8. Account Abstraction: ERC-4337, EIP-7702, Smart Wallets](#b8-account-abstraction-erc-4337-eip-7702-smart-wallets)
  - [B9. Security Best Practices & Key-Loss/Theft Scenarios](#b9-security-best-practices--key-losstheft-scenarios)

---

# Part A: Ethereum & the EVM

---

## A1. Ethereum as a World Computer / Global State Machine

**One-liner:** Ethereum is a single, globally shared computer whose state (every account's balance, code, and storage) is replicated and updated in lockstep by thousands of nodes around the world.

### ELI12 Analogy

Imagine a massive shared Google Sheet — but instead of Google controlling it, millions of computers all around the world each hold an identical copy. When anyone wants to change a number in the sheet, they broadcast their proposed change ("transaction"), the computers reach agreement on whether it's valid, and then every single copy updates simultaneously. Nobody can secretly alter just their own copy, because the other millions would immediately reject the mismatch.

Now make that sheet capable of running programs, not just storing numbers. A cell can hold code: "If Alice sends 10 coins to this cell, automatically forward 9 coins to Bob and keep 1 as a fee." These self-running programs are smart contracts. The entire planet shares one execution environment — the Ethereum Virtual Machine (EVM) — and it runs every program the same way on every node, so you never have to trust any single server.

### How It Works (Technical)

Ethereum formalizes this as a **deterministic state transition function**:

```
Y(S, T) = S'
```

- `S` = current world state (a Merkle Patricia Trie of all accounts)
- `T` = a set of transactions in a block
- `S'` = new world state after applying every transaction in order

The **world state** is stored as a **Modified Merkle Patricia Trie (MPT)**. Each account is a leaf node; the root hash of the entire tree is committed to in every block header (`stateRoot`). Any single-byte change in any account produces a completely different root hash, making tampering detectable.

Account state is a 4-tuple stored at each address:
```
{
  nonce:       uint64   // tx count (EOA) or contract creation count
  balance:     uint256  // in wei (1 ETH = 10^18 wei)
  storageRoot: bytes32  // root of account's own MPT of key-value storage
  codeHash:    bytes32  // keccak256(bytecode); empty-string hash for EOAs
}
```

Ethereum achieves **consensus** (agreement on S' among all nodes) via Proof-of-Stake since "The Merge" on September 15, 2022. Validators stake 32 ETH; the protocol selects a proposer each slot (12 seconds) to publish a block, and a committee of validators attests to it.

### Key Numbers & Facts (2025–2026)

- Block time: **~12 seconds** (one slot per slot, finality ~2 epochs = ~12.8 min)
- Block gas limit: **~36 million gas** (2025 average, post-EIP-4844)
- Target block gas (EIP-1559): **50% of limit** (~18 million gas)
- World state size: **>1 TB** of raw state data (a major scalability concern)
- Number of Ethereum nodes: **~6,000–10,000** active full nodes (2025 estimate)
- Ethereum's Pectra hardfork (Prague + Electra) activated **May 7, 2025**, including EIP-7702 (smart EOAs), EIP-7251 (higher validator staking limit), and EIP-7623 (calldata cost reform)

Sources:
- [ethereum.org EVM docs](https://ethereum.org/developers/docs/evm/)
- [ethereum.org accounts docs](https://ethereum.org/developers/docs/accounts/)
- [Ethereum as the world computer (Medium)](https://medium.com/@progressgogochinda/ethereum-as-the-world-computer-how-the-evm-gas-accounts-and-transactions-work-7ab6d44eb8ba)
- [Ethereum World State explained (Hashnode)](https://vinsmokejazz.hashnode.dev/ethereums-world-state-explained-the-brain-of-the-blockchain)

### Worked Example

1. Alice has nonce=5, balance=2 ETH. Bob has balance=0.
2. Alice broadcasts tx: `{from: Alice, to: Bob, value: 1 ETH, nonce: 5, gasLimit: 21000, maxFeePerGas: 10 gwei, maxPriorityFeePerGas: 1 gwei}`.
3. A validator picks this tx, checks Alice's balance ≥ value + maxFee * gasLimit (2 ETH ≥ 1 ETH + 0.00021 ETH ✓).
4. EVM runs state transition: Alice.balance -= 1.00021 ETH (1 ETH sent + 21000 gas * (baseFee + tip)), Bob.balance += 1 ETH, Alice.nonce → 6, baseFee portion is burned.
5. New stateRoot committed to block header. All nodes recompute and agree.

### Pitfalls / Risks / Nuances

- **State bloat**: the world state only grows; "dead" accounts and old storage slots persist forever unless actively cleared (SELFDESTRUCT was deprecated in EIP-6049).
- **Re-org risk**: a block is not immediately "final." On PoS Ethereum, single-slot finality is being researched but not yet live; current economic finality takes ~2 epochs (~12.8 min).
- **Determinism requirement**: any non-deterministic operation (reading a clock, fetching a URL) is impossible inside the EVM — that's what oracles are for.
- **Pectra EIP-7702 blurs the EOA/contract line**: from May 2025 an EOA can temporarily "borrow" contract code, complicating simple mental models.

### Misconceptions

| Myth | Reality |
|---|---|
| "Ethereum is a blockchain like Bitcoin, just with smarter scripts." | Bitcoin is a UTXO ledger; Ethereum is an account-based **state machine** capable of Turing-complete computation. The difference is architectural, not cosmetic. |
| "All nodes store the full state and that's fine." | Full state is >1 TB and growing. Stateless clients (Verkle trees, EIP-4762) are under active development to allow nodes to verify blocks without storing the full state. |
| "Ethereum is decentralized so it's slow." | Throughput on L1 is ~15 TPS today, but that's a design choice (security + decentralization). L2 rollups batch thousands of txs and post proofs to L1. |

### Visualization Ideas

- **Animated state transition**: show a side-by-side of the world state trie before and after a block; highlight changed leaf nodes and how the root hash changes.
- **Slot/epoch timeline**: animate 12-second slots, checkpoints, and finality as a scrolling timeline with validators' attestations lighting up.

### Quiz

**Q1:** What four fields does every Ethereum account store?
**A:** `nonce`, `balance`, `storageRoot`, `codeHash`. Explanation: these are the fields in the account state trie leaf; EOAs have an empty codeHash and empty storageRoot.

**Q2:** Why can't a smart contract call an external API?
**A:** The EVM is deterministic; all nodes must reach the same result. An API call would return different values at different times. Chainlink/other oracles solve this by publishing data on-chain first.

**Q3:** After The Merge, what replaced miners on Ethereum?
**A:** Validators who stake ≥ 32 ETH. They are selected pseudo-randomly to propose and attest to blocks via Proof-of-Stake.

### Sources

- https://ethereum.org/developers/docs/evm/
- https://ethereum.org/developers/docs/accounts/
- https://medium.com/@progressgogochinda/ethereum-as-the-world-computer-how-the-evm-gas-accounts-and-transactions-work-7ab6d44eb8ba
- https://vinsmokejazz.hashnode.dev/ethereums-world-state-explained-the-brain-of-the-blockchain
- https://www.coingecko.com/learn/evm
- https://consensys.io/ethereum-pectra-upgrade

---

## A2. Account Types: EOA vs Contract Accounts

**One-liner:** EOAs are wallets controlled by a private key; contract accounts are autonomous programs living on-chain, controlled by code.

### ELI12 Analogy

Think of a bank with two kinds of accounts. A **personal checking account** (EOA) is yours: you have the password (private key), and only you can send money out by typing that password. The bank won't let anyone else touch your account without it.

A **vending machine** (contract account) is the other kind. It has its own slot to receive coins and a mechanism to dispense snacks. It doesn't have a "password owner" — it just follows the rules programmed into it: insert correct coins → dispense item. The vending machine can't spontaneously send money out on its own; it only reacts when someone interacts with it. Both live at the same "address" in the bank's ledger, but they behave completely differently.

### How It Works (Technical)

```
EOA:
  - nonce:       tx count (increments with each sent tx)
  - balance:     wei
  - codeHash:    keccak256("") = 0xc5d2...9b65 (empty bytecode)
  - storageRoot: empty MPT root

Contract Account:
  - nonce:       contract creation count (rarely relevant)
  - balance:     wei (contracts can hold ETH)
  - codeHash:    keccak256(deployedBytecode)  ← non-empty
  - storageRoot: root of contract's persistent storage trie
```

**Key behavioral differences:**

| Property | EOA | Contract Account |
|---|---|---|
| Can initiate transactions | Yes | No (only reacts) |
| Controlled by | Private key | Deployed code logic |
| Has bytecode | No | Yes |
| Can hold ETH | Yes | Yes |
| Creation cost | Free | Gas for deployment |
| Can be called by other contracts | No (only receives value) | Yes |

**EIP-7702 (Pectra, May 7 2025)** introduces a new transaction type `0x04` (SetCode) that lets an EOA sign an authorization pointing to a contract address. For that transaction (and subsequent ones until revoked), the EOA's codeHash is set to point to the implementation contract, letting it execute logic like a smart contract while retaining its address and key-pair control. This is reversible and does not permanently convert the EOA.

### Key Numbers & Facts (2025–2026)

- There are hundreds of millions of EOA addresses created on Ethereum mainnet (most with zero balance)
- Largest contract by interactions historically: Uniswap v2/v3 routers, USDT, WETH
- Maximum contract bytecode size: **24,576 bytes (24 KB)** — enforced by EIP-170
- EIP-7702 went live on Ethereum mainnet: **May 7, 2025**

Sources:
- [ethereum.org accounts](https://ethereum.org/developers/docs/accounts/)
- [What is an EOA? (Eco)](https://eco.com/support/en/articles/12005956-what-is-an-eoa-externally-owned-accounts)
- [EIP-7702 explained (Openfort)](https://www.openfort.io/blog/eip-7702)
- [Pectra upgrade (Alchemy)](https://www.alchemy.com/blog/ethereum-pectra-upgrade-dev-guide-to-11-eips)

### Worked Example

Deploy a minimal contract:
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

contract Greeter {
    string public greeting = "hello";

    function setGreeting(string calldata _g) external {
        greeting = _g;
    }
}
```
1. Compile → ABI + bytecode (e.g., `0x608060405234...`).
2. Send a deployment tx: `{from: Alice, to: null, data: bytecode + constructor_args, value: 0}`.
3. EVM executes the init code, stores the runtime bytecode at a new address derived from `keccak256(rlp([Alice, nonce]))[-20 bytes]`.
4. Now `greeting` lives in slot 0 of the contract's storage trie.
5. Alice calls `setGreeting("world")` → sends tx `{to: contractAddress, data: abi.encodeWithSelector(...)}` → EVM reads the function selector (first 4 bytes of keccak256("setGreeting(string)")), routes to `setGreeting`, updates slot 0.

### Pitfalls / Risks / Nuances

- Sending ETH to a contract that has no `receive()` or `fallback()` function reverts and returns the ETH (gas consumed).
- Contracts cannot see their own source code on-chain — only compiled bytecode. Etherscan "verified contracts" store the mapping off-chain.
- EIP-7702 creates a new attack surface: if a user signs a SetCode authorization for a malicious contract address, that contract can drain the EOA.

### Misconceptions

| Myth | Reality |
|---|---|
| "Smart contracts can update themselves." | Deployed bytecode is immutable by default. Upgradeability requires proxy patterns (delegatecall) or explicit upgrade logic built in from the start. |
| "Only EOAs can hold ETH." | Contracts can hold arbitrary ETH balances and are commonly used as multi-sig treasuries holding millions. |

### Visualization Ideas

- **Interactive account inspector**: paste an Ethereum address, display its 4 state fields live from an RPC call, toggle between EOA view (empty codeHash) and contract view (non-empty code).

### Quiz

**Q1:** What is the codeHash of an EOA?
**A:** `keccak256("")` = `0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470`. Explanation: the hash of an empty byte string, because EOAs have no bytecode.

**Q2:** Can a smart contract send ETH to another address without being triggered by a user?
**A:** No. Contracts can only execute when called by an EOA (directly or via another contract). They have no autonomous scheduler.

**Q3:** What changed for EOAs with EIP-7702?
**A:** EOAs can now temporarily execute smart contract logic by signing a SetCode authorization, without migrating to a new address. The change is reversible.

### Sources

- https://ethereum.org/developers/docs/accounts/
- https://eco.com/support/en/articles/12005956-what-is-an-eoa-externally-owned-accounts
- https://www.openfort.io/blog/eip-7702
- https://www.alchemy.com/blog/eip-7702-ethereum-pectra-hardfork
- https://superex.medium.com/pectra-feature-now-live-ethereum-eth-eip-7702-wallet-begins-rollout-511da5e6db5b

---

## A3. Transactions: Fields, Lifecycle, Mempool

**One-liner:** A transaction is a signed instruction from an EOA telling the network: "update the world state in this specific way, and here's my payment for the computation."

### ELI12 Analogy

Imagine sending a certified letter to a government office. The letter has a specific format: your name and return address (from), who it's going to (to), what you're enclosing (value), any written instructions inside (data), a serial number so they know it's your 6th letter and not a duplicate (nonce), and a check to cover processing fees (gas). You sign the letter so they know it's really from you (signature). Once you drop it in the mailbox (mempool), it waits in a big pile until a postal worker (validator) processes it and stamps it into the official record (block).

If you underpay the fee, your letter sits at the bottom of the pile. If you overpay slightly (priority fee/tip), the worker processes yours first. The stamp (block inclusion) is your confirmation.

### How It Works (Technical)

**EIP-1559 Type 2 transaction (0x02) fields:**

```
{
  chainId:              uint64   // prevents replay across chains (EIP-155)
  nonce:                uint64   // sequential tx count from this EOA
  maxPriorityFeePerGas: uint256  // tip to validator (gwei per gas unit)
  maxFeePerGas:         uint256  // hard cap on total fee (base + tip)
  gasLimit:             uint256  // max gas units this tx may consume
  to:                   address  // recipient (null = contract creation)
  value:                uint256  // ETH in wei
  data:                 bytes    // calldata (empty for plain ETH transfer)
  accessList:           []       // EIP-2930: pre-warm storage slots
  v, r, s:              bytes    // ECDSA signature components
}
```

**Fee calculation:**
```
effectiveTip      = min(maxPriorityFeePerGas, maxFeePerGas - baseFee)
effectiveGasPrice = baseFee + effectiveTip
totalFeePaid      = gasUsed * effectiveGasPrice

validator receives: gasUsed * effectiveTip
protocol burns:     gasUsed * baseFee
sender receives back: (gasLimit - gasUsed) * effectiveGasPrice  [refund]
```

**Transaction lifecycle:**
1. EOA signs tx with private key → produces `(r, s, v)` ECDSA signature
2. Broadcast to any Ethereum node via JSON-RPC (`eth_sendRawTransaction`)
3. Node validates: signature valid? nonce correct? balance ≥ gasLimit * maxFeePerGas + value? chainId matches?
4. Valid tx enters the **mempool** (also called txpool or pending tx pool)
5. Mempool gossips to peer nodes via devp2p protocol
6. Block builder/proposer selects txs from mempool, orders them (typically by priority fee, highest first)
7. Block is proposed, attested by committee, included in chain
8. After ~2 epochs (~12.8 min) → **economic finality** (reverting would cost >$1B in slashed ETH)

**Legacy (Type 0) vs EIP-1559 (Type 2):**

| Field | Legacy (Type 0) | EIP-1559 (Type 2) |
|---|---|---|
| Gas price | single `gasPrice` | `maxFeePerGas` + `maxPriorityFeePerGas` |
| Base fee | N/A | burned by protocol |
| Predictability | poor (auction) | better (predictable base fee) |

### Key Numbers & Facts (2025–2026)

- Minimum tx cost: **21,000 gas** (plain ETH transfer, no calldata)
- ERC-20 token transfer: **~46,000–65,000 gas**
- Uniswap v3 swap: **~130,000–200,000 gas**
- Average gas price in 2025: **1.38–16.78 gwei** (vs 30–224 gwei in 2021)
- Average ETH transfer cost in early 2025: **~$0.36–$0.76** (vs $24.25 in Feb 2021)
- Peak average fee: **$53.16** (May 10, 2021, during NFT/DeFi boom)
- Current (Jun 2026) base fee: **~0.4–0.5 gwei** (historically low)

Sources:
- [ethereum.org transactions](https://ethereum.org/developers/docs/transactions/)
- [EIP-1559 spec](https://eips.ethereum.org/EIPS/eip-1559)
- [CoinLedger gas fee research 2020–2025](https://coinledger.io/research/ethereum-transaction-fees-and-gas-prices-trends-and-insights)
- [ethereum.org gas docs](https://ethereum.org/developers/docs/gas/)

### Worked Example

Alice swaps 1 ETH for USDC on Uniswap v3. June 2026 conditions:
- baseFee = 0.5 gwei, Alice sets maxPriorityFee = 0.2 gwei, maxFee = 1.0 gwei
- gasLimit = 180,000 (generous estimate)
- Actual gasUsed = 142,000

Calculation:
```
effectiveTip      = min(0.2, 1.0 - 0.5) = 0.2 gwei
effectiveGasPrice = 0.5 + 0.2 = 0.7 gwei
totalFee          = 142,000 * 0.7 gwei = 99,400 gwei = 0.0000994 ETH
validatorReceives = 142,000 * 0.2 gwei = 28,400 gwei
protocolBurns     = 142,000 * 0.5 gwei = 71,000 gwei
aliceRefund       = (180,000 - 142,000) * 0.7 gwei = 26,600 gwei
```

### Pitfalls / Risks / Nuances

- **Stuck transactions**: if you broadcast a tx with nonce N but nonce N-1 is stuck (too low gas price), N will never be included. Fix: replace N-1 with a higher fee, or send a 0-value tx to yourself with nonce N-1 and high fee to "unstick" the queue.
- **Front-running / MEV**: the mempool is public. Bots watch for profitable txs (large DEX trades) and insert their own txs before yours (sandwich attacks). Private mempools (Flashbots Protect) mitigate this.
- **Gas limit too low**: if `gasUsed > gasLimit` mid-execution, the tx reverts AND the sender loses all gas paid (no refund on revert). Always add 20% buffer.
- **chainId omission (legacy txs)**: without EIP-155 chainId, a tx valid on Ethereum mainnet is also valid on testnets — replay attack vector.

### Misconceptions

| Myth | Reality |
|---|---|
| "If my tx has high gas price it will be included in the next block." | Not guaranteed. Blocks have a gas limit (~36M); if many high-fee txs compete, yours may wait. Also, maxFee must be ≥ baseFee or the tx won't be included at all. |
| "Unused gas is lost." | Unused gas (gasLimit - gasUsed) is refunded to the sender at the effectiveGasPrice. Only gas consumed by execution is charged. |

### Visualization Ideas

- **Transaction fee simulator**: sliders for gasLimit, maxFee, maxPriorityFee; live computation of validator tip, burned amount, and refund. Show time-series of baseFee from Etherscan.
- **Mempool waterfall**: animated diagram showing txs entering mempool, being sorted by priority fee, and "popping" into a block. Show a "stuck tx" scenario.

### Quiz

**Q1:** What is the minimum gas cost for any Ethereum transaction, and what does it cover?
**A:** 21,000 gas. It covers the intrinsic cost of a transaction: signature verification, encoding overhead, and the base work of updating sender/receiver state.

**Q2:** If baseFee = 10 gwei, maxFeePerGas = 12 gwei, maxPriorityFeePerGas = 5 gwei, what tip does the validator actually receive per gas unit?
**A:** `min(5, 12-10) = min(5, 2) = 2 gwei`. Explanation: the effective tip is capped so total never exceeds maxFeePerGas.

**Q3:** What happens to the base fee ETH?
**A:** It is burned (destroyed), permanently removing it from supply. This made ETH deflationary during high-activity periods post-EIP-1559.

### Sources

- https://ethereum.org/developers/docs/transactions/
- https://eips.ethereum.org/EIPS/eip-1559
- https://coinledger.io/research/ethereum-transaction-fees-and-gas-prices-trends-and-insights
- https://ethereum.org/developers/docs/gas/
- https://www.cyfrin.io/glossary/eip-1559
- https://medium.com/@andrey_obruchkov/eip-1559-dynamic-fee-transactions-type-0x02-explained-849e2036f130

---

## A4. Smart Contracts: Bytecode, Solidity, Immutability

**One-liner:** Smart contracts are programs compiled to EVM bytecode and stored permanently on-chain; they execute autonomously whenever called and cannot be changed after deployment (by default).

### ELI12 Analogy

Imagine a vending machine locked in a glass case in the middle of a public square. Anyone can see exactly how it works through the glass (the code is publicly verifiable). Once bolted down, nobody — not even the person who installed it — can reach inside and change the mechanism. If you put in the right coins (ETH) and press the right button (call the right function), the machine dispenses the snack (executes logic). If you press the wrong button or don't pay enough, it rejects your coins and gives them back.

The "glass case" is the blockchain — everyone can audit the machine's rules. The "bolt" is immutability — deployed bytecode cannot be changed. The only escape hatch is designing the machine with a special slot that lets you swap out its internal mechanism for a new one (a proxy upgrade pattern) — but even that slot must be programmed in from the start.

### How It Works (Technical)

**Solidity → Bytecode Pipeline:**
```
Solidity source (.sol)
  → solc compiler
  → ABI (JSON interface: function signatures, event definitions)
  → init bytecode (constructor code, only runs once at deployment)
  → runtime bytecode (stored on-chain, executed on every call)
```

**Deployment transaction:**
```
{
  from:  deployer EOA,
  to:    null (empty = contract creation),
  data:  initBytecode + abi.encode(constructorArgs),
  value: 0 or ETH to pre-fund the contract
}
```

**Deployed contract address** (CREATE opcode):
```
address = keccak256(rlp([deployerAddress, deployerNonce]))[-20 bytes]
```

With CREATE2:
```
address = keccak256(0xff ++ deployerAddress ++ salt ++ keccak256(initBytecode))[-20 bytes]
```
CREATE2 allows pre-computing the address before deployment (useful for counterfactual wallets).

**ABI encoding:** function calls are encoded as:
```
calldata = functionSelector (4 bytes) ++ abi.encode(args)
functionSelector = keccak256("functionName(type1,type2,...)")[:4]
```

**Immutability:** once deployed, `codeHash` is fixed. To "upgrade," you use:
- **Transparent Proxy**: a proxy contract that `delegatecall`s to an implementation contract. Upgrading means pointing the proxy at a new implementation address. The proxy's storage (and therefore user assets) persists.
- **UUPS (EIP-1822)**: upgrade logic lives in the implementation rather than the proxy.
- **Diamond (EIP-2535)**: multiple implementation "facets" with a single proxy.

**Size limit:** EIP-170 caps deployed bytecode at **24,576 bytes (24 KB)**. Large contracts use the Diamond pattern or libraries to stay under the limit.

### Key Numbers & Facts (2025–2026)

- Solidity current stable version: **0.8.26** (June 2025); Vyper also widely used for DeFi
- Maximum contract size: **24,576 bytes** (EIP-170, enforced since Spurious Dragon 2016)
- Most popular smart contract language: Solidity (~90% of deployed contracts)
- Gas cost for contract deployment: varies widely; a minimal ERC-20 deploy costs ~700,000–1,200,000 gas (~$0.50–$2 in mid-2025)
- Ethereum has >50 million unique smart contracts deployed (including all EVM-compatible chains)

Sources:
- [ethereum.org smart contracts](https://ethereum.org/developers/docs/smart-contracts/)
- [ethereum.org EVM opcodes](https://ethereum.org/developers/docs/evm/opcodes/)
- [EVM Codes reference](https://www.evm.codes/about)

### Worked Example

Minimal ERC-20 token (simplified):
```solidity
pragma solidity ^0.8.26;
contract Token {
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply;

    constructor(uint256 _supply) {
        totalSupply = _supply;
        balanceOf[msg.sender] = _supply;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        require(balanceOf[msg.sender] >= amount, "insufficient");
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}
```
- `balanceOf` compiles to a storage mapping; each key-value stored in its own slot computed as `keccak256(key ++ slotIndex)`.
- Calling `transfer(bob, 100)`: calldata = `0xa9059cbb` (selector) ++ `abi.encode(bob, 100)`.
- EVM reads `balanceOf[msg.sender]` from storage (SLOAD), subtracts, writes back (SSTORE), reads/writes `balanceOf[to]`.

### Pitfalls / Risks / Nuances

- **Bugs are permanent.** The $60M DAO hack (2016) and the $320M Wormhole bridge hack (2022) exploited immutable buggy contracts. Upgradeable proxies add complexity and re-introduce admin trust.
- **Storage collisions** in proxy patterns: if implementation and proxy use overlapping storage slots, data corruption occurs. EIP-1967 standardizes slot addresses for proxy metadata.
- **Solidity compiler versions matter**: minor version differences can change behavior subtly (especially for integer overflow, which changed defaults between 0.7.x and 0.8.x).

### Misconceptions

| Myth | Reality |
|---|---|
| "Smart contracts are always immutable." | Most production contracts use proxy patterns and are upgradeable by an admin key or multisig. True immutability is relatively rare. |
| "Verified source on Etherscan means the contract is safe." | Verification means the bytecode matches the source. The logic can still be malicious or buggy. |

### Visualization Ideas

- **Compile → deploy flow**: animated pipeline showing Solidity text → bytecode hex → CREATE tx → contract address appearing on a chain diagram.

### Quiz

**Q1:** What is a function selector and how is it computed?
**A:** The first 4 bytes of `keccak256("functionName(paramType1,paramType2,...)")`. The EVM uses it to route calldata to the correct function.

**Q2:** Why can't you just edit a deployed smart contract?
**A:** The `codeHash` is stored in the account state trie; bytecode is stored in the node's database keyed by that hash. There is no protocol mechanism to overwrite it — all nodes would reject the tampered state.

**Q3:** What is CREATE2 useful for in wallet design?
**A:** It lets you compute a wallet's address before deploying it. A user can receive funds at a pre-computed address and the contract is only deployed when they first use it (counterfactual instantiation, used by ERC-4337 smart wallets).

### Sources

- https://ethereum.org/developers/docs/smart-contracts/
- https://eips.ethereum.org/EIPS/eip-170
- https://www.evm.codes/about
- https://ethereum.org/developers/docs/evm/opcodes/

---

## A5. The EVM Execution Model: Opcodes, Stack, Gas per Opcode

**One-liner:** The EVM is a 256-bit stack machine that executes bytecode one opcode at a time; every opcode has a gas cost designed to reflect its real computational and storage burden.

### ELI12 Analogy

Picture an old-school RPN (Reverse Polish Notation) calculator with a stack of sticky notes. You push numbers onto the stack, and math commands pop the top numbers, compute a result, and push it back. That's exactly how the EVM works: opcodes pop values off the top of the stack, do something with them, and push results back. The calculator also has two kinds of memory: a scratch pad (memory, cleared after each transaction) and a filing cabinet (storage, kept forever). Every button you press costs a certain number of "computation credits" (gas) — simple math is cheap, reading from the filing cabinet costs more, and writing to the filing cabinet is the most expensive of all.

### How It Works (Technical)

**Stack machine properties:**
- Stack depth: max **1,024 items**
- Word size: **32 bytes (256 bits)** — chosen to match keccak256 output and secp256k1 key sizes
- Program counter: tracks current opcode position in bytecode
- Three data areas:
  - **Stack**: operands for current computation
  - **Memory**: volatile byte-addressed scratch space; expands dynamically; cost is quadratic in size
  - **Storage**: persistent 32-byte → 32-byte key/value map per contract

**Memory expansion cost:**
```
memory_cost(words) = (words² / 512) + (3 × words)
// incremental cost charged on expansion only
```

**Opcode examples and gas costs (Berlin/Shanghai rules):**

| Opcode | Gas | Description |
|---|---|---|
| ADD | 3 | Pop 2 items, push sum |
| MUL | 5 | Pop 2 items, push product |
| SHA3 (KECCAK256) | 30 + 6/word | Hash memory range |
| SLOAD | 2,100 (cold) / 100 (warm) | Read storage slot |
| SSTORE | 20,000 (new slot) / 2,900 (change existing) / 100 (same value) | Write storage slot |
| CALL | 2,600 (cold address) / 100 (warm) + value transfer cost | Call another account |
| LOG0–LOG4 | 375 + 8/byte + 375/topic | Emit event |
| CREATE | 32,000 + initcode cost | Deploy contract |
| PUSH1–PUSH32 | 3 | Push 1–32 bytes onto stack |
| DUP1–DUP16 | 3 | Duplicate stack item |
| SWAP1–SWAP16 | 3 | Swap stack items |
| JUMPDEST | 1 | Mark valid jump target |
| RETURN | 0 | End execution, return data |

**EIP-2929 (Berlin)** introduced "cold" vs "warm" distinction: first access to a storage slot or address in a tx costs more (cold); subsequent accesses are cheaper (warm, already cached in the access list).

**Execution flow:**
```
while not halted:
  opcode = bytecode[PC]
  check gas_remaining >= opcode.gas_cost → else REVERT with "out of gas"
  gas_remaining -= opcode.gas_cost
  execute opcode (pop inputs from stack, push outputs)
  PC += opcode.size (1 byte for most, 1+n bytes for PUSHn)
```

Control flow: `JUMP` sets PC to top of stack (must land on `JUMPDEST`); `JUMPI` is conditional jump; the absence of indirect jumps makes static analysis feasible.

**Precompiled contracts** (addresses 0x01–0x09): special built-in contracts for expensive operations — ECDSA recovery (`ecrecover` at 0x01), SHA-256 at 0x02, RIPEMD-160 at 0x03, pairing checks for ZK-proofs (0x06–0x08), BLS12-381 operations (0x0a–0x12, added in EIP-2537).

### Key Numbers & Facts (2025–2026)

- Total opcode count: **~141 opcodes** (0x00–0xFF), ~65 are parametric variants (PUSH1–PUSH32, DUP1–DUP16, SWAP1–SWAP16, LOG0–LOG4)
- Intrinsic tx cost: **21,000 gas** (before any opcodes run)
- Non-zero calldata byte: **16 gas** (post-Istanbul EIP-2028; was 68 gas)
- Zero calldata byte: **4 gas**
- Cold SLOAD: **2,100 gas** (EIP-2929, Berlin 2021)
- SSTORE new non-zero slot: **20,000 gas** — most expensive single opcode in common use
- Stack max depth: **1,024** (exceeding this causes a stack overflow revert)

Sources:
- [EVM Codes — About the EVM](https://www.evm.codes/about)
- [ethereum.org EVM opcodes](https://ethereum.org/developers/docs/evm/opcodes/)
- [crytic/evm-opcodes reference](https://github.com/crytic/evm-opcodes)
- [EIP-2929](https://eips.ethereum.org/EIPS/eip-2929)

### Worked Example

Executing `1 + 2` in EVM bytecode:
```
Bytecode: 60 01 60 02 01
         PUSH1 0x01  → stack: [1]
         PUSH1 0x02  → stack: [2, 1]
         ADD         → pops 2 and 1, pushes 3 → stack: [3]
Gas: 3 (PUSH1) + 3 (PUSH1) + 3 (ADD) = 9 gas
```

Reading a storage value then writing it:
```
PUSH1 0x00   → slot key = 0
SLOAD        → reads slot 0 (cold: 2,100 gas), pushes value onto stack
PUSH1 0x01
ADD          → increment by 1
PUSH1 0x00
SSTORE       → writes incremented value to slot 0 (existing non-zero: 2,900 gas)
// Total: 3 + 2100 + 3 + 3 + 3 + 2900 = ~5,012 gas for an increment
```

### Pitfalls / Risks / Nuances

- **Reentrancy**: when a contract calls another via `CALL`, the called contract gets control. If the called contract calls back into the caller before state updates are complete, it can exploit inconsistent state (the DAO hack). Fix: "checks-effects-interactions" pattern or `ReentrancyGuard`.
- **Integer overflow/underflow**: Solidity < 0.8.0 allows silent wrapping. Most contracts should use 0.8.x (checked math by default) or `SafeMath`.
- **Stack depth limit**: deeply recursive call chains hit the 1024 limit and revert. Attackers can use this to forcibly revert victim contracts ("stack depth attack," mitigated by EIP-150).

### Misconceptions

| Myth | Reality |
|---|---|
| "The EVM is like a normal CPU." | It's a simplified stack machine with deliberately restricted features (no file system, no network, no randomness, no floating point). All values are 32-byte integers. |
| "SSTORE always costs 20,000 gas." | It costs 20,000 only for writing a new non-zero value to a slot that was zero. Overwriting an existing value costs 2,900; writing a zero (clearing) may trigger a refund. |

### Visualization Ideas

- **EVM step-through debugger**: paste bytecode or a Solidity snippet, click "step," and watch the stack, memory, and storage update in real time with gas meter depleting. (Tenderly has this; could embed or replicate.)

### Quiz

**Q1:** Why is SSTORE so much more expensive than ADD?
**A:** SSTORE writes to persistent storage that every full node must store forever in the state trie. ADD only manipulates the ephemeral stack. The gas cost reflects long-term storage burden across the entire network.

**Q2:** What happens if the stack has 1,024 items and a PUSH opcode executes?
**A:** Stack overflow — execution reverts immediately. Gas consumed up to that point is not refunded.

**Q3:** What is a "warm" vs "cold" storage access (EIP-2929)?
**A:** The first time a storage slot is accessed in a transaction it is "cold" (2,100 gas for SLOAD). If the same slot is accessed again in the same tx, it is "warm" (100 gas). The access list (EIP-2930) can pre-warm slots, paying cold cost upfront at the tx level.

### Sources

- https://www.evm.codes/about
- https://ethereum.org/developers/docs/evm/opcodes/
- https://github.com/crytic/evm-opcodes
- https://eips.ethereum.org/EIPS/eip-2929
- https://eips.ethereum.org/EIPS/eip-2045
- https://ethereum.gitbooks.io/frontier-guide/opcodes,_costs,_and_gas.html

---

## A6. Gas in Depth: Metering, EIP-1559, Base Fee, Tips, Out-of-Gas

**One-liner:** Gas is Ethereum's unit of computational work; EIP-1559 splits the fee into a burned base fee (set by the protocol) and a validator tip, with the base fee adjusting automatically to target half-full blocks.

### ELI12 Analogy

Gas is like fuel for your car (the transaction). Your car has a fuel tank with a limit you set (gasLimit). The road has a toll gate with a price set by how congested traffic is today (baseFee) — you can't negotiate this. You can also put an extra tip on top for the toll worker to wave you through faster (priority fee). If traffic is light, the baseFee drops automatically; if traffic is heavy, it rises. The toll gate money (baseFee) goes into a furnace and is burned — it doesn't go to the toll worker. Only your tip goes to the worker (validator).

If you run out of fuel mid-journey (out of gas), your car stops, the road crew undoes everything you changed (state reverts), but you still lose all the fuel you burned to get there. You don't get it back just because you didn't finish.

### How It Works (Technical)

**Why gas exists:**
1. **Metering**: every opcode consumes gas proportional to its real cost (CPU, memory, disk IO). This ensures fair cost allocation.
2. **Anti-spam / anti-DoS**: without cost, attackers could submit infinite loops that clog every node indefinitely. Gas makes that prohibitively expensive.
3. **Halting problem workaround**: since the halting problem is undecidable, the EVM sidesteps it by guaranteeing every execution terminates — either it completes within gasLimit or it stops and reverts.

**EIP-1559 base fee adjustment (per block):**
```
target_gas = block_gas_limit / 2   // elasticity_multiplier = 2

if gas_used > target_gas:
  delta = max(parent_base_fee * (gas_used - target_gas) / target_gas / 8, 1)
  new_base_fee = parent_base_fee + delta

if gas_used < target_gas:
  delta = parent_base_fee * (target_gas - gas_used) / target_gas / 8
  new_base_fee = parent_base_fee - delta
```

The denominator `8` is `BASE_FEE_MAX_CHANGE_DENOMINATOR` — it limits base fee change to ±12.5% per block, preventing fee spikes from one busy block destabilizing the next.

**Full fee calculation:**
```
// What sender pays per gas unit:
effectiveGasPrice = baseFee + min(maxPriorityFeePerGas, maxFeePerGas - baseFee)

// Total extracted from sender:
totalFee = gasUsed * effectiveGasPrice

// Burned:
burned = gasUsed * baseFee

// Validator receives:
validatorTip = gasUsed * min(maxPriorityFeePerGas, maxFeePerGas - baseFee)

// Refunded to sender (unused gas):
refund = (gasLimit - gasUsed) * effectiveGasPrice
```

**Out-of-gas behavior:**
- At any opcode: if `gas_remaining < opcode.cost` → EVM throws an out-of-gas exception
- All state changes revert (atomically — as if the tx never ran)
- Sender loses 100% of gas consumed up to that point (no refund)
- The nonce still increments (the tx did execute, it just failed)

**Gwei denominations:**
```
1 gwei = 10^9 wei = 10^-9 ETH
1 ETH  = 10^18 wei = 10^9 gwei
```

### Key Numbers & Facts (2025–2026)

- Base fee max change per block: **±12.5%** (BASE_FEE_MAX_CHANGE_DENOMINATOR = 8)
- Block gas limit (Jun 2026): **~36 million gas**
- Target block gas (EIP-1559): **~18 million gas** (50% of limit)
- SSTORE new slot: **20,000 gas** (most expensive common opcode)
- Simple ETH transfer intrinsic: **21,000 gas**
- EIP-4844 blob transactions (post-Dencun, March 2024): blob gas is separate from execution gas; target ~3 blobs/block (786,432 bytes), separate fee market
- Total ETH burned since EIP-1559 (Aug 2021 – Jun 2026): **>4 million ETH** burned

Sources:
- [EIP-1559 spec](https://eips.ethereum.org/EIPS/eip-1559)
- [ethereum.org gas docs](https://ethereum.org/developers/docs/gas/)
- [KuCoin gas fee guide 2025](https://www.kucoin.com/learn/web3/understanding-ethereum-gas-fees)
- [Etherscan gas tracker](https://etherscan.io/gastracker)

### Worked Example

Network is busy: last block used 30M gas (above 18M target):
```
parent_base_fee = 10 gwei
gas_used = 30,000,000
target_gas = 18,000,000
delta = 10 * (30,000,000 - 18,000,000) / 18,000,000 / 8
      = 10 * 12,000,000 / 18,000,000 / 8
      = 10 * 0.0833
      = 0.833 gwei → rounds to ~0.83 gwei
new_base_fee = 10 + 0.83 = 10.83 gwei  (+8.3%, within ±12.5% cap)
```

If usage stayed at 36M gas (max) for a few consecutive blocks, base fee could compound upward by ~12.5% each block — e.g., 10 → 11.25 → 12.66 → 14.24 gwei over 3 blocks.

### Pitfalls / Risks / Nuances

- **Setting maxFeePerGas too close to current baseFee**: if one block's baseFee rises above your maxFee, your tx can't be included until baseFee drops. Add buffer.
- **Gas estimation is not guaranteed**: `eth_estimateGas` simulates the tx at current state; by the time it's included, state may have changed (different SLOAD results, different contract state). Contracts often fail with slightly higher gas than estimated.
- **Gas griefing**: a malicious contract can consume all gas passed to it, causing the calling contract to run out of gas. Use gas stipends (`call{gas: 2300}`) for simple ETH sends.
- **Refund abuse (historical)**: before EIP-3529 (London 2021), contracts could earn large gas refunds by clearing storage (SSTORE to zero), enabling gas token exploits. EIP-3529 capped refunds at 20% of gas used.

### Misconceptions

| Myth | Reality |
|---|---|
| "Higher gas price = faster transaction." | Post-EIP-1559, speed depends on your priority fee (tip) relative to others, AND whether your maxFeePerGas is above the next block's baseFee. High maxFeePerGas with zero tip may still be slow if others tip higher. |
| "Failed transactions don't cost gas." | Failed (reverted) transactions still consume gas for all computation performed before the revert. Only unused gas (under the limit) is refunded. |
| "Burning ETH benefits nobody." | Burning reduces total ETH supply, benefiting all ETH holders through mild deflationary pressure, especially during high-activity periods. |

### Visualization Ideas

- **Base fee time series**: live/animated chart showing baseFee per block, with annotations for block fullness. Show compounding behavior under sustained congestion.
- **Fee breakdown donut chart**: for a given tx, show the split: burned base fee / validator tip / refunded gas.

### Quiz

**Q1:** Why does an out-of-gas revert still cost the sender gas?
**A:** The EVM already performed computation up to the point of failure. That work was real (nodes spent CPU cycles), so it must be paid for. The protocol can't "undo" computation.

**Q2:** What is the maximum base fee change between two consecutive blocks?
**A:** ±12.5% (divided by 8). This bounds fee volatility and lets wallets predict near-future fees with reasonable accuracy.

**Q3:** What happened to gas refunds for SSTORE-to-zero after EIP-3529?
**A:** Refunds were capped at 20% of total gas used (down from effectively unlimited). This killed gas token arbitrage strategies that exploited large refunds.

### Sources

- https://eips.ethereum.org/EIPS/eip-1559
- https://ethereum.org/developers/docs/gas/
- https://etherscan.io/gastracker
- https://coinledger.io/research/ethereum-transaction-fees-and-gas-prices-trends-and-insights
- https://eips.ethereum.org/EIPS/eip-3529

---

## A7. Nonce, Ordering, and the Mempool

**One-liner:** Each EOA has a monotonically incrementing nonce that prevents replay attacks and enforces strict ordering of that account's transactions.

### ELI12 Analogy

Your bank gives each check you write a sequential number (check #1, #2, #3...). The bank will only cash check #6 after #5 is cleared. If you write #6 before #5 arrives, the bank holds #6 until #5 shows up. If someone steals check #6 and tries to cash it twice, the bank rejects the duplicate because it knows #6 was already processed — the check number can't be used again.

The mempool is the unsorted pile of checks on the bank's counter, waiting to be processed. The bank teller (validator) picks from the pile, processing the highest-value customers first (highest priority fee first), as long as they're taking checks in the right sequence from each customer.

### How It Works (Technical)

**Nonce mechanics:**
```
Account.nonce starts at 0
Each successfully included tx increments nonce by 1 (even failed/reverted txs)
Tx is only valid if tx.nonce == Account.nonce (exact match, not >=)
A tx with nonce too high will queue but never execute until preceding nonces are filled
A tx with nonce too low is immediately rejected (already used)
```

**Mempool (txpool) internals:**
- Each full node maintains its own mempool (typically capped at 4,096–5,000 txs)
- Txs gossip via devp2p protocol to peer nodes
- Nodes order their mempool by: (1) nonce ascending per sender, (2) effective tip descending
- A tx with `maxFeePerGas < current_baseFee` is rejected from the mempool immediately (will never be includable at current fees)

**Transaction replacement:**
- Replace a pending tx (same nonce) by broadcasting a new tx with the same nonce and at least 10% higher `maxFeePerGas` and `maxPriorityFeePerGas` (rule enforced by most clients)
- Common use: speed up a stuck tx or cancel it (replace with 0-value tx to self)

**Mempool visibility:**
- Public mempool: visible to all nodes, blocks, MEV bots
- Private mempools (Flashbots Protect, MEV Blocker): tx sent directly to block builders, bypassing public gossip — protects against sandwich attacks

### Key Numbers & Facts (2025–2026)

- Typical mempool size (Ethereum mainnet): **5,000–20,000** pending transactions during normal conditions
- Minimum replacement fee increase: **10%** above original (geth client rule)
- Nonce replay protection: prevents the same signed tx from being submitted twice
- Proposer-Builder Separation (PBS) via MEV-Boost: **>90%** of Ethereum blocks built by external builders (Flashbots, BeaverBuild, rsync-builder) as of 2025

Sources:
- [ethereum.org transactions](https://ethereum.org/developers/docs/transactions/)
- [Ethereum block building (Blocknative)](https://www.blocknative.com/blog/ethereum-block-building)
- [Proposer-builder separation (ethereum.org)](https://ethereum.org/roadmap/pbs/)

### Pitfalls / Risks / Nuances

- **Nonce gap stall**: broadcast nonce 5 then immediately broadcast nonce 7 (skipping 6) — nonce 7 will queue indefinitely until nonce 6 is submitted. This happens with concurrent transaction managers.
- **Mempool is not the blockchain**: transactions in the mempool can be dropped (node restart, mempool pruning, baseFee rising above maxFeePerGas). Always re-check tx status.
- **Front-running**: anyone can watch the mempool, see your large DEX trade, and insert a transaction before yours with a higher gas price to profit from the price movement your trade causes.

### Quiz

**Q1:** If Alice's account nonce is 10, and she broadcasts a tx with nonce=12, what happens?
**A:** It queues in the mempool but will never be included until txs with nonce 10 and 11 are also submitted and included. It may eventually be dropped.

**Q2:** How do you cancel a pending transaction?
**A:** Send a new tx from the same account with the same nonce, value=0, to=yourself, with at least 10% higher fees than the original. Once included, it uses the nonce and the original tx is invalidated.

### Sources

- https://ethereum.org/developers/docs/transactions/
- https://www.blocknative.com/blog/ethereum-block-building
- https://ethereum.org/roadmap/pbs/
- https://www.webopedia.com/crypto/learn/proposer-builder-separation-ethereum/

---

## A8. How Blocks Get Built (PBS, MEV)

**One-liner:** After The Merge, block construction is split between specialized builders (who assemble maximally profitable tx orderings) and validators/proposers (who sign and publish the winning block via MEV-Boost).

### ELI12 Analogy

Before: a factory foreman (miner) both designed the assembly line AND operated the machines AND decided which orders to fill.

After PBS: a specialized logistics company (builder) designs the most efficient assembly line for each shift (block), then bids on the contract. The foreman (proposer/validator) simply picks the highest bid and stamps it approved. The logistics company profits from clever ordering; the foreman profits from the bid. Everyone else (users) gets their transactions processed — though the logistics company may have reorganized things to squeeze out extra profit (MEV).

### How It Works (Technical)

**Post-Merge PBS via MEV-Boost (extant mechanism):**
```
1. Searcher: identifies profitable tx ordering opportunities (arbitrage, liquidations)
   → sends tx bundles to builders privately

2. Builder: aggregates bundles + public mempool txs
   → constructs an ordered block maximizing own profit
   → submits block + bid to relays (trusted intermediaries)

3. Relay: validates block is not invalid (simulation check)
   → forwards bid to proposer

4. Proposer (validator): receives bids from multiple relays
   → selects highest valid bid
   → signs the block header (without seeing the block body in advance — "blind signing")
   → publishes signed header; relay reveals full block

5. Attesters: committee of validators attests to the block
   → after 2 epochs, block is finalized
```

**MEV (Maximal Extractable Value):**
- Value captured by reordering, inserting, or censoring txs within a block
- Types: arbitrage (cross-DEX price differences), liquidations (undercollateralized loans), sandwich attacks (front-run + back-run a large DEX trade)
- MEV-Boost allows validators to outsource block building to specialists; without it, sophisticated validators would have a massive advantage

**Inclusion lists (EIP-7547, proposed):** a mechanism for the proposer to mandate certain mempool txs be included by the builder, preventing builder-level censorship.

### Key Numbers & Facts (2025–2026)

- MEV-Boost adoption: **>90%** of Ethereum blocks use MEV-Boost builders (2025)
- Cumulative MEV extracted: **>$1 billion** since The Merge (Sep 2022)
- Top builders (Jun 2026): BeaverBuild, Flashbots, rsync-builder collectively build majority of blocks
- EIP-7547 (inclusion lists): proposed, under active discussion for enshrinement

Sources:
- [Proposer-builder separation (ethereum.org)](https://ethereum.org/roadmap/pbs/)
- [Ethereum block building (Blocknative)](https://www.blocknative.com/blog/ethereum-block-building)
- [PBS on Ethereum (Webopedia)](https://www.webopedia.com/crypto/learn/proposer-builder-separation-ethereum/)

### Pitfalls / Risks / Nuances

- **Sandwich attacks**: MEV bots see your DEX swap, buy before you (driving up price), and sell after you (capturing your slippage as profit). Use a slippage tolerance and consider Flashbots Protect.
- **Relay trust**: the blind-signing process requires proposers to trust relay operators not to reveal losing blocks. Relay failures or manipulation can cause missed slots.
- **Centralization pressure**: specialized builders accrue competitive advantages (co-location with relays, private order flow deals). This centralizes an important piece of block production infrastructure.

### Quiz

**Q1:** What is MEV?
**A:** Maximal Extractable Value — profit that can be captured by controlling the ordering of transactions within a block, e.g., by front-running a DEX trade.

**Q2:** What does MEV-Boost allow validators to do?
**A:** Outsource block construction to specialized builders and receive a bid (payment) for proposing their block, earning more than they could by building blocks themselves.

### Sources

- https://ethereum.org/roadmap/pbs/
- https://www.blocknative.com/blog/ethereum-block-building
- https://www.gate.com/learn/articles/ethereum-proposer-builder-separation/921
- https://www.blocknative.com/blog/proposer-builder-separation-ethereum

---

# Part B: Wallets & Keys

---

## B1. Public/Private Key Cryptography (ECDSA / secp256k1)

**One-liner:** Your private key is a secret 256-bit number; your public key is a point on the secp256k1 elliptic curve derived from it; a signature proves you know the private key without revealing it.

### ELI12 Analogy

Imagine a magic padlock that anyone can close but only you can open. You hand out copies of the locked padlock (your public key) to everyone. When you want to prove you sent a message, you lock the message's fingerprint with your padlock (sign it). Anyone can check: "yes, this fingerprint was locked by this specific padlock" (verify the signature). But nobody can figure out your key (private key) just from studying the padlock or its closed state — that's the magic.

The math that makes this magic work is elliptic curve cryptography: multiplying a known starting point G on a curve by your private key number k gives a new point K (your public key). This multiplication is easy to do; working backwards from K to find k is computationally impossible for large enough k (the discrete logarithm problem on the curve).

### How It Works (Technical)

**secp256k1 curve parameters:**
```
y² = x³ + 7  (mod p)
p = 2²⁵⁶ - 2³² - 977  (a ~256-bit prime)
G = (x, y) base point (specific constants defined in the spec)
n = order of G (~2²⁵⁶, the number of points on the curve)
```

**Key generation:**
```
1. Generate random private key k:
   k = cryptographically_secure_random_256_bit_integer
   (1 ≤ k < n, so effectively any 256-bit number in the curve's order)

2. Derive public key K:
   K = k × G  (elliptic curve point multiplication — repeated addition)
   K = (x, y), a 64-byte uncompressed point (or 33-byte compressed)

3. k → K is easy (milliseconds)
   K → k is computationally infeasible (requires ~2^128 operations with best known attacks)
```

**ECDSA signing (producing a signature for a tx hash `z`):**
```
1. Choose random nonce r_nonce (CRITICAL: must be unique per signature)
2. R = r_nonce × G; take R.x mod n → r
3. s = r_nonce⁻¹ × (z + r × k) mod n
4. Signature = (r, s, v)  where v is recovery ID (0 or 1)
```

**ECDSA verification:**
```
Given (r, s, v) and message hash z:
1. u1 = z × s⁻¹ mod n
2. u2 = r × s⁻¹ mod n
3. R' = u1 × G + u2 × K
4. Valid if R'.x mod n == r
```

**`ecrecover`**: Ethereum uses the recovery ID `v` to recover the signer's public key (and thus address) from a signature alone. This is what smart contracts use to verify signatures on-chain (precompile at address 0x01).

**Critical nonce reuse vulnerability**: if the same `r_nonce` is used for two different messages, an attacker can solve for the private key algebraically. This famously broke the PS3 security (Sony used a static nonce). Hardware wallets use hardware RNG; software wallets use RFC-6979 deterministic nonce generation to prevent this.

### Key Numbers & Facts (2025–2026)

- Private key size: **256 bits (32 bytes)** — displayed as 64 hex characters
- Public key size: **64 bytes uncompressed** (prefix 0x04) or **33 bytes compressed** (0x02 or 0x03)
- Signature size: **65 bytes** (r=32 bytes, s=32 bytes, v=1 byte)
- Security level: ~**128 bits** (best known attacks are ~2^128 operations; quantum computers with Shor's algorithm could reduce this — see B9)
- secp256k1 is also used by **Bitcoin** — Ethereum deliberately chose the same curve for compatibility
- Signature algorithm used: **ECDSA** for regular txs; **BLS12-381** (different curve) for validator signatures in PoS consensus

Sources:
- [What exactly are secp256k1, ECDSA, and Keccak256 (flavius.io)](https://www.flavius.io/media/a-word-on-secp256k1-and-ecdsa)
- [How EOAs Work: Private Keys and Signatures (Eco)](https://eco.com/support/en/articles/14796244-how-eoas-work-private-keys-and-signatures)
- [Understanding Ethereum Signatures (kayssel.com)](https://www.kayssel.com/post/web3-19/)
- [Ethereum Address Generation (asecuritysite.com)](https://asecuritysite.com/encryption/ethadd)

### Worked Example

Generate an Ethereum key pair (pseudocode using Python-like syntax):
```python
import secrets
from eth_keys import keys  # pip install eth-keys

# 1. Generate private key
private_key_bytes = secrets.token_bytes(32)
# e.g.: 60cf347dbc59d31c1358c8e5cf5e45b822ab85b79cb32a9f3d98184779a9efc2

# 2. Derive public key (65 bytes, uncompressed)
pk = keys.PrivateKey(private_key_bytes)
public_key = pk.public_key  # 64 bytes (without 0x04 prefix)

# 3. Derive address (last 20 bytes of keccak256 of public key)
from eth_hash.auto import keccak
address = '0x' + keccak(public_key.to_bytes()).hex()[-40:]
# e.g.: 0x96216849c49358B10257cb55b28eA603c874b05E
```

### Pitfalls / Risks / Nuances

- **Weak random number generators**: using `Math.random()` in JavaScript, time-based seeds, or predictable entropy sources can produce guessable private keys. Always use CSPRNG (`crypto.getRandomValues` in browsers, `secrets` in Python, hardware RNG in hardware wallets).
- **Nonce reuse**: using the same signing nonce twice reveals the private key. RFC-6979 deterministic nonce generation solves this in software.
- **Quantum threat**: Shor's algorithm running on a sufficiently powerful quantum computer could break ECDSA. Ethereum's post-quantum roadmap includes Verkle trees and potential signature algorithm migration (estimated >10 years away in practice).

### Misconceptions

| Myth | Reality |
|---|---|
| "My public key IS my Ethereum address." | No. The address is derived from the public key via Keccak-256 hashing and taking the last 20 bytes. They are related but different. |
| "Private keys are created by wallets and stored in them." | Wallets generate and store private keys, but the key itself is just a 256-bit number. It could be generated anywhere — including offline, on paper. |

### Visualization Ideas

- **Elliptic curve point multiplication animation**: show point G on the curve, visualize point doubling and addition to arrive at K=k×G. Emphasize the one-way nature.
- **Key derivation flow diagram**: private key (random 256 bits) → EC multiply → public key (64 bytes) → keccak256 → last 20 bytes → address.

### Quiz

**Q1:** Why is it computationally infeasible to recover a private key from a public key?
**A:** Reversing elliptic curve point multiplication (the discrete logarithm problem on secp256k1) requires ~2^128 operations with the best known classical algorithms — far beyond current computing capacity.

**Q2:** What is `ecrecover` and where is it used?
**A:** A precompiled contract at address 0x01 that, given a message hash and (r, s, v) signature, returns the Ethereum address that produced that signature. Used by smart contracts to verify signatures on-chain (e.g., permit functions, meta-transactions).

**Q3:** Why is nonce reuse in ECDSA signing catastrophic?
**A:** If the same signing nonce is used for two different messages, the private key can be algebraically recovered from the two signatures. Sony's PS3 was hacked this way.

### Sources

- https://www.flavius.io/media/a-word-on-secp256k1-and-ecdsa
- https://eco.com/support/en/articles/14796244-how-eoas-work-private-keys-and-signatures
- https://www.kayssel.com/post/web3-19/
- https://asecuritysite.com/encryption/ethadd
- https://www.freecodecamp.org/news/how-to-create-an-ethereum-wallet-address-from-a-private-key-ae72b0eee27b
- https://kobl.one/blog/create-full-ethereum-keypair-and-address/

---

## B2. Ethereum Address Derivation

**One-liner:** An Ethereum address is the last 20 bytes of the Keccak-256 hash of the 64-byte uncompressed public key, rendered as 42-character hex with an optional EIP-55 checksum.

### ELI12 Analogy

You take your public key (a giant 64-byte number), run it through a one-way blender (Keccak-256 hash), and the blender spits out a 32-byte smoothie. You take only the last 20 bytes of that smoothie — that's your address. The "blender" is irreversible: nobody can go from the smoothie back to the original ingredients. But you can always re-blend your public key to prove it produces your address.

### How It Works (Technical)

**Full derivation pipeline:**
```
Step 1: Generate private key
  k = random 256-bit integer
  e.g., k = 0x60cf347dbc59d31c1358c8e5cf5e45b822ab85b79cb32a9f3d98184779a9efc2

Step 2: Derive uncompressed public key via secp256k1
  K = k × G  (point multiplication)
  K = (x, y) where x,y are each 32 bytes
  pubkey_bytes = x ++ y  (64 bytes, WITHOUT the 0x04 uncompressed prefix)
  e.g., pubkey = 0x1e7b7a4...  (128 hex chars)

Step 3: Keccak-256 hash of public key bytes
  hash = keccak256(pubkey_bytes)  // 32 bytes = 64 hex chars
  // NOTE: Ethereum uses Keccak-256, NOT NIST SHA3-256 — they differ!

Step 4: Take last 20 bytes (rightmost 40 hex chars)
  address = '0x' + hash[-20:]  // 42 characters total
  e.g., 0x96216849c49358B10257cb55b28eA603c874b05E

Step 5: Optional EIP-55 checksum (mixed-case hex)
  checksum_hash = keccak256(address_hex_lowercase_without_0x)
  For each character in address:
    if checksum_hash nibble at that position >= 8: uppercase
    else: lowercase
  Result: 0x96216849c49358B10257cb55b28eA603c874b05E
  (checksummed version catches typos — wrong case = invalid address)
```

**Why Keccak-256 specifically?**
Ethereum was designed before SHA-3 was standardized. NIST changed the SHA-3 padding during standardization; Ethereum uses the original Keccak submission (pre-standardization). They produce different outputs for the same input. Libraries must explicitly support Keccak-256 (not just "SHA3").

**Contract address derivation (CREATE):**
```
address = keccak256(rlp([sender_address, sender_nonce]))[-20 bytes]
```

**Contract address derivation (CREATE2):**
```
address = keccak256(0xff ++ sender ++ salt ++ keccak256(init_code))[-20 bytes]
```

### Key Numbers & Facts (2025–2026)

- Address length: **20 bytes = 40 hex characters + "0x" prefix = 42 chars**
- Total possible addresses: **2^160 ≈ 1.46 × 10^48** — collision probability negligible
- EIP-55 checksum: mixed-case addresses; wallets should reject wrong-case addresses
- "Vanity addresses" (addresses starting with specific patterns like 0x000...): generated by brute-force of random private keys; `profanity2` and similar tools can find 8-character vanity addresses in minutes on a GPU
- The zero address `0x0000...0000` is used as a burn address; it has no known private key

Sources:
- [How to create an Ethereum wallet address from a private key (freeCodeCamp)](https://www.freecodecamp.org/news/how-to-create-an-ethereum-wallet-address-from-a-private-key-ae72b0eee27b)
- [Create full Ethereum wallet (kobl.one)](https://kobl.one/blog/create-full-ethereum-keypair-and-address/)
- [Ethereum Address Generation (asecuritysite.com)](https://asecuritysite.com/encryption/ethadd)
- [GeeksforGeeks: Ethereum address from private key](https://www.geeksforgeeks.org/ethical-hacking/how-to-create-an-ethereum-wallet-address-from-a-private-key/)

### Worked Example

```
Private key:
  0x60cf347dbc59d31c1358c8e5cf5e45b822ab85b79cb32a9f3d98184779a9efc2

Public key (64 bytes, uncompressed, no 0x04 prefix):
  0x1e7b7a4...f3b2a1c9  (example, 128 hex chars)

Keccak-256 of public key:
  0x2a5bc35...96216849c49358b10257cb55b28ea603c874b05e

Last 20 bytes (40 hex chars):
  96216849c49358b10257cb55b28ea603c874b05e

Final address with checksum:
  0x96216849c49358B10257cb55b28eA603c874b05E
```

### Pitfalls / Risks / Nuances

- **Vanity address generation tools**: some vanity address generators secretly collect private keys. Only use open-source, locally-run tools and immediately verify the tool's source code.
- **Case sensitivity**: Ethereum addresses are case-insensitive at the protocol level, but EIP-55 checksum uses case to embed error detection. Sending to all-lowercase is valid; sending to wrong-case is still valid but loses checksum protection.
- **Send to wrong address = permanent loss**: there is no "undo." If you typo an address, ETH sent there is unrecoverable unless you happen to know the recipient's private key (you don't). Always send a test amount first.

### Misconceptions

| Myth | Reality |
|---|---|
| "SHA3 and Keccak-256 are the same." | They differ in padding. Ethereum uses pre-standardization Keccak-256. Using NIST SHA3-256 produces wrong results for address derivation. |
| "A longer address prefix makes it more secure." | Vanity addresses are cosmetically different but have identical security. There is no cryptographic benefit to a "nice-looking" address — and the generation process creates extra private key exposure risk. |

### Visualization Ideas

- **Step-by-step address derivation**: animated pipeline showing bytes flowing through each step, highlighting that each step is one-way.

### Quiz

**Q1:** Why can't you derive a private key from an Ethereum address?
**A:** Two one-way functions stand between them: elliptic curve point multiplication (public key from private key) and Keccak-256 hashing (address from public key). Neither is reversible.

**Q2:** What is EIP-55 and why does it matter?
**A:** EIP-55 defines a checksum encoding for Ethereum addresses using mixed-case hex. A wallet receiving a wrong-case address can detect the error. Without checksum, typos that preserve hex validity (changing a digit or letter to another valid hex char) are undetectable.

**Q3:** If a smart contract is deployed with CREATE, what determines its address?
**A:** `keccak256(rlp([deployerAddress, deployerNonce]))[-20 bytes]`. The nonce means the same deployer will get a different address for each contract they deploy.

### Sources

- https://www.freecodecamp.org/news/how-to-create-an-ethereum-wallet-address-from-a-private-key-ae72b0eee27b
- https://kobl.one/blog/create-full-ethereum-keypair-and-address/
- https://asecuritysite.com/encryption/ethadd
- https://www.geeksforgeeks.org/ethical-hacking/how-to-create-an-ethereum-wallet-address-from-a-private-key/
- https://veridelisi.substack.com/p/creating-private-key-public-key-and
- https://medium.com/@vkobel/generating-a-usable-ethereum-wallet-and-its-corresponding-keys-858c72637038

---

## B3. Seed Phrases & HD Wallets (BIP-39 / BIP-32 / BIP-44)

**One-liner:** A seed phrase is a human-readable encoding of a master secret; HD wallet standards (BIP-32/44) derive an unlimited tree of key pairs from it, so one backup covers every account you'll ever need.

### ELI12 Analogy

Imagine a master key factory. You give the factory a secret code (12 or 24 words — your seed phrase). The factory has a precise, publicly documented machine (BIP-32 derivation algorithm) that turns that code into any key you want: key for locker #1, key for locker #1,000,000, key for your Bitcoin locker, key for your Ethereum locker — all from one secret code. If you lose all your keys but remember the code, you can feed it back into any compatible factory machine and get all your keys back perfectly.

The 12/24 words are just a human-friendly way to write down a very large random number (128 or 256 bits of entropy). Because words are easier to read, write, and check for typos than a string of hex digits, they dramatically reduce the risk of transcription errors.

### How It Works (Technical)

**BIP-39: Mnemonic Generation**
```
1. Generate entropy: N bits of cryptographically secure randomness
   N = 128 bits → 12 words
   N = 160 bits → 15 words
   N = 192 bits → 18 words
   N = 256 bits → 24 words

2. Append checksum: CS = N/32 bits (first CS bits of SHA-256(entropy))

3. Total = N + CS bits. Split into groups of 11 bits.
   Each 11-bit group indexes into the BIP-39 wordlist (2^11 = 2048 words).
   The official English wordlist has exactly 2048 words.

4. Result: the mnemonic (e.g., "abandon abandon abandon ... art")
```

**BIP-39: Mnemonic → Seed**
```
seed = PBKDF2(
  password = mnemonic_sentence,        // space-separated words
  salt     = "mnemonic" + passphrase,  // optional passphrase (25th word)
  iterations = 2048,
  hash     = HMAC-SHA512,
  dklen    = 64 bytes  // 512-bit seed
)
```
The passphrase is NOT stored anywhere — losing it means losing access even with the mnemonic. This is both a feature (plausible deniability, duress wallets) and a major foot-gun.

**BIP-32: Hierarchical Deterministic Key Derivation**
```
// Master key from seed:
I = HMAC-SHA512(key="Bitcoin seed", data=seed)
master_private_key  = I[:32]   // left 32 bytes
master_chain_code   = I[32:]   // right 32 bytes (adds entropy to child derivation)

// Child key derivation (normal, non-hardened):
I = HMAC-SHA512(key=parent_chain_code, data=parent_public_key ++ index)
child_private_key = (parent_private_key + I[:32]) mod n
child_chain_code  = I[32:]

// Hardened child (index >= 2^31, marked with '):
I = HMAC-SHA512(key=parent_chain_code, data=0x00 ++ parent_private_key ++ index)
// Uses private key in input → child public key not derivable from parent public key
// Leaking a hardened child private key does NOT expose siblings or parent
```

**BIP-44: Standardized Path Structure**
```
m / purpose' / coin_type' / account' / change / address_index

m            = master private key
purpose'     = 44' (BIP-44 standard; 49' for P2SH, 84' for native SegWit, 86' for Taproot)
coin_type'   = 60' for Ethereum (SLIP-44 registered), 0' for Bitcoin
account'     = 0', 1', 2'... (separate accounts, hardened)
change       = 0 (external/receive), 1 (internal/change) — Ethereum typically always 0
address_index = 0, 1, 2... (individual addresses)

Example Ethereum paths:
m/44'/60'/0'/0/0  ← Account 0, Address 0 (MetaMask's default)
m/44'/60'/0'/0/1  ← Account 0, Address 1
m/44'/60'/1'/0/0  ← Account 1, Address 0
```

**Why hardened derivation (')?**
If a non-hardened child private key leaks AND the parent chain code is known, an attacker can compute all sibling keys. Hardened derivation breaks this chain: leaking a hardened child tells the attacker nothing about siblings.

### Key Numbers & Facts (2025–2026)

- BIP-39 wordlist size: **2,048 words** (exactly 2^11)
- 12-word mnemonic entropy: **128 bits** + 4-bit checksum
- 24-word mnemonic entropy: **256 bits** + 8-bit checksum
- PBKDF2 iterations: **2,048** (deliberately slow to resist brute-force)
- Ethereum coin type in SLIP-44: **60**
- MetaMask default path: **m/44'/60'/0'/0/0** through m/44'/60'/0'/0/N
- Ledger hardware wallet also uses **m/44'/60'/0'/0/N** by default (changed from older m/44'/60'/N'/0/0)
- The BIP-39 passphrase ("25th word") is supported by Ledger, Trezor, MetaMask, and most hardware wallets

Sources:
- [BIP-39 mnemonic guide (DevToys)](https://devtoys.pro/blog/bip39-mnemonic-guide)
- [BIP 32, 39, 44 explained (Medium)](https://yemmyharry.medium.com/bip-32-39-and-44-hierarchical-deterministic-wallets-and-mnemonic-phrases-e6938ed1a4de)
- [HD wallet derivation paths (learnmeabitcoin)](https://learnmeabitcoin.com/technical/keys/hd-wallets/derivation-paths/)
- [Key derivation guide (cube.exchange)](https://www.cube.exchange/what-is/key-derivation-bip323944)
- [ethers.js HD node API](https://docs.ethers.org/v5/api/utils/hdnode/)

### Worked Example

Starting from a test mnemonic (NEVER use this — it's from the BIP-39 test vectors):
```
Mnemonic: "abandon abandon abandon abandon abandon abandon
           abandon abandon abandon abandon abandon about"

Passphrase: "" (empty)

Seed (512 bits, PBKDF2 output):
  5eb00bbddcf069...  (64 bytes)

Master private key (m):
  1837c1be8e2995ec...  (32 bytes)

Ethereum address at m/44'/60'/0'/0/0:
  0x9858EfFD232B4033E47d90003D41EC34EcaEda94

Ethereum address at m/44'/60'/0'/0/1:
  0x6Fac4D18c912343BF86fa7049364Dd4E424Ab500
```
(These addresses are publicly known test vectors — do not send ETH to them.)

### Pitfalls / Risks / Nuances

- **Passphrase loss = permanent lockout**: the passphrase is not part of the mnemonic. Losing it means losing access to all keys derived with it, even if the mnemonic is intact.
- **Cloud backup of seed phrase**: screenshots or notes synced to iCloud/Google Drive are a primary attack vector. Hardware wallet seeds should be written on paper or stamped on steel.
- **Different wallets, different paths**: MetaMask uses m/44'/60'/0'/0/N; older Ledger firmware used m/44'/60'/N'/0/0. Importing a seed into a different wallet app may show different addresses if paths differ. Always verify the derivation path.
- **Only the seed phrase matters**: all private keys and addresses are deterministically re-derivable from the seed + path. You never need to back up individual private keys if you have the seed.
- **BIP-39 wordlist is language-specific**: the English wordlist is the most supported. Chinese, Spanish, French, etc. wordlists exist but fewer wallets support them — importing may require specifying language.

### Misconceptions

| Myth | Reality |
|---|---|
| "12 words is less secure than 24 words." | 128 bits (12 words) is already computationally infeasible to brute-force. 24 words (256 bits) offers no practical security improvement against current threats. The bigger risk is physical exposure of the written phrase, not brute-force. |
| "My addresses are stored in my wallet app." | Addresses are derived on-the-fly from the seed. The wallet app just stores the seed (or derives and caches keys). Reinstalling the app with the same seed recovers all addresses. |

### Visualization Ideas

- **HD wallet tree**: interactive expandable tree visualization showing the master node branching into BIP-44 paths, with coin_type and account nodes, leaves showing individual Ethereum addresses. Click a leaf to see its derived public key and address.
- **Entropy → words → seed → key pipeline**: step-by-step animated flow showing bits → word indices → words → PBKDF2 → seed → HMAC → master key.

### Quiz

**Q1:** What is the BIP-39 passphrase (sometimes called the "25th word"), and what are its trade-offs?
**A:** An optional user-supplied string mixed into the PBKDF2 seed derivation. It creates an entirely different set of keys from the same mnemonic. Advantage: plausible deniability (attacker with mnemonic but no passphrase sees a different, empty wallet). Disadvantage: lose the passphrase and all funds are permanently inaccessible.

**Q2:** What is the Ethereum BIP-44 coin type, and what does the default MetaMask derivation path look like?
**A:** Coin type 60. MetaMask default path: m/44'/60'/0'/0/N where N=0,1,2... for each address.

**Q3:** Why are the account and coin_type levels "hardened" (marked with ') in BIP-44?
**A:** Hardened derivation uses the private key in the HMAC input, so a leaked child private key cannot be used to derive sibling keys or the parent key. Non-hardened child keys are linkable to siblings if the parent chain code is known.

### Sources

- https://devtoys.pro/blog/bip39-mnemonic-guide
- https://yemmyharry.medium.com/bip-32-39-and-44-hierarchical-deterministic-wallets-and-mnemonic-phrases-e6938ed1a4de
- https://learnmeabitcoin.com/technical/keys/hd-wallets/derivation-paths/
- https://www.cube.exchange/what-is/key-derivation-bip323944
- https://docs.ethers.org/v5/api/utils/hdnode/
- https://arcsign.io/en/blog/key-derivation-bip39-44
- https://blofin.com/academy/education/hd-wallets-key-derivation
- https://dev.to/_56d7718cea8fe00ec1610/understanding-hd-wallets-and-master-key-derivation-bip-39bip-32-3p2a

---

## B4. Signing Transactions and Messages (EIP-191, EIP-712)

**One-liner:** Signing proves intent without revealing the private key; EIP-712 adds domain-specific structure so users see human-readable data instead of opaque hex blobs, preventing phishing.

### ELI12 Analogy

Signing a transaction is like sealing a letter with your unique wax seal. Anyone can verify the seal is yours (using your public key), but nobody can copy the seal without the original stamp (private key). The letter's fingerprint (hash) is what gets sealed — so even a tiny change to the letter would break the seal.

EIP-712 is like upgrading from an anonymous "I agree to this hex blob" seal to a formal contract that says: "I, Alice, agree to transfer 100 USDC to Bob on the Uniswap v3 contract, chain ID 1, valid until block 20,000,000." Much harder to trick someone into signing something they don't understand.

### How It Works (Technical)

**Signing a transaction:**
```
tx_hash = keccak256(rlp(tx_fields))  // canonical hash of tx data
(r, s, v) = ecdsa_sign(private_key, tx_hash)
// The signed tx = tx_fields + (r, s, v)
```

**EIP-191: Personal Sign (arbitrary message)**
```
// Prefixes message to prevent signed messages from being valid txs:
prefix = "\x19Ethereum Signed Message:\n" + len(message).toString()
full_message = prefix ++ message
hash = keccak256(full_message)
signature = ecdsa_sign(private_key, hash)

// eth_personal_sign in wallets implements this
// Used for: Sign-In With Ethereum (SIWE / EIP-4361), auth tokens
```

**EIP-712: Typed Structured Data**
```
// Domain separator — binds signature to specific contract + chain:
domainSeparator = keccak256(
  abi.encode(
    keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
    keccak256("Uniswap v3"),   // name
    keccak256("1"),            // version
    1,                         // chainId (Ethereum mainnet)
    0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45  // verifyingContract
  )
)

// Struct hash:
typeHash = keccak256("Transfer(address to,uint256 amount,uint256 deadline)")
structHash = keccak256(abi.encode(typeHash, to, amount, deadline))

// Final message hash:
digest = keccak256("\x19\x01" ++ domainSeparator ++ structHash)
signature = ecdsa_sign(private_key, digest)

// MetaMask calls: eth_signTypedData_v4
```

**On-chain verification:**
```solidity
address signer = ecrecover(digest, v, r, s);
require(signer == expectedSigner, "invalid sig");
```

**Why EIP-712 prevents phishing:**
- Without it: MetaMask shows `0x1234...deadbeef` — users click "sign" without understanding.
- With it: MetaMask shows "Name: Permit2, ChainID: 1, Amount: 1000 USDC, Deadline: in 5 min" — users can read and verify.
- The `chainId` in the domain prevents a signature valid on Ethereum from being replayed on Polygon.
- The `verifyingContract` prevents a signature for one contract from being used on a different one.

**EIP-712 in production:**
- Uniswap Permit2 (single approval contract): uses EIP-712 to authorize token transfers across all Uniswap contracts
- OpenSea/Seaport: order books use off-chain EIP-712 signatures, no gas until execution
- USDC/DAI permit(): ERC-2612 lets users approve token spending via an EIP-712 signature instead of an on-chain `approve()` tx — saves one transaction

### Key Numbers & Facts (2025–2026)

- `eth_signTypedData_v4` is the MetaMask method for EIP-712; v1–v3 are deprecated
- EIP-712 signatures are **off-chain** — they cost no gas until verified on-chain
- Permit2 (Uniswap Labs): deployed at `0x000000000022D473030F116dDEE9F6B43aC78BA3` on all major chains; handles billions in token approvals
- EIP-4361 (Sign-In With Ethereum): uses EIP-191 personal_sign for web2-style auth; supported by 1000+ dApps

Sources:
- [EIP-712 spec (eips.ethereum.org)](https://eips.ethereum.org/EIPS/eip-712)
- [EIP-191 and EIP-712 explained (Cyfrin)](https://www.cyfrin.io/blog/understanding-ethereum-signature-standards-eip-191-eip-712)
- [EIP-712 structured data (Medium)](https://medium.com/@ashwin.yar/eip-712-structured-data-hashing-and-signing-explained-c8ad00874486)
- [MetaMask sign data docs](https://docs.metamask.io/metamask-connect/evm/guides/sign-data/)

### Worked Example

USDC ERC-2612 permit (approve without an on-chain tx):
```
User Alice wants to let Uniswap spend 1000 USDC:

1. Alice's wallet constructs:
   domain = { name: "USD Coin", version: "2", chainId: 1, verifyingContract: 0xA0b86... }
   message = { owner: Alice, spender: UniswapRouter, value: 1000e6, nonce: 0, deadline: 1800000000 }

2. MetaMask displays:
   "USD Coin" Permit:
   Owner: 0xAlice
   Spender: 0xUniswap
   Value: 1,000 USDC
   Deadline: 2027-01-15 00:00:00 UTC

3. Alice signs (off-chain, zero gas)

4. The swap transaction sends Alice's signature to the Uniswap router,
   which calls USDC.permit(Alice, spender, value, deadline, v, r, s)
   — one tx instead of approve() + swap()
```

### Pitfalls / Risks / Nuances

- **Blind signing**: hardware wallets that show "Sign unrecognized message" are not EIP-712 capable for that contract — the user cannot verify what they're signing. This is how the $120M BadgerDAO exploit worked (users blind-signed malicious Permit2 messages).
- **Unlimited approvals in EIP-712**: just as with on-chain approvals, permit signatures can authorize unlimited token spending. Read the `value` field carefully.
- **Signature replay**: a signature without a nonce or deadline can be replayed indefinitely. Always check that EIP-712 structs include a nonce (from the token contract state) and/or deadline.
- **Wrong domain separator**: a dApp that constructs the wrong domain separator (wrong chainId or contract address) produces a signature that cannot be verified on-chain — transaction will revert.

### Misconceptions

| Myth | Reality |
|---|---|
| "Signing a message in MetaMask never costs gas." | The signing itself is free. But if you sign a Permit and it's used on-chain, that on-chain call costs gas (paid by whoever submits it — possibly a relayer). |
| "EIP-712 signatures are as safe as hardware wallet confirmations." | Only if the hardware wallet can decode and display the typed data. Many hardware wallets show raw hex for unknown contracts — the safety is undermined. |

### Visualization Ideas

- **EIP-712 signing flow**: side-by-side comparison of a raw hex signing prompt vs an EIP-712 prompt showing structured, human-readable fields.
- **Domain separator builder**: interactive form where users input name/version/chainId/contract and see the resulting bytes32 domain separator computed live.

### Quiz

**Q1:** What prevents an EIP-712 signature signed on Ethereum from being replayed on Arbitrum?
**A:** The `chainId` field in the domain separator. The domain separator hash will differ for chainId=1 vs chainId=42161, producing a different digest — the signature is invalid on the other chain.

**Q2:** What is the practical benefit of the USDC ERC-2612 permit function?
**A:** It allows token approval + spend in a single transaction instead of two. The user signs a permit off-chain (free), then the spending tx includes the signature. This reduces both cost and UX friction.

**Q3:** What is `ecrecover` and what vulnerability does it have?
**A:** `ecrecover(hash, v, r, s)` returns the address that produced a signature. Vulnerability: if the signature is malleable (the `s` value has a high vs low form), the same signature can produce different recovered addresses. EIP-2 fixed this by requiring `s` to be in the lower half of the curve order; use OpenZeppelin's `ECDSA.recover()` which enforces this.

### Sources

- https://eips.ethereum.org/EIPS/eip-712
- https://www.cyfrin.io/blog/understanding-ethereum-signature-standards-eip-191-eip-712
- https://medium.com/@ashwin.yar/eip-712-structured-data-hashing-and-signing-explained-c8ad00874486
- https://docs.metamask.io/metamask-connect/evm/guides/sign-data/
- https://medium.com/@andrey_obruchkov/eip-712-explained-secure-off-chain-signatures-for-real-world-ethereum-apps-d2823c45227d
- https://github.com/fullstack-development/blockchain-wiki-en/blob/main/EIPs/eip-712/README.md

---

## B5. Custodial vs Non-Custodial Wallets

**One-liner:** Custodial wallets have a third party holding your keys; non-custodial wallets give you sole control — "not your keys, not your coins."

### ELI12 Analogy

**Custodial**: you deposit your gold at a bank. The bank gives you a receipt and promises to give it back. If the bank goes bust, gets hacked, or freezes accounts, your gold is gone — or at least stuck. You trust the bank. Coinbase, Binance, and Kraken are custodial crypto exchanges.

**Non-custodial**: you buy a home safe and put your gold in it. Nobody can take it without your combination. But if you forget the combination or the safe is destroyed, nobody can help you. MetaMask, Ledger, and Trezor are non-custodial wallets.

"Not your keys, not your coins" expresses the central trade-off: sovereignty over assets requires bearing the full burden of key security.

### How It Works (Technical)

**Custodial:**
- User authenticates with username/password to the custodian's web application
- The custodian holds the actual private keys in their HSM (Hardware Security Module) or MPC cluster
- All transactions are signed by the custodian's infrastructure on the user's behalf
- The blockchain sees transactions from the custodian's wallets — user's "balance" is an internal database record
- Examples: Coinbase, Kraken, Binance, Robinhood, most CEXes

**Non-Custodial:**
- Private key (or seed) is generated and stored locally on user's device
- Transactions are signed locally; the network only sees the signed tx
- The user's address on-chain IS their address — no intermediary
- Examples: MetaMask (browser), Ledger/Trezor (hardware), Rainbow (mobile), Argent (smart wallet)

**Semi-custodial / MPC wallets:**
- Multi-Party Computation: key is split into N shares across multiple parties (user, provider, backup service)
- Signing requires M-of-N shares to collaborate (e.g., 2-of-3)
- No single party ever has the full private key
- Examples: Fireblocks (institutional), Web3Auth / Privy (consumer), Coinbase Wallet's cloud backup feature
- Reduces single-point-of-failure while maintaining non-custodial properties for the user

### Key Numbers & Facts (2025–2026)

- **FTX collapse (November 2022)**: $8+ billion of user funds lost due to custodial mismanagement — the defining "not your keys" moment
- **Celsius, BlockFi, Voyager**: ~$20B+ in user funds locked/lost in 2022 custodial platform failures
- MetaMask: **>30 million monthly active users** (2023 peak), ~20M by 2025
- Coinbase Custody: holds tens of billions in institutional crypto assets
- MPC wallet adoption: Fireblocks processes >$4 trillion/year in institutional transfers

Sources:
- [What is an EOA (Eco)](https://eco.com/support/en/articles/12005956-what-is-an-eoa-externally-owned-accounts)
- [What is ERC-4337 in plain English (Eco)](https://eco.com/support/en/articles/14856079-what-is-account-abstraction-erc-4337-in-plain-english)

### Worked Example

Alice wants to buy ETH on Coinbase (custodial) vs self-custody on MetaMask:

**Custodial (Coinbase):**
1. Alice creates Coinbase account (KYC required)
2. Wires $1,000 to Coinbase bank account
3. Buys 0.4 ETH on Coinbase's order book
4. Balance shows 0.4 ETH in her Coinbase account
5. Alice's name is nowhere on Ethereum's blockchain
6. If Coinbase is hacked/bankrupt, Alice's ETH may be at risk

**Non-custodial (MetaMask):**
1. Alice installs MetaMask, generates seed phrase (12 words), writes it on paper
2. Buys ETH on Coinbase, withdraws to her MetaMask address `0xAlice...`
3. On-chain: `0xAlice` has 0.4 ETH (minus withdrawal fee)
4. Alice's private key (derived from seed) is the only thing that can spend it
5. MetaMask could disappear tomorrow; Alice just imports seed to another wallet

### Pitfalls / Risks / Nuances

- **KYC/AML**: custodial platforms require identity verification (name, ID, sometimes proof of funds). Non-custodial wallets have no KYC requirement — but on-chain behavior is publicly traceable.
- **Regulatory risk**: custodial platforms can freeze accounts at government request. Non-custodial wallets cannot be frozen at the wallet level (though individual txs may be censored at the block builder level).
- **Convenience trade-off**: custodial platforms offer easy fiat on/off ramps, customer support, and 2FA account recovery. Non-custodial means you ARE your own support team.

### Misconceptions

| Myth | Reality |
|---|---|
| "Custodial exchanges are safe because they're regulated." | Regulation provides some protections but FTX, Celsius, and others were allegedly regulated (or in regulatory grey zones) and still failed. Regulation ≠ solvency. |
| "Non-custodial wallets can be hacked by the wallet provider." | The provider doesn't hold your key. A malicious MetaMask update could theoretically steal keys — but updates are open source and audited. The wallet is just UI over your locally-stored key. |

### Visualization Ideas

- **Custodial vs non-custodial custody chain**: diagram showing who holds the key at each point — user device → wallet app → blockchain — vs user → CEX → blockchain.

### Quiz

**Q1:** If a non-custodial wallet app (like MetaMask) shuts down tomorrow, are your funds lost?
**A:** No. Your seed phrase lets you import your keys into any compatible wallet. The wallet app is just software; your assets are on-chain tied to your private key.

**Q2:** What is an MPC wallet, and how does it differ from a standard non-custodial wallet?
**A:** An MPC wallet splits the private key into shares across multiple parties using multi-party computation. No single party has the full key. Signing requires M-of-N parties to collaborate. This eliminates the single-point-of-failure while avoiding a fully custodial arrangement.

### Sources

- https://eco.com/support/en/articles/12005956-what-is-an-eoa-externally-owned-accounts
- https://eco.com/support/en/articles/14856079-what-is-account-abstraction-erc-4337-in-plain-english

---

## B6. Hot vs Cold Wallets, Hardware Wallets

**One-liner:** Hot wallets (internet-connected) are convenient but exposed to online attacks; cold wallets (air-gapped) are harder to use but far more resistant to remote compromise.

### ELI12 Analogy

**Hot wallet**: your everyday wallet you carry in your pocket. Convenient for buying coffee — but if you get pickpocketed or mugged, your cash is gone. It's "hot" because it's always with you, always accessible.

**Cold wallet / hardware wallet**: a fireproof safe bolted to the floor of your house. You don't carry it around. To sign any transaction, you have to physically go to the safe, unlock it, use the contents, and lock it again. Inconvenient for daily use — but dramatically harder to steal remotely. Even if your computer is completely compromised, the attacker can't sign transactions without physical access to the safe.

### How It Works (Technical)

**Hot wallet (MetaMask, mobile wallet):**
- Private key stored encrypted on the device (browser storage, mobile keychain)
- Key encryption uses a user-set password (AES-256 typically)
- When user approves a tx, key is decrypted in memory, signs, re-encrypted
- **Attack surface**: malware on the device, browser extensions, clipboard hijacking, phishing, XSS attacks on wallet UI

**Hardware wallet security model:**
- Private keys generated inside a **Secure Element (SE)** chip (EAL5+ or EAL6+ certified)
- Keys never leave the SE in plaintext — ever
- Signing happens inside the chip; only the signature (r, s, v) exits
- The SE is physically tamper-resistant: probing attempts destroy the key
- Communication: USB/Bluetooth/NFC (Ledger) or USB/microSD (Trezor)
- Transaction details displayed on the hardware wallet's own screen (not the host computer's screen) — protects against man-in-the-browser attacks

**Ledger vs Trezor security models (2025):**

| Feature | Ledger Nano Gen5 (2025) | Trezor Safe 7 (2025) |
|---|---|---|
| Secure Element | Yes, Ledger-proprietary SE (EAL6+) | Yes, dual SE (TROPIC01 + secondary EAL6+) |
| Open source firmware | No (partially) | Fully open source |
| Display | 2.8" E-Ink | Color touchscreen |
| Connectivity | USB-C, Bluetooth, NFC | USB-C, Bluetooth, wireless charging |
| Passphrase support | Yes | Yes |
| Quantum defenses | Not yet | TROPIC01 designed with quantum-resistance in mind |

**Air-gapped signing (maximum security):**
- Hardware wallet never connects to internet-connected device directly
- Tx data transferred via QR code scanning or microSD
- Signature returned via QR code
- Used by Coldcard (Bitcoin), some Ledger configurations

### Key Numbers & Facts (2025–2026)

- Ledger Nano S+ price: **~$79**; Ledger Flex: **~$249**; Ledger Nano Gen5: **~$199** (2025)
- Trezor Safe 3: **~$79**; Trezor Safe 7: **~$169** (2025)
- Ledger Nano Gen5 and Trezor Safe 7: announced and shipping in **2025**
- **Ledger data breach (2020)**: customer contact data (name, phone, email) leaked — not private keys. Physical addresses were exposed, leading to phishing/SIM-swap attacks on users.
- Secure Element EAL: **EAL6+** (Evaluation Assurance Level) — used in bank cards, passports, military-grade hardware

Sources:
- [Ledger and Trezor 2025 hardware wallets (CoinTelegraph)](https://cointelegraph.com/news/ledger-trezor-2025-hardware-wallets-key-updates)
- [Hardware wallet comparison 2026 (KuCoin)](https://www.kucoin.com/news/flash/hardware-wallet-comparison-2026-ledger-vs-trezor-new-models-new-risks)
- [Trezor and Ledger unveil 2025 wallets (Bitbo)](https://bitbo.io/news/ledger-trezor-2025-wallets/)

### Worked Example

Bob signs an Ethereum transaction with Ledger Nano Gen5:
1. Bob opens MetaMask on his computer, initiates a 1 ETH transfer to Alice.
2. MetaMask sends the unsigned tx to the Ledger via USB.
3. Ledger's own screen displays: "Send ETH: 1.0 ETH to 0xAlice..." — Bob verifies on the hardware screen (not his computer screen).
4. Bob presses the physical confirm button on the Ledger.
5. Inside the Secure Element: tx hash computed, ECDSA signature generated using the stored private key, signature exits the SE.
6. MetaMask receives (r, s, v), bundles the signed tx, broadcasts to Ethereum network.
7. At no point does the private key exist anywhere outside the SE chip.

### Pitfalls / Risks / Nuances

- **Supply chain attacks**: tampered hardware wallets sold through third-party marketplaces. Always buy directly from the manufacturer.
- **Pre-filled seed phrase scam**: attacker sells or gives away a hardware wallet that comes with a "pre-configured" seed phrase written on a card. If you use this seed, the attacker already knows your private key.
- **Physical access**: a hardware wallet with a known PIN can be physically extracted from by a sophisticated attacker (side-channel attacks). High-value storage should use a passphrase in addition to PIN.
- **Screen trust**: Ledger's SE both interprets transactions AND drives the display. Trezor's display is driven by the main processor, not the SE — subtle security difference.
- **Lost hardware wallet ≠ lost funds**: if you have the seed phrase, you can recover funds on any compatible wallet. The hardware wallet itself is just a signing device.

### Misconceptions

| Myth | Reality |
|---|---|
| "Hardware wallets store your crypto." | Hardware wallets store your private keys. Your crypto is on-chain. The wallet is a signing device. |
| "Ledger's closed-source firmware is a security weakness." | Security through obscurity is weak, but Ledger's proprietary Secure Element chip is not inherently less secure than open-source alternatives — it's independently certified (EAL6+). The debate is valid, but both models can be secure. |

### Visualization Ideas

- **Attack surface comparison**: side-by-side diagram of hot wallet (all software, multiple attack vectors) vs hardware wallet (SE boundary, only signatures exit).

### Quiz

**Q1:** Why does verifying the recipient address on the hardware wallet's screen matter, not just on the computer screen?
**A:** A compromised computer could display a different address than what's actually in the transaction. The hardware wallet's screen is driven by the device itself (or its SE), which cannot be manipulated by malware on the host computer.

**Q2:** What is a supply chain attack on hardware wallets, and how do you prevent it?
**A:** Buying a device that has been intercepted and tampered with before delivery — e.g., with a pre-loaded backdoored seed. Prevention: buy only from the manufacturer's official store, verify the tamper-evident packaging, and generate a new seed on first use (never use a "pre-configured" seed).

### Sources

- https://cointelegraph.com/news/ledger-trezor-2025-hardware-wallets-key-updates
- https://www.kucoin.com/news/flash/hardware-wallet-comparison-2026-ledger-vs-trezor-new-models-new-risks
- https://bitbo.io/news/ledger-trezor-2025-wallets/
- https://coinlaw.io/ledger-trezor-2025-wallets/
- https://phemex.com/news/article/ledger-and-trezor-unveil-new-hardware-wallets-amid-security-concerns-69468

---

## B7. Browser Wallets & WalletConnect

**One-liner:** Browser wallets (MetaMask) inject a `window.ethereum` provider object that dApps use to request signatures; WalletConnect extends this to mobile wallets via encrypted QR-code-initiated sessions.

### ELI12 Analogy

MetaMask is like a doorman who sits in your browser. When you visit a DeFi website, the site asks the doorman: "Can we have Alice's address?" The doorman shows you the request. If you say yes, the site now knows your address but still can't touch your money. When the site wants you to sign a transaction, it asks the doorman again, the doorman shows you the details on a popup, and only if you click "Confirm" does the doorman sign the tx with your key and send it.

WalletConnect is for when your keys are on your phone, not your laptop. The website and your phone exchange a shared secret via a QR code (like a secret handshake they both do simultaneously). Then all signing requests go from the website → encrypted relay server → your phone, and responses come back the same way. Your phone never shares its private key — it just receives signing requests, shows you the details, and you confirm or reject.

### How It Works (Technical)

**MetaMask / EIP-1193 Provider:**
```javascript
// Injected by MetaMask into every page as window.ethereum
// Request accounts:
const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });

// Sign typed data (EIP-712):
const signature = await window.ethereum.request({
  method: 'eth_signTypedData_v4',
  params: [accounts[0], JSON.stringify(typedData)]
});

// Send transaction:
const txHash = await window.ethereum.request({
  method: 'eth_sendTransaction',
  params: [{ from: accounts[0], to: recipient, value: '0x...' , gas: '0x...' }]
});
```

EIP-1193 standardizes the `window.ethereum` interface — any wallet (MetaMask, Coinbase Wallet, Brave, Rainbow) implementing EIP-1193 is compatible with all dApps that use it.

**WalletConnect v2 Protocol:**
```
1. dApp generates a unique session topic and symmetric key
2. dApp displays QR code encoding {relay_url, symKey, topic}
3. User opens mobile wallet, scans QR → extracts symKey and topic
4. Both dApp and wallet connect to WalletConnect relay (WebSocket)
5. All messages encrypted with symKey using ChaCha20-Poly1305
6. Relay sees only encrypted bytes, cannot read content
7. Session is established: dApp sends signing requests;
   wallet decrypts, displays to user, user approves/rejects,
   wallet signs, encrypts response, sends back via relay
```

WalletConnect v2 supports multi-chain sessions (e.g., Ethereum + Polygon + Arbitrum in one session) and persistent session management.

### Key Numbers & Facts (2025–2026)

- MetaMask: **~30M monthly active users** at peak (2023); stabilized ~18–25M (2025)
- WalletConnect: supports **>600 wallets** and **>150 blockchains** (Jun 2026)
- EIP-1193 (Ethereum Provider API): finalized and universally adopted by browser wallets since 2020
- MetaMask charges a **0.875% swap fee** on in-app swaps (not on external dApps)
- WalletConnect v2 relay network: decentralized relay nodes via WalletConnect's own infrastructure (plans for further decentralization)
- WalletConnect v1 deprecated January 2023; v2 required

Sources:
- [What is WalletConnect (Trust Wallet)](https://trustwallet.com/blog/guides/what-is-wallet-connect-and-how-do-you-use-it-with-trust-wallet)
- [WalletConnect guide (Bitget Wallet)](https://web3.bitget.com/en/crypto-news/walletconnect-guide-bridging-mobile-wallets-and-dapps)
- [What is WalletConnect (Coin Bureau)](https://coinbureau.com/technology/what-is-walletconnect)

### Worked Example

Alice uses MetaMask to swap tokens on Uniswap from her laptop:
1. Visits app.uniswap.org; page calls `window.ethereum.request({method:'eth_requestAccounts'})`.
2. MetaMask popup: "Uniswap wants to connect to your wallet. Allow?" → Alice clicks Connect.
3. Uniswap displays swap UI; Alice selects 1 ETH → USDC, clicks Swap.
4. Uniswap builds a tx (approve + swap) and calls `eth_sendTransaction`.
5. MetaMask popup shows: "Confirm transaction: send 1 ETH to 0xUniswapRouter, estimated gas $0.15."
6. Alice clicks Confirm; MetaMask signs with her private key; signed tx broadcast to Ethereum.

Same flow via WalletConnect (Alice's keys are on her iPhone Rainbow wallet):
1. app.uniswap.org shows "Connect Wallet → WalletConnect" → QR code appears.
2. Alice opens Rainbow on iPhone, taps scan QR.
3. Rainbow establishes encrypted session with Uniswap.
4. Alice initiates swap; signing request appears as a push notification on her iPhone.
5. She reviews and taps Approve; Rainbow signs, returns signature via WalletConnect relay.

### Pitfalls / Risks / Nuances

- **Evil dApp approval**: clicking "Connect" only reveals your address. But approving a transaction or signing a message can authorize token spending. Always read MetaMask popups carefully.
- **Phishing sites**: `uniswap-airdrop.com` looks like Uniswap but requests `eth_sign` over your entire balance. Check the URL and use EIP-712 structured data whenever possible.
- **Unlimited token approvals**: many dApps request `approve(spender, MaxUint256)` — unlimited allowance. If the dApp is later hacked, the attacker can drain all approved tokens. Use `approve(spender, exact_amount)` or revoke via revoke.cash.
- **WalletConnect relay downtime**: if the relay server goes down, sessions drop. The actual keys are never at risk, but the UX degrades.

### Misconceptions

| Myth | Reality |
|---|---|
| "Connecting my wallet to a dApp lets it access my funds." | Connecting only reveals your address. Funds can only move if you explicitly sign a transaction or a token approval. |
| "WalletConnect sends my private key to a relay." | Never. Only signed transactions (r, s, v) and public data flow through the relay, all encrypted. The private key never leaves the wallet. |

### Visualization Ideas

- **WalletConnect session flow**: sequence diagram animating QR generation → scan → key exchange → relay session → signing request → approval → response.
- **Token approval tracker**: interactive table showing current approvals for a connected address, with revoke buttons.

### Quiz

**Q1:** What does `window.ethereum` expose, and who injects it?
**A:** It's a JavaScript provider object exposing the EIP-1193 API (`request`, `on`, `send`). Wallet browser extensions (MetaMask, Coinbase Wallet, etc.) inject it into every page's JavaScript context.

**Q2:** Why do security-conscious users revoke token approvals after each dApp interaction?
**A:** An outstanding approval (`approve(dApp, MaxUint256)`) means the dApp's contract can move your tokens at any time in the future — including after a hack. Revoking limits the exposure window.

### Sources

- https://trustwallet.com/blog/guides/what-is-wallet-connect-and-how-do-you-use-it-with-trust-wallet
- https://web3.bitget.com/en/crypto-news/walletconnect-guide-bridging-mobile-wallets-and-dapps
- https://coinbureau.com/technology/what-is-walletconnect
- https://cryptocloud.plus/en/blog/how-to-use-walletconnect
- https://docs.metamask.io/metamask-connect/evm/guides/sign-data/

---

## B8. Account Abstraction: ERC-4337, EIP-7702, Smart Wallets

**One-liner:** Account abstraction decouples transaction authorization from ECDSA private keys, enabling smart contract wallets with features like social recovery, gas sponsorship, batched transactions, and session keys.

### ELI12 Analogy

Today, Ethereum has one rule: to do anything, you need a private key (like a physical house key). Lose the key → locked out forever. Want someone else to pay for your transaction → impossible. Want to do 5 things at once → 5 separate transactions.

Account abstraction lets the "lock" on the house be a smart lock: programmed with whatever logic you want. Maybe it requires a fingerprint AND a PIN (2FA). Maybe it lets your friend temporarily have access (session key). Maybe your landlord (a dApp) pays for the electricity (gas sponsorship). Maybe pressing one button automatically does 5 things in sequence (batched calls). The key insight: instead of "the only valid authorization is an ECDSA signature from a single private key," the authorization rule becomes arbitrary programmable logic.

### How It Works (Technical)

**ERC-4337 Architecture (no protocol changes required):**

```
User → UserOperation (pseudo-tx) → Alt Mempool
                                       ↓
                                   Bundler (picks UserOps)
                                       ↓
                               handleOps() call to EntryPoint contract
                                       ↓
                    ┌──────────────────┼────────────────────┐
              Verification Loop              Execution Loop
         validateUserOp() on account     execute callData
         validatePaymasterUserOp()       postOp() if paymaster
```

**UserOperation fields (ERC-4337 v0.7):**
```
{
  sender:                    address,   // smart contract wallet
  nonce:                     uint256,   // 192-bit key + 64-bit seq (flexible nonce)
  factory:                   address,   // for counterfactual deployment
  factoryData:               bytes,
  callData:                  bytes,     // what the wallet should do
  callGasLimit:              uint256,
  verificationGasLimit:      uint256,
  preVerificationGas:        uint256,   // bundler overhead
  maxFeePerGas:              uint256,
  maxPriorityFeePerGas:      uint256,
  paymaster:                 address,   // optional gas sponsor
  paymasterVerificationGasLimit: uint256,
  paymasterPostOpGasLimit:   uint256,
  paymasterData:             bytes,
  signature:                 bytes,     // any auth proof the wallet accepts
}
```

**EntryPoint contract:** singleton, audited, deployed on all major chains at:
`0x0000000071727De22E5E9d8BAf0edAc6f37da032` (v0.7)

**Paymaster flow:**
```
1. User selects paymaster (e.g., Coinbase paying gas in USDC)
2. Paymaster's validatePaymasterUserOp() checks: does user have enough USDC?
3. EntryPoint executes user's callData
4. EntryPoint calls paymaster's postOp() with gas cost
5. Paymaster charges user in USDC, pays ETH to bundler
→ User never needs ETH in their wallet
```

**Social recovery:**
```solidity
// Smart wallet can have guardian logic:
function initiateRecovery(address newOwner) external {
    require(isGuardian[msg.sender], "not guardian");
    recoveryProposal = Recovery(newOwner, block.timestamp, 1);
}
function supportRecovery(address newOwner) external {
    require(isGuardian[msg.sender], "not guardian");
    recoveryProposal.approvals++;
    if (recoveryProposal.approvals >= threshold) {
        owner = newOwner;
    }
}
// 2-of-3 trusted guardians can reset ownership, no seed phrase needed
```

**EIP-7702 (Pectra, May 2025) — simpler path:**
- New transaction type `0x04` (SetCode)
- EOA signs authorization: `{chainId, address: implementationContract, nonce}`
- For the duration of txs after that authorization, EOA's codeHash is set to point to the implementation contract
- EOA can now execute batched calls, gas-sponsored txs, session keys — without deploying a separate contract
- Compatible with existing EOA addresses (no migration needed)
- Reversible: EOA can sign a new SetCode with empty address to remove delegation

**ERC-4337 vs EIP-7702 comparison:**

| Aspect | ERC-4337 | EIP-7702 |
|---|---|---|
| Protocol change | No (works with existing EVM) | Yes (new tx type 0x04) |
| User address | New contract address (CREATE2) | Existing EOA address |
| Bundler required | Yes | No |
| Gas sponsorship | Via paymasters | Via sponsoring txs |
| Full programmability | Yes | Limited to implementation contract |
| Maturity | Live since March 2023 | Live since May 7, 2025 |

### Key Numbers & Facts (2025–2026)

- ERC-4337 EntryPoint v0.7 deployed on Ethereum mainnet, Polygon, Optimism, Arbitrum, Base, and 20+ chains
- Smart accounts deployed via ERC-4337: **>40 million** (across all chains, as of early 2026)
- UserOperations processed: **>170 million** (all chains, as of early 2026)
- Top bundlers (Q1 2026): **Pimlico, Stackup, Coinbase** handle ~78% of UserOps
- EIP-7702 live on Ethereum mainnet since **May 7, 2025** (Pectra upgrade)
- Paymaster gas sponsorship: **tens of millions of dollars** in gas fees sponsored (2025)
- Major wallet support for EIP-7702 (2025): Ambire, MetaMask (via Snaps), Safe, Coinbase Wallet
- ERC-4337 industry projection: **>200 million smart accounts** by end of 2025 (actual deployment tracking ongoing)

Sources:
- [ERC-4337 spec (eips.ethereum.org)](https://eips.ethereum.org/EIPS/eip-4337)
- [What is ERC-4337 in 2026 (Eco)](https://eco.com/support/en/articles/15254036-what-is-erc-4337-account-abstraction-explained-2026)
- [Account abstraction stack 2026 (Eco)](https://eco.com/support/en/articles/15254046-account-abstraction-stack-2026-bundlers-paymasters-factories)
- [EIP-7702 explained (Openfort)](https://www.openfort.io/blog/eip-7702)
- [Pectra upgrade (Consensys)](https://consensys.io/ethereum-pectra-upgrade)
- [Account abstraction (Alchemy)](https://www.alchemy.com/overviews/what-is-account-abstraction)
- [Account abstraction (ethereum.org)](https://ethereum.org/roadmap/account-abstraction/)
- [EIP-4337 two years later (Medium)](https://samuelokediji.medium.com/eip-4337-two-years-later-dc638a86b49d)

### Worked Example

Bob uses a Coinbase smart wallet (ERC-4337) to interact with Uniswap without holding ETH:

1. Bob's smart wallet address: `0xBob_SmartWallet` (deployed via CREATE2, factory + salt).
2. Bob selects 100 USDC → ETH swap on Uniswap. Coinbase paymaster will cover gas in USDC.
3. Client SDK builds a UserOperation:
   ```
   {
     sender: 0xBob_SmartWallet,
     callData: abi.encode(uniswapRouter, swapCalldata),
     paymaster: 0xCoinbasePaymaster,
     paymasterData: abi.encode(100_USDC_deduction_approval),
     signature: bob_webauthn_passkey_signature  // no seed phrase!
   }
   ```
4. UserOp submitted to Pimlico bundler via ERC-4337 alt mempool.
5. Pimlico bundles UserOp, calls `entryPoint.handleOps([userOp], pimlicoBeneficiary)`.
6. EntryPoint calls `0xBob_SmartWallet.validateUserOp()` → verifies WebAuthn signature.
7. EntryPoint calls `0xCoinbasePaymaster.validatePaymasterUserOp()` → checks USDC balance.
8. EntryPoint calls Bob's wallet's execute() → Uniswap swap executes.
9. EntryPoint calls Coinbase paymaster's `postOp()` → 0.15 USDC deducted from Bob.
10. Pimlico receives ETH tip from EntryPoint, covers gas costs.

Bob completed a DeFi swap with no ETH, using a passkey for auth, in one UX step.

### Pitfalls / Risks / Nuances

- **EIP-7702 authorization phishing**: if a user is tricked into signing a SetCode authorization for a malicious contract, that contract can drain the EOA. Never sign SetCode authorizations for unknown contracts.
- **Bundler centralization**: bundlers are currently somewhat centralized; a bundler cartel could censor UserOperations (similar to miner/builder censorship concerns).
- **Smart wallet bugs**: the smart wallet contract itself can have bugs. The EntryPoint is audited and battle-tested, but custom wallet implementations may not be.
- **Social recovery guardian compromise**: if 2 of 3 guardians collude, they can steal the wallet. Choose guardians carefully (e.g., family members who don't know each other well, a hardware wallet as one guardian).
- **ERC-4337 storage restrictions**: validation logic is heavily restricted (can't read arbitrary state, no external calls) to enable safe simulation by bundlers. Wallets must design validation to work within these constraints.

### Misconceptions

| Myth | Reality |
|---|---|
| "Account abstraction requires Ethereum protocol changes." | ERC-4337 works entirely at the contract layer — no protocol changes. EIP-7702 does require a protocol change but a simple one (new tx type). |
| "Smart wallets are less secure than EOAs." | Smart wallets can be strictly more secure: multi-sig, time-locks, spending limits, social recovery. The risk is smart contract bugs — mitigated by audits and using battle-tested implementations like Safe. |

### Visualization Ideas

- **ERC-4337 flow diagram**: animated sequence showing UserOp → bundler → EntryPoint → wallet validation → paymaster → execution.
- **Feature comparison matrix**: EOA vs ERC-4337 smart wallet vs EIP-7702 wallet — toggle rows for gas sponsorship, batching, social recovery, session keys, required migration.

### Quiz

**Q1:** What is a paymaster in ERC-4337, and why does it enable new UX patterns?
**A:** A paymaster is a contract that pays the gas for a UserOperation, potentially in exchange for ERC-20 tokens or for free (app subsidy). This lets dApps onboard users who have no ETH — they can pay in USDC, stablecoins, or have gas fully sponsored.

**Q2:** How does EIP-7702 differ from ERC-4337 for an existing MetaMask user?
**A:** With EIP-7702, the user keeps their existing MetaMask EOA address and gets smart wallet features (batching, gas sponsorship) by signing a SetCode authorization — no migration to a new contract address required. ERC-4337 requires deploying a new smart account at a new address.

**Q3:** What is social recovery in smart wallets, and how does it solve the seed phrase problem?
**A:** Social recovery lets a set of pre-designated "guardians" (people or devices you trust) collectively authorize a key change if you lose access. With M-of-N guardian approval, a new signing key is installed. This eliminates the need for a seed phrase backup — losing your device doesn't mean losing your funds.

### Sources

- https://eips.ethereum.org/EIPS/eip-4337
- https://eco.com/support/en/articles/15254036-what-is-erc-4337-account-abstraction-explained-2026
- https://eco.com/support/en/articles/15254046-account-abstraction-stack-2026-bundlers-paymasters-factories
- https://www.openfort.io/blog/eip-7702
- https://consensys.io/ethereum-pectra-upgrade
- https://www.alchemy.com/overviews/what-is-account-abstraction
- https://ethereum.org/roadmap/account-abstraction/
- https://samuelokediji.medium.com/eip-4337-two-years-later-dc638a86b49d
- https://www.cobo.com/post/what-is-erc-4337
- https://docs.openzeppelin.com/contracts/5.x/account-abstraction
- https://www.turnkey.com/blog/account-abstraction-erc-4337-eip-7702

---

## B9. Security Best Practices & Key-Loss/Theft Scenarios

**One-liner:** The primary threats are physical seed phrase exposure, social engineering/phishing, and malicious approvals — not cryptographic attacks on secp256k1 itself.

### ELI12 Analogy

Your private key is like the combination to a nuclear-proof vault. The combination itself cannot be cracked by a computer in any reasonable time — the math is that hard. But if someone tricks you into reading the combination out loud (phishing), photographs your written copy (physical theft), installs a keylogger to record you typing it (malware), or persuades you to sign a blank check (malicious approval) — the vault is wide open. Almost every real-world crypto theft is a social or operational failure, not a cryptographic failure.

### How It Works (Technical)

**Attack vectors ranked by frequency (2025 data):**

1. **Phishing / social engineering (65% of losses in 2025)**
   - Fake wallet interfaces, fake support, Discord DMs, fake token airdrop sites
   - Deepfake video/voice scams: +1,633% in Q1 2025
   - Victims are tricked into: entering seed phrase on fake site, approving unlimited token spending, signing malicious EIP-712 permits

2. **Malicious token approvals**
   - dApp asks for `approve(attacker_contract, MaxUint256)`
   - User clicks "Approve" without reading carefully
   - Attacker drains approved tokens at any future time
   - Defense: use exact approval amounts, revoke at revoke.cash, use Permit2 (per-tx approvals)

3. **Clipboard hijacking malware**
   - Malware monitors clipboard; when it detects an Ethereum address (0x...), replaces it with attacker address
   - User copies Alice's address, pastes, doesn't notice the change, sends funds to attacker
   - Defense: always verify the FULL address after pasting; send small test amount first

4. **Keyloggers / seed phrase screenshot theft**
   - Malware captures keystrokes or takes screenshots
   - Cloud backup scanning (iCloud/Google Photos OCR can index text in images)
   - Defense: write seed on paper, never photograph or type into any online system

5. **SIM-swap attacks**
   - Attacker bribes/social-engineers mobile carrier to port victim's phone number
   - Used to bypass 2FA on custodial exchanges (SMS-based 2FA)
   - Losses: $1.3M (THORChain founder, Sep 2025 via SIM-swap + iCloud compromise)
   - Defense: use hardware security keys (FIDO2/WebAuthn) not SMS 2FA

6. **Supply chain attacks**
   - Tampered hardware wallets with pre-loaded seed phrases
   - Malicious npm packages in developer tools that exfiltrate private keys
   - Defense: buy hardware directly from manufacturer; audit npm dependencies

7. **Quantum computing threat (long-term)**
   - Shor's algorithm could break ECDSA if a large quantum computer (~4,000 logical qubits) were built
   - Current state: largest quantum computers have ~1,000+ noisy physical qubits (2025), far from breaking secp256k1
   - Ethereum has a long-term post-quantum migration plan (Verkle trees + new signature schemes)
   - Timeline: generally considered >10 years away from being a practical threat

**Security best practices checklist:**
```
Seed phrase:
  □ Written on paper (pen, not pencil) or stamped on steel (Cryptosteel, Bilodeau)
  □ Never photographed, typed, or stored digitally
  □ Stored in at least 2 physically separate secure locations
  □ Consider a BIP-39 passphrase for an additional factor (store separately from mnemonic)
  □ Test: restore from seed on a fresh wallet before depositing significant funds

Transactions:
  □ Always verify recipient address on hardware wallet screen, not computer screen
  □ Send a small test transaction before large transfers
  □ Never copy-paste addresses from chat messages — use address book / ENS
  □ Read MetaMask popups in full; reject anything you don't understand

Approvals:
  □ Revoke unused token approvals regularly (revoke.cash, Etherscan token approvals)
  □ Avoid unlimited (MaxUint256) approvals from unknown dApps
  □ Use hardware wallet for large holdings — even if UX is slower

dApp interactions:
  □ Always verify URL (bookmark trusted dApps)
  □ Never interact with dApps that message you first ("you won an airdrop!")
  □ Use a dedicated "hot" address for small daily amounts; keep bulk in cold storage

Custodial accounts:
  □ Use FIDO2 hardware key (YubiKey) for 2FA, not SMS
  □ Enable withdrawal address whitelisting where available
  □ Keep custodial holdings proportionate to the counterparty risk you're willing to accept
```

### Key Numbers & Facts (2025–2026)

- **Social engineering**: drove **65% of crypto theft** in 2025
- **Deepfake phishing attacks**: +**1,633%** increase in Q1 2025
- **$340M+** lost to social engineering in H1 2025
- **$1.3M**: THORChain founder loss via SIM-swap + iCloud compromise (September 2025)
- Crypto losses in 2024: **~$2.3 billion** in hacks and scams (Chainalysis)
- Phishing in 2025: [Trust Wallet phishing guide 2025](https://trustwallet.com/blog/security/how-to-spot-and-avoid-crypto-wallet-scams-in-2025)
- Most dangerous approval scam: EIP-712 permit signed for an unlimited Permit2 allowance

Sources:
- [13 common crypto security mistakes (Syndika, Nov 2025)](https://medium.com/@Syndika_co/13-common-crypto-security-mistakes-and-how-to-avoid-them-cd29f505424c)
- [Common attacks on crypto wallets 2026 (Coin98)](https://coin98.com/blog/common-attacks-targeting-crypto-wallet-users-in-2026-and-how-they-work/)
- [How to avoid crypto wallet scams (Trust Wallet 2025)](https://trustwallet.com/blog/security/how-to-spot-and-avoid-crypto-wallet-scams-in-2025)
- [Seed phrase scam (PhishFort)](https://phishfort.com/hardware-wallets-the-pre-filled-seed-phrase-scam/)
- [Crypto safety 2025 (Trust Wallet)](https://trustwallet.com/blog/security/crypto-safety-2025-7-easy-ways-to-avoid-hacks-and-scams)
- [Deceptive crypto wallets 2025 (Point Wild)](https://www.pointwild.com/threat-intelligence/the-evolving-threat-of-deceptive-crypto-wallets)
- [CyberDB: 5 common crypto wallet mistakes](https://www.cyberdb.co/5-common-crypto-wallet-mistakes-and-how-to-stay-safe-2/)

### Worked Example

**Scenario: Sandwich phishing attack on an NFT minter**

1. Attacker registers `opensea-nft-mint.io` (looks identical to OpenSea).
2. Posts it in a Discord server with "exclusive whitelist mint — limited time!"
3. Victim connects MetaMask wallet (this is fine — revealing address only).
4. Site prompts: "Approve WETH spending to claim your NFT" → actually `approve(attacker, MaxUint256)`.
5. Victim clicks "Approve" in MetaMask popup without reading the contract address.
6. 24 hours later, attacker calls `transferFrom(victim, attacker, victim_weth_balance)` — drains all WETH.
7. Victim didn't lose their private key; they authorized the attacker to spend their tokens.

**Prevention at each step:**
- Step 2: Always navigate to dApps yourself via bookmarks, not Discord links.
- Step 4: Read MetaMask approval popup carefully — check: what token? what spender? what amount?
- Step 6: Check revoke.cash regularly; revoke any approvals for unknown contracts.

### Pitfalls / Risks / Nuances

- **"I'll remember my seed phrase"**: memory is unreliable, especially under stress, aging, or after a long period. Always write it down physically.
- **Splitting seed phrase across locations** (e.g., words 1-6 in one place, 7-12 in another): this doesn't double security — it halves it. An attacker with half the words can brute-force the other half. Use Shamir's Secret Sharing or a passphrase instead.
- **Trusting MetaMask "token security" warnings**: MetaMask and other wallets have started showing security warnings for known malicious contracts. These are useful but not comprehensive — unknown malicious contracts won't trigger warnings.

### Misconceptions

| Myth | Reality |
|---|---|
| "I've never been hacked so my setup is fine." | Survivorship bias. Crypto theft often occurs long after the initial compromise (attacker waits for balance to grow). Security should be proactive. |
| "My funds are safe on a hardware wallet even if I approve a malicious contract." | Hardware wallets protect the private key from remote extraction. But if you sign a malicious token approval (which the hardware wallet dutifully approves), the attacker can still drain your approved tokens. The hardware wallet can only protect against unauthorized signing, not uninformed signing. |
| "Quantum computers will break crypto next year." | Current quantum computers are far from the scale needed to break secp256k1 (~4,000 error-corrected logical qubits; current machines: hundreds of noisy physical qubits). This is a decade-plus concern at minimum. |

### Visualization Ideas

- **Attack vector probability tree**: interactive decision tree showing "how did this wallet get drained?" — branches: seed phrase leaked? malicious approval? phishing? clipboard hijacking? Annotated with real-world examples.
- **Security checklist interactive**: checkboxes users can mark; a "security score" meter; hover for explanation of each practice.

### Quiz

**Q1:** Name three ways an attacker can drain funds WITHOUT ever obtaining the private key.
**A:** (1) Trick the user into approving a malicious token allowance. (2) Convince the user to sign an EIP-712 permit for unlimited token spending. (3) Social engineering via a phishing site where user voluntarily enters their seed phrase.

**Q2:** Why is SMS 2FA a poor choice for protecting a crypto exchange account?
**A:** SIM-swap attacks allow attackers to port the victim's phone number to a new SIM, receiving all SMS messages including 2FA codes. Use FIDO2 hardware keys (YubiKey) instead.

**Q3:** Is splitting a 12-word seed phrase into two 6-word halves, stored in different locations, more secure than keeping all 12 words together?
**A:** No. An attacker who finds either half can brute-force the remaining 6 words (only 2^66 combinations for each subset, feasible with GPU clusters). Use Shamir's Secret Sharing (e.g., SLIP-0039) for proper multi-location backup.

### Sources

- https://medium.com/@Syndika_co/13-common-crypto-security-mistakes-and-how-to-avoid-them-cd29f505424c
- https://coin98.com/blog/common-attacks-targeting-crypto-wallet-users-in-2026-and-how-they-work/
- https://trustwallet.com/blog/security/how-to-spot-and-avoid-crypto-wallet-scams-in-2025
- https://phishfort.com/hardware-wallets-the-pre-filled-seed-phrase-scam/
- https://trustwallet.com/blog/security/crypto-safety-2025-7-easy-ways-to-avoid-hacks-and-scams
- https://www.pointwild.com/threat-intelligence/the-evolving-threat-of-deceptive-crypto-wallets
- https://www.cyberdb.co/5-common-crypto-wallet-mistakes-and-how-to-stay-safe-2/

---

## Appendix: Source Index

All URLs cited in this document, in order of first appearance:

### Part A Sources
1. https://ethereum.org/developers/docs/evm/
2. https://ethereum.org/developers/docs/accounts/
3. https://medium.com/@progressgogochinda/ethereum-as-the-world-computer-how-the-evm-gas-accounts-and-transactions-work-7ab6d44eb8ba
4. https://vinsmokejazz.hashnode.dev/ethereums-world-state-explained-the-brain-of-the-blockchain
5. https://www.coingecko.com/learn/evm
6. https://consensys.io/ethereum-pectra-upgrade
7. https://eco.com/support/en/articles/12005956-what-is-an-eoa-externally-owned-accounts
8. https://www.openfort.io/blog/eip-7702
9. https://www.alchemy.com/blog/ethereum-pectra-upgrade-dev-guide-to-11-eips
10. https://superex.medium.com/pectra-feature-now-live-ethereum-eth-eip-7702-wallet-begins-rollout-511da5e6db5b
11. https://ethereum.org/developers/docs/transactions/
12. https://eips.ethereum.org/EIPS/eip-1559
13. https://coinledger.io/research/ethereum-transaction-fees-and-gas-prices-trends-and-insights
14. https://ethereum.org/developers/docs/gas/
15. https://www.cyfrin.io/glossary/eip-1559
16. https://medium.com/@andrey_obruchkov/eip-1559-dynamic-fee-transactions-type-0x02-explained-849e2036f130
17. https://ethereum.org/developers/docs/smart-contracts/
18. https://eips.ethereum.org/EIPS/eip-170
19. https://www.evm.codes/about
20. https://ethereum.org/developers/docs/evm/opcodes/
21. https://github.com/crytic/evm-opcodes
22. https://eips.ethereum.org/EIPS/eip-2929
23. https://eips.ethereum.org/EIPS/eip-2045
24. https://ethereum.gitbooks.io/frontier-guide/opcodes,_costs,_and_gas.html
25. https://eips.ethereum.org/EIPS/eip-3529
26. https://etherscan.io/gastracker
27. https://www.kucoin.com/learn/web3/understanding-ethereum-gas-fees
28. https://ethereum.org/roadmap/pbs/
29. https://www.blocknative.com/blog/ethereum-block-building
30. https://www.webopedia.com/crypto/learn/proposer-builder-separation-ethereum/
31. https://www.gate.com/learn/articles/ethereum-proposer-builder-separation/921
32. https://www.blocknative.com/blog/proposer-builder-separation-ethereum

### Part B Sources
33. https://www.flavius.io/media/a-word-on-secp256k1-and-ecdsa
34. https://eco.com/support/en/articles/14796244-how-eoas-work-private-keys-and-signatures
35. https://www.kayssel.com/post/web3-19/
36. https://asecuritysite.com/encryption/ethadd
37. https://www.freecodecamp.org/news/how-to-create-an-ethereum-wallet-address-from-a-private-key-ae72b0eee27b
38. https://kobl.one/blog/create-full-ethereum-keypair-and-address/
39. https://www.geeksforgeeks.org/ethical-hacking/how-to-create-an-ethereum-wallet-address-from-a-private-key/
40. https://veridelisi.substack.com/p/creating-private-key-public-key-and
41. https://medium.com/@vkobel/generating-a-usable-ethereum-wallet-and-its-corresponding-keys-858c72637038
42. https://devtoys.pro/blog/bip39-mnemonic-guide
43. https://yemmyharry.medium.com/bip-32-39-and-44-hierarchical-deterministic-wallets-and-mnemonic-phrases-e6938ed1a4de
44. https://learnmeabitcoin.com/technical/keys/hd-wallets/derivation-paths/
45. https://www.cube.exchange/what-is/key-derivation-bip323944
46. https://docs.ethers.org/v5/api/utils/hdnode/
47. https://arcsign.io/en/blog/key-derivation-bip39-44
48. https://blofin.com/academy/education/hd-wallets-key-derivation
49. https://dev.to/_56d7718cea8fe00ec1610/understanding-hd-wallets-and-master-key-derivation-bip-39bip-32-3p2a
50. https://eips.ethereum.org/EIPS/eip-712
51. https://www.cyfrin.io/blog/understanding-ethereum-signature-standards-eip-191-eip-712
52. https://medium.com/@ashwin.yar/eip-712-structured-data-hashing-and-signing-explained-c8ad00874486
53. https://docs.metamask.io/metamask-connect/evm/guides/sign-data/
54. https://medium.com/@andrey_obruchkov/eip-712-explained-secure-off-chain-signatures-for-real-world-ethereum-apps-d2823c45227d
55. https://github.com/fullstack-development/blockchain-wiki-en/blob/main/EIPs/eip-712/README.md
56. https://eco.com/support/en/articles/14856079-what-is-account-abstraction-erc-4337-in-plain-english
57. https://trustwallet.com/blog/guides/what-is-wallet-connect-and-how-do-you-use-it-with-trust-wallet
58. https://web3.bitget.com/en/crypto-news/walletconnect-guide-bridging-mobile-wallets-and-dapps
59. https://coinbureau.com/technology/what-is-walletconnect
60. https://cryptocloud.plus/en/blog/how-to-use-walletconnect
61. https://eips.ethereum.org/EIPS/eip-4337
62. https://eco.com/support/en/articles/15254036-what-is-erc-4337-account-abstraction-explained-2026
63. https://eco.com/support/en/articles/15254046-account-abstraction-stack-2026-bundlers-paymasters-factories
64. https://www.alchemy.com/overviews/what-is-account-abstraction
65. https://ethereum.org/roadmap/account-abstraction/
66. https://samuelokediji.medium.com/eip-4337-two-years-later-dc638a86b49d
67. https://www.cobo.com/post/what-is-erc-4337
68. https://docs.openzeppelin.com/contracts/5.x/account-abstraction
69. https://www.turnkey.com/blog/account-abstraction-erc-4337-eip-7702
70. https://medium.com/@Syndika_co/13-common-crypto-security-mistakes-and-how-to-avoid-them-cd29f505424c
71. https://coin98.com/blog/common-attacks-targeting-crypto-wallet-users-in-2026-and-how-they-work/
72. https://trustwallet.com/blog/security/how-to-spot-and-avoid-crypto-wallet-scams-in-2025
73. https://phishfort.com/hardware-wallets-the-pre-filled-seed-phrase-scam/
74. https://trustwallet.com/blog/security/crypto-safety-2025-7-easy-ways-to-avoid-hacks-and-scams
75. https://www.pointwild.com/threat-intelligence/the-evolving-threat-of-deceptive-crypto-wallets
76. https://www.cyberdb.co/5-common-crypto-wallet-mistakes-and-how-to-stay-safe-2/
77. https://cointelegraph.com/news/ledger-trezor-2025-hardware-wallets-key-updates
78. https://www.kucoin.com/news/flash/hardware-wallet-comparison-2026-ledger-vs-trezor-new-models-new-risks
79. https://bitbo.io/news/ledger-trezor-2025-wallets/
80. https://coinlaw.io/ledger-trezor-2025-wallets/

---

*Total unique sources: 80 URLs across Part A and Part B.*
*Research compiled June 2026 for defi-tutorial module 02.*
