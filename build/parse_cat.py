import json, re, io

d = json.load(open('/tmp/cat.json'))
t = d[0]['text']
lines = [l.strip() for l in t.split('\n') if l.strip()]
pat = re.compile(r'^(.*?)\s*رقم\s*(\d+)\s*لسنة\s*(\d{4})\s*$')
pat2 = re.compile(r'^(دستور .*?)\s*لسنة\s*(\d{4})\s*$')
items = []
for i, l in enumerate(lines):
    m = pat.match(l)
    if m:
        area = lines[i + 1] if i + 1 < len(lines) else ''
        mats = ''
        for j in range(i + 1, min(i + 4, len(lines))):
            mm = re.search(r'المواد:\s*(\d+)', lines[j])
            if mm:
                mats = mm.group(1)
                break
        items.append({'name': m.group(1).strip(), 'num': m.group(2), 'year': m.group(3),
                      'area': area if len(area) < 20 else '', 'articles': mats})
        continue
    m2 = pat2.match(l)
    if m2:
        area = lines[i + 1] if i + 1 < len(lines) else ''
        mats = ''
        for j in range(i + 1, min(i + 4, len(lines))):
            mm = re.search(r'المواد:\s*(\d+)', lines[j])
            if mm:
                mats = mm.group(1)
                break
        items.append({'name': m2.group(1).strip(), 'num': '', 'year': m2.group(2),
                      'area': area if len(area) < 20 else '', 'articles': mats})
print('parsed', len(items))
for it in items[:30]:
    print(it['year'], '|', it['num'], '|', it['area'], '|', it['articles'], '|', it['name'][:70])
json.dump(items, io.open('/tmp/cat_items.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
