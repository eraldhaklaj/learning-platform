/* Chapter 16 — Risks, security & staying safe (capstone) */
COURSE.push({
  num:16, id:'security', level:'advanced', icon:'🛡️',
  title:'Risks, security & staying safe',
  lead:'The most important chapter in this whole guide. Everything you’ve learned is useless if your funds get drained. This is the practical, no-hype survival manual — the patterns behind the billions that vanish each year, and exactly how to not be a statistic.',
  est:'14 min',
  html:

  `<p>We’ve celebrated what DeFi can do. Now the hard truth: this is one of the most adversarial environments on the internet. There is no fraud department, no chargebacks, no "undo". When funds leave your wallet, they are <b>gone</b>. The good news is that the vast majority of losses come from a <i>small number of repeating patterns</i> — and once you can recognize them, you’ve eliminated most of your risk. Let’s make you hard to rob.</p>`+

  h2('The four ways you lose money')+
  cards([
    {ico:'🐛', h:'1. Smart-contract risk', p:'A bug in the protocol’s code is exploited and the pooled funds drain. You did nothing wrong — the code did.'},
    {ico:'📉', h:'2. Market & liquidation risk', p:'Prices move, leverage liquidates you, impermanent loss bites, a stablecoin depegs. The math we’ve studied, working against you.'},
    {ico:'🎣', h:'3. Scams & social engineering', p:'You are tricked into signing something or sending funds. This is where most <i>individual</i> losses actually happen.'},
    {ico:'🙈', h:'4. Your own mistakes', p:'Lost seed phrase, wrong address, sent to a contract, fell for fake support. Irreversible and self-inflicted.'}
  ])+
  info(`Notice categories 3 and 4 are about <b>you</b>, not the protocol. Headlines focus on million-dollar contract hacks, but for ordinary users, <b>phishing and self-inflicted mistakes drain far more wallets</b> than exotic exploits. The best security spend is your own habits.`)+

  h2('Smart-contract risk & the limits of audits')+
  `<p>Smart contracts are immutable and hold pooled money — a permanent, well-funded target. A single logic bug can be catastrophic. The original sin is <b>The DAO hack (2016)</b>, a "reentrancy" bug where an attacker repeatedly re-entered a withdraw function before balances updated, draining ~$60M and forcing the Ethereum fork that created ETH and ETC.</p>`+
  warn(`<b>An audit is not a safety guarantee.</b> Audits reduce risk but routinely miss bugs — <b>Euler Finance lost $197M in 2023 despite multiple audits</b> (the funds were later returned after negotiations — a rare exception you should never count on). Treat "audited" as "someone looked", not "safe". Better signals: how long has it run with large funds at stake (the "Lindy" test), is there a bug bounty, is the code immutable or upgradeable, and who holds the admin keys?`)+

  h2('Scams & social engineering — the threat aimed at you')+
  `<p>This is the category most likely to actually hurt <i>you</i>, so spend real attention here. Modern wallet drainers rarely "hack" anything — they <b>get you to authorize the theft yourself</b>.</p>`+
  danger(`<b>The signature drainer.</b> A fake site (often a "claim your airdrop!" page reached via a phishing link, hacked Discord, or lookalike URL) asks you to sign something. It looks like a harmless "connect" or "login", but you’re actually signing an ERC-20 <b>approve</b> or a gasless <b>Permit/Permit2</b> that grants the attacker permission to move your tokens. Moments later your wallet is emptied — and because <i>you</i> signed it, it’s irreversible. Drainers steal hundreds of millions a year this way. <b>Read what you sign.</b> A "login" should never request token spending permission.`)+
  dtable(
    ['Scam','How it works','Tell'],
    [
      ['Approval drainer','You sign a malicious approve/permit','A "login" asking to spend tokens'],
      ['Fake airdrop','"Claim" page that requests signatures/seed','Unsolicited tokens, urgency, hype links'],
      ['Honeypot token','You can buy but code blocks selling','Price only goes up; no one can sell'],
      ['Rug pull','Team drains liquidity and vanishes','Anon team, locked-but-not, instant hype'],
      ['Fake support / impersonation','"Support" DMs you to "verify" your wallet','Real support never DMs or asks for seed']
    ]
  )+

  h2('The damage, by the numbers')+
  stats([
    {v:'$1.7–3.8B', l:'stolen per year (recent years)', n:'A large, uneven toll: 2022 topped $3.8B, 2023 was ~$1.7B, 2025 surged again.'},
    {v:'$1.5B', l:'single largest hack: Bybit (2025)', n:'Attributed to North Korea’s Lazarus Group — a key-management compromise.'},
    {v:'~$0', l:'recovered in most drainer thefts', n:'No chargebacks. Prevention is the only real protection.'}
  ])+

  h2('Your survival checklist')+
  `<p>Read these once, internalize them, and you’ll dodge the overwhelming majority of losses. Tap to expand each:</p>`+
  accordion([
    {q:'🔑 Protect your seed phrase like your life savings', a:'Never type it into any website or app after setup. Never store it digitally (no photos, cloud, notes, password managers tied to email). Write it on paper or steel, offline, ideally in two locations. Anyone who sees it owns everything.'},
    {q:'🧊 Use a hardware wallet for real money', a:'A Ledger/Trezor keeps your key on an offline chip and makes you physically confirm each transaction. It won’t stop you from approving a malicious tx, but it stops remote key theft cold.'},
    {q:'👛 Compartmentalize: use multiple wallets', a:'Keep a "vault" wallet (hardware, holds savings, rarely signs) separate from a "hot" wallet (small balance, used for daily aping into apps). If the hot wallet gets drained, your savings are untouched.'},
    {q:'✍️ Read every signature before approving', a:'Check the site URL letter-by-letter (bookmarks beat search results and links). Understand what you’re signing — a swap, an approve, a permit. If a "login" wants spending permission, stop.'},
    {q:'♻️ Revoke stale approvals regularly', a:'Use a tool like revoke.cash to review and cancel old token approvals. Approve only the amount you need, not "unlimited", when you can.'},
    {q:'🔍 Vet a protocol before depositing', a:'How long has it operated with large TVL? Audited (by whom)? Immutable or upgradeable, and who controls upgrade keys? Anonymous team is a yellow flag. If yields look impossible, they are.'},
    {q:'🚫 Assume "too good to be true" is a trap', a:'Guaranteed high returns, "double your ETH" giveaways, urgent claim windows, DMs from "support" — these are scams 100% of the time. Slow down; urgency is the scammer’s main weapon.'}
  ])+

  h2('Taxes & regulation (educational — not advice)')+
  `<p>A brief, high-level map so nothing surprises you. <b>This is not legal or tax advice</b> — rules vary by country and change fast; consult a professional.</p>`+
  dtable(
    ['Jurisdiction','High-level gist'],
    [
      ['US (IRS)','Crypto is treated as property. Selling, swapping, or spending it is a taxable event; you owe on gains. Even a token-to-token swap can be taxable.'],
      ['EU (MiCA)','A framework licensing crypto service providers and stablecoin issuers (with reserve/disclosure rules). Note: fully decentralized DeFi protocols are largely outside its current scope — it mainly targets centralized intermediaries.'],
      ['Everywhere','Keep records. On-chain activity is permanent and increasingly tracked by tax authorities and analytics firms.']
    ]
  )+
  '<div class="disclaimer"><b>Final disclaimer.</b> This entire guide is educational. Nothing in it is financial, investment, legal, or tax advice, or a recommendation to buy, use, or interact with any asset or protocol. DeFi carries real risk of total loss. Do your own research, verify everything independently, and never risk more than you can afford to lose.</div>'+

  h2('🎓 You made it')+
  `<p>Take a second — you went from "what even is a blockchain" to flash loans, MEV, oracle attacks, and survival tactics. That’s genuinely the full arc of DeFi. Here’s the whole machine in one breath:</p>`+
  `<p><b>Blockchains</b> are shared, tamper-evident ledgers; <b>Ethereum</b> makes them programmable; <b>wallets</b> are your keys; <b>tokens</b> and <b>stablecoins</b> are the assets; <b>DEXs</b> (x·y=k) let you trade, <b>liquidity pools</b> let you earn fees (minus impermanent loss), <b>lending</b> lets you borrow against collateral (mind the health factor), and <b>yield</b> comes from fees or emissions (know which). On the advanced tier, <b>DAOs</b> govern, <b>oracles</b> feed prices, <b>Layer 2s</b> scale and <b>bridges</b> connect (and get hacked), <b>flash loans + MEV</b> exploit atomicity, and <b>perps</b> add leverage. Tying it all together: <b>guard your keys, read what you sign, and respect the risks.</b></p>`+
  tip(`Where to go next: pick one concept that intrigued you and go one level deeper — read the actual Uniswap/Aave docs, explore a real transaction on a block explorer, or (with a tiny throwaway amount on a cheap Layer-2) try a swap yourself and watch everything you learned happen on-chain. Reading builds intuition; doing cements it. Revisit any chapter anytime — your progress is saved right here in your browser.`)+

  quiz('q-security', [
    {q:'For an ordinary user, what causes the most losses?',
     opts:['Exotic smart-contract bugs','Phishing / signing malicious approvals and self-inflicted mistakes','Validator downtime','Gas fees'],
     a:1, e:'Headlines feature contract hacks, but individuals lose far more to drainers, phishing signatures, and errors. Your habits are your main defense.'},
    {q:'A site says "Connect & sign to claim your airdrop." The signature is an ERC-20 approve/permit. What should you do?',
     opts:['Sign it — it’s just a login','Refuse — a login should never request token spending permission; this is a drainer','Sign with a hardware wallet to be safe','Send a small amount first'],
     a:1, e:'Signing an approve/permit grants spending power over your tokens. A legitimate login never needs that. This is the classic drainer; signing it is irreversible.'},
    {q:'What does "audited" tell you about a protocol?',
     opts:['It is guaranteed safe','Someone reviewed the code, which reduces but does not eliminate risk','It has insurance','Its team is identified'],
     a:1, e:'Audits help but miss bugs — Euler lost $197M despite audits. Combine audit status with track record, bug bounties, immutability, and admin-key analysis.'}
  ])
});
