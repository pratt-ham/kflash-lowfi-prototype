# -*- coding: utf-8 -*-
import pickle, re, collections
from cats import classify, CATS
from emoji_map import EMO_RULES
from ipa import transcribe

data = pickle.load(open('data.pkl','rb'))

# 1. dedupe exact (hangul + normalized gloss)
seen = set(); dropped = []
kept = []
for r in data:
    key = (str(r[1]).strip(), re.sub(r'\s+',' ', str(r[5] or '')).strip().upper())
    if key in seen: dropped.append(r); continue
    seen.add(key); kept.append(r)
print('dropped exact dupes:', len(dropped))
for r in dropped: print('  DROP', int(r[0]), r[1], str(r[5])[:40])

# compile emoji rules: category -> list of (regex, emoji), longest keyword first
EMO_RX = {}
for cat, rules in EMO_RULES.items():
    EMO_RX[cat] = [(re.compile(r'\b'+re.escape(k)+r'\b', re.I), k, e) for k, e in sorted(rules, key=lambda x:-len(x[0]))]

stats = collections.Counter()
for r in kept:
    cat, how = classify(r[4], r[5], r[10])
    r[10] = cat
    stats[how] += 1
    # 2. emoji
    gloss = str(r[5] or '')
    old = str(r[9] or '').strip()
    new = None
    for rx, k, e in EMO_RX.get(cat, []):
        if rx.search(gloss): new = e; break
    if new and new != old:
        r[9] = new; stats['emoji_changed'] += 1
    elif not old:
        r[9] = new or '💬'; stats['emoji_filled'] += 1
    else:
        stats['emoji_kept'] += 1
    # 3. IPA
    hg = str(r[1]).strip()
    pure = re.fullmatch(r'[가-힣\s]+', hg)
    if pure:
        r[3] = transcribe(hg.replace(' ','')); stats['ipa_regen'] += 1
    else:
        orig = str(r[3] or '').strip()
        if orig in ('/','//',''):
            variants = [v for v in re.split(r'[/~]', hg) if re.fullmatch(r'[가-힣]+', v)]
            r[3] = transcribe(variants[0]) if variants else orig
            stats['ipa_variant_regen'] += 1
        else:
            stats['ipa_kept'] += 1
    # renumber
for i, r in enumerate(kept, 1): r[0] = i
print(stats)
pickle.dump(kept, open('fixed.pkl','wb'))
print('final rows:', len(kept))
cnt = collections.Counter(r[10] for r in kept)
for k,v in sorted(cnt.items(), key=lambda x:-x[1]): print(f'{v:5d}  {k}')
