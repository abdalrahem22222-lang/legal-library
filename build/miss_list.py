import json,sys,re
law=sys.argv[1]
d=json.load(open('content/laws/%s.json'%law,encoding='utf-8'))
try:
    s=json.load(open('content/laws/%s.summaries.json'%law,encoding='utf-8'))
except Exception:
    s={'summaries':{},'flags':{}}
S=s.get('summaries',{}); F=s.get('flags',{})
miss=[]
for a in d['articles']:
    n=str(a['n']); aid=str(a.get('aid') or '')
    if n in S or aid in S or n in F or aid in F: continue
    miss.append([a['n'],aid,a['text']])
json.dump(miss,open('/tmp/miss_%s.json'%law,'w',encoding='utf-8'),ensure_ascii=False)
print(law,'articles',len(d['articles']),'summaries',len(S),'flags',len(F),'missing',len(miss))
