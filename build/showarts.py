# -*- coding: utf-8 -*-
"""طباعة نصوص مواد محددة للمقارنة بالعين."""
import json, sys

d = json.load(open('content/laws/crim-procedure-2025.json', encoding='utf-8'))
a = {x['n']: x for x in d['articles']}
for n in [int(x) for x in sys.argv[1:]]:
    print('== م%d' % n)
    print(a[n]['text'])
    print()
