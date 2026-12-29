# -*- coding: utf-8 -*-
"""ينقل هوامش المصدر (معدلة/مستبدلة/مضافة/ملغاة بالقانون رقم ...) من نص المادة
إلى حقل note، فالنص المعروض يبقى نص القانون بس، والهوامش تفضل ظاهرة كملاحظة."""
import json, glob, re, os

KEY = re.compile(r'^(?:\*\*\s*)?(معدلة|معدل|مستبدلة|مستبدل|مضافة|مضاف|ملغاة|ملغى|بالقانون\s+رقم|الفقرة\s|البند\s)')
SRC = re.compile(r'بالجريدة الرسمية|بالقانون\s+رقم|المنشور\s+بتاريخ')

log = []
for f in sorted(glob.glob('content/laws/*.json')):
    if f.endswith('.summaries.json'):
        continue
    c = json.load(open(f, encoding='utf-8'))
    k = 0
    for a in c['articles']:
        t = a.get('text') or ''
        lines = t.split('\n')
        keep, notes = [], []
        for l in lines:
            s = l.strip()
            if s and KEY.match(s) and SRC.search(s) and len(s) < 220 and not s.endswith('؟'):
                notes.append(s.lstrip('*').strip())
            else:
                keep.append(l)
        if notes:
            body = '\n'.join(keep).strip()
            if not body:
                continue  # ما ينفعش نفضّي المادة
            a['text'] = body
            old = (a.get('note') or '').strip()
            a['note'] = (old + ' — ' if old else '') + ' ؛ '.join(notes)
            log.append(dict(law=c['id'], n=a['n'], notes=notes))
            k += 1
    if k:
        with open(f, 'w', encoding='utf-8') as fh:
            json.dump(c, fh, ensure_ascii=False, indent=1)
            fh.write('\n')
        print(os.path.basename(f), k)
with open('build/move_notes.log.json', 'w', encoding='utf-8') as fh:
    json.dump(log, fh, ensure_ascii=False, indent=1)
print('TOTAL', len(log))
