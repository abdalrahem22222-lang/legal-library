import json
c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
print('=== CIVIL 97-126 ===')
for a in [x for x in c['articles'] if 97 <= x['n'] <= 126]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:400])
l = json.load(open('content/laws/labor-law-2025.json', encoding='utf-8'))
print('=== LABOR 25-52 ===')
for a in [x for x in l['articles'] if 25 <= x['n'] <= 52]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:380])
