/* Chapter 3 — Ethereum, gas & the world computer */
COURSE.push({
  num:3, id:'ethereum', level:'beginner', icon:'⟠',
  title:'Ethereum, gas & the world computer',
  lead:'Bitcoin is a shared calculator that does one thing: move coins. Ethereum is a shared computer that can run any program. That single upgrade is what makes DeFi possible.',
  est:'12 min',
  html:

  `<p>In Chapter 2 we built a blockchain that tracks <i>who owns what</i>. Ethereum asks a bigger question: what if the shared ledger could also <b>run programs</b>? Then "the bank" isn’t a company — it’s a program sitting on the ledger that anyone can use and nobody can switch off. Those programs are <b>smart contracts</b>, and they are the engines of every DeFi app you’ll meet.</p>`+

  h2('The world computer')+
  eli5(`Imagine a single computer that the whole planet shares. You can’t unplug it, it never reboots, and every program on it is visible to everyone. You don’t log in with a password — you send it signed instructions. When you do, <b>thousands of machines run your instruction at the same time and agree on the result</b>, then write that result into the shared notebook from Chapter 2. That shared, unstoppable machine is Ethereum. Its current "memory" — every balance, every contract — is called the <b>state</b>, and each block is essentially an agreed update to that state.`)+

  h2('Two kinds of accounts')+
  `<p>Everything on Ethereum is an <b>account</b> with a balance and an address. There are exactly two types, and the difference matters:</p>`+
  cards([
    {ico:'🧍', h:'Externally Owned Account (EOA)', p:'Controlled by a private key — this is you. It can start transactions: send ETH, call a contract. No code of its own.'},
    {ico:'📜', h:'Contract account', p:'Controlled by its own code, not a key. It only acts when something calls it. This is Uniswap, Aave, a token — the "programs".'}
  ])+
  info(`A transaction always <i>originates</i> from an EOA (a human pressing "confirm"). That EOA can call a contract, which can call another contract, which can call another — a whole chain of programs triggered by one signature. That chaining is the composability we keep raving about. (Since the 2025 Pectra upgrade, EIP-7702 even lets an EOA temporarily borrow contract code — more in Chapter 4.)`)+

  h2('Smart contracts: code that holds money')+
  `<p>A smart contract is a program deployed to an address. Once live, it runs <b>exactly</b> as written, automatically, with no operator. It can hold funds and release them only under conditions it encodes. Here’s a tiny taste — a rule that lets <i>anyone</i> liquidate an unhealthy loan:</p>`+
  code(
`// Solidity — a simplified automated rule
function liquidate(address borrower) external {
    require(
        collateralRatio(borrower) < MIN_RATIO,   // only if under-collateralized
        "Position is healthy"
    );
    _seizeCollateral(borrower, msg.sender);       // pay the liquidator a bonus
}`, 'solidity')+
  `<p>No human approves this. If the condition is true, the function runs and money moves. That’s the promise and the peril of "code is law": it does precisely what it says, bug or not.</p>`+

  h2('Gas: why every move costs something')+
  eli5(`Running code on thousands of computers worldwide isn’t free, and if it were, a single attacker could write an infinite loop and freeze the whole network. So Ethereum meters everything like a <b>taxi with the meter running</b>. Every little operation — add two numbers, save to storage — costs a set amount of <b>gas</b>. More work, more gas. You pay the meter in ETH. Run out mid-trip and the transaction stops and rolls back (but you still pay for the distance traveled).`)+
  `<p>Your fee is basically: <b>gas used × gas price</b>. Since 2021 (EIP-1559), the price has two parts:</p>`+
  formula('fee = gasUsed × ( baseFee + priorityFee )', 'baseFee is set by the network and burned; priorityFee ("tip") goes to the validator to prioritize you.')+
  dtable(
    ['Term','What it is'],
    [
      ['Gas units','How much computation your tx needs. A plain ETH send = 21,000. A complex swap = 150,000+.'],
      ['Base fee','A per-gas price the protocol auto-adjusts (±12.5% per block, targeting half-full blocks). It is <b>burned</b> (destroyed).'],
      ['Priority fee','Your tip to the validator to get included faster.'],
      ['Gas limit','The most gas you’ll allow — a safety cap so a bug can’t drain your wallet.']
    ]
  )+
  `<p>Play with it. See how trade complexity, network congestion, and ETH’s price combine into the dollar fee you actually pay:</p>`+
  widget('gas', {})+
  stats([
    {v:'21,000', l:'gas for a simple ETH transfer', n:'The floor. Everything else costs more.'},
    {v:'~1–10¢', l:'typical mainnet tx fee (2026)', n:'Way down from ~$0.30 in early 2025 and $50+ at mania peaks.'},
    {v:'< $0.01', l:'the same tx on a Layer-2', n:'Rollups (Ch.13) are where most DeFi activity now lives.'},
    {v:'~36M', l:'gas limit per block (2026)', n:'The compute budget per block; the network targets half-full and nudges the base fee ±12.5% to keep it there.'}
  ])+

  h2('Anatomy of a transaction')+
  `<p>When your wallet sends a transaction, it’s a small signed bundle of fields. Worth knowing them — they explain a lot of DeFi behavior:</p>`+
  dtable(
    ['Field','Meaning'],
    [
      ['<code>from</code>','Your address (recovered from the signature).'],
      ['<code>to</code>','Recipient — a person, or a contract you’re calling.'],
      ['<code>value</code>','How much ETH to send (in "wei"; 1 ETH = 10¹⁸ wei).'],
      ['<code>data</code>','The encoded function call + arguments. Empty for a plain send.'],
      ['<code>nonce</code>','Your personal counter (0,1,2…). Forces order and blocks replays.'],
      ['<code>gas / fees</code>','Your limit and what you’ll pay per unit.']
    ]
  )+
  tech(`The <b>nonce</b> is sneaky-important. Transactions from one account must execute in nonce order, so if your nonce-5 tx is stuck (too low a tip), nonce-6 can’t go either — they queue behind it. "Speeding up" a stuck transaction in MetaMask just rebroadcasts the <i>same nonce</i> with a higher tip to replace it.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"Smart contracts are run by a company that can fix bugs."', reality:'A deployed contract runs autonomously. Many can’t be changed at all; others can only be upgraded through governance. There’s rarely a "support team" to undo a mistake.'},
    {myth:'"High gas fees go to Ethereum the company."', reality:'There is no company. The base fee is <i>burned</i>, the tip goes to whichever validator includes you. Fees are a market for block space, not a corporate revenue line.'},
    {myth:'"Gas is a separate coin I need to buy."', reality:'Gas is just the unit of metering; you pay it in ETH. You always need a little ETH to transact, even to move other tokens.'}
  ])+

  callout('tip','Carry this forward',`Ethereum = a shared computer whose programs (smart contracts) hold funds and enforce rules automatically. Every action is metered in <b>gas</b> and paid in <b>ETH</b>. Keep a little ETH around for fees, and remember: once you sign, the code runs exactly as written. Next we’ll secure the thing that signs — your <b>wallet</b>.`)+

  quiz('q-ethereum', [
    {q:'What fundamentally separates Ethereum from Bitcoin?',
     opts:['Faster blocks','It can run arbitrary programs (smart contracts), not just move coins','It has no fees','It is centralized'],
     a:1, e:'Ethereum is a programmable world computer. That programmability is what lets banks, exchanges, and markets exist as on-chain code.'},
    {q:'Under EIP-1559, what happens to the "base fee" portion of gas?',
     opts:['It goes to Ethereum Inc.','It’s burned (destroyed)','It’s refunded to you','It pays the next block’s validator'],
     a:1, e:'The base fee is burned, removing ETH from supply. Only your priority fee (tip) goes to the validator.'},
    {q:'Your nonce-5 transaction is stuck with too low a tip. What happens to nonce-6?',
     opts:['It executes normally','It also waits — transactions must run in nonce order','It replaces nonce-5','It gets a refund'],
     a:1, e:'An account’s transactions execute strictly in nonce order, so a stuck low nonce blocks everything queued behind it until it clears or is replaced.'}
  ])
});
