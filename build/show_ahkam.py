import json
d = json.load(open('/tmp/sc2.json'))
for it in d:
    if 'أحكام' in it['url']:
        print(it['text'][:2500])
