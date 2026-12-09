# Kflash screen spec — v2

140 screens/states. Every screen deep-links with #ID (e.g. index.html#D6).


## A. Launch & onboarding

### A1 — Launch screen
- Purpose: Storyboard launch screen shown while app boots.
- Components: Logo placeholder only. iOS launch screens may not hold text.
- Data: Decides route: onboardingComplete? → B1 else A2.
- Leads to: A2, B1

### A2 — Welcome 1/3: value
- Purpose: Value pitch. Paged intro (3 pages), skippable.
- Components: Illustration placeholder, title, body, page dots, Continue, Skip.
- Data: Total words from deck count (5,000).
- Leads to: A5, A3

### A3 — Welcome 2/3: how cards work
- Purpose: Explain flashcards + spaced repetition.
- Components: Same as A2.
- Data: none
- Leads to: A2, A5, A4

### A4 — Welcome 3/3: progress
- Purpose: Explain progress. Last intro page; button reads Get started.
- Components: Same as A2.
- Data: none
- Leads to: A3, A5

### A5 — Pick your level
- Purpose: Capture starting level.
- Components: Large title, selectable cards (radio), Continue.
- Data: user.level: beginner | some | intermediate. Maps to starting wordId (1 / ~300 / ~1000, tunable).
- Leads to: A6

### A6 — Daily goal
- Purpose: Capture daily goal.
- Components: Selectable list, Continue.
- Data: user.dailyGoal int (5,10,15,20,30). No free tier (v2 decision).
- Leads to: A7

### A7 — Reminders (pre-permission)
- Purpose: Priming screen before the system notification prompt (ask only after value is shown).
- Components: Icon, title, time row, primary + text button.
- Data: user.reminderTime (HH:mm), user.remindersEnabled.
- Leads to: A7b, A8, A10

### A7b — Reminder time picker
- Purpose: Pick reminder time.
- Components: Native time wheel.
- Data: reminderTime
- Leads to: A7

### A8 — System: notifications permission
- Purpose: iOS system alert. Cannot be restyled. Shown once only.
- Components: UNUserNotificationCenter.requestAuthorization.
- Data: Allow → A10. Don’t Allow → A9 state.
- Leads to: A7b, A8, A10, A9

### A9 — Notifications denied
- Purpose: Denied-permission state. Never re-prompt; deep-link to iOS Settings.
- Components: Icon, text, Open Settings (UIApplication.openSettingsURLString).
- Data: permission.notifications = denied. Same state shown inline in F7 and B-screens as banner.
- Leads to: A10

### A10 — Create account / sign in
- Purpose: Optional account. Apple first (App Review guideline 4.8).
- Components: Sign in with Apple button (system style), email, skip.
- Data: auth.provider: apple | email | none. Skip = anonymous local profile.
- Leads to: A11, A10b, A13

### A10b — Email sign in
- Purpose: Email path.
- Components: Two text fields, keyboard avoidance, Next.
- Data: email, password. Validation inline.
- Leads to: A11

### A11 — Signing in (loading)
- Purpose: Loading state.
- Components: Spinner + label.
- Data: Timeout 15s → A12.
- Leads to: A13, A12

### A12 — Sign-in error
- Purpose: Auth failure state (network, cancelled, wrong password).
- Components: Inline error, retry.
- Data: Error codes: network, cancelled (silent), invalid credentials (show field error).
- Leads to: A11, A13

### A13 — Trial: intro (2 free cards)
- Purpose: Pre-paywall product trial (owner decision v2: no free tier; trial expanded to 2 cards Dec 1 so new users learn the swipe gestures).
- Components: Intro + CTA.
- Data: Trial words: 사랑 (love), 고양이 (cat). trialUsed flag persisted so the demo runs once.
- Leads to: A13a

### A13a — Trial: deck intro (stack animation)
- Purpose: Deck stack intro (owner addition Dec 1): teaches the stack metaphor and the three swipe directions before the first card. Entry animation: cards fan out behind the top card, top card pulses once (static in prototype).
- Components: Fanned stack graphic, gesture legend, CTA.
- Data: Shown once, before trial card 1.
- Leads to: A13b

### A13b — Trial card 1: type the answer
- Purpose: The typed-input quiz the owner specced: emoji + Korean shown, English typed. Real keyboard in app.
- Components: Stack of one card, input field (focused), submit.
- Data: Answer check: case/space-insensitive; accepts first listed sense.
- Leads to: A13c, A13d

### A13c — Trial card 1: correct → grade it
- Purpose: Correct: sentence + full info reveal, then the 3-option grading (Learned / Review / Repeat). This grading is the core loop; color-coded in final (green/yellow/red).
- Components: Reveal face, grade row, swipe equivalents.
- Data: grade → SRS bucket: learned | review | repeat.
- Leads to: A13f

### A13d — Trial card 1: wrong → hint → reveal
- Purpose: Wrong path: first wrong shows a hint; escalating hints; third miss reveals the answer and auto-grades Repeat (owner spec, 3 tries approved Dec 1).
- Components: Shaken input, hint bubble, REPEAT stamp on card.
- Data: attempts max = 3 (owner-approved Dec 1); hint ladder: first letter → length → romanization.
- Leads to: A13f

### A13f — Trial card 2: type the answer
- Purpose: Second trial card (owner addition Dec 1): same typed-input quiz, sets up the swipe-grading coach moment on the reveal.
- Components: Stack with count badge, input, submit.
- Data: Trial word: 고양이 (cat). Same answer-check rules.
- Leads to: A13g, A13h

### A13g — Trial card 2: correct → swipe to grade
- Purpose: Swipe-gesture teaching moment (owner addition Dec 1): the grade row doubles as the swipe legend; in the app the card is draggable and flies off in the swipe direction with the stamp.
- Components: Reveal face, grade row, swipe legend.
- Data: grade → SRS bucket. Card flies off (D7 animation). Next: outro.
- Leads to: A13e

### A13h — Trial card 2: wrong → hint → reveal
- Purpose: Card 2 wrong path: escalating hints, third miss reveals + auto-Repeat (3 tries, owner-approved Dec 1).
- Components: Shaken input, hint bubble, REPEAT stamp.
- Data: attempts max = 3.
- Leads to: A13e

### A13e — Trial: outro → paywall
- Purpose: Bridge from 2-card trial to paywall.
- Components: Confirmation + CTA.
- Data: trialUsed = true.
- Leads to: A14

### A14 — Paywall: choose plan
- Purpose: Subscription paywall (StoreKit 2). Price shown comes from product.displayPrice, never hard-coded.
- Components: Benefit list, 2 plan cards (yearly preselected), Continue, Restore, free-plan text button, legal footer (required: price, period, renewal, cancel info).
- Data: Products: kflash.monthly $13, kflash.yearly $99 (user’s numbers; the old wireframe said $5.99/$49.99, please confirm). NO free tier (v2 owner decision): onboarding trial = 2 cards (expanded from 1, owner addition Dec 1).
- Leads to: A23, A22, A17

### A15 — Paywall: loading products
- Purpose: Products loading (Product.products(for:)).
- Components: Skeleton plan cards. Continue disabled.
- Data: Timeout 10s → A16.
- Leads to: B2

### A16 — Paywall: products unavailable
- Purpose: StoreKit product fetch failed or user not allowed purchases (parental restrictions).
- Components: Error, retry, free exit.
- Data: AppStore.canMakePayments false → show “Purchases are restricted on this device.”
- Leads to: B2, A14

### A17 — System: purchase confirm sheet
- Purpose: StoreKit system payment sheet (Face ID / side button). Not restylable.
- Components: Product.purchase().
- Data: Result: success → A19, userCancelled → A14, pending → A21, error → A20.
- Leads to: A23, A22, A17, A18, A14

### A18 — Purchase processing
- Purpose: Verifying transaction (Transaction.updates, server receipt check).
- Components: Spinner.
- Data: Always call transaction.finish() after unlocking entitlement.
- Leads to: A19, A20, A21

### A19 — Purchase success
- Purpose: Entitlement active.
- Components: Confirmation + CTA.
- Data: entitlement.premium = true; sets plan, renewDate.
- Leads to: B1

### A20 — Purchase failed
- Purpose: Purchase error.
- Components: Error + retry.
- Data: Distinguish: payment declined, network, unknown.
- Leads to: A14, A17, B2

### A21 — Purchase pending (Ask to Buy)
- Purpose: StoreKit pending result.
- Components: Info state.
- Data: Listen to Transaction.updates for approval.
- Leads to: B2

### A23 — Paywall dismissed (paid-only exit)
- Purpose: Closing the paywall without subscribing (no free tier): dead-end that sells the return.
- Components: Message + See plans.
- Data: exitRate metric from here.
- Leads to: A14

### A22 — Restore purchases
- Purpose: Restore flow (AppStore.sync()). Required by App Review.
- Components: Spinner; outcomes A19 / A22b.
- Data: Also available in F10.
- Leads to: A14, A19, A22b

### A22b — Restore: nothing found
- Purpose: Restore returned nothing.
- Components: Info alert state.
- Data: —
- Leads to: A14


## B. Today

### B1 — Today: default
- Purpose: Home. Daily goal, reviews due, progress glance, quick actions.
- Components: Large title, streak button, goal card, week strip, CTA card, progress card, inset grouped list, floating tab bar (iOS 26).
- Data: dailyProgress{done,goal}, dueCount, streak, totals by status.
- Leads to: B8, B9, D2, E1, H1, H8, B1, C1, D1, F1

### B2 — Today: first day (empty)
- Purpose: New user, nothing studied.
- Components: Same layout; zero values; CTA = Start learning.
- Data: All counts 0; no streak.
- Leads to: B8, B9, D2, E1, H1, H8, B1, C1, D1, F1

### B3 — Today: loading
- Purpose: Skeleton while local DB/sync loads (<1s typical).
- Components: Shimmer placeholders matching layout.
- Data: Use SwiftUI .redacted(reason: .placeholder).
- Leads to: B1, C1, D1, E1, F1

### B4 — Today: error
- Purpose: Local DB/sync failure.
- Components: Error with retry.
- Data: Fall back to cached; show this only if no cache.
- Leads to: B1, C1, D1, E1, F1

### B5 — Today: offline
- Purpose: No network. Core study works offline.
- Components: Offline banner at top; everything else normal.
- Data: Queue reviews, sync when online. Audio uses cached files only.
- Leads to: B8, G1, B9, D2, E1, H1, H8, B1, C1, D1, F1

### B6 — Today: goal complete
- Purpose: Goal reached (celebration optional).
- Components: Bar full; CTA becomes Keep going.
- Data: Haptic success once.
- Leads to: B8, B9, D2, E1, H1, H8, B1, C1, D1, F1

### B7 — Today: all caught up
- Purpose: No reviews due.
- Components: Empty-state card.
- Data: dueCount = 0.
- Leads to: B8, B9, E1, H1, H8, B1, C1, D1, F1

### B8 — Streak sheet
- Purpose: Streak detail.
- Components: Medium sheet, month calendar.
- Data: streak.current, streak.best, days[].
- Leads to: B8, B9, D2, E1, H1, H8, B1, C1, D1, F1

### B9 — Change goal sheet
- Purpose: Edit daily goal.
- Components: Sheet, stepper/picker, Save.
- Data: dailyGoal. No free tier, no cap locks.
- Leads to: B8, B9, D2, E1, H1, H8, B1, C1, D1, F1

### B10 — Welcome back (streak lost)
- Purpose: Returning after missed days: non-judgemental.
- Components: Alert over Today.
- Data: Show once per lapse.
- Leads to: B8, B9, D2, E1, H1, H8, B1, C1, D1, F1

### B11 — Today: subscription expired
- Purpose: Lapsed subscriber opens the app: deck visible, practice prompts renewal.
- Components: Renew banner → F12.
- Data: entitlement.active = false.
- Leads to: B8, F12, B9, D2, E1, H1, H8, B1, C1, D1, F1


## C. Deck

### C1 — Deck: list
- Purpose: Browse all words. Tap row → detail.
- Components: Large title, search field, category chips, count + filter, inset list rows (emoji, hangul, romanization, English, status tag).
- Data: words[] paged (LazyVStack). Row shows emoji, hangul, rom, en, status. Sort default = No. (frequency rank).
- Leads to: C11, C4, C10, C16, B1, C1, D1, E1, F1

### C2 — Deck: categories
- Purpose: Category grid. v2: every word categorized, 21 categories (see data-schema.md).
- Components: 2-column cards.
- Data: Counts from fixed dataset v2. No “Undefined” remains.
- Leads to: C3, B1, C1, D1, E1, F1

### C3 — Category detail (Family)
- Purpose: Words in one category.
- Components: Same list.
- Data: filter category = Family.
- Leads to: C16, B1, C1, D1, E1, F1

### C4 — Search: focused, no query
- Purpose: Search entry. Accepts Hangul, romanization, English.
- Components: Search field, recents, suggestions, keyboard.
- Data: Search index over hangul, rom, en.
- Leads to: C1, B1, D1, E1, F1

### C5 — Search: results
- Purpose: Matches for “eat”.
- Components: Result list; matched text highlighted.
- Data: —
- Leads to: C1, C16, B1, D1, E1, F1

### C6 — Search: no results
- Purpose: Empty search (ContentUnavailableView.search).
- Components: Empty state.
- Data: —
- Leads to: C1, B1, D1, E1, F1

### C7 — Deck: loading
- Purpose: Initial load.
- Components: Skeleton rows.
- Data: —
- Leads to: C11, C4, C10, B1, C1, D1, E1, F1

### C8 — Deck: error
- Purpose: Deck load failure with no cache.
- Components: Error + retry.
- Data: —
- Leads to: C1, B1, D1, E1, F1

### C9 — Deck: offline
- Purpose: Browse works offline from local DB.
- Components: Banner + list.
- Data: Whole 5,000-word DB ships in-app (SQLite), so only audio and sync need network.
- Leads to: C11, C4, C10, G1, C16, B1, C1, D1, E1, F1

### C10 — Filter sheet
- Purpose: Filter by category and status.
- Components: Sheet with checkboxes, Reset, Apply.
- Data: filter{categories[],status[]}
- Leads to: C11, C4, C10, C16, B1, C1, D1, E1, F1

### C11 — Sort sheet
- Purpose: Sort order.
- Components: Action list with check.
- Data: sort: frequency (No.) | alphabetical hangul | A–Z English | recently studied.
- Leads to: C11, C4, C10, C16, B1, C1, D1, E1, F1

### C12 — Favorites: empty
- Purpose: Empty favorites.
- Components: Empty state.
- Data: —
- Leads to: C1, B1, D1, E1, F1

### C13 — Favorites: list
- Purpose: Starred words.
- Components: List; swipe to remove.
- Data: word.favorite bool
- Leads to: C16, B1, C1, D1, E1, F1

### C14 — Deck: subscription expired (locked)
- Purpose: Lapsed subscriber: deck stays browsable, study locks (v2: no free tier).
- Components: Lock icons, renew CTA.
- Data: entitlement.active = false.
- Leads to: C11, C4, C10, C16, F12, B1, C1, D1, E1, F1

### C16 — Word detail
- Purpose: Everything we know about a word.
- Components: Card with emoji, hangul, romanization, IPA, English, audio button; example card; status row; report row.
- Data: All word fields. Audio: TTS (AVSpeechSynthesizer ko-KR) or bundled mp3 (decision for the build).
- Leads to: C13, C17, C19, C22, B1, C1, D1, E1, F1

### C17 — Word detail: audio playing
- Purpose: Audio playing state.
- Components: Button toggles to stop.
- Data: —
- Leads to: C13, C17, C19, C22, B1, C1, D1, E1, F1

### C18 — Word detail: audio unavailable
- Purpose: No cached audio offline.
- Components: Toast over the screen.
- Data: —
- Leads to: C13, G1, C18, C19, C22, B1, C1, D1, E1, F1

### C19 — Word status menu
- Purpose: Change a word’s status.
- Components: Action sheet.
- Data: status: new | learning | reviewing | learned.
- Leads to: C13, C17, C19, C22, B1, C1, D1, E1, F1

### C22 — Report a problem
- Purpose: Report wrong data in a word.
- Components: Sheet with reason list + note.
- Data: POST /reports {wordId, reason, note}
- Leads to: C13, C17, C19, C22, B1, C1, D1, E1, F1, C23

### C23 — Report sent
- Purpose: Confirmation toast.
- Components: Toast.
- Data: —
- Leads to: C13, C17, C19, C22, B1, C1, D1, E1, F1


## D. Practice

### D1 — Practice home
- Purpose: Entry to the stack. Cards are the product: a fanned deck you flip through one at a time (owner v2: tinder-like, playful, never Anki-sterile).
- Components: Mini stack graphic, counts, primary CTA, mode list.
- Data: queue{new[],review[],repeat[]}, pileCounts.
- Leads to: D2, D0, D18, D16, B1, C1, D1, E1, F1

### D2 — Stack: new card, Korean → English
- Purpose: First encounter with a card (owner spec): emoji + Korean shown, user TYPES the English. Typing, not tapping, is what makes it stick.
- Components: Session chrome (progress, close, display options), stack with count badge, focused input. No tab bar in sessions.
- Data: answer check: lowercase, trim, accept any listed sense; typo tolerance 1 edit (tunable).
- Leads to: D10, D17, D3, D4

### D3 — Stack: typing
- Purpose: Mid-typing. Submit on Return key or button.
- Components: Live input.
- Data: Autocomplete never suggests the answer.
- Leads to: D10, D17, D6, D4

### D4 — Stack: wrong → hint
- Purpose: First miss: shake + hint ladder (owner spec: present a hint). Card stays up.
- Components: Dashed-red input (grayscale: dashed border), hint bubble.
- Data: attempts=1 of 3 (owner-approved Dec 1). Hint ladder: 1) first letter+length 2) romanization 3) first syllable.
- Leads to: D10, D17, D3, D4b

### D4b — Stack: wrong twice → stronger hint
- Purpose: Second miss: stronger hint (next rung of the ladder). One try left before reveal.
- Components: Same as D4, hint escalates.
- Data: attempts=2 of 3.
- Leads to: D10, D17, D3, D5

### D5 — Stack: wrong a 3rd time → revealed + auto-Repeat
- Purpose: Third miss (owner spec, updated to 3 tries Dec 1): write the answer for them, auto-grade Repeat.
- Components: REPEAT stamp rotated on card, answer card, Next.
- Data: attempts=3 → grade=repeat, requeue same session (spaced within stack).
- Leads to: D10, D17, D7

### D6 — Stack: correct → reveal + grade
- Purpose: Correct: sentence and full info reveal (owner spec), THEN the 3 color-coded options: Learned / Review / Repeat. Card is draggable in this prototype: right = Learned, down = Review, left = Repeat, with tilt + stamp + fly-off.
- Components: Reveal face (emoji, hangul, rom, IPA, English, example, audio), 3 grade buttons + swipe equivalents.
- Data: grade → SRS: learned=long interval, review=short, repeat=back of today’s stack. Colors final: green / yellow / red.
- Leads to: D10, D17, D7

### D7 — Stack: graded → card flies, next slides up
- Purpose: The moat moment: spring animation, stamp flashes, card swipes away, next card rises with a little bounce. Fun > utility (owner: design is the moat, teen kdrama audience).
- Components: Flying card frame with stamp, stack rest.
- Data: Animation 280ms spring; haptic light on grade, success on Learned.
- Leads to: D10, D17

### D8 — Stack: English → Korean (reverse)
- Purpose: Reverse direction (owner spec): emoji + English shown, user types Korean. Hangul OR romaja both accepted.
- Components: Same stack, input with Hangul keyboard hint.
- Data: Accept hangul exact OR romaja match (sarang). Romaja matching: fuzzy vs dataset romanization.
- Leads to: D10, D17, D9, D4

### D9 — Stack: reverse correct → grade
- Purpose: Reverse correct: same reveal + grading.
- Components: —
- Data: Direction per session setting (D16/D17); mixed mode alternates.
- Leads to: D10, D17, D7

### D10 — Exit session?
- Purpose: Leaving mid-stack.
- Components: System alert.
- Data: Graded cards are saved; ungraded stay queued.
- Leads to: D10, D17, D3, D4, D2, D11

### D11 — Session complete
- Purpose: Summary keyed to the 3 options, not generic right/wrong.
- Components: 3 stat tiles in grade tones + streak, 2 CTAs.
- Data: sessionStats{learned,review,repeat,duration}. Rate-app prompt (G5) after 3rd stack.
- Leads to: D18, B6

### D12 — Stack: empty (all caught up)
- Purpose: Empty stack.
- Components: Collapsed stack graphic.
- Data: dueCount=0 and newLeft=0.
- Leads to: D2, C1, B1, D1, E1, F1

### D13 — Session: loading
- Purpose: Queue build (usually instant, deck is local).
- Components: Shuffling stack animation.
- Data: —
- Leads to: —

### D14 — Session: error
- Purpose: Queue failure.
- Components: —
- Data: —
- Leads to: D1, D13

### D15 — Session: offline
- Purpose: The whole deck ships in-app, so the stack works offline; only audio needs network.
- Components: Offline banner over the session.
- Data: Audio button → toast (see C18).
- Leads to: D10, D17, G1

### D16 — Custom session setup
- Purpose: Configure a stack.
- Components: Sheet: category (21 new categories), count, direction incl. mixed.
- Data: session{category,count,direction: ko2en|en2ko|mixed}
- Leads to: D2, D0, D18, D16, B1, C1, D1, E1, F1

### D17 — Card display options
- Purpose: Per-stack display toggles.
- Components: Sheet with toggles.
- Data: Same prefs as F7.
- Leads to: D10, D17, D3, D4

### D18 — Review/Repeat pile session
- Purpose: Pile-filtered stack: only cards the user graded Review or Repeat.
- Components: Filter chips over stack.
- Data: pile filter joins queue.
- Leads to: D10, D17

### D0 — Playable demo deck (8 real cards)
- Purpose: WORKING end-to-end session over 8 real sample words (먹다, 사랑, 고양이, 학교, 바다, 꽃, 우유, 비): type the answer, escalating hints on misses (3 tries), reveal + auto-Repeat, swipe or tap to grade, next card slides up, summary at the end. Runtime-rendered, not a static mock. Everything lives inside the card.
- Components: Full session loop in one screen.
- Data: Words from words.sample.js (public sample). Grades in memory only.
- Leads to: —


## E. Progress

### E1 — Progress: default
- Purpose: Learning stats.
- Components: Segmented range, stat tiles, bar chart (Swift Charts), drill-in list.
- Data: dailyReviews[], status totals.
- Leads to: E7, E6, E9, E8, B1, C1, D1, E1, F1

### E2 — Progress: empty
- Purpose: New user, zero data.
- Components: Zero values, empty chart.
- Data: —
- Leads to: E7, E6, E9, E8, B1, C1, D1, E1, F1

### E3 — Progress: loading
- Purpose: Loading
- Components: Skeleton.
- Data: —
- Leads to: B1, C1, D1, E1, F1

### E4 — Progress: error
- Purpose: Error
- Components: —
- Data: —
- Leads to: E1, B1, C1, D1, F1

### E5 — Progress: offline
- Purpose: Local stats still shown.
- Components: Banner.
- Data: —
- Leads to: E7, G1, E6, E9, E8, B1, C1, D1, E1, F1

### E6 — Progress: grading mix
- Purpose: How the user grades: the 3-option distribution (v2 replaces free-plan lock screen; app is paid-only).
- Components: Stat tiles + chart.
- Data: grade histograms per day.
- Leads to: B1, C1, D1, E1, F1

### E7 — Progress by category
- Purpose: Progress per category.
- Components: Rows with bars.
- Data: Group by category; “Undefined” relabeled Uncategorized.
- Leads to: B1, C1, D1, E1, F1

### E8 — Study calendar / day detail
- Purpose: Day detail.
- Components: Sheet with calendar + day totals.
- Data: —
- Leads to: E7, E6, E9, E8, B1, C1, D1, E1, F1

### E9 — Learned words list
- Purpose: Words by status.
- Components: List.
- Data: —
- Leads to: C16, B1, C1, D1, E1, F1

### E10 — Milestone: 1,000 words
- Purpose: Milestone celebration.
- Components: Full sheet; share optional.
- Data: Milestones: 100, 500, 1000, 2500, 5000.
- Leads to: E7, E6, E9, E8, B1, C1, D1, E1, F1


## F. You, settings, subscription, support

### F1 — You: no subscription
- Purpose: Account hub.
- Components: Profile card, inset list.
- Data: user, plan.
- Leads to: F4, F26, F10, F15, C13, F25, B1, C1, D1, E1, F1

### F2 — You: premium
- Purpose: Premium user.
- Components: —
- Data: —
- Leads to: F4, F26, F11, F15, C13, F25, B1, C1, D1, E1, F1

### F3 — You: signed out (anonymous)
- Purpose: Anonymous profile; prompts sign-in.
- Components: —
- Data: Purchases still restorable.
- Leads to: F4, A10, F10, F15, C13, B1, C1, D1, E1, F1

### F4 — Settings
- Purpose: All settings.
- Components: Inset grouped list, toggles, value rows.
- Data: prefs{dailyGoal,autoAdvance,autoplay,theme,haptics,reminder}.
- Leads to: B9, F7, F5, F6, F21, F20, B1, C1, D1, E1, F1

### F5 — Theme picker
- Purpose: Light / Dark / Automatic.
- Components: Selection sheet.
- Data: Follows system by default.
- Leads to: B9, F7, F5, F6, F21, F20, B1, C1, D1, E1, F1

### F6 — Reminder time
- Purpose: Change time.
- Components: Time wheel.
- Data: —
- Leads to: B1, C1, D1, E1, F1

### F7 — Card display options
- Purpose: What shows on cards.
- Components: Toggles + denied-permission banner example.
- Data: —
- Leads to: A9, B1, C1, D1, E1, F1

### F10 — Subscription: none / expired
- Purpose: No plan (expired or never subscribed). v2: no free tier.
- Components: —
- Data: —
- Leads to: A14, A22, B1, C1, D1, E1, F1

### F11 — Subscription: active
- Purpose: Active subscription.
- Components: —
- Data: Renewal date from Transaction.
- Leads to: F14, B1, C1, D1, E1, F1

### F12 — Subscription: cancelled
- Purpose: Auto-renew off, still active.
- Components: —
- Data: —
- Leads to: A14, B1, C1, D1, E1, F1

### F13 — Subscription: billing problem
- Purpose: Billing retry grace period.
- Components: —
- Data: Transaction state: billingRetry / gracePeriod.
- Leads to: F14, B1, C1, D1, E1, F1

### F14 — System: manage subscriptions
- Purpose: Opens Apple’s manage subscriptions sheet (AppStore.showManageSubscriptions).
- Components: System.
- Data: —
- Leads to: F14, B1, C1, D1, E1, F1

### F15 — Help & support
- Purpose: Support hub.
- Components: —
- Data: —
- Leads to: F16, F17, F18, B1, C1, D1, E1, F1

### F16 — FAQ
- Purpose: FAQ list.
- Components: —
- Data: Copy to be written.
- Leads to: B1, C1, D1, E1, F1

### F17 — Contact us
- Purpose: Mail compose (MFMailComposeViewController).
- Components: —
- Data: Support address to confirm.
- Leads to: B1, C1, D1, E1, F1

### F18 — Send feedback
- Purpose: Feedback form.
- Components: Text view.
- Data: —
- Leads to: F19, B1, C1, D1, E1, F1

### F19 — Feedback sent
- Purpose: —
- Components: —
- Data: —
- Leads to: F15, B1, C1, D1, E1, F1

### F20 — About & legal
- Purpose: Legal + version. Privacy and Terms links are required for subscriptions.
- Components: —
- Data: —
- Leads to: B1, C1, D1, E1, F1

### F21 — Data & privacy
- Purpose: Data controls (App Store requires in-app account deletion).
- Components: —
- Data: —
- Leads to: F22, F23, B1, C1, D1, E1, F1

### F22 — Reset progress alert
- Purpose: Confirm destructive action.
- Components: System alert, destructive button.
- Data: —
- Leads to: F22, F23, B1, C1, D1, E1, F1, F21

### F23 — Delete account alert
- Purpose: Confirm deletion.
- Components: —
- Data: Then F24.
- Leads to: F22, F23, B1, C1, D1, E1, F1, F24

### F24 — Deleting account
- Purpose: Deletion in progress; ends at onboarding.
- Components: —
- Data: —
- Leads to: A2

### F25 — Sign out alert
- Purpose: Confirm sign out.
- Components: —
- Data: —
- Leads to: F4, F26, F10, F15, C13, F25, B1, C1, D1, E1, F1, F3

### F26 — Edit profile
- Purpose: Edit name.
- Components: —
- Data: —
- Leads to: B1, C1, D1, E1, F1


## G. System & global states

### G1 — Offline pattern
- Purpose: Global offline/online banners. Appear below nav, non-blocking.
- Components: —
- Data: NWPathMonitor.
- Leads to: G1, B1, C1, D1, E1, F1

### G2 — Server error (full screen)
- Purpose: Fatal/unknown error.
- Components: —
- Data: —
- Leads to: B1

### G3 — Maintenance
- Purpose: Remote flag.
- Components: —
- Data: —
- Leads to: —

### G4 — Update required
- Purpose: Min version gate.
- Components: —
- Data: —
- Leads to: —

### G5 — Rate the app prompt
- Purpose: SKStoreReviewController system prompt after 3rd completed session.
- Components: System.
- Data: —
- Leads to: D18, B6

### G6 — Dark mode
- Purpose: Use the Dark toggle above the phone on every screen.
- Components: —
- Data: Semantic colors only.
- Leads to: B8, B9, D2, E1, H1, H8, B1, C1, D1, F1

### G7 — Large text (Dynamic Type)
- Purpose: Use the Large text toggle above the phone on every screen.
- Components: —
- Data: Must support up to AX5; layouts reflow.
- Leads to: B8, B9, D2, E1, H1, H8, B1, C1, D1, F1

### G8 — Home Screen widget (optional)
- Purpose: Optional.
- Components: —
- Data: —
- Leads to: —


## H. Learn: Hangul & grammar

### H1 — Learn home
- Purpose: Learn hub. The owner wants the Hangul guide and grammar tips comprehensive for the build; the guide becomes a Write It! Korean-like tracing interface in the real build.
- Components: Two progress cards + note.
- Data: learnProgress{lettersSeen[], topicsRead[]}.
- Leads to: H2, H8, B1, C1, D1, E1, F1

### H2 — Hangul: consonants chart
- Purpose: All 19 consonants with plain-language sounds. Tap → live letter detail (H4).
- Components: Segmented tabs (working links), letter grid, traced-state badges.
- Data: Letter table CONS in app.js. Traced state in-memory in the prototype; final persists per user.
- Leads to: H2, H3, H6, H7, B1, C1, D1, E1, F1

### H3 — Hangul: vowels chart
- Purpose: All 21 vowels. Tap → live letter detail (H4).
- Components: Same grid as H2.
- Data: Letter table VOW in app.js.
- Leads to: H2, H3, H6, H7, B1, C1, D1, E1, F1

### H4 — Hangul: letter detail (live per letter)
- Purpose: Letter deep-dive rendered LIVE for whichever letter was tapped: name, sound, stroke count + step directions, real deck words containing it, traced state, trace CTA.
- Components: Big letter card, stroke step pills, word rows, Trace CTA.
- Data: Letter table (name/sound/strokes/steps); example words pulled live from the sample deck.
- Leads to: B1, C1, D1, E1, F1

### H5 — Hangul: tracing canvas (Write It! style, WORKING)
- Purpose: WORKING “Write It! Korean”-style tracing: ghost letter on a real canvas, draw with finger/mouse, strokes counted against the letter’s stroke count, Clear, auto-completes and advances to the next letter. Prototype validates stroke COUNT only, not shape.
- Components: Canvas + ghost glyph, stroke counter, Clear, next-letter flow.
- Data: Stroke counts from the letter table. Final needs per-stroke SVG path data + shape grading + animated guide.
- Leads to: B1, C1, D1, E1, F1

### H6 — Hangul: batchim (final consonants)
- Purpose: Batchim explainer with the 7 final sounds.
- Components: Card + grouped list.
- Data: Static; learn-content.md.
- Leads to: H2, H3, H6, H7, B1, C1, D1, E1, F1

### H7 — Hangul: syllable builder (WORKING)
- Purpose: WORKING block composer: pick initial + vowel (+ optional final), the syllable assembles via the Unicode Hangul formula with rough romanization, and shows the meaning if the block is a deck word.
- Components: Three picker grids + composed block card.
- Data: CHO/JUNG/JONG tables; compose = 0xAC00 + cho*588 + jung*28 + jong.
- Leads to: B1, C1, D1, E1, F1

### H8 — Grammar tips: topic list
- Purpose: Full grammar curriculum, written for kdrama fans (10 topics, all copy in learn-content.md).
- Components: Inset list with read-checks.
- Data: topicRead[].
- Leads to: H9, H9b, H10, H11, H12, B1, C1, D1, E1, F1

### H9 — Grammar detail: 은/는 vs 이/가
- Purpose: Grammar note style: short, example-first, links back into real deck words.
- Components: Card + linked word rows + mark-read CTA.
- Data: Examples pulled from dataset rows 2-3.
- Leads to: C16, H8, B1, C1, D1, E1, F1

### H9b — Grammar detail: generic template
- Purpose: Template every topic follows (intro → rule → dataset example → related words).
- Components: —
- Data: Content table in learn-content.md.
- Leads to: C16, H8, B1, C1, D1, E1, F1

### H10 — Grammar detail: word order (SOV)
- Purpose: SOV + pro-drop, drama-flavored.
- Components: —
- Data: —
- Leads to: H8, B1, C1, D1, E1, F1

### H11 — Grammar detail: politeness levels
- Purpose: Politeness levels with drama framing.
- Components: —
- Data: —
- Leads to: H8, B1, C1, D1, E1, F1

### H12 — Grammar: practice a topic
- Purpose: Grammar topics drill real deck words through the same stack UI (particles are words 1–70 in the dataset).
- Components: Same stack component.
- Data: queue filtered pos in (p.case, p.sub., e., ...).
- Leads to: H8, D3

