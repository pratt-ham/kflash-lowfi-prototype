/* Kflash - Today, Deck, Search, Category, Word, Progress, You */

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function last7() {
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    out.push({ key: todayKey(d), label: WEEKDAYS[d.getDay()], done: S.days[todayKey(d)] || 0, today: i === 0 });
  }
  return out;
}

function wordRow(w) {
  const st = S.progress[w.i];
  const mark = st && st.learned ? '<span class="dot" style="margin-left:6px"></span>' : '';
  return `<div class="word-row" role="button" tabindex="0" data-word="${w.i}">
    <span class="word-emoji" aria-hidden="true">${emojiHTML(w, 20)}</span>
    <span class="word-main"><span class="word-h">${esc(w.h)}${mark}</span><span class="word-r">${esc(w.r || w.ipa || '')}</span></span>
    <span class="word-en">${esc(w.en)}</span>
    <button type="button" class="say row-say" data-say="${esc(w.h)}" data-id="${w.i}" aria-label="Play word">${I.speaker}</button>
  </div>`;
}

const BANDS = [[1, 100], [101, 500], [501, 1000], [1001, 2000], [2001, WORD_TOTAL]];
const bandOf = n => BANDS.find(b => n >= b[0] && n <= b[1]) || BANDS[BANDS.length - 1];
function bandStats(b) {
  const rows = DECK.slice(b[0] - 1, Math.min(b[1], WORD_TOTAL));
  const done = rows.filter(w => S.progress[w.i] && S.progress[w.i].learned).length;
  return { total: rows.length, done };
}
/* the deck reads as one list ordered by rank, with the band you are in marked */
function bandHeader(b) {
  const st = bandStats(b);
  return `<div class="band"><span class="band-range">${fmt(b[0])}–${fmt(b[1])}</span><span class="band-count">${fmt(st.done)} / ${fmt(st.total)} learned</span></div>`;
}

/* Every long list pages as you scroll, so the whole deck is reachable:
   the first 40 rows are in the DOM, the next 40 arrive a screen before you
   need them. One helper, so the deck, a topic, a filtered list and search all
   behave the same way. */
function pageList(listEl, words, opts = {}) {
  if (!listEl) return;
  if (listEl._dispose) listEl._dispose();
  const size = opts.size || 40;
  let i = 0, lastBand = null, done = false;
  const draw = () => {
    const slice = words.slice(i, i + size);
    i += slice.length;
    let html = '';
    for (const w of slice) {
      if (opts.bands) {
        const nat = bandOf(rankOf(w));
        let b = nat;
        /* the band you opened wins over the ladder band it happens to sit in,
           for every row inside that band, so the header above the list and the
           header inside it agree and no second header cuts in mid-band */
        if (opts.bandStart != null && opts.bandStart + 1 >= nat[0] && opts.bandStart + 1 <= nat[1]) {
          b = [opts.bandStart + 1, Math.min(bandEndOf(opts.bandStart), WORD_TOTAL)];
        }
        const key = b[0] + '-' + b[1];
        if (key !== lastBand) { html += bandHeader(b); lastBand = key; }
      }
      html += wordRow(w);
    }
    if (i >= words.length) done = true;
    return html;
  };
  if (!words.length) {
    listEl.innerHTML = opts.empty || `<div class="empty"><div class="sub">Nothing here yet</div></div>`;
    return;
  }
  listEl.innerHTML = draw();
  bindWords(document);
  const scroller = listEl.closest('.screen') || document.documentElement;
  /* The page does not always scroll on .screen: on a phone it is often the
     document. Listen on both, decide which one is really scrolling, and keep a
     visible Show more button so a list can never dead-end. */
  const doc = document.scrollingElement || document.documentElement;
  const near = () => {
    const el = scroller.scrollHeight > scroller.clientHeight + 4 ? scroller : doc;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 900;
  };
  const more = document.createElement('button');
  more.className = 'show-more';
  more.type = 'button';
  more.textContent = 'Show more';
  listEl.after(more);
  const sync = () => { more.style.display = done ? 'none' : ''; };
  const cleanup = () => {
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('scroll', onScroll);
    scroller.removeEventListener('scroll', onScroll);
    more.remove();
    listEl._dispose = null;
  };
  const fill = () => {
    if (done) return;
    listEl.insertAdjacentHTML('beforeend', draw());
    bindWords(document);
    sync();
    if (done) cleanup();
  };
  let queued = false;
  const onScroll = () => {
    if (queued || done || !near()) return;
    queued = true;
    setTimeout(() => { queued = false; if (near()) fill(); }, 0);
  };
  more.addEventListener('click', () => { fill(); haptic(6); });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('scroll', onScroll, { passive: true });
  scroller.addEventListener('scroll', onScroll, { passive: true });
  listEl._dispose = cleanup;
  sync();
  /* a short list that does not fill the screen still gets the rest */
  setTimeout(() => { if (!done && near()) fill(); }, 0);
}

route('today', {
  cls: 'with-tabs',
  html() {
    const done = todayDone(), goal = S.goal;
    const left = Math.max(0, goal - done);
    const pct = goal ? clamp(done / goal, 0, 1) : 0;
    const due = dueCount();
    const learned = learnedCount();
    /* One number, and it is what the session puts in front of you first: the
       cards that are due, or, on a clear day, what is left of the goal. The
       goal itself lives in the ring, so the two never argue. */
    const ready = due || left || done;
    const over = done > goal;
    const eyebrow = due ? 'Due today' : left ? 'New today' : 'Goal met';
    /* past the goal the ring stays full and the extra cards are said in words,
       so it never reads "31 of 10" */
    const subline = over ? `${fmt(done)} cards · goal met` : (left || due ? `${fmt(done)} of ${fmt(goal)} today` : 'cards done');
    const wk = last7();
    const top = CATS.slice(0, 4);
    return `
      <div class="today-head">
        <div>
          <div class="caption" style="margin-bottom:4px">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <h1 class="large-title">Today</h1>
        </div>
        <button class="streak-chip" data-streak>
          ${I.flame}<b>${currentStreak()}</b>
        </button>
      </div>

      <div class="hero-card">
        <div class="hero-left">
          <div class="eyebrow">${eyebrow}</div>
          <div class="hero-number">${fmt(ready)}</div>
          <div class="sub" style="margin-top:6px">${subline}</div>
          ${left === 0 && due
            ? `<button class="btn primary hero-cta" data-review>Review ${due === 1 ? '1 card' : fmt(due) + ' cards'}</button>
               <button class="hero-link" data-browse>Browse the deck<span class="chev">${I.chev}</span></button>`
            : left === 0
            ? `<button class="btn primary hero-cta" data-extra>Keep going</button>
               <button class="hero-link" data-browse>Browse the deck<span class="chev">${I.chev}</span></button>`
            : `<button class="btn primary" style="margin-top:16px" data-start>${done ? 'Continue' : 'Start session'}</button>`}
        </div>
        <div class="hero-right">${ring(Math.min(pct, 1), 118, 11, fmt(Math.min(done, goal)), over ? 'goal met' : 'of ' + fmt(goal))}</div>
      </div>

      <div class="weekstrip">
        ${wk.map(d => `<div class="wd ${d.today ? 'now' : ''}">
            <span class="wl">${d.label}</span>
            <span class="wdot ${d.done >= S.goal ? 'full' : d.done > 0 ? 'part' : ''}"></span>
          </div>`).join('')}
      </div>

      <div class="section-label"><span class="caption">Your place in the language</span><button class="more" data-deck-band="${nowBandStart()}">Deck</button></div>
      ${ladderHTML()}

      <div class="section-label"><span class="caption">Learn</span><button class="more" data-tab="learn">Open</button></div>
      <div class="list">
        <div class="row" data-hangul>
          <span class="row-icon" style="font-family:var(--font-kr);font-size:17px">ㄱ</span>
          <div class="grow"><div class="row-title">Hangul guide</div><div class="row-sub">${lettersLearnedCount()} of ${LETTER_TOTAL} letters learned</div></div>
          <span class="chev">${I.chev}</span>
        </div>
        <div class="row" data-grammar>
          <span class="row-icon">§</span>
          <div class="grow"><div class="row-title">Grammar, step by step</div><div class="row-sub">${((window.KFLASH_GUIDES || {}).grammar || { lessons: [] }).lessons.length} lessons · ${(S.guideRead && S.guideRead.grammar ? S.guideRead.grammar.length : 0)} done</div></div>
          <span class="chev">${I.chev}</span>
        </div>
        <div class="row" data-skills>
          <span class="row-icon">◍</span>
          <div class="grow"><div class="row-title">Skills, situation by situation</div><div class="row-sub">${((window.KFLASH_GUIDES || {}).skills || { lessons: [] }).lessons.length} skills · ${(S.guideRead && S.guideRead.skills ? S.guideRead.skills.length : 0)} done</div></div>
          <span class="chev">${I.chev}</span>
        </div>
      </div>
      ${tabbar('today')}`;
  },
  mount(root) {
    const startBtn = $('[data-start]', root);
    if (startBtn) startBtn.addEventListener('click', () => go('session', { mode: 'daily' }));
    const rev = $('[data-review]', root); if (rev) rev.addEventListener('click', () => go('session', { mode: 'daily' }));
    const brw = $('[data-browse]', root); if (brw) brw.addEventListener('click', () => go('deck'));
    const extra = $('[data-extra]', root); if (extra) extra.addEventListener('click', () => go('session', { mode: 'extra' }));
    $('[data-streak]', root).addEventListener('click', () => go('progress'));
    bindLadder(root);
    const dl = $('[data-deck-band]', root);
    if (dl) dl.addEventListener('click', () => go('deck', { from: +dl.dataset.deckBand }));
    $('[data-hangul]', root).addEventListener('click', () => go('hangul'));
    $('[data-grammar]', root).addEventListener('click', () => go('grammar'));
    const sk = $('[data-skills]', root);
    if (sk) sk.addEventListener('click', () => go('skills'));
  },
});

/* ---------------- Deck ---------------- */
route('deck', {
  cls: 'with-tabs',
  html(params) {
    const start = params && params.from != null ? +params.from : (S.startRank || 0);
    return `
      <h1 class="large-title" style="margin-bottom:14px">Deck</h1>
      <div class="searchbar" data-search>
        ${I.search}<span style="color:var(--text-3)">Search ${fmt(WORD_TOTAL)} words</span>
      </div>
      <div class="chips" style="margin-top:14px">
        <button class="chip on" data-filter="all">All</button>
        <button class="chip" data-filter="learning">Learning</button>
        <button class="chip" data-filter="learned">Learned</button>
        <button class="chip" data-filter="fav">Favorites</button>
      </div>
      <div class="segmented" data-seg style="margin-top:16px">
        <button class="on" data-view="rank">By rank</button>
        <button data-view="topic">By topic</button>
      </div>
      <div id="rankview">
        <div class="section-label"><span class="caption" id="listlabel">${bandLabel(start)}</span></div>
        <div class="chips" id="jump" style="margin:0 0 12px">
          ${BAND_STARTS.map((b, i) => `<button class="chip ${b === start ? 'on' : ''}" data-jump="${b}">Top ${fmt(RANKS[i])}${RANKS[i] >= WORD_TOTAL ? ' words' : ''}</button>`).join('')}
          <button class="chip ${start === WORD_TOTAL - 500 ? 'on' : ''}" data-jump="${WORD_TOTAL - 500}">Last 500</button>
        </div>
        <div class="list" id="wordlist"></div>
      </div>
      <div id="topicview" style="display:none">
        <div class="section-label"><span class="caption">Topics</span><span class="more">${CATS.length}</span></div>
        <div class="cat-grid" id="cats">
          ${CATS.map(c => {
            const p = catProgress(c.name);
            return `<div class="cat" data-cat="${esc(c.name)}" style="${catStyle(c.name)}">
              <div class="cname">${esc(c.name)}</div>
              <div class="ccount">${fmt(c.count)} words</div>
              <div class="cbar">${p.pct > 0.005 ? `<i style="width:${Math.round(p.pct * 100)}%"></i>` : ''}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
      ${tabbar('deck')}`;
  },
  mount(root, params) {
    let from = params && params.from != null ? +params.from : (S.startRank || 0);
    const setBand = (b) => { const lb = $('#listlabel', root); if (lb) lb.textContent = bandLabel(b); };
    $('[data-search]', root).addEventListener('click', () => go('search'));
    $$('[data-cat]', root).forEach(el => el.addEventListener('click', () => go('category', { name: el.dataset.cat })));
    $$('[data-view]', root).forEach(b => b.addEventListener('click', () => {
      $$('[data-view]', root).forEach(x => x.classList.toggle('on', x === b));
      const rank = b.dataset.view === 'rank';
      $('#rankview', root).style.display = rank ? '' : 'none';
      $('#topicview', root).style.display = rank ? 'none' : '';
      haptic(6);
    }));
    pageList($('#wordlist', root), DECK.slice(from), { bands: true, bandStart: from });
    /* the chip for the band you opened is the one you can see */
    const onChip = $('#jump .chip.on', root);
    if (onChip && onChip.parentElement) onChip.parentElement.scrollLeft = Math.max(0, onChip.offsetLeft - 16);
    /* a rank is one tap away, not 123 taps of Show more */
    $$('[data-jump]', root).forEach(chip => chip.addEventListener('click', () => {
      from = +chip.dataset.jump;
      $$('[data-jump]', root).forEach(c => c.classList.toggle('on', c === chip));
      $$('[data-filter]', root).forEach(c => c.classList.toggle('on', c.dataset.filter === 'all'));
      setBand(from);
      pageList($('#wordlist', root), DECK.slice(from), { bands: true, bandStart: from });
      const scr = $('#wordlist', root).closest('.screen');
      if (scr) scr.scrollTop = 0;
      const row = chip.parentElement;
      if (row && row.scrollTo) row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: 'smooth' });
      haptic(6);
    }));
    const labels = { all: 'Most common', learning: 'In your deck', learned: 'Learned', fav: 'Favorites' };
    $$('[data-filter]', root).forEach(chip => chip.addEventListener('click', () => {
      $$('[data-filter]', root).forEach(c => c.classList.toggle('on', c === chip));
      const f = chip.dataset.filter;
      $('#listlabel', root).textContent = labels[f];
      let list = [];
      if (f === 'all') { list = DECK.slice(from); setBand(from); }
      if (f === 'learning') list = Object.entries(S.progress).filter(([, p]) => p.seen && !p.learned).map(([id]) => BY_ID.get(+id)).filter(w => w && playable(w));
      if (f === 'learned') list = Object.entries(S.progress).filter(([, p]) => p.learned).map(([id]) => BY_ID.get(+id)).filter(w => w && playable(w));
      if (f === 'fav') list = S.fav.map(id => BY_ID.get(id)).filter(w => w && playable(w));
      pageList($('#wordlist', root), list, {
        bands: f === 'all',
        bandStart: f === 'all' ? from : null,
        empty: `<div class="empty"><div class="sub">${f === 'fav' ? 'No favorites yet. Tap the star on a word.' : 'Nothing here yet'}</div></div>`,
      });
      haptic(6);
    }));
  },
});

function bindWords(root) {
  $$('[data-word]', root).forEach(el => {
    if (el.dataset.bound) return;
    el.dataset.bound = '1';
    el.addEventListener('click', (ev) => {
      /* the row's speaker plays the word without opening the sheet */
      if (ev.target.closest('[data-say]')) return;
      openWord(+el.dataset.word);
    });
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openWord(+el.dataset.word); }
    });
  });
}

/* ---------------- Search ---------------- */
route('search', {
  html: () => `
    <div class="nav searchnav" style="padding-bottom:8px">
      <div class="searchbar">
        ${I.search}<input id="q" placeholder="Korean, romaja or English" autocomplete="off" autocapitalize="off" spellcheck="false">
      </div>
      <button class="btn ghost cancel" data-back>Cancel</button>
    </div>
    <div id="results"><div class="empty"><div class="sub">Try 먹다, meokda, or eat</div></div></div>`,
  mount(root) {
    const input = $('#q', root);
    const box = $('#results', root);
    input.focus();
    let t;
    input.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => {
        const q = input.value;
        if (!q.trim()) { box.innerHTML = `<div class="empty"><div class="sub">Try 먹다, meokda, or eat</div></div>`; return; }
        const res = searchWords(q, 400);
        box.innerHTML = `<div class="list" id="hits"></div>`;
        pageList($('#hits', box), res, {
          empty: `<div class="empty"><div class="headline" style="font-size:16px">No match for “${esc(q)}”</div><div class="foot">Check the spelling, or try romaja.</div></div>`,
        });
      }, 120);
    });
  },
});

/* ---------------- Category ---------------- */
route('category', {
  html: ({ name }) => {
    name = name || CATS[0].name;
    const p = catProgress(name);
    const words = W.filter(w => w.c === name && playable(w));
    return `
      ${navBar({ backTo: true })}
      <h1 class="large-title" style="font-size:28px;line-height:34px;margin-bottom:6px">${esc(name)}</h1>
      <p class="sub">${fmt(words.length)} words · ${fmt(p.done)} learned</p>
      <div class="bar-track" style="margin:16px 0 20px"><i style="width:${Math.round(p.pct * 100)}%"></i></div>
      <div class="list" id="catlist"></div>`;
  },
  mount(root, params) {
    const name = (params && params.name) || CATS[0].name;
    pageList($('#catlist', root), W.filter(w => w.c === name && playable(w)));
  },
});

/* category colour: each deck gets a hue from the semantic palette */
const CAT_HUES = ['#FF6B6B','#8B9BFF','#A78BFA','#6EC1FF','#5EE6C4','#FF8FCB','#FFC24B'];
function catHue(name) {
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return CAT_HUES[h % CAT_HUES.length];
}
function catStyle() {
  /* no per-category hue: cards are told apart by surface level, weight and label */
  return '';
}

/* ---------------- Word detail ---------------- */
function openWord(id) {
  const w = BY_ID.get(id);
  if (!w) return;
  const st = S.progress[id];
  const fav = S.fav.includes(id);
  sheet(`
    <div class="wd-hero">
      ${emojiHTML(w, 56)}
      <span class="hangul">${esc(w.h)}</span>
      <span class="rom">${esc(w.r || '')} ${w.ipa ? '· ' + esc(w.ipa) : ''}</span>
      <span class="en">${esc(w.en)}</span>
    </div>
    <div class="wd-actions">
      <button class="btn" data-say="${esc(w.h.split('/')[0].trim())}" data-id="${id}" style="height:46px;font-size:15px">${I.speaker} Listen</button>
      <button class="btn" data-fav style="height:46px;width:56px;flex:none">${fav ? I.heartFill : I.heart}</button>
    </div>
    ${w.eko ? `<div class="wd-ex">
        <div class="say-line" style="margin-bottom:6px">${w.nosay ? '' : `<button class="say" data-say="${esc(w.eko)}" data-sentence-id="${w.i}" aria-label="Play example">${I.speaker}</button>`}<div class="kr">${esc(w.eko)}</div></div>
        ${w.ero ? `<div class="rom">${esc(w.ero)}</div>` : ''}
        ${w.een ? `<div class="en">${esc(w.een)}</div>` : ''}
      </div>` : ''}
    <div class="list" style="margin-top:14px">
      <div class="row"><div class="grow"><div class="row-title">Status</div></div>
        <span class="pill ${st && st.learned ? 'lime' : ''}">${st && st.learned ? 'Learned' : st && st.seen ? 'Learning' : 'New'}</span></div>
      <div class="row" data-catlink><div class="grow"><div class="row-title">Category</div></div>
        <span class="foot wrap">${esc(w.c)}</span><span class="chev">${I.chev}</span></div>
    </div>
    <button class="btn primary" style="margin-top:16px" data-practice>Practise this word</button>
    ${rankOf(w) ? `<p class="foot" style="text-align:center;margin-top:12px">Word ${fmt(rankOf(w))} of ${fmt(WORD_TOTAL)} · ${esc(w.p || '')}</p>` : ''}
  `, {
    onMount(el) {
      el.querySelector('[data-fav]').addEventListener('click', (e) => {
        const i = S.fav.indexOf(id);
        if (i === -1) { S.fav.push(id); e.currentTarget.innerHTML = I.heartFill; } else { S.fav.splice(i, 1); e.currentTarget.innerHTML = I.heart; }
        save(); haptic(8);
      });
      el.querySelector('[data-catlink]').addEventListener('click', () => { closeSheet(); setTimeout(() => go('category', { name: w.c }), 200); });
      el.querySelector('[data-practice]').addEventListener('click', () => { closeSheet(); setTimeout(() => go('session', { mode: 'single', id }), 220); });
    },
  });
}

/* the rank map: every word in rank order, one cell each */
function drawRankMap(cv) {
  if (!cv) return;
  const cols = 100, n = W.length, rows = Math.ceil(n / cols);
  const cssW = cv.clientWidth || 340;
  const cell = cssW / cols;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(cssW * dpr);
  cv.height = Math.round(rows * cell * dpr);
  cv.style.height = (rows * cell) + 'px';
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, rows * cell);
  for (let i = 0; i < n; i++) {
    const p = S.progress[W[i].i];
    ctx.fillStyle = p && p.learned ? '#89FF00' : p && p.seen ? 'rgba(137,255,0,.34)' : '#1c1c1e';
    ctx.fillRect((i % cols) * cell + 0.35, Math.floor(i / cols) * cell + 0.35, cell - 0.7, cell - 0.7);
  }
}

/* ---------------- Progress ---------------- */
route('progress', {
  cls: 'with-tabs',
  html() {
    const learned = learnedCount(), seen = seenCount();
    const days = Object.keys(S.days).length;
    const total = WORD_TOTAL;
    const cells = [];
    const weeks = 10;
    for (let i = weeks * 7 - 1; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const n = S.days[todayKey(d)] || 0;
      cells.push(`<i class="${n >= S.goal ? 'on' : n > 0 ? 'half' : ''}" title="${n} cards"></i>`);
    }
    return `
      <h1 class="large-title" style="margin-bottom:16px">Progress</h1>
      <div class="card" style="display:flex;gap:18px;align-items:center">
        ${ring(learned / total, 112, 10, '', '')}
        <div style="flex:1">
          <div class="stat-big">${fmt(learned)}</div>
          <div class="foot">words learned</div>
          <div class="stat-row">
            <div><div class="headline">${fmt(dueTodayCount())}</div><div class="foot">due today</div></div>
            <div><div class="headline">${currentStreak()}</div><div class="foot">day streak</div></div>
            <div><div class="headline">${fmt(seen)}</div><div class="foot">seen</div></div>
            <div><div class="headline">${days}</div><div class="foot">active ${days === 1 ? 'day' : 'days'}</div></div>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:12px;display:flex;align-items:center;gap:14px">
        <div style="flex:1">
          <div class="row-title" style="font-size:17px;font-weight:600">Hangul</div>
          <div class="foot">${lettersLearnedCount()} of ${LETTER_TOTAL} letters learned</div>
        </div>
        <div style="width:84px"><div class="bar-track" style="height:4px"><i style="width:${Math.round(lettersLearnedCount() / LETTER_TOTAL * 100)}%"></i></div></div>
      </div>

      <div class="section-label"><span class="caption">Your map of the language</span><span class="more">${fmt(learned)} of ${fmt(total)}</span></div>
      <div class="bandmap">
        ${(() => { const cur = nowBandStart(); return BAND_STARTS.map((s, i) => {
          const b = [s + 1, RANKS[i]];
          const st = bandStats(b);
          const seen = DECK.slice(b[0] - 1, Math.min(b[1], WORD_TOTAL)).filter(w => S.progress[w.i] && S.progress[w.i].seen).length;
          const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
          const seenPct = st.total ? Math.round((seen / st.total) * 100) : 0;
          const w = (n, p) => n ? `width:max(3px,${p}%)` : 'width:0';
          return `<div class="bm-row${s === cur ? ' now' : ''}">
            <span class="bm-label">${fmt(b[0])}–${fmt(b[1])}</span>
            <span class="bm-bar"><i class="seen" style="${w(seen, seenPct)}"></i><i class="done" style="${w(st.done, pct)}"></i></span>
            <span class="bm-count">${fmt(st.done)}<i> learned · </i>${fmt(seen)}<i> seen</i></span>
          </div>`;
        }).join(''); })()}
      </div>
      <p class="bandmap-legend">One bar per band, first to last. Lime is learned, pale lime is seen.</p>

      <div class="section-label"><span class="caption">Last 10 weeks</span></div>
      ${days >= 7
        ? `<div class="heat">${cells.join('')}</div>`
        : `<p class="foot heat-soon">Your history starts today</p>`}

      <div class="section-label"><span class="caption">By category</span></div>
      <div class="card">
        <div class="bars">
          ${CATS.slice(0, 7).map(c => {
            const p = catProgress(c.name);
            return `<div class="bar-row">
              <div class="bar-top"><span>${esc(c.name)}</span><span>${fmt(p.done)} / ${fmt(c.count)}</span></div>
              <div class="bar-track"><i style="width:${Math.round(p.pct * 100)}%"></i></div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="section-label"><span class="caption">Milestones</span></div>
      <div class="list">
        ${[[100, 'First hundred'], [500, 'Five hundred'], [1000, 'One thousand'], [2500, 'Halfway'], [WORD_TOTAL, 'Every word']].map(([n, label]) => {
          const done = learned >= n;
          return `<div class="row">
            <span class="row-icon" style="background:${done ? 'var(--accent-wash)' : 'var(--surface-2)'};color:${done ? 'var(--accent)' : 'transparent'}">${done ? I.check : ''}</span>
            <div class="grow"><div class="row-title">${label}</div><div class="row-sub">${fmt(n)} words</div></div>
            ${done ? '<span class="pill lime">Done</span>' : `<span class="foot">${Math.max(0, n - learned)} to go</span>`}
          </div>`;
        }).join('')}
      </div>
      ${tabbar('progress')}`;
  },
  mount(root) {},
});

/* ---------------- You ---------------- */
route('you', {
  cls: 'with-tabs',
  html() {
    const name = S.account ? 'Pratham' : 'Guest';
    return `
      <h1 class="large-title" style="margin-bottom:16px">You</h1>
      <button type="button" class="card" style="display:flex;align-items:center;gap:14px" data-profile>
        <div class="avatar">${S.account ? 'PB' : I.person}</div>
        <div style="flex:1">
          <div class="headline">${name}</div>
          <div class="foot">${S.account ? 'Signed in with Apple' : 'Progress saved on this device'}</div>
        </div>
        <span class="chev">${I.chev}</span>
      </button>

      <div class="section-label"><span class="caption">Membership</span></div>
      <div class="list">
        <button type="button" class="row" data-plan>
          <span class="row-icon">${I.bolt}</span>
          <div class="grow"><div class="row-title">k-flash pro</div><div class="row-sub">${planRowText()}</div></div>
          ${S.plan === 'pro' ? '<span class="pill lime">Active</span>' : '<span class="foot">Free</span>'}<span class="chev">${I.chev}</span>
        </button>
      </div>

      <div class="section-label"><span class="caption">Learning</span></div>
      <div class="list">
        <button type="button" class="row" data-goal><span class="row-icon">${I.today}</span>
          <div class="grow"><div class="row-title">Daily goal</div></div><span class="foot">${S.goal} cards</span><span class="chev">${I.chev}</span></button>
        <button type="button" class="row" data-level><span class="row-icon">${I.chart}</span>
          <div class="grow"><div class="row-title">Deck start</div><div class="row-sub">${levelTitle(S.level)}</div></div><span class="foot">Word ${fmt((S.startRank || 0) + 1)}</span><span class="chev">${I.chev}</span></button>
        <button type="button" class="row" data-replay><span class="row-icon">${I.book}</span>
          <div class="grow"><div class="row-title">Replay onboarding</div><div class="row-sub">The intro, level and goal, start to finish</div></div><span class="chev">${I.chev}</span></button>
        <button type="button" class="row" data-reminders><span class="row-icon">${I.clock}</span>
          <div class="grow"><div class="row-title">Reminders</div></div><span class="foot">${S.notif ? 'On · ' + fmtTime(S.remindAt) : 'Off'}</span><span class="chev">${I.chev}</span></button>
      </div>

      <div class="section-label"><span class="caption">Appearance</span></div>
      <div class="list">
        <button type="button" class="row" data-theme><span class="row-icon">${S.theme === 'light' ? I.sun : I.moon}</span>
          <div class="grow"><div class="row-title">Theme</div></div><span class="foot">${S.theme === 'system' ? 'System' : S.theme === 'light' ? 'Light' : 'Dark'}</span><span class="chev">${I.chev}</span></button>
        <button type="button" class="row" data-type><span class="row-icon" style="font-size:15px;font-weight:600">Aa</span>
          <div class="grow"><div class="row-title">Text size</div></div><span class="foot">${typeLabel()}</span><span class="chev">${I.chev}</span></button>
      </div>

      <div class="section-label"><span class="caption">Data</span></div>
      <div class="list">
        <button type="button" class="row" data-reset><span class="row-icon">${I.x}</span><div class="grow"><div class="row-title" style="color:var(--repeat)">Reset progress</div></div></button>
        <button type="button" class="row" data-about><span class="row-icon">ㅋ</span><div class="grow"><div class="row-title">About k-flash</div></div><span class="foot">1.0 (prototype)</span><span class="chev">${I.chev}</span></button>
      </div>
      ${tabbar('you')}`;
  },
  mount(root) {
    $('[data-plan]', root).addEventListener('click', () => go('paywall'));
    $('[data-goal]', root).addEventListener('click', () => goalSheet());
    $('[data-level]', root).addEventListener('click', () => levelSheet());
    $('[data-theme]', root).addEventListener('click', () => themeSheet());
    $('[data-type]', root).addEventListener('click', () => typeSheet());
    $('[data-reset]', root).addEventListener('click', () => resetSheet());
    $('[data-replay]', root).addEventListener('click', () => { S.onboarded = false; save(); HISTORY.length = 0; go('welcome', {}, { push: false }); });
    $('[data-reminders]', root).addEventListener('click', () => reminderSheet());
    $('[data-about]', root).addEventListener('click', () => sheet(`<div style="text-align:center;padding:10px 0 4px">
        <div class="appicon" style="margin:0 auto"><img src="assets/icon.svg" alt="k-flash icon"></div>
        <h2 class="title2 wm" style="margin-top:14px;font-size:24px">k-flash</h2>
        <p class="foot" style="margin-top:6px">Korean vocabulary, one card at a time.<br>${fmt(WORD_TOTAL)} words, ${CATS.length} categories.</p>
        <p class="foot" style="margin-top:14px">Interactive prototype. Payments and accounts are simulated; nothing is charged and no personal data is collected.</p>
      </div>`));
    $('[data-profile]', root).addEventListener('click', () => toast(S.account ? 'Signed in with Apple' : 'Sign-in flow is simulated'));
  },
});

/* One reminder a day. The time is a real picker and it persists; the row in
   You and the onboarding step both open this sheet. */
function reminderSheet(opts = {}) {
  const back = opts.back || 'you';
  sheet(`<h2 class="title2">Reminder</h2>
    <p class="sub" style="margin:6px 0 4px">One nudge a day. Pick the time you will actually be holding your phone.</p>
    <label class="time-field">
      <input type="time" id="rt" class="time-input" value="${esc(S.remindAt || '20:00')}" aria-label="Reminder time">
      <span class="time-show" aria-hidden="true">${fmtTime(S.remindAt)}</span>
    </label>
    <div class="list" style="margin-top:10px">
      <div class="row" data-toggle>
        <div class="grow"><div class="row-title">Reminders</div></div>
        <span class="switch ${S.notif ? 'on' : ''}"><i></i></span>
      </div>
    </div>
    <button class="btn primary" style="margin-top:16px" data-save>Save</button>`, {
    onMount(el) {
      const input = el.querySelector('#rt');
      /* the picker keeps the native control; the time is shown the way iOS shows
         it, "8:00 PM", with no leading zero on the hour */
      const show = el.querySelector('.time-show');
      input.addEventListener('input', () => { show.textContent = fmtTime(input.value); });
      const row = el.querySelector('[data-toggle]');
      const sw = el.querySelector('.switch');
      /* the sheet edits a copy: nothing is committed until Save, and Save keeps
         whatever the switch says, including off */
      let on = !!S.notif;
      row.addEventListener('click', () => { on = !on; sw.classList.toggle('on', on); haptic(6); });
      el.querySelector('[data-save]').addEventListener('click', () => {
        S.remindAt = input.value || '20:00';
        S.notif = on;
        save(); closeSheet(); haptic(10);
        toast(on ? `Reminder set for ${fmtTime(S.remindAt)}` : 'Reminders off');
        setTimeout(() => go(back, {}, { push: false }), 220);
      });
    },
  });
}

function goalSheet() {
  sheet(`<h2 class="title2">Daily goal</h2>
    <p class="sub" style="margin:6px 0 16px">Cards a day. You can change this any time.</p>
    <div class="chips" style="justify-content:center;margin:0;padding:0">
      ${[5, 10, 20, 30].map(g => `<button class="chip ${g === S.goal ? 'on' : ''}" data-g="${g}">${g}</button>`).join('')}
    </div>`, {
    onMount(el) {
      el.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
        S.goal = +b.dataset.g; save(); closeSheet(); haptic(6);
        setTimeout(() => go('you', {}, { push: false }), 200);
      }));
    },
  });
}

const TYPE_STEPS = [[1, 'Default'], [1.35, 'Large'], [1.7, 'Larger'], [2.2, 'Largest']];
/* the plan row tells the truth about what was bought and when it renews */
function planRowText() {
  if (S.plan !== 'pro') return 'Not subscribed';
  const bought = S.planBought === 'month' ? 'month' : 'year';
  const since = S.planSince || Date.now();
  const d = new Date(since);
  if (bought === 'month') d.setMonth(d.getMonth() + 1); else d.setFullYear(d.getFullYear() + 1);
  const when = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  return `${bought === 'month' ? 'Monthly' : 'Yearly'} · renews ${when}`;
}
function levelTitle(id) {
  const l = (typeof LEVELS !== 'undefined' ? LEVELS : []).find(x => x[0] === id);
  return l ? l[1] : 'New to Korean';
}
/* the same four choices the intro offers, reachable from You for good */
function levelSheet() {
  const cur = S.level || 'beginner';
  sheet(`<h2 class="title2">Deck start</h2>
    <p class="sub" style="margin-top:6px">Where your deck begins. The same four choices as the intro.</p>
    <div class="list" style="margin-top:14px">
      ${LEVELS.map(([id, t, s]) => `<div class="row" data-lv="${id}">
        <div class="grow"><div class="row-title">${t}</div><div class="row-sub">${s}</div></div>
        ${id === cur ? `<span class="accent">${I.check}</span>` : ''}
      </div>`).join('')}
    </div>`, {
    onMount(el) {
      el.querySelectorAll('[data-lv]').forEach(r => r.addEventListener('click', () => {
        S.level = r.dataset.lv;
        S.startRank = LEVEL_RANK[r.dataset.lv] || 0;
        save(); haptic(6); closeSheet();
        setTimeout(() => go('you', {}, { push: false }), 180);
      }));
    },
  });
}
function typeLabel() { const f = TYPE_STEPS.find(t => Math.abs(t[0] - (S.textScale || 1)) < 0.01); return f ? f[1] : 'Default'; }
function typeSheet() {
  sheet(`<h2 class="title2">Text size</h2>
    <p class="sub" style="margin-top:6px">Follows the system text size. Layouts reflow instead of clipping.</p>
    <div class="list" style="margin-top:14px">
      ${TYPE_STEPS.map(([v, l]) => `<div class="row" data-ts="${v}"><div class="grow"><div class="row-title">${l}</div></div>${Math.abs((S.textScale || 1) - v) < 0.01 ? `<span class="accent">${I.check}</span>` : ''}</div>`).join('')}
    </div>`, {
    onMount(el) {
      el.querySelectorAll('[data-ts]').forEach(r => r.addEventListener('click', () => {
        S.textScale = parseFloat(r.dataset.ts); save(); applyTypeScale(); closeSheet();
        setTimeout(() => go('you', {}, { push: false }), 200);
      }));
    },
  });
}
function themeSheet() {
  sheet(`<h2 class="title2">Theme</h2>
    <div class="list" style="margin-top:14px">
      ${[['system', 'Match system'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) =>
        `<div class="row" data-t="${v}"><div class="grow"><div class="row-title">${l}</div></div>${S.theme === v ? `<span class="accent">${I.check}</span>` : ''}</div>`).join('')}
    </div>`, {
    onMount(el) {
      el.querySelectorAll('[data-t]').forEach(r => r.addEventListener('click', () => {
        S.theme = r.dataset.t; save(); syncChrome(); closeSheet();
        setTimeout(() => go('you', {}, { push: false }), 200);
      }));
    },
  });
}

function resetSheet() {
  sheet(`<div style="text-align:center;padding:6px 0 0">
      <h2 class="title2">Reset progress?</h2>
      <p class="sub" style="margin-top:8px">Your learned words, streak and history on this device will be cleared. This cannot be undone.</p>
      <div style="display:flex;gap:10px;margin-top:20px">
        <button class="btn" data-no>Cancel</button>
        <button class="btn" style="background:var(--repeat);color:#fff" data-yes>Reset</button>
      </div>
    </div>`, {
    onMount(el) {
      el.querySelector('[data-no]').addEventListener('click', closeSheet);
      el.querySelector('[data-yes]').addEventListener('click', () => {
        resetProgress(); save(); closeSheet(); toast('Progress reset');
        setTimeout(() => go('today', {}, { push: false }), 250);
      });
    },
  });
}
