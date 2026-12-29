# -*- coding: utf-8 -*-
"""H219: دمج دفعة مواد الكليات — عين شمس (ترم أول تاريخي) والمنوفية (دليل ٢٠٢٤/٢٠٢٥)"""
import csv, json, os, re
os.chdir('/downloads/ll')

B = json.load(open('/downloads/faculty-subjects-batch1-edea6f73.json', encoding='utf-8'))
items = B['items']

CSV = 'content/faculty-courses.csv'
rows = list(csv.DictReader(open(CSV, encoding='utf-8-sig')))
fields = list(rows[0].keys())

ASU = 'كلية الحقوق - جامعة عين شمس'
MEN = 'كلية الحقوق - جامعة المنوفية'

def add(rows, fac, year_label, term, code, name, hours, status, src, date, note):
    rows.append({'الكلية': fac, 'النوع': 'حكومية', 'الفرقة': year_label, 'الترم': term, 'الكود': code,
                 'اسم المادة': name, 'الساعات': hours, 'حالة النشر': status, 'المصدر': src,
                 'تاريخ المصدر': date, 'ملاحظة': note})

# ١) عين شمس — جدول الفصل الأول ٢٠٢٤/٢٠٢٥ (صورة موقّعة)
asu = [i for i in items if 'عين شمس' in i['faculty']]
asu_src = asu[0]['source_url']; asu_page = asu[0]['source_page']
asu_note = ('جدول الفصل الدراسي الأول للعام ٢٠٢٤/٢٠٢٥، الشعبة العربية (انتظام/انتساب)، منقول من صورة الجدول الموقّع من عميد الكلية ووكيل التعليم والطلاب بتاريخ ١٨/٩/٢٠٢٤. '
            'الجدول ترم أول بس، فالقايمة جزئية ومش لائحة كاملة، ومفيش فيه مواد الترم الثاني ولا باقي الشعب.')
asu_rows = []
for i in asu:
    yr = re.sub(r'[٠-٩]', lambda m: '٠١٢٣٤٥٦٧٨٩'[int(m.group(0))], i['year']) if False else i['year']
    add(asu_rows, ASU, i['year'], i['term'], '', i['subject'], i['hours'], 'partial', asu_src,
        '٢٠٢٤/٢٠٢٥', asu_note + ' صفحة الجدول: ' + asu_page)

# ٢) المنوفية — دليل الكلية ٢٠٢٤/٢٠٢٥ (نظام الفرقة، ليسانس)
men = [i for i in items if 'المنوفية' in i['faculty']]
men_src = men[0]['source_url']
men_note = ('دليل كلية الحقوق جامعة المنوفية للعام ٢٠٢٤/٢٠٢٥، نظام الفرقة (ليسانس)، جداول المقررات بعدد الساعات الفصلية ص ٢٨–٣٢. '
            'الترمان مذكوران لكل فرقة، والساعات زي ما هي في الدليل.')
men_rows = []
for i in men:
    add(men_rows, MEN, i['year'], i['term'], '', i['subject'], i['hours'], 'published', men_src,
        'دليل ٢٠٢٤/٢٠٢٥', men_note)

kept = [r for r in rows if r['الكلية'] not in (ASU, MEN)]
out = kept + asu_rows + men_rows
with open(CSV, 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields); w.writeheader(); w.writerows(out)
print('asu rows:', len(asu_rows), '| menoufia rows:', len(men_rows), '| total:', len(out))

# ٣) المنوفية تخرج من HOLD بعد التحقق
p = 'build/make_faculty_subjects.py'
s = open(p, encoding='utf-8').read()
s = s.replace("HOLD = {'menoufia-law'}", "HOLD = set()")
open(p, 'w', encoding='utf-8').write(s)
print('HOLD cleared')
