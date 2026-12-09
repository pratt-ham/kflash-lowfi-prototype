/* Kflash - Today, Deck, Search, Category, Word, Progress, You */

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const fmt = n => n.toLocaleString('en-US');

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
  return `<div class="word-row" data-word="${w.i}">
    <span class="word-emoji">${esc(w.e || '·')}</span>
    <div class="word-main"><div class="word-h">${esc(w.h)}${mark}</div><div class="word-r">${esc(w.r || w.ipa || '')}</div></div>
    <div class="word-en">${esc(w.en)}</div>
  </div>`;
}

/* ---------------- Today ---------------- */
route('today', {
  cls: 'with-tabs',
  html() {
    const done = todayDone(), goal = S.goal;
    const left = Math.max(0, goal - done);
    const pct = goal ? clamp(done / goal, 0, 1) : 0;
    const due = dueCount();
    const learned = learnedCount();
    const wk = last7();
    const top = CATS.slice(0, 4);
    return `
      <div class="today-head">
        <div>
          <div class="caption" style="margin-bottom:4px">${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <h1 class="large-title">Today</h1>
        </div>
        <button class="streak-chip" data-streak>
          ${I.flame}<b>${S.streak.count}</b>
        </button>
      </div>

      <div class="hero-card">
        <div class="hero-left">
          <div class="eyebrow">${left === 0 ? 'Goal met' : 'Left today'}</div>
          <div class="hero-number">${left === 0 ? fmt(done) : fmt(left)}</div>
          <div class="sub" style="margin-top:6px">${left === 0 ? 'cards done' : 'cards to go'}${due ? ' · ' + due + ' due' : ''}</div>
          <button class="btn primary" style="height:48px;margin-top:16px;padding:0 22px;font-size:15px" data-start>${done ? 'Continue' : 'Start session'}</button>
        </div>
        <div class="hero-right">${ring(pct, 118, 11, '', '')}</div>
      </div>

      <div class="weekstrip">
        ${wk.map(d => `<div class="wd ${d.today ? 'now' : ''}">
            <span class="wl">${d.label}</span>
            <span class="wdot ${d.done >= S.goal ? 'full' : d.done > 0 ? 'part' : ''}"></span>
          </div>`).join('')}
      </div>

      <div class="section-label"><span class="caption">Your deck</span><button class="more" data-tab="deck">All 21</button></div>
      <div class="cat-grid">
        ${top.map(c => {
          const p = catProgress(c.name);
          return `<div class="cat" data-cat="${esc(c.name)}" style="${catStyle(c.name)}">
            <div class="cname">${esc(c.name)}</div>
            <div class="ccount">${fmt(p.done)} / ${fmt(c.count)}</div>
            <div class="cbar"><i style="width:${Math.round(p.pct * 100)}%"></i></div>
          </div>`;
        }).join('')}
      </div>

      <div class="section-label"><span class="caption">Learn</span><button class="more" data-tab="learn">Open</button></div>
      <div class="list">
        <div class="row" data-hangul>
          <span class="row-icon" style="font-family:var(--font-kr);font-size:17px">ㄱ</span>
          <div class="grow"><div class="row-title">Hangul guide</div><div class="row-sub">${S.letters.length} of 40 letters seen</div></div>
          <span class="chev">${I.chev}</span>
        </div>
        <div class="row" data-grammar>
          <span class="row-icon">§</span>
          <div class="grow"><div class="row-title">Grammar tips</div><div class="row-sub">Particles, politeness, word order</div></div>
          <span class="chev">${I.chev}</span>
        </div>
      </div>
      ${tabbar('today')}`;
  },
  mount(root) {
    $('[data-start]', root).addEventListener('click', () => go('session', { mode: 'daily' }));
    $('[data-streak]', root).addEventListener('click', () => go('progress'));
    $$('[data-cat]', root).forEach(el => el.addEventListener('click', () => go('category', { name: el.dataset.cat })));
    $('[data-hangul]', root).addEventListener('click', () => go('hangul'));
    $('[data-grammar]', root).addEventListener('click', () => go('grammar'));
  },
});

/* ---------------- Deck ---------------- */
route('deck', {
  cls: 'with-tabs',
  html() {
    const start = S.startRank || 0;
    const words = W.slice(start, start + 40);
    return `
      <h1 class="large-title" style="margin-bottom:14px">Deck</h1>
      <div class="searchbar" data-search>
        ${I.search}<span style="color:var(--text-3)">Search 4,983 words</span>
      </div>
      <div class="chips" style="margin-top:14px">
        <button class="chip on" data-filter="all">All</button>
        <button class="chip" data-filter="learning">Learning</button>
        <button class="chip" data-filter="learned">Learned</button>
        <button class="chip" data-filter="fav">Favorites</button>
      </div>
      <div class="section-label"><span class="caption">Categories</span><span class="more">${CATS.length}</span></div>
      <div class="cat-grid" id="cats">
        ${CATS.slice(0, 8).map(c => {
          const p = catProgress(c.name);
          return `<div class="cat" data-cat="${esc(c.name)}" style="${catStyle(c.name)}">
            <div class="cname">${esc(c.name)}</div>
            <div class="ccount">${fmt(c.count)} words</div>
            <div class="cbar"><i style="width:${Math.round(p.pct * 100)}%"></i></div>
          </div>`;
        }).join('')}
      </div>
      <div class="section-label"><span class="caption" id="listlabel">Most common</span></div>
      <div class="list" id="wordlist">${words.map(wordRow).join('')}</div>
      ${tabbar('deck')}`;
  },
  mount(root) {
    $('[data-search]', root).addEventListener('click', () => go('search'));
    $$('[data-cat]', root).forEach(el => el.addEventListener('click', () => go('category', { name: el.dataset.cat })));
    bindWords(root);
    const labels = { all: 'Most common', learning: 'In your deck', learned: 'Learned', fav: 'Favorites' };
    $$('[data-filter]', root).forEach(chip => chip.addEventListener('click', () => {
      $$('[data-filter]', root).forEach(c => c.classList.toggle('on', c === chip));
      const f = chip.dataset.filter;
      $('#listlabel', root).textContent = labels[f];
      let list = [];
      if (f === 'all') list = W.slice(S.startRank || 0, (S.startRank || 0) + 40);
      if (f === 'learning') list = Object.entries(S.progress).filter(([, p]) => p.seen && !p.learned).slice(0, 60).map(([id]) => BY_ID.get(+id)).filter(Boolean);
      if (f === 'learned') list = Object.entries(S.progress).filter(([, p]) => p.learned).slice(0, 60).map(([id]) => BY_ID.get(+id)).filter(Boolean);
      if (f === 'fav') list = S.fav.map(id => BY_ID.get(id)).filter(Boolean);
      const box = $('#wordlist', root);
      box.innerHTML = list.length ? list.map(wordRow).join('')
        : `<div class="empty"><div style="font-size:30px">·</div><div class="sub">Nothing here yet</div></div>`;
      bindWords(root);
      haptic(6);
    }));
  },
});

function bindWords(root) {
  $$('[data-word]', root).forEach(el => {
    if (el.dataset.bound) return;
    el.dataset.bound = '1';
    el.addEventListener('click', () => openWord(+el.dataset.word));
  });
}

/* ---------------- Search ---------------- */
route('search', {
  html: () => `
    <div class="nav" style="padding-bottom:8px">
      <div class="searchbar" style="flex:1">
        ${I.search}<input id="q" placeholder="Korean, romaja or English" autocomplete="off" autocapitalize="off" spellcheck="false">
      </div>
      <button class="btn ghost" style="width:auto;height:40px;padding:0 8px" data-back>Cancel</button>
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
        const res = searchWords(q, 60);
        box.innerHTML = res.length
          ? `<div class="list">${res.map(wordRow).join('')}</div>`
          : `<div class="empty"><div style="font-size:30px">🔍</div><div class="headline" style="font-size:16px">No match for “${esc(q)}”</div><div class="foot">Check the spelling, or try romaja.</div></div>`;
        bindWords(root);
      }, 120);
    });
  },
});

/* ---------------- Category ---------------- */
route('category', {
  html: ({ name }) => {
    name = name || CATS[0].name;
    const p = catProgress(name);
    const words = W.filter(w => w.c === name);
    return `
      ${navBar({ backTo: true })}
      <h1 class="large-title" style="font-size:28px;line-height:34px;margin-bottom:6px">${esc(name)}</h1>
      <p class="sub">${fmt(words.length)} words · ${fmt(p.done)} learned</p>
      <div class="bar-track" style="margin:16px 0 20px"><i style="width:${Math.round(p.pct * 100)}%"></i></div>
      <div class="list">${words.slice(0, 120).map(wordRow).join('')}</div>
      ${words.length > 120 ? `<p class="foot" style="text-align:center;padding:18px 0">Showing the first 120 of ${fmt(words.length)}</p>` : ''}`;
  },
  mount: bindWords,
});

/* category colour: each deck gets a hue from the semantic palette */
const CAT_HUES = ['#FF6B6B','#8B9BFF','#A78BFA','#6EC1FF','#5EE6C4','#FF8FCB','#FFC24B'];
function catHue(name) {
  let h = 0;
  for (const ch of String(name)) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  return CAT_HUES[h % CAT_HUES.length];
}
function catStyle(name) {
  const hex = catHue(name), n = parseInt(hex.slice(1), 16);
  let r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h /= 6;
  const light = (document.body.dataset.theme === 'light');
  const S0 = light ? 0.68 : 0.62, L0 = light ? 0.90 : 0.20;
  const hue2 = (p2, q2, t) => { if (t < 0) t += 1; if (t > 1) t -= 1;
    if (t < 1 / 6) return p2 + (q2 - p2) * 6 * t;
    if (t < 1 / 2) return q2;
    if (t < 2 / 3) return p2 + (q2 - p2) * (2 / 3 - t) * 6;
    return p2; };
  const q = L0 < .5 ? L0 * (1 + S0) : L0 + S0 - L0 * S0, p2 = 2 * L0 - q;
  const to = t => Math.round(255 * hue2(p2, q, t));
  const bg = 'rgb(' + to(h + 1 / 3) + ',' + to(h) + ',' + to(h - 1 / 3) + ')';
  return '--cat:' + hex + ';--cat-ink:' + hex + ';background:' + bg + ';box-shadow:inset 0 0 0 1px rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',.26)';
}

/* ---------------- Word detail ---------------- */
function openWord(id) {
  const w = BY_ID.get(id);
  if (!w) return;
  const st = S.progress[id];
  const fav = S.fav.includes(id);
  sheet(`
    <div class="wd-hero">
      <span class="emoji">${emojiImg(w)}</span>
      <span class="hangul">${esc(w.h)}</span>
      <span class="rom">${esc(w.r || '')} ${w.ipa ? '· ' + esc(w.ipa) : ''}</span>
      <span class="en">${esc(w.en)}</span>
    </div>
    <div class="wd-actions">
      <button class="btn" data-say="${esc(w.h.split('/')[0].trim())}" style="height:46px;font-size:15px">${I.speaker} Listen</button>
      <button class="btn" data-fav style="height:46px;width:56px;flex:none">${fav ? I.heartFill : I.heart}</button>
    </div>
    ${w.eko ? `<div class="wd-ex">
        <div class="say-line" style="margin-bottom:6px"><button class="say" data-say="${esc(w.eko)}" aria-label="Play example">${I.speaker}</button><div class="kr">${esc(w.eko)}</div></div>
        ${w.ero ? `<div class="rom">${esc(w.ero)}</div>` : ''}
        ${w.een ? `<div class="en">${esc(w.een)}</div>` : ''}
      </div>` : ''}
    <div class="list" style="margin-top:14px">
      <div class="row"><div class="grow"><div class="row-title">Status</div></div>
        <span class="pill ${st && st.learned ? 'lime' : ''}">${st && st.learned ? 'Learned' : st && st.seen ? 'Learning' : 'New'}</span></div>
      <div class="row" data-catlink><div class="grow"><div class="row-title">Category</div></div>
        <span class="foot">${esc(w.c)}</span><span class="chev">${I.chev}</span></div>
    </div>
    <button class="btn primary" style="margin-top:16px" data-practice>Practise this word</button>
    <p class="foot" style="text-align:center;margin-top:12px">Word ${w.i} of 4,983 · ${esc(w.p || '')}</p>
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

/* ---------------- Progress ---------------- */
route('progress', {
  cls: 'with-tabs',
  html() {
    const learned = learnedCount(), seen = seenCount();
    const days = Object.keys(S.days).length;
    const total = W.length;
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
            <div><div class="headline">${S.streak.count}</div><div class="foot">day streak</div></div>
            <div><div class="headline">${fmt(seen)}</div><div class="foot">seen</div></div>
            <div><div class="headline">${days}</div><div class="foot">active days</div></div>
          </div>
        </div>
      </div>

      <div class="section-label"><span class="caption">Last 10 weeks</span></div>
      <div class="heat">${cells.join('')}</div>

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
        ${[[100, 'First hundred'], [500, 'Five hundred'], [1000, 'One thousand'], [2500, 'Halfway'], [4983, 'Every word']].map(([n, label]) => {
          const done = learned >= n;
          return `<div class="row">
            <span class="row-icon" style="background:${done ? 'var(--accent-wash)' : 'var(--surface-2)'};color:${done ? 'var(--accent)' : 'var(--text-3)'}">${done ? I.check : '·'}</span>
            <div class="grow"><div class="row-title">${label}</div><div class="row-sub">${fmt(n)} words</div></div>
            ${done ? '<span class="pill lime">Done</span>' : `<span class="foot">${Math.max(0, n - learned)} to go</span>`}
          </div>`;
        }).join('')}
      </div>
      ${tabbar('progress')}`;
  },
});

/* ---------------- You ---------------- */
route('you', {
  cls: 'with-tabs',
  html() {
    const name = S.account ? 'Pratham' : 'Guest';
    return `
      <h1 class="large-title" style="margin-bottom:16px">You</h1>
      <div class="card" style="display:flex;align-items:center;gap:14px" data-profile>
        <div class="avatar">${S.account ? 'PB' : '?'}</div>
        <div style="flex:1">
          <div class="headline">${name}</div>
          <div class="foot">${S.account ? 'Signed in with Apple' : 'Progress saved on this device'}</div>
        </div>
        <span class="chev">${I.chev}</span>
      </div>

      <div class="section-label"><span class="caption">Membership</span></div>
      <div class="list">
        <div class="row" data-plan>
          <span class="row-icon">${I.bolt}</span>
          <div class="grow"><div class="row-title">Kflash Pro</div><div class="row-sub">${S.plan === 'pro' ? 'Yearly · renews Dec 2027' : 'Not subscribed'}</div></div>
          <span class="pill ${S.plan === 'pro' ? 'lime' : ''}">${S.plan === 'pro' ? 'Active' : 'None'}</span>
        </div>
      </div>

      <div class="section-label"><span class="caption">Learning</span></div>
      <div class="list">
        <div class="row" data-goal><span class="row-icon">${I.today}</span>
          <div class="grow"><div class="row-title">Daily goal</div></div><span class="foot">${S.goal} cards</span><span class="chev">${I.chev}</span></div>
        <div class="row" data-level><span class="row-icon">${I.chart}</span>
          <div class="grow"><div class="row-title">Deck start</div></div><span class="foot">Word ${fmt((S.startRank || 0) + 1)}</span><span class="chev">${I.chev}</span></div>
        <div class="row" data-reminders><span class="row-icon">${I.clock}</span>
          <div class="grow"><div class="row-title">Reminders</div></div><span class="foot">${S.notif ? 'On · 8:00 PM' : 'Off'}</span><span class="chev">${I.chev}</span></div>
        <div class="row" data-voice><span class="row-icon">${I.speaker}</span>
          <div class="grow"><div class="row-title">Korean voice</div></div><span class="foot">${esc(voiceLabel())}</span><span class="chev">${I.chev}</span></div>
      </div>

      <div class="section-label"><span class="caption">Appearance</span></div>
      <div class="list">
        <div class="row" data-theme><span class="row-icon">${S.theme === 'light' ? I.sun : I.moon}</span>
          <div class="grow"><div class="row-title">Theme</div></div><span class="foot">${S.theme === 'system' ? 'System' : S.theme === 'light' ? 'Light' : 'Dark'}</span><span class="chev">${I.chev}</span></div>
      </div>

      <div class="section-label"><span class="caption">Data</span></div>
      <div class="list">
        <div class="row" data-reset><span class="row-icon">${I.x}</span><div class="grow"><div class="row-title" style="color:var(--repeat)">Reset progress</div></div></div>
        <div class="row" data-about><span class="row-icon">ㅋ</span><div class="grow"><div class="row-title">About Kflash</div></div><span class="foot">1.0 (prototype)</span><span class="chev">${I.chev}</span></div>
      </div>
      ${tabbar('you')}`;
  },
  mount(root) {
    $('[data-plan]', root).addEventListener('click', () => go('paywall'));
    $('[data-goal]', root).addEventListener('click', () => goalSheet());
    $('[data-theme]', root).addEventListener('click', () => themeSheet());
    $('[data-reset]', root).addEventListener('click', () => resetSheet());
    $('[data-voice]', root).addEventListener('click', () => voiceSheet());
    $('[data-reminders]', root).addEventListener('click', () => { S.notif = !S.notif; save(); toast(S.notif ? 'Reminders on for 8:00 PM' : 'Reminders off'); go('you', {}, { push: false }); });
    $('[data-about]', root).addEventListener('click', () => sheet(`<div style="text-align:center;padding:10px 0 4px">
        <div class="appicon" style="margin:0 auto"><img src="assets/icon.svg" alt="Kflash icon"></div>
        <h2 class="title2" style="margin-top:14px">Kflash</h2>
        <p class="foot" style="margin-top:6px">Korean vocabulary, one card at a time.<br>4,983 words, 21 categories.</p>
        <p class="foot" style="margin-top:14px">Interactive prototype. Payments and accounts are simulated; nothing is charged and no personal data is collected.</p>
      </div>`));
    $('[data-profile]', root).addEventListener('click', () => toast(S.account ? 'Signed in with Apple' : 'Sign-in flow is simulated'));
  },
});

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
