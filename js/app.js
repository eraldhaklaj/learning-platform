/* ============================================================================
   app.js — the engine: routing, progress, theme, search, reveal, widgets
   ========================================================================== */
(function(){
  'use strict';

  var LS_KEY = 'defi:v1';
  var COURSE = (window.COURSE || []).slice().sort(function(a,b){ return a.num - b.num; });
  var byId = {}; COURSE.forEach(function(c){ byId[c.id] = c; });
  if(!COURSE.length){ var _m = document.getElementById('chapterContainer'); if(_m) _m.innerHTML = '<p style="padding:48px;color:var(--text-dim)">Content failed to load — please refresh the page.</p>'; return; }

  var GROUPS = [
    { key:'start',        label:'Start here',  color:'var(--accent)' },
    { key:'beginner',     label:'Beginner',    color:'var(--b-beginner)' },
    { key:'intermediate', label:'Intermediate',color:'var(--b-intermediate)' },
    { key:'advanced',     label:'Advanced',    color:'var(--b-advanced)' }
  ];
  var LEVEL_BADGE = { start:'', beginner:'beginner', intermediate:'intermediate', advanced:'advanced' };

  /* ---------- state ---------- */
  function load(){
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch(e){ return {}; }
  }
  function save(){ try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch(e){} }
  var state = load();
  state.completed = state.completed || {};
  state.theme = state.theme || 'dark';

  /* ---------- elements ---------- */
  var $ = function(s){ return document.querySelector(s); };
  var container = $('#chapterContainer');
  var tocEl = $('#toc');
  var sidebar = $('#sidebar');
  var scrim = $('#scrim');
  var revealObserver = null;

  /* ---------- theme ---------- */
  function applyTheme(t){
    document.documentElement.setAttribute('data-theme', t);
    state.theme = t; save();
    var ic = $('#themeIcon');
    if(t === 'light'){
      ic.innerHTML = '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>';
    } else {
      ic.innerHTML = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
    }
  }

  /* ---------- TOC ---------- */
  function buildTOC(){
    var html = '';
    GROUPS.forEach(function(grp){
      var items = COURSE.filter(function(c){ return c.level === grp.key; });
      if(!items.length) return;
      html += '<div class="toc-group"><div class="toc-label"><span class="dot" style="background:'+grp.color+'"></span>'+grp.label+'</div>';
      items.forEach(function(c){
        html += '<a class="toc-link" data-go="'+c.id+'" href="#'+c.id+'">'+
                  '<span class="num">'+(c.num===0?(c.icon||'•'):c.num)+'</span>'+
                  '<span class="t">'+c.title+'</span>'+
                  '<span class="check">✓</span>'+
                '</a>';
      });
      html += '</div>';
    });
    tocEl.innerHTML = html;
  }

  function refreshTOC(activeId){
    var links = tocEl.querySelectorAll('.toc-link');
    links.forEach(function(a){
      var id = a.getAttribute('data-go');
      a.classList.toggle('active', id === activeId);
      a.classList.toggle('done', !!state.completed[id]);
    });
  }

  /* ---------- progress ---------- */
  var _celebrated = false;
  function updateGlobalProgress(silent){
    var total = COURSE.filter(function(c){ return c.level !== 'start'; }).length || COURSE.length;
    var done = COURSE.filter(function(c){ return c.level !== 'start' && state.completed[c.id]; }).length;
    var pct = total ? Math.round(done/total*100) : 0;
    $('#gbar').style.width = pct + '%';
    $('#gpct').textContent = pct + '%';
    if(pct === 100 && !_celebrated){ _celebrated = true; if(!silent){ celebrate(); } }
  }

  function showToast(msg, ms){
    var t = document.getElementById('toast');
    if(!t){ t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(function(){ t.classList.add('show'); });
    clearTimeout(t._timer);
    t._timer = setTimeout(function(){ t.classList.remove('show'); }, ms || 5200);
  }
  function celebrate(){
    showToast('🎉 Course complete — you’re now genuinely fluent in DeFi!');
    if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var colors = ['var(--accent)','var(--accent-2)','var(--accent-3)','var(--success)','var(--danger)'];
    for(var i=0;i<60;i++){
      (function(i){
        var c = document.createElement('i');
        c.className = 'confetti';
        c.style.left = (Math.floor((i*53)%100)) + 'vw';
        c.style.background = colors[i % colors.length];
        c.style.animationDelay = ((i % 12) * 0.08) + 's';
        c.style.transform = 'rotate(' + ((i*47)%360) + 'deg)';
        document.body.appendChild(c);
        setTimeout(function(){ c.remove(); }, 3600);
      })(i);
    }
  }

  /* ---------- render a chapter ---------- */
  function chapNavHTML(c){
    var idx = COURSE.indexOf(c);
    var prev = COURSE[idx-1], next = COURSE[idx+1];
    var h = '<nav class="chap-nav">';
    h += prev ? '<a class="prev" data-go="'+prev.id+'" href="#'+prev.id+'"><small>← Previous</small><b>'+prev.title+'</b></a>'
              : '<a class="prev disabled"><small>← Previous</small><b>Start of course</b></a>';
    h += next ? '<a class="next" data-go="'+next.id+'" href="#'+next.id+'"><small>Next →</small><b>'+next.title+'</b></a>'
              : '<a class="next disabled"><small>Next →</small><b>You reached the end</b></a>';
    h += '</nav>';
    return h;
  }
  function completeCTA(c){
    var done = !!state.completed[c.id];
    if(c.level === 'start') return '';
    return '<div class="complete-cta'+(done?' done':'')+'" id="ctaBox">'+
      (done ? '<b>✓ Chapter complete.</b> <span class="muted">Nice work — keep going.</span>'
            : '<p style="margin-bottom:14px;color:var(--text-dim)">Finished this chapter? Mark it done to track your journey.</p><button class="btn primary" id="completeBtn">✓ Mark complete &amp; continue</button>')+
    '</div>';
  }

  function render(id, push){
    var c = byId[id];
    if(!c){ id = COURSE[0].id; c = byId[id]; }
    var badge = LEVEL_BADGE[c.level];
    var head = '<div class="chapter-head">'+
        '<div class="eyebrow">'+
          (c.num>0 ? '<span class="badge ghost">Chapter '+c.num+'</span>' : '<span class="badge ghost">'+(c.icon||'•')+' Welcome</span>')+
          (badge ? '<span class="badge '+badge+'"><span class="dot"></span>'+badge+'</span>' : '')+
          (c.est ? '<span class="est">🕐 '+c.est+'</span>' : '')+
        '</div>'+
        '<h1>'+(c.icon && c.num>0 ? c.icon+' ' : '')+c.title+'</h1>'+
        (c.lead ? '<p class="lead">'+c.lead+'</p>' : '')+
      '</div>';

    container.innerHTML =
      '<article class="chapter active prose" id="chap-'+c.id+'">'+
        head + c.html +
        completeCTA(c) +
        chapNavHTML(c) +
      '</article>';

    // post-process
    enhanceHeadings(container);
    highlightAll(container);
    initWidgets(container);
    observeReveals(container);

    // crumbs + toc + progress
    $('#crumbTitle').textContent = c.title;
    var _grp = GROUPS.filter(function(g){ return g.key===c.level; })[0];
    $('#crumbLevel').textContent = c.level==='start' ? 'Welcome' : (_grp ? _grp.label : c.level);
    refreshTOC(c.id);

    // state
    state.last = c.id; save();
    if(location.hash !== '#'+c.id){
      if(push === true) history.pushState(null,'','#'+c.id);
      else history.replaceState(null,'','#'+c.id);
    }

    window.scrollTo({ top:0, behavior:'auto' });
    updateReadingProgress();
    closeMenu();
  }

  function go(id){ render(id, true); }

  /* ---------- headings: add ids + anchor links ---------- */
  function slug(s){ return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }
  function enhanceHeadings(scope){
    scope.querySelectorAll('.prose h2').forEach(function(h){
      if(!h.id) h.id = slug(h.textContent);
      if(!h.querySelector('.anchor')){
        var a = document.createElement('a');
        a.className = 'anchor'; a.href = '#'+h.id; a.textContent = '#';
        a.addEventListener('click', function(e){ e.preventDefault(); h.scrollIntoView({behavior:'smooth'}); });
        h.appendChild(a);
      }
    });
  }

  /* ---------- naive code highlighter (safe: operates on escaped text) ---------- */
  var KW = ['function','return','if','else','for','while','const','let','var','new','require','public','private','external','view','pure','payable','contract','mapping','address','uint256','uint','bool','struct','event','emit','memory','storage','calldata','import','from','await','async','true','false','null','this'];
  var TYPES = ['uint256','uint','address','bool','string','bytes','int256','ETH','USDC','DAI','WETH'];
  function highlightAll(scope){
    scope.querySelectorAll('pre code').forEach(function(el){
      var s = el.innerHTML; // already escaped
      // comments (// ... ) — line based
      s = s.replace(/(^|\n)(\s*\/\/[^\n]*)/g, function(m,a,b){ return a+'<span class="tok-com">'+b+'</span>'; });
      // numbers
      s = s.replace(/\b(\d[\d_.]*)\b/g, '<span class="tok-num">$1</span>');
      // keywords
      s = s.replace(new RegExp('\\b('+KW.join('|')+')\\b','g'), '<span class="tok-key">$1</span>');
      el.innerHTML = s;
    });
  }

  /* ---------- reveal on scroll (scroll-driven; can't be missed on fast scroll) ---------- */
  function revealInView(){
    var vh = window.innerHeight || 800;
    var nodes = container.querySelectorAll('.reveal:not(.in)');
    for(var i=0;i<nodes.length;i++){
      if(nodes[i].getBoundingClientRect().top < vh * 0.96){ nodes[i].classList.add('in'); }
    }
  }
  function observeReveals(){ revealInView(); }

  /* ---------- widgets ---------- */
  function initWidgets(scope){
    scope.querySelectorAll('[data-widget]').forEach(function(el){
      var type = el.getAttribute('data-widget');
      var fn = window.WIDGETS && window.WIDGETS[type];
      if(typeof fn === 'function'){
        try { fn(el); } catch(err){ console.error('widget '+type+' failed', err); el.innerHTML = '<div class="callout warning"><div class="c-body">Widget failed to load.</div></div>'; }
      }
    });
  }

  /* ---------- reading progress ---------- */
  function updateReadingProgress(){
    var h = document.documentElement;
    var max = (h.scrollHeight - h.clientHeight);
    var p = max > 0 ? (h.scrollTop || document.body.scrollTop) / max : 0;
    $('#read-progress').style.width = (Math.min(1,Math.max(0,p))*100) + '%';
  }

  /* ---------- glossary tooltips ---------- */
  var glossTip = $('#glossTip');
  function showGloss(el){
    var def = el.getAttribute('data-gloss');
    glossTip.textContent = '';
    var _gb = document.createElement('b'); _gb.textContent = el.textContent; glossTip.appendChild(_gb);
    glossTip.appendChild(document.createTextNode(' ' + def));
    glossTip.classList.add('show');
    var r = el.getBoundingClientRect();
    var tw = Math.min(320, window.innerWidth-24);
    glossTip.style.maxWidth = tw+'px';
    var left = Math.min(Math.max(8, r.left), window.innerWidth - tw - 8);
    var top = r.bottom + 8;
    // flip above if near bottom
    glossTip.style.left = left+'px';
    glossTip.style.top = top+'px';
    var gh = glossTip.getBoundingClientRect().height;
    if(top + gh > window.innerHeight - 8){ glossTip.style.top = (r.top - gh - 8)+'px'; }
  }
  function hideGloss(){ glossTip.classList.remove('show'); }
  document.addEventListener('mouseover', function(e){
    var t = e.target.closest && e.target.closest('[data-gloss]');
    if(t) showGloss(t);
  });
  document.addEventListener('mouseout', function(e){
    var t = e.target.closest && e.target.closest('[data-gloss]');
    if(t) hideGloss();
  });
  document.addEventListener('focusin', function(e){
    var t = e.target.closest && e.target.closest('[data-gloss]'); if(t) showGloss(t);
  });
  document.addEventListener('focusout', function(e){
    var t = e.target.closest && e.target.closest('[data-gloss]'); if(t) hideGloss();
  });

  /* ---------- search ---------- */
  var searchIndex = COURSE.map(function(c){
    var text = (c.title+' '+(c.lead||'')+' '+c.html).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
    return { id:c.id, num:c.num, title:c.title, level:c.level, text:text.toLowerCase(), lead:(c.lead||'').replace(/<[^>]+>/g,'') };
  });
  var searchSel = 0, searchHits = [];
  function openSearch(){ $('#searchModal').classList.add('show'); var app=document.querySelector('.app'); if(app) app.setAttribute('inert',''); var i=$('#searchInput'); i.value=''; runSearch(''); setTimeout(function(){ i.focus(); },30); }
  function closeSearch(){ $('#searchModal').classList.remove('show'); var app=document.querySelector('.app'); if(app) app.removeAttribute('inert'); }
  function runSearch(q){
    q = (q||'').trim().toLowerCase();
    var res;
    if(!q){ res = searchIndex.slice(); }
    else {
      res = searchIndex.map(function(it){
        var score = 0;
        if(it.title.toLowerCase().indexOf(q) >= 0) score += 10;
        var idx = it.text.indexOf(q);
        if(idx >= 0) score += 3;
        // term hits
        q.split(/\s+/).forEach(function(w){ if(w && it.text.indexOf(w)>=0) score += 1; });
        return { it:it, score:score, idx:idx };
      }).filter(function(r){ return r.score>0; }).sort(function(a,b){ return b.score-a.score; }).map(function(r){ return r.it; });
    }
    searchHits = res; searchSel = 0;
    var box = $('#searchResults');
    if(!res.length){ box.innerHTML = '<div class="search-empty">No matches. Try “impermanent loss”, “gas”, “stablecoin”…</div>'; return; }
    box.innerHTML = res.map(function(it,i){
      return '<div class="sr'+(i===0?' sel':'')+'" role="option" data-go="'+it.id+'"><span class="num">'+(it.num===0?'★':it.num)+'</span><span class="t"><b>'+esc(it.title)+'</b><small>'+esc(it.lead||it.level)+'</small></span></div>';
    }).join('');
  }
  function moveSel(d){
    var items = $('#searchResults').querySelectorAll('.sr');
    if(!items.length) return;
    items[searchSel] && items[searchSel].classList.remove('sel');
    searchSel = (searchSel + d + items.length) % items.length;
    items[searchSel].classList.add('sel');
    items[searchSel].scrollIntoView({block:'nearest'});
  }

  /* ---------- menu (mobile) ---------- */
  function openMenu(){ sidebar.classList.add('open'); scrim.classList.add('show'); }
  function closeMenu(){ sidebar.classList.remove('open'); scrim.classList.remove('show'); }

  /* ---------- routing ---------- */
  function routeFromHash(){
    var id = location.hash.replace('#','');
    if(byId[id]) render(id, false);
    else render(state.last && byId[state.last] ? state.last : COURSE[0].id, false);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function(e){
    var go_ = e.target.closest && e.target.closest('[data-go]');
    if(go_){ e.preventDefault(); var id = go_.getAttribute('data-go'); closeSearch(); go(id); return; }
    if(e.target.closest && e.target.closest('#completeBtn')){
      var cur = byId[location.hash.replace('#','')] || byId[state.last];
      if(cur){ state.completed[cur.id] = true; save(); refreshTOC(cur.id); updateGlobalProgress();
        var idx = COURSE.indexOf(cur); var next = COURSE[idx+1];
        if(next) go(next.id); else render(cur.id, true);
      }
      return;
    }
  });

  $('#themeBtn').addEventListener('click', function(){ applyTheme(state.theme==='dark'?'light':'dark'); });
  $('#searchBtn').addEventListener('click', openSearch);
  $('#menuBtn').addEventListener('click', openMenu);
  scrim.addEventListener('click', closeMenu);
  $('#searchModal').addEventListener('click', function(e){ if(e.target.id==='searchModal') closeSearch(); });
  $('#searchInput').addEventListener('input', function(e){ runSearch(e.target.value); });
  $('#resetBtn').addEventListener('click', function(){
    if(confirm('Reset all progress and completed chapters?')){ state.completed = {}; save(); refreshTOC(byId[state.last]?state.last:COURSE[0].id); updateGlobalProgress();
      var cur = byId[location.hash.replace('#','')]; if(cur) render(cur.id,false); }
  });

  document.addEventListener('keydown', function(e){
    var modalOpen = $('#searchModal').classList.contains('show');
    if(modalOpen){
      if(e.key==='Escape') closeSearch();
      else if(e.key==='ArrowDown'){ e.preventDefault(); moveSel(1); }
      else if(e.key==='ArrowUp'){ e.preventDefault(); moveSel(-1); }
      else if(e.key==='Enter'){ var sel=$('#searchResults').querySelector('.sr.sel'); if(sel){ closeSearch(); go(sel.getAttribute('data-go')); } }
      return;
    }
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if(typing) return;
    if(e.key==='/'){ e.preventDefault(); openSearch(); }
    else if(e.key==='t'){ applyTheme(state.theme==='dark'?'light':'dark'); }
    else if(e.key==='ArrowRight' || e.key===']'){ var c=byId[state.last]; if(c){ var n=COURSE[COURSE.indexOf(c)+1]; if(n) go(n.id); } }
    else if(e.key==='ArrowLeft' || e.key==='['){ var c2=byId[state.last]; if(c2){ var p=COURSE[COURSE.indexOf(c2)-1]; if(p) go(p.id); } }
  });

  window.addEventListener('scroll', function(){ updateReadingProgress(); hideGloss(); revealInView(); }, { passive:true });
  window.addEventListener('hashchange', routeFromHash);
  window.addEventListener('resize', function(){ if(window.innerWidth>980) closeMenu(); revealInView(); });

  /* ---------- init ---------- */
  applyTheme(state.theme);
  buildTOC();
  updateGlobalProgress(true);
  routeFromHash();

  // expose for debugging / widgets
  window.DEFI_APP = { go:go, state:state, course:COURSE };
})();
