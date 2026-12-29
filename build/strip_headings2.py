# -*- coding: utf-8 -*-
"""نسخة مصححة: بتشيل بلوك العنوان كله (مش آخر سطر بس) اللي التصق بآخر نص المادة."""
import json, glob, os, re

HEADLINE = re.compile(r'^\s*(?:\(\s*)?(الباب|الكتاب|الفصل|الفرع|القسم|الجزء|البند)\b')
TERM = set('.،؛:)١٢٣٤٥٦٧٨٩٠')


def headingish(s):
    s = s.strip()
    return bool(s) and len(s) < 70 and not s.endswith('.')


def strip_idx(t):
    lines = t.split('\n')
    # آخر سطر فيه نص
    e = None
    for i in range(len(lines) - 1, -1, -1):
        if lines[i].strip():
            e = i
            break
    if e is None or not headingish(lines[e]):
        return None
    start = e
    for i in range(e - 1, -1, -1):
        s = lines[i].strip()
        if not s:
            continue
        if headingish(s):
            start = i
        else:
            break
    tail = [l for l in lines[start:] if l.strip()]
    if not any(HEADLINE.match(l) for l in tail):
        return None
    pre = [l for l in lines[:start] if l.strip()]
    if not (pre and pre[-1].strip()[-1] in TERM):
        return None
    return start


log = []
for f in sorted(glob.glob('content/laws/*.json')):
    if f.endswith('.summaries.json'):
        continue
    c = json.load(open(f, encoding='utf-8'))
    k = 0
    for a in c['articles']:
        t = a.get('text') or ''
        i = strip_idx(t)
        if i:
            removed = '\n'.join(l for l in t.split('\n')[i:] if l.strip())
            log.append(dict(law=c['id'], n=a['n'], removed=removed))
            a['text'] = '\n'.join(t.split('\n')[:i]).rstrip()
            k += 1
    if k:
        with open(f, 'w', encoding='utf-8') as fh:
            json.dump(c, fh, ensure_ascii=False, indent=1)
            fh.write('\n')
        print(os.path.basename(f), k)
with open('build/strip_headings2.log.json', 'w', encoding='utf-8') as fh:
    json.dump(log, fh, ensure_ascii=False, indent=1)
print('TOTAL', len(log))
