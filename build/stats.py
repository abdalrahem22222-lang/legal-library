import json, glob, os

tot = {'both': 0, 'current': 0, 'auto': 0, 'check': 0}
rows = []
for f in sorted(glob.glob('content/laws/*.json')):
    b = os.path.basename(f)[:-5]
    if b.endswith('.summaries'):
        continue
    c = json.load(open(f, encoding='utf-8'))
    from collections import Counter
    cnt = Counter(a['level'] for a in c['articles'])
    for k in tot:
        tot[k] += cnt.get(k, 0)
    s = os.path.join('content/laws', b + '.summaries.json')
    ex = len(json.load(open(s, encoding='utf-8'))['summaries']) if os.path.exists(s) else 0
    rows.append((b, len(c['articles']), cnt.get('both', 0), cnt.get('current', 0), cnt.get('auto', 0), cnt.get('check', 0), ex))
for r in rows:
    print('%-22s %5d  both %4d  current %3d  auto %3d  check %3d  summaries %3d' % r)
print('TOTAL', tot, 'articles', sum(r[1] for r in rows), 'summaries', sum(r[6] for r in rows))
print('flagged total:', tot['auto'] + tot['check'])
