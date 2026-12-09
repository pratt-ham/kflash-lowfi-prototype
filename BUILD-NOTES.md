# Build notes & incomplete-items checklist (for the build)

Every screen in the prototype has a **Build notes** block in the right-hand panel:
what is real vs mocked, behaviors, and data needed. This file is the global
checklist of everything incomplete or placeholder. Nothing here is implicit.

## Working in the prototype (not mocks)
- D0 demo deck: full loop over 8 real sample words — type, hints (3 tries), reveal, drag/tap grade, summary.
- Card physics: drag with tilt, direction stamp (right = Learned, down = Review, left = Repeat), fly-off, next card.
- Typed answers on D2, A13b, A13f and the demo (Enter submits, normalized exact match).
- Hangul guide: working tabs, live per-letter detail (40 letters), WORKING tracing canvas (stroke counting), WORKING syllable builder (Unicode formula), in-session seen/traced progress.
- Onboarding: 2 trial cards + deck-stack intro.

## Mocked / placeholder everywhere
- **Audio**: every ▶ Listen button and pronunciation is silent. Needs TTS or recorded audio per word/letter/example.
- **Payments**: A14/A17/A22 are visual. Needs StoreKit 2 products kflash.monthly ($13), kflash.yearly ($99), purchase/restore, entitlement gating, trial-card gating.
- **Auth**: A10–A12 mock Apple/email sign-in. Needs real auth + sync.
- **SRS/scheduling**: grades are in-memory. Needs the real spaced-repetition engine, per-grade intervals, persistence.
- **Dataset**: the full 4,983-row dataset is IN THIS REPO at `data/` (JSON/CSV/xlsx). The prototype UI deliberately runs on the 94-word sample (`words.sample.js`) for load speed; the app must wire `data/kflash-words.json` as the deck source.
- **Colors**: grade buttons/stamps are grayscale; final colors are green = Learned, yellow = Review, red = Repeat.
- **Stroke data**: H4 step text and stroke counts are approximate; H5 checks stroke COUNT only. Final needs per-stroke SVG path data, shape matching, animated stroke guide.
- **Romanization**: syllable builder romanization is approximate.
- **E-section stats, streaks, charts**: static representative numbers.
- **Search, settings persistence, notifications, offline sync, haptics**: mocked.
- **E1 Week/Month/All** and other cosmetic segmented controls: only the default state is designed.
- **A11/A12 auth states**: no real network calls.

## Known prototype-only conventions
- Small gray pills under cards (e.g. "Type 'eat' →") are prototype navigation aids, not app UI.
- The left nav / right notes / top toggle bar are the spec viewer, not the app.
