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

const GRAMMAR = [
  { t: '은/는 vs 이/가', tag: '은/는', sub: 'Topic and subject markers',
    body: 'Both attach to nouns, but they do different jobs. 은/는 marks the topic, what the sentence is about. 이/가 marks the subject, who or what does the action. "저는 학생이에요" means as for me, I am a student. "제가 할게요" means I will do it, with the emphasis on me. Use 은/는 after a consonant and 는 after a vowel; 이 after a consonant and 가 after a vowel.' },
  { t: '을/를', tag: '을/를', sub: 'Object marker',
    body: 'Marks the thing the verb acts on. "밥을 먹어요" is I eat rice. Use 을 after a consonant and 를 after a vowel. In casual speech it is often dropped, so you will hear "밥 먹어" a lot.' },
  { t: 'Word order: SOV', tag: 'SOV', sub: 'Verb last',
    body: 'Korean puts the verb at the end. Subject, object, verb: "저는 커피를 마셔요" is I drink coffee. Anything you want to stress moves earlier. Modifiers sit before the noun they describe, which is why long noun phrases build up before the verb.' },
  { t: 'Politeness levels', tag: '존댓말', sub: '해요 vs 해요체 vs 합니다',
    body: 'Korean encodes respect in the verb ending. 해요체 (-아요/어요) is polite and neutral, safe almost everywhere. 합니다체 (-습니다/ㅂ니다) is formal, used in presentations, news and to seniors. 반말 (dropping the 요) is casual and only for close friends or people clearly younger than you.' },
  { t: 'Past tense', tag: '았/었', sub: 'Adding the past',
    body: 'Add 았어요 or 었어요 to the stem: 가다 becomes 갔어요 (went), 먹다 becomes 먹었어요 (ate). The choice depends on the last vowel of the stem: ㅏ or ㅗ take 았, everything else takes 었. 하다 verbs become 했어요.' },
  { t: 'Future and intention', tag: 'ㄹ게요', sub: '(으)ㄹ 거예요',
    body: 'ㄹ 거예요 is a plan or prediction: "내일 갈 거예요" means I will go tomorrow. ㄹ게요 is a promise made to the listener: "제가 할게요" means I will do it. Use 겠어요 for intention or guessing.' },
  { t: 'Negation', tag: '안', sub: '안 vs 지 않다',
    body: 'Put 안 before the verb for short negation: 안 가요 (I am not going). The longer form attaches 지 않다 to the stem: 가지 않아요, which sounds softer and more formal. For nouns, use 이/가 아니에요.' },
  { t: 'Counters', tag: '개', sub: 'Counting things',
    body: 'Numbers need a counter after them. 개 for things, 명 for people, 마리 for animals, 잔 for cups, 번 for times. Native Korean numbers go with most counters: 한 개, 두 명, 세 마리. Above 100, Sino-Korean numbers take over.' },
  { t: 'Connecting clauses', tag: '고', sub: '고, 서, 면',
    body: '고 links two actions: "먹고 자요" means I eat and sleep. 서 shows sequence or cause: "비가 와서 안 갔어요" means I did not go because it rained. 면 is if: "가면 알 거예요" means if you go, you will know.' },
  { t: 'Honorifics', tag: '시', sub: '시 and 드리다',
    body: 'When the subject deserves respect, add 시 to the verb stem: 가시다, 하시다. Some verbs have their own honorific form: 먹다 becomes 드시다, 있다 becomes 계시다. When you give something to a senior, use 드리다 instead of 주다.' },
];

route('learn', {
  cls: 'with-tabs',
  html() {
    const seen = S.letters.length;
    const read = S.grammarRead || [];
    return `
      <h1 class="large-title" style="margin-bottom:16px">Learn</h1>
      <div class="card" data-hangul style="cursor:pointer">
        <div style="display:flex;align-items:center;gap:14px">
          <span class="row-icon" style="width:44px;height:44px;font-family:var(--font-kr);font-size:22px;background:var(--accent-wash);color:var(--accent)">ㄱ</span>
          <div style="flex:1"><div class="headline">Hangul guide</div><div class="foot">Read, write and sound out the alphabet</div></div>
          <span class="chev">${I.chev}</span>
        </div>
        <div class="bar-track" style="margin-top:14px"><i style="width:${Math.round(seen / 40 * 100)}%"></i></div>
        <div class="foot" style="margin-top:8px">${lettersLearnedCount()} of ${LETTER_TOTAL} letters learned</div>
      </div>
      <div class="card" data-grammar style="cursor:pointer;margin-top:12px">
        <div style="display:flex;align-items:center;gap:14px">
          <span class="row-icon" style="width:44px;height:44px;font-size:18px">§</span>
          <div style="flex:1"><div class="headline">Grammar tips</div><div class="foot">Particles, politeness, word order</div></div>
          <span class="chev">${I.chev}</span>
        </div>
        <div class="bar-track" style="margin-top:14px"><i style="width:${Math.round(read.length / GRAMMAR.length * 100)}%"></i></div>
        <div class="foot" style="margin-top:8px">${read.length} of ${GRAMMAR.length} topics read</div>
      </div>
      <div class="section-label"><span class="caption">Read next</span></div>
      <div class="list">
        ${GRAMMAR.slice(0, 3).map((g, i) => `<div class="grammar-item" data-g="${i}">
            <span class="g-tag">${esc(g.tag)}</span>
            <div style="flex:1"><div class="row-title">${esc(g.t)}</div><div class="row-sub">${esc(g.sub)}</div></div>
            <span class="chev">${I.chev}</span>
          </div>`).join('')}
      </div>
      ${tabbar('learn')}`;
  },
  mount(root) {
    $('[data-hangul]', root).addEventListener('click', () => go('hangul'));
    $('[data-grammar]', root).addEventListener('click', () => go('grammar'));
    $$('[data-g]', root).forEach(el => el.addEventListener('click', () => go('grammarDetail', { i: +el.dataset.g })));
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
        <span class="hangul" style="font-size:88px">${esc(it.l)}</span>
        <span class="rom">${esc(it.r)}</span>
        <button class="say accent" style="margin-top:12px" data-say="${esc(it.l)}" aria-label="Play letter">${I.speaker}</button>
        ${it.n ? `<span class="foot">${esc(it.n)} · ${it.kind}</span>` : `<span class="foot">${it.kind}</span>`}
      </div>
      <div class="trace-wrap" style="margin-top:8px">
        <div class="trace-bg">${esc(it.l)}</div>
        <canvas id="cv"></canvas>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn" data-clear>Clear</button>
        <button class="btn ${isLetterLearned(it.l) ? '' : 'primary'}" data-done>${isLetterLearned(it.l) ? 'Learned · tap to unmark' : 'Mark learned'}</button>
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
    /* CONSONANTS is in dictionary order, but a Hangul syllable block is composed
       with the Unicode initial index, which puts the doubled letters right after
       their base letter. Without this map every initial from ㅅ onward composed
       the wrong block. */
    const INIT_INDEX = { 'ㄱ':0,'ㄲ':1,'ㄴ':2,'ㄷ':3,'ㄸ':4,'ㄹ':5,'ㅁ':6,'ㅂ':7,'ㅃ':8,'ㅅ':9,'ㅆ':10,'ㅇ':11,'ㅈ':12,'ㅉ':13,'ㅊ':14,'ㅋ':15,'ㅌ':16,'ㅍ':17,'ㅎ':18 };
    const INIT_ROM = { 'ㄱ':'g','ㄲ':'kk','ㄴ':'n','ㄷ':'d','ㄸ':'tt','ㄹ':'r','ㅁ':'m','ㅂ':'b','ㅃ':'pp','ㅅ':'s','ㅆ':'ss','ㅇ':'','ㅈ':'j','ㅉ':'jj','ㅊ':'ch','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'h' };
    const FIN_ROM = { '':'','ㄱ':'k','ㄲ':'k','ㄴ':'n','ㄷ':'t','ㄹ':'l','ㅁ':'m','ㅂ':'p','ㅅ':'t','ㅆ':'t','ㅇ':'ng','ㅈ':'t','ㅊ':'t','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'t' };
    const draw = () => {
      const initGlyph = CONSONANTS[state.init][0];
      const finGlyph = state.fin ? FINALS[state.fin] : '';
      const code = 0xAC00 + INIT_INDEX[initGlyph] * 21 * 28 + state.med * 28 + state.fin;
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

route('grammar', {
  html: () => `${navBar({ backTo: true })}
    <h1 class="large-title" style="font-size:28px;line-height:34px;margin-bottom:4px">Grammar</h1>
    <p class="sub" style="margin-bottom:16px">Ten things that explain most of what you will hear.</p>
    <div class="list">
      ${GRAMMAR.map((g, i) => `<div class="grammar-item" data-g="${i}">
        <span class="g-tag">${esc(g.tag)}</span>
        <div style="flex:1"><div class="row-title">${esc(g.t)}</div><div class="row-sub">${esc(g.sub)}</div></div>
        <span class="chev">${I.chev}</span>
      </div>`).join('')}
    </div>`,
  mount(root) { $$('[data-g]', root).forEach(el => el.addEventListener('click', () => go('grammarDetail', { i: +el.dataset.g }))); },
});

route('grammarDetail', {
  html({ i }) {
    const g = GRAMMAR[i | 0] || GRAMMAR[0];
    return `${navBar({ backTo: true })}
      <div class="caption">${esc(g.sub)}</div>
      <h1 class="large-title" style="font-size:30px;line-height:36px;margin:6px 0 14px">${esc(g.t)}</h1>
      <div class="card" style="background:var(--accent-wash);text-align:center;padding:26px">
        <span style="font-family:var(--font-kr);font-size:40px;font-weight:650;color:var(--accent)">${esc(g.tag)}</span>
      </div>
      <p class="body" style="margin-top:18px;color:var(--text-2)">${esc(g.body)}</p>
      <div style="height:20px"></div>
      <button class="btn" data-practise>Practise this pattern</button>
      <div style="height:16px"></div>`;
  },
  mount(root, { i }) {
    if (!S.grammarRead) S.grammarRead = [];
    if (!S.grammarRead.includes(i)) { S.grammarRead.push(i); save(); }
    $('[data-practise]', root).addEventListener('click', () => go('session', { mode: 'daily' }));
  },
});
