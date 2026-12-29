import json
c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
print('=== CIVIL 159-186 ===')
for a in [x for x in c['articles'] if 159 <= x['n'] <= 186]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:330])
l = json.load(open('content/laws/labor-law-2025.json', encoding='utf-8'))
print('=== LABOR 85-114 ===')
for a in [x for x in l['articles'] if 85 <= x['n'] <= 114]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:330])
