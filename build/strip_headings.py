# -*- coding: utf-8 -*-
"""يشيل عناوين الأبواب والفصول اللي التصقت بآخر نص المادة أثناء الاستخراج.
مش نص قانوني، فإزالته ما بتغيّرش النص. بيسجل كل حالة في build/strip_headings.log.json."""
import json, glob, os, re

HEADLINE = re.compile(r'^\s*(?:\(\s*)?(الباب|الكتاب|الفصل|الفرع|القسم|الجزء|البند)\b')
TERM = set('.،؛:)١٢٣٤٥٦٧٨٩٠')


def strip_idx(t):
    lines = t.split('\n')
    for i in range(len(lines) - 1, 0, -1):
        tail = [l for l in lines[i:] if l.strip()]
        if not tail:
            continue
        if not all(len(l.strip()) < 70 and not l.strip().endswith('.') for l in tail):
            return None
        if not any(HEADLINE.match(l) for l in tail):
            continue
        pre = [l for l in lines[:i] if l.strip()]
        if pre and pre[-1].strip()[-1] in TERM:
            return i
    return None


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
with open('build/strip_headings.log.json', 'w', encoding='utf-8') as fh:
    json.dump(log, fh, ensure_ascii=False, indent=1)
print('TOTAL', len(log))
