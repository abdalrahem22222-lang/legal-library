# -*- coding: utf-8 -*-
"""تحليل فروق قانون ٧١ مقابل lawhub: كلمات ناقصة/زايدة لكل مادة تحت ٠٫٩٩."""
import json, re, difflib, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

HARAKAT = re.compile('[\u064B-\u0652\u0670\u06D6-\u06ED]')


def words(s):
    s = (s or '').replace('\u0640', '')
    for c in '\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069':
        s = s.replace(c, '')
    s = HARAKAT.sub('', s)
    s = s.translate(str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه'}))
    s = s.replace('لا', 'ال')
    s = re.sub('[^\u0621-\u064a0-9A-Za-z]+', ' ', s)
    return s.split()


d = json.load(open('content/laws/law-71-1946.json', encoding='utf-8'))
segs = C.segments(open('build/sources/law-71-1946-lawhub.txt', encoding='utf-8').read())
byn = {}
for n, b in segs:
    byn.setdefault(n, []).append(b)

rows = []
for a in d['articles']:
    A = C.norm(a['text'])
    best, bestb = 0.0, ''
    for cand in range(a['n'] - 2, a['n'] + 3):
        for b in byn.get(cand, []):
            r = difflib.SequenceMatcher(None, A, C.norm(b)).ratio()
            if r > best:
                best, bestb = r, b
    if best >= 0.9999:
        continue
    wa, wb = words(a['text']), words(bestb)
    miss = [w for w in wa if w not in wb]
    extra = [w for w in wb if w not in wa]
    rows.append((a['n'], round(best, 3), miss[:5], extra[:5]))

print('تحت ١٫٠:', len(rows))
for r in rows:
    print(' م%s %s | ناقص: %s | زايد: %s' % (r[0], r[1], r[2], r[3]))
