/* Chapter 1 — Why DeFi exists */
COURSE.push({
  num:1, id:'why-defi', level:'beginner', icon:'🏦',
  title:'Why DeFi exists',
  lead:'Before the how, the why. What money systems actually do for us, where they quietly fail people, and what the word "decentralized" really buys you.',
  est:'10 min',
  html:

  `<p>Picture this. It is your cousin’s birthday and they live in another country. You want to send them <b>$200</b>. So you go to your bank, fill out a form proving who you are, and hand over the money. Your bank then tells another bank, which tells another bank, which <i>maybe</i> tells your cousin’s bank to credit the cash — in two to five business days, minus $25–$50 in fees. Several middlemen each take a slice just for keeping records in private notebooks you are not allowed to see. And if any one of them goes under (remember 2008?), your money can simply vanish.</p>`+

  eli5(`Now imagine that instead of passing a note down a chain of secretive hall monitors, your message is written on a giant <b>whiteboard in the school hallway</b>. Anyone can check that it arrived. Nobody can secretly erase it. And there is no monitor skimming $25 off the top. <b>DeFi is the whiteboard.</b> The "rules of the bank" are just a public program that thousands of computers run identically — no company in the middle, open 24/7, the same for everyone.`)+

  h2('The five jobs of money')+
  `<p>"Finance" sounds vast, but almost everything it does falls into five buckets. DeFi’s whole project is to rebuild each one with open-source software instead of licensed institutions.</p>`+
  dtable(
    ['What we need','Traditional finance','DeFi version'],
    [
      ['Payments','Wires, Visa, PayPal','Stablecoin transfers (~$0.001, ~12s)'],
      ['Saving &amp; lending','Savings accounts, bank loans','Aave, Compound (code-set rates)'],
      ['Trading','NYSE, Nasdaq, Forex','Uniswap, Curve (automated markets)'],
      ['Custody','Bank vaults, brokerages','Self-custody wallets (you hold the keys)'],
      ['Insurance','AIG, Lloyd’s','Nexus Mutual, on-chain cover pools']
    ]
  )+

  h2('Where traditional finance quietly fails')+
  `<p>The friction above is not a bug they forgot to fix — it is the business model. Layers of intermediaries each collect rent. That has real human cost:</p>`+
  stats([
    {v:'1.3B', l:'adults with no bank account', n:'World Bank Global Findex 2025. ~530M of them already own a smartphone.'},
    {v:'4–10%', l:'cost of a small cross-border transfer', n:'Bank fee + FX spread + receiving fee on a $200–$500 remittance.'},
    {v:'T+1', l:'days to settle a US stock trade', n:'Improved from T+2 in 2024 — still not instant, by design.'},
    {v:'$300B', l:'stablecoins in circulation (2025)', n:'The dollar, ported onto open networks. Up ~49% in a year.'}
  ])+

  h3('A real example: sending $500 from New York to Lagos')+
  example(
    `<p><b>The traditional way.</b> Alice wires $500 to her mother. Her bank sends a SWIFT message that hops through correspondent banks; somewhere along the way USD becomes Nigerian naira at a rate marked up 3–4%. Three days later it arrives. Alice paid ~$45 in wire fees and lost ~$18 to the FX spread — <b>about 12.6% gone</b>.</p>`+
    `<p><b>The DeFi way.</b> Alice converts $500 into the USDC stablecoin and sends it to her mother’s wallet address. It settles in ~15 seconds for a fraction of a cent on a Layer-2 network. Her mother swaps it to naira locally. Total friction for a tech-savvy user: <b>under 1%</b>.</p>`+
    `<p class="muted" style="font-size:13.5px">The catch: the "last mile" — turning cash into crypto and back — still has fees and ID checks. DeFi removes the <i>middle</i>, not yet the edges.</p>`
  )+

  h2('So what does "decentralized" actually mean?')+
  eli5(`Think of a normal arcade machine versus a game running on thousands of computers at once. With the arcade machine, the owner can change the rules, switch it off, ban you, or pocket your tokens. With the networked game, the rules live <i>inside the game itself</i>, copied identically across thousands of machines. No single owner can rewrite them or kick you out, because everyone else’s copy would reject the change. A DeFi protocol is that networked game — except the "game" is a bank, an exchange, or a lending desk.`)+
  `<p>Concretely, that buys you six properties. These words will come up constantly, so meet them now:</p>`+
  cards([
    {ico:'🔓', h:'Permissionless', p:'Any wallet can call any public function. No application, no gatekeeper deciding you’re allowed in.'},
    {ico:'🔑', h:'Non-custodial', p:'Your private keys never leave your device. The contract enforces rules; it doesn’t "hold your account".'},
    {ico:'🔍', h:'Transparent', p:'Every line of contract code and every transaction is public and permanent. Verify, don’t trust.'},
    {ico:'🧱', h:'Composable', p:'Protocols snap together like Lego. One transaction can touch five of them with no API keys or deals.'},
    {ico:'🤖', h:'Programmable', p:'Interest curves, liquidations, fees, votes — all encoded as logic that runs exactly as written.'},
    {ico:'🌍', h:'Global & 24/7', p:'No market hours, no bank holidays. Ethereum mainnet has never had a full outage since 2015.'}
  ])+
  tech(`"Non-custodial" has a precise meaning. On a centralized exchange, <i>they</i> hold the private key and you hold an IOU in their database — which can be frozen, hacked, or exit-scammed (see FTX, 2022). In DeFi, a smart contract like a Uniswap pool holds pooled funds, but <i>your</i> share is just a balance recorded on-chain against an address only your key controls. The flip side: lose that key and there is no "forgot password" — the funds are gone forever. Self-custody trades counterparty risk for key-management responsibility.`)+

  h2('Money Legos: the superpower called composability')+
  `<p>Because every protocol speaks the same token standards, one transaction can chain them together — and either <b>every step succeeds or the whole thing is undone</b>. That atomic, all-or-nothing property enables things that are physically impossible in traditional finance. The wildest example is a <b>flash loan</b>: borrow millions with zero collateral, as long as you pay it back in the same transaction.</p>`+
  flow(['Borrow 1,000,000 USDC',{l:'Buy ETH on DEX A',k:'accent'},'→',{l:'Sell ETH on DEX B',k:'accent'},'→',{l:'Repay loan + fee',k:'green'},'→',{l:'Keep the profit',k:'green'}], 'A flash-loan arbitrage — all in one atomic transaction. If the last step can’t repay the loan, the entire sequence reverts as if it never happened.')+
  info(`You can’t do this in a bank. There is no concept of a multi-step operation that automatically un-happens if any step fails. We’ll dissect flash loans (and how attackers abuse them) in Chapter 14.`)+

  h2('A two-minute history')+
  `<p>DeFi didn’t appear fully formed. It grew like the early internet: first a way to move value, then programmability, then an explosion of apps, a mania, a brutal crash, and a slow maturing.</p>`+
  dtable(
    ['When','What happened','Why it mattered'],
    [
      ['2009','Bitcoin’s genesis block','Decentralized digital money — but not programmable.'],
      ['2015','Ethereum launches','A shared computer: now finance could be <i>code</i>.'],
      ['2017','MakerDAO &amp; DAI','First decentralized, over-collateralized stablecoin.'],
      ['2018','Uniswap V1','The automated market maker — no order book needed.'],
      ['Jun 2020','Compound emits COMP','"DeFi Summer" begins; yield farming mania ignites.'],
      ['Nov 2021','TVL peaks at $178B','The top of the speculative bubble.'],
      ['May 2022','Terra/UST collapses','$40B+ erased in days; algorithmic stablecoins exposed.'],
      ['2024–26','ETFs, RWAs, ~$130B TVL','Institutions arrive; risk stays very real.']
    ]
  )+

  h2('The DeFi stack')+
  `<p>It helps to picture DeFi as layers, each trusting the one below it. A front-end website can be blocked without breaking the protocol underneath — the deeper you go, the harder it is to censor or stop.</p>`+
  `<div class="diagram reveal"><div style="display:grid;gap:8px">`+
    `<div class="node accent" style="width:100%">5 · Interface — wallets, app front-ends, aggregators (1inch)</div>`+
    `<div class="node" style="width:100%">4 · Aggregation — yield optimizers (Yearn), bridges, solvers</div>`+
    `<div class="node" style="width:100%">3 · Applications — Aave, Uniswap, Curve, dYdX</div>`+
    `<div class="node" style="width:100%">2 · Primitives — stablecoins, oracles, token standards</div>`+
    `<div class="node green" style="width:100%">1 · Settlement — Ethereum &amp; Layer-2s</div>`+
    `<div class="node green" style="width:100%">0 · Consensus — validators agreeing on one history</div>`+
  `</div><div class="cap">Each layer is only as trustworthy as the layers beneath it.</div></div>`+

  h2('The honest tradeoffs')+
  warn(`DeFi is genuinely powerful <i>and</i> genuinely dangerous. Smart contracts have bugs that execute perfectly while draining funds. Prices swing violently. Scams are everywhere — roughly <b>$2–4B</b> is lost to hacks and exploits in a bad year. "Audited" does not mean "safe": Euler Finance lost $197M in 2023 despite audits. We’ll spend all of Chapter 16 on staying alive.`)+
  myth([
    {myth:'"DeFi protocols have no owners or admins."', reality:'Most have governance tokens or multisig keys that can upgrade or pause contracts. True immutability (early Uniswap) is rare. Decentralization is a spectrum, not a switch.'},
    {myth:'"Non-custodial means perfectly safe."', reality:'It removes counterparty risk but adds key-management risk. Lose your seed phrase and there is no support line — the money is permanently unreachable.'},
    {myth:'"It’s unregulated, so anything goes."', reality:'Front-ends get geo-blocked, OFAC has sanctioned contract addresses, and the EU’s MiCA rules apply to token issuers. The "wild west" is fencing up fast.'}
  ])+

  callout('tip','The one idea to carry forward',`If you remember nothing else: <b>DeFi replaces trusted intermediaries with transparent code running on a network nobody owns.</b> That swaps one set of risks (a bank failing, freezing, or skimming you) for another (your own key security, and bugs in the code). Everything else in this course is detail on that trade.`)+

  quiz('q-why-defi', [
    {q:'A $200 international wire costs $40 in fees. Roughly how does that compare to a typical Uniswap swap fee on $200?',
     opts:['About the same','~10× cheaper on-chain','~40–200× cheaper on-chain','On-chain is more expensive'],
     a:2, e:'A 0.05–0.30% swap fee is about $0.10–$0.60 on $200 — versus $40. The structural difference is enormous because fees go to network participants, not layers of intermediaries.'},
    {q:'Why can a zero-collateral flash loan exist in DeFi but not at a bank?',
     opts:['Banks are just slow to adopt it','Because DeFi transactions are atomic — all steps succeed or all revert','Because crypto has no rules','Because the loan is secretly collateralized'],
     a:1, e:'Atomicity means a multi-step transaction automatically undoes itself if any step fails, so the lender is never actually at risk. Traditional systems have no equivalent.'},
    {q:'What does "non-custodial" actually trade away?',
     opts:['Nothing — it’s strictly better','Counterparty risk, in exchange for key-management responsibility','Speed, in exchange for safety','Privacy, in exchange for transparency'],
     a:1, e:'You no longer trust a custodian who could freeze or lose your funds — but if you lose your private key, there is no recovery. The responsibility moves to you.'}
  ])
});
