# 03 — Tokens & Stablecoins

> Research file for the DeFi interactive tutorial. Audience: software engineers who want ELI12 analogies **and** real technical depth. Sources verified June 2026.

---

## Part A: Tokens

---

## A1. Token vs Coin — The Distinction

**One-liner:** A *coin* is the native currency of its own blockchain; a *token* is a smart contract deployed on top of someone else's blockchain.

### ELI12 Analogy

Think of a blockchain as a country. ETH is the official currency of the country called Ethereum — it pays taxes (gas), buys things, everything. A *token* is more like a gift card issued by a shop inside that country. The gift card has value and you can trade it, but it isn't the country's money — it's just a promise written in the shop's own bookkeeping ledger (the smart contract).

Another way: coins are like dollar bills minted by the government. Tokens are like casino chips. The casino (the smart contract) issues them, tracks balances, and sets the rules — but you still need real dollars (ETH for gas) to operate inside the casino.

### How It Works (Technical)

- **Coins** (ETH, BTC, SOL) live natively in the blockchain protocol's state. ETH balances are tracked in Ethereum's global state trie, not in any contract.
- **Tokens** are smart contracts. A mapping (`address => uint256`) inside the contract tracks who owns how many. The contract's functions enforce transfer rules.
- Because tokens are just code, anyone can deploy one in minutes — which is why there are hundreds of thousands of tokens and only a handful of coins.

### Key Numbers & Facts (2025–2026)

- Ethereum alone hosts **>500,000 ERC-20 token contracts** deployed since 2017. ([Blockchain Council](https://www.blockchain-council.org/blockchain/token-standards-deep-dive-erc-20-vs-erc-721-vs-erc-1155/))
- The SEC's 2025 guidance reaffirmed that many tokens launched through ICOs can qualify as securities under the Howey test. ([Kraken](https://www.kraken.com/learn/crypto-coins-tokens-difference))
- ETH (coin): ~$2,500–$3,800 range in 2025; USDT, USDC (tokens): both pegged to $1.

### Pitfalls / Risks / Nuances

- "Coin" and "token" are used interchangeably in casual speech — precision matters when discussing regulation (securities vs. commodities) or gas mechanics.
- A token on Ethereum still needs ETH to pay gas — you can hold millions of a token but be unable to move it if you have zero ETH.

### Misconceptions

| Myth | Reality |
|---|---|
| "ERC-20 tokens are their own blockchains." | They run entirely inside Ethereum; they have no independent consensus. |
| "More tokens = more decentralized." | Token count says nothing about decentralization; a single dev can hold 99% of supply. |

### Visualization Ideas

- Side-by-side diagram: "Ethereum as a country" with ETH as the coin and ERC-20 tokens as shop gift cards, each backed by a smart contract ledger.

---

## A2. ERC-20: The Fungible Token Standard

**One-liner:** ERC-20 is the interface contract that every Ethereum fungible token must implement so that wallets, DEXs, and other contracts can interact with them without knowing implementation details.

### ELI12 Analogy

Imagine every bank in the world used a totally different system — different forms, different languages, different machines. Chaos. The ERC-20 standard is like a universal banking API: every token contract must support the same 6 core "calls," so your wallet can check your balance and send tokens without knowing anything about which particular token it's dealing with. It's the USB-C of crypto tokens — one standard plug that fits everything.

### How It Works (Technical)

ERC-20 was proposed in November 2015 and finalized as [EIP-20](https://eips.ethereum.org/EIPS/eip-20). A compliant contract **must** implement:

#### Mandatory Function Signatures

```solidity
// --- Read-only (view) ---
function totalSupply() external view returns (uint256);
// Returns the total tokens in existence (all minted minus all burned)

function balanceOf(address _owner) external view returns (uint256 balance);
// Returns how many tokens _owner holds

function allowance(address _owner, address _spender) external view returns (uint256 remaining);
// Returns how many tokens _spender is still allowed to pull from _owner

// --- State-modifying ---
function transfer(address _to, uint256 _value) external returns (bool success);
// Moves _value tokens from msg.sender to _to

function approve(address _spender, uint256 _value) external returns (bool success);
// Grants _spender the right to call transferFrom up to _value total

function transferFrom(address _from, address _to, uint256 _value) external returns (bool success);
// Moves _value from _from to _to; caller must have sufficient allowance
```

#### Required Events

```solidity
event Transfer(address indexed _from, address indexed _to, uint256 _value);
// MUST emit on every transfer, including mints (from=address(0)) and burns (to=address(0))

event Approval(address indexed _owner, address indexed _spender, uint256 _value);
// MUST emit on every successful approve() call
```

#### Optional (but nearly universal)

```solidity
function name()     external view returns (string memory); // e.g. "USD Coin"
function symbol()   external view returns (string memory); // e.g. "USDC"
function decimals() external view returns (uint8);         // almost always 18
```

#### Minimal implementation sketch

```solidity
contract MyToken {
    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;
    uint256 private _totalSupply;

    function totalSupply() external view returns (uint256) { return _totalSupply; }
    function balanceOf(address owner) external view returns (uint256) { return _balances[owner]; }
    function allowance(address owner, address spender) external view returns (uint256) {
        return _allowances[owner][spender];
    }

    function transfer(address to, uint256 value) external returns (bool) {
        require(_balances[msg.sender] >= value, "insufficient balance");
        _balances[msg.sender] -= value;
        _balances[to] += value;
        emit Transfer(msg.sender, to, value);
        return true;
    }

    function approve(address spender, uint256 value) external returns (bool) {
        _allowances[msg.sender][spender] = value;
        emit Approval(msg.sender, spender, value);
        return true;
    }

    function transferFrom(address from, address to, uint256 value) external returns (bool) {
        require(_balances[from] >= value, "insufficient balance");
        require(_allowances[from][msg.sender] >= value, "allowance exceeded");
        _balances[from] -= value;
        _balances[to] += value;
        _allowances[from][msg.sender] -= value;
        emit Transfer(from, to, value);
        return true;
    }
}
```

### Key Numbers & Facts (2025–2026)

- ERC-20 was the standard behind the 2017–2018 ICO boom and remains the dominant token interface. ([EIP-20](https://eips.ethereum.org/EIPS/eip-20))
- At least **$83.6 million** in ERC-20 tokens have been permanently lost by being sent to token contract addresses (not EOAs) — the contract had no way to forward them. ([ethereum.org](https://ethereum.org/developers/docs/standards/tokens/erc-20/))
- Major tokens built on ERC-20: USDC, USDT (on Ethereum), LINK, UNI, SHIB, WETH, DAI.

### Worked Example: An approve → swap flow on a DEX

**Scenario:** Alice wants to swap 100 USDC for ETH on Uniswap v3.

```
Step 1 — Alice calls USDC.approve(uniswapRouter, 100_000000)
         (100 USDC = 100,000,000 in 6-decimal integer form)
         USDC contract sets: allowances[Alice][uniswapRouter] = 100_000000
         Emits: Approval(Alice, uniswapRouter, 100_000000)

Step 2 — Alice calls uniswapRouter.exactInputSingle({tokenIn: USDC, amountIn: 100e6, ...})

Step 3 — Inside the router, Uniswap calls:
         USDC.transferFrom(Alice, pool, 100_000000)
         USDC contract checks: allowances[Alice][router] >= 100_000000  ✓
         Moves 100 USDC from Alice → pool
         Decrements allowance to 0

Step 4 — Pool sends ETH (or WETH) back to Alice
```

Why two steps? Because Uniswap is a *smart contract*, not Alice. `transfer()` can only be called by the token holder. `transferFrom()` lets a pre-authorized third party (Uniswap) pull tokens on Alice's behalf.

### Pitfalls / Risks / Nuances

- **Race condition in approve:** If Alice changes an approval from 100 to 50, a malicious spender who sees the pending tx can front-run: spend the old 100, then spend the new 50 (= 150 total). Mitigation: approve to 0 first, then to the new value. OpenZeppelin's `increaseAllowance`/`decreaseAllowance` helpers exist for this.
- **Tokens sent to contracts:** Calling `transfer()` to a smart contract address that doesn't handle ERC-20 reception permanently locks the tokens. `$83M+` lost this way historically.
- **Fee-on-transfer tokens:** Some tokens (e.g., older USDT on some chains, SAFEMOON-style tokens) take a fee on every transfer, so `value` received < `value` sent. DEXes must handle this explicitly.
- **Rebasing tokens:** Some tokens (like stETH pre-wrapping) change balances without Transfer events, breaking many DeFi protocols.

### Misconceptions

| Myth | Reality |
|---|---|
| "`transfer()` and `transferFrom()` are the same." | `transfer()` is called by the token holder directly; `transferFrom()` requires prior `approve()` and is called by a third party. |
| "Approving a DEX is a one-time forever thing." | Unlimited approvals remain active indefinitely — even after you stop using the protocol. |
| "ERC-20 is just a suggestion." | It is a required interface. Contracts that don't implement it correctly won't be recognized by wallets, aggregators, or DEX routers. |

### Visualization Ideas

- Sequence diagram: Alice → USDC contract (approve) → Uniswap router (swap) → USDC contract (transferFrom) → Alice receives ETH.
- State table before/after each step showing `_balances` and `_allowances` mappings.

### Quiz

**Q1: What does `allowance(Alice, Uniswap)` return before Alice calls `approve()`?**
A: 0. No approval exists by default. Uniswap would revert if it tried to call `transferFrom` on Alice's behalf.

**Q2: Alice calls `approve(Uniswap, 1000e18)`. Uniswap executes one swap using 400e18. What does `allowance(Alice, Uniswap)` return after?**
A: 600e18. `transferFrom` decrements the allowance by the amount used.

**Q3: Can a token contract have more tokens in circulation than `totalSupply()` reports?**
A: No — by definition `totalSupply()` must equal the sum of all `balanceOf()` values. If a contract has a bug where they diverge, it is critically broken.

### Sources

- [EIP-20 Official Specification](https://eips.ethereum.org/EIPS/eip-20)
- [ethereum.org ERC-20 Developer Docs](https://ethereum.org/developers/docs/standards/tokens/erc-20/)
- [Cyfrin ERC-20 Glossary](https://www.cyfrin.io/glossary/erc-20)
- [Alchemy: Complete Guide to ERC-20 Tokens](https://www.alchemy.com/overviews/erc20-solidity)

---

## A3. The Approve → TransferFrom Allowance Pattern (and Its Dangers)

**One-liner:** `approve` + `transferFrom` is the two-step handshake that lets smart contracts pull your tokens without holding your private key — and unlimited approvals are a loaded gun left on the table forever.

### ELI12 Analogy

Imagine you're at a restaurant and you hand the waiter your credit card. You're saying: "I approve you to charge up to $50." The waiter (the DEX) then runs the card (calls `transferFrom`) for exactly your meal cost. That's fine. Now imagine you handed them your card and said "charge whatever you want, whenever, forever." That's an **unlimited approval** — and if the restaurant's system ever gets hacked, or if it's a fake restaurant, your entire bank account is at risk.

Approval drainers work by tricking you into signing an `approve()` call for a malicious contract — the contract then calls `transferFrom()` to sweep every token in your wallet up to the approved amount.

### How It Works (Technical)

```
Normal bounded approval:
  token.approve(dex, 100e18)        // approve exactly 100 tokens
  → allowances[you][dex] = 100e18
  → dex can pull ≤ 100 tokens

Unlimited/infinite approval (common UX shortcut):
  token.approve(dex, type(uint256).max)   // 2^256 - 1
  → allowances[you][dex] = 115792...e18 (effectively infinite)
  → dex can pull everything, forever, until you revoke

Revoking:
  token.approve(dex, 0)             // sets allowance back to zero
```

**Where to revoke:** [Revoke.cash](https://revoke.cash) and [Etherscan Token Approval Checker](https://etherscan.io/tokenapprovalchecker) list every active approval for your wallet across all tokens and let you revoke with one click.

### Key Numbers & Facts (2025–2026)

- Over **$200 million** lost to approval-based attacks in 2024–2025. ([DCent Wallet Blog](https://store.dcentwallet.com/blogs/post/how-to-revoke-token-approvals-and-protect-your-crypto-wallet-from-approval-based-attacks))
- In January 2025, a fake Arbitrum governance proposal on Twitter led to **$8 million stolen** via malicious approvals before the scam was exposed.
- A single victim lost **1,576 ETH (~$3.5M)** after signing a phishing approval and failing to revoke it in time. ([Revoke.cash Exploits](https://revoke.cash/exploits))
- Every major wallet (MetaMask, Rabby, Ledger) now warns when a dApp requests unlimited approvals.

### Worked Example: An Approval Drainer Attack

```
1. Attacker creates fake "DeFi Protocol X" website mimicking a real protocol
2. Victim connects wallet and clicks "Approve to start earning"
3. Victim signs: USDC.approve(attackerContract, type(uint256).max)
4. Attacker's contract immediately calls: USDC.transferFrom(victim, attacker, victim_balance)
5. Victim's USDC is gone. ETH is untouched (ETH is not an ERC-20 so can't be drained this way)
```

ETH itself cannot be stolen via approval drainers — only ERC-20 tokens.

### Pitfalls / Risks / Nuances

- Approvals persist across protocol upgrades. If Uniswap v2 had a bug, your v2 approval from 2021 could still be exploitable.
- Some protocols (e.g., Permit2 by Uniswap) use EIP-2612 permit signatures instead of `approve()` transactions, allowing one-time off-chain signatures that expire — a significant UX and security improvement.
- Hardware wallets (Ledger, Trezor) show the spender address and amount on the device screen — always verify before signing.

### Visualization Ideas

- Animated flow: wallet → approve tx → drainer contract calls transferFrom → tokens gone.
- "Allowance health check" UI mockup showing all open approvals and risk scores.

### Sources

- [Revoke.cash Exploits Database](https://revoke.cash/exploits)
- [Speedrun Ethereum: ERC-20 Approve Pattern](https://speedrunethereum.com/guides/erc20-approve-pattern)
- [Ledger Academy: Token Approvals](https://www.ledger.com/academy/ethereum-token-approvals-explained)
- [DEV Community: ERC-20 Approval Attacks](https://dev.to/l_x_1/erc-20-approval-attacks-why-ai-agents-are-the-perfect-target-3pm5)

---

## A4. Decimals — Why 18 and the Wei Analogy

**One-liner:** ERC-20 balances are stored as plain integers; `decimals()` tells applications how many zeros to shift the decimal point.

### ELI12 Analogy

Imagine you could only use whole numbers (no decimals) on a calculator, but you need to represent "$1.50." Simple fix: multiply everything by 100 and call 150 your internal representation of $1.50. When you display it to the user, you shift the decimal point two places left.

Ethereum tokens do the same but with 18 zeros. "1 TOKEN" is stored internally as `1_000_000_000_000_000_000` (10^18). This lets you represent incredibly tiny fractions — useful for high-precision math in DeFi smart contracts where rounding errors compound.

### How It Works (Technical)

```solidity
// This is what the contract stores:
mapping(address => uint256) _balances;
// _balances[alice] = 1_500_000_000_000_000_000  means Alice holds 1.5 tokens

// The decimals function tells front-ends how to display it:
function decimals() external view returns (uint8) { return 18; }

// Human readable = raw_balance / 10^decimals
// 1_500_000_000_000_000_000 / 10^18 = 1.5
```

**Ethereum's own unit hierarchy (for ETH):**

| Unit | Value in Wei |
|---|---|
| wei | 1 |
| gwei (10^9 wei) | 1,000,000,000 |
| ether | 1,000,000,000,000,000,000 (10^18) |

ERC-20 tokens with `decimals = 18` mirror this structure exactly — 1 token = 10^18 of the smallest unit (sometimes called the token's "wei").

**USDC / USDT exception:** Both use `decimals = 6`. So 1 USDC = 1,000,000 in raw integer form. This has caused real bugs — a contract written assuming 18 decimals that receives USDT (6 decimals) miscalculates prices by a factor of **10^12**.

### Key Numbers & Facts (2025–2026)

- The 18-decimal standard was chosen to mirror ETH/wei, reducing the need for conversion tables in smart contracts that mix ETH and tokens. ([Ethereum EIPs GitHub](https://github.com/ethereum/EIPs/issues/724))
- USDC uses 6 decimals; USDT uses 6 decimals; DAI uses 18 decimals.
- The decimals mismatch bug has caused multiple DeFi exploits — always check `token.decimals()` before assuming 18.

### Pitfalls

- Never hardcode `1e18` as "one token." Always fetch `decimals()` and compute `10 ** decimals` dynamically.
- Solidity has no floating-point. All arithmetic is integer. Division truncates. A swap of 1.5 tokens expressed as `1_500_000_000_000_000_000 / 2` returns `750_000_000_000_000_000` exactly — no rounding loss at 18 decimals.

### Sources

- [Alchemy: Complete Guide to ERC-20 Tokens and Solidity](https://www.alchemy.com/overviews/erc20-solidity)
- [Chainbase: Understanding Wei and Gwei](https://chainbase.substack.com/p/understanding-wei-and-gwei-ethereums)

---

## A5. Wrapped Tokens — WETH

**One-liner:** WETH is ETH put into a smart contract "wrapper" that gives it an ERC-20 interface, because ETH predates and therefore does not conform to ERC-20.

### ELI12 Analogy

ETH is like cash — it works everywhere in the Ethereum world but it doesn't fit in the ERC-20 "USB port." WETH is ETH inside a special USB adapter. The adapter contract holds your ETH, gives you an equivalent amount of WETH tokens, and promises to give you back the exact ETH whenever you unwrap. The value is always 1:1. You're not lending it, not staking it — you're just giving it a compatible shape.

### How It Works (Technical)

The WETH9 contract (deployed on Ethereum mainnet at `0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2`) has two special functions beyond standard ERC-20:

```solidity
// Deposit: send ETH, receive equal WETH
function deposit() external payable {
    _balances[msg.sender] += msg.value;
    emit Transfer(address(0), msg.sender, msg.value);
}

// Withdraw: burn WETH, receive equal ETH
function withdraw(uint256 amount) external {
    require(_balances[msg.sender] >= amount);
    _balances[msg.sender] -= amount;
    payable(msg.sender).transfer(amount);
    emit Transfer(msg.sender, address(0), amount);
}
```

**Why ETH isn't ERC-20:** Ethereum was created in 2015; ERC-20 was formalized in 2017. ETH balance changes happen at the protocol level (state trie), not via a smart contract, so it lacks `approve()`, `transferFrom()`, etc. Every DEX and lending protocol that uses ERC-20 would need a special ETH branch without WETH — WETH eliminates that complexity.

### Key Numbers & Facts (2025–2026)

- WETH is consistently one of the **top 5 tokens by DeFi liquidity** across Uniswap, Aave, and Curve. ([ethereum.org wrapped ETH](https://ethereum.org/wrapped-eth/))
- WETH always trades at $1.00 relative to ETH — the peg is enforced by the deposit/withdraw mechanism, not by market forces.
- Some newer L2s (e.g., some Optimism deployments) use "native WETH" where the chain treats WETH as its gas token, reducing wrapping friction.

### Misconceptions

| Myth | Reality |
|---|---|
| "WETH is a different asset from ETH." | It's the same value, just with an ERC-20 interface. 1 WETH = 1 ETH, redeemable any time. |
| "Wrapping ETH costs a lot." | The deposit() call costs ~25,000–30,000 gas, typically under $0.50 during normal conditions. |

### Sources

- [ethereum.org: What is Wrapped Ether (WETH)?](https://ethereum.org/wrapped-eth/)
- [Matcha Blog: WETH and ETH Explained](https://blog.matcha.xyz/article/weth-and-eth-wrapped-ether)
- [weth.io](https://weth.io/)

---

## A6. Minting & Burning

**One-liner:** Minting creates new tokens (increases `totalSupply`); burning destroys tokens (decreases `totalSupply`).

### ELI12 Analogy

Minting is like a government printing new money. Burning is like shredding bills. In DeFi, the "government" is the smart contract's rules — some tokens mint on specific triggers (depositing collateral, staking, liquidity provision) and burn on others (repaying loans, redeeming). Unlike real governments, the rules are public code and can't be secretly changed (if ownership is renounced or the contract is immutable).

### How It Works (Technical)

```solidity
// Mint: increase supply and credit a recipient
function _mint(address to, uint256 amount) internal {
    _totalSupply += amount;
    _balances[to] += amount;
    emit Transfer(address(0), to, amount);   // "from" = zero address signals mint
}

// Burn: remove tokens from circulation
function _burn(address from, uint256 amount) internal {
    require(_balances[from] >= amount);
    _balances[from] -= amount;
    _totalSupply -= amount;
    emit Transfer(from, address(0), amount); // "to" = zero address signals burn
}
```

The zero address (`address(0)` = `0x000...000`) is the conventional signal: Transfer *from* zero = mint; Transfer *to* zero = burn. Explorers like Etherscan recognize this.

### Token Supply Mechanics

| Term | Meaning |
|---|---|
| **Total supply** | All tokens currently in existence |
| **Circulating supply** | Total minus locked/burned/vested |
| **Max supply** | Hard cap coded into contract (e.g., BTC: 21M; some tokens: unlimited) |
| **Deflationary** | Protocol burns tokens over time (e.g., EIP-1559 burns ETH base fee) |
| **Inflationary** | Protocol mints new tokens continuously (e.g., staking rewards) |

### Key Numbers

- EIP-1559 (Aug 2021) made ETH deflationary during high-activity periods: over **4.4 million ETH** has been burned as of mid-2026.
- DAI is minted when a user opens a vault and burned when they repay — supply floats with demand.

---

## A7. ERC-721 — Non-Fungible Tokens (NFTs)

**One-liner:** ERC-721 is the standard where each token has a unique ID and one owner, making it suitable for representing unique items like art, game items, or deeds.

### ELI12 Analogy

ERC-20 tokens are like dollar bills: every bill is identical, interchangeable, and you don't care which specific $20 bill you get. ERC-721 tokens are like baseball cards: each card has its own serial number, condition, and value. Card #1234 (Michael Jordan rookie) is not the same as card #1235 (a common player). You care *which specific one* you own, and so does the contract.

### How It Works (Technical)

Defined in [EIP-721](https://eips.ethereum.org/EIPS/eip-721). Key difference from ERC-20: ownership is tracked by `tokenId`, not just by address.

```solidity
// Core mappings inside an ERC-721 contract:
mapping(uint256 => address) private _owners;     // tokenId → owner
mapping(address => uint256) private _balances;   // owner → count of NFTs owned
mapping(uint256 => address) private _tokenApprovals; // tokenId → approved address

// Key function signatures:
function ownerOf(uint256 tokenId) external view returns (address owner);
// Returns the address that owns this specific tokenId

function balanceOf(address owner) external view returns (uint256 balance);
// Returns how MANY NFTs this address owns (not which ones)

function transferFrom(address from, address to, uint256 tokenId) external;
// Transfer ownership of a specific tokenId

function safeTransferFrom(address from, address to, uint256 tokenId) external;
// Same but checks if recipient contract implements IERC721Receiver

function approve(address to, uint256 tokenId) external;
// Approve one address to transfer one specific tokenId

function setApprovalForAll(address operator, bool approved) external;
// Approve an operator to manage ALL your NFTs in this contract

function tokenURI(uint256 tokenId) external view returns (string memory);
// Returns URI pointing to JSON metadata for this tokenId
```

#### Events

```solidity
event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
event ApprovalForAll(address indexed owner, address indexed operator, bool approved);
```

#### tokenURI and Metadata

```
tokenURI(42) → "https://api.myproject.com/metadata/42"
                or "ipfs://QmXxx.../42"

The JSON at that URL typically contains:
{
  "name": "Dragon #42",
  "description": "A rare fire dragon",
  "image": "ipfs://QmYyy.../42.png",
  "attributes": [
    { "trait_type": "Color", "value": "Red" },
    { "trait_type": "Rarity", "value": "Legendary" }
  ]
}
```

**The centralization risk:** If `tokenURI` points to an HTTPS server (not IPFS/Arweave), the project can change or delete the metadata. The blockchain record just says "token 42 exists and Alice owns it" — the *content* is off-chain. This is why NFT provenance disputes exist.

### Key Numbers & Facts (2025–2026)

- ERC-721 was proposed by William Entriken et al. in January 2018. ([EIP-721](https://eips.ethereum.org/EIPS/eip-721))
- The NFT market peak was Q1 2022 (~$25B quarterly volume on OpenSea); volume dropped significantly through 2023–2024 but recovered partially in 2025 with gaming and RWA use cases.
- OpenSea's metadata standards (name, description, image, attributes) became the de facto JSON schema adopted by all major marketplaces. ([OpenSea Metadata Standards](https://docs.opensea.io/docs/metadata-standards))

### Pitfalls / Risks

- `setApprovalForAll(marketplaceContract, true)` is widely used but dangerous if the marketplace contract is compromised.
- Off-chain metadata: if the server goes down, your NFT's image and traits disappear (the token still exists, but it's pointing to nothing).
- `safeTransferFrom` to a contract that doesn't implement `IERC721Receiver` will revert, permanently protecting against accidental NFT loss — always prefer it.

### Misconceptions

| Myth | Reality |
|---|---|
| "The NFT stores the image on the blockchain." | Almost never. The blockchain stores a pointer (URI); the image lives elsewhere. |
| "Owning an NFT gives you copyright." | No. Unless explicitly stated in contract terms, you own the token, not the underlying IP. |

### Visualization Ideas

- Visual diff: ERC-20 (fungible grid of identical tokens) vs ERC-721 (grid where each cell has a unique ID and image).
- Metadata JSON tree showing how `tokenURI` links to IPFS JSON, which links to IPFS image.

### Quiz

**Q1: Alice owns token #7. She calls `approve(Bob, 7)`. Can Bob now transfer token #5?**
A: No. `approve()` in ERC-721 is per-tokenId. Bob is only approved for token #7.

**Q2: What is `balanceOf(alice)` in an ERC-721 contract?**
A: The count of NFTs Alice owns in that contract — NOT the value of those NFTs.

### Sources

- [EIP-721 Official Standard](https://eips.ethereum.org/EIPS/eip-721)
- [OpenSea Metadata Standards](https://docs.opensea.io/docs/metadata-standards)
- [Base Documentation: ERC-721 Token](https://docs.base.org/learn/token-development/erc-721-token/erc-721-sbs)
- [Changelly: What Is ERC-721?](https://changelly.com/blog/what-is-erc-721/)

---

## A8. ERC-1155 — The Multi-Token Standard

**One-liner:** ERC-1155 lets one contract manage many different token IDs — some fungible, some non-fungible — with native batch operations.

### ELI12 Analogy

ERC-20 is a single-item store. ERC-721 is a unique-collectibles store. ERC-1155 is a full inventory system — one contract can handle "1000 identical health potions (fungible)", "1 legendary sword (non-fungible)", and "50 silver shields (semi-fungible)" all at once. And you can transfer all three in one transaction instead of three. This is why ERC-1155 took over gaming and digital collectibles.

### How It Works (Technical)

```solidity
// Core storage: nested mapping from tokenId → owner → balance
mapping(uint256 => mapping(address => uint256)) private _balances;
// For fungible: _balances[tokenId][alice] = 1000 (Alice has 1000 of token type 5)
// For non-fungible: _balances[tokenId][alice] = 0 or 1 (by convention, max supply = 1)

// Batch transfer (the killer feature):
function safeBatchTransferFrom(
    address from,
    address to,
    uint256[] calldata ids,
    uint256[] calldata amounts,
    bytes calldata data
) external;
// Transfer multiple token types in ONE transaction
```

Key advantages over ERC-20 + ERC-721:
- One deployment for an entire game's item catalog (saves gas and complexity)
- Batch minting and batch transfers reduce gas by ~40-60% for multi-item operations
- Semi-fungible: an event ticket is fungible before the show (any seat in section A = any other), non-fungible after (your used stub is unique)

### Key Numbers & Facts (2025–2026)

- Proposed by Enjin team (Witek Radomski et al.) in 2018. ([ethereum.org ERC-1155](https://ethereum.org/developers/docs/standards/tokens/erc-1155/))
- Widely used by: OpenSea (its own multi-token contracts), Axie Infinity, Gods Unchained, Enjin-based games.
- Gas saving: one ERC-1155 batch transfer of 10 items costs ~30% of doing 10 separate ERC-721 transfers. ([Blockchain Council](https://www.blockchain-council.org/blockchain/token-standards-deep-dive-erc-20-vs-erc-721-vs-erc-1155/))

### Sources

- [ethereum.org: ERC-1155 Multi-Token Standard](https://ethereum.org/developers/docs/standards/tokens/erc-1155/)
- [LimeChain: ERC-721 vs ERC-1155](https://limechain.tech/blog/erc-721-vs-erc-1155-ethereum-token-standards)
- [Blockchain Council: Token Standards Deep Dive](https://www.blockchain-council.org/blockchain/token-standards-deep-dive-erc-20-vs-erc-721-vs-erc-1155/)

---

---

## Part B: Stablecoins

---

## B1. What Stablecoins Are and Why DeFi Needs Them

**One-liner:** Stablecoins are tokens pegged to a stable reference (usually $1 USD) that let DeFi users borrow, lend, and trade without their money evaporating due to crypto volatility.

### ELI12 Analogy

Imagine you want to save money in your piggy bank. If the piggy bank randomly doubles or halves in size every week, it's useless for savings. DeFi is great for earning yield, but if you borrow ETH to buy a house and ETH drops 60% overnight, you're wiped out. Stablecoins are the "steady jar" — always worth $1, so you can plan, save, and trade without the roller-coaster.

### Why DeFi Specifically Needs Them

1. **Price stability for collateral:** Lending protocols need collateral that holds value — USDC as collateral is predictable; ETH as collateral requires overcollateralization to buffer swings.
2. **Trading pairs:** DEXes need a pricing anchor. Every token paired with USDC has an implied USD price.
3. **Payment and settlement:** Paying a contractor in ETH is risky for both parties if the price swings 20% between invoice and payment.
4. **Yield denominated in dollars:** Stablecoin yields (4–8% APY in 2025) are comparable to TradFi and easy to understand.

### Current Market (2025–2026)

- Total stablecoin market cap: **>$321 billion** as of April 2026. ([Bitcoin Foundation](https://bitcoinfoundation.org/news/stablecoin-news/stablecoin-market-cap-tops-321b/))
- USDT: **~$188 billion** (~58% market share). ([MEXC News](https://www.mexc.co/news/421705))
- USDC: **~$78 billion** (~24% market share). ([Crystal Intelligence](https://crystalintelligence.com/thought-leadership/usdt-maintains-dominance-while-usdc-faces-headwinds/))
- DAI / USDS (Sky Protocol): **~$4.2B DAI + ~$7.9B USDS** (~3-4% combined).
- USDT + USDC together control **>80% of the stablecoin market**. ([Arkham Research](https://info.arkm.com/research/how-stablecoins-reached-a-300-billion-market-cap-in-2025))

---

## B2. Fiat-Collateralized Stablecoins — USDC and USDT

**One-liner:** For every token in circulation, the issuer holds $1 (or equivalent) in real-world bank accounts and Treasuries — but you're trusting a centralized company to keep that promise.

### ELI12 Analogy

Imagine a company says: "Give us $1, we'll give you a USDC token. Bring the token back, we'll give you $1." This works perfectly as long as two things are true: (a) they actually have the $1 in a bank vault, and (b) you can actually reach them to redeem it. USDC and USDT are centralized, just like a bank — reliable under normal conditions, but subject to human failure, freezes, and regulatory action.

### How It Works (Technical)

```
User deposits $1 USD via wire/bank → Issuer holds $1 in reserves
Issuer calls mint(user, 1_000_000)  [USDC uses 6 decimals: $1 = 1,000,000]
User now holds 1 USDC token on-chain

To redeem:
User sends 1 USDC to Circle → Circle calls burn(user, 1_000_000)
Circle wires $1 back to user's bank
```

**Reserves** are held in:
- Cash in bank accounts
- Short-term US Treasury bills
- Repo agreements
- Money market funds

Issuers publish **attestations** — third-party auditor confirmations that reserves >= circulating supply. These are not the same as a full audit.

**Freeze/blacklist mechanism:** Both USDC and USDT embed an `owner`-controlled blacklist in their contract. The issuer can call `blacklist(address)` to prevent any transfers to/from that address and can `destroyBlackFunds(address)` (USDT) or equivalent to seize tokens.

```solidity
// Simplified USDT-style blacklist
mapping(address => bool) private isBlacklisted;

function transfer(address to, uint256 value) public returns (bool) {
    require(!isBlacklisted[msg.sender], "Blacklisted");
    require(!isBlacklisted[to], "Blacklisted");
    // ... rest of transfer
}
```

### Key Numbers & Facts (2025–2026)

- **USDT (Tether):** ~$188B market cap. Issuer: Tether Limited (BVI). Launched 2014. Reserves primarily in US Treasuries and cash equivalents. Has never missed a redemption, but faced persistent transparency criticism. Quarterly reports are attestations, not full audits. ([Tether Statistics 2025 — CoinLaw](https://coinlaw.io/tether-statistics/))
- **USDC (Circle):** ~$78B market cap. Issuer: Circle Internet Financial (US). Launched 2018. Monthly attestations by Deloitte. More regulatory-friendly, NYDFS-supervised. ([CNBC](https://www.cnbc.com/2023/03/11/stablecoin-usdc-breaks-dollar-peg-after-firm-reveals-it-has-3point3-billion-in-svb-exposure.html))
- **Tether freeze activity (2023–2025):** Froze $3.3 billion in USDT across 7,268 addresses. Blacklist total hit $1.26B in 2025 alone. Coordinates with 124 law enforcement agencies across 48 countries. ([KuCoin News](https://www.kucoin.com/news/flash/tether-freezes-3-3-billion-in-usdt-blacklists-7-268-addresses-2023-2025))
- Starting September 2025, Tether announced real-time public disclosure of all new freeze events. ([WiseLaw.ai](https://coin.wiselawai.com/blog/tether-publish-blacklisted-usdt-wallets-in-real-time))

### USDC Depeg — March 2023 (SVB Crisis)

**What happened:** On March 10–11, 2023, Silicon Valley Bank (SVB) collapsed. Circle disclosed it had **$3.3 billion** of USDC's cash reserves deposited at SVB — about 8% of total reserves.

**Market reaction:** USDC dropped to a low of **$0.87** on March 11, 2023 — a 13% depeg for a supposedly stable asset. Panic spread to DAI (which holds USDC as collateral), briefly dragging it below $1 too.

**Resolution:** On March 12, the US Treasury, Fed, and FDIC jointly announced all SVB depositors would be made whole. USDC recovered to $1.00 within ~72 hours.

**Lesson:** Even the "safest" fiat-backed stablecoin carries banking system risk. The reserves backing your tokens are sitting in real banks that can fail. ([CNN Business](https://www.cnn.com/2023/03/11/business/stablecoin-circle-silicon-valley-bank), [CoinDesk](https://www.coindesk.com/business/2023/03/11/circle-confirms-33b-of-usdcs-cash-reserves-stuck-at-failed-silicon-valley-bank))

### Pitfalls / Risks

- **Centralization:** Both issuers can freeze your tokens unilaterally, comply with government seizure orders, or go bankrupt.
- **Reserve opacity (USDT):** Attestations ≠ audits. Tether's reserve composition has shifted over time (from commercial paper to Treasuries) and was only disclosed under regulatory pressure.
- **Counterparty risk:** Reserves in banks mean bank risk. Reserves in Treasuries mean sovereign risk (low, but not zero).
- **Regulatory risk:** A government could order tokens frozen or force a redemption halt.

### Misconceptions

| Myth | Reality |
|---|---|
| "USDC is decentralized because it runs on Ethereum." | The smart contract is on Ethereum but Circle controls a master key that can freeze any address. |
| "USDT reserves are fully audited." | They are attested (a lower standard). A full independent audit has never been published. |

### Visualization Ideas

- Reserve pie chart: cash vs T-bills vs other for USDT vs USDC.
- Timeline of the SVB depeg: price chart Mar 10–14 showing $1 → $0.87 → $1.

### Quiz

**Q1: Why did USDC depeg in March 2023 if Circle still had 92% of reserves intact?**
A: Market fear + uncertainty about whether SVB deposits would be honored drove a bank-run dynamic. Traders didn't know how much they'd recover, so they sold USDC at a discount. The moment the government guaranteed SVB depositors, the uncertainty resolved and the peg restored.

**Q2: What is the difference between an attestation and an audit?**
A: An attestation is a point-in-time snapshot confirming reserves meet a specific claim (e.g., "on date X, reserves ≥ supply"). A full audit is a comprehensive review of accounting records, internal controls, and historical transactions. Attestations are weaker.

### Sources

- [CNN: USDC Breaks Dollar Peg After SVB Exposure](https://www.cnn.com/2023/03/11/business/stablecoin-circle-silicon-valley-bank)
- [CNBC: Circle Reveals $3.3B at SVB](https://www.cnbc.com/2023/03/11/stablecoin-usdc-breaks-dollar-peg-after-firm-reveals-it-has-3point3-billion-in-svb-exposure.html)
- [CoinDesk: Circle Confirms $3.3B Stuck at SVB](https://www.coindesk.com/business/2023/03/11/circle-confirms-33b-of-usdcs-cash-reserves-stuck-at-failed-silicon-valley-bank)
- [KuCoin: Tether Freezes $3.3B in USDT](https://www.kucoin.com/news/flash/tether-freezes-3-3-billion-in-usdt-blacklists-7-268-addresses-2023-2025)
- [Tether Statistics 2025 — CoinLaw](https://coinlaw.io/tether-statistics/)
- [Crystal Intelligence: USDT vs USDC Q3 2025](https://crystalintelligence.com/thought-leadership/usdt-maintains-dominance-while-usdc-faces-headwinds/)
- [Stablecoin Market Cap >$321B](https://bitcoinfoundation.org/news/stablecoin-news/stablecoin-market-cap-tops-321b/)

---

## B3. Crypto-Collateralized & Overcollateralized Stablecoins — DAI / MakerDAO / Sky

**One-liner:** Lock up more crypto than you borrow in a smart contract vault; the protocol mints stablecoins against that collateral and automatically liquidates you if the collateral value falls too low.

### ELI12 Analogy

Imagine a pawn shop that works differently from normal. You bring in your gold watch worth $150. The shop gives you $100 in "ShopCoin" stablecoins. Why only $100? Because gold prices fluctuate — if they give you $150 and your watch value crashes to $80, they're insolvent. Overcollateralization is the safety cushion. As long as your watch is worth more than $100, the shop is fine. If your watch drops below $110 (the "liquidation threshold"), the shop automatically auctions your watch to pay back the $100, even if you're sleeping.

In DeFi, the "pawn shop" is MakerDAO, the "watch" is ETH (or other crypto), and the "ShopCoin" is DAI.

### How It Works (Technical)

The core mechanism is the **Collateralized Debt Position (CDP)** — also called a **Vault** in the current protocol.

```
1. USER opens a Vault, deposits ETH as collateral:
   vault.deposit(1 ETH)    // at $2,000 ETH price → $2,000 collateral

2. USER mints DAI against collateral (must stay above minimum ratio):
   vault.borrow(1000 DAI)  // $1,000 DAI borrowed
   
   Collateralization ratio = collateral_value / debt = $2,000 / $1,000 = 200%
   Minimum required (ETH-A vault): 150%
   
3. INTEREST ACCRUES (the "Stability Fee"):
   Outstanding debt = 1000 DAI × (1 + 1.5% annual rate)
   After 1 year: user owes 1,015 DAI to close vault
   
4. ETH price drops to $1,400:
   Ratio = $1,400 / $1,000 = 140%  ← BELOW 150% minimum!
   
5. LIQUIDATION triggered:
   Keeper bot calls vault.liquidate(vaultId)
   Protocol sells ETH at discount via auction
   Proceeds repay $1,000 DAI debt + 13% liquidation penalty
   Remaining ETH (if any) returned to user
   
6. TO CLOSE VAULT NORMALLY:
   user.repay(1015 DAI)  // burn 1,015 DAI
   vault.withdraw(1 ETH) // get ETH back
   The 15 DAI stability fee is burned → deflationary pressure
```

#### DAI Peg Stability Mechanisms

- **Stability Fee:** Raising rates makes DAI more expensive to mint, reducing supply, pushing price up.
- **DAI Savings Rate (DSR):** Interest paid to DAI holders who deposit into the DSR contract, increasing demand.
- **Surplus Auctions:** Excess protocol revenue buys and burns MKR (governance token).
- **Debt Auctions:** If protocol is undercollateralized, new MKR is minted and sold to cover bad debt (diluting MKR holders).

### Key Numbers & Facts (2025–2026)

- **MakerDAO → Sky Protocol rebrand (2024):** DAI is being migrated to USDS (Sky Dollar) in a 1:1 conversion. DAI remains valid indefinitely. ([BlockEden.xyz](https://blockeden.xyz/blog/2026/04/03/dai-usds-migration-makerdao-sky-protocol-stablecoin-rebrand/))
- **DAI market cap (June 2026):** ~$4.2 billion. ([CoinMarketCap](https://coinmarketcap.com/cmc-ai/multi-collateral-dai/price-prediction/))
- **USDS market cap (June 2026):** ~$7.9 billion — largest decentralized stablecoin. ([Bitget DAI Guide](https://www.bitget.com/amp/academy/dai-stablecoin-guide))
- **Minimum collateralization (ETH-A vault):** 150%. ([MakerDAO Docs](https://docs.makerdao.com/build/dai.js/single-collateral-dai/collateralized-debt-position))
- **Stability fee (ETH vaults, June 2025):** ~1.5% annually. ([BestDapps DAI Deepdive 2025](https://bestdapps.com/blogs/news/a-deepdive-into-dai-2025))
- **Liquidation penalty:** 13% for ETH-A vaults (varies by collateral type).

### Worked Example: Opening a DAI Vault

```
Setup:
  ETH price = $2,000
  You have 1 ETH
  You want maximum DAI (staying safely above 150%)
  You choose a 200% ratio for safety buffer

Step 1: Deposit 1 ETH ($2,000 value) into MakerDAO Vault
Step 2: At 200% ratio → max borrow = $2,000 / 2.00 = $1,000
        Call: vault.borrow(1000 * 10^18)  // mint 1,000 DAI
Step 3: You now have 1,000 DAI in your wallet
        Your vault: $2,000 collateral, $1,000 debt → 200% ratio ✓

6 months later:
  ETH price drops to $1,600 (−20%)
  Your ratio = $1,600 / $1,000 = 160%  → still above 150%, safe but closer
  
  ETH price drops further to $1,400 (−30%)
  Your ratio = $1,400 / $1,000 = 140%  → BELOW 150%!
  Liquidation bot triggers, sells your ETH

To avoid liquidation, you could:
  A) Repay some DAI (reduce debt numerator)
  B) Add more ETH to vault (increase collateral numerator)
  C) Set up a liquidation protection bot (DeFi Saver, etc.)
```

### Pitfalls / Risks

- **Liquidation during flash crashes:** ETH can drop 20% in minutes. Vaults near 150% can be liquidated without warning.
- **Collateral concentration risk:** If 90% of DAI is backed by a single collateral type and that collateral fails or depegs, the whole system is at risk.
- **Governance risk:** MKR holders vote on risk parameters (collateral ratios, stability fees). A hostile governance takeover could change parameters adversely.
- **USDC collateral risk:** MakerDAO added USDC as collateral in 2020 — ironically meaning "decentralized" DAI has significant centralized stablecoin exposure.

### Misconceptions

| Myth | Reality |
|---|---|
| "DAI is fully decentralized." | It holds substantial USDC collateral, giving Circle indirect influence over DAI's backing. |
| "You lose your ETH when you mint DAI." | Your ETH is locked (not lost). You get it back when you repay the DAI + stability fee. |

### Visualization Ideas

- Vault health gauge: collateral ratio bar from 150% (red/liquidation) to 300% (green/safe).
- Price waterfall: ETH price decline showing the ratio falling through the liquidation threshold.

### Quiz

**Q1: You deposit $3,000 of ETH. The liquidation threshold is 150%. What is the maximum DAI you should borrow to maintain a 200% buffer?**
A: At 200% ratio: max DAI = $3,000 / 2.0 = **$1,500**. (Technically the minimum to avoid liquidation is $3,000/1.5 = $2,000, but that's dangerously close to the edge.)

**Q2: Why does the stability fee get paid in DAI and burned?**
A: Burned DAI reduces supply, which helps maintain the $1 peg by creating deflationary pressure when demand is low. It also prevents MakerDAO from holding excess DAI that could create circular collateral risks.

### Sources

- [MakerDAO Technical Docs: CDP](https://docs.makerdao.com/build/dai.js/single-collateral-dai/collateralized-debt-position)
- [BestDapps: A Deepdive into DAI 2025](https://bestdapps.com/blogs/news/a-deepdive-into-dai-2025)
- [CoinLaw: MakerDAO Statistics 2026](https://coinlaw.io/makerdao-statistics/)
- [Bitget: DAI Stablecoin Guide 2026](https://www.bitget.com/amp/academy/dai-stablecoin-guide)
- [BlockEden: DAI to USDS Migration](https://blockeden.xyz/blog/2026/04/03/dai-usds-migration-makerdao-sky-protocol-stablecoin-rebrand/)

---

## B4. Algorithmic Stablecoins — Mechanism and Fragility

**One-liner:** Algorithmic stablecoins try to maintain a peg through protocol-enforced supply adjustments and arbitrage incentives rather than collateral — and most have failed catastrophically.

### ELI12 Analogy

Imagine a currency backed by nothing except a promise: "If this token is above $1, we print more. If it's below $1, we burn some." It sounds logical — supply and demand, right? The problem is it only works as long as people *believe* it works. If enough people stop believing simultaneously and all rush to sell, the mechanism goes into reverse — more selling → more printing → price crashes further → even more selling. There's no gold in the vault to stop the collapse. It's confidence all the way down.

### How It Works (Technical)

The most common design: **seigniorage dual-token model** (what Terra used).

```
System has two tokens:
  STABLECOIN (target: $1.00)
  GOVERNANCE/SHARE TOKEN (floats freely)

Arbitrage rules:
  IF stablecoin > $1.00:
    Users can mint new stablecoins by burning $1 worth of share token
    New supply → price falls back to $1.00
    Profit: mint at $1.00 cost, sell at $1.05 market price

  IF stablecoin < $1.00:
    Users can burn stablecoins to receive $1 worth of share tokens
    Reduced supply → price rises back to $1.00
    Profit: buy stablecoin at $0.95, burn it, receive $1 in share tokens
```

This mechanism works perfectly when the share token has independent demand and value. It breaks when:
1. Stablecoin falls below peg
2. Users burn stablecoins to get share tokens
3. Share token supply floods the market
4. Share token price crashes
5. The "value" of the arbitrage reward collapses
6. Nobody wants to do the arbitrage
7. Stablecoin has no floor → goes to zero

### Sources

- [BitGo: Algorithmic Stablecoin Protocols](https://www.bitgo.com/resources/blog/algorithmic-stablecoins/)
- [Kraken: Algorithmic Stablecoins Explained](https://www.kraken.com/learn/algorithmic-stablecoins)
- [Bleap Finance: Algorithmic Stablecoins 2026](https://www.bleap.finance/en-us/blog/algorithmic-stablecoins-explained)

---

## B5. The Terra/UST Collapse — May 2022 (The Cautionary Tale)

**One-liner:** In May 2022, Terra's UST stablecoin and its companion token LUNA collapsed in 72 hours, destroying ~$40–60 billion in value and triggering a crypto-wide bear market.

### ELI12 Analogy

UST was supposed to be held at $1 by a rubber band stretched between it and LUNA. Pull UST down → the rubber band snaps back by burning UST and minting LUNA. But imagine if someone found scissors: they cut a tiny bit of the rubber band repeatedly until it's so frayed that one big pull snaps it entirely. The "scissors" was coordinated large-scale UST selling that overwhelmed the mechanism before the rubber band could snap back — and once LUNA started flooding the market, its own price crashed, making the rubber band weaker with every snap.

### The Mechanism — How UST Was Supposed to Work

```
Terra's 1:1 arbitrage rule:
  "You can always burn 1 UST to receive $1 worth of LUNA"
  "You can always burn $1 worth of LUNA to receive 1 UST"

If UST = $0.99:
  Buy 100 UST for $99 → burn → receive $100 of LUNA → sell LUNA = $1 profit
  This buys UST (raises demand) and sells LUNA (minor dilution)
  
If UST = $1.01:
  Burn $100 of LUNA → receive 100 UST → sell UST for $101 = $1 profit
  This reduces UST supply and burns LUNA (minor deflation)
```

### The Death Spiral — What Actually Happened

```
May 7, 2022:
  $2B+ of UST withdrawn from Anchor Protocol (was paying 19.5% APY — unsustainable)
  Large UST sells on Curve Finance push UST to $0.98

May 8–9:
  More holders panic-sell UST. Price hits $0.90.
  Arbitrageurs burn UST → mint LUNA. 
  But LUNA price starts falling as supply floods market.
  LUNA: $80 → $30 → $5 → $0.10 → $0.0001

May 11–12:
  UST = $0.10. LUNA = essentially $0.
  Terra network halted chain twice to stop the bleeding.
  Both tokens reach near-zero.

Final damage:
  ~$40–60 billion in market cap destroyed in 72 hours.
  LUNA supply inflated from ~346 million to ~6.5 TRILLION tokens.
  Contagion: triggered insolvencies at Three Arrows Capital, Celsius, Voyager.
```

**LUNA price peak (April 2022):** ~$116. **LUNA price by May 13, 2022:** ~$0.0001. A 99.9999% collapse.

### Aftermath and Legal Consequences

- Do Kwon, Terra's co-founder, was arrested in Montenegro in March 2023 and sentenced to **15 years in prison** by a US court (2025) for fraud related to the collapse. ([IBTimes](https://www.ibtimes.com/crypto-fraudster-do-kwon-gets-15-years-40-billion-terra-luna-collapse-that-triggered-2022-crash-3792451))
- Terra relaunched as "Terra 2.0" (LUNA classic became LUNC) but never regained relevance.
- The collapse triggered a cascade: Three Arrows Capital (~$10B hedge fund) went bankrupt, followed by Celsius, Voyager, and BlockFi — dominos through Q3 2022.

### Key Numbers & Facts

- **Market cap destroyed:** $40–60 billion (estimates vary based on timing and token valuations). ([ecos.am Terra Luna Crash](https://ecos.am/en/blog/terra-luna-crash-complete-breakdown-of-the-luna-and-ust-algorithmic-stablecoin-implosion))
- **UST at peak:** ~$18.7B market cap (May 2022), third-largest stablecoin.
- **Anchor Protocol APY:** 19.5% — a rate that required a constant influx of new deposits to sustain. This was the primary demand driver for UST.
- **Do Kwon sentence:** 15 years US federal prison (2025). ([IBTimes](https://www.ibtimes.com/crypto-fraudster-do-kwon-gets-15-years-40-billion-terra-luna-collapse-that-triggered-2022-crash-3792451))

### Pitfalls / Risks — Lessons

1. **Circular value:** UST was collateralized by LUNA. LUNA's value came from UST demand. This is circular — there is no external anchor. The "reserves" disappear exactly when you need them most.
2. **Unsustainable yields attract mercenary capital:** 19.5% APY on Anchor was funded by Terraform Labs reserves. When reserves ran low, the yield was cut — and holders fled, triggering the cascade.
3. **Bank run dynamics are universal:** Algorithmic stablecoins are not immune to bank runs; they're more vulnerable because there's no real collateral to absorb selling pressure.

### Misconceptions

| Myth | Reality |
|---|---|
| "UST was attacked by a malicious actor who caused the collapse." | While large sells may have been coordinated, the mechanism was fatally flawed regardless. Any sufficiently large, sustained depeg would have triggered the death spiral. |
| "The new LUNA (Terra 2.0) recovered the losses." | LUNA 2.0 was airdropped but never recovered significant value. Original holders were not compensated. |

### Visualization Ideas

- Dual-axis chart: UST price (left axis) and LUNA price (right axis), May 7–13 2022, showing correlated collapse.
- "Death spiral" feedback loop diagram: UST sell → LUNA minted → LUNA price drops → less arbitrage incentive → more UST sells.

### Quiz

**Q1: Why did burning UST to get LUNA *not* stabilize the peg during the collapse?**
A: Because the dollar value of the LUNA you received was crashing as fast as you were selling UST. By May 11, "burn $1 UST, get $1 of LUNA" meant getting $1 of an asset that was worth $0.001 ten minutes later. Rational actors stopped the arbitrage because the reward itself was worthless.

**Q2: What was the single biggest design flaw in UST?**
A: The stablecoin and its collateral were the *same system* — UST's value depended on LUNA's value, and LUNA's value depended on UST's demand. No external collateral existed to absorb a crash in confidence.

### Sources

- [IBTimes: Do Kwon Gets 15 Years](https://www.ibtimes.com/crypto-fraudster-do-kwon-gets-15-years-40-billion-terra-luna-collapse-that-triggered-2022-crash-3792451)
- [ecos.am: Terra Luna Crash Complete Breakdown](https://ecos.am/en/blog/terra-luna-crash-complete-breakdown-of-the-luna-and-ust-algorithmic-stablecoin-implosion)
- [Bitstamp: Terra Network Collapse](https://www.bitstamp.net/en-gb/learn/crypto-101/terra-network-collapse/)
- [Harvard Law: Anatomy of a Run — Terra Luna Crash](https://corpgov.law.harvard.edu/2023/05/22/anatomy-of-a-run-the-terra-luna-crash/)
- [arXiv: Anatomy of a Stablecoin's Failure](https://arxiv.org/pdf/2207.13914)

---

## B6. Regulatory Landscape — US GENIUS Act and EU MiCA

**One-liner:** 2025–2026 is the year stablecoin regulation moved from bills to binding law in both the US and EU, requiring issuers to hold 1:1 reserves and get licensed — or exit.

### ELI12 Analogy

For years, stablecoin issuers operated in a gray zone — like running a bank without a banking license. Governments watched the Terra collapse and the USDC depeg and said: "We need rules for this." The US and EU both passed laws, though with different approaches. The US GENIUS Act is like a driver's license for stablecoin issuers — you need approval from a federal agency and must prove you have the full $1 in reserve. EU MiCA goes further, capping transaction volumes for non-euro stablecoins.

### US — GENIUS Act

- **Full name:** Guiding and Establishing National Innovation for U.S. Stablecoins Act
- **Signed into law:** July 17, 2025 — the first comprehensive federal crypto law in US history.
- **Key requirements:**
  - 100% reserves in cash, demand deposits, or short-dated US Treasuries
  - Monthly public reserve composition disclosure
  - Federal license required; OCC (Office of the Comptroller of the Currency) is the primary regulator for federally licensed nonbank issuers
  - Foreign stablecoin issuers serving US customers must register with US regulators
- **Timeline:** Treasury targeting final rules by July 2026. ([JAMS](https://www.jamsadr.com/insight/2025/how-the-genius-act-is-reshaping-stablecoin-regulation-and-emerging), [KuCoin Blog](https://www.kucoin.com/blog/en-stablecoin-regulation-updates-2026-genius-act-mica-enforcement-global-compliance-trends))

### EU — MiCA (Markets in Crypto-Assets)

- **Status (2026):** Fully active. Issuers must be authorized by July 1, 2026, or be excluded from EU markets.
- **Key requirements:**
  - E-money license required for stablecoin issuers
  - Reserve requirements (1:1, invested in low-risk assets)
  - Transaction volume caps: significant stablecoins denominated in non-EU currencies face daily transaction limits to protect euro monetary sovereignty
  - Enhanced disclosure requirements and redemption rights
- **Impact on USDT:** Tether pre-emptively delisted from some EU exchanges in anticipation of MiCA requirements, as it was slower to meet the full disclosure requirements. ([World Economic Forum](https://www.weforum.org/stories/2025/09/us-genius-act-eu-mica-convergence-crypto-rules/))

### Key Numbers & Facts (2025–2026)

- GENIUS Act became law **July 17, 2025** — first comprehensive US federal crypto framework. ([Chainalysis 2025 Regulatory Round-Up](https://www.chainalysis.com/blog/2025-crypto-regulatory-round-up/))
- EU MiCA full enforcement: **July 1, 2026** deadline for all crypto asset service providers. ([BVNK Blog](https://bvnk.com/blog/global-stablecoin-regulations-2026))
- Both frameworks converge on: 1:1 reserves, reserve composition transparency, issuer licensing. ([WEF Comparison](https://www.weforum.org/stories/2025/09/us-genius-act-eu-mica-convergence-crypto-rules/))
- Circle (USDC) is well-positioned: already operating under NY state regulation and publishing monthly attestations.
- Tether (USDT): slower compliance posture; more exposure to regulatory exclusion from regulated markets.

### Pitfalls / Risks

- Regulatory arbitrage: issuers can relocate to friendlier jurisdictions. MiCA's extraterritorial reach for EU customers limits this somewhat.
- The GENIUS Act and MiCA do not cover *algorithmic* stablecoins with no collateral — those exist in a separate, more ambiguous regulatory zone.
- Reserve requirements set a floor on safety but don't prevent bank runs (as USDC/SVB demonstrated).

### Visualization Ideas

- Side-by-side comparison table: GENIUS Act vs MiCA on key dimensions (reserve requirements, oversight body, transaction limits, timeline).
- Map showing global regulatory status: US (GENIUS Act), EU (MiCA), UK (consultation phase), Singapore/UAE (frameworks in progress).

### Quiz

**Q1: What does the GENIUS Act require stablecoin issuers to hold as reserves?**
A: 100% reserves in cash, demand deposits, or short-dated US Treasuries. No commercial paper, no corporate bonds, no crypto.

**Q2: Why does MiCA include volume caps on non-euro stablecoins?**
A: To protect the euro's role as the monetary unit of the EU. If USDT became the primary medium of exchange within the eurozone, it would undermine the ECB's monetary policy. Volume caps are a sovereignty protection mechanism.

### Sources

- [KuCoin: Stablecoin Regulation Updates 2026](https://www.kucoin.com/blog/en-stablecoin-regulation-updates-2026-genius-act-mica-enforcement-global-compliance-trends)
- [World Economic Forum: US GENIUS Act vs EU MiCA](https://www.weforum.org/stories/2025/09/us-genius-act-eu-mica-convergence-crypto-rules/)
- [JAMS: How the GENIUS Act is Reshaping Stablecoin Regulation](https://www.jamsadr.com/insight/2025/how-the-genius-act-is-reshaping-stablecoin-regulation-and-emerging)
- [Chainalysis: 2025 Crypto Regulatory Round-Up](https://www.chainalysis.com/blog/2025-crypto-regulatory-round-up/)
- [BVNK: Global Stablecoin Regulations 2026](https://bvnk.com/blog/global-stablecoin-regulations-2026)
- [Stablecoin Insider: Ultimate Guide to Regulations 2025-2026](https://stablecoininsider.org/stablecoin-regulations/)
- [Deluair: Stablecoins Meet the Statute 2026](https://deluair.com/consultancy/insights/stablecoin-regulation-2026)

---

## Master Source Index

### Tokens

1. [EIP-20 Official Specification](https://eips.ethereum.org/EIPS/eip-20)
2. [ethereum.org ERC-20 Developer Docs](https://ethereum.org/developers/docs/standards/tokens/erc-20/)
3. [EIP-721 Official Standard](https://eips.ethereum.org/EIPS/eip-721)
4. [ethereum.org ERC-1155 Standard](https://ethereum.org/developers/docs/standards/tokens/erc-1155/)
5. [ethereum.org: What is Wrapped Ether (WETH)?](https://ethereum.org/wrapped-eth/)
6. [OpenSea Metadata Standards](https://docs.opensea.io/docs/metadata-standards)
7. [Revoke.cash Exploits Database](https://revoke.cash/exploits)
8. [Alchemy: Complete Guide to ERC-20 Tokens](https://www.alchemy.com/overviews/erc20-solidity)
9. [Cyfrin ERC-20 Glossary](https://www.cyfrin.io/glossary/erc-20)
10. [Speedrun Ethereum: ERC-20 Approve Pattern](https://speedrunethereum.com/guides/erc20-approve-pattern)
11. [Ledger Academy: Token Approvals](https://www.ledger.com/academy/ethereum-token-approvals-explained)
12. [DCent: How to Revoke Token Approvals](https://store.dcentwallet.com/blogs/post/how-to-revoke-token-approvals-and-protect-your-crypto-wallet-from-approval-based-attacks)
13. [LimeChain: ERC-721 vs ERC-1155](https://limechain.tech/blog/erc-721-vs-erc-1155-ethereum-token-standards)
14. [Blockchain Council: Token Standards Deep Dive](https://www.blockchain-council.org/blockchain/token-standards-deep-dive-erc-20-vs-erc-721-vs-erc-1155/)
15. [Changelly: What Is ERC-721?](https://changelly.com/blog/what-is-erc-721/)
16. [Base Docs: ERC-721 Token](https://docs.base.org/learn/token-development/erc-721-token/erc-721-sbs)
17. [Chainbase: Understanding Wei and Gwei](https://chainbase.substack.com/p/understanding-wei-and-gwei-ethereums)
18. [Matcha Blog: WETH and ETH](https://blog.matcha.xyz/article/weth-and-eth-wrapped-ether)
19. [weth.io](https://weth.io/)
20. [Kraken: Crypto Coins vs Tokens](https://www.kraken.com/learn/crypto-coins-tokens-difference)
21. [GitHub: EIPs Issue 724 — 18 Decimal Standard](https://github.com/ethereum/EIPs/issues/724)

### Stablecoins

22. [Bitcoin Foundation: Stablecoin Market Cap >$321B](https://bitcoinfoundation.org/news/stablecoin-news/stablecoin-market-cap-tops-321b/)
23. [Crystal Intelligence: USDT vs USDC Q3 2025](https://crystalintelligence.com/thought-leadership/usdt-maintains-dominance-while-usdc-faces-headwinds/)
24. [MEXC: Stablecoin Market >$317B Early 2026](https://www.mexc.co/news/421705)
25. [Arkham Research: How Stablecoins Reached $300B in 2025](https://info.arkm.com/research/how-stablecoins-reached-a-300-billion-market-cap-in-2025)
26. [CoinLaw: Tether Statistics 2025](https://coinlaw.io/tether-statistics/)
27. [CNN: USDC Breaks Dollar Peg](https://www.cnn.com/2023/03/11/business/stablecoin-circle-silicon-valley-bank)
28. [CNBC: Circle Reveals $3.3B at SVB](https://www.cnbc.com/2023/03/11/stablecoin-usdc-breaks-dollar-peg-after-firm-reveals-it-has-3point3-billion-in-svb-exposure.html)
29. [CoinDesk: Circle Confirms $3.3B Stuck at SVB](https://www.coindesk.com/business/2023/03/11/circle-confirms-33b-of-usdcs-cash-reserves-stuck-at-failed-silicon-valley-bank)
30. [KuCoin: Tether Freezes $3.3B in USDT](https://www.kucoin.com/news/flash/tether-freezes-3-3-billion-in-usdt-blacklists-7-268-addresses-2023-2025)
31. [WiseLaw.ai: Tether Real-Time Blacklist Disclosures](https://coin.wiselawai.com/blog/tether-publish-blacklisted-usdt-wallets-in-real-time)
32. [MakerDAO Technical Docs: CDP](https://docs.makerdao.com/build/dai.js/single-collateral-dai/collateralized-debt-position)
33. [BestDapps: DAI Deepdive 2025](https://bestdapps.com/blogs/news/a-deepdive-into-dai-2025)
34. [CoinLaw: MakerDAO Statistics 2026](https://coinlaw.io/makerdao-statistics/)
35. [Bitget: DAI Stablecoin Guide 2026](https://www.bitget.com/amp/academy/dai-stablecoin-guide)
36. [BlockEden: DAI to USDS Migration](https://blockeden.xyz/blog/2026/04/03/dai-usds-migration-makerdao-sky-protocol-stablecoin-rebrand/)
37. [IBTimes: Do Kwon Gets 15 Years](https://www.ibtimes.com/crypto-fraudster-do-kwon-gets-15-years-40-billion-terra-luna-collapse-that-triggered-2022-crash-3792451)
38. [ecos.am: Terra Luna Crash Breakdown](https://ecos.am/en/blog/terra-luna-crash-complete-breakdown-of-the-luna-and-ust-algorithmic-stablecoin-implosion)
39. [Bitstamp: Terra Network Collapse](https://www.bitstamp.net/en-gb/learn/crypto-101/terra-network-collapse/)
40. [Harvard Law: Anatomy of a Run — Terra Luna](https://corpgov.law.harvard.edu/2023/05/22/anatomy-of-a-run-the-terra-luna-crash/)
41. [arXiv: Anatomy of a Stablecoin's Failure](https://arxiv.org/pdf/2207.13914)
42. [BitGo: Algorithmic Stablecoin Protocols](https://www.bitgo.com/resources/blog/algorithmic-stablecoins/)
43. [Kraken: Algorithmic Stablecoins Explained](https://www.kraken.com/learn/algorithmic-stablecoins)
44. [KuCoin: Stablecoin Regulation Updates 2026](https://www.kucoin.com/blog/en-stablecoin-regulation-updates-2026-genius-act-mica-enforcement-global-compliance-trends)
45. [WEF: US GENIUS Act vs EU MiCA](https://www.weforum.org/stories/2025/09/us-genius-act-eu-mica-convergence-crypto-rules/)
46. [JAMS: GENIUS Act Reshaping Stablecoin Regulation](https://www.jamsadr.com/insight/2025/how-the-genius-act-is-reshaping-stablecoin-regulation-and-emerging)
47. [Chainalysis: 2025 Crypto Regulatory Round-Up](https://www.chainalysis.com/blog/2025-crypto-regulatory-round-up/)
48. [BVNK: Global Stablecoin Regulations 2026](https://bvnk.com/blog/global-stablecoin-regulations-2026)
49. [Stablecoin Insider: Ultimate Guide to Regulations](https://stablecoininsider.org/stablecoin-regulations/)
50. [Deluair: Stablecoins Meet the Statute 2026](https://deluair.com/consultancy/insights/stablecoin-regulation-2026)
