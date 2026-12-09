# Kflash design notes (v2)

Audience: teen girls into kdramas. Design is the moat. Playful, tactile,
never Anki-sterile. Low-fi = grayscale structure only; Branding comes later, from the owner.

## The card stack (core loop, D section)

- Cards are physical units: 30px radius, layered stack (top + 2 behind at
  scale .955/−2.2° and .91/+2.6°), count badge top-right.
- Grading a card: stamp flashes (LEARNED / REVIEW / REPEAT), card springs off
  (→ right = Learned, ↑ up = Review, ← left = Repeat), stack slides forward
  with a bounce. 280ms spring. Haptics: light on grade, success on Learned.
- Every card asks for TYPED input first (no passive flipping):
  - emoji + Korean → type English
  - emoji + English → type Korean (Hangul or romaja both accepted)
- Wrong → shake + hint ladder (first letter+length → romanization → first
  syllable). Wrong twice → answer written out, card auto-stamped REPEAT and
  requeued into the back of today's stack.
- Correct → sentence + full info reveal → 3-option grade.

## Grading colors (final build)

Learned = system green (#34C759) · Review = system yellow (#FFD60A) ·
Repeat = system red (#FF453A). In this grayscale prototype they render as
solid / filled / dashed-outline — never color-only in the app either:
label + icon + position all differ.

## iOS conventions

iOS 26: floating tab bar, large titles, sheet presentation, system alerts
(Face ID sheet, notification prompt). Semantic colors, Dark mode and
Dynamic Type supported on every screen (toggles above the phone).

## Monetization

Paid-only. $13/month, $99/year (confirmed Dec 1). No free tier; onboarding
contains one interactive trial card (A13) before the paywall. Expired
subscribers keep deck browsing; practice locks (B11/C14/F10/F12).

## Hangul guide

Content complete in learn-content.md. Final form is a "Write It! Korean"-
style tracing canvas (H5 placeholder): animated stroke guides, touch tracing,
per-stroke grading. Guide = 19 consonants, 21 vowels, 7 batchim sounds,
syllable builder, 5 sound-change rules.

## Physical card model (owner, Dec 1)

The card is a singular physical unit: input field, hints, grade buttons and feedback all live INSIDE the card, never below it. The deck shows as 1-2 tilted cards peeking behind the top card. Grading = dragging the card (right = Learned, down = Review, left = Repeat) with tilt, a direction stamp fading in, and a fly-off; the next card slides up. Tapping a grade button does the same. Miss tolerance: 3 tries with escalating hints before reveal + auto-Repeat.
