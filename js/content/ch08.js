/* Chapter 8 — Liquidity pools & impermanent loss */
COURSE.push({
  num:8, id:'liquidity', level:'intermediate', icon:'⚖️',
  title:'Liquidity pools & impermanent loss',
  lead:'Last chapter you traded against the vending machine. Now you become it. Supplying liquidity earns you a cut of every trade — but it hides a counter-intuitive cost with a great name: impermanent loss. We’ll make it concrete enough to feel.',
  est:'13 min',
  html:

  `<p>Every AMM pool needs someone to stock it with tokens. Those people are <b>liquidity providers</b> (LPs), and in exchange for supplying the pool they earn a share of the <b>trading fees</b> (the 0.30% from last chapter). It sounds like free money — deposit tokens, collect fees forever. The reality has a twist that trips up almost everyone, so let’s build the full picture.</p>`+

  h2('Becoming a liquidity provider')+
  eli5(`You stock the vending machine. To do it you must add <b>both</b> columns in equal value — say $2,000 of ETH and $2,000 of USDC. In return you get a <b>receipt</b> (an "LP token") that says "you own 1% of this pool." Every time someone trades, the 0.30% fee is added to the pool, so your 1% slice slowly grows. Cash in your receipt later and you withdraw your share — including the fees it earned.`)+
  flow([{l:'Deposit ETH + USDC',k:'green'},'→',{l:'Receive LP token (your share)',k:'accent'},'→','Earn 0.30% of every trade','→',{l:'Burn LP token to withdraw',k:'green'}], 'The LP token is a claim on a percentage of the pool — it grows in value as fees accrue.')+

  h2('The catch: impermanent loss')+
  eli5(`Here’s the twist. The pool is always rebalancing to keep x·y=k, which means <b>it automatically sells whichever asset is going up and buys whichever is going down</b>. If ETH moons, the pool keeps selling your ETH on the way up — so you end up with <i>less</i> ETH than if you’d simply held. The gap between "value if you’d just held your tokens" and "value of your LP position" is <b>impermanent loss</b> (IL). The machine is, in effect, a slightly-too-eager profit-taker on your behalf.`)+

  h2('The math, made concrete')+
  example(
    `You deposit <b>1 ETH + 2,000 USDC</b> when ETH = $2,000 (a $4,000 position). Now ETH doubles to <b>$4,000</b>.<br><br>`+
    `<b>If you’d just HODL’d:</b> your 1 ETH is now $4,000 + your 2,000 USDC = <b>$6,000</b>.<br><br>`+
    `<b>As an LP:</b> the pool rebalanced (k stays constant, price = $4,000) to <b>0.7071 ETH + 2,828.43 USDC</b>. Value = 0.7071 × 4,000 + 2,828.43 = <b>$5,656.85</b>.<br><br>`+
    `You’re down <b>$343.15</b> versus holding — about <b>−5.72%</b>. That’s impermanent loss. The pool sold some of your ETH as it rose, so you captured less of the upside.`)+
  `<p>Amazingly, for a 50/50 pool this depends only on the <i>price ratio</i> p (new ÷ old), not the dollar amounts. The closed form:</p>`+
  formula('IL = 2·√p / (1 + p) − 1', 'p = (new price ÷ old price). At p = 2 (price doubles): 2·√2 / 3 − 1 ≈ −0.0572 = −5.72%.')+
  dtable(
    ['Price change','Impermanent loss'],
    [
      ['1.25×','−0.6%'],['1.5×','−2.0%'],['2×','−5.7%'],['3×','−13.4%'],['4×','−20.0%'],['5×','−25.5%'],['10×','−42.5%']
    ], [1])+
  `<p>Notice it’s <b>perfectly symmetric</b> — a price halving hurts exactly as much as a doubling (IL(p) = IL(1/p)) — and it’s <b>always a loss</b> relative to holding, accelerating as the price diverges. Explore the whole curve:</p>`+
  widget('il', {})+

  h2('Why "impermanent"?')+
  info(`It’s called <i>impermanent</i> because the loss only exists on paper while prices are diverged — if ETH falls back to your entry price, the gap closes to zero. It becomes <b>permanent only when you withdraw</b> at a diverged price. So IL is really "the cost of having rebalanced", realized at exit.`)+

  h2('Fees vs IL: when is providing liquidity worth it?')+
  `<p>LPing is a bet: <b>fees earned</b> must outweigh <b>impermanent loss</b>. Fees grow with trading volume; IL grows with price divergence. So LPs do best on <b>high-volume pairs that don’t trend hard</b> — which is exactly why stablecoin pools (lots of volume, near-zero divergence) are LP favorites.</p>`+
  example(`In our $4,000 position that suffered $343 of IL when ETH doubled, the 0.30% fees would need to be earned on roughly <b>$114,000 of trading volume</b> through your share to break even. Whether that happens depends entirely on how busy the pool is.`)+
  warn(`<b>Concentrated liquidity (Uniswap v3) amplifies IL.</b> By focusing your capital in a tight range, you earn far more fees per dollar — but you also take on roughly the same multiple of impermanent loss, and if price exits your range you’re left holding 100% of the worse-performing asset, earning nothing. More yield, more risk, more babysitting.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"Impermanent loss means I lost money."', reality:'You can still be up in dollars — IL is measured <i>relative to simply holding</i>. You just made less than HODLing would have. Fees can more than make up for it.'},
    {myth:'"If I provide a stablecoin pair, there’s no IL."', reality:'Two assets pegged to $1 barely diverge, so IL is tiny — but not exactly zero, and a depeg (Ch.6!) can suddenly create large IL.'},
    {myth:'"More APY always means a better LP position."', reality:'Sky-high APYs often come from concentrated ranges or volatile pairs where IL quietly eats the gains. Always weigh advertised yield against likely divergence.'}
  ])+

  callout('tip','Carry this forward',`Providing liquidity earns trading fees but incurs <b>impermanent loss</b> = (value if held) − (value in pool), which grows as the two assets’ prices diverge (−5.7% at 2×, −20% at 4×). LPing pays off when <b>fees &gt; IL</b> — favoring busy, low-divergence pairs. Next we flip from supplying a market to borrowing from one: <b>lending, collateral, and liquidations</b>.`)+

  quiz('q-liquidity', [
    {q:'Impermanent loss is best defined as…',
     opts:['The fees you pay to provide liquidity','The gap between holding your tokens and keeping them in the pool, as prices diverge','Losing your LP tokens','Gas costs for depositing'],
     a:1, e:'IL = (value if you had simply held) − (value of your LP position). It appears whenever the pooled assets’ relative price moves.'},
    {q:'You LP an ETH/USDC pool and ETH doubles. Roughly what is your IL versus holding?',
     opts:['0%','About −5.7%','About −20%','About −50%'],
     a:1, e:'Using IL = 2√p/(1+p) − 1 with p = 2 gives ≈ −5.72%. The pool sold ETH on the way up, so you captured less of the gain.'},
    {q:'Which pool tends to be safest from impermanent loss?',
     opts:['ETH / a brand-new memecoin','USDC / DAI (two stablecoins)','ETH / BTC','A single volatile token'],
     a:1, e:'Two assets that both hover near $1 barely diverge, so IL stays tiny — which is why stablecoin pairs are popular for liquidity providers (until a depeg).'}
  ])
});
