#!/usr/bin/env node
// Regenerates js/data.js from data/words.json. Run after any word edit.
import { readFileSync, writeFileSync } from 'node:fs';
const src = JSON.parse(readFileSync(new URL('../data/words.json', import.meta.url)));
const words = Array.isArray(src) ? src : src.words;
const body = '/* GENERATED FILE - edit data/words.json, then run: node scripts/build-data.mjs */\n'
  + 'window.KFLASH_WORDS = ' + JSON.stringify(words) + ';\n';
writeFileSync(new URL('../js/data.js', import.meta.url), body);
console.log(`js/data.js written from data/words.json (${words.length} words)`);
