# -*- coding: utf-8 -*-
"""ترقية المواد اللي قوبلت بالعين على صورة الجريدة الرسمية (١٧٤/٢٠٢٥) لمستوى «مقابَل على نسخ منشورة — لا فروق في المتن».

القايمة دي مش بتتكتب باليد في الكود: كل مادة هنا اتقرأت بالعين على صفحتها في صورة الجريدة،
والنص المخزن طابق الصورة كلمة بكلمة. أرقام الصفحات بتتجاب من فهرس نص الجريدة
(build/oj174-pageindex.json). أي مادة مش في القايمة تفضل على مستواها.
الاستخدام: python3 build/promote_visual.py
"""
import json

VERIFIED = [9, 10, 14, 15, 16, 17, 21, 36, 40, 44, 46,
            48, 55, 57, 68, 78, 81, 84, 85, 94, 109, 114,
            115, 116, 117, 121, 122, 123, 124, 126, 144, 146, 147,
            153, 154, 158, 160, 162, 164, 172, 179, 184, 194, 197,
            198, 206, 209, 211, 220, 228, 230, 231, 232, 237, 243,
            247, 252, 259, 299, 309, 324, 329, 332, 335, 341, 361,
            363, 369, 373, 379, 380, 384, 387, 411, 412, 415, 416,
            417, 422, 431, 436, 437, 439, 440, 446, 460, 475, 489,
            505, 507, 519, 521, 529, 531, 533, 546]

idx = json.load(open('build/oj174-pageindex.json', encoding='utf-8'))
p = 'content/laws/crim-procedure-2025.json'
d = json.load(open(p, encoding='utf-8'))

pages = {}
missing = []
for n in VERIFIED:
    got = idx.get(str(n)) or idx.get(n)
    if not got:
        missing.append(n)
        continue
    pages[n] = got[0]
if missing:
    raise SystemExit('مفيش صفحة في الفهرس للمواد: %s' % missing)

changed = []
for a in d['articles']:
    if a['n'] not in pages:
        continue
    if a.get('level') == 'both':
        continue
    changed.append((a['n'], a.get('level') or 'current', pages[a['n']]))
    a['level'] = 'both'
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
json.dump({'law': '174/2025', 'verified': {str(k): v for k, v in sorted(pages.items())}},
          open('build/visual174.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

lv = {}
for a in d['articles']:
    k = a.get('level') or 'current'
    lv[k] = lv.get(k, 0) + 1
print('قوبلت بالعين:', len(pages), sorted(pages.items()))
print('اتغيرت:', len(changed))
for c in changed:
    print('  م%s  من %s  (ص%s)' % c)
print('المستويات بعد الترقية:', lv)
