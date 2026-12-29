# -*- coding: utf-8 -*-
"""اطبع نص مواد بالقانون: python3 build/art.py <law-id> <num> [num...]"""
import json, sys, re
law = sys.argv[1]
d = json.load(open('content/laws/%s.json' % law, encoding='utf-8'))
arts = d['articles']
def norm(n):
    return re.sub(r'[٠-٩]', lambda m: str(ord(m.group()) - 0x0660), str(n)).strip()
want = [norm(x) for x in sys.argv[2:]]
for a in arts:
    if norm(a.get('num', a.get('number', ''))) in want:
        print('--- مادة', a.get('num', a.get('number')), '| keys', list(a.keys()))
        print((a.get('text') or '')[:900])
