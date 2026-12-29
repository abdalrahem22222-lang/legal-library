# -*- coding: utf-8 -*-
"""ينقل المواد التي ليس في المصدر إلا كلمة «ملغاة» من قائمة المواد إلى قائمة الملغاة،
فلا تُعرض مادة قائمة نصها كلمة إلغاء، ولا يُطلب لها سؤال."""
import json, io, glob, os, re, shutil

PAT = re.compile(r'^مُ?لغا[هة]\.?\s*(\([٠-٩0-9]+\))?$')
backup = '/tmp/laws_pre_repealed'
os.makedirs(backup, exist_ok=True)
moved_total = 0
for f in sorted(glob.glob('content/laws/*.json')):
    if f.endswith('.summaries.json'):
        continue
    shutil.copy(f, os.path.join(backup, os.path.basename(f)))
    d = json.load(io.open(f, encoding='utf-8'))
    keep, moved = [], []
    for a in d.get('articles', []):
        t = (a.get('text') or '').strip()
        if PAT.match(t):
            moved.append(a)
        else:
            keep.append(a)
    if not moved:
        continue
    rep = d.setdefault('repealed', [])
    for a in moved:
        note = t = (a.get('text') or '').strip()
        if a.get('note'):
            note = note + '\n\n' + a['note']
        rep.append({'n': a.get('n'), 'text': '', 'note': note,
                    'label': a.get('label') or '', 'aid': a.get('aid') or ('r' + str(a.get('n')))})
        for k in (a.get('aid'), str(a.get('n'))):
            if k and (d.get('summaries') or {}).pop(k, None) is not None:
                pass
    rep.sort(key=lambda r: (r.get('n') is None, r.get('n')))
    d['articles'] = keep
    d.setdefault('meta', {})['repealed_only_entries'] = len(moved)
    io.open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1))
    print(os.path.basename(f)[:-5], 'moved to repealed:', len(moved), [a.get('n') for a in moved])
    moved_total += len(moved)
print('total moved:', moved_total)
