# -*- coding: utf-8 -*-
src = open('app.js').read()

# ---------- 1. new components after rate() ----------
old_rate = "const rate = () => `<div class=\"rate\">"
i = src.index(old_rate)
i = src.index('\n', i) + 1
comp = '''/* ---------- v2 components: card stack, typed quiz, grading ---------- */
const stack = (inner, o = {}) => `<div class="stack"><span class="scount">${o.n || ''}</span><div class="crd b2"></div><div class="crd b1"></div><div class="crd top">${inner}</div></div>`;
const qface = (w, dir) => `<span class="tag">${esc(w.cat)} · ${esc(w.pos)}</span><div class="qemoji">${w.emoji}</div><div class="qword">${dir === 'ko' ? esc(w.hangul) : esc(w.en)}</div>${dir === 'ko' ? `<div class="rom mut">${esc(w.rom)}</div>` : `<div class="rom mut">${esc(w.pos)}</div>`}<div class="qprompt">${dir === 'ko' ? 'Type the English meaning' : 'Type it in Korean · Hangul or romaja both OK'}</div>`;
const rface = w => `<span class="tag">${esc(w.cat)} · ${esc(w.pos)}</span><div class="qemoji" style="font-size:40px;margin-top:14px">${w.emoji}</div><div class="qword" style="font-size:38px">${esc(w.hangul)}</div><div class="rom mut">${esc(w.rom)} · <span class="ipa">${esc(w.ipa)}</span></div><div class="en" style="font-size:22px;font-weight:600">${esc(w.en)}</div><div class="exbox"><div>${esc(w.exKo)}</div><div class="mut sm">${esc(w.exRom)}</div><div class="sm">${esc(w.exEn)}</div></div><div class="btn sm sec2">▶ Listen</div>`;
const inp = (cls, val) => `<div class="inp ${cls}">${val || '<span class="mut">Type your answer…</span>'}</div>`;
const gradeRow = g => `<div class="gr"><div class="g g1" ${go(g)}><b>Learned</b><small>I know it · →</small></div><div class="g g2" ${go(g)}><b>Review</b><small>again later · ↑</small></div><div class="g g3" ${go(g)}><b>Repeat</b><small>missed it · ←</small></div></div><div class="mut sm" style="text-align:center;padding-bottom:8px">Green = Learned · Yellow = Review · Red = Repeat (colors in final build)</div>`;
const stamp = t => `<div class="stamp">${t}</div>`;
const hint = t => `<div class="hint">💡 ${t}</div>`;
const sessBar = (frac, n) => nb(`${n}`, { left: '✕', leftGo: 'D10', act: 'Aa', actGo: 'D17' }) + `<div class="pad" style="padding-bottom:4px">${bar(frac)}</div>`;
'''
src = src[:i] + comp + src[i:]

# ---------- 2. word picks ----------
src = src.replace("const w1 = W[225], w2 = W[104], w3 = W[234], w4 = W[382], w5 = W[41], wp = W[1];",
"""const byHg = h => Object.values(W).find(w => w.hangul === h) || Object.values(W)[20];
const w1 = byHg('사랑'), w2 = byHg('먹다'), w3 = byHg('고양이'), w4 = byHg('학교'), w5 = byHg('사람'), wp = W[1], wFlower = byHg('꽃'), wSea = byHg('바다');""")

# ---------- 3. A section ----------
src = src.replace("${['Light', 'Steady', 'Focused', 'Serious', 'Intense'][i]}${n === 20 ? ' · free plan cap' : ''}", "${['Light', 'Steady', 'Focused', 'Serious', 'Intense'][i]}")
src = src.replace("d: 'user.dailyGoal int (5,10,15,20,30). Free plan caps at 20/day (see paywall).'", "d: 'user.dailyGoal int (5,10,15,20,30). No free tier (v2 decision).'")
src = src.replace("Skip for now', { c: 'txt', go: 'A14' }", "Skip for now', { c: 'txt', go: 'A13' }")
src = src.replace("${btn('Try again', { go: 'A11' }), btn('Skip for now', { c: 'txt', go: 'A14' })}", "${btn('Try again', { go: 'A11' }), btn('Skip for now', { c: 'txt', go: 'A13' })}")
src = src.replace("<div class=\"btn sm sec2\" ${go('A14')}>Success →</div><div class=\"btn sm sec2\" ${go('A12')}>Fail →</div>", "<div class=\"btn sm sec2\" ${go('A13')}>Success →</div><div class=\"btn sm sec2\" ${go('A12')}>Fail →</div>")

# trial card screens after A12
i = src.index("S('A14'")
trial = '''S('A13', A, 'Trial card: intro', null, sb() + nb('', { back: '' }) + `<div class="center" style="flex:1;justify-content:center"><div class="big">🃏</div><h2>Try one card</h2><p>This is the whole app. One card, typed answer, three taps of feedback. No account or payment needed for this one.</p>${btn('Show me', { go: 'A13b' })}</div>`, { p: 'Pre-paywall product trial (owner decision v2: no free tier, one trial card instead).', c: 'Intro + CTA.', d: 'Trial word: 사랑 (love). trialUsed flag persisted so the demo runs once.' });
S('A13b', A, 'Trial card: type the answer', null, sb() + `<div class="pad" style="padding-bottom:4px">${bar(0)}</div>` + stack(qface(w1, 'ko'), { n: 'trial' }) + inp('f') + `<div class="center" style="padding:4px"><span class="btn sm sec2" ${go('A13c')}>Type “love” →</span><span class="btn sm sec2" ${go('A13d')}>Type a wrong answer →</span></div>`, { p: 'The typed-input quiz the owner specced: emoji + Korean shown, English typed. Real keyboard in app.', c: 'Stack of one card, input field (focused), submit.', d: 'Answer check: case/space-insensitive; accepts first listed sense.' });
S('A13c', A, 'Trial card: correct → grade it', null, sb() + `<div class="pad" style="padding-bottom:4px">${bar(100)}</div>` + stack(rface(w1), {}) + `<div class="hint" style="background:none">✓ Correct</div>` + gradeRow('A13e'), { p: 'Correct: sentence + full info reveal, then the 3-option grading (Learned / Review / Repeat). This grading is the core loop; color-coded in final (green/yellow/red).', c: 'Reveal face, grade row, swipe equivalents.', d: 'grade → SRS bucket: learned | review | repeat.' });
S('A13d', A, 'Trial card: wrong → hint → reveal', null, sb() + `<div class="pad" style="padding-bottom:4px">${bar(0)}</div>` + stack(qface(w1, 'ko') + stamp('REPEAT'), {}) + inp('bad', 'hate ✕') + hint('Hint: it starts with “l” · 4 letters · sarang') + `<div class="card" style="text-align:center"><b>Answer: love</b><div class="mut sm">Too many tries, so this card goes to your Repeat pile.</div></div>${btn('Got it', { go: 'A13e' })}`, { p: 'Wrong path: first wrong shows a hint; wrong again reveals the answer and auto-grades Repeat (owner spec).', c: 'Shaken input, hint bubble, REPEAT stamp on card.', d: 'attempts max = 2 (tunable); hint ladder: first letter → length → romanization.' });
S('A13e', A, 'Trial card: outro → paywall', null, sb() + `<div class="center" style="flex:1;justify-content:center"><div class="big">✓</div><h2>That’s the whole idea</h2><p>4,983 more cards like that one, sorted by how often Koreans actually say them.</p>${btn('Continue', { go: 'A14' })}</div>`, { p: 'Bridge from trial to paywall.', c: 'Confirmation + CTA.', d: 'trialUsed = true.' });
'''
src = src[:i] + trial + src[i:]

# paywall: mandatory, no free exit
src = src.replace("nb('', { left: '✕', leftGo: 'B2', act: 'Restore', actGo: 'A22' })", "nb('', { left: '✕', leftGo: 'A23', act: 'Restore', actGo: 'A22' })")
src = src.replace("${btn('Continue', { go: 'A17' })}${btn('Continue with free plan', { c: 'txt', go: 'B2' })}${foot('Auto-renews until cancelled. Cancel anytime in Settings › Apple ID › Subscriptions. Terms · Privacy.')}", "${btn('Subscribe & start', { go: 'A17' })}${foot('No free plan — the trial card on the previous screen is the preview. Auto-renews until cancelled. Cancel anytime in Settings › Apple ID › Subscriptions. Terms · Privacy.')}")
src = src.replace("Free = 20 cards/day.'", "NO free tier (v2 owner decision): onboarding trial = one card only.'")
src = src.replace("${btn('Try again', { go: 'A14' }), btn('Continue with free plan', { c: 'txt', go: 'B2' })}", "${btn('Try again', { go: 'A14' }), btn('Maybe later', { c: 'txt', go: 'A23' })}")
src = src.replace("${btn('Try again', { go: 'A17' }), btn('Not now', { c: 'txt', go: 'B2' })}", "${btn('Try again', { go: 'A17' }), btn('Not now', { c: 'txt', go: 'A23' })}")
src = src.replace("${btn('Continue with free plan', { go: 'B2' })}", "${btn('OK', { go: 'A23' })}")
i = src.index("S('A22'")
src = src[:i] + '''S('A23', A, 'Paywall dismissed (paid-only exit)', null, sb() + nb('', { left: '' }) + `<div class="center" style="flex:1;justify-content:center"><div class="big">🃏</div><h2>Your card is waiting</h2><p>Kflash is a paid app. The deck, the stack and your trial card stay right here.</p>${btn('See plans', { go: 'A14' })}${btn('Close app', { c: 'txt' })}</div>`, { p: 'Closing the paywall without subscribing (no free tier): dead-end that sells the return.', c: 'Message + See plans.', d: 'exitRate metric from here.' });
''' + src[i:]

# ---------- 4. B section ----------
src = src.replace(" + (o.limit ? banner('Free plan: 20 new cards a day. Upgrade for unlimited.', '★', 'A14') : '')", " + (o.expired ? banner('Your subscription ended. Renew to keep your streak alive.', '★', 'F12') : '')")
src = src.replace("row('Hangul guide', { i: 'ㄱ', sub: 'Master the alphabet', chev: 1, go: 'C20' }), row('Grammar tips', { i: '§', sub: 'Particles and endings', chev: 1, go: 'C21' })", "row('Hangul guide', { i: 'ㄱ', sub: 'Master the alphabet', chev: 1, go: 'H1' }), row('Grammar tips', { i: '§', sub: 'Particles, politeness, word order', chev: 1, go: 'H8' })")
src = src.replace("S('B11', B, 'Today: free limit reached', 'today', page('today', todayBody({ limit: 1, done: 1 })), { p: 'Free user hit 20 new cards.', c: 'Banner → paywall.', d: 'plan = free, dailyNew >= 20.' });",
"S('B11', B, 'Today: subscription expired', 'today', page('today', todayBody({ expired: 1 })), { p: 'Lapsed subscriber opens the app: deck visible, practice prompts renewal.', c: 'Renew banner → F12.', d: 'entitlement.active = false.' });")
src = src.replace("d: 'dailyGoal. Free cap 20: values above show lock → A14.'", "d: 'dailyGoal. No free tier, no cap locks.'")
src = src.replace("<div class=\"mut sm\">5 10 15 <b>20</b> 25🔒 30🔒</div>", "<div class=\"mut sm\">5 10 15 <b>20</b> 25 30</div>")

# ---------- 5. C section ----------
src = src.replace("chips(['All', 'Food', 'Family', 'Body', 'Time', 'Emotions', 'Countries'], o.chip || 0)", "chips(['All', 'Emotions', 'Food', 'Family', 'Grammar', 'Travel', 'Nature', 'Body', 'More ⏷'], o.chip || 0)")
src = src.replace('`${o.n || \'5,000 words · most common first\'}`', '`${o.n || \'4,983 words · most common first\'}`')
src = src.replace('⌕ Search 5,000 words', '⌕ Search 4,983 words')
src = src.replace("""S('C2', C, 'Deck: categories', 'deck', page('deck', nb('Categories', { back: 'Deck', act: '' }) + `<div class="stat">${[['Emotions', 105], ['Family', 64], ['Body', 61], ['Food', 53], ['Countries & Cities', 50], ['Animals', 29], ['Clothing', 28], ['Uncategorized', 4436]].map(x => `<div ${go('C3')}><b>${x[1]}</b><small>${x[0]}</small></div>`).join('')}</div>`), { p: 'Category grid. Counts from sheet.', c: '2-column cards.', d: 'DATA ISSUE: 4,436 of 5,000 words have category “Undefined”. Real categories: 23 (see docs/data-schema.md).' });""",
"""S('C2', C, 'Deck: categories', 'deck', page('deck', nb('Categories', { back: 'Deck', act: '' }) + `<div class="stat">${[['Abstract & Ideas', 1384], ['Actions & Movement', 678], ['Grammar & Particles', 495], ['Adverbs & Connectors', 352], ['Descriptions', 274], ['People & Family', 224], ['Time & Numbers', 213], ['Work & Money', 175], ['Places & Geography', 167], ['Body & Health', 152], ['School & Learning', 151], ['Emotions & Feelings', 125], ['Leisure & Media', 103], ['Nature & Weather', 97], ['Home & Daily Life', 82], ['Food & Drink', 79], ['Expressions & Honorifics', 70], ['Travel & Transport', 65], ['Animals & Plants', 56], ['Pronouns & Questions', 48], ['Clothing & Fashion', 43]].map(x => `<div ${go('C3')}><b>${x[1]}</b><small>${x[0]}</small></div>`).join('')}</div>`), { p: 'Category grid. v2: every word categorized, 21 categories (see data-schema.md).', c: '2-column cards.', d: 'Counts from fixed dataset v2. No “Undefined” remains.' });""")
src = src.replace("list([W[234], W[299], W[393]])", "list([byHg('가족') , byHg('어머니'), byHg('사람')])")
src = src.replace("list([W[104], W[569]])", "list([w2, byHg('마시다')])")
src = src.replace("list([W[234], W[665], W[488]])", "list([w1, wFlower, wSea])")
src = src.replace("list([W[41], W[104], W[225], W[382]])", "list([w5, w2, w3, w4])")
src = src.replace("""S('C14', C, 'Deck: premium words locked', 'deck', page('deck', deckHead({ n: '5,000 words · 500 free' }) + list(ds, { lock: 1 }) + btn('Unlock all 5,000 words', { go: 'A14' })), { p: 'Free users see the full deck but can study only the first 500 (decision to confirm).', c: 'Lock icons, upgrade CTA.', d: 'free tier rule is a proposal: confirm with owner.' });""",
"""S('C14', C, 'Deck: subscription expired (locked)', 'deck', page('deck', deckHead({ n: '4,983 words · subscription ended' }) + list(ds, { lock: 1 }) + btn('Renew to keep practicing', { go: 'F12' })), { p: 'Lapsed subscriber: deck stays browsable, study locks (v2: no free tier).', c: 'Lock icons, renew CTA.', d: 'entitlement.active = false.' });""")
# remove old hangul/grammar stubs (replaced by H section)
for sid in ['C20', 'C21', 'C21b']:
    i = src.index("S('%s'" % sid)
    j = src.index("S('", i + 6)
    src = src[:i] + src[j:]
src = src.replace("const ds = [W[31], W[41], W[55], W[104], W[205], W[225], W[234], W[382]];",
"const ds = [W[41], W[104], byHg('사랑'), byHg('학교'), byHg('바다'), byHg('친구'), byHg('고양이'), byHg('꽃')];")
src = src.replace("w.cat === 'Undefined' ? 'Uncategorized' : w.cat", "w.cat")

open('app.js', 'w').write(src)
print('patch1 ok, length', len(src))
