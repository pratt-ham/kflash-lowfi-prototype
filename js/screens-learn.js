/* Kflash - Learn: Hangul guide, tracing, syllable builder, grammar tips */

const CONSONANTS = [
  ['ㄱ', 'g / k', 'giyeok'], ['ㄴ', 'n', 'nieun'], ['ㄷ', 'd / t', 'digeut'], ['ㄹ', 'r / l', 'rieul'],
  ['ㅁ', 'm', 'mieum'], ['ㅂ', 'b / p', 'bieup'], ['ㅅ', 's', 'siot'], ['ㅇ', 'silent / ng', 'ieung'],
  ['ㅈ', 'j', 'jieut'], ['ㅊ', 'ch', 'chieut'], ['ㅋ', 'k', 'kieuk'], ['ㅌ', 't', 'tieut'],
  ['ㅍ', 'p', 'pieup'], ['ㅎ', 'h', 'hieut'], ['ㄲ', 'kk', 'ssanggiyeok'], ['ㄸ', 'tt', 'ssangdigeut'],
  ['ㅃ', 'pp', 'ssangbieup'], ['ㅆ', 'ss', 'ssangsiot'], ['ㅉ', 'jj', 'ssangjieut'],
];
const VOWELS = [
  ['ㅏ', 'a'], ['ㅑ', 'ya'], ['ㅓ', 'eo'], ['ㅕ', 'yeo'], ['ㅗ', 'o'], ['ㅛ', 'yo'], ['ㅜ', 'u'],
  ['ㅠ', 'yu'], ['ㅡ', 'eu'], ['ㅣ', 'i'], ['ㅐ', 'ae'], ['ㅒ', 'yae'], ['ㅔ', 'e'], ['ㅖ', 'ye'],
  ['ㅘ', 'wa'], ['ㅙ', 'wae'], ['ㅚ', 'oe'], ['ㅝ', 'wo'], ['ㅞ', 'we'], ['ㅟ', 'wi'], ['ㅢ', 'ui'],
];
const BATCHIM = [['ㄱ', 'k'], ['ㄴ', 'n'], ['ㄷ', 't'], ['ㄹ', 'l'], ['ㅁ', 'm'], ['ㅂ', 'p'], ['ㅇ', 'ng']];
const FINALS = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

/* the two courses: grammar step by step, skills situation by situation */
function courseCard(key, s, icon, title, sub) {
  const ser = (window.KFLASH_GUIDES || {})[s] || { lessons: [] };
  const done = (S.guideRead && S.guideRead[s] ? S.guideRead[s].length : 0);
  const pct = ser.lessons.length ? done / ser.lessons.length : 0;
  return `<div class="card" data-${key} style="cursor:pointer;margin-top:12px">
    <div style="display:flex;align-items:center;gap:14px">
      <span class="row-icon" style="width:44px;height:44px;font-size:17px;background:var(--surface-3)">${icon}</span>
      <div style="flex:1"><div class="headline">${title}</div><div class="foot">${sub}</div></div>
      <span class="chev">${I.chev}</span>
    </div>
    <div class="bar-track" style="margin-top:14px"><i style="width:${Math.round(pct * 100)}%"></i></div>
  </div>`;
}

route('learn', {
  cls: 'with-tabs',
  html() {
    const seen = lettersLearnedCount();
    const G = (window.KFLASH_GUIDES || {}).grammar || { lessons: [] };
    const K = (window.KFLASH_GUIDES || {}).skills || { lessons: [] };
    const gDone = (S.guideRead && S.guideRead.grammar ? S.guideRead.grammar.length : 0);
    const kDone = (S.guideRead && S.guideRead.skills ? S.guideRead.skills.length : 0);
    const gNext = G.lessons.find(l => !(S.guideRead && S.guideRead.grammar || []).includes(l.n)) || G.lessons[0];
    const kNext = K.lessons.find(l => !(S.guideRead && S.guideRead.skills || []).includes(l.n)) || K.lessons[0];
    return `
      <h1 class="large-title" style="margin-bottom:16px">Learn</h1>
      <div class="card" data-hangul style="cursor:pointer">
        <div style="display:flex;align-items:center;gap:14px">
          <span class="row-icon" style="width:44px;height:44px;font-family:var(--font-kr);font-size:22px;background:var(--accent-wash);color:var(--accent)">ㄱ</span>
          <div style="flex:1"><div class="headline">Hangul guide</div><div class="foot">Read, trace and hear the 40 letters</div></div>
          <span class="chev">${I.chev}</span>
        </div>
        <div class="bar-track" style="margin-top:14px"><i style="width:${Math.round(seen / LETTER_TOTAL * 100)}%"></i></div>
        <div class="foot" style="margin-top:8px">${seen} of ${LETTER_TOTAL} letters learned</div>
      </div>
      ${courseCard('grammar', 'grammar', '§', 'Grammar, step by step', `${G.lessons.length} lessons · ${gDone} done`)}
      ${courseCard('skills', 'skills', '◍', 'Skills, situation by situation', `${K.lessons.length} skills · ${kDone} done`)}
      <div class="section-label"><span class="caption">Read next</span></div>
      <div class="list">
        ${gNext ? `<div class="row" data-gl="${gNext.n}">
          <span class="gnum">${gNext.n}</span>
          <div class="grow"><div class="row-title">${esc(gNext.title)}</div><div class="row-sub">Grammar · ${esc(gNext.tag)}</div></div>
          <span class="chev">${I.chev}</span>
        </div>` : ''}
        ${kNext ? `<div class="row" data-kl="${kNext.n}">
          <span class="gnum">${kNext.n}</span>
          <div class="grow"><div class="row-title">${esc(kNext.title)}</div><div class="row-sub">Skills · ${esc(kNext.tag)}</div></div>
          <span class="chev">${I.chev}</span>
        </div>` : ''}
      </div>
      ${tabbar('learn')}`;
  },
  mount(root) {
    $('[data-hangul]', root).addEventListener('click', () => go('hangul'));
    $('[data-grammar]', root).addEventListener('click', () => go('grammar'));
    $('[data-skills]', root).addEventListener('click', () => go('skills'));
    const gl = $('[data-gl]', root);
    if (gl) gl.addEventListener('click', () => go('lesson', { s: 'grammar', n: +gl.dataset.gl }));
    const kl = $('[data-kl]', root);
    if (kl) kl.addEventListener('click', () => go('lesson', { s: 'skills', n: +kl.dataset.kl }));
  },
});


route('hangul', {
  html() {
    return `${navBar({ backTo: true })}
      <h1 class="large-title" style="font-size:28px;line-height:34px;margin-bottom:4px">Hangul</h1>
      <p class="sub" style="margin-bottom:14px">40 letters. Tap any to hear it and trace it.</p>
      <div class="learn-progress">
        <div class="lp-top"><span class="lp-count">${lettersLearnedCount()} of ${LETTER_TOTAL} letters learned</span><span class="lp-pct">${Math.round(lettersLearnedCount() / LETTER_TOTAL * 100)}%</span></div>
        <div class="bar-track"><i style="width:${Math.round(lettersLearnedCount() / LETTER_TOTAL * 100)}%"></i></div>
      </div>
      <div class="section-label" style="padding-top:4px"><span class="caption">Consonants · 19</span></div>
      <div class="hangul-grid" id="cons">
        ${CONSONANTS.map(([l, r], i) => `<button class="hg ${isLetterLearned(l) ? 'learned' : S.letters.includes(l) ? 'seen' : ''}" data-l="${l}"><span class="l">${l}</span><span class="n">${r}</span>${isLetterLearned(l) ? `<span class="hg-check">${I.check}</span>` : ''}</button>`).join('')}
      </div>
      <div class="section-label"><span class="caption">Vowels · 21</span></div>
      <div class="hangul-grid">
        ${VOWELS.map(([l, r]) => `<button class="hg ${isLetterLearned(l) ? 'learned' : S.letters.includes(l) ? 'seen' : ''}" data-l="${l}"><span class="l">${l}</span><span class="n">${r}</span>${isLetterLearned(l) ? `<span class="hg-check">${I.check}</span>` : ''}</button>`).join('')}
      </div>
      <div class="section-label"><span class="caption">Batchim · final sounds</span></div>
      <div class="list">
        ${BATCHIM.map(([l, r]) => `<div class="row"><span class="row-icon" style="font-family:var(--font-kr)">${l}</span>
          <div class="grow"><div class="row-title" style="font-size:15px">sounds like “${r}” at the end of a syllable</div></div></div>`).join('')}
      </div>
      <div class="section-label"><span class="caption">Build a syllable</span></div>
      <button class="btn" data-builder>Open the syllable builder</button>
      <div style="height:20px"></div>`;
  },
  mount(root) {
    $$('[data-l]', root).forEach(b => b.addEventListener('click', () => go('letter', { l: b.dataset.l })));
    $('[data-builder]', root).addEventListener('click', () => go('builder'));
  },
});

route('letter', {
  cls: 'letter-screen',
  html({ l }) {
    const all = [...CONSONANTS.map(c => ({ l: c[0], r: c[1], n: c[2], kind: 'consonant' })), ...VOWELS.map(v => ({ l: v[0], r: v[1], n: '', kind: 'vowel' }))];
    const idx = Math.max(0, all.findIndex(x => x.l === l));
    const it = all[idx] || all[0];
    const prev = all[idx - 1], next = all[idx + 1];
    return `${navBar({ backTo: true })}
      <div class="wd-hero" style="padding-top:4px">
        <span class="hangul" style="font-family:var(--font-kr);font-weight:700;font-size:min(22vh,104px);line-height:1.05">${esc(it.l)}</span>
        <span class="rom">${esc(it.r)}</span>
        <button class="say accent" style="margin-top:12px" data-say="${esc(it.l)}" aria-label="Play letter">${I.speaker}</button>
        ${it.n ? `<span class="foot">${esc(it.n)} · ${it.kind}</span>` : `<span class="foot">${it.kind}</span>`}
      </div>
      <div class="trace-wrap" style="margin-top:8px">
        <div class="trace-bg" aria-hidden="true">${esc(it.l)}</div>
        <canvas id="cv"></canvas>
      </div>
      <div class="letter-actions">
        <button class="btn" data-clear>Clear</button>
        <button class="btn ${isLetterLearned(it.l) ? 'on' : 'primary'}" data-done aria-pressed="${isLetterLearned(it.l)}">${isLetterLearned(it.l) ? `<span class="ck">${I.check}</span> Learned` : 'Mark learned'}</button>
      </div>
      <p class="foot" style="text-align:center;margin-top:12px">Trace the letter with your finger or cursor.</p>
      <div class="letter-nav">
        <button class="btn ghost" data-prev ${prev ? '' : 'disabled'}>${prev ? `<span class="lg">${esc(prev.l)}</span> Previous` : 'Previous'}</button>
        <span class="foot mono-num">${idx + 1} / ${all.length}</span>
        <button class="btn ghost" data-next ${next ? '' : 'disabled'}>${next ? `Next <span class="lg">${esc(next.l)}</span>` : 'Next'}</button>
      </div>`;
  },
  mount(root, { l }) {
    speak(l);
    const order = [...CONSONANTS.map(c => c[0]), ...VOWELS.map(v => v[0])];
    const at = order.indexOf(l);
    if (at >= 0 && !S.letters.includes(l)) { S.letters.push(l); save(); }
    const step = d => { const n = order[at + d]; if (n) go('letter', { l: n }, { push: false }); };
    $('[data-prev]', root).addEventListener('click', () => step(-1));
    $('[data-next]', root).addEventListener('click', () => step(1));
    const cv = $('#cv', root);
    const ctx = cv.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const size = () => { const r = cv.getBoundingClientRect(); cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr); };
    setTimeout(size, 30);
    let drawing = false, strokes = 0;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { drawing = true; strokes++; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--accent'); });
    cv.addEventListener('pointermove', e => { if (!drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); });
    cv.addEventListener('pointerup', () => { drawing = false; });
    $('[data-clear]', root).addEventListener('click', () => { ctx.clearRect(0, 0, cv.width, cv.height); strokes = 0; });
    $('[data-done]', root).addEventListener('click', () => {
      if (!S.letters.includes(l)) S.letters.push(l);
      const on = toggleLetter(l);
      haptic(10);
      toast(on ? 'Letter learned' : 'Marked as not learned');
      go('letter', { l }, { push: false });
    });
  },
});

route('builder', {
  html() {
    return `${navBar({ backTo: true })}
      <h1 class="large-title" style="font-size:28px;line-height:34px;margin-bottom:4px">Syllable builder</h1>
      <p class="sub" style="margin-bottom:20px">Pick an initial, a vowel and a final. Korean stacks them into one block.</p>
      <div class="builder">
        <div class="slot" id="s-init" data-slot="init"><small>initial</small>ㄱ</div>
        <div class="slot" id="s-med" data-slot="med"><small>vowel</small>ㅏ</div>
        <div class="slot" id="s-fin" data-slot="fin"><small>final</small>—</div>
      </div>
      <div class="card" style="margin-top:10px;text-align:center">
        <div class="hangul" style="font-size:96px;line-height:1" id="out">가</div>
        <div class="rom" style="margin-top:6px" id="outrom">ga</div>
        <button class="btn" style="margin-top:14px" id="say-out">${I.speaker} Listen</button>
      </div>
      <p class="foot" style="text-align:center;margin-top:14px">Tap a slot to change it.</p>`;
  },
  mount(root) {
    const state = { init: 0, med: 0, fin: 0 };
    /* CONSONANTS is in dictionary order, but a Hangul block is composed with the
       Unicode initial index, which puts doubled letters after their base letter.
       Without this map every initial from ㅅ onward composed the wrong block. */
    const INIT_INDEX = { 'ㄱ':0,'ㄲ':1,'ㄴ':2,'ㄷ':3,'ㄸ':4,'ㄹ':5,'ㅁ':6,'ㅂ':7,'ㅃ':8,'ㅅ':9,'ㅆ':10,'ㅇ':11,'ㅈ':12,'ㅉ':13,'ㅊ':14,'ㅋ':15,'ㅌ':16,'ㅍ':17,'ㅎ':18 };
    /* the vowel's place in the Unicode medial table, which is not the order the
       guide lists them in: ㅐ is medial 1 and ㅑ is medial 2. Indexing this array
       positionally taught 개 as 갸 and 갸 as 개. */
    const VOWEL_INDEX = { 'ㅏ':0,'ㅐ':1,'ㅑ':2,'ㅒ':3,'ㅓ':4,'ㅔ':5,'ㅕ':6,'ㅖ':7,'ㅗ':8,'ㅘ':9,'ㅙ':10,'ㅚ':11,'ㅛ':12,'ㅜ':13,'ㅝ':14,'ㅞ':15,'ㅟ':16,'ㅠ':17,'ㅡ':18,'ㅢ':19,'ㅣ':20 };
    const INIT_ROM = { 'ㄱ':'g','ㄲ':'kk','ㄴ':'n','ㄷ':'d','ㄸ':'tt','ㄹ':'r','ㅁ':'m','ㅂ':'b','ㅃ':'pp','ㅅ':'s','ㅆ':'ss','ㅇ':'','ㅈ':'j','ㅉ':'jj','ㅊ':'ch','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'h' };
    const FIN_ROM = { '':'','ㄱ':'k','ㄲ':'k','ㄴ':'n','ㄷ':'t','ㄹ':'l','ㅁ':'m','ㅂ':'p','ㅅ':'t','ㅆ':'t','ㅇ':'ng','ㅈ':'t','ㅊ':'t','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'t' };
    const draw = () => {
      const initGlyph = CONSONANTS[state.init][0];
      const finGlyph = state.fin ? FINALS[state.fin] : '';
      const medGlyph = VOWELS[state.med][0];
      const code = 0xAC00 + INIT_INDEX[initGlyph] * 21 * 28 + VOWEL_INDEX[medGlyph] * 28 + state.fin;
      const ch = String.fromCharCode(code);
      $('#s-init', root).innerHTML = `<small>initial</small>${CONSONANTS[state.init][0]}`;
      $('#s-med', root).innerHTML = `<small>vowel</small>${VOWELS[state.med][0]}`;
      $('#s-fin', root).innerHTML = `<small>final</small>${state.fin ? FINALS[state.fin] : '—'}`;
      $('#out', root).textContent = ch;
      $('#outrom', root).textContent = (INIT_ROM[initGlyph] || '') + (VOWELS[state.med][1] || '') + (FIN_ROM[finGlyph] || '');
      haptic(4);
    };
    const cycle = (slot) => {
      const list = slot === 'init' ? CONSONANTS.length : slot === 'med' ? VOWELS.length : FINALS.length;
      state[slot] = (state[slot] + 1) % list;
      draw();
    };
    $$('[data-slot]', root).forEach(el => el.addEventListener('click', () => cycle(el.dataset.slot)));
    $('#say-out', root).addEventListener('click', () => speak($('#out', root).textContent));
    draw();
  },
});
