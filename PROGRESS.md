# DeFi Tutorial — Build Progress Tracker

Goal: A comprehensive, beautiful, interactive, **offline** (no backend, localStorage only) DeFi tutorial — beginner → intermediate → advanced. ELI12 analogies + technical depth. Animated, visualized, self-paced.

## Phase checklist

- [ ] **P0 Setup & recon** — dirs, toolchain, Playwright (DONE)
- [ ] **P1 Deep research** — 8 parallel agents across ~16 DeFi topics; verified facts + analogies + numbers + sources
- [ ] **P2 Design system & shell** — index.html shell, styles.css (theme tokens, dark/light), app.js skeleton; verify loads
- [ ] **P3 Content authoring** — content.js chapters (rich HTML, SVG/CSS diagrams)
- [ ] **P4 Interactive widgets** — AMM x*y=k sim, impermanent-loss calc, lending health-factor, yield/APY calc, gas viz, animated swap & lending flows, quizzes, glossary, search
- [ ] **P5 Verify** — Playwright: load every chapter, screenshot, console-error check, test nav/widgets/localStorage/responsive
- [ ] **P6 Review & polish loop** — accuracy, pedagogy, UX, a11y, code; fix; re-verify; repeat until satisfied

## Chapter map (target)
1. Why DeFi exists (TradFi pain → decentralization)
2. Blockchain fundamentals
3. Ethereum, the EVM, gas & transactions
4. Wallets, keys & account abstraction
5. Tokens (ERC-20, approvals, NFTs)
6. Stablecoins (and how they break)
7. DEXs & AMMs (x*y=k)
8. Liquidity pools & impermanent loss
9. Lending & borrowing (health factor, liquidations)
10. Yield farming, staking, LSTs & restaking
11. Governance & DAOs
12. Oracles
13. Layer 2s, rollups & bridges
14. Flash loans & MEV
15. Derivatives & perps
16. Risks, security & staying safe (+ regulation/tax overview)

## Safety measures / anti-loop rules
- Every phase verified before moving on; no rework loop > 2 passes without re-scoping.
- Playwright check after each major build chunk (catch JS errors early).
- Keep a single source of truth for content (content.js) and design tokens (CSS vars).
- If a widget is risky, ship a static fallback first, enhance after.

## Status log
- 2026-06-19: P0 done (Node 22, npx playwright 1.61, chromium-1217 cached, Chrome present). Launching P1 research.
- 2026-06-19: P1 research — 8 agents wrote research/01..08 (~6,000 lines, ~500 sources total). 
- 2026-06-19: P2/P4 done — design system (styles.css), shell (index.html), engine (app.js), helpers (helpers.js), widgets (widgets.js: amm/il/health/apy/quiz). All 17 chapter files scaffolded.
- 2026-06-19: P5 engine verify PASSED via Playwright — 17 TOC links, all 4 sims live + math matches research (AMM $1,813.22, IL -5.72%@2x, APY 21.94%), quiz, search, theme, mobile, localStorage. ZERO console errors. Fixed reveal timing for above-the-fold.
- 2026-06-19: P3 DONE — all 16 chapters + landing authored from research (ELI12 + technical, callouts, tables, diagrams, quizzes). 9 widgets total (amm/il/health/apy/gas/perp/hasher/quiz).
- 2026-06-19: P5 full verify PASSED — all 17 chapters render, all 7 sim widgets correct (IL -13.4%@3x, APY 22.13% daily, perp liq -3.5%@25x, health 1.64), ZERO console errors. README.md added.
- 2026-06-19: P6 review loop — launched 8 parallel reviewers (7 content accuracy vs research + 1 UX/code/a11y). Collecting findings to batch-apply.
  - Pending fixes (ch03): gas limit 37.3M→~36M, add ±12.5%/block base-fee note, refresh "typical fee" stat to 2026 reality, EIP-7702 footnote.
  - Pending fixes (ch04): address = Keccak-256 of 64-byte uncompressed pubkey; add EIP-7702; BIP-39 passphrase; soften social-recovery claim.
  - Pending fixes (ch05): ERC-20 return types + Transfer/Approval events + decimals optional; fix fungibility sentence.
  - Pending fixes (ch06): GENIUS "payment stablecoin" + date; UST "under 72h"/346M; soften FTX link (name 3AC/Celsius/Voyager); DAI USDC-collateral caveat; $300B→$320B+.
- 2026-06-19: P6 COMPLETE — all 8 reviews returned. Math + all quizzes verified correct by reviewers. Applied ~50 fixes:
  - Content accuracy: ch01 (hack $/transfer cost), ch02 ($60B staked), ch03 (gas 36M/±12.5%/fee), ch04 (Keccak/64-byte addr, EIP-7702, passphrase), ch05 (ERC-20 return types + events + decimals-optional), ch06 (GENIUS scope, UST 72h, FTX/3AC, DAI-USDC caveat, $320B), ch07 (price-impact =, 0.25% fee), ch08 (perfect symmetry), ch09 (LTV vs threshold, close factor, Aave $), ch10 (real-yield, EigenLayer recovery, MEV), ch11 (precise Beanstalk mechanics), ch12 (bZx scale, median), ch13 (Wormhole $320M, Poly cause, 80-90%, $1.75B), ch14 (sandwich gap), ch15 (4.5% liq, GMX v2, funding), ch16 (hack-total range, MiCA/DeFi scope, Euler returned).
  - Code/UX/a11y: back-button (pushState), resize-listener leak fix (amm/il/apy), COURSE-empty guard, crumb-label guard, glossary innerHTML→DOM + focusout, search aria-modal/inert/role + esc, perp/health divide guards, hasher async-race guard, canvas offsetWidth + font var, removed invalid preconnect.
  - Enhancement: course-completion celebration (toast + confetti).
- FINAL VERIFY (Playwright): ALL 17 chapters render, all 9 widgets correct (IL -13.4%@3x, perp liq -3.5%@25x, hasher survives fast-typing), back/forward nav works, completion 94→100% fires celebration, ZERO console errors. README.md written. DONE.

## P7 — Self-driven UX/DeFi review loop (2026-06-19)
Drove the real site in Playwright across mobile(390)/tablet(820)/desktop(1440); programmatic overflow audit on every chapter + visual screenshot review as DeFi-expert and UX-expert. Found & fixed:
- **CRITICAL (mobile):** `.app` grid `1fr` column blew out to ~600–700px on EVERY chapter (the topbar's `white-space:nowrap` breadcrumb inflated the track's auto-minimum) → whole page rendered zoomed-out/tiny on phones. Fix: `minmax(0,1fr)` on app grid + `.steps` + `.w-grid`; made breadcrumb shrinkable (`overflow:hidden`, `min-width:0`); hide breadcrumb level text on mobile. Overflow ~280px → 0.
- Inline `<code>` `white-space:nowrap` overflowed tokens chapter by 25px → `overflow-wrap:anywhere` + `.prose{overflow-wrap:break-word}`. → 0.
- **Reveal fragility:** IntersectionObserver could miss elements on fast scroll, leaving `.reveal` content permanently hidden (13 hidden/chapter after fast scroll). Replaced with bulletproof scroll-driven `revealInView()` (top<0.96vh on scroll/resize). Verified 0 hidden after scroll on all 12 checked chapters.
- **DeFi accuracy:** AMM widget "price impact" was the spot-price MOVE (17.3%) not execution impact; inconsistent with taught Δx/(x+Δx)≈9%. Fixed calc to |eff−spot|/spot (now 9.34%) + clarified ch07 example (effective vs marginal price).
- Polish: clamped verbose search-result snippets to 2 lines.
- RE-VERIFIED: overflow audit = 0 on all 3 viewports; full regression (widgets/nav/back-forward/celebration) = ZERO console errors. All green.
