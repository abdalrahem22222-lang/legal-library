import io, glob, re

# ---------- welcome contents list: honest sizes ----------
p = 'index.html'
s = io.open(p, encoding='utf-8').read()
start = s.index('        <ul class="welcome-list">')
end = s.index('        </ul>', start) + len('        </ul>')
new_list = """        <ul class="welcome-list">
          <li><a href="laws.html">القوانين <span>١٣ قانوناً · ٤٨١٣ مادة بنصوصها</span></a></li>
          <li><a href="summaries.html">شروح القوانين <span>٤٠١٥ شرحاً مرتباً على أرقام المواد</span></a></li>
          <li><a href="search.html?cat=constitution">الدستور <span>٢٥٤ مادة · ١١١ شرحاً · نسخة ٢٠١٩</span></a></li>
          <li><a href="cases.html">أنواع القضايا <span>١٦ نوعاً مربوطاً بمواد القوانين</span></a></li>
          <li><a href="forms.html">الصيغ والعقود <span>١٢ صيغة قابلة للتعديل</span></a></li>
          <li><a href="procedures.html">الإجراءات والأوراق <span>٨ إجراءات بخطواتها وأوراقها</span></a></li>
          <li><a href="students.html">ركن الطلاب <span>ملخصات وأسئلة وتفكيك للمواد</span></a></li>
          <li><a href="books.html">الكتب والمراجع <span>٦ كتب ببياناتها وفهارسها</span></a></li>
          <li><a href="memos.html">المذكرات والقضايا <span>٦ هياكل تدريبية</span></a></li>
          <li><a href="references.html">مراجع المحامين <span>٨ مراجع في ٣ مجموعات</span></a></li>
        </ul>"""
s = s[:start] + new_list + s[end:]
io.open(p, 'w', encoding='utf-8').write(s)
print('welcome list updated')

# ---------- footer: drop the three empty sections, add summaries ----------
pages = [f for f in sorted(glob.glob('*.html')) if f not in ('admin.html', 'guide.html', '_frame.html')]
drop = ['          <li><a href="search.html?cat=decrees">قرارات جمهورية</a></li>\n',
        '          <li><a href="search.html?cat=judgments">أحكام المحاكم</a></li>\n',
        '          <li><a href="search.html?cat=doctrine">آراء فقهية</a></li>\n']
for f in pages:
    t = io.open(f, encoding='utf-8').read()
    before = t
    for d in drop:
        t = t.replace(d, '')
    t = t.replace('          <li><a href="search.html?cat=laws">القوانين واللوائح</a></li>\n',
                  '          <li><a href="search.html?cat=laws">القوانين واللوائح</a></li>\n'
                  '          <li><a href="summaries.html">شروح القوانين</a></li>\n')
    t = t.replace('<span>النصوص الرسمية تُنقل من الجريدة الرسمية عند الإطلاق.</span>',
                  '<span>مستوى التحقق ومصدر كل نص مبيّن مع المادة.</span>')
    if t != before:
        io.open(f, 'w', encoding='utf-8').write(t)
print('footer links updated on', len(pages), 'pages')
