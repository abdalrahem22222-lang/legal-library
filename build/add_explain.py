# -*- coding: utf-8 -*-
"""Merge explanation batches into the published explain maps in assets/js/laws-data.js.
Only the explain object of each affected law is rewritten; the rest of the file is untouched."""
import json, re, sys, os
ROOT='/downloads/ll'
P=os.path.join(ROOT,'assets/js/laws-data.js')
s=open(P,encoding='utf-8').read()

def block_span(s, doc):
    m=re.search(r'window\.LAW_DATA\["%s"\]\s*=\s*\{' % re.escape(doc), s)
    if not m: raise SystemExit('doc not found: '+doc)
    start=m.end()-1; depth=0; i=start
    while i<len(s):
        if s[i]=='{': depth+=1
        elif s[i]=='}':
            depth-=1
            if depth==0: return start,i
        i+=1
    raise SystemExit('unbalanced')

def obj_span(s, start, end, key):
    j=s.find('"%s"'%key, start, end)
    if j<0: return None
    k=s.find('{', j); depth=0; i=k
    while i<end:
        if s[i]=='{': depth+=1
        elif s[i]=='}':
            depth-=1
            if depth==0: return k,i
        i+=1
    return None

total_added=0
for path in sys.argv[1:]:
    batch=json.load(open(path,encoding='utf-8'))
    for doc, entries in batch.items():
        a,b=block_span(s,doc)
        sp=obj_span(s,a,b,'explain')
        if not sp: raise SystemExit('no explain map in '+doc)
        k,e=sp
        cur=json.loads(s[k:e+1])
        added=0
        for art,txt in entries.items():
            if str(art) not in cur:
                cur[str(art)]=txt; added+=1
        new=json.dumps(cur, ensure_ascii=False, separators=(',',':'))
        s=s[:k]+new+s[e+1:]
        total_added+=added
        print('%s: +%d (now %d)' % (doc, added, len(cur)))
open(P,'w',encoding='utf-8').write(s)
print('total added', total_added)
