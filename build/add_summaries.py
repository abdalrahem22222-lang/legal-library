# -*- coding: utf-8 -*-
"""Merge explanation batches into content/laws/<doc>.summaries.json — the file the
build reads to generate the explain maps in assets/js/laws-data.js."""
import json, os, sys
ROOT='/downloads/ll'
total=0
for path in sys.argv[1:]:
    batch=json.load(open(path,encoding='utf-8'))
    for doc, entries in batch.items():
        p=os.path.join(ROOT,'content/laws/%s.summaries.json'%doc)
        d=json.load(open(p,encoding='utf-8'))
        s=d.setdefault('summaries',{})
        added=0
        for art,txt in entries.items():
            if str(art) not in s:
                s[str(art)]=txt; added+=1
        json.dump(d, open(p,'w',encoding='utf-8'), ensure_ascii=False, indent=1)
        total+=added
        print('%s: +%d (now %d)'%(doc,added,len(s)))
print('total added',total)
