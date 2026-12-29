# -*- coding: utf-8 -*-
"""H220: دمج بني سويف (عربي/إنجليزي منفصلين) في صفحة المواد"""
import csv, json, os
os.chdir('/downloads/ll')

items = json.load(open('/downloads/faculty-subjects-batch2-ab9d1e2d.json', encoding='utf-8'))
bsu = [i for i in items if 'بني سويف' in i['الكلية']]
SRC = bsu[0]['رابط المصدر']
FAC = 'كلية الحقوق - جامعة بني سويف'
DATE = '2023/2024 (اللائحة المعتمدة 2023)'

BASE = ('صفحة «مرحلة الليسانس» الرسمية بكلية الحقوق جامعة بني سويف: قايمة مواد لكل سنة دراسية، '
        'من غير توزيع على ترمين ومن غير ساعات، والصفحة بتحدد مواد امتحان الترم الأول بس. '
        'شعبة اللغة الإنجليزية المتاح لها على الصفحة الفرقة الأولى والثانية فقط.')

rows = []
for i in bsu:
    prog = 'إنجليزي' if 'الإنجليزية' in i['البرنامج'] else 'عربي'
    label = '%s (%s)' % (i['الفرقة'], prog)
    rows.append({'الكلية': FAC, 'النوع': 'حكومية', 'الفرقة': label, 'الترم': '—', 'الكود': '',
                 'اسم المادة': i['المادة'], 'الساعات': '', 'حالة النشر': 'partial',
                 'المصدر': SRC, 'تاريخ المصدر': DATE, 'ملاحظة': BASE})

CSV = 'content/faculty-courses.csv'
cur = list(csv.DictReader(open(CSV, encoding='utf-8-sig')))
fields = list(cur[0].keys())
kept = [r for r in cur if r['الكلية'] != FAC]
out = kept + rows
with open(CSV, 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields); w.writeheader(); w.writerows(out)
print('bsu rows:', len(rows), '| total:', len(out))
