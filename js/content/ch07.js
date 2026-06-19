/* Chapter 7 — DEXs & AMMs: the x·y=k machine */
COURSE.push({
  num:7, id:'dex', level:'intermediate', icon:'🔁',
  title:'DEXs & AMMs: the x·y=k machine',
  lead:'How do you trade one token for another with no broker, no order book, and no one on the other side of the trade? With a magic vending machine governed by one tiny equation. This is the most beautiful idea in DeFi — and you can play with it live.',
  est:'14 min',
  html:

  `<p>On a normal exchange, every trade needs a matching buyer and seller — an <b>order book</b>. That works great on fast company servers, but on a blockchain (where every update costs gas and takes ~12 seconds) maintaining a live order book is painfully expensive. So DeFi invented something different: the <b>Automated Market Maker</b> (AMM). Instead of matching people, you trade against a <b>pool</b> of tokens, and a formula sets the price automatically.</p>`+

  h2('The magic vending machine')+
  eli5(`Picture a vending machine with two columns: ETH on the left, USDC on the right. There’s no shopkeeper. A rule decides prices all by itself: <b>the machine always keeps the product of the two columns constant</b>. Take ETH out, and ETH becomes scarcer in the machine, so each remaining ETH gets pricier — automatically. Put ETH in, and it gets cheaper. The machine never runs out and never needs a human. That self-balancing rule is the whole trick.`)+

  h2('The one equation: x · y = k')+
  `<p>Let <b>x</b> = ETH in the pool and <b>y</b> = USDC in the pool. The AMM enforces:</p>`+
  formula('x · y = k   (constant)', 'The current price of ETH is simply y / x — the ratio of the two reserves.')+
  `<p>When you swap, you add to one side and remove from the other, but the product <b>k</b> must stay the same. That single constraint determines exactly how much you get. Let’s do real numbers.</p>`+
  example(
    `<b>Pool:</b> 10 ETH and 20,000 USDC, so k = 10 × 20,000 = <b>200,000</b>. Current price = 20,000 / 10 = <b>$2,000/ETH</b>.<br><br>`+
    `You sell <b>1 ETH</b> into the pool. Now x = 11 ETH. To keep k constant, y must become 200,000 / 11 = 18,181.82 USDC. So the pool gives you the difference: 20,000 − 18,181.82 = <b>1,818.18 USDC</b>.<br><br>`+
    `Notice your <i>effective</i> price was $1,818 per ETH, not the $2,000 you saw quoted — a <b>~9% price impact</b> (the gap between the spot price and what you actually got). Meanwhile the pool’s marginal price slid further, to 18,181.82 / 11 = <b>$1,653/ETH</b>, ready for the next trader. This is the heart of how AMMs work: the more you trade, the worse your fill.`)+
  `<p>Don’t just read it — <b>feel</b> it. Drag the trade size and watch the dot slide along the curve, the price bend, and your output shrink as you trade bigger:</p>`+
  widget('amm', { x:10, y:20000, xs:'ETH' })+

  h2('Price impact, slippage & the fee')+
  `<p>The bigger your trade relative to the pool, the more you move the price against yourself. The intuition is captured by a clean formula:</p>`+
  formula('price impact = Δx / (x + Δx)', 'Trade 1 ETH into a 10 ETH pool → 1/11 ≈ 9.1% impact. Trade 0.01 ETH → 0.01/10.01 ≈ 0.1%.')+
  cards([
    {ico:'📉', h:'Price impact', p:'The price change your own trade causes. Inherent to the math, and bigger in small pools.'},
    {ico:'🎯', h:'Slippage tolerance', p:'A safety setting: "reject my trade if the price moved more than X% before it executed." Protects you from front-running.'},
    {ico:'💧', h:'Deeper pools = better prices', p:'A 1 ETH trade barely dents a 10,000 ETH pool. Liquidity depth is everything for big trades.'}
  ])+
  tech(`Every swap charges a fee (classically <b>0.30%</b>; Uniswap v2 LPs moved to 0.25% after the Dec 2025 "UNIfication" vote) that stays in the pool, so <b>k actually grows a tiny bit each trade</b>. In our example the fee nudges k from 200,000 to ~200,055 — that sliver is the income paid to the people who supplied the pool’s liquidity. Hold that thought: in Chapter 8 you become one of those people.`)+

  h2('Arbitrage keeps the price honest')+
  `<p>If a pool’s price drifts from the wider market — say the pool says ETH is $1,950 while everywhere else it’s $2,000 — an <b>arbitrageur</b> instantly buys the cheap ETH from the pool until the prices match, pocketing the difference. This is constant and automatic: thousands of bots keep every pool’s price glued to the real market, with no central price feed required. The "wrong" prices you create by trading are corrected within seconds.</p>`+

  h2('Uniswap v3: concentrated liquidity')+
  `<p>The basic x·y=k pool spreads liquidity across <b>every</b> price from zero to infinity — but almost all trading happens near the current price, so most of that capital sits idle. <b>Uniswap v3</b> (2021) let liquidity providers concentrate their funds within a chosen price <b>range</b>. The payoff is staggering capital efficiency:</p>`+
  stats([
    {v:'~4,000×', l:'max capital efficiency vs v2', n:'Concentrating into a tight range provides the same trading depth with a fraction of the capital.'},
    {v:'$25M ≈ $5B', l:'v3 vs v2 depth for stables', n:'$25M concentrated in the $0.99–$1.01 range matches ~$5B of old-style v2 liquidity.'},
    {v:'4 tiers', l:'fee options (0.01–1.00%)', n:'Stable pairs use low fees; exotic pairs use higher ones.'}
  ])+
  warn(`Concentration has a catch: if the price leaves your chosen range, your position stops earning fees and ends up entirely in the "losing" asset until price returns. Higher efficiency, higher attention required — and amplified impermanent loss, which we’ll quantify next chapter. <b>Uniswap v4</b> (2025) pushes further with a single "singleton" contract and <b>hooks</b> (custom plug-in logic on every swap), but the x·y=k intuition still underlies it all.`)+

  h2('Different curves for different jobs')+
  `<p>The constant-product curve is general-purpose, but it’s wasteful for assets that <i>should</i> trade near 1:1, like two stablecoins. <b>Curve</b>’s StableSwap uses a flatter curve that gives tiny slippage near the peg:</p>`+
  dtable(
    ['Swap $500K USDC → USDT in a $10M pool','You receive','Price impact'],
    [
      ['Uniswap-style x·y=k','~454,545 USDT','9.1% 😱'],
      ['Curve StableSwap','~499,748 USDT','0.05% 🎯']
    ]
  )+
  info(`So AMMs aren’t one-size-fits-all: <b>Curve</b> for pegged/correlated assets, <b>Uniswap</b> for everything else, <b>Balancer</b> for custom multi-asset weighted pools (like an on-chain index fund). Same core idea — a formula replacing the order book — tuned for different shapes of risk.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"The pool price is fixed until someone updates it."', reality:'Price is computed live from the reserves (y/x) and moves with every single trade. No oracle or admin sets it.'},
    {myth:'"I’ll get the displayed price for any size trade."', reality:'You get the average price along the curve, which worsens with size (price impact). Big trades in shallow pools can be brutal.'},
    {myth:'"AMMs need a price feed to know what ETH is worth."', reality:'They don’t — arbitrageurs import the real-world price by trading against any mispriced pool until it matches the market.'}
  ])+

  callout('tip','Carry this forward',`A decentralized exchange replaces the order book with a <b>pool + a formula</b>. For the classic AMM that formula is <b>x·y=k</b>: every trade keeps the product constant, which is exactly what creates price impact. Fees feed the liquidity providers. Speaking of whom — let’s go behind the counter and become the vending machine ourselves, and meet its sneaky cost: <b>impermanent loss</b>.`)+

  quiz('q-dex', [
    {q:'A pool holds 10 ETH and 20,000 USDC (k = 200,000). You sell 1 ETH. Roughly how much USDC do you receive?',
     opts:['Exactly 2,000','About 1,818','About 2,200','About 1,653'],
     a:1, e:'New ETH reserve = 11, so USDC must drop to 200,000/11 = 18,181.82. You receive the 1,818.18 difference — less than $2,000 because your trade moved the price.'},
    {q:'Why do large trades get worse prices in an AMM?',
     opts:['The exchange charges more for big orders','They move the reserve ratio, and price = y/x shifts against you (price impact)','Validators tax big trades','It’s random'],
     a:1, e:'Price impact ≈ Δx/(x+Δx). The more you add to one side, the more the ratio — and thus price — moves against you. Deeper pools reduce this.'},
    {q:'What keeps an AMM pool’s price aligned with the real market without any oracle?',
     opts:['A central admin updates it','Arbitrageurs trade against any mispricing until it matches','It’s hard-coded daily','Nothing — pools drift freely'],
     a:1, e:'Arbitrage is the invisible hand: any deviation is instantly profitable to correct, so bots keep pool prices glued to the broader market.'}
  ])
});
