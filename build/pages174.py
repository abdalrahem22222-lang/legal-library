# -*- coding: utf-8 -*-
"""صفحة كل مادة في ملف الجريدة الرسمية لـ١٧٤/٢٠٢٥: بحث نصي بأول كلمات المادة بعد شيل المسافات."""
import json, re, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

t = open('/tmp/oj174.txt', encoding='utf-8', errors='replace').read()
pages = t.split(chr(12))
flat = [C.norm(p) for p in pages]
print('pages:', len(pages))

d = json.load(open('content/laws/crim-procedure-2025.json', encoding='utf-8'))
arts = {a['n']: a for a in d['articles']}
for n in (10, 15, 85, 154, 332, 546):
    txt = C.norm(arts[n]['text'])[:80]
    hits = [i + 1 for i, f in enumerate(flat) if txt and txt in f]
    if not hits:
        hits = [i + 1 for i, f in enumerate(flat) if txt[:40] in f]
    print('مادة', n, '→ صفحات', hits[:5])
