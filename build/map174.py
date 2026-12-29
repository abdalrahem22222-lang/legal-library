# -*- coding: utf-8 -*-
"""خريطة المواد المتبقية في ١٧٤/٢٠٢٥ → صفحات ملف الجريدة، عشان نقرا كل صفحة مرة واحدة."""
import json, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

t = open('/tmp/oj174.txt', encoding='utf-8', errors='replace').read()
pages = t.split(chr(12))
flat = [C.norm(p) for p in pages]

d = json.load(open('content/laws/crim-procedure-2025.json', encoding='utf-8'))
todo = [a for a in d['articles'] if a.get('level') != 'both']
print('مواد متبقية:', len(todo))

mapping = {}
unknown = []
for a in todo:
    txt = C.norm(a['text'])
    page = None
    for probe_len in (80, 60, 40):
        probe = txt[:probe_len]
        hits = [i + 1 for i, f in enumerate(flat) if probe and probe in f]
        if hits:
            page = hits[0]
            break
    if page is None:
        unknown.append(a['n'])
    else:
        mapping.setdefault(page, []).append(a['n'])

pages_sorted = sorted(mapping)
print('صفحات مطلوبة:', len(pages_sorted))
print(pages_sorted)
print('مواد مش لاقية صفحة:', unknown)
json.dump({'mapping': {str(k): v for k, v in mapping.items()}, 'unknown': unknown},
          open('build/law174-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for p in pages_sorted[:10]:
    print('ص', p, '→', mapping[p])
