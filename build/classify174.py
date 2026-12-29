# -*- coding: utf-8 -*-
"""تصنيف فروق مواد ١٧٤/٢٠٢٥ المتبقية: فرق استخراج (أرقام/علامات مواد) ولا فرق حقيقي في المتن.
الترقية بس لو الفرق كله أرقام أو بقايا علامة ترقيم — أي كلمة مختلفة = المادة تفضل نازلة."""
import json, re, difflib, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

HARAKAT = re.compile('[\u064B-\u0652\u0670\u06D6-\u06ED]')
ARTIFACT = {'ال', 'و', 'الماده', 'والماده', 'ماده', 'الباب', 'الفصل'}


def words(s):
    s = (s or '').replace('\u0640', '')
    for c in '\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069':
        s = s.replace(c, '')
    s = HARAKAT.sub('', s)
    s = s.translate(str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه'}))
    s = s.replace('لا', 'ال')
    s = re.sub('[^\u0621-\u064a0-9A-Za-z]+', ' ', s)
    return s.split()


p = 'content/laws/crim-procedure-2025.json'
d = json.load(open(p, encoding='utf-8'))
segs = C.segments(open('/tmp/lh174.txt', encoding='utf-8').read())
byn = {}
for n, b in segs:
    byn.setdefault(n, []).append(b)

promoted, real, unclear = [], [], []
for a in d['articles']:
    if a.get('level') == 'both':
        continue
    A = C.norm(a['text'])
    best, bestb = 0.0, ''
    for cand in range(a['n'] - 2, a['n'] + 3):
        for b in byn.get(cand, []):
            r = difflib.SequenceMatcher(None, A, C.norm(b)).ratio()
            if r > best:
                best, bestb = r, b
    if best >= 0.9999:
        a['level'] = 'both'
        promoted.append(a['n'])
        continue
    if best < 0.90 or not bestb:
        unclear.append((a['n'], round(best, 3)))
        continue
    wa, wb = words(a['text']), words(bestb)
    miss = [w for w in wa if w not in wb]
    extra = [w for w in wb if w not in wa]
    bad_miss = [w for w in miss if not w.isdigit() and w not in ARTIFACT]
    bad_extra = [w for w in extra if not w.isdigit() and w not in ARTIFACT]
    if not bad_miss and not bad_extra:
        a['level'] = 'both'
        promoted.append(a['n'])
    else:
        real.append((a['n'], round(best, 3), bad_miss[:4], bad_extra[:4]))

json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
lv = {}
for a in d['articles']:
    k = a.get('level') or 'current'
    lv[k] = lv.get(k, 0) + 1
print('promoted:', len(promoted), promoted[:20])
print('levels:', lv)
print('فروق حقيقية:', len(real))
for r in real[:15]:
    print('  م%s %s ناقص:%s زايد:%s' % r)
print('غير واضح (<0.90):', len(unclear), unclear[:10])
