/* Chapter 12 — Oracles */
COURSE.push({
  num:12, id:'oracles', level:'advanced', icon:'🔮',
  title:'Oracles: blockchains’ window to the world',
  lead:'A smart contract that liquidates loans needs to know the price of ETH. But a blockchain literally cannot see outside itself. Oracles are the bridge to reality — and when they’re fooled, hundreds of millions vanish in a single transaction.',
  est:'11 min',
  html:

  `<p>Here’s a constraint that surprises most newcomers: a blockchain is <b>deterministic and sealed</b>. Every node must compute the exact same result, so contracts can’t just call an API for "the price of ETH" — different nodes might get different answers, breaking consensus. Yet half of DeFi <i>depends</i> on external data: liquidations need prices, derivatives need prices, stablecoins need prices. This gap is the <b>oracle problem</b>, and solving it well is the difference between a safe protocol and a drained one.</p>`+

  h2('The oracle problem')+
  eli5(`Imagine a brilliant prisoner in a perfectly sealed room. He can reason flawlessly about anything you tell him, but he has <b>no windows</b> — he can’t see the weather, the news, or a stock price on his own. To learn anything about the outside world, someone must slide a note under the door. An <b>oracle</b> is whoever slides the notes. The catch: if the note-slider lies, the prisoner makes perfect decisions based on false information. So the entire question becomes: <b>how do you trust the note?</b>`)+

  h2('Chainlink: don’t trust one note, trust many')+
  `<p>The dominant answer is to <b>decentralize the note-slider</b>. <b>Chainlink</b> runs networks of many independent node operators who each fetch a price from multiple exchanges, then the on-chain contract <b>aggregates</b> them (takes the median) and publishes a single trusted number — a <b>price feed</b>. Corrupting it would require corrupting enough independent nodes at once to shift the median, which is wildly expensive.</p>`+
  flow([{l:'Many exchanges',k:''},'→',{l:'Independent oracle nodes',k:'accent'},'→',{l:'Median aggregation',k:'accent'},'→',{l:'On-chain price feed',k:'green'}], 'Decentralized oracles report independently and the contract medianizes them, so no single source can move the price.')+
  info(`There are two broad styles. <b>Push</b> oracles publish updates on-chain when the price moves past a threshold (everyone reads the latest value). <b>Pull</b> / low-latency oracles deliver a fresh signed price on demand for fast applications like perps. Either way, the security comes from <b>many independent reporters</b>, not one.`)+

  h2('TWAP: making manipulation expensive')+
  `<p>Some protocols derive prices from on-chain pools directly, using a <b>Time-Weighted Average Price</b> (TWAP) — the average price over, say, the last 30 minutes rather than the instantaneous spot. Why? Because the instant price in a single pool is cheap to shove around for one block, but the <i>average</i> over many blocks is enormously expensive to manipulate (you’d have to hold the price distorted the entire time, fighting arbitrageurs). TWAPs trade freshness for safety.</p>`+

  h2('When oracles get fooled: manipulation attacks')+
  `<p>Now the dark side. If a protocol naively reads the <b>spot price from one thin pool</b> as its oracle, an attacker with a flash loan can distort that pool for a single transaction and exploit anything that trusts it:</p>`+
  steps([
    {h:'Flash-loan a fortune', p:'Borrow millions with no collateral (Ch.14), to be repaid in the same transaction.'},
    {h:'Distort the price', p:'Dump that capital into a small pool the victim protocol uses as its price oracle, spiking or crashing the quoted price.'},
    {h:'Exploit the dependent protocol', p:'Borrow far more than you should against now-"overvalued" collateral, or trigger mispriced liquidations / mints in your favor.'},
    {h:'Repay and vanish', p:'Repay the flash loan, keep the profit — all atomically, often in seconds.'}
  ])+
  danger(`This is one of DeFi’s most common exploit patterns. The <b>Mango Markets</b> attack (October 2022, ~<b>$114M</b>) worked by pumping the price of the MNGO token to inflate the attacker’s collateral, then borrowing everything else against it. Earlier, the <b>bZx</b> attacks (2020, ~$1M total — small, but the blueprint) pioneered flash-loan oracle manipulation. The common thread is always the same: a protocol trusted a price that was too easy to move.`)+

  h2('Defenses')+
  cards([
    {ico:'🌐', h:'Decentralized feeds', p:'Use Chainlink-style aggregated prices from many sources, not a single pool’s spot.'},
    {ico:'⏱️', h:'TWAPs', p:'Average over time so a one-block spike can’t be exploited.'},
    {ico:'🚧', h:'Sanity bounds & circuit breakers', p:'Reject prices that jump implausibly; pause on anomalies.'}
  ])+

  h2('Common misconceptions')+
  myth([
    {myth:'"Smart contracts can just look up the price online."', reality:'They can’t — determinism forbids it. Every external value must be delivered on-chain by an oracle, which becomes a trusted (and attackable) dependency.'},
    {myth:'"Using a price from a real DEX pool is automatically safe."', reality:'A thin pool’s spot price is cheap to manipulate for one transaction. Safe oracles use decentralized aggregation and/or time-averaging.'},
    {myth:'"Oracle hacks are rare edge cases."', reality:'Price manipulation is among the most frequent and costly DeFi attack categories — hundreds of millions lost across many incidents.'}
  ])+

  callout('tip','Carry this forward',`Blockchains are sealed, so <b>oracles</b> feed them external data — and a protocol is only as safe as the price it trusts. Robust oracles are <b>decentralized and time-averaged</b>; naive ones get drained by flash-loan price manipulation. The next chapter tackles a different limit of Ethereum — it’s secure but slow and expensive — and how <b>Layer 2s</b> fix that (while bridges between chains become the biggest hack target of all).`)+

  quiz('q-oracles', [
    {q:'Why can’t a smart contract simply fetch the ETH price from an API?',
     opts:['APIs are too slow','Blockchains must be deterministic — every node needs the same result, so external calls would break consensus','It costs too much gas','APIs are illegal on-chain'],
     a:1, e:'Determinism means all nodes must compute identically. An external API could return different values to different nodes, so data must be delivered on-chain by an oracle.'},
    {q:'How does Chainlink reduce the risk of a bad price?',
     opts:['It uses one trusted exchange','Many independent nodes report and the contract takes the median, so no single source controls the price','It guesses based on history','It asks the protocol’s admin'],
     a:1, e:'Decentralized aggregation means an attacker would need to corrupt a majority of independent reporters at once — far harder than fooling a single source.'},
    {q:'A flash-loan oracle manipulation attack works by…',
     opts:['Stealing private keys','Briefly distorting a thin pool’s spot price that a victim protocol trusts, then exploiting the mispricing atomically','Out-voting the DAO','Breaking the hash function'],
     a:1, e:'The attacker borrows a fortune, shoves a small oracle pool’s price, exploits a dependent protocol, and repays — all in one transaction. TWAPs and decentralized feeds defend against it.'}
  ])
});
