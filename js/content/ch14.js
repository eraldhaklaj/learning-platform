/* Chapter 14 — Flash loans & MEV */
COURSE.push({
  num:14, id:'mev', level:'advanced', icon:'⚡',
  title:'Flash loans & MEV',
  lead:'Two ideas that exist nowhere but on a blockchain. Flash loans let anyone borrow millions with zero collateral. MEV is the invisible tax extracted from your trades by whoever orders the transactions. Both flow from one property you’ve met all course: atomicity.',
  est:'13 min',
  html:

  `<p>Everything strange and powerful in this chapter comes from a single fact: an Ethereum transaction is <b>atomic</b> — all of its steps succeed together, or the whole thing reverts as if it never happened. We touched this back in Chapter 1. Now we cash it out into the two most mind-bending mechanics in DeFi.</p>`+

  h2('Flash loans: the impossible loan')+
  eli5(`A flash loan lets you borrow the <b>entire bank vault</b> — millions of dollars, no collateral, no credit check — on one condition: you must put it all back <b>before the vault door closes</b>, which is the end of the same transaction. If you can’t repay, the blockchain simply rewinds time: the loan, and everything you did with it, never happened. So the lender is <i>never</i> actually at risk. It’s only possible because the borrow, the use, and the repayment are one atomic action.`)+
  tech(`Mechanically: your contract calls <code>flashLoan()</code>, the protocol sends you the funds and then calls your code back, your code does its thing and must leave the borrowed amount + a small fee (Aave charges ~0.05%) in place by the time control returns — or the entire transaction reverts on a single <code>require</code>. No funds at rest are exposed.`)+

  h2('What flash loans are good for')+
  example(
    `<b>Arbitrage (the honest use).</b> The same token is $1.00 on DEX A and $1.02 on DEX B. You flash-borrow $10,000, buy on A, sell on B for $10,200, repay the $10,000 + ~$5 fee, and keep ~$195 — without ever risking your own capital. Other legit uses: <b>collateral swaps</b> (change what backs a loan in one shot), <b>self-liquidation</b> (unwind a risky position cleanly), and <b>refinancing</b> between lenders.`)+
  warn(`The flip side: flash loans hand <b>anyone</b> whale-sized firepower for a single transaction. That’s the engine behind the attacks you’ve already met — flash-loan <b>oracle manipulation</b> (Ch.12) and flash-loan <b>governance takeovers</b> (Ch.11, Beanstalk). Flash loans don’t create those vulnerabilities; they just remove the "you need to be rich to exploit them" barrier.`)+

  h2('MEV: the invisible tax')+
  `<p><b>MEV</b> stands for <b>Maximal Extractable Value</b> — the profit that whoever <i>orders</i> the transactions in a block can squeeze out by choosing what goes where. Because a validator (or the "searchers" and "builders" who feed them) decides the sequence of transactions, they can insert their own trades around yours, reorder for profit, or censor. To you it looks like you just got a slightly worse price for no reason. Estimated MEV extracted runs into the <b>billions</b>.</p>`+
  eli5(`Imagine a cashier who gets to decide the order of everyone in line. They see you’re about to buy the last concert ticket, so they quietly step in front of you, buy it, and immediately resell it to you for $5 more. You still get your ticket — you just paid the line-orderer’s tax. On-chain, the "line" is the pending-transaction pool and the "cashier" is whoever builds the block.`)+

  h2('The sandwich attack')+
  `<p>The most common MEV against ordinary users. A bot sees your pending swap in the public mempool and wraps it in two of its own trades:</p>`+
  steps([
    {h:'Front-run', p:'The bot buys the same token just before you, pushing the AMM price up (it saw your order coming).'},
    {h:'Your trade executes at the worse price', p:'Because the price was pushed up, you buy higher than you would have — and your slippage tolerance lets it through.'},
    {h:'Back-run', p:'The bot immediately sells into the price your buy created, pocketing the difference. You unknowingly paid for their profit.'}
  ])+
  example(
    `In a 1,000 ETH / 2,000,000 USDC pool, a bot front-runs a victim’s 10-ETH buy with its own 50-ETH buy, lifting the price. The victim’s purchase now costs them ~<b>$999 extra</b>. The bot then sells, banking roughly <b>$900</b> in profit (the ~$99 difference leaks to gas and the validator) — extracted purely from controlling transaction order. Multiply across thousands of daily trades and you see why MEV is a multi-billion-dollar business.`)+

  h2('The dark forest, and how to hide in it')+
  `<p>The public mempool — where transactions wait to be included — is sometimes called a <b>"dark forest"</b>: the moment you broadcast a profitable transaction, predatory bots may pounce. The ecosystem’s response is <b>private orderflow</b> (services like Flashbots) that send your transaction straight to block builders without exposing it publicly, plus <b>Proposer-Builder Separation (PBS)</b>, which restructures who builds blocks to make MEV more transparent and fairly distributed.</p>`+
  cards([
    {ico:'🎚️', h:'Set tight slippage', p:'A low slippage tolerance caps how much a sandwich can steal — the attack reverts if it would move price too far.'},
    {ico:'🕵️', h:'Use a private RPC', p:'Routing trades through MEV-protected endpoints (e.g. Flashbots Protect) hides them from the public mempool.'},
    {ico:'🧩', h:'Split big trades', p:'Large swaps are juicier targets. Breaking them up (or using an aggregator) reduces the prize.'}
  ])+

  h2('Common misconceptions')+
  myth([
    {myth:'"Flash loans are a hacking tool that should be banned."', reality:'They’re a neutral primitive enabling efficient arbitrage and refinancing. They amplify <i>existing</i> vulnerabilities (bad oracles, weak governance) rather than creating them.'},
    {myth:'"MEV only affects big traders."', reality:'Sandwich attacks routinely target ordinary swaps. Anyone trading on a public AMM without slippage limits or private routing can pay the tax.'},
    {myth:'"If my transaction confirmed, I got a fair price."', reality:'It can confirm <i>and</i> have been sandwiched within your slippage tolerance. Fairness depends on transaction ordering, which you don’t control.'}
  ])+

  callout('tip','Carry this forward',`Atomicity enables <b>flash loans</b> (borrow millions with no collateral, repay same tx) — great for arbitrage, dangerous as exploit fuel. It also enables <b>MEV</b>: whoever orders transactions can tax yours, most often via <b>sandwich attacks</b>. Protect yourself with tight slippage and private routing. Next, the high-octane corner of DeFi where leverage meets these forces head-on: <b>perps and derivatives</b>.`)+

  quiz('q-mev', [
    {q:'What makes a flash loan safe for the lender despite having no collateral?',
     opts:['The borrower is verified by KYC','Atomicity — if the loan isn’t repaid by the end of the same transaction, everything reverts','The loan is small','Insurance covers it'],
     a:1, e:'The borrow, use, and repayment are one atomic action. If repayment fails, the entire transaction is undone, so the lender is never actually exposed.'},
    {q:'In a sandwich attack, how does the bot profit?',
     opts:['By hacking your wallet','By buying just before your trade to push the price up, letting you buy high, then selling into that price','By stealing your private key','By front-running the validator'],
     a:1, e:'It front-runs to inflate the price, your trade executes at the worse price within your slippage tolerance, then it back-runs to sell — pocketing the difference you overpaid.'},
    {q:'What is a practical defense against being sandwiched?',
     opts:['Use higher slippage tolerance','Set tight slippage and/or route trades through a private (MEV-protected) RPC','Trade only at night','Pay more gas'],
     a:1, e:'Tight slippage limits how much an attacker can extract before the trade reverts, and private orderflow hides your transaction from predatory mempool bots.'}
  ])
});
