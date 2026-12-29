import json
c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
print('=== CIVIL 127-158 ===')
for a in [x for x in c['articles'] if 127 <= x['n'] <= 158]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:360])
l = json.load(open('content/laws/labor-law-2025.json', encoding='utf-8'))
print('=== LABOR 53-84 ===')
for a in [x for x in l['articles'] if 53 <= x['n'] <= 84]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:340])
