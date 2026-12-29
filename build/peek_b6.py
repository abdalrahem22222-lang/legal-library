import json
c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
print('=== CIVIL 187-212 ===')
for a in [x for x in c['articles'] if 187 <= x['n'] <= 212]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:320])
l = json.load(open('content/laws/labor-law-2025.json', encoding='utf-8'))
print('=== LABOR 115-140 ===')
for a in [x for x in l['articles'] if 115 <= x['n'] <= 140]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:320])
