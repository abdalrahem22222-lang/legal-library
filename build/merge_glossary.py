"""دمج دفعة مصطلحات في content/glossary.json مع تحقّق: المادة موجودة ومقابَلة، والمصطلح مش مكرر."""
import json, sys, glob

D = json.load(open('build/laws_data.json', encoding='utf-8'))
ART = {}
for lid, d in D.items():
    for a in d['articles']:
        ART[(lid, a[5])] = a

g = json.load(open('content/glossary.json', encoding='utf-8'))
UPD = json.load(open('content/glossary-updates.json', encoding='utf-8')) if __import__('os').path.exists('content/glossary-updates.json') else {}
upd_n = 0
for e in g:
    u = UPD.get(e['term'])
    if not u: continue
    for aid in u['articles']:
        a = ART.get((u['law'], aid))
        if a is None or a[3] not in ('both', 'current'):
            sys.exit('update target not verified: %s -> %s/%s' % (e['term'], u['law'], aid))
    e['law'] = u['law']; e['articles'] = u['articles']; e['definition'] = u['definition']
    upd_n += 1
print('entries updated to current law:', upd_n)
have = {e['term'] for e in g}
added, bad = 0, []
for f in sorted(glob.glob('content/glossary-batch*.json')):
    for e in json.load(open(f, encoding='utf-8')):
        if e['term'] in have:
            continue
        if not e.get('definition', '').strip() or not e.get('category'):
            bad.append((e.get('term'), 'missing definition/category')); continue
        ok = True
        for aid in e.get('articles') or []:
            a = ART.get((e['law'], aid))
            if a is None:
                bad.append((e['term'], 'article not found: %s/%s' % (e['law'], aid))); ok = False; break
            if a[3] not in ('both', 'current'):
                bad.append((e['term'], 'article not verified: %s' % aid)); ok = False; break
        if not ok:
            continue
        g.append(e); have.add(e['term']); added += 1
if bad:
    print('REJECTED:'); [print('  ', t, '->', why) for t, why in bad]
    sys.exit(1)
g.sort(key=lambda e: (e['category'], e['term']))
json.dump(g, open('content/glossary.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('glossary total', len(g), '| added', added)
