# -*- coding: utf-8 -*-
import os
os.chdir('/downloads/ll')
p = 'build/make_faculty_subjects.py'
s = open(p, encoding='utf-8').read()

old = """FAC_NOTE = {"""
new = """# صفحة المصدر لكل فرقة في كلية القاهرة (المراجع أكد إن كل صفحة فيها مواد فرقتها)
SRC_OVERRIDE = {
    ('cairo-law', 1): 'https://www.law.cu.edu.eg/ebooksArOne',
    ('cairo-law', 2): 'https://www.law.cu.edu.eg/ebooksArTwo',
    ('cairo-law', 3): 'https://www.law.cu.edu.eg/ebooksArThree',
    ('cairo-law', 4): 'https://www.law.cu.edu.eg/ebooksArFour',
}
FAC_NOTE = {"""
assert old in s
s = s.replace(old, new, 1)

old2 = """    publish = 'review' if fid in HOLD else 'published'"""
new2 = """    for y in yrs:
        key = (fid, y['year'])
        if key in SRC_OVERRIDE:
            y['sourceUrl'] = SRC_OVERRIDE[key]
            y['sourceNote'] = ''
    publish = 'review' if fid in HOLD else 'published'"""
assert old2 in s
s = s.replace(old2, new2, 1)
open(p, 'w', encoding='utf-8').write(s)
print('patched cairo per-year sources')
