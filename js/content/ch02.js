/* Chapter 2 — How blockchains actually work */
COURSE.push({
  num:2, id:'blockchain', level:'beginner', icon:'⛓️',
  title:'How blockchains actually work',
  lead:'A shared notebook that nobody can secretly edit. We unpack the three ideas that make it work: hashes, blocks, and consensus — no math degree required.',
  est:'12 min',
  html:

  `<p>DeFi runs on a blockchain, so we need a working mental model of one. The good news: under the buzzwords, a blockchain is just <b>a shared list of transactions that everyone can read and nobody can secretly rewrite</b>. Three ideas make that possible. Let’s build them up one at a time.</p>`+

  h2('1. A notebook everyone keeps')+
  eli5(`Your class wants to track who owns which trading cards. Instead of one teacher keeping a notebook (which could be altered or lost), <b>every student keeps an identical copy</b>. To trade a card, you announce it to the whole class. Everyone checks it’s valid — does Alice really own that card? — and if the majority agrees, everyone writes it down at the same time.<br><br>The "notebooks" are <b>nodes</b>. The "announcements" are <b>transactions</b>. The pages are <b>blocks</b>. The agreement step is <b>consensus</b>. Because thousands of independent copies exist, there is no single notebook to bribe, hack, or lose.`)+
  `<p>This is why we call it <i>distributed</i>: the ledger isn’t stored in one company’s database, it’s replicated across thousands of computers worldwide that constantly check each other’s work.</p>`+

  h2('2. Hashes: the tamper-proof fingerprint')+
  eli5(`Imagine a magic blender. Put <i>anything</i> in — a single grape, a Thanksgiving dinner, or all of Wikipedia — and it always spits out exactly 64 characters. Same input, same 64 characters, every time. Change one tiny thing (a single grain of salt) and you get a <b>completely different</b> 64 characters with no resemblance to before. And you can never run the blender backwards to recover what went in.`)+
  `<p>That magic blender is a <b>cryptographic hash function</b> (Bitcoin uses SHA-256; Ethereum uses Keccak-256). It’s the seal that makes tampering obvious: hash a block, and if anyone changes a single character inside it later, the hash no longer matches and everyone sees the seal is broken. Four properties make it work:</p>`+
  dtable(
    ['Property','In plain words','Why blockchains need it'],
    [
      ['Deterministic','Same input → same output, always','Every node computes the same hash and agrees'],
      ['One-way','Can’t reverse it to find the input','You can publish a hash without revealing the data'],
      ['Avalanche','1 tiny change → ~half the output flips','Tampering is glaringly obvious, never subtle'],
      ['Collision-resistant','Practically impossible to find two inputs that match','You can’t forge a different block with the same fingerprint']
    ]
  )+
  `<p>Don’t just take my word for the avalanche effect — feel it. Type below and watch a <b>real SHA-256 hash</b> (computed right in your browser) explode on every keystroke:</p>`+
  widget('hasher', {})+
  tech(`These hashes are everywhere in Ethereum, not just for blocks. An address is the last 20 bytes of <code>keccak256(publicKey)</code>. A function is identified by the first 4 bytes of <code>keccak256("transfer(address,uint256)")</code> = <code>0xa9059cbb</code>. A mapping’s storage slot is <code>keccak256(key, slot)</code>. <b>Gotcha for engineers:</b> Ethereum’s Keccak-256 uses pre-NIST padding, so it is <i>not</i> the same as standardized SHA3-256 — off-chain code that calls a library’s "sha3" will silently produce the wrong hash.`)+

  h2('3. Blocks, chained together')+
  `<p>Transactions are bundled into a <b>block</b>. Each block’s header contains the <b>hash of the previous block</b> — that single field is the "chain" in blockchain. It’s like every notebook page printing the fingerprint of the page before it.</p>`+
  flow([{l:'Block 99',k:''},'→',{l:'Block 100 (holds hash of 99)',k:'accent'},'→',{l:'Block 101 (holds hash of 100)',k:'accent'},'→',{l:'Block 102…',k:''}], 'Each block commits to the one before it, forming an unbroken chain back to the very first block.')+
  warn(`Here’s the magic of that link. Suppose an attacker edits a transaction in <b>Block 100</b>. That changes Block 100’s hash. But Block 101 stored the <i>old</i> hash of 100 — so now they don’t match, and the chain is broken. To hide the edit, the attacker must also redo 101, then 102, then every block after it… <b>faster than the entire rest of the network is adding new ones.</b> On a large chain that’s economically impossible. That’s what "immutable" really means: not magic, just math that makes cheating cost more than it’s worth.`)+

  h2('4. How strangers agree: consensus')+
  `<p>If everyone keeps their own notebook, who gets to write the next page? You need a fair, hard-to-cheat way to pick. This is <b>consensus</b>, and there are two famous flavors:</p>`+
  cards([
    {ico:'⛏️', h:'Proof of Work (Bitcoin)', p:'Computers race to solve a pointless number puzzle. Winning costs real electricity, so faking history would cost a fortune in power. Secure, but energy-hungry.'},
    {ico:'🥩', h:'Proof of Stake (Ethereum)', p:'Validators lock up ("stake") ETH as a deposit. Cheat and the network destroys your stake ("slashing"). Security comes from money at risk, not electricity.'}
  ])+
  eli5(`Proof of Work is like making everyone solve a giant Sudoku to earn the right to write the next page — solving it proves you burned real effort, so you won’t waste it on lies. Proof of Stake is like requiring a big cash deposit to be the writer: lie, and you forfeit the deposit. Both make honesty the cheapest strategy.`)+
  stats([
    {v:'~12s', l:'time between Ethereum blocks', n:'One "slot". Your transaction usually lands in the next block or two.'},
    {v:'~12.8 min', l:'until a block is truly final', n:'Inclusion ≠ finality. Two epochs of validator votes make it irreversible.'},
    {v:'~1M', l:'Ethereum validators', n:'Securing the chain with roughly $60B+ of staked ETH at risk.'},
    {v:'888 EH/s', l:'Bitcoin’s hashing power (2025)', n:'~8.9×10²⁰ guesses/second — a collision attack would take billions of years.'}
  ])+
  info(`<b>Inclusion vs finality.</b> When your transaction appears in a block (~12s) it is <i>probably</i> done — but a rare "reorg" could still bump it. After ~12.8 minutes Ethereum reaches <b>economic finality</b>: reversing it would require destroying a third of all staked ETH. For a coffee, one confirmation is fine. For a house, wait for finality.`)+

  h2('What "immutable" does and doesn’t mean')+
  myth([
    {myth:'"Blockchain transactions are instant."', reality:'Broadcasting is instant, inclusion takes ~12s, and true finality ~12.8 min on Ethereum. Speed and certainty are different things.'},
    {myth:'"Immutable means nothing can go wrong."', reality:'The <i>record</i> can’t be edited — but a buggy contract still executes "correctly" while draining funds, and that theft is then permanent. Immutability cuts both ways.'},
    {myth:'"Every computer stores the entire history forever."', reality:'Archive nodes do; pruned nodes keep only recent state; light clients (your phone) verify with tiny proofs. There’s a whole spectrum of participation.'}
  ])+

  callout('tip','The mental model to keep',`A blockchain = <b>a shared, append-only list</b>, where (1) <b>hashes</b> make any edit instantly detectable, (2) each block <b>links</b> to the last so edits cascade and break, and (3) <b>consensus</b> makes adding honest blocks cheap and rewriting history ruinously expensive. Ethereum adds one more thing — the ability to run programs on this ledger — which is exactly where Chapter 3 picks up.`)+

  quiz('q-blockchain', [
    {q:'You alter one transaction in block 500. Which blocks become invalid?',
     opts:['Only block 500','Blocks 499 and 500','Block 500 and every block after it','None — the network auto-repairs it'],
     a:2, e:'Changing block 500 changes its hash, which block 501 stored a copy of — so 501 breaks, and so does every block after it. That cascade is what makes tampering infeasible.'},
    {q:'Why does Ethereum finality take ~12.8 minutes if blocks come every ~12 seconds?',
     opts:['The network is just slow','Block time guarantees inclusion; finality needs two epochs of validator votes','Validators sleep between blocks','It’s a deliberate fee-collection delay'],
     a:1, e:'A ~12s block means your tx is included. Irreversibility requires two epoch checkpoints (~6.4 min each) to reach a 2/3 supermajority — that’s economic finality.'},
    {q:'What’s the difference between Proof of Work and Proof of Stake security?',
     opts:['PoW risks electricity cost; PoS risks staked money','They’re identical','PoW is unbreakable, PoS is not','PoS uses no computers'],
     a:0, e:'PoW makes cheating expensive in electricity; PoS makes it expensive by putting a slashable deposit at risk. Both make honesty the cheapest strategy.'}
  ])
});
