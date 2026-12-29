# -*- coding: utf-8 -*-
"""مقابلة باقي مواد ١٧٤/٢٠٢٥ على نسخة lawhub: كل مادة تطابق مقطعها بالكامل (١٫٠) تترقّى،
واللي فيها فرق تفضل على مستواها."""
import json, difflib, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

p = 'content/laws/crim-procedure-2025.json'
d = json.load(open(p, encoding='utf-8'))
segs = C.segments(open('/tmp/lh174.txt', encoding='utf-8').read())
byn = {}
for n, b in segs:
    byn.setdefault(n, []).append(b)

promoted, near, far = [], [], []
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
    elif best >= 0.90:
        near.append((a['n'], round(best, 4)))
    else:
        far.append((a['n'], round(best, 4)))

json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
lv = {}
for a in d['articles']:
    lv[a.get('level') or 'current'] = lv.get(a.get('level') or 'current', 0) + 1
print('promoted now:', len(promoted))
print('levels:', lv)
print('near 0.90-0.99:', len(near), near[:12])
print('far <0.90:', len(far), far[:12])
