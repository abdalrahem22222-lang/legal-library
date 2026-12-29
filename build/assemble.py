#!/usr/bin/env python3
"""يجمع ملف المحتوى من نتيجة الاستخراج + بيانات القانون.
الاستخدام: assemble.py <law-id> <spec.json>
spec: {doc:{...}, meta:{...}}
"""
import sys, json, re

law_id, spec_path = sys.argv[1], sys.argv[2]
spec = json.load(open(spec_path, encoding='utf-8'))
ext = json.load(open(f'/tmp/{law_id}-extracted.json', encoding='utf-8'))

arts, rep = [], []
for a in ext['articles']:
    t = a['text'].strip()
    first = t.split('\n\n')[0].strip()
    if re.match(r'^ملغاة', first) or re.match(r'^قضي بعدم دستوريتها', first) or re.match(r'^ألغيت', first):
        rep.append({'n': a['n'], 'text': '', 'note': t})
        continue
    o = {'n': a['n'], 'text': t, 'note': '', 'level': a['level']}
    if a['dup']:
        o['aid'] = 'a%d-r' % a['n']
        o['dup'] = True
    arts.append(o)

data = {
    'id': law_id,
    'doc': spec['doc'],
    'meta': spec['meta'],
    'articles': arts,
    'repealed': rep,
}
json.dump(data, open(f'/downloads/legal-library/content/laws/{law_id}.json', 'w', encoding='utf-8'),
          ensure_ascii=False, indent=1)
c = json.load(open('/downloads/legal-library/content/content.json', encoding='utf-8'))
if law_id not in c['laws']:
    c['laws'].append(law_id)
json.dump(c, open('/downloads/legal-library/content/content.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
lv = {l: sum(1 for a in arts if a['level'] == l) for l in ('both', 'current', 'check')}
print(f'{law_id}: articles={len(arts)} repealed={len(rep)} levels={lv} issuance_skipped={len(ext["issuance"])}')
