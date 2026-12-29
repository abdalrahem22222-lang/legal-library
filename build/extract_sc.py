import json, re, io

d = json.load(open('/tmp/sc2.json'))
order = ['القسم_القضائي', 'قسما_الفتوى_و_التشريع', 'أحكام_عامة', 'في_نظام_أعضاء_مجلس_الدولة', 'الوظائف_الادارية_والكتابية']
pages = {it['url'].split('/')[-1]: (it.get('text') or '') for it in d}

AR = '٠١٢٣٤٥٦٧٨٩'
def to_ar(n):
    return str(n).translate(str.maketrans('0123456789', AR))

def clean(t):
    t = re.sub(r'\[\d+\]', '', t)
    t = re.sub(r'\n{3,}', '\n\n', t)
    return t.strip()

arts = []
for page in order:
    txt = pages.get(page, '')
    if not txt:
        continue
    # split on headings "### مادة X" or "مادة X :" style
    parts = re.split(r'\n#{2,4}\s*مادة\s+([^\n]+)\n', '\n' + txt)
    if len(parts) == 1:
        # inline style: "مادة 1 :" at line start
        parts = re.split(r'\nمادة\s*\(?([٠-٩0-9]+)\)?\s*[:：]', '\n' + txt)
    for i in range(1, len(parts), 2):
        label = parts[i].strip()
        body = clean(parts[i + 1] if i + 1 < len(parts) else '')
        m = re.match(r'^([٠-٩0-9]+)\s*(.*)$', label)
        if not m:
            continue
        num = int(m.group(1).translate(str.maketrans(AR, '0123456789')))
        suffix = m.group(2).strip()
        body = re.sub(r'^[:：]\s*', '', body).strip()
        if not body:
            continue
        arts.append({'n': num, 'suffix': suffix, 'text': body, 'page': page})

print('extracted', len(arts))
from collections import Counter
c = Counter(a['n'] for a in arts)
dups = {k: v for k, v in c.items() if v > 1}
print('numbers', min(c), max(c), 'unique', len(c), 'dups', sorted(dups.items())[:20])
suff = [a for a in arts if a['suffix']]
print('with suffix', len(suff), [ (a['n'], a['suffix']) for a in suff][:12])
json.dump(arts, io.open('/tmp/sc_articles.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
