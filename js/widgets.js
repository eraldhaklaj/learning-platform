/* ============================================================================
   widgets.js — interactive, animated learning widgets
   Each function receives the mount element and renders + wires itself.
   Registered on window.WIDGETS; app.js calls them after each chapter renders.
   ========================================================================== */
window.WIDGETS = (function(){

  /* ---------- shared utils ---------- */
  function cssVar(name){ return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function fmt(n, d){ d = (d==null?2:d); if(!isFinite(n)) return '—'; return Number(n).toLocaleString('en-US',{minimumFractionDigits:d, maximumFractionDigits:d}); }
  function fmtUSD(n, d){ return '$'+fmt(n, d==null?2:d); }
  function clamp(v,a,b){ return Math.max(a, Math.min(b, v)); }
  function head(ico, title, tag){
    return '<div class="w-head"><span class="ico">'+ico+'</span><b>'+title+'</b>'+(tag?'<span class="w-tag">'+tag+'</span>':'')+'</div>';
  }
  function slider(id, label, min, max, val, step, unit){
    return '<div class="slider-row"><label for="'+id+'">'+label+'</label>'+
           '<output id="'+id+'_out">'+val+(unit||'')+'</output>'+
           '<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+val+'" step="'+(step||1)+'"></div>';
  }
  function readout(rows){
    return '<div class="readout">'+rows.map(function(r){
      return '<div class="r '+(r.cls||'')+'" id="'+(r.id||'')+'"><span class="rl">'+r.l+'</span><span class="rv" id="'+(r.id?r.id+'_v':'')+'">'+r.v+'</span></div>';
    }).join('')+'</div>';
  }
  // hi-dpi canvas
  function setupCanvas(cv, h){
    var dpr = window.devicePixelRatio || 1;
    var w = cv.offsetWidth || (cv.parentElement && cv.parentElement.offsetWidth) || 360;
    h = h || Math.round(w*0.62);
    cv.width = w*dpr; cv.height = h*dpr;
    cv.style.height = h+'px';
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);
    return { ctx:ctx, w:w, h:h };
  }

  var W = {};

  /* ============================================================
     QUIZ
     ============================================================ */
  W.quiz = function(el){
    var questions;
    try { questions = JSON.parse(decodeURIComponent(el.getAttribute('data-q'))); }
    catch(e){ el.innerHTML = '<div class="w-body">Quiz failed to load.</div>'; return; }
    var title = el.getAttribute('data-title') || 'Quick knowledge check';
    var idx = 0, answered = [], score = 0;

    el.innerHTML = head('🧠', title, 'quiz') + '<div class="w-body" id="qbody"></div>';
    var body = el.querySelector('#qbody');

    function renderQ(){
      var q = questions[idx];
      var letters = ['A','B','C','D','E','F'];
      var opts = q.opts.map(function(o,i){
        return '<button class="q-opt" data-i="'+i+'"><span class="key">'+letters[i]+'</span><span>'+o+'</span></button>';
      }).join('');
      body.innerHTML =
        '<div class="q-head"><span class="ico">❓</span><h3>Question '+(idx+1)+'</h3><span class="q-prog">'+(idx+1)+' / '+questions.length+'</span></div>'+
        '<div class="q-text">'+q.q+'</div>'+
        '<div class="q-opts">'+opts+'</div>'+
        '<div class="q-explain" id="qexp"></div>'+
        '<div class="q-nav" id="qnav"></div>';
      var picked = answered[idx];
      var optBtns = body.querySelectorAll('.q-opt');
      optBtns.forEach(function(btn){
        btn.addEventListener('click', function(){
          if(answered[idx] != null) return;
          var i = +btn.getAttribute('data-i');
          answered[idx] = i;
          if(i === q.a) score++;
          reveal();
        });
      });
      if(picked != null) reveal();
    }
    function reveal(){
      var q = questions[idx];
      var optBtns = body.querySelectorAll('.q-opt');
      optBtns.forEach(function(btn){
        var i = +btn.getAttribute('data-i');
        btn.disabled = true;
        if(i === q.a) btn.classList.add('correct');
        else if(i === answered[idx]) btn.classList.add('wrong');
      });
      var exp = body.querySelector('#qexp');
      var ok = answered[idx] === q.a;
      exp.innerHTML = '<b style="color:'+(ok?'var(--success)':'var(--danger)')+'">'+(ok?'✓ Correct! ':'✗ Not quite. ')+'</b>'+(q.e||'');
      exp.classList.add('show');
      var nav = body.querySelector('#qnav');
      if(idx < questions.length-1){
        nav.innerHTML = '<button class="btn primary" id="qnext">Next question →</button>';
        nav.querySelector('#qnext').addEventListener('click', function(){ idx++; renderQ(); });
      } else {
        nav.innerHTML = '<button class="btn primary" id="qfin">See my score →</button>';
        nav.querySelector('#qfin').addEventListener('click', finish);
      }
    }
    function finish(){
      var pct = Math.round(score/questions.length*100);
      var msg = pct===100?'Flawless. You really get this. 🏆':pct>=66?'Solid understanding. 👏':pct>=34?'Good start — maybe re-skim this chapter. 📖':'No worries — review and try again. You got this. 💪';
      body.innerHTML = '<div class="q-done"><div class="score">'+score+' / '+questions.length+'</div>'+
        '<p class="muted" style="margin:8px 0 16px">'+msg+'</p>'+
        '<button class="btn" id="qretry">↺ Try again</button></div>';
      body.querySelector('#qretry').addEventListener('click', function(){ idx=0; answered=[]; score=0; renderQ(); });
    }
    renderQ();
  };

  /* ============================================================
     AMM — constant product x*y=k swap simulator
     attrs: data-x (reserve token X), data-y (reserve USDC), data-xs (X symbol)
     ============================================================ */
  W.amm = function(el){
    var X0 = +(el.getAttribute('data-x') || 10);      // e.g. 10 ETH
    var Y0 = +(el.getAttribute('data-y') || 20000);   // e.g. 20000 USDC
    var XS = el.getAttribute('data-xs') || 'ETH';
    var FEE = 0.003;
    var k = X0 * Y0;

    el.innerHTML = head('🔁', 'Live AMM: the x · y = k swap machine', 'interactive') +
      '<div class="w-body"><div class="w-grid">'+
        '<div><canvas id="ammcv"></canvas><div class="cap muted" style="font-size:12px;text-align:center;margin-top:6px">The curve is x·y=k. A swap slides the dot along it — the steeper it gets, the worse your price.</div></div>'+
        '<div>'+
          '<div class="muted" style="font-size:13px;margin-bottom:6px">Pool: <b style="color:var(--text)">'+X0+' '+XS+'</b> + <b style="color:var(--text)">'+fmt(Y0,0)+' USDC</b> &nbsp;·&nbsp; k = '+fmt(k,0)+'</div>'+
          '<div id="ammdir" style="display:flex;gap:8px;margin:10px 0">'+
            '<button class="btn ghost" data-dir="sell" style="flex:1">Sell '+XS+' → USDC</button>'+
            '<button class="btn ghost" data-dir="buy" style="flex:1">Buy '+XS+' ← USDC</button>'+
          '</div>'+
          slider('ammamt','Trade size', 0, 100, 10, 0.5, '%')+
          readout([
            {l:'Spot price (before)', v:'', id:'amm_p0'},
            {l:'You send', v:'', id:'amm_in'},
            {l:'You receive', v:'', id:'amm_out', cls:'hl'},
            {l:'Effective price', v:'', id:'amm_eff'},
            {l:'New spot price (after)', v:'', id:'amm_p1'},
            {l:'Price impact', v:'', id:'amm_imp'},
            {l:'LP fee (0.30%)', v:'', id:'amm_fee'}
          ])+
        '</div>'+
      '</div></div>';

    var cv = el.querySelector('#ammcv');
    var amt = el.querySelector('#ammamt');
    var amtOut = el.querySelector('#ammamt_out');
    var dir = 'sell';
    el.querySelectorAll('#ammdir [data-dir]').forEach(function(b){
      b.addEventListener('click', function(){ dir = b.getAttribute('data-dir'); el.querySelectorAll('#ammdir .btn').forEach(function(x){x.classList.remove('primary');}); b.classList.add('primary'); update(); });
    });
    el.querySelector('#ammdir [data-dir="sell"]').classList.add('primary');

    function compute(){
      var pct = +amt.value/100;
      var p0 = Y0 / X0;
      var inAmt, outAmt, x1, y1, sym, fee;
      if(dir === 'sell'){
        inAmt = X0 * pct;                       // sell pct of pool-equivalent X
        var inAfterFee = inAmt * (1-FEE);
        x1 = X0 + inAfterFee;
        y1 = k / x1;
        outAmt = Y0 - y1;
        fee = inAmt * FEE * p0;
        sym = {inU:XS, outU:'USDC'};
      } else {
        // buy X with USDC: send USDC
        inAmt = Y0 * pct;
        var inAfterFeeB = inAmt * (1-FEE);
        y1 = Y0 + inAfterFeeB;
        x1 = k / y1;
        outAmt = X0 - x1;
        fee = inAmt * FEE;
        sym = {inU:'USDC', outU:XS};
      }
      var p1 = y1 / x1;
      var eff = dir==='sell' ? (outAmt / inAmt) : (inAmt / outAmt);
      var impact = Math.abs(eff - p0) / p0 * 100; // execution price vs pre-trade spot (matches Δx/(x+Δx))
      return { pct:pct, p0:p0, p1:p1, inAmt:inAmt, outAmt:outAmt, eff:eff, impact:impact, fee:fee, x1:x1, y1:y1, sym:sym };
    }

    function update(){
      var r = compute();
      amtOut.textContent = (+amt.value).toFixed(1)+'%';
      el.querySelector('#amm_p0_v').textContent = fmtUSD(r.p0)+' / '+XS;
      el.querySelector('#amm_in_v').textContent = (r.sym.inU===XS? fmt(r.inAmt,4)+' '+XS : fmtUSD(r.inAmt));
      el.querySelector('#amm_out_v').textContent = (r.sym.outU===XS? fmt(r.outAmt,4)+' '+XS : fmtUSD(r.outAmt));
      el.querySelector('#amm_eff_v').textContent = fmtUSD(r.eff)+' / '+XS;
      el.querySelector('#amm_p1_v').textContent = fmtUSD(r.p1)+' / '+XS;
      var impEl = el.querySelector('#amm_imp');
      el.querySelector('#amm_imp_v').textContent = r.impact.toFixed(2)+'%';
      impEl.className = 'r '+(r.impact>10?'bad':r.impact>3?'':'good');
      el.querySelector('#amm_fee_v').textContent = fmtUSD(r.fee);
      draw(r);
    }

    function draw(r){
      var c = setupCanvas(cv);
      var ctx = c.ctx, w = c.w, h = c.h, pad = 34;
      ctx.clearRect(0,0,w,h);
      // domain: x from 0.4*X0 to 2.2*X0
      var xmin = X0*0.35, xmax = X0*2.4;
      var ymax = k / xmin, ymin = k / xmax;
      function px(x){ return pad + (x-xmin)/(xmax-xmin)*(w-pad-10); }
      function py(y){ return (h-pad) - (y-ymin)/(ymax-ymin)*(h-pad-10); }
      // grid
      ctx.strokeStyle = cssVar('--border-soft'); ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(pad,10); ctx.lineTo(pad,h-pad); ctx.lineTo(w-6,h-pad); ctx.stroke();
      // curve
      ctx.strokeStyle = cssVar('--accent'); ctx.lineWidth=2.5; ctx.beginPath();
      for(var i=0;i<=120;i++){ var x = xmin + (xmax-xmin)*i/120; var y=k/x; var X=px(x),Y=py(y); if(i===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); }
      ctx.stroke();
      // start point
      ctx.fillStyle = cssVar('--text-mute');
      ctx.beginPath(); ctx.arc(px(X0),py(Y0),5,0,7); ctx.fill();
      ctx.font='11px '+cssVar('--font-sans'); ctx.fillText('start', px(X0)+8, py(Y0)-6);
      // new point
      var nx = r.x1, ny = r.y1;
      ctx.fillStyle = cssVar('--accent-2');
      ctx.beginPath(); ctx.arc(px(nx),py(ny),6.5,0,7); ctx.fill();
      // connecting move
      ctx.strokeStyle = cssVar('--accent-2'); ctx.setLineDash([4,4]); ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.moveTo(px(X0),py(Y0)); ctx.lineTo(px(nx),py(ny)); ctx.stroke(); ctx.setLineDash([]);
      // axes labels
      ctx.fillStyle = cssVar('--text-mute'); ctx.font='11px '+cssVar('--font-sans');
      ctx.fillText(XS+' reserve →', w/2-26, h-8);
      ctx.save(); ctx.translate(12,h/2+30); ctx.rotate(-Math.PI/2); ctx.fillText('USDC reserve →',0,0); ctx.restore();
    }

    amt.addEventListener('input', update);
    update();
    function _onResize(){ if(el.isConnected) update(); else window.removeEventListener('resize', _onResize); }
    window.addEventListener('resize', _onResize);
  };

  /* ============================================================
     IMPERMANENT LOSS explorer
     ============================================================ */
  W.il = function(el){
    el.innerHTML = head('⚖️', 'Impermanent loss explorer', 'interactive') +
      '<div class="w-body"><div class="w-grid">'+
        '<div><canvas id="ilcv"></canvas><div class="cap muted" style="font-size:12px;text-align:center;margin-top:6px">IL vs price change. Notice it is always ≤ 0 and symmetric-ish: the pool always lags simply holding.</div></div>'+
        '<div>'+
          '<div class="muted" style="font-size:13px;margin-bottom:8px">You deposit <b style="color:var(--text)">1 ETH + 2,000 USDC</b> at ETH = $2,000 into a 50/50 pool.</div>'+
          slider('ilprice','New ETH price', 250, 10000, 4000, 50, '')+
          readout([
            {l:'Price change', v:'', id:'il_chg'},
            {l:'Value if you just HODL’d', v:'', id:'il_hodl'},
            {l:'Value of LP position', v:'', id:'il_lp', cls:'hl'},
            {l:'Impermanent loss', v:'', id:'il_il', cls:'bad'},
            {l:'Pool now holds', v:'', id:'il_comp'}
          ])+
          '<div class="muted" style="font-size:12.5px;margin-top:10px">IL is “impermanent” because it only becomes real if you withdraw at this price. Trading fees you earned can offset it.</div>'+
        '</div>'+
      '</div></div>';

    var P0 = 2000, X0 = 1, Y0 = 2000, k = X0*Y0;
    var cv = el.querySelector('#ilcv');
    var s = el.querySelector('#ilprice');
    var sOut = el.querySelector('#ilprice_out');

    function ilFor(p){ // p = price ratio new/old
      return 2*Math.sqrt(p)/(1+p) - 1;
    }
    function update(){
      var P1 = +s.value;
      sOut.textContent = '$'+fmt(P1,0);
      var p = P1/P0;
      // after arb: x1 = sqrt(k/P1), y1 = sqrt(k*P1)
      var x1 = Math.sqrt(k/P1), y1 = Math.sqrt(k*P1);
      var vLP = x1*P1 + y1;
      var vHODL = X0*P1 + Y0;
      var il = ilFor(p); // negative
      el.querySelector('#il_chg_v').textContent = (p>=1?'+':'')+fmt((p-1)*100,1)+'%  ('+fmt(p,2)+'×)';
      el.querySelector('#il_hodl_v').textContent = fmtUSD(vHODL);
      el.querySelector('#il_lp_v').textContent = fmtUSD(vLP);
      el.querySelector('#il_il_v').textContent = fmt(il*100,2)+'%  ('+fmtUSD(vLP-vHODL)+')';
      el.querySelector('#il_comp_v').textContent = fmt(x1,4)+' ETH + '+fmt(y1,0)+' USDC';
      draw(P1);
    }
    function draw(P1){
      var c = setupCanvas(cv); var ctx=c.ctx,w=c.w,h=c.h,pad=34;
      ctx.clearRect(0,0,w,h);
      var rmin=0.2, rmax=5;
      function px(r){ return pad + (r-rmin)/(rmax-rmin)*(w-pad-10); }
      function py(v){ return 12 + (-v)/0.6*(h-pad-12); } // v in [-0.6,0]
      ctx.strokeStyle=cssVar('--border-soft'); ctx.beginPath(); ctx.moveTo(pad,12); ctx.lineTo(pad,h-pad); ctx.lineTo(w-6,h-pad); ctx.stroke();
      // zero line at top
      ctx.strokeStyle=cssVar('--border'); ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(pad,py(0)); ctx.lineTo(w-6,py(0)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=cssVar('--text-mute'); ctx.font='10px '+cssVar('--font-sans'); ctx.fillText('0% (break-even)', pad+4, py(0)-4);
      // IL curve
      ctx.strokeStyle=cssVar('--danger'); ctx.lineWidth=2.5; ctx.beginPath();
      for(var i=0;i<=160;i++){ var r=rmin+(rmax-rmin)*i/160; var v=ilFor(r); var Xp=px(r),Yp=py(v); if(i===0)ctx.moveTo(Xp,Yp); else ctx.lineTo(Xp,Yp); }
      ctx.stroke();
      // current point
      var pr = P1/P0, vv=ilFor(pr);
      ctx.fillStyle=cssVar('--accent-2'); ctx.beginPath(); ctx.arc(px(clamp(pr,rmin,rmax)),py(vv),6,0,7); ctx.fill();
      ctx.fillStyle=cssVar('--text-mute'); ctx.font='11px '+cssVar('--font-sans');
      ctx.fillText('1×', px(1)-6, h-pad+14); ctx.fillText('5×', px(5)-10, h-pad+14);
    }
    s.addEventListener('input', update);
    update();
    function _onResize(){ if(el.isConnected) update(); else window.removeEventListener('resize', _onResize); }
    window.addEventListener('resize', _onResize);
  };

  /* ============================================================
     HEALTH FACTOR / liquidation simulator
     ============================================================ */
  W.health = function(el){
    el.innerHTML = head('🩺', 'Borrow health & liquidation simulator', 'interactive') +
      '<div class="w-body"><div class="w-grid">'+
        '<div>'+
          slider('hf_coll','Collateral (ETH value)', 1000, 50000, 10000, 500, '')+
          slider('hf_lt','Liquidation threshold', 50, 90, 82, 1, '%')+
          slider('hf_debt','Borrowed (USDC)', 0, 30000, 5000, 250, '')+
          slider('hf_drop','ETH price change from now', -80, 80, 0, 1, '%')+
        '</div>'+
        '<div>'+
          '<div id="hf_gauge" style="text-align:center;padding:6px 0 14px"></div>'+
          readout([
            {l:'Collateral value now', v:'', id:'hf_cv'},
            {l:'Health factor', v:'', id:'hf_hf', cls:'hl'},
            {l:'Status', v:'', id:'hf_status'},
            {l:'Liquidation price (drop to)', v:'', id:'hf_liq'}
          ])+
        '</div>'+
      '</div></div>';
    var coll=el.querySelector('#hf_coll'), lt=el.querySelector('#hf_lt'), debt=el.querySelector('#hf_debt'), drop=el.querySelector('#hf_drop');
    function out(id,v){ el.querySelector('#'+id+'_out').textContent=v; }
    function update(){
      var coll0=+coll.value, ltv=+lt.value/100, debtV=+debt.value, dr=+drop.value/100;
      out('hf_coll','$'+fmt(coll0,0)); out('hf_lt',(+lt.value)+'%'); out('hf_debt','$'+fmt(debtV,0)); out('hf_drop',(dr>=0?'+':'')+(+drop.value)+'%');
      var collNow = coll0*(1+dr);
      var hf = debtV>0 ? (collNow*ltv)/debtV : Infinity;
      // liquidation price: collateral value where hf=1 -> collNeeded = debt/ltv ; as fraction of coll0
      var liqVal = ltv>0 ? debtV/ltv : Infinity; var liqPct = (coll0>0 && isFinite(liqVal)) ? (liqVal/coll0 - 1)*100 : 0;
      el.querySelector('#hf_cv_v').textContent = '$'+fmt(collNow,0);
      var hfEl=el.querySelector('#hf_hf'), hfv=el.querySelector('#hf_hf_v');
      hfv.textContent = isFinite(hf)?fmt(hf,2):'∞ (no debt)';
      hfEl.className='r '+(hf<1?'bad':hf<1.3?'':'good');
      var st=el.querySelector('#hf_status'), stv=el.querySelector('#hf_status_v');
      var label = hf<1?'⚠ LIQUIDATED':hf<1.15?'🟠 High risk':hf<1.6?'🟡 Caution':'🟢 Healthy';
      stv.textContent=label; st.className='r '+(hf<1?'bad':hf<1.6?'':'good');
      el.querySelector('#hf_liq_v').textContent = debtV>0 ? ('$'+fmt(liqVal,0)+'  ('+(liqPct).toFixed(1)+'% from start)') : '—';
      // gauge
      var g=el.querySelector('#hf_gauge');
      var pct = isFinite(hf)?clamp(hf/3,0,1):1;
      var col = hf<1?cssVar('--danger'):hf<1.6?cssVar('--warning'):cssVar('--success');
      g.innerHTML='<svg viewBox="0 0 120 70" style="width:170px"><path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="'+cssVar('--border')+'" stroke-width="10" stroke-linecap="round"/>'+
        '<path d="M10 60 A50 50 0 0 1 110 60" fill="none" stroke="'+col+'" stroke-width="10" stroke-linecap="round" stroke-dasharray="157" stroke-dashoffset="'+(157-157*pct)+'"/>'+
        '<text x="60" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="'+col+'">'+(isFinite(hf)?fmt(hf,2):'∞')+'</text>'+
        '<text x="60" y="66" text-anchor="middle" font-size="8" fill="'+cssVar('--text-mute')+'">HEALTH FACTOR</text></svg>';
    }
    [coll,lt,debt,drop].forEach(function(s){ s.addEventListener('input',update); });
    update();
  };

  /* ============================================================
     APY compounding visualizer
     ============================================================ */
  W.apy = function(el){
    el.innerHTML = head('📈', 'APR → APY: the magic of compounding', 'interactive') +
      '<div class="w-body"><div class="w-grid">'+
        '<div><canvas id="apycv"></canvas><div class="cap muted" style="font-size:12px;text-align:center;margin-top:6px">Same APR, more frequent compounding ⇒ higher effective yield (APY).</div></div>'+
        '<div>'+
          slider('apy_r','APR (advertised rate)', 1, 200, 20, 1, '%')+
          slider('apy_n','Compounds per year', 1, 365, 12, 1, '×')+
          slider('apy_p','Principal', 100, 100000, 1000, 100, '')+
          readout([
            {l:'Effective APY', v:'', id:'apy_apy', cls:'hl'},
            {l:'Value after 1 year', v:'', id:'apy_1y'},
            {l:'Value after 3 years', v:'', id:'apy_3y'},
            {l:'vs. simple (no compounding)', v:'', id:'apy_simple'}
          ])+
        '</div>'+
      '</div></div>';
    var r=el.querySelector('#apy_r'), n=el.querySelector('#apy_n'), p=el.querySelector('#apy_p');
    var cv=el.querySelector('#apycv');
    function update(){
      var R=+r.value/100, N=+n.value, P=+p.value;
      el.querySelector('#apy_r_out').textContent=(+r.value)+'%';
      el.querySelector('#apy_n_out').textContent=N+'×';
      el.querySelector('#apy_p_out').textContent='$'+fmt(P,0);
      var apy=Math.pow(1+R/N,N)-1;
      el.querySelector('#apy_apy_v').textContent=fmt(apy*100,2)+'%';
      el.querySelector('#apy_1y_v').textContent=fmtUSD(P*(1+apy));
      el.querySelector('#apy_3y_v').textContent=fmtUSD(P*Math.pow(1+apy,3));
      el.querySelector('#apy_simple_v').textContent=fmtUSD(P*(1+R))+'  (+'+fmt((apy-R)*P,2)+' extra)';
      draw(R,N,P,apy);
    }
    function draw(R,N,P,apy){
      var c=setupCanvas(cv); var ctx=c.ctx,w=c.w,h=c.h,pad=34;
      ctx.clearRect(0,0,w,h);
      var years=3; var maxV=P*Math.pow(1+apy,years);
      function px(t){ return pad+(t/years)*(w-pad-10); }
      function py(v){ return (h-pad)-((v-P)/(maxV-P||1))*(h-pad-12); }
      ctx.strokeStyle=cssVar('--border-soft'); ctx.beginPath(); ctx.moveTo(pad,12); ctx.lineTo(pad,h-pad); ctx.lineTo(w-6,h-pad); ctx.stroke();
      // simple line
      ctx.strokeStyle=cssVar('--text-mute'); ctx.lineWidth=1.5; ctx.setLineDash([5,4]); ctx.beginPath();
      for(var t=0;t<=years;t+=0.05){ var v=P*(1+R*t); var X=px(t),Y=py(v); if(t===0)ctx.moveTo(X,Y); else ctx.lineTo(X,Y); } ctx.stroke(); ctx.setLineDash([]);
      // compound curve
      ctx.strokeStyle=cssVar('--accent-2'); ctx.lineWidth=2.5; ctx.beginPath();
      for(var t2=0;t2<=years;t2+=0.02){ var v2=P*Math.pow(1+apy,t2); var X2=px(t2),Y2=py(v2); if(t2===0)ctx.moveTo(X2,Y2); else ctx.lineTo(X2,Y2); } ctx.stroke();
      ctx.fillStyle=cssVar('--text-mute'); ctx.font='11px '+cssVar('--font-sans');
      ctx.fillText('year 0',pad,h-pad+14); ctx.fillText('year 3',w-46,h-pad+14);
      ctx.fillStyle=cssVar('--accent-2'); ctx.fillText('compounded',w-92,18);
      ctx.fillStyle=cssVar('--text-mute'); ctx.fillText('simple',w-58,32);
    }
    [r,n,p].forEach(function(s){ s.addEventListener('input',update); });
    update();
    function _onResize(){ if(el.isConnected) update(); else window.removeEventListener('resize', _onResize); }
    window.addEventListener('resize', _onResize);
  };

  /* ============================================================
     GAS — fee calculator
     ============================================================ */
  W.gas = function(el){
    var PRESETS = [
      {k:'Send ETH', g:21000}, {k:'Send a token', g:65000},
      {k:'Uniswap swap', g:150000}, {k:'Complex / mint', g:280000}
    ];
    el.innerHTML = head('⛽', 'Gas fee calculator', 'interactive') +
      '<div class="w-body">'+
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px" id="gaspresets">'+
          PRESETS.map(function(p){ return '<button class="btn ghost" data-g="'+p.g+'" style="flex:1;min-width:118px;font-size:13px">'+p.k+'<br><span class="muted" style="font-size:11px">'+fmt(p.g,0)+' gas</span></button>'; }).join('')+
        '</div>'+
        '<div class="w-grid">'+
          '<div>'+
            slider('gasBase','Network base fee', 1, 150, 12, 1, ' gwei')+
            slider('gasTip','Priority fee (tip)', 0, 20, 1, 0.5, ' gwei')+
            slider('gasEth','ETH price', 1000, 6000, 3000, 50, '')+
          '</div>'+
          '<div>'+
            readout([
              {l:'Gas units', v:'', id:'gUnits'},
              {l:'Gas price (base + tip)', v:'', id:'gPrice'},
              {l:'Fee in ETH', v:'', id:'gFeeEth'},
              {l:'Fee in USD (mainnet)', v:'', id:'gFeeUsd', cls:'hl'},
              {l:'Same tx on a Layer-2', v:'', id:'gL2', cls:'good'}
            ])+
          '</div>'+
        '</div>'+
      '</div>';
    var units = 150000;
    var base = el.querySelector('#gasBase'), tip = el.querySelector('#gasTip'), eth = el.querySelector('#gasEth');
    el.querySelectorAll('#gaspresets [data-g]').forEach(function(b){
      b.addEventListener('click', function(){
        units = +b.getAttribute('data-g');
        el.querySelectorAll('#gaspresets .btn').forEach(function(x){ x.classList.remove('primary'); });
        b.classList.add('primary'); update();
      });
    });
    el.querySelectorAll('#gaspresets .btn')[2].classList.add('primary');
    function update(){
      el.querySelector('#gasBase_out').textContent = (+base.value)+' gwei';
      el.querySelector('#gasTip_out').textContent = (+tip.value)+' gwei';
      el.querySelector('#gasEth_out').textContent = '$'+fmt(+eth.value,0);
      var price = (+base.value) + (+tip.value);
      var feeEth = units * price * 1e-9;
      var feeUsd = feeEth * (+eth.value);
      el.querySelector('#gUnits_v').textContent = fmt(units,0);
      el.querySelector('#gPrice_v').textContent = price.toFixed(1)+' gwei';
      el.querySelector('#gFeeEth_v').textContent = feeEth.toFixed(6)+' ETH';
      el.querySelector('#gFeeUsd_v').textContent = fmtUSD(feeUsd);
      el.querySelector('#gL2_v').textContent = fmtUSD(feeUsd/1000)+'  (~1000× cheaper)';
    }
    [base, tip, eth].forEach(function(s){ s.addEventListener('input', update); });
    update();
  };

  /* ============================================================
     PERP — leverage & liquidation calculator
     ============================================================ */
  W.perp = function(el){
    var MM = 0.005; // maintenance margin (simplified)
    el.innerHTML = head('📊', 'Leverage & liquidation calculator', 'interactive') +
      '<div class="w-body">'+
        '<div id="perpdir" style="display:flex;gap:8px;margin-bottom:14px">'+
          '<button class="btn ghost" data-d="long" style="flex:1">📈 Long (bet up)</button>'+
          '<button class="btn ghost" data-d="short" style="flex:1">📉 Short (bet down)</button>'+
        '</div>'+
        '<div class="w-grid">'+
          '<div>'+
            slider('perpColl','Your margin (collateral)', 100, 5000, 500, 50, '')+
            slider('perpLev','Leverage', 1, 50, 20, 1, '×')+
            slider('perpEntry','Entry price', 1000, 6000, 3000, 50, '')+
          '</div>'+
          '<div>'+
            readout([
              {l:'Position size (notional)', v:'', id:'perpNot'},
              {l:'Liquidation price', v:'', id:'perpLiq', cls:'bad'},
              {l:'Adverse move to liquidation', v:'', id:'perpMove'},
              {l:'PnL per 1% price move', v:'', id:'perpPnl', cls:'hl'}
            ])+
            '<div class="muted" style="font-size:12.5px;margin-top:10px">Higher leverage = bigger position from the same margin, but a tiny adverse move wipes you out. This ignores fees &amp; funding.</div>'+
          '</div>'+
        '</div>'+
      '</div>';
    var dir = 'long';
    var coll = el.querySelector('#perpColl'), lev = el.querySelector('#perpLev'), entry = el.querySelector('#perpEntry');
    el.querySelectorAll('#perpdir [data-d]').forEach(function(b){
      b.addEventListener('click', function(){ dir = b.getAttribute('data-d'); el.querySelectorAll('#perpdir .btn').forEach(function(x){x.classList.remove('primary');}); b.classList.add('primary'); update(); });
    });
    el.querySelector('#perpdir [data-d="long"]').classList.add('primary');
    function update(){
      var c = +coll.value, L = +lev.value, e = +entry.value;
      el.querySelector('#perpColl_out').textContent = '$'+fmt(c,0);
      el.querySelector('#perpLev_out').textContent = L+'×';
      el.querySelector('#perpEntry_out').textContent = '$'+fmt(e,0);
      var notional = c * L;
      var movePct = Math.max(0, 1/L - MM); // fraction adverse move to liquidation
      var liq = dir==='long' ? e*(1 - movePct) : e*(1 + movePct);
      el.querySelector('#perpNot_v').textContent = fmtUSD(notional,0);
      el.querySelector('#perpLiq_v').textContent = fmtUSD(liq,0)+'  ('+(dir==='long'?'-':'+')+fmt(movePct*100,1)+'%)';
      el.querySelector('#perpMove_v').textContent = fmt(movePct*100,2)+'%';
      el.querySelector('#perpPnl_v').textContent = '±'+fmtUSD(notional*0.01,2);
    }
    [coll, lev, entry].forEach(function(s){ s.addEventListener('input', update); });
    update();
  };

  /* ============================================================
     HASHER — live SHA-256 avalanche demo (real, in-browser)
     ============================================================ */
  W.hasher = function(el){
    el.innerHTML = head('#️⃣', 'Try it: a real SHA-256 hash', 'interactive') +
      '<div class="w-body">'+
        '<label style="font-size:13.5px;color:var(--text-dim);display:block;margin-bottom:6px">Type anything — watch the fingerprint change on every keystroke</label>'+
        '<input type="text" id="hashin" value="The Times 03/Jan/2009" style="width:100%;padding:12px 14px;border-radius:10px;border:1px solid var(--border);background:var(--surface-elev);color:var(--text);font-size:15px;margin-bottom:14px;font-family:var(--font-mono)">'+
        '<div class="readout">'+
          '<div class="r" style="display:block"><span class="rl">SHA-256 output — always exactly 64 hex characters</span><div id="hashout" style="font-family:var(--font-mono);font-size:13px;word-break:break-all;margin-top:8px;line-height:1.85;color:var(--text)"></div></div>'+
          '<div class="r hl"><span class="rl">Characters changed vs the previous keystroke</span><span class="rv" id="hashchg">—</span></div>'+
        '</div>'+
        '<div class="muted" style="font-size:12.5px;margin-top:8px">Same input always gives the same 64 characters. A one-letter edit scrambles roughly half of them — and you can never run it backwards. That is the avalanche effect, and it is why tampering is always obvious.</div>'+
      '</div>';
    var input = el.querySelector('#hashin'), out = el.querySelector('#hashout'), chg = el.querySelector('#hashchg');
    var prev = '', _seq = 0;
    function fallback(str){
      var hex = '';
      for(var s=0;s<8;s++){
        var h = (2166136261 ^ Math.imul(s, 0x9e3779b1)) >>> 0;
        for(var i=0;i<str.length;i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); h ^= h>>>13; }
        h = (h>>>0);
        hex += ('00000000'+h.toString(16)).slice(-8);
      }
      return hex;
    }
    function sha256hex(str){
      if(window.crypto && crypto.subtle && crypto.subtle.digest){
        try {
          return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
            .then(function(buf){ return Array.prototype.map.call(new Uint8Array(buf), function(b){ return ('0'+b.toString(16)).slice(-2); }).join(''); })
            .catch(function(){ return fallback(str); });
        } catch(e){ return Promise.resolve(fallback(str)); }
      }
      return Promise.resolve(fallback(str));
    }
    function render(hex){
      var html = '', changed = 0;
      for(var i=0;i<hex.length;i++){
        var c = hex.charAt(i), diff = prev && prev.charAt(i) !== c;
        if(diff) changed++;
        html += diff ? '<span style="color:var(--danger);font-weight:700">'+c+'</span>' : c;
      }
      out.innerHTML = html;
      chg.textContent = prev ? (changed + ' / 64  ('+Math.round(changed/64*100)+'%)') : '— (type to compare)';
      prev = hex;
    }
    function update(){ var s = ++_seq; sha256hex(input.value).then(function(hex){ if(s === _seq) render(hex); }); }
    input.addEventListener('input', update);
    update();
  };

  return W;
})();
