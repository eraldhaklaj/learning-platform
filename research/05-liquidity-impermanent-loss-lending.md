# DeFi Deep Dive: Liquidity Provision, Impermanent Loss & Lending Protocols

> **Audience:** Software engineers who want vivid ELI12 analogies AND real technical depth.
> **Topics covered:** (A) Liquidity Provision & Impermanent Loss; (B) Lending & Borrowing (Aave / Compound)

---

## Table of Contents

1. [Topic A: Liquidity Provision & Impermanent Loss](#topic-a-liquidity-provision--impermanent-loss)
2. [Topic B: Lending & Borrowing Protocols](#topic-b-lending--borrowing-protocols-aave--compound)

---

## Topic A: Liquidity Provision & Impermanent Loss

**One-liner:** A liquidity provider (LP) deposits two tokens into an AMM pool in exchange for a share of trading fees, but if the tokens' relative price drifts, the LP's final balance is worth less than simply holding the tokens would have been — this gap is impermanent loss (IL).

---

### ELI12 Analogy

Imagine you and your friend run a **coin-swap booth** at a school fair. Kids come to trade their Pokémon cards for stickers or vice versa, and you charge 30 cents per trade no matter which way they go. At the start you stock the booth with 100 cards and 100 stickers, and business is great — the fees pile up.

But here's the twist: because you agreed to *always* accept trades at the going rate, when Pokémon cards suddenly become super popular and everyone wants them, you end up with mostly stickers and very few cards. If you'd just kept the cards in your backpack you'd be much richer. The difference between what you'd have in your backpack and what's left in the booth is the **impermanent loss** — "impermanent" because if cards fall back to their old price, the loss disappears.

The word **impermanent** is actually a bit sneaky. The loss is only truly temporary if the prices return to exactly where they started. The moment you close the booth and walk away (i.e., withdraw your liquidity), whatever the loss is at that instant becomes permanent. Fees collected along the way reduce the pain — if you charged enough per trade, you still came out ahead even with a depleted card stack.

---

### How It Works (Technical)

#### 1. The Constant-Product AMM

Uniswap v2 (and similar AMMs) maintain a pool of two tokens — call them **X** (e.g., ETH) and **Y** (e.g., USDC) — governed by the invariant:

```
x · y = k
```

where `x` = quantity of token X in the pool, `y` = quantity of token Y, and `k` is a constant that only changes when liquidity is added or removed (never during swaps).

The **spot price** of X in terms of Y at any moment is:

```
P = y / x
```

When a trader buys Δx of token X, they must deposit enough Y to keep `k` constant:

```
(x − Δx)(y + Δy) = k  →  Δy = k/(x − Δx) − y
```

The 0.30% fee means the effective `Δy` deposited by the trader is 0.997 · Δy (the 0.30% stays in the pool, incrementally increasing `k` for LPs).

#### 2. LP Tokens as Pool Shares

When an LP deposits tokens, the protocol mints **LP tokens** proportional to the LP's share of the pool. If the pool currently contains `x_total` and `y_total`, and the LP contributes `x_lp` and `y_lp`:

```
LP_tokens_minted = total_LP_supply × (x_lp / x_total)
                 = total_LP_supply × (y_lp / y_total)   [must deposit in ratio]
```

These LP tokens are a **receipt** — redeeming them at any later time returns `(LP_tokens / total_LP_supply)` fraction of whatever is in the pool at that moment, including all accrued fees.

#### 3. Fee Accrual Mechanism

In Uniswap v2, every swap deposits 0.30% of the swap amount **directly into the reserves**. This causes `k` to silently increase after each trade. Because no new LP tokens are minted, each existing LP token's claim on the pool grows — fees compound continuously into the reserve. When the LP redeems, they withdraw their proportional share of the enlarged pool.

In Uniswap v3, fees are collected into separate fee accumulators per tick and must be manually harvested; they do not auto-compound into the position.

> **Note (Dec 2025):** After the UNIfication governance vote, v2 LP fees became 0.25% (with 0.05% going to the protocol). The math below uses the original 0.30% for clean numerics; swap in 0.25% for current reality. Source: [Uniswap UNIfication blog](https://blog.uniswap.org/unification)

#### 4. Impermanent Loss: Full Derivation

**Setup — initial state (price = P₀):**

Let the initial pool contain `x₀` ETH and `y₀` USDC with:

```
k  = x₀ · y₀
P₀ = y₀ / x₀   (price of ETH in USDC)
```

An LP depositing a fraction `f` of the pool holds a HODL (hold outside pool) portfolio of:

```
HODL tokens:  f·x₀  ETH  and  f·y₀  USDC
```

**Price changes to P₁ (external market moves first; arbitrageurs rebalance the pool):**

After arbitrage, the pool's new composition satisfies both:

```
x₁ · y₁ = k          (invariant preserved)
y₁ / x₁ = P₁         (new price)
```

Solving simultaneously:

```
x₁ = √(k / P₁) = x₀ · √(P₀ / P₁)
y₁ = √(k · P₁) = y₀ · √(P₁ / P₀)
```

**Value of the LP position (in USDC):**

```
V_LP  = x₁ · P₁ + y₁
      = √(k / P₁) · P₁ + √(k · P₁)
      = √(k · P₁) + √(k · P₁)
      = 2 · √(k · P₁)
```

The LP's fraction-`f` share:

```
V_LP(f)  = f · 2 · √(k · P₁)
          = f · 2 · √(x₀ · y₀ · P₁)
          = f · 2 · x₀ · √(P₀ · P₁)     [since y₀ = x₀ · P₀]
```

**Value of the HODL portfolio (in USDC):**

```
V_HODL(f) = f · x₀ · P₁ + f · y₀
           = f · x₀ · P₁ + f · x₀ · P₀
           = f · x₀ · (P₀ + P₁)
```

**Impermanent Loss ratio:**

```
IL = V_LP / V_HODL − 1

   = [2 · x₀ · √(P₀ · P₁)] / [x₀ · (P₀ + P₁)] − 1

   = 2√(P₀ · P₁) / (P₀ + P₁) − 1
```

Let **p = P₁ / P₀** (price ratio, new price over old price). Divide numerator and denominator by P₀:

```
IL = 2√p / (1 + p) − 1
```

This is the **closed-form impermanent loss formula** for a 50/50 constant-product pool.

**Key properties:**
- At `p = 1` (no price change): IL = 2·1/(1+1) − 1 = 0. ✓
- IL is **symmetric**: IL(p) = IL(1/p) — a 2× increase gives the same IL as a 0.5× decrease.
- IL is always ≤ 0 (LPs always end up with less than HODL when prices diverge).
- IL approaches −1 (−100%) as p → ∞ (asymptotically, LP ends up with all stablecoins and zero ETH worth nothing).

#### 5. Canonical IL Table

| Price Ratio (p) | Price Change | IL Formula Result | IL (%) |
|:-:|:-:|:-:|:-:|
| 1.00× | +0% | 2·1.000/(2.000) − 1 | **0.00%** |
| 1.25× | +25% | 2·1.118/(2.250) − 1 | **−0.60%** |
| 1.50× | +50% | 2·1.225/(2.500) − 1 | **−2.02%** |
| 2.00× | +100% | 2·1.414/(3.000) − 1 | **−5.72%** |
| 3.00× | +200% | 2·1.732/(4.000) − 1 | **−13.40%** |
| 4.00× | +300% | 2·2.000/(5.000) − 1 | **−20.00%** |
| 5.00× | +400% | 2·2.236/(6.000) − 1 | **−25.46%** |
| 10.0× | +900% | 2·3.162/(11.00) − 1 | **−42.54%** |

> **Verification for p = 2:** 2·√2 / (1+2) − 1 = 2·1.41421/3 − 1 = 2.82842/3 − 1 = 0.94281 − 1 = **−0.05719 ≈ −5.72%** ✓
> **Verification for p = 4:** 2·√4 / (1+4) − 1 = 2·2/5 − 1 = 4/5 − 1 = **−0.20 = −20.00%** ✓

#### 6. "Impermanent" — What It Really Means

IL is called impermanent because it is **unrealized while you remain in the pool**. If the price returns to P₀, the pool composition rebalances back to (x₀, y₀) and IL = 0. The loss only **crystallizes** when you withdraw. Once you exit, you lock in whatever the IL is at that moment — at which point it becomes a real, permanent loss (partially or fully offset by accumulated fees).

#### 7. Fees vs. IL: When Is LPing Net-Profitable?

An LP is in profit if:

```
Accumulated fees > |IL in dollar terms|
```

For a pool with daily volume `V` relative to pool TVL `L`, and fee tier `f`:

```
Daily fee yield ≈ (V / L) · f
Annualized fee APR ≈ (V / L) · f · 365
```

**Rule of thumb:** An ETH/USDC pool at 0.30% fee that turns over 100% of its TVL daily earns ~109% APY for LPs, easily swamping modest IL. A stablecoin/stablecoin pool (near-zero IL) at 0.05% is also solidly profitable because fees compound on near-zero divergence.

**When IL likely wins:**
- Long-duration LPing in pools with *falling* trading volume
- Highly volatile pairs with infrequent trades
- Concentrated v3 positions with a wide price range that rarely sees volume

#### 8. Uniswap v3: Concentrated Liquidity Amplifies IL

In Uniswap v3, LPs specify a price range `[p_a, p_b]`. The capital is effectively leveraged within that range — producing higher fee revenue *but also* higher IL per dollar of range width.

If you provide liquidity in the range `[P/√n, P·√n]` (symmetric around current price `P`), the IL amplification factor compared to a full-range v2 position is approximately:

```
IL_v3 ≈ IL_v2 × amplification_factor

where amplification_factor = √(p_b/p_a) / (something > 1)
```

Practically: a position covering 2× up or down (factor of 4 width) experiences roughly **4× greater IL** than an equivalent v2 position if prices move to the edge of that range. When prices move **outside** the range entirely, the LP stops earning fees AND is fully converted into the underperforming asset (100% ETH below range, 100% USDC above range), locked in the worst possible composition.

> Source: [Impermanent Loss in Uniswap V3 (Auditless/Medium)](https://medium.com/auditless/impermanent-loss-in-uniswap-v3-6c7161d3b445)

---

### Worked Example: Full Numeric Walkthrough

**Scenario:** Deposit 1 ETH + 2,000 USDC at ETH price = $2,000. ETH price rises to $4,000.

**Step 1 — Establish initial state.**

```
x₀ = 1 ETH,   y₀ = 2,000 USDC
k  = x₀ · y₀ = 1 · 2,000 = 2,000
P₀ = y₀/x₀ = 2,000/1 = $2,000 per ETH
```

Total initial value (HODL baseline):

```
V_HODL_initial = 1 · $2,000 + 2,000 = $4,000
```

**Step 2 — ETH price rises to P₁ = $4,000. Solve for new pool composition.**

Arbitrageurs trade until the pool price matches $4,000:

```
x₁ = √(k / P₁) = √(2,000 / 4,000) = √0.5 = 0.7071 ETH
y₁ = √(k · P₁) = √(2,000 · 4,000) = √8,000,000 = 2,828.43 USDC
```

**Verify:** 0.7071 · 2,828.43 = 2,000 = k ✓
**Verify price:** 2,828.43 / 0.7071 = $4,000 ✓

**Step 3 — Compute LP position value at new price.**

```
V_LP = x₁ · P₁ + y₁
     = 0.7071 · $4,000 + $2,828.43
     = $2,828.43 + $2,828.43
     = $5,656.85
```

**Step 4 — Compute HODL value (you'd held 1 ETH + 2,000 USDC).**

```
V_HODL = 1 · $4,000 + $2,000 = $6,000
```

**Step 5 — Impermanent Loss.**

```
IL (dollar)   = V_HODL − V_LP = $6,000 − $5,656.85 = $343.15
IL (percent)  = V_LP / V_HODL − 1 = $5,656.85 / $6,000 − 1 = −5.72%
```

**Verify with formula** (p = P₁/P₀ = 4,000/2,000 = 2):

```
IL = 2·√2 / (1+2) − 1 = 2.82843/3 − 1 = −0.0572 = −5.72% ✓
```

**Step 6 — Break-even fee analysis.**

For the LP to be net-profitable, cumulative fees must exceed $343.15. At 0.30% per trade, the pool needs to process:

```
Break-even volume = $343.15 / 0.003 ≈ $114,383 of swaps
```

on this LP's $4,000-deposit pool. For a deep ETH/USDC pool with millions in daily volume, this is achieved in minutes to hours — IL is swamped by fees. For a thin pool with modest volume, it could take weeks or never.

---

### Key Numbers & Facts (2025–2026)

- **Uniswap v3 all-time volume (as of mid-2025):** >$1.2 trillion across Ethereum, Polygon, and Arbitrum. Source: [Cyfrin - Uniswap V3 Concentrated Liquidity](https://www.cyfrin.io/blog/uniswap-v3-concentrated-liquidity-capital-efficiency)
- **Uniswap v3 TVL (mid-2025):** ~$3.8 billion. Source: [Cyfrin blog](https://www.cyfrin.io/blog/uniswap-v3-concentrated-liquidity-capital-efficiency)
- **v3 capital efficiency vs v2:** Up to 4,000× more capital-efficient for a given price range. Source: [Cyfrin blog](https://www.cyfrin.io/blog/uniswap-v3-concentrated-liquidity-capital-efficiency)
- **Uniswap fee tiers (v3):** 0.01%, 0.05%, 0.30%, 1.00% — LPs choose based on pair volatility.
- **Post-UNIfication (Dec 2025):** LP fees on activated v2 pools dropped to 0.25%; 0.05% goes to protocol. Source: [Uniswap UNIfication](https://blog.uniswap.org/unification)
- **Impermanent Loss at 2× price move:** −5.72% (verified numerically above)
- **Impermanent Loss at 5× price move:** −25.5%
- **Concentrated v3 position (range covering 2× moves):** IL is ~4× higher than equivalent full-range v2. Source: [Auditless Uniswap V3 IL](https://medium.com/auditless/impermanent-loss-in-uniswap-v3-6c7161d3b445)
- **IL formula paper:** [Uniswap v3 IL Modeling & Swap Fees, SIAM Journal on Financial Mathematics (2023)](https://epubs.siam.org/doi/10.1137/23M1606149)

---

### Pitfalls / Risks / Nuances

1. **IL materializes on withdrawal.** LPs tend to see their paper position in pool dashboards and underestimate what they'd actually receive vs. just holding.

2. **Fee yields are not guaranteed.** Thin pools or pairs that lose volume offer almost no fee compensation, making IL purely painful.

3. **Concentrated positions (v3) are high-maintenance.** A position out-of-range earns zero fees AND sits in the worst composition. Active rebalancing is required, adding gas costs and complexity.

4. **Smart contract risk.** A bug in the pool contract means total loss. The Uniswap v2 contracts are battle-tested with billions in TVL, but newer forks may not be.

5. **Token risk.** If one of the two pooled tokens goes to zero (rug, exploit, depeg), the entire LP position is in the worthless asset. IL would then approach −100%.

6. **MEV (Maximal Extractable Value).** Sandwich attacks extract value from traders in the same pool, indirectly reducing fee income by deterring volume.

7. **Gas costs.** On Ethereum mainnet, entering and exiting a Uniswap v3 position can cost $30–$150+ in gas; small positions cannot recover this.

---

### Misconceptions (Myth → Reality)

**Myth 1:** "Impermanent loss only happens when I pick bad tokens."

**Reality:** IL is a *mathematical certainty* any time two tokens in a 50/50 pool diverge in price — even between two great assets like ETH and BTC. It's not about quality; it's about price divergence from your deposit ratio. Providing liquidity for ETH/BTC earns fees but always incurs some IL when their relative price moves.

---

**Myth 2:** "My LP dashboard shows me up 20% — impermanent loss doesn't apply to me."

**Reality:** Most dashboards show *total position value*, which can increase if prices rise while still hiding IL. Your LP position at +20% might be vs. an initial $10,000 deposit — but HODLing those tokens might have been +32%. The 12% gap is your IL. Always compare LP value *vs. HODL value* at the same timestamp.

---

**Myth 3:** "If I remove liquidity before a big price move I avoid IL."

**Reality:** IL depends on the *cumulative price ratio at the time you exit*, not on whether you "caught it in time." You can reduce future IL by exiting early, but any IL that has already accumulated from past price moves is locked in the moment you withdraw. There is no retroactive IL avoidance.

---

### Visualization Ideas

1. **Interactive IL Curve:** A continuous plot of IL (y-axis, 0% to −100%) vs. price ratio `p` (x-axis, 0.01× to 100× log scale). Add a slider for "daily fee APR" that shows a horizontal "break-even" line — when the fee line is above the IL curve, LPing is profitable. Color the region green (profitable) or red (loss).

2. **Pool Composition Animator:** Show two token buckets side by side. As users drag a "new price" slider, the bucket levels dynamically adjust to show `x₁ = √(k/P₁)` and `y₁ = √(k·P₁)`, with running totals of LP value vs. HODL value. The dollar gap is displayed and updates in real time.

3. **v2 vs v3 Comparison:** Two side-by-side IL curves — full-range v2 (standard formula) and a user-specified v3 range, showing how narrower ranges steepen the IL curve dramatically within the range.

---

### Quiz

**Q1:** You deposit 2 ETH and 6,000 USDC into a pool when ETH = $3,000. ETH later triples to $9,000. Using the formula `IL = 2√p/(1+p) − 1` where `p = 9000/3000 = 3`, what is your IL?

**A:** `IL = 2·√3/(1+3) − 1 = 2·1.7321/4 − 1 = 3.4641/4 − 1 = 0.8660 − 1 = −13.40%`. Your LP position is worth 13.4% less than simply holding 2 ETH + 6,000 USDC would have been at the $9,000 price.

---

**Q2:** Why is the IL formula symmetric — i.e., why does ETH going from $2,000 to $4,000 cause the same IL as ETH going from $2,000 to $1,000?

**A:** Because IL only depends on the **magnitude** of price divergence, not direction. In both cases `p = 2` (or `p = 0.5`, and IL(0.5) = 2·√0.5/1.5 − 1 = 2·0.7071/1.5 − 1 = 0.9428 − 1 = −5.72%`). The AMM forces the LP to hold less of whichever asset appreciated relative to the other — this "selling the winner, buying the loser" rebalancing causes the same drag regardless of direction.

---

**Q3:** If a Uniswap v3 LP narrows their range so it covers only a 1.5× price move up or down (total range = 2.25× wide), what happens to their IL risk compared to a v2 full-range LP?

**A:** Their capital efficiency increases significantly (they earn more fees per dollar deployed), but their IL is amplified by roughly the same factor. If the price reaches the edge of their range (1.5× move), the IL is substantially worse than the standard v2 formula predicts for that same price ratio. Additionally, if price *exits* the range entirely, they stop earning fees while being fully exposed in the worst-composition asset — combining IL amplification with a total fee shutdown.

---

### Sources

- [Impermanent Loss Math Explained — Speedrun Ethereum](https://speedrunethereum.com/guides/impermanent-loss-math-explained)
- [How to Calculate Impermanent Loss: Full Derivation (Auditless/Medium)](https://medium.com/auditless/how-to-calculate-impermanent-loss-full-derivation-803e8b2497b7)
- [Impermanent Loss in Uniswap V3 (Auditless/Medium)](https://medium.com/auditless/impermanent-loss-in-uniswap-v3-6c7161d3b445)
- [Uniswap v3 IL Modeling & Swap Fees (SIAM Journal on Financial Mathematics)](https://epubs.siam.org/doi/10.1137/23M1606149)
- [Uniswap Concentrated Liquidity & Capital Efficiency (Cyfrin)](https://www.cyfrin.io/blog/uniswap-v3-concentrated-liquidity-capital-efficiency)
- [What are fee tiers? — Uniswap Labs](https://support.uniswap.org/hc/en-us/articles/20904283758349-What-are-fee-tiers)
- [What is a liquidity provider (LP) fee? — Uniswap Labs](https://support.uniswap.org/hc/en-us/articles/20901935681677-What-is-a-liquidity-provider-LP-fee)
- [Uniswap UNIfication governance proposal (Dec 2025)](https://blog.uniswap.org/unification)
- [How to Calculate Impermanent Loss with Examples — GoldRush](https://goldrush.dev/guides/how-to-calculate-impermanent-loss-with-examples/)
- [Uniswap V2 Mint and Burn Functions Explained (RareSkills)](https://rareskills.io/post/uniswap-v2-mint-and-burn)
- [UNISWAP: Impermanent Loss and Risk Profile of LP (arXiv 2106.14404)](https://arxiv.org/pdf/2106.14404)
- [Impermanent Loss in Uniswap v3 (arXiv 2111.09192)](https://arxiv.org/pdf/2111.09192)

---

## Topic B: Lending & Borrowing Protocols (Aave / Compound)

**One-liner:** Lending protocols let anyone earn interest by depositing assets into on-chain pools, while anyone with collateral can borrow against it — but because there are no credit scores or identities, every loan must be *overcollateralized*, enforced by automatic liquidation when a health metric falls below 1.

---

### ELI12 Analogy

Think of Aave as a **robot pawn shop** that never sleeps and doesn't know your name. To get a loan, you walk in and *leave something valuable behind* — say, a gold watch worth $1,000. The robot then hands you at most $750 in cash (75% of the watch's value). Why not the full $1,000? Because gold prices move, and the robot needs a safety cushion. If gold prices drop and your watch is only worth $900 tomorrow, your $750 loan still looks fine. But if it drops to $850 and the robot's rule says "the loan can't be more than 80% of collateral value," the robot immediately sells your watch to get its money back — that's **liquidation**.

Now flip it: you're the one bringing cash to the pawn shop. You drop $10,000 in the robot's vault, and it pays you interest every second because it's lending your cash to other borrowers. Your balance slowly ticks up: you put in 10,000 USDC and by next year you have 10,500 USDC — you earned the **supply APY** just for leaving it there.

The clever part: the robot has an *automatic pricing* rule for interest rates. The more people borrow, the higher the rate — which attracts more lenders and slows down borrowers until the vault is balanced again. This self-regulating system is the **kinked interest rate curve**.

---

### How It Works (Technical)

#### 1. Supplying Assets & Receiving aTokens

When you supply `X` amount of USDC to Aave, the protocol mints you **aUSDC** (an "aToken") in a 1:1 ratio. These aTokens **rebase** — their balance in your wallet increases every block, reflecting continuous interest accrual. The mechanism works via a global liquidity index (`LI`) that compounds per second:

```
LI(t) = LI(t-1) · (1 + borrow_rate · Δt)

aToken_balance = scaled_balance × LI(t)
```

where `scaled_balance` is the normalized balance stored at deposit time. At any moment, `aToken_balance` reflects principal + all interest earned.

**Compound cTokens** use a different mechanism: they appreciate in price rather than rebasing. `1 cUSDC` starts at $0.02 and slowly rises to $0.025 as interest accrues. You hold a fixed number of cTokens that become redeemable for more underlying over time.

> **Aave V4 upgrade (planned):** Will replace rebasing aTokens with ERC-4626 share accounting for cleaner integrations. Source: [Aave V3 vs V4 — Eco Support](https://eco.com/support/en/articles/14800886-aave-v3-vs-v4-what-changed-and-why-it-matters)

#### 2. Borrowing Against Collateral

To borrow, you:
1. Supply collateral (must be enabled as collateral for your account)
2. Call `borrow(asset, amount, rateMode, ...)` where `amount ≤ available_borrow_power`

Your **maximum borrowable amount** = sum of (each collateral's USD value × its LTV ratio).

For ETH as collateral (Aave V3 Ethereum):
- **LTV (Loan-to-Value):** 80% — you can borrow up to 80% of your ETH's USD value
- **Liquidation Threshold:** 82.5% — the point at which your position *can be liquidated*
- **Liquidation Bonus:** 5% — the bonus liquidators receive, taken from your collateral

#### 3. Why Overcollateralization? (No Credit Scores)

Traditional lending uses a credit score — a proxy for "will this person repay?" DeFi is pseudonymous: the protocol has no idea who you are and cannot sue you if you default. The *only* enforcement mechanism is on-chain collateral that the smart contract controls.

Overcollateralization creates a buffer:

```
Buffer = Collateral Value − Loan Value > 0   (initially)
```

If the collateral depreciates rapidly, the buffer shrinks. Liquidation kicks in *before* the buffer hits zero, ensuring the protocol never takes on bad debt (in theory). The closer the liquidation threshold is to 100%, the riskier the protocol (less buffer), but the more capital-efficient for borrowers.

#### 4. Loan-to-Value vs. Liquidation Threshold

These are two distinct parameters:

| Parameter | Definition | Example (wETH) |
|:--|:--|:--|
| **LTV (Max LTV)** | Maximum you can borrow at deposit time | 80% |
| **Liquidation Threshold** | Point at which existing positions can be liquidated | 82.5% |
| **Liquidation Bonus** | Premium paid to liquidators (from borrower's collateral) | 5% |

The gap (82.5% − 80% = 2.5%) protects against sudden price moves between a borrow and an immediate liquidation. Borrowers start with headroom; they only enter liquidation danger if collateral value falls or debt value rises.

#### 5. The Health Factor Formula

Aave's **Health Factor (HF)** is the single most important number for a borrower:

```
           Σ (collateral_i_USD × liquidation_threshold_i)
HF =  ─────────────────────────────────────────────────
                  Σ (borrow_j_USD)
```

For a single collateral / single debt position:

```
HF = (Collateral_USD × LiqThreshold) / Debt_USD
```

**Interpretation:**
- `HF > 1` → position is healthy; collateral (weighted by threshold) exceeds debt
- `HF = 1` → exactly at the liquidation boundary
- `HF < 1` → position is undercollateralized; **eligible for liquidation**

The health factor falls when:
- Collateral price drops (Collateral_USD decreases)
- Debt grows from interest accrual (Debt_USD increases over time)
- You borrow more against the same collateral

> Source: [Health Factor & Liquidations — Aave Docs](https://aave.com/help/borrowing/liquidations)

#### 6. Liquidation Mechanics

When `HF < 1`, any external address (a **liquidator**) can call `liquidationCall()` on Aave:

1. Liquidator repays up to `close_factor` × total debt (currently up to 50% if HF > 0.95; up to 100% if HF ≤ 0.95 or if position is very small)
2. Liquidator receives collateral worth `repaid_debt × (1 + liquidation_bonus)` at the oracle price
3. The position's HF recovers above 1 (ideally)

**Liquidation bonus examples (Aave V3 Ethereum):**
- wETH: 5% bonus (liquidator receives $105 of ETH per $100 of debt repaid)
- Volatile assets (e.g., historical YFI): up to 15%
- Aave DAO takes 10% *of* the liquidation bonus (so liquidator net ≈ 4.5% for ETH)

Liquidators are typically **bots** running 24/7, scanning for sub-1 health factors via subgraph queries or direct event monitoring, and executing via flash loans to need zero upfront capital.

#### 7. Interest Rate Model: The Kinked Curve

Both Aave and Compound use a **piecewise linear (kinked) interest rate model** parameterized by **utilization rate**:

```
U = Total Borrowed / Total Supplied
```

For stablecoins like USDC/DAI on Aave V3:
- **Optimal Utilization (U_opt):** 80–90% (varies per asset; USDC on Ethereum: ~93%)
- **Base Rate (R_base):** 0% (most assets)
- **Slope 1 (below kink):** 4% APY ramp from 0% to U_opt
- **Slope 2 (above kink):** 75%+ APY ramp above U_opt (very steep)

**Below the kink (U ≤ U_opt):**

```
Borrow Rate = R_base + R_slope1 × (U / U_opt)
```

**Above the kink (U > U_opt):**

```
Borrow Rate = R_base + R_slope1 + R_slope2 × [(U − U_opt) / (1 − U_opt)]
```

**Supply Rate (what lenders earn):**

```
Supply Rate = Borrow Rate × U × (1 − Reserve Factor)
```

where `Reserve Factor` is the protocol's cut (typically 10–20% of interest).

**Why the kink?** At 90% utilization, there's only 10% of assets available to withdraw. If demand spikes, the pool could be drained. The steep Slope 2 creates a powerful incentive: rates rise to 50%+ APY above the kink, instantly attracting more supply and discouraging new borrows until equilibrium is restored.

> Source: [The Interest Rate Model of Aave V3 and Compound V2 — RareSkills](https://rareskills.io/post/aave-interest-rate-model)

#### 8. Variable vs. Stable Rates

- **Variable rate:** Adjusts continuously with utilization. Most borrowers use this.
- **Stable rate:** Locked for a period; can be rebalanced by the protocol if conditions change dramatically. Less common; Aave V3 deprecated stable borrowing on many markets.

#### 9. Isolation Mode & E-Mode

**Isolation Mode:** New or volatile assets can be listed with a "debt ceiling" — total borrowing against them is capped at a dollar amount set by governance (e.g., a new volatile token may have a $5M debt ceiling). Protects the protocol from systemic exposure to unproven assets.

**E-Mode (Efficiency Mode):** When collateral and debt are in the *same correlated price category* (e.g., all ETH-pegged: ETH, wstETH, rETH), LTV rises dramatically — up to 97% LTV for stablecoin-to-stablecoin. This enables near-full capital efficiency for hedged positions.

> Source: [Aave V3 Efficiency & Isolation Modes — MetaGov/Rabbithole](https://metagov.rabbithole.gg/glossary-of-terms/defi/aave-v3-modes)

---

### Key Numbers & Facts (2025–2026)

- **Aave Peak TVL (2025):** $75 billion (highest ever for any DeFi protocol, exceeded in September 2025). Source: [Aave 2025 Year in Review](https://aave.com/blog/aave-2025-recap)
- **Aave TVL (year-end 2025):** $55 billion (+57% YoY). Source: [Aave 2025 Year in Review](https://aave.com/blog/aave-2025-recap)
- **Aave TVL (May 2026):** $14.49 billion (after market drawdown from April 2026 Kelp DAO hack impact). Source: [Aave Statistics 2026 — CoinLaw](https://coinlaw.io/aave-statistics/)
- **Aave DeFi TVL market share:** Grew from 17% → 29% through 2025. Source: [Aave 2025 Year in Review](https://aave.com/blog/aave-2025-recap)
- **Aave all-time assets supplied:** >$3 trillion. Source: [Aave 2025 Year in Review](https://aave.com/blog/aave-2025-recap)
- **Aave all-time loans created:** >$950 billion. Source: [Aave 2025 Year in Review](https://aave.com/blog/aave-2025-recap)
- **Aave active loan market share:** 61.5% of DeFi lending. Source: [Aave 2025 Year in Review](https://aave.com/blog/aave-2025-recap)
- **Aave 30-day fees (May 2026):** $73.36 million. Source: [CoinLaw Aave Statistics](https://coinlaw.io/aave-statistics/)
- **GHO stablecoin supply:** ~$584 million (May 2026). Source: [CoinLaw Aave Statistics](https://coinlaw.io/aave-statistics/)
- **wETH LTV (Aave v3 Ethereum):** 80% LTV, 82.5% liquidation threshold, 5% liquidation bonus.
- **Stablecoin E-Mode LTV:** up to 97% for correlated pairs. Source: [AAVE V3 Features — LeveX](https://levex.com/en/blog/aave-v3-features)
- **Protocol-wide utilization rate (May 2026):** 74.82%. Source: [CoinLaw Aave Statistics](https://coinlaw.io/aave-statistics/)
- **Aave liquidations in 2025:** $1.1B+ across 100,000+ events. Source: [Aave 2025 Year in Review](https://aave.com/blog/aave-2025-recap)
- **Oracle-triggered bad liquidation (March 2026):** ~$27M in wstETH liquidated due to CAPO misconfiguration; zero bad debt; all users compensated. Source: [Aave $27M Liquidation — InteractiveCrypto](https://www.interactivecrypto.com/defi-lending-platform-aave-sees-a-rare-27-million-liquidations-after-a-price-glitch-1773187561351)
- **Aave V3 operates on:** Ethereum, Arbitrum, Optimism, Avalanche, Base, Polygon, Gnosis, and ~21 total chains.
- **Compound V3 USDC optimal utilization (Ethereum):** 93%. Source: [Compound III Docs — Interest Rates](https://docs.compound.finance/interest-rates/)

---

### Worked Example: Deposit, Borrow, Health Factor, Liquidation

**Scenario:** You deposit $10,000 worth of ETH into Aave V3 (Ethereum mainnet). wETH liquidation threshold = 82.5%. You borrow $5,000 USDC.

**Step 1 — Compute initial Health Factor.**

```
HF = (Collateral_USD × LiqThreshold) / Debt_USD
   = ($10,000 × 0.825) / $5,000
   = $8,250 / $5,000
   = 1.65
```

You are well above 1.0 — the position is healthy.

**Step 2 — Your borrowing headroom vs. LTV.**

Max LTV = 80%, so maximum you could have borrowed = $10,000 × 0.80 = $8,000. You borrowed only $5,000, leaving $3,000 of unused borrow capacity.

**Step 3 — How far does ETH need to drop to trigger liquidation?**

Liquidation occurs when HF < 1:

```
HF < 1
(ETH_USD_new × 0.825) / $5,000 < 1
ETH_USD_new < $5,000 / 0.825
ETH_USD_new < $6,060.61
```

If ETH depreciates from $10,000 to below **$6,060** (a drop of ~39.4%), your position enters liquidation territory.

**Step 4 — Liquidation event (ETH drops to $5,500).**

```
HF = ($5,500 × 0.825) / $5,000 = $4,537.50 / $5,000 = 0.9075 < 1  → LIQUIDATABLE
```

Since HF < 0.95, up to 100% of debt can be liquidated.

A liquidation bot repays your entire $5,000 USDC debt and receives collateral worth:

```
Collateral seized = $5,000 × (1 + 0.05) = $5,250 worth of wETH
```

at the oracle price of $5,500/ETH:

```
ETH seized = $5,250 / $5,500 = 0.9545 ETH
```

Your remaining ETH collateral (you had $5,500/$5,500 = 1 ETH; minus 0.9545 ETH seized):

```
Remaining ETH = 1 ETH − 0.9545 ETH = 0.0455 ETH ≈ $250 at $5,500/ETH
```

You started with $10,000 of ETH. After full repayment and liquidation:
- Debt: gone ($5,000 repaid by liquidator)
- Collateral remaining: ~$250 (0.0455 ETH)
- Net position: $250 vs. the $5,000 you would have had if you'd just held ETH and not borrowed ($5,500 current value minus zero debt, net $5,500)

The **liquidation penalty** (5% bonus seized by liquidator) effectively cost you $250 on top of the market losses. That $250 is the direct cost of being liquidated.

**Step 5 — HF recovery after partial liquidation (if HF was between 0.95 and 1.0).**

If ETH had dropped to $6,200 (HF = 6,200 × 0.825 / 5,000 = 1.023 — just above 1 but let's say HF = 0.98, which is between 0.95 and 1.0), only 50% of debt can be liquidated in one call:

```
Debt repaid by liquidator: $5,000 × 50% = $2,500
Collateral seized: $2,500 × 1.05 = $2,625 worth of wETH

Remaining debt: $2,500
Remaining collateral: $6,200 − $2,625 = $3,575 (still in ETH terms ≈ original ETH minus seized)

New HF = ($3,575 × 0.825) / $2,500 = $2,949.38 / $2,500 = 1.180  ✓ healthy again
```

The partial liquidation restored solvency.

---

### Pitfalls / Risks / Nuances

1. **HF is computed in USD at oracle prices.** If the oracle is manipulated or stale, the protocol can trigger incorrect liquidations — or fail to liquidate when it should. The March 2026 CAPO incident on Aave ($27M in erroneous wstETH liquidations) is a real example. Source: [Oracle Failures — CCN](https://www.ccn.com/education/crypto/oracle-failures-could-trigger-cascading-defi-liquidations-redstone-co-founder-warns/)

2. **Variable rate risk.** In high-demand periods (market rally, token hype), borrow rates spike dramatically above the kink. A $10,000 borrow at 2% APR can suddenly cost 80% APR temporarily, accruing $22 of debt per day — silently eroding HF.

3. **Cascading liquidations.** A sharp market drop triggers simultaneous liquidations across thousands of positions. Liquidator bots compete for the same collateral via MEV, gas wars spike, and if liquidation bots fail to act fast enough (or are MEV-sandwiched), the protocol accumulates **bad debt** (uncollateralized loans). Aave has a Safety Module (staked AAVE) as a backstop, but it covers only ~1.3% of TVL.

4. **Isolation mode debt ceilings.** If you try to borrow beyond a ceiling on an isolated asset, the transaction reverts. This surprises new users.

5. **Interest accrues on debt, not just principal.** Borrow $5,000 at 5% APR and in one year you owe $5,250. If ETH doesn't rise to compensate, HF slowly erodes. Many users are liquidated not by a sudden crash but by slow interest accumulation over months.

6. **Liquidation bonus is a cost to the borrower, not just a reward to the liquidator.** That 5% is taken from your collateral. Getting liquidated is materially worse than choosing to repay your own debt.

---

### Misconceptions (Myth → Reality)

**Myth 1:** "I just supply assets for interest — I can't lose my deposit."

**Reality:** Supply APY is real, but your *aTokens* are claims on the protocol's reserves. If the protocol suffers bad debt (a major collateral crashes before liquidations complete), a portion of the Safety Module is slashed and potentially the underlying asset reserves are impaired. Additionally, smart contract exploits can drain pools — as seen in Compound's COMP distribution bug (2021) and various Euler Finance/Cream incidents. Source: [DeFi Risks — Gate Blog](https://www.gate.com/blog/defi-user-oracle-protection-guide-aave-lending-protocol-failures-liquidation-risks)

---

**Myth 2:** "My Health Factor is 1.5 — I'm totally safe from liquidation."

**Reality:** HF of 1.5 means collateral would need to drop ~33% to trigger liquidation — reasonable but not invulnerable in a crypto crash. In March 2020, ETH dropped 50%+ in 24 hours; in June 2022, ETH dropped 45% in a week. HF 1.5 with ETH collateral provides far less safety than HF 1.5 with USDC collateral (which almost never moves). Safety depends on collateral volatility, not just the number.

---

**Myth 3:** "Overcollateralization means the protocol can never have bad debt."

**Reality:** Overcollateralization provides a *buffer*, not a guarantee. If collateral crashes faster than liquidation bots can act (flash crash, oracle delay, network congestion), the collateral value can drop below the debt value before it is seized. This creates **bad debt** — loans that can never be fully repaid. Aave's Safety Module (staked AAVE, ~$184M) exists precisely for this scenario. The March 2026 wstETH incident showed even oracle *overprotection* mechanisms can misfire. Source: [Aave TVL Drop — Bloomingbit](https://en.bloomingbit.io/feed/news/110296)

---

### Visualization Ideas

1. **Health Factor Simulator:** User inputs collateral type, amount ($), LTV and liquidation threshold. Show:
   - Current HF (large number, green/yellow/red)
   - "Liquidation price" for collateral asset
   - A price slider: drag ETH price down and watch HF drop and the red zone appear
   - Real-time display of how much debt was repaid, how much collateral seized, and net position after liquidation

2. **Interest Rate Curve:** Interactive chart of borrow rate (y-axis) vs. utilization rate (x-axis, 0–100%). Show the kink clearly. Add a live "current utilization" marker that users can drag; rates update in real-time. Overlay supply rate on the same chart (always below borrow rate, converging as utilization → 100%).

3. **Protocol Cascade Simulation:** A simple diagram where multiple borrowers have health factors shown as bars. Drag a "market crash %" slider and watch bars turn red sequentially — showing how cascading liquidations work and why gas wars occur when many HFs hit <1 simultaneously.

---

### Quiz

**Q1:** You supply $20,000 ETH (liquidation threshold 82.5%) and $5,000 USDC (liquidation threshold 86%) and borrow $12,000 USDC. What is your Health Factor?

**A:**
```
Weighted collateral = ($20,000 × 0.825) + ($5,000 × 0.86)
                    = $16,500 + $4,300
                    = $20,800

HF = $20,800 / $12,000 = 1.733
```

Your position is healthy (HF > 1), with ETH collateral accounting for the larger weighted portion.

---

**Q2:** Why can't you just supply 1 USDC and borrow $100,000 USDC on Aave?

**A:** Aave enforces `borrow ≤ Σ(collateral × LTV)`. With 1 USDC as collateral at 77% LTV, max borrow = $0.77. The smart contract will revert with an insufficient-collateral error on any attempt to borrow more. There is no off-chain credit evaluation — the protocol is entirely governed by on-chain collateral ratios. This is why overcollateralization is fundamental to trustless, pseudonymous lending.

---

**Q3:** The borrow APR on USDC spikes from 3% to 120% overnight. How does this affect your Health Factor, and what should you do?

**A:** Your Health Factor is not immediately affected by the rate spike — HF depends on outstanding debt value vs. collateral value, and the rate change doesn't instantly increase debt. However, at 120% APR, your debt accrues at ~0.329% per *day* (120/365). After one month, a $10,000 debt becomes ~$10,990. This silently reduces your HF by ~9.9% over 30 days. You should: (1) check if repaying part of your debt or adding more collateral is cost-effective, (2) consider closing the position if the new rate makes it unprofitable, or (3) if Aave offers a stable rate option, evaluate switching. Ignoring the spike and walking away is the dangerous choice — debt compounds until your position is liquidated.

---

### Sources

- [Health Factor & Liquidations — Aave Official](https://aave.com/help/borrowing/liquidations)
- [Aave FAQ](https://aave.com/faq)
- [Aave 2025 Year in Review](https://aave.com/blog/aave-2025-recap)
- [Aave Statistics 2026: TVL, V3 Share, LTV Ratios — CoinLaw](https://coinlaw.io/aave-statistics/)
- [Aave V3 Overview — Official Documentation](https://aave.com/docs/aave-v3/overview)
- [Aave V3 Risk Parameter Methodology — Chaos Labs](https://chaoslabs.xyz/resources/chaos_aave_risk_param_methodology.pdf)
- [The Interest Rate Model of Aave V3 and Compound V2 — RareSkills](https://rareskills.io/post/aave-interest-rate-model)
- [Compound III Docs — Interest Rates](https://docs.compound.finance/interest-rates/)
- [Aave V3 Efficiency & Isolation Modes — MetaGov/Rabbithole](https://metagov.rabbithole.gg/glossary-of-terms/defi/aave-v3-modes)
- [AAVE V3 Features: Portal, E-Mode and Cross-Chain Lending — LeveX](https://levex.com/en/blog/aave-v3-features)
- [Aave V3 vs V4: What Changed and Why It Matters — Eco Support](https://eco.com/support/en/articles/14800886-aave-v3-vs-v4-what-changed-and-why-it-matters)
- [Aave V4 Liquidation Engine — Aave Blog](https://aave.com/blog/aave-v4-liquidations)
- [Performing Liquidations on the Aave Protocol — Amberdata](https://blog.amberdata.io/performing-liquidations-on-the-aave-defi-lending-protocol)
- [Aave Health Factor Calculator — Medium (@dipruv)](https://medium.com/@dipruv/health-factors-63f424d9b91)
- [How AAVE Liquidation Works — Gate Web3 Wiki](https://web3.gate.com/crypto-wiki/article/how-aave-liquidation-works-must-know-for-defi-lenders-20260111)
- [Aave $27M Oracle Liquidation Incident — InteractiveCrypto](https://www.interactivecrypto.com/defi-lending-platform-aave-sees-a-rare-27-million-liquidations-after-a-price-glitch-1773187561351)
- [Oracle Failures Could Trigger Cascading DeFi Liquidations — CCN (RedStone Co-Founder)](https://www.ccn.com/education/crypto/oracle-failures-could-trigger-cascading-defi-liquidations-redstone-co-founder-warns/)
- [DeFi User Oracle Protection Guide — Gate Blog](https://www.gate.com/blog/defi-user-oracle-protection-guide-aave-lending-protocol-failures-liquidation-risks)
- [Aave TVL Drop After Kelp DAO Hack — Bloomingbit](https://en.bloomingbit.io/feed/news/110296)
- [Aave Tokenization (aTokens) — Official Docs](https://aave.com/docs/aave-v3/aptos/smart-contracts/tokenization)
- [How Aave Calculates Interest Rates — Medium (Ancilar)](https://medium.com/@ancilartech/how-aave-calculates-interest-rates-a-deep-dive-into-defis-dynamic-rate-engine-23e75c5f1819)
- [Best DeFi Lending Protocols 2026 — Eco Support](https://eco.com/support/en/articles/14800882-best-defi-lending-protocols-2026-tvl-rates-risk)
- [DeFi Protocols for Loanable Funds: Interest Rates (arXiv 2006.13922)](https://arxiv.org/pdf/2006.13922)

---

*Last researched: June 2026. DeFi parameters change frequently via governance. Always verify current LTV, liquidation thresholds, and fee tiers on the official Aave/Compound interfaces before making decisions.*
