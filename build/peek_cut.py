import json, sys
cases = [('commerce-law', 467), ('commerce-law', 254), ('commerce-law', 191), ('civil-code', 88),
         ('civil-code', 1149), ('crim-procedure', 13), ('ps-proc-2000', 79), ('crim-procedure', 10)]
for law, n in cases:
    c = json.load(open('content/laws/%s.json' % law))
    a = [x for x in c['articles'] if x['n'] == n][0]
    print('=' * 20, law, n, len(a['text']))
    print(a['text'])
