import json, io, re

arts = json.load(open('/tmp/sc_articles.json'))
AR = '٠١٢٣٤٥٦٧٨٩'
def ar(n):
    return str(n).translate(str.maketrans('0123456789', AR))

def tidy(t):
    t = re.sub(r'\[\d+\]', '', t)
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'\n\s*\n+', '\n\n', t)
    return t.strip()

out = []
counts = {}
for a in arts:
    n = a['n']
    counts[n] = counts.get(n, 0) + 1
    k = counts[n]
    label = ''
    aid = 'a%d' % n
    if a['suffix'] or k > 1:
        if k == 1:
            label = ar(n) + ' مكررًا'
            aid = 'a%d-r' % n
        else:
            label = ar(n) + ' مكررًا ثانيًا'
            aid = 'a%d-r2' % n
    out.append({
        'n': n,
        'text': tidy(a['text']),
        'note': '',
        'level': 'current',
        'aid': aid,
        'label': label,
    })

doc = json.load(io.open('/downloads/ll/content/laws/state-council.json', encoding='utf-8'))
doc['articles'] = out
doc['meta']['counts'] = {'articles': len(out)}
io.open('/downloads/ll/content/laws/state-council.json', 'w', encoding='utf-8').write(
    json.dumps(doc, ensure_ascii=False, indent=1))
print('articles', len(out))
print('labelled', [(a['n'], a['aid'], a['label']) for a in out if a['label']])
print('counts by number >1:', {k: v for k, v in counts.items() if v > 1})
