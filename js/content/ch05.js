/* Chapter 5 — Tokens: ERC-20, approvals & NFTs */
COURSE.push({
  num:5, id:'tokens', level:'intermediate', icon:'🪙',
  title:'Tokens: ERC-20, approvals & NFTs',
  lead:'Almost everything in DeFi is a token — dollars, shares of a pool, governance votes, even art. Master one standard (ERC-20) and the whole ecosystem clicks into place.',
  est:'11 min',
  html:

  `<p>You’d expect tokens to be complicated. They’re shockingly simple: a token is just a <b>smart contract that keeps a spreadsheet of who owns how much</b>. "Sending" a token doesn’t move an object anywhere — it edits two rows in that spreadsheet. Because nearly every token follows the same template (called <b>ERC-20</b>), wallets and apps can speak to all of them the same way. That shared template is why DeFi composes so cleanly.</p>`+

  h2('Fungible vs non-fungible')+
  eli5(`A <b>fungible</b> token is like a dollar bill: any one is as good as any other, and you can split it. 5 USDC is 5 USDC, full stop — one unit is interchangeable with any other. A <b>non-fungible</b> token (NFT) is like a concert ticket: each one is distinct — seat 4B is not seat 12C — and you wouldn’t swap them one-for-one. Most of DeFi runs on fungible tokens; NFTs show up for unique things like art, a domain name, or even a specific liquidity position.`)+

  h2('ERC-20: the standard behind every token')+
  `<p>ERC-20 is just an agreed list of functions every token contract must expose. Learn these six and you understand how value moves in DeFi:</p>`+
  code(
`interface IERC20 {
  function totalSupply() returns (uint256);              // how many exist
  function balanceOf(address who) returns (uint256);     // your balance
  function transfer(address to, uint256 amount) returns (bool);     // send your own
  function approve(address spender, uint256 amount) returns (bool); // permit a spender
  function allowance(address owner, address spender) returns (uint256); // remaining permit
  function transferFrom(address from, address to, uint amount) returns (bool); // spender pulls
}`, 'solidity')+
  info(`ERC-20 also mandates two <b>events</b> — <code>Transfer</code> and <code>Approval</code> — that every conforming token emits; wallets and explorers like Etherscan depend on them to track activity without scanning every block. (And <code>name</code>, <code>symbol</code>, <code>decimals</code> are optional extensions — near-universal, but technically not required by the standard.)`)+
  tech(`Internally it’s about as simple as it sounds: a mapping <code>balances[address] => uint256</code>, and <code>transfer</code> just does <code>balances[me] -= amt; balances[you] += amt;</code> plus a <code>Transfer</code> event so explorers can see it. There is no "coin" object — only the ledger inside the contract. This is also why a scam token can look real (it implements the interface) while hiding a malicious <code>transfer</code> that, say, blocks you from selling.`)+

  h2('The approve dance — and its dark side')+
  `<p>Here’s a puzzle: if a token contract holds the balances, how does <b>Uniswap</b> move your tokens during a swap? It can’t just take them. So ERC-20 uses a two-step <b>allowance</b> pattern:</p>`+
  steps([
    {h:'You call approve(Uniswap, amount)', p:'You tell the token contract "Uniswap is allowed to spend up to this much of mine." This is a transaction (costs gas).'},
    {h:'Uniswap calls transferFrom(you, pool, amount)', p:'Now, during your swap, Uniswap pulls the approved amount from you into the pool. The token checks the allowance and decrements it.'}
  ])+
  `<p>That’s why your first interaction with a new app often needs <b>two</b> transactions: an "Approve", then the actual action. Convenient — but it’s also one of DeFi’s biggest footguns.</p>`+
  danger(`Many apps ask to approve an <b>unlimited</b> amount so you never have to approve again. The problem: that approval is a standing permission. If that app’s contract is buggy or malicious — or you approved a <b>scam</b> site pretending to be real — it can drain that token from your wallet whenever it likes, long after you forgot about it. Approval-drainer scams have stolen <b>hundreds of millions</b>. Defenses: approve only what you need, and periodically review/revoke old approvals (tools like revoke.cash). We’ll return to this in Chapter 16.`)+

  h2('Decimals: the 6-vs-18 gotcha')+
  `<p>Smart contracts don’t do fractions, so tokens store whole numbers and a <code>decimals</code> value tells apps where to put the point. Most tokens use 18 decimals (1 token = 10¹⁸ base units, mirroring ETH’s "wei"). But — critically — <b>USDC and USDT use 6</b>.</p>`+
  warn(`That mismatch has caused real bugs and exploits: code that assumes 18 decimals will be off by a factor of 10¹² when handed USDC. If you ever build on-chain, never hard-code 18 — always read <code>decimals()</code>.`)+

  h2('Wrapped tokens: meet WETH')+
  `<p>Plot twist: <b>ETH itself is not an ERC-20 token.</b> It predates the standard and is handled specially by the protocol. So contracts that expect the ERC-20 interface can’t handle raw ETH. The fix is <b>WETH</b> ("wrapped ETH") — a simple contract where you deposit 1 ETH and get 1 WETH (a normal ERC-20), redeemable 1:1 anytime. It’s the same value in an ERC-20 wrapper so it can flow through DeFi.</p>`+
  flow([{l:'1 ETH',k:''},'→',{l:'deposit',k:''},'→',{l:'WETH contract',k:'accent'},'→',{l:'1 WETH (ERC-20)',k:'green'}], 'Wrapping turns "special" ETH into a standard token apps can handle — and unwrapping reverses it 1:1.')+

  h2('NFTs: when each token is unique')+
  `<p>For unique items, two standards dominate: <b>ERC-721</b> (each token has a unique <code>tokenId</code> and a single owner — art, domains, memberships) and <b>ERC-1155</b> (one contract managing many token types at once — handy for games). An NFT’s image usually isn’t on-chain; the token stores a pointer (<code>tokenURI</code>) to metadata. The <i>ownership record</i> is on-chain and unforgeable; the picture is hosted elsewhere.</p>`+
  info(`NFTs aren’t just JPEGs. A Uniswap v3 liquidity position is an NFT (each position is unique). So are some bonds, tickets, and identity credentials. "Non-fungible" simply means "individually distinct and tracked", which is useful far beyond art.`)+

  h2('Common misconceptions')+
  myth([
    {myth:'"Holding a token means I have coins in my wallet."', reality:'You have a balance recorded inside that token’s contract, tied to your address. Your wallet just reads and displays it. Add the token’s address to see balances "appear".'},
    {myth:'"Approving a token is harmless, like a login."', reality:'An approval is a real, standing spending permission. Malicious approvals are a top drain vector — always check what you’re approving and for how much.'},
    {myth:'"An NFT means I own the image."', reality:'You own an on-chain record pointing to the asset. Rights to the underlying art depend entirely on the project’s licensing — often you don’t own copyright at all.'}
  ])+

  callout('tip','Carry this forward',`A token is a contract holding a balance spreadsheet; ERC-20 is the shared interface that makes them all interoperable. The <b>approve → transferFrom</b> dance is how apps move your tokens — powerful and risky, so approve deliberately. Next: the most important tokens in DeFi, the ones designed <i>not</i> to move — <b>stablecoins</b>.`)+

  quiz('q-tokens', [
    {q:'During a Uniswap swap, how does the app move your tokens into the pool?',
     opts:['It owns your tokens directly','You approve it, then it calls transferFrom to pull them','It mints new tokens','Tokens move automatically with no permission'],
     a:1, e:'ERC-20 uses an allowance: you approve a spender, and it later calls transferFrom up to that allowance. That’s why new apps often need an "Approve" transaction first.'},
    {q:'Why is approving an "unlimited" amount risky?',
     opts:['It costs more gas','It’s a standing permission a buggy or malicious contract can later exploit to drain that token','It locks your tokens forever','It’s actually completely safe'],
     a:1, e:'The approval persists. If that contract is compromised or was a scam, it can pull the approved token from your wallet at any time. Approve minimally and revoke stale approvals.'},
    {q:'Why does WETH exist?',
     opts:['ETH is too valuable to use directly','ETH predates ERC-20 and isn’t one, so WETH wraps it into a standard token','To avoid gas fees','To make ETH non-fungible'],
     a:1, e:'Raw ETH doesn’t implement the ERC-20 interface, so contracts expecting a standard token use WETH — 1:1 wrapped ETH that behaves like any ERC-20.'}
  ])
});
