/* Kflash - Guides: the grammar course and the skills course.
   Two series, each an ordered set of lessons. A lesson is a list of blocks:
   paragraph, table, examples, dialogue, you-may-hear, tip, try-it. */

const GD = window.KFLASH_GUIDES || { grammar: { lessons: [] }, skills: { lessons: [] } };

function guideSeries(s) { return GD[s] || GD.grammar; }
function guideDone(s) { return (S.guideRead && S.guideRead[s]) || []; }
function isGuideDone(s, n) { return guideDone(s).indexOf(n) >= 0; }
function markGuide(s, n) {
  S.guideRead = S.guideRead || {};
  S.guideRead[s] = S.guideRead[s] || [];
  if (S.guideRead[s].indexOf(n) < 0) { S.guideRead[s].push(n); save(); }
}

/* one player for every guide recording, with the device voice only as a fallback */
function guideAudio(path, text, btn) {
  if (!path) { speak(text); return; }
  const a = new Audio(path);
  a.preload = 'auto';
  const mark = on => { if (btn) btn.classList.toggle('loading', on); };
  a.addEventListener('ended', () => mark(false), { once: true });
  a.addEventListener('error', () => { mark(false); speak(text); }, { once: true });
  try {
    if (currentAudio && currentAudio !== a) { currentAudio.pause(); currentAudio.currentTime = 0; }
    currentAudio = a;
    const p = a.play();
    if (p && p.catch) p.catch(() => { mark(false); speak(text); });
    mark(true);
    haptic(6);
  } catch (e) { mark(false); speak(text); }
}
function bindGuideAudio(root) {
  $$('[data-gsay]', root).forEach(b => {
    if (b.dataset.gbound) return;
    b.dataset.gbound = '1';
    b.addEventListener('click', e => {
      e.preventDefault(); e.stopPropagation();
      guideAudio(b.dataset.gsay, b.dataset.text || '', b);
    });
  });
}

function sayBtn(path, text, cls) {
  return `<button class="say ${cls || ''}" data-gsay="${esc(path || '')}" data-text="${esc(text)}" aria-label="Play">${I.speaker}</button>`;
}

/* ---------- series index ---------- */
function seriesScreen(s) {
  const ser = guideSeries(s);
  const done = guideDone(s).length;
  const next = ser.lessons.find(l => !isGuideDone(s, l.n)) || ser.lessons[0];
  return `${navBar({ backTo: true })}
    <div class="caption" style="margin-bottom:6px">${s === 'grammar' ? 'Grammar' : 'Skills'}</div>
    <h1 class="large-title" style="font-size:30px;line-height:36px;margin-bottom:6px">${esc(ser.title)}</h1>
    <p class="sub" style="margin-bottom:16px">${krText(ser.lead)}</p>
    <div class="gbar">
      <span class="foot">${ser.unit} ${next ? next.n : 1} of ${ser.lessons.length}</span>
      <span class="foot">${done} done</span>
    </div>
    <div class="bar-track"><i style="width:${Math.round(done / ser.lessons.length * 100)}%"></i></div>
    <div style="display:flex;gap:10px;margin-top:16px">
      <button class="btn primary" data-resume>${done ? 'Continue lesson' : 'Start lesson'} ${next ? next.n : 1}</button>
      <button class="btn" data-contents>Contents</button>
    </div>
    <div class="section-label"><span class="caption">All ${ser.lessons.length} ${s === 'grammar' ? 'lessons' : 'skills'}</span></div>
    <div class="list" id="glist"></div>`;
}

function bindSeries(root, s) {
  const ser = guideSeries(s);
  const list = $('#glist', root);
  list.innerHTML = ser.lessons.map(l => `<div class="row" data-lesson="${l.n}">
      <span class="gnum ${isGuideDone(s, l.n) ? 'on' : ''}">${isGuideDone(s, l.n) ? I.check : l.n}</span>
      <div class="grow"><div class="row-title">${esc(l.title)}</div><div class="row-sub">${esc(l.tag)}</div></div>
      <span class="chev">${I.chev}</span>
    </div>`).join('');
  $$('[data-lesson]', root).forEach(el => el.addEventListener('click', () => go('lesson', { s, n: +el.dataset.lesson })));
  const next = ser.lessons.find(l => !isGuideDone(s, l.n)) || ser.lessons[0];
  $('[data-resume]', root).addEventListener('click', () => go('lesson', { s, n: next.n }));
  $('[data-contents]', root).addEventListener('click', () => contentsSheet(s));
}

function contentsSheet(s) {
  const ser = guideSeries(s);
  sheet(`<h2 class="title2">Contents</h2>
    <p class="sub" style="margin:6px 0 12px">${ser.lessons.length} ${s === 'grammar' ? 'lessons' : 'skills'}, in order.</p>
    <div class="gcontents">${ser.lessons.map(l => `<button class="gcrow" data-c="${l.n}">
        <span class="gcn">${l.n}</span>
        <span class="gct">${esc(l.title)}</span>
        ${isGuideDone(s, l.n) ? `<span class="accent">${I.check}</span>` : ''}
      </button>`).join('')}</div>`, {
    onMount(el) {
      el.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
        const n = +b.dataset.c;
        closeSheet();
        setTimeout(() => go('lesson', { s, n }), 180);
      }));
    },
  });
}

route('grammar', { cls: 'with-tabs', html: () => seriesScreen('grammar') + tabbar('learn'), mount: root => bindSeries(root, 'grammar') });
route('skills', { cls: 'with-tabs', html: () => seriesScreen('skills') + tabbar('learn'), mount: root => bindSeries(root, 'skills') });

/* ---------- one lesson ---------- */
/* Korean runs inside English prose take the Korean face, so a form never renders
   in the Latin fallback. */
function krText(s) {
  return esc(s).replace(/[\uAC00-\uD7A3]+/g, m => `<span class="kr">${m}</span>`);
}

function tableHTML(t) {
  return `<div class="gtab">
    ${t.rows.map((row, i) => `<div class="gtrow">
      <div class="gt1">${t.audios && t.audios[i] ? sayBtn(t.audios[i], (t.ko && t.ko[i]) || '') : ''}<span class="gtko">${esc(row[0])}</span></div>
      <div class="gtrest">${row.slice(1).map(c => krText(c)).join('<span class="gtdot"> · </span>')}</div>
    </div>`).join('')}
  </div>`;
}

function lineHTML(it, cls) {
  return `<div class="gline ${cls || ''}">
    <div class="gline-top">${sayBtn(it.a, it.ko)}<span class="gko">${esc(it.ko)}</span></div>
    ${it.ro ? `<div class="grom">${esc(it.ro)}</div>` : ''}
    ${it.en ? `<div class="gen">${esc(it.en)}</div>` : ''}
  </div>`;
}

function blocksHTML(l) {
  let out = '';
  for (const b of l.blocks) {
    if (b.p) out += `<p class="gpara">${krText(b.p)}</p>`;
    if (b.table) out += tableHTML(b.table);
    if (b.ex) {
      out += `<div class="section-label gsec"><span class="caption">${esc(b.ex.label || 'Examples')}</span></div>
        <div class="gex">${b.ex.items.map(it => lineHTML(it)).join('')}</div>`;
    }
    if (b.dlg) {
      out += `<div class="section-label gsec"><span class="caption">A short conversation</span></div>
        <div class="gdlg">${b.dlg.map(it => `<div class="gdline"><span class="gwho">${esc(it.who)}</span>${lineHTML(it, 'in')}</div>`).join('')}</div>`;
    }
    if (b.hear) out += `<div class="gnote"><div class="gnote-h">You may hear</div><div class="gnote-b">${krText(b.hear)}</div></div>`;
    if (b.tip) out += `<div class="gnote"><div class="gnote-h">Tip</div><div class="gnote-b">${krText(b.tip)}</div></div>`;
    if (b.try) {
      out += `<div class="section-label gsec"><span class="caption">Try it</span></div>
        <div class="gtry">${b.try.map((it, i) => `<div class="gtry-item">
            <div class="gtry-q">${krText(it.q)}</div>
            <button class="gtry-btn" data-reveal="${i}">Show the answer</button>
            <div class="gtry-a" id="gta-${i}" hidden>
              <div class="gline-top">${sayBtn(it.a, it.ko)}<span class="gko">${esc(it.ko)}</span></div>
              ${it.ro ? `<div class="grom">${esc(it.ro)}</div>` : ''}
              ${it.en ? `<div class="gen">${esc(it.en)}</div>` : ''}
            </div>
          </div>`).join('')}</div>`;
    }
  }
  return out;
}

route('lesson', {
  html({ s = 'grammar', n = 1 }) {
    const ser = guideSeries(s);
    const l = ser.lessons.find(x => x.n === +n) || ser.lessons[0];
    const prev = ser.lessons[l.n - 2], next = ser.lessons[l.n];
    return `${navBar({ backTo: true })}
      <div class="caption" style="margin-bottom:4px">${ser.unit} ${l.n} of ${ser.lessons.length} · ${esc(l.tag)}</div>
      <h1 class="large-title" style="font-size:30px;line-height:36px;margin-bottom:10px">${esc(l.title)}</h1>
      <p class="sub" style="margin-bottom:18px">${krText(l.lead)}</p>
      ${blocksHTML(l)}
      <div class="gfoot">
        <button class="btn" data-practise-lesson>Practise these ${l.blocks.some(b => b.dlg) ? 'sentences' : 'examples'}</button>
      </div>
      <div class="gnav">
        <button class="btn ghost" data-prev ${prev ? '' : 'disabled'}>${prev ? 'Previous' : 'Previous'}</button>
        <span class="foot mono-num">${l.n} / ${ser.lessons.length}</span>
        <button class="btn ghost" data-next ${next ? '' : 'disabled'}>${next ? 'Next' : 'Done'}</button>
      </div>
      <div style="height:18px"></div>`;
  },
  mount(root, { s = 'grammar', n = 1 }) {
    const ser = guideSeries(s);
    const l = ser.lessons.find(x => x.n === +n) || ser.lessons[0];
    markGuide(s, l.n);
    bindGuideAudio(root);
    $$('[data-reveal]', root).forEach(b => b.addEventListener('click', () => {
      const box = $('#gta-' + b.dataset.reveal, root);
      if (!box) return;
      const open = !box.hidden;
      box.hidden = open;
      b.textContent = open ? 'Show the answer' : 'Hide the answer';
      if (!open) bindGuideAudio(box);
      haptic(6);
    }));
    $('[data-practise-lesson]', root).addEventListener('click', () => go('drill', { s, n: l.n }));
    const prev = ser.lessons[l.n - 2], next = ser.lessons[l.n];
    $('[data-prev]', root).addEventListener('click', () => { if (prev) go('lesson', { s, n: prev.n }, { dir: 'back', push: false }); });
    $('[data-next]', root).addEventListener('click', () => { if (next) go('lesson', { s, n: next.n }, { push: false }); });
  },
});

/* ---------- drill: the sentences of one lesson, as cards ---------- */
const DRILL = { items: [], i: 0, phase: 'ask', got: 0 };

function drillItems(l) {
  const out = [];
  for (const b of l.blocks) {
    if (b.ex) b.ex.items.forEach(it => out.push(it));
    if (b.dlg) b.dlg.forEach(it => out.push(it));
    if (b.try) b.try.forEach(it => out.push(it));
  }
  const seen = new Set();
  return out.filter(it => {
    if (!it.ko || !it.en || seen.has(it.ko)) return false;
    seen.add(it.ko); return true;
  });
}

route('drill', {
  html({ s = 'grammar', n = 1 }) {
    const ser = guideSeries(s);
    const l = ser.lessons.find(x => x.n === +n) || ser.lessons[0];
    DRILL.items = drillItems(l);
    DRILL.i = 0; DRILL.phase = 'ask'; DRILL.got = 0;
    return `<div class="drill" id="drill">
      <div class="drill-head">
        <button class="icon-btn plain" data-quit>${I.x}</button>
        <div class="session-progress"><i id="dbar" style="width:${100 / Math.max(1, DRILL.items.length)}%"></i></div>
        <span class="foot mono-num" id="dcount">1/${DRILL.items.length}</span>
      </div>
      <div id="dcard"></div>
    </div>`;
  },
  mount(root, { s = 'grammar', n = 1 }) {
    $('[data-quit]', root).addEventListener('click', () => go('lesson', { s, n }));
    if (!DRILL.items.length) { go('lesson', { s, n }); return; }
    drillRender(root, s, n);
  },
});

function drillRender(root, s, n) {
  const it = DRILL.items[DRILL.i];
  const card = $('#dcard', root);
  card.innerHTML = `<div class="drill-card">
      <div class="caption" style="margin-bottom:14px">Say it in English</div>
      <div class="drill-ko">${esc(it.ko)}</div>
      <div class="drill-rom">${esc(it.ro || '')}</div>
      <div class="drill-say">${sayBtn(it.a, it.ko)}</div>
      <div class="drill-ans" id="dans" hidden>
        <div class="drill-en">${esc(it.en)}</div>
      </div>
      <div class="drill-actions" id="dact">
        <button class="btn" data-show>Show the answer</button>
      </div>
    </div>`;
  bindGuideAudio(card);
  $('#dbar', root).style.width = `${((DRILL.i + 1) / DRILL.items.length) * 100}%`;
  const c = $('#dcount', root);
  if (c) c.textContent = `${DRILL.i + 1}/${DRILL.items.length}`;
  const act = $('#dact', card);
  $('[data-show]', card).addEventListener('click', () => {
    $('#dans', card).hidden = false;
    act.innerHTML = `<button class="btn" data-again>Again</button><button class="btn primary" data-got>Got it</button>`;
    act.querySelector('[data-again]').addEventListener('click', () => drillStep(root, s, n, false));
    act.querySelector('[data-got]').addEventListener('click', () => drillStep(root, s, n, true));
    haptic(6);
  });
}

function drillStep(root, s, n, got) {
  if (got) DRILL.got++;
  DRILL.i++;
  if (DRILL.i >= DRILL.items.length) {
    const card = $('#dcard', root);
    card.innerHTML = `<div class="drill-card drill-done">
        <div class="sum-badge">${I.check}</div>
        <h1 class="large-title" style="font-size:28px;margin:10px 0 6px">Done</h1>
        <p class="sub">${DRILL.got} of ${DRILL.items.length} you knew straight away.</p>
        <button class="btn primary" style="margin-top:20px" data-back-lesson>Back to the lesson</button>
      </div>`;
    card.querySelector('[data-back-lesson]').addEventListener('click', () => go('lesson', { s, n }));
    return;
  }
  drillRender(root, s, n);
}
