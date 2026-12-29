import json
c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
r = sorted(x['n'] for x in c['repealed'])
print('repealed n:', r)
print('54-80 in repealed:', [n for n in r if 54 <= n <= 80])
print('meta.repealed:', json.dumps(c['meta'].get('repealed'), ensure_ascii=False)[:700])
print('gaps:', c['meta'].get('gaps'))
print('counts:', c['meta'].get('counts'))
