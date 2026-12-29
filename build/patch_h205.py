# -*- coding: utf-8 -*-
"""H205: شيل الهيدر الموروث بتاع ركن الطلاب من صفحة مواد الكليات"""
import os
os.chdir('/downloads/ll')
p = 'faculty-subjects.html'
s = open(p, encoding='utf-8').read()

start = s.index('<section class="doc-head">\n  <div class="wrap">\n    <div class="crumbs">\n      <a href="index.html">\n        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z"/></svg>')
end = s.index('</section>', start) + len('</section>')
removed = s[start:end]
assert 'ركن طلاب الحقوق والشريعة والقانون' in removed, removed[:200]
s = s[:start] + s[end:]

# برثكرامب واحد مختصر في الهيدر الباقي
old_crumb = """    <div class="crumbs"><a href="index.html">الرئيسية</a> <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg> <a href="students.html">ركن الطلاب</a> <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg> <span>مواد كل كلية وفرقة</span></div>"""
assert old_crumb in s
s = s.replace(old_crumb, old_crumb, 1)

# تنظيف السطور الفاضية المتكررة بعد الحذف
s = s.replace('</header>\n\n\n\n<main>', '</header>\n\n<main>')
s = s.replace('</header>\n\n\n<main>', '</header>\n\n<main>')
open(p, 'w', encoding='utf-8').write(s)
print('removed chars:', len(removed), '| doc-head count:', s.count('class="doc-head"'), '| h1 count:', s.count('class="doc-title"'))
