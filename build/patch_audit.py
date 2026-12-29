# -*- coding: utf-8 -*-
"""Responsive stacked treatment for audit.html tables 2 and 3, and rebuild of
table 3 (branch coverage) from build/jard_stats.json. Idempotent."""
import re, json, html, os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
st = json.load(open('build/jard_stats.json', encoding='utf-8'))
s = open('audit.html', encoding='utf-8').read()

def add_datal(table_html):
    ths = re.findall(r'<th>(.*?)</th>', table_html, re.S)
    labels = [re.sub(r'\s*\(.*?\)\s*', '', re.sub('<[^>]+>', '', t)).strip() for t in ths]
    def fix_row(m):
        row = m.group(0); i = [0]
        def cell(cm):
            tag, attrs, inner = cm.group(1), cm.group(2), cm.group(3)
            lab = labels[i[0]] if i[0] < len(labels) else ''
            i[0] += 1
            if 'data-l=' in attrs or 'colspan' in attrs:
                return cm.group(0)
            return '<%s%s data-l="%s">%s</%s>' % (tag, attrs, lab, inner, tag)
        return re.sub(r'<(td)([^>]*)>(.*?)</td>', cell, row, flags=re.S)
    return re.sub(r'<tr>.*?</tr>', fix_row, table_html, flags=re.S)

# ---- table 2 --------------------------------------------------------------
H2 = '<h2>٢. مصفوفة ما تحمله كل مادة</h2>'
i = s.index(H2) + len(H2)
j = s.index('</table>', i) + len('</table>')
t2 = s[i:j]
if 'class="aud"' not in t2.split('>')[0]:
    t2 = t2.replace('<table>', '<table class="aud">', 1)
t2 = add_datal(t2)
s = s[:i] + t2 + s[j:]

# ---- table 3 --------------------------------------------------------------
rows = []
for b in st['stats']:
    left = b['left']
    cls = 'ok' if left == 0 else 'bad'
    verdict = 'مكتمل' if left == 0 else 'ناقص %d' % left
    rows.append('<tr><td class="n">%s</td><td>%d</td><td>%d</td><td class="%s">%s</td></tr>'
                % (html.escape(b['branch'], quote=False), b['need'], b['have'], cls, verdict))
t3 = ('<table class="aud"><thead><tr><th>الفرع</th><th>مطلوب (من الجرد)</th><th>موجود</th><th>الفارق</th></tr></thead><tbody>\n'
      + '\n'.join(rows) + '\n</tbody></table>')
t3 = add_datal(t3)

H3 = '<h2>٣. الفروع — المطلوب مقابل الموجود</h2>'
if H3 in s:
    i = s.index(H3) + len(H3)
    j = s.index('</table>', i) + len('</table>')
    s = s[:i] + '\n' + t3 + s[j:]
else:
    # table 3 exists without its heading (earlier patch dropped it): replace the
    # table whose thead starts with الفرع, and put the heading back.
    m = re.search(r'<table[^>]*><thead><tr><th>الفرع</th>.*?</table>', s, re.S)
    assert m, 'branch table not found'
    s = s[:m.start()] + H3 + '\n' + t3 + s[m.end():]

if 'أرقام الفروع محسوبة' not in s:
    s = s.replace('</div></body></html>',
      '<p class="note">أرقام الفروع محسوبة من ملف الصيغ المنشور (<code>forms-data.js</code>) مقابل جرد الـ145 بند: «موجود» يعني الصيغة ليها صفحة وملف Word وPDF على الموقع. تفاصيل البنود في <a href="jard.html">الجرد</a>.</p>\n</div></body></html>')

open('audit.html', 'w', encoding='utf-8').write(s)
print('audit tables 2+3 ready; tables.aud =', s.count('class="aud"'))
