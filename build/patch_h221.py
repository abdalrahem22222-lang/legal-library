# -*- coding: utf-8 -*-
"""H221: دمج طنطا من دليل الطالب ٢٠٢٥/٢٠٢٦ (عربي/إنجليزي منفصلين)"""
import csv, json, os
os.chdir('/downloads/ll')

items = json.load(open('/downloads/faculty-subjects-batch4-549356a7.json', encoding='utf-8'))
SRC = items[0]['رابط المصدر']
PAGE = items[0].get('صفحة المصدر') or ''
FAC = 'كلية الحقوق - جامعة طنطا'
DATE = 'دليل الطالب ٢٠٢٥/٢٠٢٦'

BASE = ('دليل الطالب للعام الجامعي ٢٠٢٥/٢٠٢٦ لكلية الحقوق جامعة طنطا (منشور على موقع الكلية ومربوط من صفحة اللوائح الدراسية). '
        'الخطة معروضة كما هي في الدليل لهذا العام، ومواد كل ترم وساعاتها زي ما في الدليل. '
        'الخطة مش موصوفة هنا بأنها مطابقة لقرار شعبة اللغة الإنجليزية الأقدم، وأي فرق بينهما مش بيتم تسويته في الصفحة.')

rows = []
for i in items:
    prog = 'إنجليزي' if 'الإنجليزية' in i['البرنامج'] else 'عربي'
    label = '%s (%s)' % (i['الفرقة'], prog)
    rows.append({'الكلية': FAC, 'النوع': 'حكومية', 'الفرقة': label, 'الترم': i['الترم'], 'الكود': '',
                 'اسم المادة': i['المادة'], 'الساعات': i.get('الساعات', ''), 'حالة النشر': 'published',
                 'المصدر': SRC, 'تاريخ المصدر': DATE, 'ملاحظة': BASE})

CSV = 'content/faculty-courses.csv'
cur = list(csv.DictReader(open(CSV, encoding='utf-8-sig')))
fields = list(cur[0].keys())
kept = [r for r in cur if r['الكلية'] != FAC]
out = kept + rows
with open(CSV, 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields); w.writeheader(); w.writerows(out)
print('tanta rows:', len(rows), '| total:', len(out))
