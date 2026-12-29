import json, io
d = json.load(io.open('/downloads/ll/content/laws/state-council.json', encoding='utf-8'))
ns = [a['n'] for a in d['articles']]
uniq = set(ns)
print('missing numbers:', [i for i in range(1, 130) if i not in uniq])
print('duplicated:', sorted({n for n in uniq if ns.count(n) > 1}))
print('total articles:', len(d['articles']), 'unique:', len(uniq))
for a in d['articles']:
    if a['n'] == 77:
        print('77 exists:', a['aid'], a['text'][:80])
