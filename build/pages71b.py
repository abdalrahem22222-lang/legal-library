# -*- coding: utf-8 -*-
"""صفحة كل عبارة مميزة في صورة الوقائع."""
t = open('/tmp/waqai.txt', encoding='utf-8', errors='replace').read()
for c in '\u200f\u200e\u202b\u202c':
    t = t.replace(c, '')
pages = t.split(chr(12))
for kw in ['يغير معظم', 'تصبح الوصية لمن', 'ويحاص الورثة', 'شوونها', 'شيونها']:
    hits = [i + 1 for i, p in enumerate(pages) if kw in p]
    print(kw, '->', hits)
