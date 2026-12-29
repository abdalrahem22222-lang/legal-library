# -*- coding: utf-8 -*-
"""طباعة نص مقطع من طبقة نص الجريدة لمادة معينة، جنب نصنا، للمقارنة بالعين."""
import json, sys, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

d = json.load(open('content/laws/crim-procedure-2025.json', encoding='utf-8'))
ours = {a['n']: a['text'] for a in d['articles']}
segs = C.segments(open('/tmp/oj174.txt', encoding='utf-8', errors='replace').read())
byn = {}
for n, b in segs:
    byn.setdefault(n, []).append(b)

for n in [int(x) for x in sys.argv[1:]]:
    print('===== م%d — نصنا' % n)
    print(ours.get(n, '')[:1200])
    print('----- الجريدة (طبقة النص)')
    for b in byn.get(n, ['(مفيش مقطع)']):
        print(b[:1200])
    print()
