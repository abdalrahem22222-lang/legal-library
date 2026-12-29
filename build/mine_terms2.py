"""اختيار أفضل مادة لكل مصطلح: تعريف صريح، ثم ظهور المصطلح في أول النص، ثم أقصر نص."""
import json, re
D = json.load(open('build/laws_data.json', encoding='utf-8'))
cands = json.load(open('build/glossary_candidates.json', encoding='utf-8'))
def norm(s):
    s = str(s or '')
    s = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', s)
    s = re.sub(r'[أإآٱ]', 'ا', s); s = re.sub(r'ى', 'ي', s); s = re.sub(r'ة', 'ه', s)
    s = re.sub(r'[٠-٩]', lambda m: str('٠١٢٣٤٥٦٧٨٩'.index(m.group(0))), s)
    return s
DEF = re.compile(r'(يقصد بالكلمات|يقصد ب|المقصود ب|تعني|يعني ب|يراد ب)')
out = []
for c in cands:
    t = norm(c['term']); best = None
    for lid, d in D.items():
        for a in d['articles']:
            if a[3] not in ('both', 'current'): continue
            nt = norm(a[1]); pos = nt.find(t)
            if pos < 0: continue
            score = 0
            if DEF.search(nt[:300]): score += 100
            if pos < 80: score += 40
            elif pos < 200: score += 20
            score += max(0, 30 - len(a[1]) / 100.0)
            if best is None or score > best[0]:
                best = (score, lid, a[0], a[5], a[3], a[1])
    if not best: continue
    out.append({'term': c['term'], 'law': best[1], 'n': best[2], 'aid': best[3], 'level': best[4],
                'score': round(best[0], 1), 'text': best[5]})
out.sort(key=lambda r: -r['score'])
json.dump(out, open('build/glossary_best.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('best', len(out))
print('top10', [(r['term'], r['law'], r['n'], r['score']) for r in out[:10]])
print('long texts >900:', sum(1 for r in out if len(r['text']) > 900))
