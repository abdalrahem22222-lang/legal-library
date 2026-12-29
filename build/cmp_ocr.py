# -*- coding: utf-8 -*-
"""مقارنة موادنا المتبقية بنص OCR لصفحات الجريدة — على مستوى الكلمات.

طبقة OCR بتغلط في حروف متفرقة، فالمقارنة الحرفية المتصلة بتفشل دايمًا. هنا بنقيس نسبة
كلمات نصنا اللي موجودة في كلمات الصفحة. ده ترتيب أولويات بس — الحكم النهائي صورة الصفحة.
الاستخدام: python3 build/cmp_ocr.py [--words]
"""
import json, os, re, sys

ROOT = '/downloads/ll'
OCR = '/tmp/ocr174'
MAP = str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه'})


def words(s):
    s = (s or '').replace('\u0640', '')
    for c in '\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069':
        s = s.replace(c, '')
    s = re.sub('[\u064B-\u0652\u0670\u06D6-\u06ED]', '', s)
    s = s.translate(MAP)
    s = re.sub('[^\u0621-\u064a0-9]+', ' ', s)
    return s.split()


idx = json.load(open(ROOT + '/build/oj174-pageindex.json', encoding='utf-8'))
d = json.load(open(ROOT + '/content/laws/crim-procedure-2025.json', encoding='utf-8'))

pages = {}
for f in sorted(os.listdir(OCR)):
    if f.endswith('.txt'):
        txt = open(os.path.join(OCR, f), encoding='utf-8', errors='replace').read()
        pages[int(f[1:4])] = ''.join(words(txt))

rows = []
for a in d['articles']:
    if a.get('level') == 'both':
        continue
    got = idx.get(str(a['n']))
    p = got[0] if got else None
    W = words(a['text'])
    best, bestp, miss = -1.0, None, []
    if p:
        for q in range(p - 1, p + 3):
            S = pages.get(q)
            if not S:
                continue
            missing = [w for w in W if w not in S]
            cov = 1 - len(missing) / max(1, len(W))
            if cov > best:
                best, bestp, miss = cov, q, missing
    rows.append((a['n'], round(best, 3), bestp, len(W), miss))

rows.sort(key=lambda x: x[1])
print('مواد متبقية:', len(rows))
for lo, hi, name in ((-2, .7, 'أقل من ٠٫٧'), (.7, .85, '٠٫٧–٠٫٨٥'), (.85, .95, '٠٫٨٥–٠٫٩٥'), (.95, 2, '≥ ٠٫٩٥')):
    print(name, sum(1 for r in rows if lo <= r[1] < hi))
print()
for n, cov, p, nw, miss in rows:
    print('م%d تغطية %s ص%s كلمات %d' % (n, cov, p, nw))
    if '--words' in sys.argv and cov < 0.95:
        print('   ناقص:', ' '.join(miss[:12]))
