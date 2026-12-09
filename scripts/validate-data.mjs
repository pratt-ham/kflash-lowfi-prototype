#!/usr/bin/env node
// Fails loudly if data/words.json would ship a broken deck.
import { readFileSync, readdirSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const src = JSON.parse(readFileSync(new URL('data/words.json', root)));
const words = Array.isArray(src) ? src : src.words;
const CATS = new Set(readFileSync(new URL('js/screens-main.js', root), 'utf8')
  .match(/const CATS = \[[^\]]*\]/s)?.[0].match(/'[^']+'/g)?.map(s => s.slice(1, -1)) || []);
const emojiDir = new URL('assets/emoji/', root);
const emojiFiles = new Set(readdirSync(emojiDir).map(f => f.replace(/\.png$/, '')));
const graphemes = e => [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(String(e || ''))].map(g => g.segment).filter(Boolean);
const code = e => [...(graphemes(e)[0] || '')].map(c => c.codePointAt(0).toString(16).padStart(4, '0')).join('-');

const errors = [], warn = [];
const ids = new Set(), hangul = new Map();
for (const w of words) {
  const at = `id ${w.i} (${w.h || '?'})`;
  if (w.i == null || ids.has(w.i)) errors.push(`${at}: missing or duplicate id`);
  ids.add(w.i);
  if (!w.h) errors.push(`${at}: missing Hangul`);
  else if (hangul.has(w.h)) warn.push(`${at}: duplicate Hangul, also id ${hangul.get(w.h)}`);
  else hangul.set(w.h, w.i);
  if (!w.en) errors.push(`${at}: missing gloss`);
  if (!w.c) errors.push(`${at}: missing category`);
  else if (CATS.size && !CATS.has(w.c)) errors.push(`${at}: unknown category "${w.c}"`);
  if (w.e && [...(graphemes(w.e)[0] || '')].some(c => c.codePointAt(0) > 0x2000)) {
    if (graphemes(w.e).length > 1) warn.push(`${at}: emoji field holds ${graphemes(w.e).length} emoji; the app renders the first`);
    const k = code(w.e);
    if (k && !emojiFiles.has(k) && !emojiFiles.has(k.replace(/-fe0f/g, ''))) {
      errors.push(`${at}: emoji key ${k} has no asset in assets/emoji/`);
    }
  }
  if (w.eko && !w.een) warn.push(`${at}: example sentence without an English gloss`);
}
console.log(`${words.length} words checked, ${ids.size} unique ids, ${CATS.size} categories, ${emojiFiles.size} emoji assets`);
if (warn.length) console.log(`\n${warn.length} warnings (not fatal):\n` + warn.slice(0, 10).join('\n'));
if (errors.length) {
  console.error(`\nFAILED - ${errors.length} errors:\n` + errors.slice(0, 25).join('\n'));
  process.exit(1);
}
console.log('\nOK - data/words.json is valid');
