/* Kflash - model: dataset shape, pure helpers, state and spaced repetition.
   No DOM here: this file is the source of truth for a SwiftUI port. */

const W = window.KFLASH_WORDS;
const BY_ID = new Map(W.map(w => [w.i, w]));
/* entries flagged as duplicates or variants keep their detail page and stay
   searchable, but they are never dealt as new cards and do not count in a topic */
/* playable: the one gate every view uses. A flagged entry keeps its id, rank and
   gloss so nothing renumbers, but it is never dealt, listed, counted or searched. */
const playable = w => !!(w && !w.dup && !w.var && !w.hide);
const isDealable = playable;   /* legacy alias used by the session queue */
const isGrammarWord = w => w.c === 'Grammar & Particles';
/* The particles are the most useful thing in the language, so they are dealt
   through the first few hundred cards instead of trailing the whole deck. */
const GRAMMAR_SLOTS = new Map(
  W.filter(w => playable(w) && isGrammarWord(w))
    .sort((a, b) => a.i - b.i)
    .map((w, k) => [w.i, 40 + k * 10])
);
const dealRank = w => (GRAMMAR_SLOTS.has(w.i) ? GRAMMAR_SLOTS.get(w.i) : w.i);
const DEAL = W.filter(playable).slice().sort((a, b) => dealRank(a) - dealRank(b));
/* the browsable deck is strictly rank order, rank 1 to the last word, no gaps.
   DEAL is the teaching order (grammar pulled forward) and only the session uses it.
   The particles and endings are not vocabulary: they are taught in Learn -> Grammar
   and the session never deals them, so they are out of the deck and out of the
   numbering. Word 1 is the first card a reader can actually be dealt. */
const DECK = W.filter(playable).filter(w => !isGrammarWord(w)).slice().sort((a, b) => a.i - b.i);
/* rank is the card's place in the deck, 1..WORD_TOTAL: the only number the app
   ever shows a reader. w.i is an internal id and must never be printed as one. */
const RANK_OF = new Map(DECK.map((w, k) => [w.i, k + 1]));
const rankOf = w => RANK_OF.get(w && w.i != null ? w.i : w) || 0;
/* the one number every screen counts: the cards in the deck, so the last rank,
   the ladder, the bands and every printed total agree with the list */
const WORD_TOTAL = DECK.length;

const CATS = (() => {
  const m = new Map();
  W.forEach(w => { if (playable(w) && !isGrammarWord(w)) m.set(w.c, (m.get(w.c) || 0) + 1); });
  return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
})();

/* ---------- pure helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const lerp = (a, b, t) => a + (b - a) * t;

function haptic(ms = 8) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } }

/* ---------- state ---------- */
const DEFAULT_STATE = {
  version: 1,
  onboarded: false,
  onbVersion: 0,
  level: 'beginner',
  goal: 10,
  notif: false,
  remindAt: '20:00',
  account: null,
  theme: 'dark',
  hintSeen: false,
  textScale: 1,
  plan: 'none',
  progress: {},          // id -> {box, due, seen, learned}
  fav: [],               // ids
  streak: { count: 0, last: null },
  days: {},              // dateKey -> cards graded
  letters: [],           // letters opened at least once
  letterLearned: {},     // letter -> true once the learner marks it learned
  created: todayKey(),
};

const ONB_VERSION = 2;

let S = load();
const LETTER_TOTAL = 40;
function lettersLearnedCount() { return Object.keys(S.letterLearned || {}).length; }
function isLetterLearned(l) { return !!(S.letterLearned && S.letterLearned[l]); }
function toggleLetter(l) {
  S.letterLearned = S.letterLearned || {};
  if (S.letterLearned[l]) delete S.letterLearned[l]; else S.letterLearned[l] = true;
  save();
  return !!S.letterLearned[l];
}

function load() {
  try {
    const raw = localStorage.getItem('kflash.v1');
    if (!raw) return structuredClone(DEFAULT_STATE);
    return Object.assign(structuredClone(DEFAULT_STATE), JSON.parse(raw));
  } catch (e) { return structuredClone(DEFAULT_STATE); }
}

/* Demo history so a fresh install shows a lived-in app (streak, heatmap, review queue).
   Deterministic, local only, wiped by Reset progress. */
function seedDemo(st) {
  const DAY = 864e5, now = Date.now();
  let seed = 20260425;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  st.onboarded = true; st.level = 'beginner'; st.goal = 10; st.notif = true;
  const learnedN = 214;
  for (let i = 0; i < learnedN; i++) {
    const w = W[i * 2 % 600];
    if (!w || st.progress[w.i]) { continue; }
    const box = 1 + Math.floor(rnd() * 4);
    st.progress[w.i] = { box, due: now + (2 + Math.floor(rnd() * 9)) * DAY, seen: 3 + Math.floor(rnd() * 9), learned: true };
  }
  for (let i = 0; i < 34; i++) {                       // review queue: seen, not yet learned
    const w = W[(i * 7 + 13) % 400];
    if (!w || st.progress[w.i]) continue;
    st.progress[w.i] = { box: 1, due: now - Math.floor(rnd() * 3) * 36e5, seen: 1 + Math.floor(rnd() * 2), learned: false };
  }
  for (let i = 0; i < 6; i++) {                        // a few new cards left for today
    const w = W[600 + i * 3];
    if (!w) continue;
    st.progress[w.i] = { box: 0, due: 0, seen: 0, learned: false };
  }
  st.days = {};
  for (let i = 45; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const n = i < 12 ? 11 + Math.floor(rnd() * 8) : (rnd() < .28 ? 0 : 4 + Math.floor(rnd() * 13));
    if (n) st.days[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`] = n;
  }
  st.days[todayKey()] = 6;
  st.streak = { count: 12, last: todayKey() };
  st.letters = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅏ', 'ㅓ', 'ㅗ'];
  st.letterLearned = {};
  ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ'].forEach(l => { st.letterLearned[l] = true; });
  st.fav = W.slice(0, 6).map(w => w.i);
  st.demo = true;
  return st;
}
function applyTypeScale() {
  const sc = S.textScale || 1;
  document.documentElement.style.setProperty('--dt', String(sc));
  /* the largest steps get their own layout rules: rows reflow, nothing clips */
  document.documentElement.dataset.ts = sc >= 2 ? 'largest' : sc >= 1.3 ? 'larger' : '';
}
function save() { try { localStorage.setItem('kflash.v1', JSON.stringify(S)); } catch (e) { } }
function resetProgress() {
  const keep = { onboarded: S.onboarded, level: S.level, goal: S.goal, account: S.account, theme: S.theme, plan: S.plan, notif: S.notif, remindAt: S.remindAt, textScale: S.textScale };
  S = Object.assign(structuredClone(DEFAULT_STATE), keep);
  save();
}

function wordState(id) {
  return S.progress[id] || (S.progress[id] = { box: 0, due: 0, seen: 0, learned: false });
}
/* reminder time, stored as 24h "HH:MM" and shown the way iOS shows it */
function fmtTime(hhmm) {
  const [h, m] = String(hhmm || '20:00').split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m || 0).padStart(2, '0')} ${ap}`;
}

function learnedCount() { return Object.values(S.progress).filter(p => p.learned).length; }
function seenCount() { return Object.keys(S.progress).length; }
/* ---------- spaced repetition ----------
   Three grades, eight boxes. The ladder is in days and grows every step.
   learned: box + 2, due after ladder[box]  (3d, 7d, 16d, 35d, 75d, 150d, 300d)
   review:  box - 1, due tomorrow          (correct but shaky: comes back soon)
   repeat:  box 0,   due now               (goes back into the same session)  */
const SRS_LADDER = [1, 3, 7, 16, 35, 75, 150, 300];
const DAY_MS = 864e5;
const srsInterval = box => SRS_LADDER[clamp(box, 1, 8) - 1] * DAY_MS;
/* every card whose interval has come round, oldest first, graduated cards included */
function dueIds() {
  const now = Date.now();
  return Object.entries(S.progress)
    .filter(([i, p]) => p.seen > 0 && p.due <= now && playable(BY_ID.get(+i)))
    .sort((a, b) => a[1].due - b[1].due)
    .map(([i]) => +i);
}
/* One definition of "due today" for the whole app: every card whose interval
   comes round before midnight, whether or not it is due this minute. Today's
   hero, Progress and the session queue all count the same set. */
function dueToday() {
  const end = new Date(); end.setHours(23, 59, 59, 999);
  return Object.entries(S.progress)
    .filter(([i, p]) => p.seen > 0 && p.due <= end.getTime() && playable(BY_ID.get(+i)))
    .sort((a, b) => a[1].due - b[1].due)
    .map(([i]) => +i);
}
function dueTodayCount() { return dueToday().length; }
function dueCount() { return dueTodayCount(); }
function applyGrade(id, kind) {
  const st = wordState(id);
  st.seen = (st.seen || 0) + 1;
  if (kind === 'learned') { st.box = Math.min(8, (st.box || 0) + 2); st.due = Date.now() + srsInterval(st.box); }
  else if (kind === 'review') { st.box = Math.max(0, (st.box || 0) - 1); st.due = Date.now() + DAY_MS; }
  else { st.box = 0; st.due = Date.now(); }
  st.learned = st.box >= 2;
  st.last = kind;
  return st;
}
function todayDone() { return S.days[todayKey()] || 0; }
/* the streak a reader actually has today: a missed day ends it now, not when
   the next card is graded */
function currentStreak() {
  const s = S.streak || {};
  if (!s.last) return 0;
  const y = new Date(); y.setDate(y.getDate() - 1);
  return s.last === todayKey() || s.last === todayKey(y) ? (s.count || 0) : 0;
}
function bumpStreak() {
  const k = todayKey();
  if (S.streak.last === k) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  S.streak.count = S.streak.last === todayKey(y) ? S.streak.count + 1 : 1;
  S.streak.last = k;
}
function catProgress(name) {
  const words = W.filter(w => w.c === name && playable(w));
  const done = words.filter(w => (S.progress[w.i] || {}).learned).length;
  return { done, total: words.length, pct: words.length ? done / words.length : 0 };
}

