# -*- coding: utf-8 -*-
"""عينة عشوائية (بذرة ثابتة) من المواد المعلَّمة «both» في ١٧٤/٢٠٢٥:
كل مادة لازم تطابق مقطعها في lawhub بنسبة ١٫٠ بالكامل، وأي مادة فيها فرق ترجع مستواها فورًا."""
import json, random, difflib, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

p = 'content/laws/crim-procedure-2025.json'
d = json.load(open(p, encoding='utf-8'))
both = [a for a in d['articles'] if a.get('level') == 'both']
segs = C.segments(open('/tmp/lh174.txt', encoding='utf-8').read())
byn = {}
for n, b in segs:
    byn.setdefault(n, []).append(b)

random.seed(20261215)
sample = random.sample(both, min(20, len(both)))
demoted = []
rows = []
for a in sample:
    A = C.norm(a['text'])
    cands = byn.get(a['n']) or []
    best = 0.0
    bestb = ''
    for b in cands:
        r = difflib.SequenceMatcher(None, A, C.norm(b)).ratio()
        if r > best:
            best, bestb = r, b
    rows.append((a['n'], round(best, 4)))
    if best < 0.9999:
        a['level'] = 'current'
        demoted.append((a['n'], round(best, 4)))

print('sample size:', len(sample))
print('all ratios:', rows)
print('demoted:', demoted if demoted else 'مفيش — كل العينة ١٫٠')
if demoted:
    json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('law json updated after demotion')
