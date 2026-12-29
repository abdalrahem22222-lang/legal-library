# -*- coding: utf-8 -*-
"""H217b: عرض توقيع/إجراء مصر وملاحظتها في بطاقات الاتفاقيات"""
import os
os.chdir('/downloads/ll')
p = 'assets/js/international.js'
s = open(p, encoding='utf-8').read()
old = """          '<p class="cat-note"><b>عند مصر:</b> ' + esc(x.egypt_date) + '</p>' +"""
new = """          '<p class="cat-note"><b>عند مصر:</b> ' + esc(x.egypt_date) +
            (x.egypt_signature && x.egypt_signature !== '—' ? ' · <b>التوقيع:</b> ' + esc(x.egypt_signature) : '') +
            (x.egypt_action ? ' · <b>الإجراء:</b> ' + esc(x.egypt_action) : '') + '</p>' +
          (x.egypt_note ? '<p class="cat-note">' + esc(x.egypt_note) + '</p>' : '') +"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('renderer patched')
