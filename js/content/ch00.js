/* Chapter 0 — Welcome / landing */
COURSE.push({
  num: 0, id:'welcome', level:'start', icon:'👋',
  title:'Welcome to DeFi, Decoded',
  lead:'A hands-on, illustrated field guide to Decentralized Finance — from "what even is a blockchain" to flash loans and MEV. Explained like you are smart but new, with live simulators you can poke.',
  est:'3 min read',
  html:
    '<div class="hero reveal">'+
      '<h1>Finance, rebuilt<br/>without the middlemen.</h1>'+
      '<p class="sub">DeFi lets strangers across the world lend, trade, borrow, and earn — with no bank, broker, or company in the middle. Just code on a shared computer that nobody owns. This guide takes you from zero to genuinely fluent.</p>'+
      '<div class="hero-stats">'+
        '<div class="hs"><b>16</b><span>chapters</span></div>'+
        '<div class="hs"><b>3</b><span>levels</span></div>'+
        '<div class="hs"><b>9+</b><span>live simulators</span></div>'+
        '<div class="hs"><b>0</b><span>backend / tracking</span></div>'+
      '</div>'+
      '<div style="margin-top:28px"><button class="btn primary" data-go="why-defi" style="font-size:16px;padding:14px 26px">Start the journey →</button></div>'+
    '</div>'+

    hr()+

    h2('How this guide works')+
    cards([
      {ico:'🧒', h:'Analogy first, then depth', p:'Every idea starts with a plain everyday picture, then we lift the hood and show the real mechanics — math, code, and all.'},
      {ico:'🕹️', h:'Learn by poking', p:'Drag sliders on real simulators: watch an AMM price move, impermanent loss grow, or a loan get liquidated in real time.'},
      {ico:'💾', h:'Fully offline & private', p:'No server, no sign-in, no analytics. Your progress lives in your browser’s local storage. Close the tab, come back, continue.'},
      {ico:'🧭', h:'Your pace, your order', p:'Follow the path top-to-bottom, or jump around. Press / to search any concept. Chapters mark themselves done as you go.'}
    ])+

    h2('The path ahead')+
    lead('Three levels, building on each other. Green is foundational, amber is the core DeFi machinery, red is the deep end.')+
    '<div class="path">'+
      pathItem('1–4','Beginner — the foundations','beginner','What money problems DeFi solves, how blockchains work, Ethereum &amp; gas, and the wallet that is your identity and your bank.')+
      pathItem('5–10','Intermediate — the machinery','intermediate','Tokens, stablecoins, decentralized exchanges (the famous x·y=k), liquidity &amp; impermanent loss, lending &amp; liquidations, and earning yield.')+
      pathItem('11–16','Advanced — the deep end','advanced','DAOs &amp; governance, oracles, Layer-2 rollups &amp; bridges, flash loans &amp; MEV, perps &amp; derivatives, and how to not get rekt.')+
    '</div>'+

    h2('Who is this for?')+
    info('You are comfortable with technology (maybe you even write code) but DeFi still feels like a wall of jargon — "AMM", "impermanent loss", "liquidation", "MEV". You want the real mental models, not hype and not a glossary. That is exactly who this is built for. No finance degree required; curiosity required.')+

    h2('One important thing before we start')+
    '<div class="disclaimer"><b>This is education, not financial advice.</b> DeFi is genuinely powerful and genuinely risky: smart contracts have bugs, prices swing violently, and scams are everywhere. Nothing here is a recommendation to buy, sell, or invest in anything. We will spend real time on the risks precisely because understanding them is the whole point. Never risk money you cannot afford to lose, and verify everything yourself.</div>'+

    '<div class="complete-cta" style="margin-top:34px"><p style="margin-bottom:14px;color:var(--text-dim)">Ready? Let’s find out why this whole thing exists in the first place.</p><button class="btn primary" data-go="why-defi">Chapter 1: Why DeFi exists →</button></div>'
});

function pathItem(n, title, lvl, desc){
  var go = lvl==='beginner'?'why-defi':lvl==='intermediate'?'tokens':'governance';
  return '<div class="path-item reveal" data-go="'+go+'"><div class="pn">'+n+'</div><div class="pt"><b>'+title+'</b><p>'+desc+'</p></div></div>';
}
