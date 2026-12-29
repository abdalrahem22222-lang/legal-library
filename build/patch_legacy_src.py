# -*- coding: utf-8 -*-
import os
os.chdir('/downloads/ll')
p = 'build/fs-render.js'
s = open(p, encoding='utf-8').read()
old = """      }).join('') + (fac.durationNote ? '<p class="cat-note">' + esc(fac.durationNote) + '</p>' : '');"""
new = """      }).join('') + '<p class="cat-note">' + srcLine({sourceUrl: (fac.years[0] || {}).sourceUrl, sourceNote: 'جداول ٢٠٢٤/٢٠٢٥ المنشورة على صفحة القسم الرسمية.', sourceDate: ''}) + '</p>' +
        (fac.durationNote ? '<p class="cat-note">' + esc(fac.durationNote) + '</p>' : '');"""
assert old in s
s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s)

h = 'faculty-subjects.html'
html = open(h, encoding='utf-8').read()
start = html.index('<script>\n(function () {\n  var D =')
end = html.index('</script>', start)
html = html[:start] + '<script>\n' + open(p, encoding='utf-8').read() + html[end:]
open(h, 'w', encoding='utf-8').write(html)
print('ok legacy source line added')
