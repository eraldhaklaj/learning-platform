/* Chapter 13 — Layer 2s, rollups & bridges */
COURSE.push({
  num:13, id:'layer2', level:'advanced', icon:'🚀',
  title:'Layer 2s, rollups & bridges',
  lead:'Ethereum is secure and decentralized — but that security caps it at a handful of transactions per second, and fees once spiked past $50. Layer 2s fix the speed without giving up the security. Bridges connect all these chains together — and have lost more money to hackers than anything else in crypto.',
  est:'13 min',
  html:

  `<p>By 2021 Ethereum was a victim of its own success: so many people wanted block space that a single swap could cost $50–$200 in gas. You can’t onboard the world at those prices. But simply making Ethereum process more transactions itself would force every node to do more work, pushing out hobbyists and <b>centralizing</b> the network. This tension has a name.</p>`+

  h2('The scalability trilemma')+
  eli5(`Imagine you want three things from a network: it should be <b>decentralized</b> (anyone can run it), <b>secure</b> (hard to attack), and <b>scalable</b> (fast and cheap). The trilemma says you can usually get two, but the third fights them. Make it fast by demanding huge servers, and you lose decentralization. Ethereum refuses to sacrifice security or decentralization — so it scales a different way: <b>do the heavy work somewhere else, and just check the answer on Ethereum.</b>`)+

  h2('Rollups: do the work elsewhere, prove it home')+
  `<p>A <b>rollup</b> is a separate chain that executes thousands of transactions cheaply off to the side, then posts a compressed summary (and a proof) back to Ethereum. Ethereum doesn’t re-run the transactions — it just stores the data and verifies the proof. The rollup inherits Ethereum’s security while doing the compute elsewhere.</p>`+
  eli5(`Picture a swamped courthouse. Instead of the head judge personally hearing all 5,000 small cases, a fast clerk handles them in a side room and brings the judge a single summary to stamp. The judge’s authority still backs every ruling, but she only had to check one document. Rollups are that clerk; Ethereum is the judge.`)+
  flow([{l:'1000s of L2 txs',k:''},'→',{l:'Batch + compress',k:'accent'},'→',{l:'Post data + proof to Ethereum',k:'accent'},'→',{l:'L1 verifies & secures',k:'green'}], 'Rollups execute off-chain but settle on Ethereum, inheriting its security at a fraction of the cost.')+

  h2('Two flavors: Optimistic vs ZK')+
  dtable(
    ['','Optimistic rollups','ZK (validity) rollups'],
    [
      ['Examples','Arbitrum, Optimism, Base','zkSync, Starknet, Linea, Scroll'],
      ['Core idea','Assume batches are valid; allow challenges','Prove each batch is valid with cryptography'],
      ['Proof','Fraud proof (only if someone disputes)','Validity proof (every batch, math-guaranteed)'],
      ['Withdrawal to L1','~7-day challenge window','Fast — proof already verified'],
      ['Trade-off','Simpler tech, slow exits','Harder tech, faster finality']
    ]
  )+
  info(`<b>Optimistic</b> rollups assume everyone’s honest and post a 7-day window for anyone to submit a <i>fraud proof</i> if a batch was wrong — which is why withdrawing straight to Ethereum can take a week (third-party "fast bridges" front you the funds for a fee). <b>ZK</b> rollups instead attach a cryptographic <i>validity proof</i> to every batch, so there’s nothing to dispute and exits are fast — at the cost of much harder engineering.`)+

  h2('Blobs: the upgrade that made L2s cheap')+
  `<p>Rollups’ main cost was posting their data to Ethereum. In March 2024, <b>EIP-4844</b> ("blobs", a.k.a. proto-danksharding) gave rollups a dedicated, cheap, temporary data lane. The result was dramatic: L2 fees fell by roughly <b>80–90%</b>, and most DeFi activity is now genuinely cheap. This is why a swap that costs ~$0.30 on Ethereum mainnet costs a fraction of a cent on Arbitrum or Base.</p>`+

  h2('Bridges: connecting the islands')+
  `<p>With dozens of chains and rollups, you need to move assets between them — that’s a <b>bridge</b>. The most common design <b>locks</b> your tokens on chain A and <b>mints</b> a matching wrapped version on chain B (and burns/unlocks to go back). It works, but it concentrates enormous value in one contract holding all the locked funds — and that makes bridges the juiciest target in all of crypto.</p>`+
  danger(`Bridges have suffered the largest hacks in DeFi history. A roll call of pain: <b>Ronin ~$625M</b> (2022, compromised validator keys), <b>Poly Network ~$611M</b> (access-control exploit; the hacker later returned most of it), <b>Wormhole ~$320M</b> (forged signatures), <b>Nomad ~$190M</b> (a trusted root set to zero, then crowd-drained by copycats). The pattern: a bridge is a giant honeypot whose security often rests on a small set of keys or a single verification bug. Treat bridging as one of the riskiest things you do, and prefer well-audited, battle-tested routes.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"Layer 2s are less secure shortcuts."', reality:'Rollups settle on and inherit Ethereum’s security via data + proofs. They’re a scaling technique, not a separate trust assumption (sidechains like Polygon PoS are different — those have their own security).'},
    {myth:'"A sidechain and a rollup are the same."', reality:'A rollup posts data/proofs to Ethereum and inherits its security. A sidechain (e.g., Polygon PoS) runs its own consensus and does NOT inherit Ethereum security — a meaningful difference.'},
    {myth:'"Bridging is just like a normal transfer."', reality:'Bridges hold pooled funds and have been hacked for billions. They carry real, concentrated smart-contract and key-management risk that a same-chain transfer doesn’t.'}
  ])+

  callout('tip','Carry this forward',`Ethereum scales by <b>moving execution to rollups</b> that post data + proofs back to L1 — <b>optimistic</b> (fraud proofs, slow exits) or <b>ZK</b> (validity proofs, fast). Blobs (2024) made it cheap. <b>Bridges</b> connect chains by lock-and-mint and are the #1 hack target — bridge carefully. Next, two of the wildest mechanics in DeFi, both powered by the atomic transactions we keep mentioning: <b>flash loans and MEV</b>.`)+

  quiz('q-layer2', [
    {q:'How does a rollup scale Ethereum without weakening its security?',
     opts:['By trusting a central company','By executing transactions off-chain but posting data and proofs to Ethereum, which verifies them','By making Ethereum nodes run on supercomputers','By removing decentralization'],
     a:1, e:'Rollups do the heavy compute off-chain and settle a compressed, proven summary on Ethereum — inheriting L1 security while keeping costs low.'},
    {q:'Why can withdrawing from an optimistic rollup to Ethereum take ~7 days?',
     opts:['Ethereum is slow','It’s a challenge window during which anyone can submit a fraud proof if a batch was invalid','Validators are on vacation','It’s a deliberate fee'],
     a:1, e:'Optimistic rollups assume validity and allow a dispute period. ZK rollups skip this because each batch carries a validity proof, enabling fast exits.'},
    {q:'Why are bridges the biggest hacking target in crypto?',
     opts:['They’re unregulated','They lock huge pools of value whose security often rests on a few keys or one verification bug','They use weak encryption','They’re run by governments'],
     a:1, e:'Lock-and-mint bridges concentrate enormous funds in one place. Ronin, Wormhole, Poly Network and Nomad together lost nearly $1.75 billion.'}
  ])
});
