# -*- coding: utf-8 -*-
import json, re

TERM = set('.،؛:)١٢٣٤٥٦٧٨٩٠۰۱۲۳۴۵۶۷۸۹')
HEADLINE = re.compile(r'^\s*(?:\(\s*)?(الباب|الكتاب|الفصل|الفرع|القسم|الجزء|البند)\b')
log = []


def headingish(s):
    s = s.strip()
    return bool(s) and len(s) < 70 and not s.endswith('.')


def tail_start(t):
    lines = t.split('\n')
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


def load(law):
    p = f'content/laws/{law}.json'
    return p, json.load(open(p, encoding='utf-8'))


def save(p, c):
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(c, fh, ensure_ascii=False, indent=1)
        fh.write('\n')


def art(c, n):
    return [a for a in c['articles'] if a['n'] == n][0]


for law in ('labor-law-2025',):
    p, c = load(law)
    k = 0
    for a in c['articles']:
        t = a.get('text') or ''
        i = tail_start(t)
        if i:
            removed = '\n'.join(l for l in t.split('\n')[i:] if l.strip())
            log.append(dict(law=law, n=a['n'], removed=removed, how='tail'))
            a['text'] = '\n'.join(t.split('\n')[:i]).rstrip()
            k += 1
    if k:
        save(p, c)
    print(law, 'tail fixes', k)

p, c = load('crim-procedure')
for n, keep_from in ((342, '(الفصل الرابع عشر)'), (490, 'الباب الرابع')):
    a = art(c, n)
    t = a['text']
    i = t.find(keep_from)
    if i > 0:
        block = t[i:]
        note = [l.strip() for l in block.split('\n') if 'ملغاة' in l]
        log.append(dict(law='crim-procedure', n=n, removed=block, how='tail-note'))
        a['text'] = t[:i].rstrip()
        if note:
            old = (a.get('note') or '').strip()
            a['note'] = (old + ' — ' if old else '') + ' '.join(note)
save(p, c)
print('crim-procedure fixed 2')

p, c = load('penal-code')
a = art(c, 224)
t = a['text']
first, rest = t.split('\n', 1)
if HEADLINE.match(first) and rest.strip():
    log.append(dict(law='penal-code', n=224, removed=first, how='head'))
    a['text'] = rest.strip()
    save(p, c)
    print('penal-code 224 fixed')

with open('build/fix_headings3.log.json', 'w', encoding='utf-8') as fh:
    json.dump(log, fh, ensure_ascii=False, indent=1)
print('TOTAL', len(log))
