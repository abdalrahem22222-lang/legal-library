import json, re
D = json.load(open('build/laws_data.json', encoding='utf-8'))
PATS = [
 re.compile(r'(?:^|[\n.])\s*([\u0621-\u064A][\u0621-\u064A\s]{3,45}?)\s+(?:يُعد|يعد|يعتبر|تعد|تعتبر)\s+([^.\n]{20,200})'),
 re.compile(r'(?:^|[\n.])\s*(?:يُقصد|يقصد|المقصود)\s+(?:ب|بـ)?\s*([\u0621-\u064A][\u0621-\u064A\s]{3,35}?)\s+([^.\n]{20,200})'),
]
rows=[]
for lid,d in D.items():
    for a in d['articles']:
        if a[3] not in ('both','current'): continue
        for p in PATS:
            for m in p.finditer(a[1] or ''):
                subj=re.sub(r'\s+',' ',m.group(1)).strip()
                if len(subj.split())>6 or len(subj)<4: continue
                rows.append((subj,lid,a[0],a[5],re.sub(r'\s+',' ',m.group(0)).strip()[:220]))
seen=set(); out=[]
for r in rows:
    k=(r[0],r[1])
    if k in seen: continue
    seen.add(k); out.append(r)
print('found', len(out))
for r in out[:34]:
    print('###', r[0], '|', r[1], 'م', r[2], '|', r[3]); print('   ', r[4][:180])
