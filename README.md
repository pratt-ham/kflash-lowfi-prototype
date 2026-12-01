# Kflash — low-fi iOS prototype (v2)

Clickable, grayscale, no branding. iOS 26 conventions (floating tab bar, large
titles, sheets, system alerts). Built as the handoff spec for the real app.

- **Prototype:** open `index.html` (GitHub Pages link in repo about section)
- **Flow map:** `flow.html` — 134 screens/states, every link verified
- **Screen spec:** `screen-spec.md` — purpose, components, data per screen
- **Learn content:** `learn-content.md` — full Hangul guide + 10 grammar topics
- **Data spec:** `data-schema.md` + `schema.json`
- **Design notes:** `design-notes.md` — stack motion, grading colors, tokens

## v2 changes (Dec 1)

1. **Tinder-style card stack** replaces flip cards. Cards are physical-feeling
   units in a fanned stack; graded cards stamp and fly off. (D section)
2. **Typed-input quiz**: emoji + Korean → type English, or emoji + English →
   type Korean (Hangul or romaja). Wrong → hint ladder; wrong twice → answer
   revealed, card auto-graded Repeat. Right → sentence + info reveal → grade.
3. **3-option grading, color-coded**: Learned (green) / Review (yellow) /
   Repeat (red). Buttons + swipe (right/up/left). Grayscale tones stand in here.
4. **No free tier**: pay to start; onboarding includes one free trial card
   (A13 series) so users feel the loop before the paywall. All free-plan
   screens/states removed or repurposed (expired-subscription states instead).
5. **Learn section (H)**: comprehensive Hangul guide (consonants, vowels,
   batchim, syllable builder, tracing placeholder) + 10 grammar topics.
   The Hangul guide becomes a "Write It! Korean"-style tracing UI in the app.
6. **Dataset v2** (not in this repo — delivered privately): every word
   categorized into 21 categories, 730 emojis corrected to word-emoji,
   IPA fully normalized, 17 exact duplicates removed → 4,983 words.
   The repo keeps a 94-row sample only.

Audience note: teen girls into kdramas. Design is the moat — keep it playful.

- BUILD-NOTES.md — per-screen build notes explained + the global incomplete-items checklist (start here before building)

## Dataset (full, 4,983 words)

The complete v2 dataset lives in `data/`:
- `data/Kflash Dataset v2.xlsx` — original Excel column format
- `data/kflash-words.json` — Orange-ready JSON: `{ meta, words[] }`, 4,983 word objects
- `data/kflash-words.csv` — same content as CSV

4,983 rows · 21 categories (zero Undefined) · word emojis corrected · IPA regenerated (broad Seoul).
The prototype UI runs on the 94-word public sample (`words.sample.js`) for speed; the demo deck (D0), deck counts and category stats mirror the full dataset's shape. Wire `data/kflash-words.json` as the app's deck source — field spec in `data-schema.md` and `schema.json`.
