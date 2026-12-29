# -*- coding: utf-8 -*-
"""aid فريد لكل مادة رقمها مكرر في قانون لسه من غير شروح. الترقيم بترتيب الملف."""
import json, collections, sys

LAWS = sys.argv[1:] or ['penal-code', 'crim-procedure', 'ps-1929', 'ps-proc-2000']
for lid in LAWS:
    p = f'content/laws/{lid}.json'
    c = json.load(open(p, encoding='utf-8'))
    cnt = collections.Counter(str(a['n']) for a in c['articles'])
    seen = collections.Counter()
    k2 = 0
    for a in c['articles']:
        n = str(a['n'])
        if cnt[n] <= 1:
            continue
        k = seen[n]
        a['aid'] = f'a{n}' if k == 0 else (f'a{n}-r' if k == 1 else f'a{n}-r{k}')
        seen[n] += 1
        k2 += 1
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(c, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    ids = [a.get('aid') or ('a' + str(a['n'])) for a in c['articles']]
    print(lid, 'assigned', k2, 'unique', len(set(ids)) == len(ids))
