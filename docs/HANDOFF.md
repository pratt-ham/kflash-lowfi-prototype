# Kflash - SwiftUI handoff

## What this is

A clickable high-fidelity prototype of Kflash, a Korean vocabulary app built on
a 4,983-word frequency-ordered dataset. It runs as a static web app and is
structured so the same shape ports to SwiftUI.

Everything about accounts and payments is **simulated**. No real charge, no
real account, no personal data collected. The paywall, trial, sign-in and
restore flows are there to be reviewed, not to transact.

## Structure

```
index.html            single entry point
css/tokens.css        every colour, type size, radius, shadow, spring
css/app.css           components, built on the tokens
js/data.js            window.KFLASH_WORDS, generated from data/words.json
js/model.js           state, persistence, scheduling, seedDemo()
js/ui.js              router, sheet, toast, icons, audio, emoji
js/screens-*.js       one file per screen group
data/words.json       the dataset: h, r, ipa, en, eko, ero, een, e, c, p
docs/tokens.json      the same tokens as data, for codegen
```

Screens: splash, welcome, level, goal, reminders, account, paywall, trial,
session, summary, today, deck, search, category, progress, you, learn, hangul,
letter, builder, grammar, grammarDetail.

## Porting to SwiftUI

1. **Tokens.** `docs/tokens.json` maps to a `KFlashTheme` enum: colours as
   `Color(hex:)`, radii as `CGFloat`, type as `.system(size:weight:design:)`.
   Use `.font(.body)` style APIs where the style matches the table so Dynamic
   Type works; use fixed display sizes for the hero numbers only.
2. **Model.** `js/model.js` is the spec: `S` is the store (progress, streak,
   favs, settings), `save()` persists, `seedDemo()` fills a demo history. In
   Swift, `@Observable final class AppStore` with the same fields, persisted to
   `UserDefaults` or a small SwiftData model.
3. **Scheduling.** Cards due when `due <= now`; new cards come from the
   frequency list starting at `startRank`. Grading is Learned / Review /
   Repeat, with the intervals in `model.js`.
4. **Views.** Each `route()` in `js/screens-*.js` is one screen: `html()` is
   the layout, `mount()` is the behaviour. Map each to a SwiftUI `View` with a
   `@State` view model holding the same fields.
5. **Sheets.** `sheet(html, {onMount})` is `.sheet(isPresented:)` with a
   detent of `.medium` or `.large`.

## Audio

Free, offline, no key. On device only.

- iOS: `AVSpeechSynthesizer` with `AVSpeechSynthesisVoice(language: "ko-KR")`,
  `rate` 0.95, `pitchMultiplier` 1.0.
- Web prototype: `speechSynthesis` with the same ko-KR voice set.

Voice choice, in order: the voice the user picked in Settings, then a male
ko-KR voice if the device has one, then any ko-KR voice, then a clear "install
a Korean voice" sheet with the exact Settings path. The chosen voice is shown
in You > Korean voice and can be swapped there.

What is actually on current iOS, checked rather than assumed: the ko-KR
speech-synthesis set on device exposes a single voice, Yuna (female,
`com.apple.ttsbundle.Yuna-compact`). Apple's Siri Korean voice has a male
option in Settings since iOS 14.5, but Siri voices are generally not exposed
to third-party speech APIs. So a young male Korean voice is **not** reachable
for free on device today. The app therefore ships the chain above, defaults to
whatever male voice exists if one is installed, and falls back honestly.

**Where a recorded native set slots in.** Add
`Resources/Audio/{wordId}.m4a` (word) and `{wordId}-ex.m4a` (example
sentence), plus a manifest mapping id to file. `Speak.play(text:id:)` checks
the manifest first, then falls back to the synthesiser. The cheapest accurate
route to a real young male voice is to pre-render the dataset once with a
neural voice (Azure `ko-KR-InJoonNeural` or Google `ko-KR-Neural2-C` are the
usual male options) rather than paying per play: 4,983 words plus examples is
roughly 200k characters, a one-off render, shipped as assets with no runtime
cost. Confirm current pricing and voice names before committing.

## Emoji

`assets/emoji/{codepoints}.png`, Apple-style, 64px. The dataset's `e` field is
the emoji; `emojiImg()` maps it to the file. In Swift use
`Image(emoji)` from the same asset catalogue, with a text fallback only if a
glyph is genuinely missing.

## Card types

Card type follows content type. Vocabulary cards ask for a typed answer.
Grammar and particle entries (category "Grammar & Particles", or an all-caps
gloss such as OBJECT MARKER) are recognition cards: form, audio, "Show
meaning", then the same grading. Never ask someone to type a gloss they were
never shown.

## Known gaps

- The demo history is seeded (`seedDemo()`), so Today and Progress look lived
  in on a fresh install. Reset progress clears it.
- The category route needs an exact category name in the hash.
- Emoji coverage: 685 of 699 dataset emoji are bundled; the rest hide.

## Editing the word data

One source of truth: **`data/words.json`**. Nothing is baked into components.

`js/data.js` is generated from it. Never edit `js/data.js` by hand.

### Fields

| Field | Meaning | Example |
| --- | --- | --- |
| `i` | stable id, unique, never reused | `142` |
| `h` | Hangul, as displayed | `먹다` |
| `r` | romaja | `meokda` |
| `ipa` | IPA, optional | `/mʌk̚t͈a/` |
| `en` | English gloss; all-caps means a grammar gloss | `to eat` |
| `eko` | example sentence, Korean | `밥을 먹어요.` |
| `ero` | example sentence, romanised | `babeul meogeoyo.` |
| `een` | example sentence, English | `I eat rice.` |
| `e` | one emoji, or empty for none | `🍚` |
| `c` | category, must match one of the 21 in the app | `Food & Drink` |
| `p` | part of speech / grammar tag, optional | `v.` |

Rules the validator enforces: unique `i`, no missing `h`, `en` or `c`, `c` must
be a real category, `e` must resolve to a bundled emoji asset (or be empty),
and an example sentence without an English gloss is a warning.

### The one-step publish path

```sh
# 1. edit data/words.json (one line for one word)
node scripts/build-data.mjs      # regenerate js/data.js
node scripts/validate-data.mjs   # fails loudly, exit 1, if the deck would break
git add -A && git commit -m "data: fix 먹다 gloss" && git push
```

`validate-data.mjs` exits non-zero and prints the offending ids, so a broken
deck cannot ship quietly. Current state: 4,983 words, 21 categories, 695 emoji
assets, valid, with one non-fatal duplicate-Hangul warning (다 appears twice).

### Grammar, sentences and the Hangul guide

Example sentences already live in `words.json` (`eko` / `ero` / `een`), so they
follow the same edit-and-validate path.

**Still to move:** the grammar notes (`GRAMMAR`) and the Hangul tables
(`CONSONANTS`, `VOWELS`, `FINALS`) are still JavaScript constants inside
`js/screens-learn.js`. Extracting them to `data/grammar.json` and
`data/hangul.json`, with the same build and validate scripts, is the next step
to make this rule true for every kind of content rather than just words.

## Emoji rule (do not regress)

Bundled emoji art lives in `assets/emoji/` and appears in **one place only**: the
card face in a session, where it illustrates the word. Nowhere else. Not on
category cards, deck lists, search results, word detail, buttons, chips, the tab
bar, section headers, toasts, empty states or onboarding. Where a list or tile
needs a mark, use the word, a number, or nothing.

`js/ui.js` still exposes `emojiImg(w)`; the only call site is
`js/screens-session.js`. If you add a second call site, you are breaking the rule.

Words whose gloss has no honest emoji carry an empty `e` field and the card
face renders without one. That is correct, not a bug.
