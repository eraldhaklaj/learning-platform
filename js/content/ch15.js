/* Chapter 15 — Perps & derivatives */
COURSE.push({
  num:15, id:'derivatives', level:'advanced', icon:'📊',
  title:'Perps & derivatives',
  lead:'Derivatives are bets on price without owning the asset. In DeFi the superstar is the "perpetual future" — leveraged, never-expiring, and kept honest by an ingenious little payment called the funding rate. Powerful, popular, and the fastest way to get liquidated.',
  est:'12 min',
  html:

  `<p>So far you’ve <i>held</i> assets — swapped them, pooled them, lent them. <b>Derivatives</b> let you bet on an asset’s price <b>without owning it</b>, usually with leverage. They’re the highest-volume corner of crypto, and DeFi’s breakout product here is the <b>perpetual future</b> ("perp"). Let’s unpack why it’s so clever and so dangerous.</p>`+

  h2('Perpetual futures: a bet that never expires')+
  eli5(`A normal futures contract is a bet on a price with an expiry date. A <b>perpetual</b> future strips out the expiry — it’s a never-ending bet. You post some <b>margin</b> (collateral) and control a much larger position with leverage: put down $500 at 20× and you’re trading a $10,000 position. If price moves your way, gains are multiplied. If it moves against you, losses are multiplied too — and once your losses approach your margin, you’re <b>liquidated</b> and the position is force-closed.`)+

  h2('The funding rate: the genius that keeps perps honest')+
  `<p>There’s a problem with a never-expiring contract: what stops its price drifting away from the real ("spot") price of ETH? The answer is the <b>funding rate</b> — a small periodic payment exchanged directly between longs and shorts (typically every 1–8 hours).</p>`+
  eli5(`Think of it as a self-correcting tax on crowding. If too many people are betting <b>up</b> (perp price drifts above spot), longs must <b>pay</b> shorts a funding fee — which makes being long expensive and nudges the crowd back. If too many bet down, shorts pay longs. The payment constantly pulls the perp’s price back toward the real spot price, with no expiry needed.`)+
  formula('funding payment = position size × funding rate', 'A 0.01%/hour rate on a $10,000 long costs ~$1/hour — small, but it compounds and can swing strongly in trending markets.')+

  h2('Leverage and liquidation, up close')+
  `<p>Leverage is a double-edged sword and the math is unforgiving: at <b>20×</b>, a mere <b>~5% adverse move wipes out your entire margin</b> (about 4.5% once you include the maintenance-margin buffer). The higher the leverage, the thinner the cushion. See exactly where you’d get liquidated:</p>`+
  widget('perp', {})+
  warn(`This is why leverage is the fastest way to lose money in crypto. At 20×, ordinary daily volatility can liquidate you before your thesis ever plays out. The overwhelming majority of retail perp traders lose over time, paying fees, funding, and liquidations along the way. Treat high leverage as what it is: a way to be <i>right about direction and still get wiped out by noise</i>.`)+

  h2('Where perps live on-chain')+
  `<p>Building perps on-chain is hard — you need fast prices and deep liquidity. Three approaches dominate:</p>`+
  cards([
    {ico:'🏊', h:'GMX (pool model)', p:'Traders trade against isolated liquidity pools — LPs are the counterparty — with execution priced by oracles. No order book, no slippage.'},
    {ico:'📚', h:'dYdX (order book)', p:'A classic order book matching engine, run as its own dedicated app-chain for speed.'},
    {ico:'⚡', h:'Hyperliquid (on-chain CLOB)', p:'A fully on-chain central limit order book that took off in 2024–25, capturing the majority of on-chain perp volume with CEX-like speed.'}
  ])+
  info(`Perps are the headline, but derivatives go further: <b>options</b> (the right, not obligation, to buy/sell at a price — protocols like Lyra), and <b>synthetics</b> (tokens that track the price of stocks, gold, or forex, e.g. Synthetix). Same theme throughout: gain exposure to a price without holding the underlying asset.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"Perps track spot because an oracle forces them to."', reality:'Oracles supply reference prices, but it’s the <b>funding rate</b> — payments between longs and shorts — that economically tethers the perp to spot without any expiry.'},
    {myth:'"Higher leverage just means higher returns."', reality:'It equally multiplies losses and shrinks your liquidation cushion. At 20×, a ~5% move against you is a total loss. Leverage magnifies risk first, returns second.'},
    {myth:'"Funding is a fee paid to the exchange."', reality:'Funding is exchanged between traders (longs ↔ shorts), not paid to the protocol. It’s a balancing mechanism, not revenue.'}
  ])+

  callout('tip','Carry this forward',`Perpetual futures are leveraged, never-expiring bets kept near spot by the <b>funding rate</b> (longs and shorts paying each other). Leverage multiplies losses and liquidation risk far more than it helps — at 20×, ~5% against you is game over. Options and synthetics extend the same "exposure without ownership" idea. You’ve now seen the whole machine. Time for the most important chapter of all: <b>how not to get rekt</b>.`)+

  quiz('q-derivatives', [
    {q:'What keeps a perpetual future’s price tethered to the real spot price?',
     opts:['It expires and settles','The funding rate — periodic payments between longs and shorts','The protocol manually adjusts it','Nothing, it floats freely'],
     a:1, e:'With no expiry to force convergence, the funding rate does the job: when one side is crowded, it pays the other, economically pulling the perp price back toward spot.'},
    {q:'At 20× leverage, roughly how big an adverse price move liquidates you?',
     opts:['About 50%','About 20%','About 5%','About 1%'],
     a:2, e:'Leverage L means roughly a 1/L adverse move wipes your margin. At 20×, that’s about 5% (a touch less once maintenance margin is included) — ordinary daily volatility for crypto.'},
    {q:'Funding payments flow…',
     opts:['From traders to the protocol','Between longs and shorts, depending on which side is crowded','From the protocol to traders','To validators'],
     a:1, e:'Funding is exchanged directly between the two sides of the trade to balance demand — it’s a tethering mechanism, not a fee to the venue.'}
  ])
});
