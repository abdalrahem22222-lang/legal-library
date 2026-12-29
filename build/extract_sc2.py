import json, re, io

d = json.load(open('/tmp/sc2.json'))
order = ['القسم_القضائي', 'قسما_الفتوى_و_التشريع', 'أحكام_عامة', 'في_نظام_أعضاء_مجلس_الدولة', 'الوظائف_الادارية_والكتابية']
pages = {it['url'].split('/')[-1]: (it.get('text') or '') for it in d}
AR = '٠١٢٣٤٥٦٧٨٩'

def to_int(s):
    return int(s.translate(str.maketrans(AR, '0123456789')))

def clean(t):
    t = re.sub(r'\[\d+\]', '', t)
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'\n\s*\n+', '\n\n', t)
    return t.strip()

arts = []
for page in order:
    txt = pages.get(page, '')
    if not txt:
        continue
    parts = re.split(r'\n#{2,4}\s*مادة\s+([^\n]+)\n', '\n' + txt)
    chunks = []
    if len(parts) == 1:
        parts = re.split(r'\nمادة\s*\(?([٠-٩0-9]+)\)?\s*[:：]', '\n' + txt)
    for i in range(1, len(parts), 2):
        chunks.append((parts[i].strip(), parts[i + 1] if i + 1 < len(parts) else ''))

    for label, body in chunks:
        m = re.match(r'^([٠-٩0-9]+)\s*(.*)$', label)
        if not m:
            continue
        base_n = to_int(m.group(1))
        suffix = m.group(2).strip()
        # split embedded "مادة N:" inside the body
        sub = re.split(r'\s+مادة\s*([٠-٩0-9]+)\s*مكرر\s*[:：]|\s+مادة\s*([٠-٩0-9]+)\s*[:：]', body)
        # sub alternates: text, num_dup, num_plain, text, ...
        cur_n, cur_suffix, cur_text = base_n, suffix, sub[0]
        def push(n, sfx, t):
            t = clean(t)
            t = re.sub(r'^[:：]\s*', '', t).strip()
            if t:
                arts.append({'n': n, 'suffix': sfx, 'text': t, 'page': page})
        i = 1
        while i < len(sub):
            push(cur_n, cur_suffix, cur_text)
            if sub[i]:
                cur_n, cur_suffix, cur_text = to_int(sub[i]), 'مكرر', sub[i + 2] if i + 2 < len(sub) else ''
            else:
                cur_n, cur_suffix, cur_text = to_int(sub[i + 1]), '', sub[i + 2] if i + 2 < len(sub) else ''
            i += 3
        push(cur_n, cur_suffix, cur_text)

ns = [a['n'] for a in arts]
print('extracted', len(arts))
print('missing:', [i for i in range(1, 130) if i not in set(ns)])
print('dups:', sorted({n for n in set(ns) if ns.count(n) > 1}))
json.dump(arts, io.open('/tmp/sc_articles.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
