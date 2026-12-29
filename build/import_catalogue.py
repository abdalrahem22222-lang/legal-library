# -*- coding: utf-8 -*-
"""يبني content/catalogue.json من الكتالوج الرئيسي (١٣١ تشريعاً) مع حالة كل قانون وحيازة المكتبة لنصه."""
import json, io, os

SRC = '/downloads/catalogue-egyptian-legislation-bd94bee2.json'
OUT = 'content/catalogue.json'
OURS = {  # معرّفات المكتبة -> معرّفات الكتالوج الرئيسي
    'civil-code': 'civil-code', 'civil-procedure': 'civil-proc', 'commerce-law': 'com-code',
    'companies-law': 'companies', 'constitution-2014': 'constitution', 'crim-procedure-2025': 'crim-proc-2025',
    'crim-procedure': 'crim-proc-1950', 'labor-law-2025': 'labour-2025', 'labor-law': 'labour-2003',
    'penal-code': 'penal', 'ps-1920': 'ps-1920', 'ps-1929': 'ps-1929', 'ps-proc-2000': 'family-proc',
    'state-council': 'state-council',
}
AR = '٠١٢٣٤٥٦٧٨٩'
def ar(n):
    return ''.join(AR[int(c)] if c.isdigit() else c for c in str(n)) if n is not None else ''

master = json.load(io.open(SRC, encoding='utf-8'))
rev = {v: k for k, v in OURS.items()}
held = {k for k in OURS if os.path.exists('content/laws/%s.json' % k)}

items = []
for e in master['entries']:
    mid = e['id']
    oid = rev.get(mid)
    items.append({
        'id': oid or '',
        'mid': mid,
        'name': e['name'],
        'num': ar(e.get('number')),
        'year': ar(e.get('year')),
        'cite': e.get('citation_ar', ''),
        'area': e.get('area', ''),
        'holds': bool(oid and oid in held),
        'status': e.get('status', ''),
        'replacing': e.get('replacing_law') or '',
        'notes': e.get('notes') or '',
        'source': e.get('source') or {},
    })

# أي قانون في المكتبة غير موجود في الكتالوج يُضاف من بياناته المحلية، فلا يختفي من السجل
known = {i['mid'] for i in items}
for lid in held:
    if lid in OURS and OURS[lid] in known:
        continue
    m = json.load(io.open('content/laws/%s.json' % lid, encoding='utf-8'))['meta']
    items.append({'id': lid, 'mid': lid, 'name': m.get('title', lid), 'num': '', 'year': '',
                  'cite': m.get('title', ''), 'area': 'أخرى', 'holds': True,
                  'status': m.get('status', ''), 'replacing': '', 'notes': '', 'source': {}})

meta = master['meta']
out = {
    'note': 'السجل يضم التشريعات الأساسية (الأكواد والقوانين الجامعة)، ولا يضم قوانين التعديل السنوية ولا قرارات الوزراء. وهو يعرض لكل قانون حالته: ساري، أو ملغى، أو مستبدل، أو صادر ولم يُعمل به بعد؛ ويبيّن ما تحتفظ المكتبة بنصه كاملاً.',
    'scope': meta.get('scope', ''),
    'generated': meta.get('generated_at', ''),
    'total': len(items),
    'held': sum(1 for i in items if i['holds']),
    'items': items,
}
io.open(OUT, 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
from collections import Counter
print('catalogue items:', len(items), 'held:', out['held'], Counter(i['status'] for i in items))
print('held ids:', sorted(i['id'] for i in items if i['holds']))
