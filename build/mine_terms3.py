"""اختيار المادة اللي بتتكلم عن المصطلح كموضوعها، مش أي مادة بتذكره."""
import json, re
D = json.load(open('build/laws_data.json', encoding='utf-8'))
B = json.load(open('build/glossary_best.json', encoding='utf-8'))
g = {e['term'] for e in json.load(open('content/glossary.json', encoding='utf-8'))}
def norm(s):
    s = str(s or '')
    s = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', s)
    s = re.sub(r'[أإآٱ]', 'ا', s); s = re.sub(r'ى', 'ي', s); s = re.sub(r'ة', 'ه', s)
    s = re.sub(r'[٠-٩]', lambda m: str('٠١٢٣٤٥٦٧٨٩'.index(m.group(0))), s)
    return s
DEF = re.compile(r'(يقصد ب|المقصود ب|هو |هي |يعد |يعتبر |تعني )')
out = []
for c in B:
    if c['term'] in g: continue
    t = norm(c['term']); best = None
    for lid, d in D.items():
        for a in d['articles']:
            if a[3] not in ('both', 'current'): continue
            nt = norm(a[1]); pos = nt.find(t)
            if pos < 0: continue
            cnt = nt.count(t)
            score = 0
            if pos < 40: score += 60
            elif pos < 120: score += 30
            score += min(cnt, 6) * 8
            if DEF.search(nt[:200]): score += 35
            score += max(0, 25 - len(a[1]) / 120.0)
            if best is None or score > best[0]:
                best = (score, lid, a[0], a[5], a[3], a[1], pos)
    if best:
        out.append({'term': c['term'], 'law': best[1], 'n': best[2], 'aid': best[3], 'level': best[4],
                    'score': round(best[0], 1), 'pos': best[6], 'text': best[5]})
out.sort(key=lambda r: -r['score'])
json.dump(out, open('build/glossary_best2.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('candidates', len(out))
for r in out[:24]:
    print('###', r['term'], '|', r['law'], 'م', r['n'], '|', r['aid'], '| pos', r['pos'])
    print(re.sub(r'\s+', ' ', r['text'])[:300])
