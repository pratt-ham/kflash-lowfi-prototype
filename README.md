# Kflash

Korean vocabulary, one card at a time. Interactive iOS prototype, 4,983 words
in frequency order, 21 categories, typed practice with a hint ladder, Hangul
guide, syllable builder, grammar notes, streak and progress.

Open `index.html`, or the published build at
https://pratt-ham.github.io/kflash-lowfi-prototype/

Useful parameters: `?static=1` turns off enter animations, `?theme=light`
forces light mode. Every screen is reachable by hash, e.g. `#session`,
`#deck`, `#progress`, `#paywall`, `#letter?l=ㄱ`.

**Prototype.** Accounts and payments are simulated end to end. Nothing is
charged, no account is created, no personal data is collected. Audio uses the
device's own Korean speech voice, free and offline.

Design tokens: `docs/tokens.json`. SwiftUI port notes: `docs/HANDOFF.md`.
Type and spacing: `docs/TYPOGRAPHY.md`.
