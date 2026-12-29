# -*- coding: utf-8 -*-
"""H210: توصيل صفحة نموذج العمق بالبناء + لينك من صفحة الطلبة + جارد الموبايل"""
import os
os.chdir('/downloads/ll')

# 1) build.mjs: توليد بيانات وصفحة العمق قبل مزامنة الصفحات
b = 'build/build.mjs'
m = open(b, encoding='utf-8').read()
anchor = "/* بيانات مواد الكليات: بتتولد من content/faculty-subjects.json (ناتج build/make_faculty_subjects.py) */"
hook = """/* صفحة نموذج العمق: بيانات + صفحة (الگارد جوه make_deep.py بيفشل لو أي مادة مش موجودة) */
{
  execFileSync('python3', [path.join(ROOT, 'build', 'make_deep.py')], { encoding: 'utf8' });
  execFileSync('python3', [path.join(ROOT, 'build', 'make_deep_page.py')], { encoding: 'utf8' });
  const dp = JSON.parse(rd('content/deep.json'));
  const blocks = dp.entries.reduce((n, e) => n + (e.blocks || []).length, 0);
  console.log('deep model: ' + dp.entries.length + ' مدخل | ' + blocks + ' قسم بعمق كامل');
}

"""
assert anchor in m
m = m.replace(anchor, hook + anchor, 1)
open(b, 'w', encoding='utf-8').write(m)

# 2) جارد الموبايل: ضيف الصفحة
c = 'build/check_mobile.py'
s = open(c, encoding='utf-8').read()
s = s.replace("'forms.html', 'procedures.html', 'students.html', 'services.html', 'document.html?id=crim-procedure-2025',",
              "'forms.html', 'procedures.html', 'students.html', 'services.html', 'document.html?id=crim-procedure-2025',\n    'deep.html', 'deep.html?id=tort-claim', 'faculty-subjects.html',")
open(c, 'w', encoding='utf-8').write(s)

# 3) كارت لينك في صفحة الطلبة
st = 'students.html'
h = open(st, encoding='utf-8').read()
if 'deep.html' not in h:
    old = """<div><b>مواد كليتك وفرقتك:</b>"""
    new = """<div><b>نموذج العمق:</b> شوف شكل المادة الكاملة (معنى النص، امتى تستخدمه، اللي بيحصل في المحكمة، المواد المرتبطة، الغلطات الشائعة، مثال) وقسم كامل بنفس المعيار. <a href="deep.html">افتح صفحة نموذج العمق</a>.</div>
      <div><b>مواد كليتك وفرقتك:</b>"""
    assert old in h
    h = h.replace(old, new, 1)
    open(st, 'w', encoding='utf-8').write(h)
print('hooked')
