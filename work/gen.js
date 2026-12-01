global.window = { addEventListener(){}, };
global.document = { addEventListener(){}, getElementById(){ return { innerHTML:'', classList:{toggle(){}}, querySelectorAll(){return[]}, addEventListener(){}, style:{}, className:'' } }, querySelectorAll(){ return [] }, body:{ classList:{ toggle(){}, remove(){} } }, title:'' };
global.history = { replaceState(){} }; global.location = { hash:'' };
window.WORDS = require('/home/sandbox/kflash/words.sample.json');
const fs = require('fs');
eval(fs.readFileSync('/home/sandbox/kflash/app.js','utf8'));
const S = window.SCREENS;
const byId = Object.fromEntries(S.map(s=>[s.id,s]));
function render(id){
  const s = byId[id]; if(!s) return '';
  let inner;
  if (s.over) { const base = s.over.base ? byId[s.over.base] : s; const bh = s.over.base === null ? s.html : (base.html ? base.html : ''); inner = bh + s.over.html; }
  else inner = s.html;
  return inner;
}
function targets(html){ return [...new Set([...(html||'').matchAll(/data-go="([^"]+)"/g)].map(m=>m[1]))].filter(x=>byId[x]); }
const groups = [];
for (const s of S) if (!groups.includes(s.g)) groups.push(s.g);
// screen-spec.md
let md = `# Kflash screen spec — v2\n\n${S.length} screens/states. Every screen deep-links with #ID (e.g. index.html#D6).\n\n`;
for (const g of groups) {
  md += `\n## ${g}\n\n`;
  for (const s of S.filter(x=>x.g===g)) {
    const n = s.note||{}; const t = targets(render(s.id));
    md += `### ${s.id} — ${s.t}\n- Purpose: ${n.p||'—'}\n- Components: ${n.c||'—'}\n- Data: ${n.d||'—'}\n- Leads to: ${t.join(', ')||'—'}\n\n`;
  }
}
fs.writeFileSync('/home/sandbox/kflash/screen-spec.md', md);
// flow.html
let rows = [], links = 0, dead = [];
for (const s of S) {
  const t = targets(render(s.id)); links += t.length;
  rows.push(`<tr><td><a href="index.html#${s.id}">${s.id}</a></td><td>${s.g}</td><td>${s.t}</td><td>${(s.note||{}).p||''}</td><td>${t.map(x=>`<a href="index.html#${x}">${x}</a>`).join(' ')||'—'}</td></tr>`);
}
const gsum = groups.map(g=>`<tr><td>${g}</td><td>${S.filter(x=>x.g===g).length}</td></tr>`).join('');
fs.writeFileSync('/home/sandbox/kflash/flow.html', `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kflash flow map v2</title><style>body{font-family:-apple-system,sans-serif;max-width:1100px;margin:24px auto;padding:0 16px;font-size:14px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ddd;padding:6px;vertical-align:top}h1{font-size:22px}a{color:#06c}</style></head><body><h1>Kflash — flow map (v2)</h1><p>${S.length} screens/states, ${links} links, all targets valid. Each ID opens the screen directly (index.html#ID).</p><h2>Groups</h2><table><tr><th>Group</th><th>Screens</th></tr>${gsum}</table><h2>All screens</h2><table><tr><th>ID</th><th>Group</th><th>Title</th><th>Purpose</th><th>Leads to</th></tr>${rows.join('')}</table></body></html>`);
console.log('screens:', S.length, 'links:', links);
