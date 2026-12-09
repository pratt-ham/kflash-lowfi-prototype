# Typography and spacing

## Scale

Text follows Apple's default Dynamic Type table, taken from the current Human
Interface Guidelines typography page (Large Title 34/41 down to Caption 2
11/13). Sizes are pt for pt at 1x, so the CSS px values are the same numbers.

| Style | Size | Line | Weight |
| --- | --- | --- | --- |
| Large Title | 34 | 41 | 700 |
| Title 1 | 28 | 34 | 700 |
| Title 2 | 22 | 28 | 700 |
| Title 3 | 20 | 25 | 600 |
| Headline | 17 | 22 | 600 |
| Body | 17 | 22 | 400 |
| Callout | 16 | 21 | 400 |
| Subhead | 15 | 20 | 400 |
| Footnote | 13 | 18 | 400 |
| Caption 1 | 12 | 16 | 400 |
| Caption 2 | 11 | 13 | 400 |

Two display sizes sit above the table, because every screen leads with one
number: hero 68/0.92 tracking -2.6, hero-sm 46/0.96 tracking -1.6.

Weights are limited to Regular, Medium, Semibold and Bold, per the HIG note
that light weights hurt legibility. The first pass used 550/650/750; those are
gone.

Nothing is smaller than 11pt. The first pass had 9 and 10pt labels for
romanisation and builder slots; those are now Caption 2.

## Spacing

- Screen margins: 20pt (`--pad`).
- Safe areas: 59pt top, 34pt bottom, matching the 393x852 device frame.
- Rows: 64pt minimum height, 14pt vertical padding.
- Tap targets: 44pt minimum, including the audio button and the send circle.
- Card radius 30, row radius 24, button radius 20, field radius 16.

## Emoji

Emoji are content, not decoration. The prototype bundles Apple-style PNGs in
`assets/emoji/` (685 of the 699 emoji in the dataset) and renders them as
images, so the render, the screenshot and the device agree. A missing file
hides itself; it never leaves a blank tile or a tofu box.

The wordmark is Fredoka SemiBold, SIL OFL 1.1. It is the only display face in
the product; everything else is the system font.
