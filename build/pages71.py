# -*- coding: utf-8 -*-
"""تحديد صفحة كل مادة في صورة الوقائع (ملف PDF نصي)."""
import re

t = open('/tmp/waqai.txt', encoding='utf-8', errors='replace').read()
for c in '\u200f\u200e\u202b\u202c':
    t = t.replace(c, '')
pages = t.split('\f')
print('pages:', len(pages))
for i, p in enumerate(pages):
    nums = re.findall(r'\(\s*:?\s*\)?\s*(\d{1,3})', p)
    print('page', i + 1, '→', nums[:12])
