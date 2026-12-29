# -*- coding: utf-8 -*-
"""هل صورة الوقائع (نص الـPDF) بتأيد «يغير/بغير» و«تصبح/تصح» و«ويحاص/ويحاصر»؟"""
import re

t = open('/tmp/waqai.txt', encoding='utf-8', errors='replace').read()
for c in '\u200f\u200e\u202b\u202c\u2066\u2067':
    t = t.replace(c, '')

for kw in ['بغير', 'يغير', 'تصح ', 'تصبح', 'ويحاصر', 'ويحاص ', 'عنهم', 'عنها']:
    idxs = [m.start() for m in re.finditer(kw, t)][:2]
    print('==', kw, len(idxs))
    for i in idxs:
        print('   ...', t[max(0, i - 80):i + 80].replace('\n', ' '))
