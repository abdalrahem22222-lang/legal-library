import json, io
s = json.load(io.open('/downloads/ll/content/laws/companies-law.summaries.json', encoding='utf-8'))['summaries']
ks = [k for k in s if not k.isdigit()]
print('non-numeric keys:', ks[:12])
d = json.load(io.open('/downloads/ll/content/laws/companies-law.json', encoding='utf-8'))
print('labelled:', [(a['n'], a.get('label'), a.get('aid')) for a in d['articles'] if a.get('label')][:6])
