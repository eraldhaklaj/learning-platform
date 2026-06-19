/* ============================================================================
   helpers.js — content registry + HTML component builders
   Every chapter file calls COURSE.push({...}) and composes its `html`
   string from these builders so all chapters share consistent markup.
   ========================================================================== */
window.COURSE = window.COURSE || [];

/* escape text for safe HTML insertion (code samples, user-ish strings) */
function esc(s){
  return String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}

/* ---- callouts ---- */
const CALLOUT_ICON = {
  eli5:'🧒', tech:'⚙️', warning:'⚠️', danger:'🚨', info:'💡', tip:'✅', example:'🔎', note:'📌'
};
function callout(type, title, body, iconOverride){
  const ico = iconOverride || CALLOUT_ICON[type] || '💡';
  return '<div class="callout '+type+'"><div class="c-head"><span class="ico">'+ico+'</span>'+title+'</div><div class="c-body">'+body+'</div></div>';
}
const eli5    = (body, title)=> callout('eli5', title||'Explain it like I’m 12', body);
const tech    = (body, title)=> callout('tech', title||'Under the hood', body);
const warn    = (body, title)=> callout('warning', title||'Watch out', body);
const danger  = (body, title)=> callout('danger', title||'Danger', body);
const info    = (body, title)=> callout('info', title||'Good to know', body);
const tip     = (body, title)=> callout('tip', title||'Pro tip', body);
const example = (body, title)=> callout('example', title||'Worked example', body);

/* ---- key-number stat grid: items = [{v,l,n}] ---- */
function stats(items){
  return '<div class="stats">'+items.map(function(s){
    return '<div class="stat reveal"><div class="v">'+s.v+'</div><div class="l">'+s.l+'</div>'+(s.n?'<div class="n">'+s.n+'</div>':'')+'</div>';
  }).join('')+'</div>';
}

/* ---- myth vs reality: pairs = [{myth, reality}] ---- */
function myth(pairs){
  return pairs.map(function(p){
    return '<div class="myth reveal"><div class="m-wrong"><h5>✗ Myth</h5><p>'+p.myth+'</p></div>'+
           '<div class="m-right"><h5>✓ Reality</h5><p>'+p.reality+'</p></div></div>';
  }).join('');
}

/* ---- step flow: items = [{h, p}] ---- */
function steps(items){
  return '<div class="steps">'+items.map(function(s){
    return '<div class="step reveal"><div><h5>'+s.h+'</h5><p>'+s.p+'</p></div></div>';
  }).join('')+'</div>';
}

/* ---- cards: items = [{ico,h,p}] ---- */
function cards(items){
  return '<div class="cards">'+items.map(function(c){
    return '<div class="card reveal">'+(c.ico?'<div class="ico">'+c.ico+'</div>':'')+'<h4>'+c.h+'</h4><p>'+c.p+'</p></div>';
  }).join('')+'</div>';
}

/* ---- data table: headers=[...], rows=[[...]], numCols=[indices right-aligned mono] ---- */
function dtable(headers, rows, numCols){
  numCols = numCols || [];
  const th = headers.map(function(h,i){ return '<th'+(numCols.indexOf(i)>=0?' class="num"':'')+'>'+h+'</th>'; }).join('');
  const tr = rows.map(function(r){
    return '<tr>'+r.map(function(c,i){ return '<td'+(numCols.indexOf(i)>=0?' class="num"':'')+'>'+c+'</td>'; }).join('')+'</tr>';
  }).join('');
  return '<div class="tbl-wrap reveal"><table class="data"><thead><tr>'+th+'</tr></thead><tbody>'+tr+'</tbody></table></div>';
}

/* ---- flow diagram: nodes = ['Label', {l:'Label',k:'accent'}, '→', ...] ; use arrow() between ---- */
function flow(nodes, caption){
  const inner = nodes.map(function(n){
    if(n === '→' || n==='arrow') return '<span class="arrow">→</span>';
    if(n === '↓') return '<span class="arrow">↓</span>';
    if(typeof n === 'string') return '<div class="node">'+n+'</div>';
    return '<div class="node '+(n.k||'')+'">'+n.l+'</div>';
  }).join('');
  return '<div class="diagram reveal"><div class="flow">'+inner+'</div>'+(caption?'<div class="cap">'+caption+'</div>':'')+'</div>';
}

/* ---- accordion: items = [{q, a}] ---- */
function accordion(items){
  return items.map(function(it){
    return '<details class="acc"><summary>'+it.q+'<span class="chev">›</span></summary><div class="acc-body">'+it.a+'</div></details>';
  }).join('');
}

/* ---- centered formula block ---- */
function formula(tex, note){
  return '<div class="formula reveal">'+tex+(note?'<div class="f-note">'+note+'</div>':'')+'</div>';
}

/* ---- code block with naive token classes already applied by author ---- */
function code(str, lang){
  return '<pre class="reveal"><code data-lang="'+(lang||'')+'">'+str+'</code></pre>';
}

/* ---- quiz: questions = [{q, opts:[...], a:correctIndex, e:explanation}] ----
   We encode the questions into the element so it survives re-render. */
function quiz(id, questions, title){
  const payload = encodeURIComponent(JSON.stringify(questions));
  return '<div class="widget quiz-widget reveal" data-widget="quiz" data-id="'+id+'" data-q="'+payload+'" '+
         (title?'data-title="'+esc(title)+'"':'')+'></div>';
}

/* ---- generic interactive widget mount ---- */
function widget(type, attrs){
  attrs = attrs || {};
  const a = Object.keys(attrs).map(function(k){ return 'data-'+k+'="'+esc(attrs[k])+'"'; }).join(' ');
  return '<div class="widget reveal" data-widget="'+type+'" '+a+'></div>';
}

/* ---- inline glossary term: gives a hover/tap definition ---- */
function g(term, def){
  return '<span class="gloss" data-gloss="'+esc(def)+'">'+term+'</span>';
}

/* ---- small helpers ---- */
const kbd  = (s)=> '<span class="kbd">'+s+'</span>';
const pill = (txt, cls)=> '<span class="badge '+(cls||'ghost')+'">'+txt+'</span>';
const lead = (txt)=> '<p class="lead-p">'+txt+'</p>';
const h2   = (txt, id)=> '<h2'+(id?' id="'+id+'"':'')+'>'+txt+'</h2>';
const h3   = (txt)=> '<h3>'+txt+'</h3>';
const hr   = ()=> '<hr/>';

/* keep references so a minifier / lint never flags "unused" and to expose for console */
window.DEFI_HELPERS = { callout, eli5, tech, warn, danger, info, tip, example, stats, myth, steps, cards, dtable, flow, accordion, formula, code, quiz, widget, g, kbd, pill, lead, h2, h3, hr, esc };
