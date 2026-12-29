# -*- coding: utf-8 -*-
"""خريطة: كل مادة فيها فرق في قانون ٧١ → رقم صفحة صورة الوقائع (بحسب أول كلماتها)."""
import json, re, difflib, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

t = open('/tmp/waqai.txt', encoding='utf-8', errors='replace').read()
for c in '\u200f\u200e\u202b\u202c':
    t = t.replace(c, '')
pages = t.split(chr(12))

d = json.load(open('content/laws/law-71-1946.json', encoding='utf-8'))
segs = C.segments(open('build/sources/law-71-1946-lawhub.txt', encoding='utf-8').read())
byn = {}
for n, b in segs:
    byn.setdefault(n, []).append(b)

out = []
for a in d['articles']:
    A = C.norm(a['text'])
    best = 0.0
    for cand in range(a['n'] - 2, a['n'] + 3):
        for b in byn.get(cand, []):
            r = difflib.SequenceMatcher(None, A, C.norm(b)).ratio()
            best = max(best, r)
    if best >= 0.9999:
        continue
    # صفحة الوقائع: أعلى تشابه بين نص المادة وأي صفحة
    probe = ' '.join((a['text'] or '').split()[:8])
    pb = C.norm(probe)[:60]
    page_best = (0, None)
    for i, p in enumerate(pages):
        r = difflib.SequenceMatcher(None, pb, C.norm(p)[:4000]).ratio()
        if r > page_best[0]:
            page_best = (r, i + 1)
    out.append({'n': a['n'], 'ratio_lawhub': round(best, 3), 'page': page_best[1], 'page_score': round(page_best[0], 3)})

json.dump(out, open('build/law71-diff-map.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('مواد فيها فرق:', len(out))
for r in out:
    print(' م%s | lawhub %s | صفحة %s' % (r['n'], r['ratio_lawhub'], r['page']))
