# -*- coding: utf-8 -*-
"""خريطة أدق: أرقام المواد اللي على كل صفحة من ملف الجريدة (١٧٤/٢٠٢٥) عن طريق علامة «مادة (N)»."""
import json, re, importlib.util

spec = importlib.util.spec_from_file_location('collate', 'build/collate.py')
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

t = open('/tmp/oj174.txt', encoding='utf-8', errors='replace').read()
pages = t.split(chr(12))
print('pages:', len(pages))

def nums_on(page):
    p = page
    for c in '\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069':
        p = p.replace(c, '')
    p = re.sub('[\u0660-\u0669]', lambda m: str(ord(m.group()) - 0x0660), p)
    out = set()
    for m in re.finditer('\u0645\u0627\u062f\u0629', p):
        seg = p[max(0, m.start() - 8):m.end() + 12]
        for d in re.findall(r'\d{1,3}', seg):
            out.add(int(d))
    return out

page_nums = {i + 1: nums_on(p) for i, p in enumerate(pages)}
d = json.load(open('content/laws/crim-procedure-2025.json', encoding='utf-8'))
todo = [a['n'] for a in d['articles'] if a.get('level') != 'both']
mapping = {}
missing = []
for n in todo:
    hit = [pg for pg, ns in page_nums.items() if n in ns]
    if hit:
        mapping.setdefault(min(hit), []).append(n)
    else:
        missing.append(n)
pages_sorted = sorted(mapping)
print('مواد متبقية:', len(todo), '| صفحات:', len(pages_sorted), '| مش لاقية:', len(missing))
print(pages_sorted)
print('مش لاقية:', missing)
json.dump({'mapping': {str(k): sorted(v) for k, v in mapping.items()}, 'missing': missing},
          open('build/law174-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
