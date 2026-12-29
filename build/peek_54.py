import json
c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
for a in [x for x in c['articles'] if 54 <= x['n'] <= 72]:
    print('### %s [%s]' % (a['n'], a['level']))
    print(a['text'].replace('\n', ' ')[:430])
