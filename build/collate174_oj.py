# -*- coding: utf-8 -*-
"""مقارنة مواد ١٧٤/٢٠٢٥ المتبقية على نسخة الجريدة الرسمية (نص الـPDF، ١٤٠ صفحة)."""
import json, difflib, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

d = json.load(open('content/laws/crim-procedure-2025.json', encoding='utf-8'))
segs = C.segments(open('/tmp/oj174.txt', encoding='utf-8', errors='replace').read())
print('مقاطع الجريدة:', len(segs))
byn = {}
for n, b in segs:
    byn.setdefault(n, []).append(b)

exact, near, far = [], [], []
for a in d['articles']:
    if a.get('level') == 'both':
        continue
    A = C.norm(a['text'])
    best = 0.0
    for cand in range(a['n'] - 2, a['n'] + 3):
        for b in byn.get(cand, []):
            best = max(best, difflib.SequenceMatcher(None, A, C.norm(b)).ratio())
    if best >= 0.9999:
        exact.append(a['n'])
    elif best >= 0.90:
        near.append((a['n'], round(best, 3)))
    else:
        far.append((a['n'], round(best, 3)))

print('مطابق تمامًا على الجريدة:', len(exact), exact[:25])
print('قريب ٠٫٩٠–٠٫٩٩:', len(near), near[:15])
print('بعيد:', len(far), far[:15])
