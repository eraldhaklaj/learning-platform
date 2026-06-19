/* Chapter 11 — DAOs & governance */
COURSE.push({
  num:11, id:'governance', level:'advanced', icon:'🏛️',
  title:'DAOs & governance',
  lead:'If no company owns Uniswap or Aave, who decides their fees, upgrades, and what to do with billions in the treasury? The token holders do — through DAOs. It’s democracy for protocols, with all of democracy’s messiness and some brand-new attack vectors.',
  est:'12 min',
  html:

  `<p>Here’s a genuine puzzle: Uniswap processes trillions in volume and Aave holds tens of billions in deposits, yet neither has a CEO who can change the rules. So who governs them? The answer is a <b>DAO</b> — a Decentralized Autonomous Organization — where decisions are made by <b>governance token</b> holders voting, and executed automatically by smart contracts.</p>`+

  h2('Tokens that vote')+
  eli5(`A DAO is like an online club that owns a shared bank account and a rulebook, where <b>your voting power equals how many membership tokens you hold</b>. Want to change a fee, fund a project, or upgrade the code? You propose it, everyone votes with their tokens, and if it passes, the change happens on-chain automatically. No board of directors, no headquarters — just members, tokens, and code.`)+
  `<p>Governance tokens (UNI, AAVE, COMP, MKR…) typically grant one vote per token. They often also capture some value (fee sharing, buybacks), but their core purpose is <b>control</b>: holders collectively steer the protocol and its treasury — which for big DAOs can be <b>billions of dollars</b>.</p>`+

  h2('How a proposal becomes law')+
  `<p>Real DAOs use a careful, multi-stage pipeline so nothing rash executes instantly:</p>`+
  steps([
    {h:'Temperature check (off-chain)', p:'Discussion in forums, then a gasless poll on Snapshot to gauge support. Cheap and fast — but non-binding.'},
    {h:'Formal proposal (on-chain)', p:'A binding proposal is submitted to a Governor contract, including the exact code/transactions to run if it passes. Requires a minimum token threshold to propose.'},
    {h:'Voting period', p:'Token holders (or their delegates) vote For / Against / Abstain over a fixed window. It passes only if it clears quorum and a majority.'},
    {h:'Timelock delay', p:'A passed proposal is queued in a Timelock contract for a mandatory waiting period (often 2–7 days) before it can execute.'},
    {h:'Execution', p:'After the delay, anyone can trigger execution and the encoded actions run on-chain automatically.'}
  ])+

  h2('Why the timelock matters')+
  info(`That boring "wait 48 hours" step is a crucial safety valve. It gives the community time to <b>see</b> a malicious or buggy proposal that somehow passed and react — withdraw funds, fork, or sound the alarm — <i>before</i> it executes. A surprising number of governance disasters could have been prevented by a timelock alone, as we’ll see.`)+

  h2('The uncomfortable realities')+
  `<p>On-chain governance is transparent and powerful, but it’s far from a utopia:</p>`+
  cards([
    {ico:'😴', h:'Voter apathy', p:'Most token holders never vote. Average participation is often under 20%, and many proposals see under 2%. Decisions are made by a tiny active minority.'},
    {ico:'🐋', h:'Whale dominance', p:'One-token-one-vote means the richest holders win. A handful of large wallets can decide outcomes — sometimes literally four addresses settling a major vote.'},
    {ico:'💰', h:'Vote-buying', p:'"Bribe markets" (the Curve Wars) let protocols pay token holders to vote a certain way. Rational, but it turns governance into a paid auction.'}
  ])+

  h2('Governance as an attack surface')+
  `<p>Because passing a vote can move treasury funds or upgrade code, <b>capturing a vote is capturing the protocol</b>. Combine that with flash loans (Ch.14) and you get a brutal exploit class:</p>`+
  danger(`<b>The Beanstalk heist ($182M, April 2022).</b> The attacker had <i>pre-submitted</i> a malicious proposal disguised as a charity donation. Then, in a single atomic transaction, they took a gigantic <b>flash loan</b>, used it to buy a governance supermajority, invoked an emergency-execution shortcut that bypassed the normal voting delay, drained the treasury to themselves, and repaid the loan — before a single block was mined. The fatal flaw: governance let flash-loaned votes execute <b>instantly</b>. A real <b>timelock</b> on execution (plus snapshotting voting power at proposal time) would have broken it, because borrowed voting power vanishes the moment the flash loan is repaid.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"A DAO means everyone has an equal say."', reality:'It’s one-token-one-vote, not one-person-one-vote. Influence scales with holdings, so large holders and delegates dominate — closer to shareholding than democracy.'},
    {myth:'"On-chain votes are always honest expressions of belief."', reality:'Bribe markets let protocols pay for votes, and delegates may vote their own interests. Governance is a political and economic game, not just a poll.'},
    {myth:'"If a proposal is malicious, the code will stop it."', reality:'Code executes whatever passed. The defenses are social + procedural — quorums, thresholds, and especially timelocks that buy humans time to react.'}
  ])+

  callout('tip','Carry this forward',`A DAO governs a protocol through <b>token-weighted voting</b> executed by smart contracts, with a <b>timelock</b> as the key safety delay. Watch for low turnout, whale capture, and vote-buying — and remember that governance power plus flash loans is a live attack vector. Speaking of which: many attacks start by feeding a protocol a <i>fake price</i>. To understand that, we need to talk about <b>oracles</b>.`)+

  quiz('q-governance', [
    {q:'What is the purpose of a timelock in DAO governance?',
     opts:['To speed up execution','To impose a mandatory delay between a vote passing and executing, so the community can react to bad proposals','To collect fees','To count votes'],
     a:1, e:'The timelock is a safety window. It’s exactly what would have prevented atomic flash-loan governance attacks like Beanstalk, where borrowed voting power must be returned in the same transaction.'},
    {q:'Why is "one-token-one-vote" governance criticized?',
     opts:['It’s too slow','Wealthy holders (whales) dominate outcomes, and turnout is often very low','Tokens can’t actually vote','It requires KYC'],
     a:1, e:'Voting power scales with holdings, so a few large wallets can decide votes — and with most holders not participating, a small active minority rules.'},
    {q:'How did the Beanstalk attacker gain control?',
     opts:['They hacked the private keys','A flash loan bought a governance supermajority within one transaction to pass a malicious, instantly-executing proposal','They bribed the developers','They guessed the admin password'],
     a:1, e:'Flash-loaned capital bought enough votes to pass and immediately execute a treasury-draining proposal, then repaid the loan — all atomic. A timelock would have broken it.'}
  ])
});
