/* Chapter 9 — Lending, borrowing & liquidations */
COURSE.push({
  num:9, id:'lending', level:'intermediate', icon:'🏛️',
  title:'Lending, borrowing & liquidations',
  lead:'Earn interest by supplying your crypto, or borrow against it without selling. No bank, no credit check, no paperwork — just collateral, code, and one number that decides whether you survive: the health factor.',
  est:'14 min',
  html:

  `<p>Lending is the second giant of DeFi (after exchanges). Protocols like <b>Aave</b> and <b>Compound</b> are essentially automated money-market pools: some people deposit assets to earn interest, others borrow from the pool by posting collateral. There are no loan officers and no credit scores — everything is enforced by code and by one rule: <b>you must always have more collateral locked than you’ve borrowed.</b></p>`+

  h2('Two sides of one pool')+
  eli5(`Picture a giant shared pot of money. <b>Suppliers</b> pour assets in and earn interest for letting others use them. <b>Borrowers</b> take assets out — but only if they first lock up <i>more</i> value as collateral, like leaving a $150 deposit to borrow $100. The interest borrowers pay is what suppliers earn. The whole thing balances itself with no manager.`)+
  cards([
    {ico:'📥', h:'Supply', p:'Deposit USDC/ETH, earn interest, receive a receipt token (aToken) that grows in value. Withdraw anytime there’s liquidity.'},
    {ico:'📤', h:'Borrow', p:'Lock collateral, borrow up to a limit against it, pay interest. Useful for leverage, shorting, or cash without selling.'}
  ])+

  h2('Why over-collateralize?')+
  `<p>At a bank, you borrow $200k for a house you don’t fully own — the bank trusts your identity, income, and credit history. DeFi has <b>none of that</b>: borrowers are anonymous addresses with no recourse if they vanish. So the only collateral the code can trust is collateral it already holds. You deposit $150 of ETH to borrow $100 of USDC. It feels backwards ("why borrow less than I put in?") until you see <i>why</i> people do it — covered below.</p>`+

  h2('The number that rules everything: health factor')+
  `<p>Each asset has a <b>liquidation threshold</b> — the maximum fraction of its value you can borrow against before you’re in danger (e.g., 82.5% for ETH). You can usually <i>borrow</i> a little less than this — the "max LTV", say 80% — so there’s a small buffer between your borrow limit and the liquidation line. Your safety is summarized in one number, the <b>health factor</b>:</p>`+
  formula('health factor = ( collateral × liquidation threshold ) ÷ total borrowed', 'HF above 1 = safe. HF below 1 = your position can be liquidated by anyone.')+
  `<p>So if you deposit $10,000 of ETH (82.5% threshold) and borrow $5,000 of USDC, your HF = (10,000 × 0.825) / 5,000 = <b>1.65</b>. Comfortable. But if ETH falls, the numerator shrinks and HF drops toward the danger line. Simulate it — drag the ETH price down and watch the gauge go red:</p>`+
  widget('health', {})+

  h2('Liquidations: what happens at HF < 1')+
  `<p>When your health factor dips below 1, your collateral is no longer comfortably covering your debt, and the protocol opens you up to <b>liquidation</b>. Anyone (usually a bot) can step in, repay part of your debt, and seize your collateral <b>at a discount</b> — the "liquidation bonus", typically 5–10%. That bonus is the bribe that makes someone do the cleanup instantly, keeping the pool solvent.</p>`+
  example(
    `You deposited $10,000 ETH (82.5% threshold) and borrowed $5,000 USDC (HF 1.65). ETH then drops ~45% to about <b>$5,500</b> of collateral value. Now HF = (5,500 × 0.825)/5,000 = <b>0.9075</b> — below 1. A liquidator repays your debt — and because your health factor is well below 0.95, they can clear up to the entire $5,000 at once — seizing the matching collateral plus the bonus. You keep whatever’s left, but you paid the penalty. <b>Your liquidation price was the level where HF hits 1</b> — knowing it in advance is how borrowers stay safe.`)+
  warn(`Liquidation is automatic and merciless — there’s no grace period, margin call email, or human to plead with. In fast crashes, <b>cascades</b> happen: liquidations sell collateral, pushing prices lower, triggering more liquidations. Borrowers survive by keeping a fat safety buffer (HF well above 1.5–2) and watching volatile collateral.`)+

  h2('Where does the interest rate come from?')+
  eli5(`The rate isn’t set by a banker — it’s set by <b>how crowded the pool is</b>. This is "utilization": the fraction of supplied funds currently borrowed. Low utilization → cheap to borrow, low yield for suppliers. As the pool empties out, rates rise sharply (a "kinked" curve) to lure more suppliers and discourage borrowing — making sure there’s always some liquidity left for withdrawals.`)+
  flow([{l:'Low utilization',k:'green'},'→','rates low','·','·',{l:'High utilization',k:'accent'},'→',{l:'rates spike',k:''}], 'Interest rates rise with utilization — gently at first, then steeply past an "optimal" point — to keep the pool liquid.')+

  h2('Receipt tokens and why people borrow')+
  `<p>When you supply, you get a <b>receipt token</b> (Aave’s aTokens, Compound’s cTokens) representing your deposit + accrued interest. It’s itself a token you can move or use elsewhere — composability again. As for <i>why</i> borrow when you must over-collateralize:</p>`+
  cards([
    {ico:'🚫💸', h:'Don’t sell (taxes)', p:'Get spendable cash against your ETH without a taxable sale — keep your upside exposure.'},
    {ico:'📈', h:'Leverage', p:'Borrow a stablecoin, buy more ETH, redeposit — amplified exposure (and amplified liquidation risk).'},
    {ico:'📉', h:'Short', p:'Borrow an asset you think will fall, sell it, buy it back cheaper later.'}
  ])+
  stats([
    {v:'$55B+', l:'supplied across Aave (2025)', n:'The largest DeFi lending protocol — peaked near $75B in 2025.'},
    {v:'$3T+', l:'all-time assets supplied to Aave', n:'Cumulative — the scale of on-chain credit is real.'},
    {v:'5–10%', l:'typical liquidation bonus', n:'The discount liquidators earn for keeping the system solvent.'}
  ])+

  h2('Common misconceptions')+
  myth([
    {myth:'"Borrowing in DeFi is like a bank loan I pay back monthly."', reality:'There’s no schedule — interest just accrues. You can repay anytime, but if your collateral falls and HF < 1, you’re liquidated immediately, no warning.'},
    {myth:'"Why borrow $100 by locking $150? That’s pointless."', reality:'You unlock liquidity without selling (avoiding taxes), gain leverage, or short an asset — all while keeping exposure to your collateral.'},
    {myth:'"A health factor of 1.05 is fine, it’s above 1."', reality:'It’s one small dip from liquidation. Prudent borrowers keep a large buffer (HF 1.5–2+) precisely because crypto moves fast.'}
  ])+

  callout('tip','Carry this forward',`DeFi lending is a self-balancing pool: suppliers earn, borrowers post collateral, and <b>health factor = (collateral × threshold) ÷ debt</b> decides everything. Drop below 1 and liquidators seize your collateral at a discount. Keep a healthy buffer. Now that you can supply, borrow, and LP — let’s ask the question everyone really wants answered: where does all this <b>yield</b> come from, and is it real?`)+

  quiz('q-lending', [
    {q:'You deposit $10,000 of ETH (82.5% liquidation threshold) and borrow $5,000. What is your health factor?',
     opts:['0.50','1.00','1.65','2.00'],
     a:2, e:'HF = (10,000 × 0.825) / 5,000 = 1.65. Above 1 means safe; the bigger the buffer, the more price drop you can survive.'},
    {q:'What triggers a liquidation?',
     opts:['Missing a monthly payment','Health factor falling below 1','Borrowing any amount','The protocol’s admin deciding to'],
     a:1, e:'When HF < 1, your collateral no longer safely covers your debt, so anyone can repay part of it and seize collateral at a discount. It’s automatic and immediate.'},
    {q:'Why do DeFi loans require more collateral than the amount borrowed?',
     opts:['To make the protocol rich','Because borrowers are anonymous with no credit history or recourse','It’s a legal requirement','To slow down trading'],
     a:1, e:'With no identity or credit checks, the only trust the code has is the collateral it already holds — so it must exceed the loan to stay safe.'}
  ])
});
