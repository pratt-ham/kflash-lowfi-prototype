/* Kflash - practice session: typed answer, hint ladder, swipe grading */

const SESSION = {
  queue: [], idx: 0, phase: 'ask', attempts: 0, hints: [], results: { learned: 0, review: 0, repeat: 0 },
  mode: 'daily', started: Date.now(), done: 0, startCount: 0,
  last: null, timer: 0,
};

function norm(s) {
  return String(s).toLowerCase().trim()
    .replace(/[.,!?;:"'`’]/g, '')
    .replace(/\s+/g, ' ');
}
function editDistance(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 3;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
/* every sense a gloss offers, so the hint and the grader agree on one answer */
function senses(w) {
  return String(w.en || '').toLowerCase().split(/[\/;,]|, /).map(norm).filter(Boolean);
}
function shortestSense(w) {
  const list = senses(w);
  if (!list.length) return norm(w.en);
  return list.reduce((a, b) => (b.length < a.length ? b : a));
}
function accepted(w, dir, input) {
  const v = norm(input);
  if (!v) return false;
  if (dir === 'kr2en') {
    const senses_ = senses(w);
    if (senses_.some(s => s === v)) return true;
    if (v.length > 3 && senses_.some(s => s.length > 4 && editDistance(s, v) <= 1)) return true;
    return false;
  }
  const target = norm(w.h), rom = norm(w.r || '');
  if (target && v === target) return true;
  if (rom && v === rom) return true;
  if (rom && rom.length > 3 && editDistance(rom, v) <= 1) return true;
  return false;
}

function buildQueue(mode, id) {
  const start = S.startRank || 0;
  if (mode === 'single') return [Number(id)];
  /* keep going after the daily goal: the goal stays met, and this hands out the
     next cards anyway, due ones first, then the next new words */
  if (mode === 'extra') {
    const usableX = w => w.eko && !/^[pe]\./.test(w.p || '') && playable(w);
    const dueX = dueToday();
    const freshX = DEAL.filter(w => w.i >= start && usableX(w) && !S.progress[w.i]).slice(0, 10).map(w => w.i);
    const qX = [...dueX, ...freshX].slice(0, Math.max(10, dueX.length));
    return qX.length ? qX : freshX;
  }
  /* due first, oldest interval first, graduated cards included; new cards fill the rest */
  const due = dueToday();
  const usable = w => w.eko && !/^[pe]\./.test(w.p || '') && playable(w);
  const fresh = DEAL.filter(w => w.i >= start && usable(w) && !S.progress[w.i]).slice(0, 40).map(w => w.i);
  /* every due card gets served, then new words fill what is left of the goal */
  const left = Math.max(1, S.goal - todayDone());
  const queue = [...due, ...fresh].slice(0, Math.max(due.length, left));
  return queue.length ? queue : fresh.slice(0, S.goal);
}

function currentCard() { return BY_ID.get(SESSION.queue[SESSION.idx]); }
/* Korean in, English out: the reader has an English keyboard, not a Korean one. */
function cardDir() { return 'kr2en'; }

const POS = { 'v.': 'verb', 'a.': 'adjective', 'adv.': 'adverb', 'n.': 'noun', 'n.b.': 'noun',
  'pron.': 'pronoun', 'p.case': 'particle', 'p.sub.': 'particle', 'p.conj.': 'conjunction',
  'e.': 'ending', 'e.r.': 'ending', 'e.n.': 'ending', 's.': 'suffix', 'c.': 'copula',
  'aux.': 'auxiliary', 'adn.': 'determiner', 'exc.': 'exclamation', 'conj.': 'conjunction' };
const posLabel = w => POS[w.p] || 'word';
/* Hangul is the hero, so it takes the largest size that still fits the face */
function hangulStyle(h) {
  const n = (h || '').length;
  const size = n > 7 ? 34 : n > 5 ? 40 : n > 3 ? 52 : 62;
  return `style="font-size:${size}px;line-height:${Math.round(size * 1.1)}px"`;
}

function isGrammarCard(w) {
  if (!w) return false;
  if (w.c === 'Grammar & Particles') return true;
  const en = (w.en || '').trim();
  return en.length > 2 && en === en.toUpperCase() && /[A-Z]/.test(en);
}
function cardHTML(w, dir, count) {
  if (isGrammarCard(w)) {
    return `
    <div class="card-body">
      ${emojiHTML(w, 64)}
      <div class="eyebrow" style="margin-bottom:14px">Grammar</div>
      <div class="hangul" ${hangulStyle(w.h)}>${esc(w.h)}</div>
      <div class="rom-line"><span class="rom">${esc(w.r || '')}</span><button class="say-lime" data-say="${esc(w.h)}" data-id="${w.i}" aria-label="Play pronunciation">${I.speaker}</button></div>
      <div class="card-meta">${esc(w.c)}</div>
    </div>
    <div class="card-foot">
      <div class="ask">What does this one do?</div>
      <button class="btn primary" style="margin-top:12px" data-reveal-card>Show meaning</button>
    </div>`;
  }
  const isKr2En = dir === 'kr2en';
  /* first sight is passive: look, flip, then Learned. Only a card seen before asks for typing. */
  const seenBefore = !!(S.progress[w.i] && S.progress[w.i].seen);
  const passive = !seenBefore;
  return `
    <div class="card-body">
    ${emojiHTML(w, 64)}
    <span class="rank-chip">#${fmt(rankOf(w))}</span>

    ${isKr2En
      ? `<div class="hangul" ${hangulStyle(w.h)}>${esc(w.h)}</div>
         <div class="rom-line"><span class="rom">${esc(w.r || '')}</span><button class="say-lime" data-say="${esc(w.h)}" data-id="${w.i}" aria-label="Play pronunciation">${I.speaker}</button></div>
         <div class="card-meta">${esc(posLabel(w))} · ${esc(w.c)}</div>`
      : `<div class="hangul" style="font-size:38px;line-height:46px;font-family:var(--font);letter-spacing:-.8px">${esc(w.en)}</div>
         <div class="rom">${esc(w.e ? '' : '')}type it in Korean</div>`}
    </div>
    <div class="card-foot">
    ${passive
      ? `<button class="reveal-link" data-reveal-card>Show the meaning</button>`
      : `<div class="answer-field">
      <input id="ans" placeholder="Type the meaning" autocomplete="off" autocapitalize="off" spellcheck="false">
      <button class="send" data-submit aria-label="Check answer">${I.arrow}</button>
    </div>
    <div class="hints" id="hints"></div>`}</div>`;
}

route('session', {
  cls: 'no-pad',
  html({ mode = 'daily', id = null }) {
    SESSION.mode = mode;
    SESSION.queue = buildQueue(mode, id);
    SESSION.idx = 0; SESSION.phase = 'ask'; SESSION.attempts = 0; SESSION.hints = [];
    SESSION.results = { learned: 0, review: 0, repeat: 0 };
  SESSION.moved = 0;
    SESSION.last = null; clearTimeout(SESSION.timer);
    SESSION.started = Date.now();
    SESSION.learnedBefore = learnedCount();
    SESSION.startCount = SESSION.queue.length;
    if (!SESSION.queue.length) {
      return `<div class="session" style="align-items:center;justify-content:center;padding:30px">
        <div class="empty"><h2 class="title2">All caught up</h2>
        <p class="sub">Nothing is due right now. Come back later or browse the deck.</p>
        <button class="btn primary" style="margin-top:18px" data-exit>Back to Today</button></div></div>`;
    }
    return `<div class="session">
      <div class="session-head">
        <button class="icon-btn plain" data-quit>${I.x}</button>
        <div class="session-progress"><i id="pbar" style="width:${(1 / SESSION.queue.length) * 100}%"></i></div>
        <button class="undo-link" data-undo disabled>Undo</button>
        <span class="foot mono-num" id="scount">1/${SESSION.queue.length}</span>
      </div>
      <div class="stack-wrap">
        <div class="swipe-pill" id="swipepill"><span></span></div>
        <div class="stack" id="stack"></div>
      </div>
    </div>`;
  },
  mount(root) {
    if (!SESSION.queue.length) {
      $('[data-exit]', root)?.addEventListener('click', () => go('today', {}, { push: false }));
      return;
    }
    $('[data-quit]', root).addEventListener('click', () => {
      sheet(`<div style="text-align:center;padding:6px 0 0">
          <h2 class="title2">Leave this session?</h2>
          <p class="sub" style="margin-top:8px">Your progress on finished cards is saved.</p>
          <div style="display:flex;gap:10px;margin-top:20px">
            <button class="btn" data-stay>Keep going</button>
            <button class="btn" style="background:var(--repeat);color:#fff" data-leave>Leave</button>
          </div></div>`, {
        onMount(el) {
          el.querySelector('[data-stay]').addEventListener('click', closeSheet);
          el.querySelector('[data-leave]').addEventListener('click', () => { closeSheet(); go('today', {}, { push: false }); });
        },
      });
    });
    $('[data-undo]', root).addEventListener('click', () => undo(root));
    renderStack(root);
  },
});

/* Undo puts the last graded card back exactly as it was: word state, today's
   count, the streak, the tallies and the queue position all rewind together. */
function undo(root) {
  const u = SESSION.last;
  if (!u) return;
  clearTimeout(SESSION.timer);
  SESSION.last = null;
  if (u.before) S.progress[u.id] = u.before; else delete S.progress[u.id];
  if (u.requeued) { const at = SESSION.queue.indexOf(u.id, u.idx + 1); if (at > -1) SESSION.queue.splice(at, 1); }
  SESSION.results[u.kind] = Math.max(0, SESSION.results[u.kind] - 1);
  S.days[u.day] = Math.max(0, (S.days[u.day] || 0) - 1);
  if (!S.days[u.day]) delete S.days[u.day];
  S.streak = u.streak;
  SESSION.idx = u.idx;
  SESSION.phase = 'ask';
  save();
  haptic(8);
  renderStack(root);
  const pbar = $('#pbar', root);
  if (pbar) pbar.style.width = ((SESSION.idx + 1) / SESSION.queue.length) * 100 + '%';
  const c = $('#scount', root);
  if (c) c.textContent = `${SESSION.idx + 1}/${SESSION.queue.length}`;
  const btn = $('[data-undo]', root);
  if (btn) btn.disabled = true;
}

/* the swipe pill is a state of the card under the finger. When the card changes
   it goes with it: a "Learned" pill left over from the last swipe must never sit
   over a fresh card, or the reveal reads as if it had already been graded. */
function clearSwipePill() {
  const pill = $('#swipepill', document);
  if (!pill) return;
  const label = $('span', pill);
  if (label) label.textContent = '';
  pill.style.opacity = '0';
  pill.style.color = '';
  pill.style.borderColor = '';
}

function renderStack(root) {
  const stack = $('#stack', root || document);
  if (!stack) return;
  clearSwipePill();
  const w = currentCard();
  const dir = cardDir(SESSION.idx);
  const count = `${SESSION.idx + 1}/${SESSION.queue.length}`;
  stack.innerHTML = deckPile(`<div class="pcard top" id="topcard">
      ${cardHTML(w, dir, count)}
    </div>`, { id: 'pile' });
  SESSION.phase = 'ask';
  SESSION.attempts = 0;
  const input = $('#ans', stack);
  if (input) {
    input.focus({ preventScroll: true });
    input.addEventListener('keydown', e => { if (e.key === 'Enter') submitAnswer(root); });
    input.addEventListener('focus', () => {
      setTimeout(() => {
        const vv = window.visualViewport, wrap = document.querySelector('.stack-wrap');
        if (vv && wrap) wrap.style.paddingBottom = Math.max(0, window.innerHeight - vv.height - vv.offsetTop) + 'px';
        input.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 260);
    });
    input.addEventListener('blur', () => {
      const wrap = document.querySelector('.stack-wrap');
      if (wrap) wrap.style.paddingBottom = '';
    });
    $('#topcard [data-submit]', stack).addEventListener('click', () => submitAnswer(root));
    const send = $('#topcard .send', stack);
    if (send) {
      const sync = () => send.classList.toggle('on', input.value.trim().length > 0);
      input.addEventListener('input', sync);
      sync();
    }
  } else {
    const rev = $('#topcard [data-reveal-card]', stack);
    if (rev) rev.addEventListener('click', () => revealCard(root, true));
  }
  $('#pbar', root || document).style.width = `${((SESSION.idx + 1) / SESSION.queue.length) * 100}%`;
  const sc = $('#scount', root || document);
  if (sc) sc.textContent = count;
  bindDrag(root);
}

function submitAnswer(root) {
  if (SESSION.phase !== 'ask') return;
  const w = currentCard(), dir = cardDir(SESSION.idx);
  const input = $('#ans', root);
  const val = input.value;
  if (!val.trim()) return;
  if (accepted(w, dir, val)) { revealCard(root, true); return; }

  SESSION.attempts++;
  haptic(14);
  const card = $('#topcard', root);
  card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  input.value = '';

  if (SESSION.attempts >= 3) { revealCard(root, false); return; }

  const hints = $('#hints', root);
  if (SESSION.attempts === 1) {
    /* the count comes from the shortest answer the grader would accept, so a
       gloss like "to be, to have" hints 5 characters for "to be" */
    const ans = dir === 'kr2en' ? shortestSense(w) : w.h;
    const first = ans[0];
    hints.insertAdjacentHTML('beforeend', `<div class="hint-line">Starts with “${esc(first)}” · ${ans.length} characters</div>`);
  } else {
    const hint = dir === 'kr2en'
      ? `${w.en.split(/[\/;]/)[0].slice(0, Math.ceil(w.en.length / 2))}…`
      : `${w.r || w.h.slice(0, 1)}`;
    hints.insertAdjacentHTML('beforeend', `<div class="hint-line">${esc(hint)}</div>`);
  }
}

function revealCard(root, correct) {
  SESSION.phase = 'reveal';
  clearSwipePill();
  const w = currentCard(), dir = cardDir(SESSION.idx);
  const passive = !(S.progress[w.i] && S.progress[w.i].seen);
  const card = $('#topcard', root);
  const field = $('.answer-field', card);
  if (field) field.remove();
  const ask = $('.ask', card);
  if (ask) ask.textContent = correct ? 'Nice' : 'Here it is';
  const foot = $('.card-foot', card);
  if (foot) foot.style.display = 'none';
  card.insertAdjacentHTML('beforeend', `
    <div class="reveal">
      <div class="ans">${esc(isGrammarCard(w) ? w.en : dir === 'kr2en' ? w.en : w.h)}</div>
      ${dir === 'kr2en' ? '' : `<div class="rom" style="margin-top:2px">${esc(w.r || '')}</div>`}
      ${w.eko ? `<div class="ex say-line">${w.nosay ? '' : `<button class="say" data-say="${esc(w.eko)}" data-sentence-id="${w.i}" aria-label="Play example">${I.speaker}</button>`}<div class="ex-text"><span class="kr">${esc(w.eko)}</span>${w.ero ? `<div class="ex-rom">${esc(w.ero)}</div>` : ''}${w.een ? `<div class="ex-en">${esc(w.een)}</div>` : ''}</div></div>` : ''}
      <div class="grades">
        ${passive ? '' : `<button class="grade p" data-grade="repeat"><span>Repeat</span></button>
        <button class="grade r" data-grade="review"><span>Review</span></button>`}
        <button class="grade l" data-grade="learned"><span>Learned</span></button>
      </div>
    </div>`);
  if (!correct) {
    /* third miss: the answer stays until the reader chooses. Nothing auto-advances. */
    card.querySelectorAll('[data-grade]').forEach(b => b.addEventListener('click', () => grade(b.dataset.grade, root)));
    bindDrag(root);
    return;
  }
  card.querySelectorAll('[data-grade]').forEach(b => b.addEventListener('click', () => grade(b.dataset.grade, root)));
  bindDrag(root);
}

function grade(kind, root) {
  if (SESSION.phase === 'graded') return;
  SESSION.phase = 'graded';
  const w = currentCard();
  const prev = S.progress[w.i];
  const st = wordState(w.i);
  SESSION.last = {
    idx: SESSION.idx, id: w.i, kind,
    before: prev ? { ...prev } : null,
    day: todayKey(),
    streak: { ...S.streak },
  };
  const boxBefore = st.box || 0;
  applyGrade(w.i, kind);
  if (st.box > boxBefore) SESSION.moved = (SESSION.moved || 0) + 1;
  /* repeat goes back into this session, four cards further on */
  if (kind === 'repeat') { SESSION.queue.splice(SESSION.idx + 4, 0, w.i); SESSION.last.requeued = true; }
  SESSION.results[kind]++;
  S.days[todayKey()] = (S.days[todayKey()] || 0) + 1;
  bumpStreak();
  save();
  haptic(kind === 'learned' ? 18 : 10);

  clearSwipePill();
  const card = $('#topcard', root);
  const stamp = $('.stamp.' + (kind === 'learned' ? 'l' : kind === 'review' ? 'r' : 'p'), card);
  if (stamp) stamp.style.opacity = 1;
  const dx = kind === 'learned' ? 420 : kind === 'repeat' ? -420 : 0;
  const dy = kind === 'review' ? 520 : 0;
  card.classList.add('fly');
  card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 12}deg)`;
  card.style.opacity = 0;
  const undoBtn = $('[data-undo]', root);
  if (undoBtn) undoBtn.disabled = false;
  SESSION.timer = setTimeout(() => {
    SESSION.idx++;
    if (SESSION.idx >= SESSION.queue.length) {
      /* a session where nothing was graded has nothing to summarise */
      const r = SESSION.results;
      if (r.learned + r.review + r.repeat === 0) { go('today', {}, { push: false }); return; }
      go('summary', {}, { push: false });
      return;
    }
    const stack = $('#stack', root);
    if (stack) renderStack(root);
  }, 320);
}

function bindDrag(root) {
  const card = $('#topcard', root);
  if (!card || card.dataset.drag) return;
  card.dataset.drag = '1';
  let sx = 0, sy = 0, dragging = false, moved = false;
  const pill = $('#swipepill', document);
  const pillText = pill ? $('span', pill) : null;
  const showPill = (label, color, t) => {
    if (!pill) return;
    pillText.textContent = label;
    pill.style.color = color;
    pill.style.borderColor = color;
    pill.style.opacity = t * 0.35 > 0.05 ? Math.min(1, t) : 0;
  };
  const edge = (color, t) => { card.style.boxShadow = ''; card.style.opacity = String(1 - Math.min(0.05, t * 0.05)); };
  card.addEventListener('pointerdown', e => {
    if (e.target.closest('input,button')) return;
    dragging = true; moved = false; sx = e.clientX; sy = e.clientY;
    card.style.transition = 'none';
    try { card.setPointerCapture(e.pointerId); } catch (err) { }
  });
  card.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
    card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * 0.045}deg)`;
    const pile = $('#pile', document);
    if (pile) pile.style.setProperty('--pull', String(clamp(Math.max(Math.abs(dx) / 130, dy / 150), 0, 1)));
    const right = clamp((dx - 30) / 70, 0, 1), left = clamp((-dx - 30) / 70, 0, 1), down = clamp((dy - 40) / 70, 0, 1);
    if (right >= left && right >= down) { showPill('Learned', 'rgba(137,255,0,.9)', right); edge('rgba(137,255,0,.35)', right); }
    else if (left >= down) { showPill('Repeat', 'rgba(255,107,107,.9)', left); edge('rgba(255,107,107,.35)', left); }
    else { showPill('Review', 'rgba(255,194,75,.9)', down); edge('rgba(255,194,75,.35)', down); }
  });
  const end = e => {
    if (!dragging) return;
    dragging = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    card.style.transition = 'transform .45s cubic-bezier(.32,.72,0,1)';
    const pileEl = $('#pile', document);
    if (pileEl) pileEl.style.setProperty('--pull', '0');
    if (!moved) { card.style.transform = ''; showPill('', 'transparent', 0); edge('transparent', 0); return; }
    if (dx > 60) grade('learned', root);
    else if (dx < -60) grade('repeat', root);
    else if (dy > 70) grade('review', root);
    else { card.style.transform = ''; showPill('', 'transparent', 0); edge('transparent', 0); }
  };
  card.addEventListener('pointerup', end);
  card.addEventListener('pointercancel', end);
}

/* ---------------- Summary ---------------- */
route('summary', {
  html() {
    const r = SESSION.results;
    const mins = Math.max(1, Math.round((Date.now() - SESSION.started) / 60000));
    const moved = SESSION.moved || 0;
    /* the count is the grades themselves, so the three numbers always add to it */
    const graded = r.learned + r.review + r.repeat;
    return `<div class="sum-hero">
        <div class="sum-badge">${I.check}</div>
        <h1 class="large-title">Session done</h1>
        <p class="sub">${graded} card${graded === 1 ? '' : 's'} in ${mins} minute${mins > 1 ? 's' : ''}.</p>
      </div>
      ${moved ? `<div class="sum-gain">
        <div class="sum-gain-num">+${fmt(moved)}</div>
        <div class="sum-gain-label">word${moved === 1 ? '' : 's'} moved up a box</div>
      </div>` : ''}
      <div class="sum-stats">
        <div class="sum-stat"><span class="n">${r.learned}</span><span class="l">learned</span></div>
        <div class="sum-stat"><span class="n">${r.review}</span><span class="l">review</span></div>
        <div class="sum-stat"><span class="n">${r.repeat}</span><span class="l">repeat</span></div>
      </div>
      <div class="section-label"><span class="caption">Your place in the language</span></div>
      ${ladderHTML({ small: true })}
      <div class="card" style="margin-top:16px;display:flex;align-items:center;gap:14px">
        <span class="row-icon" style="background:var(--accent-wash);color:var(--accent)">${I.flame}</span>
        <div style="flex:1"><div class="headline">${S.streak.count} day streak</div>
        <div class="foot">${todayDone()} cards today · goal ${S.goal}</div></div>
      </div>
      <div style="height:22px"></div>
      <button class="btn primary" data-done>Done</button>`;
  },
  mount(root) {
    bindLadder(root);
    $('[data-done]', root).addEventListener('click', () => {
      HISTORY.length = 0;
      go('today', {}, { push: true });
    });
  },
});

