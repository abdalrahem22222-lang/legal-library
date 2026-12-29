# -*- coding: utf-8 -*-
"""مقارنة تقريبية: نص كل مادة عندنا × نص نفس المادة في طبقة الجريدة (build/oj174-segments.json).

طبقة نص الجريدة فيها حروف مكرّرة وألفات مزوّدة، فبنشيل الألفات ونضغط التكرار من الطرفين.
النتيجة للترتيب بس — الحكم النهائي صورة الصفحة.
الاستخدام: python3 build/cmp174.py [--all] [--diffs]
"""
import json, re, difflib, sys

MAP = str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه'})


def fuzzy(s):
    s = (s or '').replace('\u0640', '')
    for c in '\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069':
        s = s.replace(c, '')
    s = re.sub('[\u064B-\u0652\u0670\u06D6-\u06ED]', '', s)
    s = s.translate(MAP)
    s = re.sub('[^\u0621-\u064a0-9A-Za-z]+', '', s)
    s = s.replace('ا', '')
    s = re.sub('(.)\\1+', r'\1', s)
    return s


d = json.load(open('content/laws/crim-procedure-2025.json', encoding='utf-8'))
segs = json.load(open('build/oj174-segments.json', encoding='utf-8'))
by = {int(k): v for k, v in segs.items()}

rows = []
for a in d['articles']:
    if a.get('level') == 'both' and '--all' not in sys.argv:
        continue
    A = fuzzy(a['text'])
    best, bestb, bestn = 0.0, '', None
    for cand in range(a['n'] - 1, a['n'] + 2):
        for b in by.get(cand, []):
            r = difflib.SequenceMatcher(None, A, fuzzy(b)).ratio()
            if r > best:
                best, bestb, bestn = r, b, cand
    rows.append((a['n'], round(best, 4), bestn, a['text'], bestb))

rows.sort(key=lambda x: x[1])
print('عدد المواد:', len(rows))
for lo, hi, name in ((0, .90, 'أقل من ٠٫٩٠'), (.90, .97, '٠٫٩٠–٠٫٩٧'), (.97, .995, '٠٫٩٧–٠٫٩٩٥'), (.995, 2, '≥ ٠٫٩٩٥')):
    print(name, sum(1 for r in rows if lo <= r[1] < hi))
print()
for n, r, bn, ours, theirs in rows:
    print('م%d %s%s' % (n, r, '' if bn == n else ' (أقرب مقطع م%s)' % bn))
    if '--diffs' in sys.argv and r < 0.995:
        A, B = fuzzy(ours), fuzzy(theirs)
        sm = difflib.SequenceMatcher(None, A, B)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag != 'equal':
                print('    %s: عندنا «%s» | الجريدة «%s»' % (tag, A[i1:i2], B[j1:j2]))
