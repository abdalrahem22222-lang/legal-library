# -*- coding: utf-8 -*-
import io, os
os.chdir('/downloads/ll')
p = 'build/fs-render.js'
s = open(p, encoding='utf-8').read()
s = s.replace("""(s.code ? ' <span class="cat-note">(كود ' + esc(ar(s.code)) + ')</span>' : '')""",
              """(s.code && s.code !== '—' ? ' <span class="cat-note">(كود ' + esc(ar(s.code)) + ')</span>' : '')""")
s = s.replace("""(s.hours ? '<span class="cat-note">الساعات: </span>' + esc(ar(s.hours))""",
              """((s.hours && s.hours !== '—') ? '<span class="cat-note">الساعات: </span>' + esc(ar(s.hours))""")
open(p, 'w', encoding='utf-8').write(s)

h = 'faculty-subjects.html'
html = open(h, encoding='utf-8').read()
start = html.index('<script>\n(function () {\n  var D =')
end = html.index('</script>', start)
html = html[:start] + '<script>\n' + open(p, encoding='utf-8').read() + html[end:]
open(h, 'w', encoding='utf-8').write(html)
print('respliced; legacy in html:', 'fac.legacy' in html, '| code guard:', "s.code !== '—'" in html)
