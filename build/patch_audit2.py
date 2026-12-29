# -*- coding: utf-8 -*-
"""حكم صف القانون في مصفوفة الأوديت: عدّ المواد + مستوى التحقق الفعلي، مش كلمة «مطابق» لوحدها."""
p = 'build/make_audit.py'
s = open(p, encoding='utf-8').read()

old = """    issuance = int(d['meta'].get('issuanceArticles') or 0)
    total = active + repealed + issuance"""
new = """    issuance = int(d['meta'].get('issuanceArticles') or 0)
    total = active + repealed + issuance
    # مستوى التحقق الفعلي من عدّ المواد — الحكم بيتكتب على أساسه
    _lv = {}
    for _a in d.get('articles') or []:
        _k = _a.get('level') or 'current'
        _lv[_k] = _lv.get(_k, 0) + 1
    _both = _lv.get('both', 0)
    _all = sum(_lv.values()) or 1
    if _both == 0:
        lv_note = ' · النص: نسخة واحدة (المقابلة لم تكتمل)'
    elif _both == _all:
        lv_note = ' · النص: مقابَل على نسخ منشورة'
    else:
        lv_note = ' · النص: مقابَل جزئيًا (%d من %d مادة)' % (_both, _all)"""
assert old in s
s = s.replace(old, new, 1)

old2 = """        elif abs(diff) <= 7: verdict, cls = 'فارق صغير %d — غالبًا مواد إصدار' % abs(diff), 'warn'"""
new2 = """        elif abs(diff) <= 7: verdict, cls = 'فارق صغير %d — غالبًا مواد إصدار' % abs(diff), 'warn'"""
assert old2 in s

# نضيف ملاحظة المستوى لكل حكم عدّ سليم
old3 = """    for rg in ranges:"""
new3 = """    if cls in ('ok', 'warn') and ref is not None:
        verdict = verdict + lv_note
    for rg in ranges:"""
assert old3 in s
s = s.replace(old3, new3, 1)
open(p, 'w', encoding='utf-8').write(s)
print('audit verdict now carries the verification level')
