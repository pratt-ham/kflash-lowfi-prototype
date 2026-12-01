# Kflash dataset — schema & v2 fixes
> The full dataset ships in this repo: `data/kflash-words.json` (4,983 rows), plus `.csv` and the original `.xlsx`. The sample `words.sample.js` is a 94-row subset for the prototype UI only.


Source: `KFlash Databse.xlsx` (5,000 rows, Nov 30). Fixed version delivered as
`Kflash Dataset v2.xlsx` (original columns) + `kflash-words.json` / `.csv`
(Orange-ready). **4,983 rows** after removing 17 exact duplicates.

## Columns (xlsx, unchanged)

`No.` (frequency rank, 1 = most common) · `Hangul` · `Romanization` · `IPA` ·
`Type (PoS)` · `English Trans Word` · `Hangul E.g.` · `Roman E.g.` ·
`English Trans E.g.` · `Emoji` · `Category (if app)` · `Information`

PoS values: n. v. a. adv. pron. num. adn. exc. conj. aux. n.b. c. s. e. e.r.
e.n. p.case p.sub. p.conj.

## JSON fields

id, hangul, romanization, ipa, pos, english, example{ko,romanization,en},
emoji, category, notes?

## v2 fixes

1. **Categories — every word categorized.** 21 categories, fixed set:
   Abstract & Ideas · Actions & Movement · Grammar & Particles · Adverbs &
   Connectors · Descriptions · People & Family · Body & Health · Food & Drink ·
   Home & Daily Life · Clothing & Fashion · Emotions & Feelings · Time &
   Numbers · Places & Geography · Travel & Transport · Nature & Weather ·
   Animals & Plants · Work & Money · School & Learning · Leisure & Media ·
   Expressions & Honorifics · Pronouns & Question Words.
   Method: PoS routing (particles/endings/counters → Grammar & Particles, etc.)
   + keyword rules on the English gloss; abstract leftovers → Abstract & Ideas.
   The old 23 partial categories mapped into this set.
2. **Emojis.** Word-representative emoji assigned wherever one exists
   (730 corrected — e.g. 사과 was a bus emoji from its example sentence, now 🍎).
   Sentence-matched emojis kept for particles/endings/abstract words, per
   Pratham (Dec 1): "I had used emojis for sentences where emojis for the word
   were not possible. We can keep those."
3. **IPA normalized.** Regenerated from Hangul with one consistent broad Seoul
   transcription (liaison, nasalization, tensification, aspiration, ㅎ-weakening,
   batchim neutralization). 4,869 rows regenerated; multi-form entries
   (를/을/ㄹ) keep their first-variant form.
4. **Duplicates.** 17 exact same-word-same-gloss duplicates removed. 263
   homograph groups kept (same Hangul, different meaning — e.g. 도 = also /
   province / degree) — they are distinct cards.
5. One missing emoji filled, one missing example sentence kept as-is (flagged
   in `Information`).

## SRS fields the app adds (not in the sheet)

status: new | learning | review | repeat | learned · attempts · lastGrade:
learned|review|repeat · dueAt · intervalDays · favorite · firstSeenAt.
