import json, io
d = json.load(io.open('/downloads/ll/content/laws/state-council.json', encoding='utf-8'))
s = json.load(io.open('/downloads/ll/content/laws/state-council.summaries.json', encoding='utf-8'))['summaries']
need = []
for a in d['articles']:
    key = a['aid'] if a['aid'] != 'a%d' % a['n'] else str(a['n'])
    if key not in s and str(a['n']) not in s:
        need.append((a['n'], a['aid']))
print('missing summaries:', need)
print('articles', len(d['articles']), 'summaries', len(s))
