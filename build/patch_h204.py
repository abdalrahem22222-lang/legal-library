# -*- coding: utf-8 -*-
"""تصليحات H204: شيل صفوف المنوفية من الباندل + نص الصفحة الجديد + جارد"""
import os, re
os.chdir('/downloads/ll')

# 1) المولّد: الكليات الموقوفة (review) مبتطلعش مواد خالص
p = 'build/make_faculty_subjects.py'
s = open(p, encoding='utf-8').read()
old = """    for y in yrs:
        key = (fid, y['year'])"""
new = """    if fid in HOLD:
        yrs = []  # ممنوع أي مواد للكليات اللي لسه بتراجع تطلع في الباندل المنشور
    for y in yrs:
        key = (fid, y['year'])"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)

# 2) جارد في البناء: أي كلية review بمواد = فشل
b = 'build/build.mjs'
m = open(b, encoding='utf-8').read()
anchor = """  if (badUrls.length) {"""
guard = """  const leaked = fac.faculties.filter((f) => f.publishState === 'review' && (f.years || []).length);
  if (leaked.length) { console.error('faculty review guard: FAIL — كليات قيد المراجعة وموادها في الباندل: ' + leaked.map((f) => f.id).join(', ')); process.exit(1); }
  const json = JSON.stringify(fac);
  if (/menoufia-law"[^}]*subjects":\\[/.test(json)) { console.error('faculty review guard: FAIL — مواد المنوفية ظاهرة في JSON'); process.exit(1); }
  console.log('faculty review guard: ok (مفيش مواد لكليات قيد المراجعة في الباندل)');
  if (badUrls.length) {"""
assert anchor in m
m = m.replace(anchor, guard, 1)
open(b, 'w', encoding='utf-8').write(m)

# 3) نص الصفحة: مفيش وعد بكتب
f = 'faculty-subjects.html'
h = open(f, encoding='utf-8').read()
old3 = """<p class="doc-sub">اختار كليتك وفرقتك، تظهر مواد الفرقة وكتاب كل مادة لو معروف ومصدره. والمواد بتتعرض بس لما تكون الكلية ناشرة جدولها رسميًا.</p>"""
new3 = """<p class="doc-sub">اختار كليتك وفرقتك، تظهر مواد الفرقة بكودها وساعاتها. المواد مصدرها لائحة الكلية، وكتاب المادة هيظهر لما يكون فيه رابط رسمي شغال. والمواد بتتعرض بس لما تكون الكلية ناشرة جدولها رسميًا.</p>"""
assert old3 in h
h = h.replace(old3, new3, 1)
open(f, 'w', encoding='utf-8').write(h)

# 4) كارت صفحة الطلبة
st = 'students.html'
sh = open(st, encoding='utf-8').read()
old4 = """<div><b>مواد كليتك وفرقتك:</b> اختار الكلية والفرقة، وتظهر مواد الفرقة وكتاب كل مادة لو منشور رسميًا. <a href="faculty-subjects.html">افتح صفحة مواد الكليات</a>.</div>"""
new4 = """<div><b>مواد كليتك وفرقتك:</b> اختار الكلية والفرقة، وتظهر مواد الفرقة بكودها وساعاتها ومصدرها. <a href="faculty-subjects.html">افتح صفحة مواد الكليات</a>.</div>"""
assert old4 in sh
sh = sh.replace(old4, new4, 1)
open(st, 'w', encoding='utf-8').write(sh)
print('patched: hold rows stripped, guards, copy')
