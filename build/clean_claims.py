# -*- coding: utf-8 -*-
"""تنضيف نصوص المنهج من ادعاءات المقابلة القديمة في القوانين اللي مفيش فيها ولا مادة متقابلة."""
import json, glob

repl = [
    ('مقابَل على نسخ منشورة — لا فروق في المتن', 'نُقلت من نسخة منشورة واحدة'),
    ('مطابق على نسختين', 'نسخة واحدة'),
    ('قوبلت كل مادة نصًا مع نسخة الجريدة الرسمية', 'نُقلت المواد من نسخة منشورة'),
    ('معلَّم «مقابَل على نسخ منشورة — لا فروق في المتن»', 'معلَّم «نسخة واحدة»'),
]
changed = []
for f in sorted(glob.glob('content/laws/*.json')):
    if f.endswith('.summaries.json'):
        continue
    d = json.load(open(f, encoding='utf-8'))
    if any(a.get('level') == 'both' for a in d.get('articles', [])):
        continue
    m = d.get('meta') or {}
    touched = False
    for key in ('method', 'preamble', 'independent'):
        v = m.get(key)
        if isinstance(v, str):
            nv = v
            for a, b in repl:
                nv = nv.replace(a, b)
            if nv != v:
                m[key] = nv
                touched = True
    if touched:
        json.dump(d, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        changed.append(f.split('/')[-1])
print('cleaned method texts:', changed)
