import json, re, io

d = json.load(open('/tmp/cat.json'))
t = d[0]['text']
flat = re.sub(r'\s+', ' ', t)
items = []
seen = set()
for m in re.finditer(r'(قانون [^٠-٩]{4,90}?|دستور [^٠-٩]{4,90}?)\s*رقم\s*(\d{1,4})\s*لسنة\s*(\d{4})', flat):
    name = re.sub(r'\s+', ' ', m.group(1)).strip(' -–')
    num, year = m.group(2), m.group(3)
    if not name.startswith(('قانون', 'دستور')):
        continue
    tail = flat[m.end():m.end() + 120]
    area = ''
    for a in ['دستوري', 'مدني', 'جنائي', 'تجاري', 'إداري', 'عمل', 'أحوال شخصية', 'مرافعات', 'ضرائب', 'اقتصادي', 'دولي']:
        if tail.startswith(a) or (' ' + a) in tail[:40]:
            area = a
            break
    mats = re.search(r'المواد:\s*(\d+)', tail)
    key = (name, num, year)
    if key in seen:
        continue
    seen.add(key)
    items.append({'name': name, 'num': num, 'year': year, 'area': area,
                  'articles': mats.group(1) if mats else ''})
print('parsed', len(items))
for it in items[:25]:
    print(it['year'], '|', it['num'], '|', it['area'], '|', it['articles'], '|', it['name'][:70])
json.dump(items, io.open('/tmp/cat_items.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
