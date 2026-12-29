import json, re
D = json.load(open('build/laws_data.json', encoding='utf-8'))
PAT = re.compile(r'(?:^|[\n.])\s*(?:[(١-٩)\d]\s*[-)]?\s*)?([\u0621-\u064A][\u0621-\u064A\s]{2,40}?)\s+(هو|هي)\s+([^.\n]{15,240})')
rows = []
for lid, d in D.items():
    for a in d['articles']:
        if a[3] not in ('both', 'current'): continue
        for m in PAT.finditer(a[1] or ''):
            subj = re.sub(r'\s+', ' ', m.group(1)).strip()
            if len(subj.split()) > 5 or len(subj) < 4: continue
            rows.append((subj, lid, a[0], a[5], (m.group(2) + ' ' + m.group(3)).strip()))
seen=set(); out=[]
for r in rows:
    k=(r[0],r[1])
    if k in seen: continue
    seen.add(k); out.append(r)
print('raw', len(out))
for r in out[:40]:
    print('###', r[0], '|', r[1], 'م', r[2], '|', r[3])
    print('   ', r[4][:190])
