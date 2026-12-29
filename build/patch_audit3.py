# -*- coding: utf-8 -*-
"""حكم صف القانون في الأوديت = عدّ المواد + مستوى التحقق الفعلي (articles هنا صفوف مصفوفة)."""
p = 'build/make_audit.py'
s = open(p, encoding='utf-8').read()

old = """    for _a in d.get('articles') or []:
        _k = (_a.get('level') if isinstance(_a, dict) else 'current') or 'current'
        _lv[_k] = _lv.get(_k, 0) + 1"""
new = """    for _a in d.get('articles') or []:
        if isinstance(_a, dict):
            _k = _a.get('level') or 'current'
        elif isinstance(_a, (list, tuple)) and len(_a) > 3:
            _k = _a[3] or 'current'
        else:
            _k = 'current'
        _lv[_k] = _lv.get(_k, 0) + 1"""
assert old in s
s = s.replace(old, new, 1)

old2 = """        elif diff < 0: verdict, cls = 'ناقص %d' % -diff, 'bad'
        else: verdict, cls = 'عندنا زيادة %d' % diff, 'warn'
"""
new2 = """        elif diff < 0: verdict, cls = 'ناقص %d' % -diff, 'bad'
        else: verdict, cls = 'عندنا زيادة %d' % diff, 'warn'
    if ref is not None:
        verdict = verdict + lv_note
"""
assert old2 in s
s = s.replace(old2, new2, 1)
open(p, 'w', encoding='utf-8').write(s)
print('audit verdict carries the level')
