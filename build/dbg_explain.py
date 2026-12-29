import json
s = open('assets/js/laws-data.js', encoding='utf-8').read()
i = s.find('window.LAW_DATA["companies-law"]')
j = s.find('"explain"', i)
print(s[j:j + 300])
d = json.load(open('content/laws/companies-law.summaries.json', encoding='utf-8'))
print(list(d.keys()), len(d['summaries']))
