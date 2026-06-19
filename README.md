# DeFi Decoded — an interactive, offline DeFi tutorial

A comprehensive, illustrated, **beginner → advanced** field guide to Decentralized Finance.
Built as a single static web app: **no backend, no build step, no tracking.** Your progress
saves to your browser's `localStorage`. Works fully offline.

> Education only — **not financial, legal, or tax advice.** DeFi carries real risk of total loss.

---

## How to open it

Just open **`index.html`** in any modern browser (Chrome, Edge, Safari, Firefox):

```bash
open index.html        # macOS
# or double-click index.html in your file manager
```

No server needed — it runs straight from the file system. (If your browser is strict about
`file://`, you can optionally serve it: `python3 -m http.server` then visit the printed URL.)

## What's inside

- **17 sections** (a welcome page + 16 chapters) across three levels: Beginner, Intermediate, Advanced.
- **Analogy-first teaching:** every concept opens with a plain "explain it like I'm 12" picture,
  then layers in real technical depth (formulas, Solidity, mechanisms) for engineers.
- **9 live, interactive widgets** you can poke:
  - `x·y=k` AMM swap simulator (drag the trade, watch price impact)
  - Impermanent-loss explorer (with the exact IL curve)
  - Borrow health-factor & liquidation simulator
  - APR→APY compounding visualizer
  - Gas-fee calculator
  - Leverage / perp liquidation calculator
  - A **real** in-browser SHA-256 avalanche demo
  - Quizzes at the end of every chapter
- **Quality-of-life:** dark/light theme, full-text search (press `/`), keyboard nav
  (`←`/`→` between chapters), reading-progress bar, per-chapter completion tracking,
  glossary tooltips, and a responsive mobile layout with a drawer menu.

## Chapter map

**Beginner** — 1. Why DeFi exists · 2. How blockchains work · 3. Ethereum, gas & the world computer · 4. Wallets, keys & account abstraction

**Intermediate** — 5. Tokens (ERC-20, approvals, NFTs) · 6. Stablecoins · 7. DEXs & AMMs (x·y=k) · 8. Liquidity & impermanent loss · 9. Lending & liquidations · 10. Yield, staking & restaking

**Advanced** — 11. DAOs & governance · 12. Oracles · 13. Layer 2s & bridges · 14. Flash loans & MEV · 15. Perps & derivatives · 16. Risks, security & staying safe

## Project structure

```
index.html            # app shell + script includes
css/styles.css        # design system (dark/light themes, components)
js/helpers.js         # HTML component builders + course registry
js/widgets.js         # interactive widget logic (AMM, IL, health, APY, gas, perp, hasher, quiz)
js/app.js             # engine: routing, progress, localStorage, theme, search, glossary
js/content/ch00..16.js# one file per chapter (content as composed HTML)
research/             # the source research the content was built from (8 deep-dive notes, ~500 sources)
```

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `/` | Open search |
| `←` / `→` | Previous / next chapter |
| `t` | Toggle dark/light theme |
| `Esc` | Close search |

## Deploy to Netlify

This is a **static site with no build step**, so deploying is trivial. `netlify.toml`
already declares `publish = "."` and an empty build command, so Netlify auto-detects everything.

### Option A — GitHub → Netlify (recommended; auto-deploys on every push)
1. Create an empty repo at <https://github.com/new> (e.g. `defi-decoded`) — no README/license.
2. Push this repo:
   ```bash
   git remote add origin https://github.com/<your-username>/defi-decoded.git
   git push -u origin main
   ```
   (Have the GitHub CLI? `gh repo create defi-decoded --public --source=. --push` does steps 1–2 in one go.)
3. On Netlify: **Add new site → Import an existing project → GitHub →** pick the repo.
   - Build command: *(leave blank)* · Publish directory: `.` (already in `netlify.toml`).
4. Deploy. Every future `git push` redeploys automatically.

### Option B — Drag & drop (no GitHub needed)
Open <https://app.netlify.com/drop> and drag this folder onto the page.

### Option C — Netlify CLI
```bash
npm i -g netlify-cli
netlify deploy --prod --dir=.
```

### Local preview
```bash
npm run dev     # serves at http://localhost:8000  (uses `npx serve`, no install needed)
```
…or just double-click `index.html` — it runs straight from the file system, no server required.

---

*Built with deep research verified against 2025–2026 sources (see `research/`).*
