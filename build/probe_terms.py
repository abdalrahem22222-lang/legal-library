import json, re, sys
D = json.load(open('build/laws_data.json', encoding='utf-8'))
def norm(s):
    s = str(s or '')
    s = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', s); s = re.sub(r'[أإآٱ]', 'ا', s)
    s = re.sub(r'ى', 'ي', s); s = re.sub(r'ة', 'ه', s); return s
for term in sys.argv[1:]:
    t = norm(term); hits = []
    for lid, d in D.items():
        for a in d['articles']:
            if a[3] not in ('both', 'current'): continue
            if t in norm(a[1]): hits.append((len(a[1]), lid, a[0], a[5], re.sub(r'\s+', ' ', a[1])))
    hits.sort()
    print('=====', term, '| hits', len(hits))
    for h in hits[:2]:
        print('  --', h[1], 'م', h[2], h[3], 'len', h[0])
        print('    ', h[4][:230])
