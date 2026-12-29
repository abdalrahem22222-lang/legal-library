import json
c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
print('=== CIVIL 81-96 ===')
for a in [x for x in c['articles'] if 81 <= x['n'] <= 96]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:380])
l = json.load(open('content/laws/labor-law-2025.json', encoding='utf-8'))
print('=== LABOR 2025 1-24 ===')
for a in [x for x in l['articles'] if 1 <= x['n'] <= 24]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:420])
