/* Chapter 6 — Stablecoins (and how they break) */
COURSE.push({
  num:6, id:'stablecoins', level:'intermediate', icon:'💵',
  title:'Stablecoins (and how they break)',
  lead:'Crypto is wildly volatile — terrible for paying rent or pricing a loan. Stablecoins are the fix: tokens engineered to hold a steady $1. They are the dollars of DeFi, and understanding how they keep (and lose) their peg is essential.',
  est:'12 min',
  html:

  `<p>You can’t run a lending market or pay someone in an asset that swings 10% before lunch. DeFi needed a stable unit of account, so it built one: the <b>stablecoin</b>, a token designed to stay pegged to $1. Today they’re the backbone of the whole system — over <b>$320 billion</b> in circulation. But "designed to stay at $1" and "actually stays at $1" are different promises, and the gap between them has produced some of crypto’s biggest disasters.</p>`+

  h2('Three ways to build a stable dollar')+
  `<p>Every stablecoin answers one question — "why should this token be worth exactly $1?" — in one of three ways:</p>`+
  cards([
    {ico:'🏦', h:'Fiat-backed', p:'For every token, a real dollar sits in a bank. USDC, USDT. Simple and sturdy — but you must trust the issuer’s reserves.'},
    {ico:'⚙️', h:'Crypto-backed', p:'Locked-up crypto (worth more than $1) backs each token. DAI. Decentralized, but needs over-collateralization.'},
    {ico:'🎲', h:'Algorithmic', p:'Code and incentives try to hold the peg with little or no collateral. Elegant on paper, historically fragile. UST.'}
  ])+

  h2('Fiat-backed: USDC and USDT')+
  eli5(`Imagine a coat-check. You hand over a real dollar and get a numbered ticket. The ticket is worth exactly $1 because you can always redeem it for the dollar in the back room. USDC and USDT are those tickets: the issuer (Circle, Tether) holds cash and short-term US treasuries in reserve, and promises 1 token = 1 redeemable dollar.`)+
  `<p>This is the simplest and largest category. The trade-off is <b>trust and centralization</b>: you’re trusting the issuer actually holds the reserves (they publish attestations), and the issuer can <b>freeze</b> specific addresses if compelled by law. There’s also bank risk — the reserves sit in real banks.</p>`+
  example(
    `<b>The USDC depeg of March 2023.</b> Circle held about $3.3B of USDC’s reserves at Silicon Valley Bank. When SVB collapsed over a weekend, markets panicked that the cash was stuck — and USDC briefly fell to about <b>$0.87</b>. Once the US government guaranteed SVB deposits, USDC snapped back to $1 within ~72 hours. The lesson: even a "fully backed" stablecoin inherits the risk of the banks holding its reserves.`)+

  h2('Crypto-backed: how DAI stays up')+
  eli5(`Think of a <b>pawn shop</b>. You leave a $150 guitar and the shop lends you $100 cash. Because the guitar is worth more than the loan, the shop is safe even if the guitar’s value dips. DAI works the same way: you lock up, say, $150 of ETH into a vault and the system lets you mint $100 of DAI. The DAI is "backed" by collateral worth more than the DAI itself.`)+
  `<p>This <b>over-collateralization</b> is the price of decentralization: with no credit checks and anonymous users, the only safety is requiring more collateral than you borrow. If your collateral falls too close to your debt, the system <b>liquidates</b> it — sells the ETH to repay the DAI — keeping every DAI fully backed. (That liquidation machinery is exactly Chapter 9.)</p>`+
  flow([{l:'Lock $150 ETH',k:'green'},'→',{l:'Mint $100 DAI',k:'accent'},'→','Use the DAI','→',{l:'Repay to unlock ETH',k:'green'}], 'Over-collateralized minting: the locked ETH is always worth more than the DAI created against it.')+

  info(`One honest caveat: DAI today also accepts <b>USDC</b> as part of its collateral, so the "decentralized" stablecoin carries partial exposure to Circle’s centralization — a fair critique of its purity.`)+
  h2('Algorithmic — and the $40B UST collapse')+
  `<p>The third design tries to hold $1 with clever incentives instead of hard collateral. The most infamous, <b>TerraUSD (UST)</b>, was paired with a sister token, LUNA, by an arbitrage rule: you could always burn $1 of LUNA to mint 1 UST, and vice-versa. When UST traded below $1, arbitrageurs would buy cheap UST and redeem it for $1 of LUNA, supposedly pushing it back to peg.</p>`+
  danger(`In May 2022, confidence cracked and the rule turned lethal. As UST slipped below $1, people raced to redeem it for LUNA — minting <b>enormous</b> amounts of new LUNA and crashing its price. Cheaper LUNA meant the "backing" for UST evaporated, so UST fell further, so more LUNA was minted… a <b>death spiral</b>. LUNA’s supply exploded from ~346 million to <b>6.5 trillion</b> tokens in under 72 hours; roughly <b>$40–60 billion</b> evaporated, taking down lenders and funds — Three Arrows Capital, Celsius, and Voyager among them. Algorithmic stablecoins with no hard collateral floor share this structural fragility — it has happened repeatedly (Iron Finance, Basis Cash).`)+

  h2('Even "boring" stablecoins carry risk')+
  dtable(
    ['Design','Main strength','Main risk'],
    [
      ['Fiat-backed (USDC/USDT)','Simple, deep liquidity','Issuer trust, freezes, bank exposure'],
      ['Crypto-backed (DAI)','Decentralized, transparent','Collateral crashes, liquidation cascades'],
      ['Algorithmic (UST†)','Capital-efficient in theory','Reflexive death-spiral — proven fatal']
    ]
  )+
  `<p class="muted" style="font-size:13px">† Pure algorithmic stablecoins are largely discredited after UST. Most "stable" value today is fiat- or crypto-backed.</p>`+
  info(`<b>Regulators have noticed.</b> The US <b>GENIUS Act</b> (signed July 17, 2025) requires <b>payment</b> stablecoin issuers to hold 100% high-quality reserves (cash / short T-bills) with monthly disclosure — and pointedly does not bless purely algorithmic designs. The EU’s <b>MiCA</b> framework imposes similar reserve and licensing rules and even caps the volume of large non-euro stablecoins. The era of "trust us, it’s backed" is ending.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"A stablecoin is just digital cash, totally safe."', reality:'It’s a claim on something — reserves, collateral, or an algorithm. Its safety is exactly the safety of that backing, which can and has failed.'},
    {myth:'"USDT and DAI are basically the same thing."', reality:'USDT is one company holding off-chain reserves (centralized). DAI is minted on-chain against crypto collateral (decentralized). Different trust models, different failure modes.'},
    {myth:'"UST failed because of a hack."', reality:'No hack — the design worked exactly as written. The mint/burn mechanism itself produced the death spiral once confidence broke. The flaw was structural, not a bug.'}
  ])+

  callout('tip','Carry this forward',`Stablecoins answer "why $1?" with reserves (fiat-backed), over-collateralization (crypto-backed), or incentives (algorithmic — historically the dangerous one). Always ask <b>what backs this token, and what happens if that backing wobbles?</b> Armed with a stable unit, we can finally build the most iconic DeFi machine of all: the decentralized exchange.`)+

  quiz('q-stablecoins', [
    {q:'What makes DAI different from USDC?',
     opts:['DAI is backed by a company’s bank reserves','DAI is minted on-chain against over-collateralized crypto; USDC is backed by off-chain fiat reserves','They are identical','DAI is algorithmic with no backing'],
     a:1, e:'USDC is centralized and fiat-backed; DAI is decentralized, minted by locking crypto worth more than the DAI created. Different trust models entirely.'},
    {q:'Why did UST collapse in May 2022?',
     opts:['Its smart contract was hacked','Its mint/burn link to LUNA created a self-reinforcing death spiral once confidence broke','Circle’s bank failed','Regulators shut it down'],
     a:1, e:'No hack — the algorithmic mechanism worked as designed. Redeeming UST minted floods of LUNA, crashing LUNA, destroying UST’s backing, in a reflexive spiral that wiped out ~$40B+.'},
    {q:'The March 2023 USDC depeg to ~$0.87 was caused by…',
     opts:['A bug in the USDC contract','Fear that ~$3.3B of reserves were stuck in the failing Silicon Valley Bank','Too many people minting DAI','An algorithmic failure'],
     a:1, e:'Even a fully fiat-backed stablecoin inherits the risk of the banks holding its reserves. USDC recovered once SVB deposits were guaranteed.'}
  ])
});
