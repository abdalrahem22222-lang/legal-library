import json
c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
ns = [a['n'] for a in c['articles']]
print([n for n in ns if 45 <= n <= 95])
print('total', len(ns), 'min', min(ns), 'max', max(ns))
print('types', set(type(n).__name__ for n in ns))
