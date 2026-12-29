import json, re
c = json.load(open('content/laws/companies-law.json'))
a = [x for x in c['articles'] if x['n'] == 184][0]
print('--- companies 184 (%d chars) ---' % len(a['text']))
print(a['text'][:1200])
print('...')
p = json.load(open('content/laws/crim-procedure.json'))
b = [x for x in p['articles'] if x['n'] == 44][0]
print('--- crim 44 ---')
print(repr(b['text']))
