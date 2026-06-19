/* Chapter 10 — Yield, staking & restaking */
COURSE.push({
  num:10, id:'yield', level:'intermediate', icon:'🌾',
  title:'Yield, staking & restaking',
  lead:'"Earn 20% APY!" — but where does that money actually come from, and what are you risking to get it? This chapter teaches you to tell real, sustainable yield from the kind that quietly evaporates.',
  est:'13 min',
  html:

  `<p>"Yield" just means a return on putting your assets to work. You’ve already met two honest sources: <b>trading fees</b> (LPing, Ch.8) and <b>interest</b> (lending, Ch.9). But DeFi yield gets exotic fast, and a huge number of people lose money chasing big percentages without asking the only question that matters: <b>where is this yield coming from, and is it sustainable?</b> Let’s build the tools to answer that.</p>`+

  h2('APR vs APY: the compounding engine')+
  eli5(`<b>APR</b> is the simple advertised rate — 20% a year. <b>APY</b> is what you actually earn once you keep <i>re-investing</i> your earnings, so you earn returns on your returns. The more often you compound, the bigger the gap. A 20% APR compounded daily becomes a ~22.1% APY; a 100% APR compounded daily balloons to ~171% APY. Compounding is the closest thing finance has to magic — and it works against you on debt, too.`)+
  formula('APY = (1 + APR/n)ⁿ − 1', 'n = number of compounding periods per year. As n grows, APY approaches eᴬᴾᴿ − 1.')+
  `<p>See the effect for yourself — push the compounding frequency up and watch the curve bend away from simple interest:</p>`+
  widget('apy', {})+

  h2('Where yield actually comes from')+
  `<p>This is the single most important distinction in DeFi investing — there are really only two sources of yield, and telling them apart is everything:</p>`+
  callout('tip','Real yield (sustainable)',`Paid from <b>genuine revenue</b> — trading fees, borrowing interest, staking rewards, MEV. Someone is actually paying for a service, so it can last. Usually modest: single digits to low double digits. This is the yield you want.`)+
  warn(`The other kind is <b>inflationary emissions</b>: a protocol prints its own new governance token to hand to you as "yield". That headline 400% APY is paid in a token that’s being diluted into existence — if its price falls faster than you earn, your real return is <b>negative</b>. A 400% APY where the token drops 80% leaves you down in dollars. Many "DeFi yields" of 2020–2021 were exactly this: musical chairs paid in freshly printed tokens.`)+
  dtable(
    ['Ask yourself…','Healthy sign','Red flag'],
    [
      ['Where does the yield come from?','Fees / interest others pay','Newly printed tokens'],
      ['What is it paid in?','Stablecoins or blue-chip assets','A volatile token only this app issues'],
      ['How big is it?','Plausible (2–15%)','"Guaranteed" 100%+'],
      ['What’s the catch?','Disclosed risks (IL, smart-contract)','"No risk, just deposit!"']
    ]
  )+

  h2('Liquidity mining: bootstrapping with tokens')+
  `<p>Emissions aren’t always a scam — they’re often a legitimate launch tactic called <b>liquidity mining</b>. A new protocol prints its governance token to reward early users, attracting liquidity it couldn’t buy otherwise. Compound kicked off "DeFi Summer" this way in June 2020 by distributing <b>COMP</b>. The trick is recognizing when the music is genuinely funding growth versus simply paying old investors with new ones’ deposits.</p>`+

  h2('Staking: getting paid to secure the chain')+
  eli5(`Remember Proof of Stake from Chapter 2? Validators lock up ETH as a good-behavior deposit and, in return, the network pays them for proposing and checking blocks. That payment is <b>staking yield</b> — and unlike printed tokens, it’s real (it comes from new issuance + transaction tips for doing actual work). The catch is <b>slashing</b>: misbehave or go offline badly and the network destroys part of your stake.`)+
  stats([
    {v:'32 ETH', l:'to run your own validator', n:'Or pool smaller amounts via staking services.'},
    {v:'~3%', l:'typical ETH staking yield (2025)', n:'Modest and real — base issuance plus transaction tips (MEV).'},
    {v:'~32%', l:'of all ETH is staked', n:'Tens of millions of ETH locked, securing tens of billions in value.'}
  ])+

  h2('Liquid staking: have your cake and eat it')+
  `<p>Staked ETH is normally locked — you can’t use it. <b>Liquid staking</b> fixes that: deposit ETH with <b>Lido</b> and receive <b>stETH</b>, a token representing your staked ETH plus rewards. You earn staking yield <i>and</i> can use stETH across DeFi (as collateral, in pools, etc.). Lido alone holds tens of billions in staked ETH, making stETH one of DeFi’s most important assets.</p>`+

  h2('Restaking: yield towers and stacked risk')+
  `<p>The frontier — and a cautionary tale about leverage. <b>Restaking</b> (pioneered by <b>EigenLayer</b>) lets you take your already-staked ETH and "re-use" it to secure <i>additional</i> services for extra yield. Sounds like free money: same capital, more rewards.</p>`+
  danger(`But every layer adds <b>slashing risk on top of slashing risk</b>. You’re no longer exposed to one set of penalties — you’re exposed to all of them at once, stacked. One bad event in any service you’re securing can wipe out years of accumulated yield in a single slash. When restaking’s slashing went live in 2025, capital fled and EigenLayer’s TVL repriced sharply as people recognized the layered risk — before recovering as the market grew more comfortable with the model. The general lesson: each layer of "extra yield" usually means another layer of risk you might not see until it bites.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"A higher APY is simply a better deal."', reality:'APY tells you nothing about risk or sustainability. A 1000% APY paid in a collapsing token is a worse deal than 4% in stablecoins. Always trace the source.'},
    {myth:'"Staking is risk-free passive income."', reality:'It’s lower-risk, not risk-free: slashing, validator downtime, smart-contract bugs in liquid-staking tokens, and stETH temporarily trading below ETH have all happened.'},
    {myth:'"Restaking is just bonus yield on idle assets."', reality:'It’s leverage on your security deposit. The extra yield is compensation for stacked, correlated slashing risk — not a free lunch.'}
  ])+

  callout('tip','Carry this forward',`Yield = return for putting assets to work. Distinguish <b>real yield</b> (fees, interest, staking — sustainable) from <b>emissions</b> (printed tokens — often a mirage). Compounding (APY) magnifies returns; layering (restaking) magnifies risk. The discipline is always the same: <b>trace where the money comes from.</b> That wraps the intermediate core — next we go advanced, starting with who actually controls these protocols: <b>DAOs and governance</b>.`)+

  quiz('q-yield', [
    {q:'A pool advertises 400% APY, paid in its own freshly-minted token. What’s the key risk?',
     opts:['Gas fees eat the yield','The token is being inflated/diluted — if its price falls faster than you earn, your real return is negative','APY is always fake','Nothing, it’s guaranteed'],
     a:1, e:'Emissions-based yield is paid in newly printed tokens. High APY means little if that token’s value collapses faster than you accrue it.'},
    {q:'What is the main risk of staking ETH?',
     opts:['There is none','Slashing — the network can destroy part of your stake for misbehavior or downtime','Your ETH expires','Gas fees'],
     a:1, e:'Staking yield is real, but validators put their deposit at risk: slashing penalizes faults and bad downtime. Liquid-staking tokens add smart-contract risk on top.'},
    {q:'Why is restaking riskier than plain staking?',
     opts:['It uses more gas','It re-uses your security deposit to back extra services, stacking multiple slashing risks at once','It’s actually safer','It can’t be slashed'],
     a:1, e:'Restaking layers additional slashing exposures onto the same capital. One bad event in any secured service can wipe out accumulated yield — leverage on your stake.'}
  ])
});
