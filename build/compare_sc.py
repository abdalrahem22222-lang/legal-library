import json, io, re, difflib

AR = '٠١٢٣٤٥٦٧٨٩'
def norm(t):
    t = re.sub(r'\[\d+\]', '', t or '')
    t = t.replace('ى', 'ي').replace('أ', 'ا').replace('إ', 'ا').replace('آ', 'ا').replace('ة', 'ه')
    t = re.sub(r'[^\u0621-\u064A0-9]+', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

doc = json.load(io.open('/downloads/ll/content/laws/state-council.json', encoding='utf-8'))
arts = doc['articles']
bynum = {}
for a in arts:
    bynum.setdefault(a['n'], []).append(a)

fah = {}
for line in io.open('/tmp/fah_all.jsonl', encoding='utf-8'):
    rec = json.loads(line)
    m = re.search(r'/(\d+)$', rec['url'])
    if not m:
        continue
    n = int(m.group(1))
    txt = rec.get('text') or ''
    # take the section after "النص الساري"
    i = txt.find('النص الساري')
    body = txt[i + len('النص الساري'):] if i >= 0 else txt
    j = body.find('منذ ')
    if j > 0:
        body = body[:j]
    fah[n] = body

matched, lowsim, missing = [], [], []
for a in arts:
    other = fah.get(a['n'])
    if not other:
        missing.append(a['n'])
        continue
    ratio = difflib.SequenceMatcher(None, norm(a['text']), norm(other)).ratio()
    if ratio >= 0.85:
        a['level'] = 'both'
        matched.append((a['n'], round(ratio, 2)))
    else:
        a['level'] = 'check'
        lowsim.append((a['n'], round(ratio, 2)))

doc['meta']['counts'] = {'articles': len(arts), 'both': len(matched), 'check': len(lowsim), 'current': len(arts) - len(matched) - len(lowsim)}
io.open('/downloads/ll/content/laws/state-council.json', 'w', encoding='utf-8').write(
    json.dumps(doc, ensure_ascii=False, indent=1))
print('total', len(arts), 'both', len(matched), 'check', len(lowsim), 'missing', len(missing))
print('low similarity articles:', lowsim[:25])
print('missing from second copy:', missing[:10])
