/* Kflash - UI kit: icons, router, shared components. Mirrors the SwiftUI view layer. */
/* ---------- icons ---------- */
const I = {
  today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2a8.8 8.8 0 100 17.6 8.8 8.8 0 000-17.6z"/><path d="M12 8.1a3.9 3.9 0 100 7.8 3.9 3.9 0 000-7.8z" opacity=".45"/></svg>',
  deck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6.5" width="13" height="14" rx="3.4"/><path d="M7.5 4.2h9A4.5 4.5 0 0121 8.7v8.6" opacity=".5"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5V13"/><path d="M10 19.5V6.5"/><path d="M16 19.5v-9"/><path d="M20.5 19.5h-17"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.4A2.4 2.4 0 016.4 3H19v15.6H6.4A2.4 2.4 0 004 21V5.4z"/><path d="M8 7.4h7" opacity=".5"/></svg>',
  person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20.2a7.6 7.6 0 0114.4 0"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.4"/><path d="M16 16l4 4"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
  chev: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5.5l6.5 6.5L9 18.5"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 9.2h3.2L12.6 5v14L7.7 14.8H4.5z"/><path d="M16 8.6a5 5 0 010 6.8"/><path d="M18.6 6a8.4 8.4 0 010 12" opacity=".5"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.6-4.6-7.6-9.6A4.4 4.4 0 0112 8.4a4.4 4.4 0 017.6 2c0 5-7.6 9.6-7.6 9.6z"/></svg>',
  heartFill: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.4s-8-4.8-8-10.1A4.8 4.8 0 0112 7.6a4.8 4.8 0 018 2.7c0 5.3-8 10.1-8 10.1z"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.4c3.2 3.1 5.6 5.6 5.6 9.2a5.6 5.6 0 11-11.2 0c0-1.7.8-3.1 2-4.6.6 1.4 1.4 2.2 2.4 2.6-.3-2.6.2-4.9 1.2-7.2z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.8l4.4 4.4L19 7.6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5.5v13M5.5 12h13"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M12 2.8v2.4M12 18.8v2.4M4.5 12H2.1M21.9 12h-2.4M6.7 6.7L5 5M19 19l-1.7-1.7M17.3 6.7L19 5M5 19l1.7-1.7"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.4A8.4 8.4 0 019.6 4a8.6 8.6 0 1010.4 10.4z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.1"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13.2 2.6L5.4 13.4h5l-.6 8 7.8-10.8h-5z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12h14M13 6.5l5.5 5.5L13 17.5"/></svg>',
  apple: '<svg viewBox="0 0 384 512" fill="currentColor" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.9"/></svg>',
};

/* ---------- UI helpers ---------- */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 1900);
}

/* Emoji render as native glyphs. The device's own emoji font draws them, so the
   card, the screenshot and the phone agree and no word can come up blank. */
function emojiGlyph(w) {
  const isObj = w && typeof w === 'object';
  const str = String((isObj ? (w.e || '') : (w || '')) || '').trim();
  if (!str) return '';
  /* one emoji per word: take the first grapheme cluster */
  const first = (typeof Intl !== 'undefined' && Intl.Segmenter)
    ? ([...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(str)][0]?.segment || str)
    : str;
  if (![...first].some(c => c.codePointAt(0) > 0x2000)) return '';   /* plain text, not an emoji */
  return first;
}
/* the brand: the ㅋ speech bubble and the wordmark are one lockup, everywhere */
function brandLockup(size) {
  const px = size || 30;
  return `<span class="lockup"><img class="lockup-mark" src="assets/icon.svg" alt="" style="width:${px}px;height:${px}px"><span class="lockup-word wm">k-flash</span></span>`;
}

/* the only way an emoji reaches a screen: one component, five sizes */
const EMOJI_SIZES = [64, 56, 24, 20, 16];
/* ---------- deck row icons: one monochrome glyph per part of speech ----------
   Drawn at the UI's own stroke weight, so a row reads as one system. */
const POS_GROUP = w => {
  const p = String((w && w.p) || '');
  if (p === 'v.' || p === 'aux.') return 'verb';
  if (p === 'a.') return 'adjective';
  if (p === 'adv.') return 'adverb';
  if (p === 'n.' || p === 'n.b.') return 'noun';
  if (p === 'pron.') return 'pronoun';
  if (p.indexOf('p.') === 0) return 'particle';
  if (p.indexOf('e.') === 0 || p === 's.') return 'ending';
  if (p === 'c.') return 'copula';
  if (p === 'adn.') return 'determiner';
  if (p === 'exc.') return 'exclamation';
  if (p === 'conj.') return 'conjunction';
  return 'other';
};
const POS_SHAPE = {
  /* one shape per part of speech, built to be told apart at a glance: solid
     silhouettes against line shapes, never two near-identical outlines */
  noun:       '<circle cx="12" cy="12" r="6.2" fill="currentColor" stroke="none"/>',
  verb:       '<path d="M6.5 5.5l12 6.5-12 6.5z" fill="currentColor" stroke="none"/>',
  adjective:  '<path d="M12 4.6l7.4 7.4-7.4 7.4-7.4-7.4z" fill="currentColor" stroke="none"/>',
  adverb:     '<path d="M5 7.5h14M5 12h14M5 16.5h9" stroke-width="2.6"/>',
  pronoun:    '<circle cx="12" cy="8.6" r="3.4" fill="currentColor" stroke="none"/><path d="M5.6 19.2a6.4 6.4 0 0112.8 0z" fill="currentColor" stroke="none"/>',
  particle:   '<circle cx="8" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="16" cy="12" r="2.6" fill="currentColor" stroke="none"/>',
  ending:     '<rect x="6.2" y="6.2" width="11.6" height="11.6" rx="2" fill="currentColor" stroke="none"/>',
  copula:     '<path d="M12 5.6v12.8M5.6 12h12.8" stroke-width="2.8"/>',
  determiner: '<rect x="5.8" y="5.8" width="12.4" height="12.4" rx="2.4" stroke-width="2.4"/>',
  exclamation:'<path d="M12 5.4v9.4" stroke-width="3"/><circle cx="12" cy="18.4" r="1.7" fill="currentColor" stroke="none"/>',
  conjunction:'<path d="M5.6 8.4L12 15.6l6.4-7.2" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  other:      '<circle cx="12" cy="12" r="5.6" stroke-width="2.4"/>',
};
function posGlyph(w) {
  const g = POS_GROUP(w);
  return `<svg class="pos-glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${POS_SHAPE[g]}</svg>`;
}

function emojiHTML(w, size) {
  const glyph = emojiGlyph(w);
  if (!glyph) return '';                   /* no emoji: no space reserved */
  if (!EMOJI_SIZES.includes(size)) console.warn('emoji size not on the scale:', size);
  return `<span class="emoji emoji-${size}" aria-hidden="true">${glyph}</span>`;
}

/* ---------- Korean audio ----------
   On device only. iOS build: AVSpeechSynthesizer with a ko-KR voice; web build:
   speechSynthesis over the same ko-KR set. No network, no key, no cost.
   Chain: chosen voice > a male ko-KR voice > any ko-KR voice > install prompt. */
let koVoices = [], koVoice = null, koMale = null;
const KO_MALE = /siri[_ ]?male|male[_ ]?ko|(^|[\s_.-])(injoon|jihoon|junho|minho|seojun|hyunwoo|gunwoo)([\s_.-]|$)/i;
function loadVoices() {
  const list = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  koVoices = list.filter(v => /^ko/i.test(v.lang || ''));
  const wanted = (typeof S !== 'undefined' && S && S.voiceName) || null;
  koMale = koVoices.find(v => KO_MALE.test(v.name + ' ' + (v.voiceURI || ''))) || null;
  /* the user's pick > a male ko-KR voice > whatever exists. The fallback keeps
     audio alive but is never presented as the chosen voice. */
  koVoice = (wanted && koVoices.find(v => v.name === wanted)) || koMale || koVoices[0] || null;
  return koVoices;
}
if (window.speechSynthesis) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
  if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', loadVoices);
  /* iOS reports no voices at all until the engine has been used once. Wake it on
     the first touch so the first speaker tap already has a Korean voice. */
  document.addEventListener('pointerdown', () => loadVoices(), { once: true, passive: true });
}
function voiceLabel() {
  if (!window.speechSynthesis) return 'Not available';
  if (!koVoices.length) loadVoices();
  if (!koVoices.length) return 'Not installed';
  if (koMale) return koMale.name;
  return 'Install voice';
}
function setVoice(name) {
  if (typeof S !== 'undefined' && S) { S.voiceName = name; save(); }
  loadVoices();
}
function speak(text, rate = 0.95) {
  if (!text) return;
  const syn = window.speechSynthesis;
  if (!syn) { toast('This browser cannot play audio'); return; }
  /* Safari needs this call inside the tap, so nothing here is deferred to a
     promise or a timeout before speaking. */
  if (!koVoices.length) loadVoices();
  const v = koVoice || koMale || koVoices[0] || null;
  const u = new SpeechSynthesisUtterance(String(text));
  u.lang = (v && v.lang) || 'ko-KR';
  u.rate = rate; u.pitch = 1;
  if (v) u.voice = v;
  try {
    /* cancel() straight before speak() makes iOS drop the utterance, so only
       interrupt when something is actually still playing */
    if (syn.speaking || syn.pending) syn.cancel();
    if (!v) {
      /* no voice visible yet: wake the engine in this same gesture. Safari fills
         getVoices() only after a speak() has happened. */
      const warm = new SpeechSynthesisUtterance(' ');
      warm.lang = 'ko-KR'; warm.volume = 0; warm.rate = 1;
      syn.speak(warm);
    }
    syn.speak(u);
    haptic(6);
    if (!v) {
      /* only complain when the device really has no Korean voice, not when the
         list was merely slow to load */
      setTimeout(() => {
        loadVoices();
        if (!koVoices.length) voiceSheet();
      }, 900);
    }
  } catch (e) { toast('Audio unavailable'); }
}
function voiceSheet() {
  if (!window.speechSynthesis) { toast('This browser cannot play audio'); return; }
  if (!koVoices.length) loadVoices();
  if (!koVoices.length) {
    sheet(`<h2 class="title2">No Korean voice yet</h2>
      <p class="sub" style="margin:8px 0 16px">k-flash speaks with the voice built into your device, so audio is free and works offline. This device has no Korean voice installed.</p>
      <div class="list">
        <div class="row"><div class="grow"><div class="row-title">On iPhone or iPad</div><div class="row-sub wrap">Settings → Accessibility → Spoken Content → Voices → Korean → download a voice</div></div></div>
        <div class="row"><div class="grow"><div class="row-title">On a Mac</div><div class="row-sub wrap">System Settings → Accessibility → Spoken Content → System Voice → Manage Voices → Korean → download a voice</div></div></div>
      </div>
      <p class="foot" style="margin-top:14px">Download one, come back, and tap the speaker again. Every word and example stays readable without it.</p>`);
    return;
  }
  sheet(`<h2 class="title2">Korean voice</h2>
    <p class="sub" style="margin:6px 0 14px">Your device voice. Free, offline, nothing leaves the phone.</p>
    <div class="list">${koVoices.map(v => `<div class="row" data-v="${esc(v.name)}"><div class="grow"><div class="row-title">${esc(v.name)}</div><div class="row-sub">${esc(v.lang)}</div></div>${koVoice && v.name === koVoice.name ? `<span class="accent">${I.check}</span>` : ''}</div>`).join('')}</div>
    <p class="foot" style="margin-top:14px">${koMale ? (koVoices.length === 1 ? 'Only one Korean voice is installed on this device.' : 'Tap a voice to use it.') : 'No male Korean voice is installed yet. On iPhone: Settings, Accessibility, Spoken Content, Voices, Korean, then download a male voice. Siri Voice 2 in Korean is male. Until then the cards use the voice that is installed.'}</p>`, {
    onMount(el) {
      el.querySelectorAll('[data-v]').forEach(r => r.addEventListener('click', () => {
        setVoice(r.dataset.v); speak('안녕하세요'); closeSheet(); haptic(8);
        setTimeout(() => go('you', {}, { push: false }), 240);
      }));
    },
  });
}
/* one deck pile, used by onboarding, the session card and anywhere a deck shows */
const PILE_LAYERS = [
  { y: 8, s: .962, r: -.35, o: .85 },
  { y: 15, s: .925, r: .3, o: .7 },
  { y: 23, s: .888, r: -.2, o: .55 },
];
function deckPile(inner, opts) {
  const id = opts && opts.id ? ` id="${opts.id}"` : '';
  const cls = (opts && opts.cls) || '';
  const layers = PILE_LAYERS.map((l, i) =>
    `<div class="pile-layer" style="--y:${l.y}px;--s:${l.s};--r:${l.r}deg;--o:${l.o};z-index:${9 - i}"></div>`).join('');
  return `<div class="deckpile ${cls}"${id}>${layers}<div class="pile-top" style="z-index:20">${inner}</div></div>`;
}

/* shared number formatting: one definition, visible to every screen file */
function fmt(n) { return Number(n || 0).toLocaleString('en-US'); }

/* ---------- the rank ladder: one component, Today and the summary both use it ---------- */
const RANKS = [100, 500, 1000, 2000, WORD_TOTAL];
function rankStats(n) {
  /* by rank, not by id: the last rung has to hold every card in the deck */
  const rows = DECK.slice(0, Math.min(n, WORD_TOTAL));
  const done = rows.filter(w => S.progress[w.i] && S.progress[w.i].learned).length;
  return { total: rows.length, done };
}
function ladderHTML(opts) {
  const small = !!(opts && opts.small);
  const preview = opts && typeof opts.preview === 'number' ? opts.preview : null;
  const rows = opts && opts.n ? RANKS.slice(0, opts.n) : RANKS;
  return `<div class="ladder${small ? ' small' : ''}">${rows.map((n, i) => {
    const st = rankStats(n);
    let pct = st.total ? st.done / st.total : 0;
    if (preview !== null) pct = i === 0 ? preview : Math.max(0, preview - i * 0.18);
    const complete = st.total > 0 && st.done >= st.total;
    const now = !complete && RANKS.slice(0, i).every(m => { const r = rankStats(m); return r.done >= r.total; });
    const tag = preview !== null ? 'div' : 'button type="button"';
    return `<${tag} class="rung ${complete ? 'done' : ''} ${now ? 'now' : ''}" data-rank="${n}">
      <span class="rung-node"></span>
      <span class="rung-top">
        <span class="rung-label">Top ${fmt(n)}${n >= W.length ? ' words' : ''}</span>
        <span class="rung-count">${fmt(st.done)}<i> / ${fmt(st.total)}</i></span>
      </span>
      <span class="rung-bar"><i style="width:${Math.round(pct * 100)}%"></i></span>
    </${preview !== null ? 'div' : 'button'}>`;
  }).join('')}</div>`;
}

/* the rung you tap opens the deck on that band, not on the top of the deck:
   Top 500 lands on ranks 101-500, the last rung on the tail */
const BAND_STARTS = [0].concat(RANKS.slice(0, -1));
function bandStartOf(n) { const i = RANKS.indexOf(n); return i <= 0 ? 0 : RANKS[i - 1]; }
function bandEndOf(start) {
  const i = BAND_STARTS.indexOf(start);
  return i < 0 || i === BAND_STARTS.length - 1 ? RANKS[RANKS.length - 1] : BAND_STARTS[i + 1];
}
function bandLabel(start) { return `Ranks ${fmt(start + 1)}-${fmt(bandEndOf(start))}`; }
/* the band the reader is actually working in: the first rung they have not finished */
function nowBandStart() {
  for (const n of RANKS) { const r = rankStats(n); if (!(r.total > 0 && r.done >= r.total)) return bandStartOf(n); }
  return 0;
}
function bindLadder(root) {
  $$('[data-rank]', root).forEach(el => el.addEventListener('click', () => {
    haptic(6);
    go('deck', { from: bandStartOf(+el.dataset.rank) });
  }));
}

/* ---------- bundled word audio ----------
   One neural-voice file per word id under assets/audio/{id}.mp3. Created on the
   first tap, cached after that, never preloaded. Device speechSynthesis is the
   fallback for ids we have no file for, so a partial batch still works. */
const audioCache = new Map();
const audioMissing = new Set();
let currentAudio = null;

function audioEl(id) {
  const key = String(id);
  if (audioMissing.has(key)) return null;
  let a = audioCache.get(key);
  if (!a) {
    a = new Audio('assets/audio/' + key + '.mp3');
    a.preload = 'auto';
    a.addEventListener('error', () => { audioMissing.add(key); audioCache.delete(key); });
    audioCache.set(key, a);
  }
  return a;
}

/* play a word: bundled recording first, device voice only when we have none */
/* the play control's state, in one place: the glyph is always visible, the
   pulse is quiet, and the class comes off on 'playing', on the end of the clip,
   on a pause, on an error, and on a timeout, so it can never sit spinning */
function playState(btn, a) {
  if (!btn) return { start() {}, stop() {} };
  let timer = 0;
  const onPlaying = () => { btn.classList.remove('loading'); btn.classList.add('playing'); };
  const stop = () => {
    clearTimeout(timer);
    btn.classList.remove('loading', 'playing');
    a.removeEventListener('playing', onPlaying);
    a.removeEventListener('pause', stop);
  };
  return {
    start() {
      btn.classList.add('loading');
      a.addEventListener('playing', onPlaying, { once: true });
      a.addEventListener('pause', stop);
      const secs = isFinite(a.duration) && a.duration > 0 ? a.duration : 10;
      timer = setTimeout(stop, Math.min(20000, Math.round(secs * 1000) + 2000));
    },
    stop,
  };
}
function playWord(w, btn) {
  const id = w && typeof w === 'object' ? w.i : null;
  const text = w && typeof w === 'object' ? w.h : w;
  if (!id) { speak(text); return; }
  const a = audioEl(id);
  if (!a) { speak(text); return; }
  const state = playState(btn, a);
  const done = () => { state.stop(); a.removeEventListener('error', fail); };
  /* no file for this id: the button goes away rather than inviting a second silent tap */
  /* a clip that will not load must not take the button with it: the control stays,
     and the device voice reads the sentence instead */
  const fail = () => { state.stop(); a.removeEventListener('ended', done); speak(text); };
  a.addEventListener('error', fail, { once: true });
  a.addEventListener('ended', done, { once: true });
  try {
    if (currentAudio && currentAudio !== a) { currentAudio.pause(); currentAudio.currentTime = 0; }
    currentAudio = a;
    a.currentTime = 0;
    const p = a.play();
    if (p && p.catch) p.catch(fail);
    state.start();
    haptic(6);
  } catch (err) { fail(); }
}

/* ---------- bundled sentence audio ----------
   One recording per example sentence under assets/audio/sentence/{id}.mp3, same
   voice and format as the word set. Ids with no file fall back to the device
   voice, so a gap never leaves a silent button. */
const sentenceCache = new Map();
const sentenceMissing = new Set();
function sentenceEl(id) {
  const key = String(id);
  if (sentenceMissing.has(key)) return null;
  let a = sentenceCache.get(key);
  if (!a) {
    a = new Audio('assets/audio/sentence/' + key + '.mp3');
    a.preload = 'auto';
    a.addEventListener('error', () => { sentenceMissing.add(key); sentenceCache.delete(key); });
    sentenceCache.set(key, a);
  }
  return a;
}
function playSentence(id, text, btn) {
  const a = id ? sentenceEl(id) : null;
  if (!a) { speak(text); return; }
  const state = playState(btn, a);
  const done = () => { state.stop(); a.removeEventListener('error', fail); };
  /* a clip that will not load must not take the button with it: the control stays,
     and the device voice reads the sentence instead */
  const fail = () => { state.stop(); a.removeEventListener('ended', done); speak(text); };
  a.addEventListener('error', fail, { once: true });
  a.addEventListener('ended', done, { once: true });
  try {
    if (currentAudio && currentAudio !== a) { currentAudio.pause(); currentAudio.currentTime = 0; }
    currentAudio = a;
    a.currentTime = 0;
    const p = a.play();
    if (p && p.catch) p.catch(fail);
    state.start();
    haptic(6);
  } catch (err) { fail(); }
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  /* nothing renders a play control for a row whose recording no longer matches
     its text (w.nosay), so this handler never sees one */
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  if (b.dataset.id) playWord({ i: +b.dataset.id, h: b.dataset.say }, b);
  else if (b.dataset.sentenceId) playSentence(+b.dataset.sentenceId, b.dataset.say, b);
  else speak(b.dataset.say);
});

/* ---------- router ---------- */
const ROUTES = {};
const route = (name, def) => { ROUTES[name] = def; };
const HISTORY = [];
let CURRENT = null;

/* Browser history belongs to the intro. Each onboarding step is its own entry,
   so the system back gesture and the hardware button step back through the intro
   instead of unloading the prototype. Nothing else pushes: session cards, sheets
   and the tab screens stay internal to the app's own stack. */
const ONB_STEPS = new Set(['welcome', 'level', 'goal', 'reminders', 'account']);
function stepHistory(name, opts) {
  const st = history.state;
  const inside = !!(st && st.kfStep);
  try {
    if (ONB_STEPS.has(name)) {
      if (inside && opts.dir !== 'back') history.pushState({ kfStep: name }, '', location.href);
      else history.replaceState({ kfStep: name }, '', location.href);
    } else if (inside) {
      /* the intro is behind us: leave no marker that would drag it back */
      history.replaceState(null, '', location.href);
    }
  } catch (err) {}
}

function go(name, params = {}, opts = {}) {
  const def = ROUTES[name];
  if (!def) { console.warn('no route', name); return; }
  const app = $('#app');
  const prev = CURRENT;
  CURRENT = name;
  app.querySelectorAll(':scope > .tabbar').forEach(el => el.remove());

  const STATIC = /static/.test(location.search);
  const screen = document.createElement('div');
  screen.className = 'screen' + (def.cls ? ' ' + def.cls : '') + (STATIC ? '' : opts.dir === 'back' ? ' enter-right' : ' enter');
  screen.dataset.screen = name;
  screen.innerHTML = def.html ? def.html(params) : '';
  app.appendChild(screen);
  if (prev) {
    const old = app.querySelector(`.screen[data-screen="${prev}"]`);
    if (old && old !== screen) setTimeout(() => old.remove(), 60);
  }
  /* the tab bar is its own layer: lift it out of the scrolling screen BEFORE
     mount runs, so a route that binds or measures against it sees the lifted
     node and never a copy that is about to be moved */
  const tb = screen.querySelector('.tabbar');
  if (tb) app.appendChild(tb);
  /* a fade behind the floating bar, so content never reads through the gutters
     beside the capsule on a narrow phone */
  let fade = app.querySelector(':scope > .tabbar-fade');
  if (tb && !fade) { fade = document.createElement('div'); fade.className = 'tabbar-fade'; app.appendChild(fade); }
  if (!tb && fade) fade.remove();
  if (def.mount) {
    try { def.mount(screen, params); }
    catch (err) { console.error('[kflash] mount failed on', name, err); }
  }
  /* status bar sits on its own blur layer, never on raw content */
  let sb = app.querySelector(':scope > .statusblur');
  if (!sb) { sb = document.createElement('div'); sb.className = 'statusblur'; app.appendChild(sb); }
  screen.querySelectorAll('.hangul,.word-h,.hg,.mini-card span,.wd-hero .hangul').forEach(el => el.setAttribute('lang', 'ko'));
  screen.scrollTop = 0;
  syncChipFades();
  /* failsafe: whatever the animation did, the screen is fully visible shortly after mount */
  setTimeout(() => {
    document.querySelectorAll('.screen').forEach(el => {
      el.style.opacity = '';
      if (getComputedStyle(el).opacity !== '1') el.style.opacity = '1';
      el.style.transform = '';
    });
  }, 500);
  if (opts.push !== false) HISTORY.push({ name, params });
  /* the intro entry is armed even when the route arrived without a push (a deep
     link, or splash handing over), so the first step is not a hole in the stack */
  if (opts.browser !== false) stepHistory(name, opts);
  syncChrome();
  return screen;
}

function back() {
  /* inside the intro the browser's own stack is the truth, so the chevron and the
     system gesture take the same step */
  const cur = HISTORY[HISTORY.length - 1];
  const before = HISTORY[HISTORY.length - 2];
  if (cur && before && ONB_STEPS.has(cur.name) && ONB_STEPS.has(before.name)
      && history.state && history.state.kfStep === cur.name) { history.back(); return; }
  HISTORY.pop();
  const prev = HISTORY[HISTORY.length - 1];
  /* never drop an unfinished intro on Today: with nothing behind this screen,
     the way back is the start of the intro */
  if (!prev) { go(S.onboarded ? 'today' : 'welcome', {}, { push: false }); return; }
  HISTORY.pop();
  go(prev.name, prev.params, { dir: 'back', push: true });
}

addEventListener('popstate', e => {
  const st = e.state;
  if (!st || !st.kfStep || !ONB_STEPS.has(st.kfStep) || !ROUTES[st.kfStep]) return;
  if (HISTORY.length > 1) HISTORY.pop();
  go(st.kfStep, {}, { dir: 'back', push: true, browser: false });
});

function syncChrome() {
  const q = new URLSearchParams(location.search).get('theme');   // ?theme=light for screenshots
  const theme = q || (S.theme === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : S.theme);
  document.body.dataset.theme = theme;
  document.querySelector('meta[name=theme-color]').setAttribute('content', theme === 'dark' ? '#000000' : '#F4F4F2');
}

/* ---------- shared UI ---------- */
function tabbar(active) {
  const items = [
    ['today', 'Today', I.today],
    ['deck', 'Deck', I.deck],
    ['progress', 'Progress', I.chart],
    ['learn', 'Learn', I.book],
    ['you', 'You', I.person],
  ];
  return `<nav class="tabbar">${items.map(([id, label, icon]) =>
    `<button class="tab ${active === id ? 'active' : ''}" data-tab="${id}">${icon}<span>${label}</span></button>`).join('')}</nav>`;
}

document.addEventListener('click', e => {
  const tab = e.target.closest('[data-tab]');
  if (tab) {
    const id = tab.dataset.tab;
    HISTORY.length = 0;
    go(id, {}, { push: true });
    haptic(6);
  }
});

function navBar({ title = '', backTo = null, right = '' } = {}) {
  return `<div class="nav">
    ${backTo !== null ? `<button class="icon-btn plain" data-back>${I.back}</button>` : ''}
    <span class="nav-title">${esc(title)}</span>
    <span class="spacer"></span>${right}
  </div>`;
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-back]')) back();
});

/* progress ring. The label (the number and its caption) is pinned in px, so it
   never changes with the reader's text-size setting: the graphic is a picture of
   the goal, and a caption that grows past the stroke stops being one. At default
   the caption is 15px clear of the stroke on both sides; pinned it stays there
   at every text size. */
function ring(pct, size = 132, stroke = 10, label = '', sub = '') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const off = c * (1 - clamp(pct, 0, 1));
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-3)" stroke-width="${stroke}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--accent)" stroke-width="${stroke}"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"
        style="transition:stroke-dashoffset .8s cubic-bezier(.32,.72,0,1)"/>
    </svg>
    <div class="ring-val"><span class="ring-num" style="font-size:${size > 100 ? 30 : 22}px">${label}</span>
      ${sub ? `<span class="ring-sub">${esc(sub)}</span>` : ''}</div>
  </div>`;
}

/* sheets */
function sheet(html, { onMount } = {}) {
  const layer = $('#sheet-layer');
  layer.innerHTML = `<div class="sheet-backdrop" data-sheet-close></div><div class="sheet">
    <button class="sheet-close" data-sheet-close aria-label="Close">✕</button>${html}</div>`;
  layer.classList.add('on');
  requestAnimationFrame(() => layer.classList.add('shown'));
  if (onMount) onMount(layer.querySelector('.sheet'));
}
function closeSheet() {
  const layer = $('#sheet-layer');
  layer.classList.remove('on');
  setTimeout(() => { if (!layer.classList.contains('on')) layer.innerHTML = ''; }, 380);
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-sheet-close]')) closeSheet();
});

/* search helper */
/* "eat" should find "to eat" before "to treat" */
const wordHit = (text, q) => new RegExp('(^|[^a-z])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)', 'i').test(text);

function searchWords(q, limit = 60) {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const out = [];
  for (const w of W) {
    if (!playable(w)) continue;
    const h = w.h.toLowerCase(), r = (w.r || '').toLowerCase(), en = w.en.toLowerCase();
    let score = 0;
    if (h === s || en === s) score = 4;
    else if (h.startsWith(s) || en.startsWith(s) || r.startsWith(s)) score = 3;
    else if (wordHit(en, s) || wordHit(h, s)) score = 2;
    else if (h.includes(s) || en.includes(s) || r.includes(s)) score = 1;
    if (score) out.push([score, w]);
  }
  /* best match first, then the order the deck deals them: rank, not alphabet */
  out.sort((a, b) => b[0] - a[0] || a[1].i - b[1].i);
  return out.slice(0, limit).map(x => x[1]);
}

/* the grabber drags the sheet, and letting go past 80pt dismisses it */
(function sheetDrag() {
  let sheetEl = null, startY = 0, dy = 0, active = false;
  document.addEventListener('pointerdown', e => {
    const g = e.target.closest('[data-grab]');
    if (!g) return;
    sheetEl = g.closest('.sheet');
    if (!sheetEl) return;
    active = true; startY = e.clientY; dy = 0;
    sheetEl.style.transition = 'none';
    try { g.setPointerCapture(e.pointerId); } catch (err) { }
  });
  document.addEventListener('pointermove', e => {
    if (!active || !sheetEl) return;
    dy = Math.max(0, e.clientY - startY);
    sheetEl.style.transform = `translateY(${dy}px)`;
  });
  const end = () => {
    if (!active || !sheetEl) return;
    active = false;
    sheetEl.style.transition = 'transform .28s cubic-bezier(.32,.72,0,1)';
    if (dy > 80) { closeSheet(); sheetEl = null; return; }
    sheetEl.style.transform = '';
    sheetEl = null;
  };
  document.addEventListener('pointerup', end);
  document.addEventListener('pointercancel', end);
})();

/* a chip row only carries the edge fade while it still has somewhere to scroll */
function syncChipFades() {
  document.querySelectorAll('.chips').forEach(el => {
    const more = el.scrollWidth - el.clientWidth - el.scrollLeft > 4;
    el.classList.toggle('more', more);
  });
}
document.addEventListener('scroll', syncChipFades, true);
window.addEventListener('resize', syncChipFades);
