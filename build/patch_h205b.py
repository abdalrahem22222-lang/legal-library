# -*- coding: utf-8 -*-
"""H205b: تخفيف تكرار «الساعات:» في جدول الديسكتوب + لقطات"""
import os
os.chdir('/downloads/ll')
p = 'build/fs-render.js'
s = open(p, encoding='utf-8').read()
s = s.replace("""((s.hours && s.hours !== '—') ? '<span class="cat-note">الساعات: </span>' + esc(ar(s.hours))""",
              """((s.hours && s.hours !== '—') ? '<span class="cat-note h-lbl">الساعات: </span>' + esc(ar(s.hours))""")
open(p, 'w', encoding='utf-8').write(s)

h = 'faculty-subjects.html'
html = open(h, encoding='utf-8').read()
start = html.index('<script>\n(function () {\n  var D =')
end = html.index('</script>', start)
html = html[:start] + '<script>\n' + open(p, encoding='utf-8').read() + html[end:]

style = """<style>
  /* على الشاشات الواسعة العمود نفسه عنوانه «الساعات»، فمش محتاجين اللافتة جوه الخلية */
  @media (min-width: 720px) { .m-table .h-lbl { display: none; } }
</style>
</head>"""
assert '</head>' in html
html = html.replace('</head>', style, 1)
open(h, 'w', encoding='utf-8').write(html)
print('ok h-lbl + style')
