# -*- coding: utf-8 -*-
"""مقارنة نص قانون الإجراءات الجنائية ١٧٤/٢٠٢٥ مع نسخة الجريدة الرسمية (PDF).

نص الـPDF فيه عيوب استخراج (حروف متبدلة زي «حمكمة» بدل «محكمة»، ولام-ألف متقطعة)،
فالمقارنة بتستخدم fuzzy_overlap اللي بيقبل نفس حروف الكلمة بترتيب مختلف.
النتيجة: توزيع نسب التطابق لكل مادة عشان نقرر أي مادة تتأكد فعلاً.
"""
import sys
import json
import re
import unicodedata

sys.path.insert(0, 'build')
import srctext as S

raw = open('/tmp/src/crim-gaz.txt', encoding='utf-8').read()
raw = unicodedata.normalize('NFKC', raw).replace('\u202a', '').replace('\u202c', '').replace('\u2067', '').replace('\u2069', '')

MARK = re.compile('مادة[ \\t]*\\([ \\t\\u202a-\\u202e]*\\)[ \\t\\u202a-\\u202e]*([0-9\\u0660-\\u0669]{1,3})')
blocks, order = S.block_by_marker(raw, MARK)
print('blocks from gazette:', len(order), order[:5], order[-5:])

lines = S.html_lines('/tmp/src/law-174-2025.html')
arts, order2 = S.parse_articles(lines)
print('articles from library page:', len(order2))

c = json.load(open('content/laws/crim-procedure-2025.json'))
buckets = {'>=0.98': 0, '0.90-0.98': 0, '0.75-0.90': 0, '<0.75': 0, 'no-block': 0}
flagged_fixed = []
still = []
for a in c['articles']:
    key = str(a['n'])
    blk = blocks.get(a['n']) or blocks.get(key)
    if not blk:
        buckets['no-block'] += 1
        continue
    r = S.fuzzy_overlap(a['text'], blk)
    if r >= 0.98:
        buckets['>=0.98'] += 1
        if a['level'] in ('auto', 'check'):
            flagged_fixed.append((a['n'], a['level'], round(r, 3)))
    elif r >= 0.90:
        buckets['0.90-0.98'] += 1
    elif r >= 0.75:
        buckets['0.75-0.90'] += 1
    else:
        buckets['<0.75'] += 1
    if a['level'] in ('auto', 'check') and r < 0.98:
        still.append((a['n'], a['level'], round(r, 3)))

print('buckets:', buckets)
print('flagged that now match >=0.98:', len(flagged_fixed), flagged_fixed[:15])
print('flagged still below:', len(still), still[:15])
