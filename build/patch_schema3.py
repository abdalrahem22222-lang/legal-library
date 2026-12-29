# -*- coding: utf-8 -*-
"""١) منهج ١٧٤/٢٠٢٥ من غير أرقام ثابتة. ٢) شيب مستوى السؤال يقرا من schema الحقيقي (doc)."""
import json, re

p = 'content/laws/crim-procedure-2025.json'
d = json.load(open(p, encoding='utf-8'))
m = d['meta']
method = m.get('method') or ''
i = method.find('وقوبلت المواد مادة بمادة')
if i >= 0:
    method = method[:i]
method += ('وقوبلت المواد مادة بمادة على نسخة منشورة مستقلة كاملة (lawhub)، بمطابقة المحتوى وبمطابقة نصية بعد تجاهل فروق استخراج النص فقط '
           '(حَرَكات، همزات، ألف مقصورة، تاء مربوطة، ترتيب لام/ألف). والمواد اللي طابقت بالكامل معلَّمة «مقابَل على نسخ منشورة»، '
           'والباقي على مستويات أقل لحد ما تتم مقابلته أو يتراجع كلمة بكلمة. والأعداد الحالية معروضة في ملخص التحقق أعلى الصفحة، مش مكتوبة هنا. '
           'ولا توجد نسخة رسمية منشورة على موقع حكومي، والمقابلة على نسخة منشورة مستقلة لا على مصدر رسمي.')
m['method'] = method
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('174 method: numbers removed')

p = 'assets/js/app.js'
s = open(p, encoding='utf-8').read()
old = """                        var D = (window.LAW_DATA || {})[q.law_id || q.law];"""
new = """                        var D = (window.LAW_DATA || {})[q.doc || q.law_id || q.law];"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('question level key now uses schema field doc')
