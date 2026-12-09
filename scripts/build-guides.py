#!/usr/bin/env python3
"""Build js/guides-data.js from data/grammar-*.json and data/skills-*.json.

Adds lesson numbers, resolves the Practise cards to word ids, gives every Korean
sentence a stable audio id, and (with --audio) renders the missing recordings
with the same voice as the word deck.
"""
import glob, hashlib, json, os, re, subprocess, sys, concurrent.futures

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

VOICE = 'ko-KR-InJoonNeural'
RATE = '-5%'

def key_for(text):
    return hashlib.sha1(text.strip().encode('utf-8')).hexdigest()[:10]

HAN = re.compile('[\uac00-\ud7a3]+')

def korean_cell(row):
    """Index of the column holding the most Korean, and its longest Hangul run."""
    best, bi, bn = None, 0, 0
    for i, c in enumerate(row):
        n = sum(len(m) for m in HAN.findall(c))
        if n > bn:
            best, bi, bn = c, i, n
    if best is None:
        return None, 0
    return ' '.join(HAN.findall(best)), bi

def load_series(pattern):
    files = sorted(glob.glob(pattern))
    lessons, seen = [], []
    for f in files:
        d = json.load(open(f, encoding='utf-8'))
        seen.append((f, len(d['lessons'])))
        lessons.extend(d['lessons'])
    for i, l in enumerate(lessons, 1):
        l['n'] = i
    return lessons, seen

def main():
    words = json.load(open('data/words.json', encoding='utf-8'))['words']
    eko = {}
    for w in words:
        s = (w.get('eko') or '').strip()
        if s and s not in eko:
            eko[s] = w['i']
    by_h = {}
    for w in words:
        h = (w.get('h') or '').strip()
        if h and h not in by_h and not w.get('dup') and not w.get('var') and not w.get('hide'):
            by_h[h] = w['i']

    out = {}
    audio = {}
    stats = {'sentences': 0, 'reused': 0, 'new': 0}

    def add_audio(obj, field_ko='ko'):
        text = (obj.get(field_ko) or '').strip()
        if not text:
            return
        stats['sentences'] += 1
        if text in eko:
            obj['a'] = 'assets/audio/sentence/%d.mp3' % eko[text]
            stats['reused'] += 1
            return
        k = key_for(text)
        obj['a'] = 'assets/audio/guide/%s.mp3' % k
        audio[k] = text
        stats['new'] += 1

    for series, pattern in (
            ('grammar', 'data/grammar-*.json'),
            ('skills', 'data/skills-*.json')):
        lessons, seen = load_series(pattern)
        for f, n in seen:
            print('  %-26s %2d lessons' % (f, n))
        for l in lessons:
            missing = []
            for h in l.get('cards', []):
                if h in by_h:
                    missing.append(by_h[h])
                else:
                    print('  ! card not found: %r (lesson %d)' % (h, l['n']))
            l['cards'] = missing
            for b in l['blocks']:
                if 'ex' in b:
                    for it in b['ex']['items']:
                        add_audio(it)
                if 'dlg' in b:
                    for it in b['dlg']:
                        add_audio(it)
                if 'try' in b:
                    for it in b['try']:
                        add_audio(it)
                if 'table' in b:
                    # one recording per row, keyed to the Korean column only
                    rows = b['table']['rows']
                    cols = [korean_cell(r)[1] for r in rows]
                    kcol = max(set(cols), key=cols.count) if cols else 0
                    b['table']['kcol'] = kcol
                    b['table']['audios'] = []
                    b['table']['ko'] = []
                    for row in rows:
                        txt = ''
                        if kcol < len(row):
                            txt = ' '.join(HAN.findall(row[kcol]))
                        it = {'ko': txt}
                        add_audio(it)
                        b['table']['audios'].append(it.get('a'))
                        b['table']['ko'].append(txt)
        out[series] = {
            'title': 'Korean grammar, step by step' if series == 'grammar' else 'Korean skills, situation by situation',
            'lead': ('Thirty lessons in the order a beginner needs them, from the alphabet to what someone said.'
                     if series == 'grammar' else
                     'Forty-eight situations in the order a visitor meets them, from the first hello to the last goodbye.'),
            'unit': 'Lesson' if series == 'grammar' else 'Skill',
            'lessons': lessons,
        }

    os.makedirs('js', exist_ok=True)
    with open('js/guides-data.js', 'w', encoding='utf-8') as f:
        f.write('/* GENERATED FILE - edit data/grammar-*.json and data/skills-*.json, then run scripts/build-guides.py */\n')
        f.write('window.KFLASH_GUIDES = ')
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')

    with open('data/guides-audio.json', 'w', encoding='utf-8') as f:
        json.dump(audio, f, ensure_ascii=False, indent=0, sort_keys=True)

    print('grammar lessons: %d, skills lessons: %d' % (len(out['grammar']['lessons']), len(out['skills']['lessons'])))
    print('sentences: %(sentences)d, reused from the deck: %(reused)d, to record: %(new)d' % stats)

    if '--audio' not in sys.argv:
        return

    os.makedirs('assets/audio/guide', exist_ok=True)
    todo = [(k, t) for k, t in sorted(audio.items())
            if not os.path.exists('assets/audio/guide/%s.mp3' % k)]
    print('recording %d clips with %s' % (len(todo), VOICE))

    def render(item):
        k, text = item
        dst = 'assets/audio/guide/%s.mp3' % k
        for attempt in range(3):
            p = subprocess.run([os.path.expanduser('~/.local/bin/edge-tts'),
                                '--voice', VOICE, '--rate=' + RATE,
                                '--text', text, '--write-media', dst],
                               capture_output=True)
            if p.returncode == 0 and os.path.exists(dst) and os.path.getsize(dst) > 1000:
                return None
        return (k, text, p.stderr.decode()[-200:])

    bad = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=14) as pool:
        for i, res in enumerate(pool.map(render, todo), 1):
            if res:
                bad.append(res)
            if i % 50 == 0:
                print('  %d/%d' % (i, len(todo)), flush=True)
    for k, text, err in bad:
        print('  FAILED %s %r %s' % (k, text, err))
    total = sum(os.path.getsize(os.path.join('assets/audio/guide', f))
                for f in os.listdir('assets/audio/guide') if f.endswith('.mp3'))
    print('guide audio: %d files, %.1f MB' % (
        len([f for f in os.listdir('assets/audio/guide') if f.endswith('.mp3')]), total / 1e6))

if __name__ == '__main__':
    main()
