import json, re
D = json.load(open('build/laws_data.json', encoding='utf-8'))
B = json.load(open('build/glossary_best.json', encoding='utf-8'))
g = {e['term'] for e in json.load(open('content/glossary.json', encoding='utf-8'))}
def norm(s):
    s = str(s or '')
    s = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', s)
    s = re.sub(r'[أإآٱ]', 'ا', s); s = re.sub(r'ى', 'ي', s); s = re.sub(r'ة', 'ه', s)
    return s
hits = []
for c in B:
    if c['term'] in g: continue
    t = norm(c['term'])
    pats = [re.compile(re.escape(t) + r'\s*(هو|هي|عباره عن)'), re.compile(r'(يقصد ب|المقصود ب)\s*' + re.escape(t))]
    for lid, d in D.items():
        for a in d['articles']:
            if a[3] not in ('both', 'current'): continue
            nt = norm(a[1])
            for p in pats:
                if p.search(nt):
                    hits.append((c['term'], lid, a[0], a[5], re.sub(r'\s+', ' ', a[1])[:240]))
                    break
seen=set(); out=[]
for h in hits:
    if h[0] in seen: continue
    seen.add(h[0]); out.append(h)
print('explicit definitions found:', len(out))
for h in out:
    print('###', h[0], '|', h[1], 'م', h[2], '|', h[3]); print('   ', h[4])
