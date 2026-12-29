# -*- coding: utf-8 -*-
import os, re
os.chdir('/downloads/ll')
p = 'build/make_faculty_subjects.py'
s = open(p, encoding='utf-8').read()

# 1) أرقام عربية في الجملة المولّدة
s = s.replace("""        if y['partial'] and y['status'] != 'partial':
            y['note'] = (y['note'] + ' ' if y['note'] else '') + 'الفرقة دي فيها %d مواد بس، وأكبر فرقة في نفس الكلية فيها %d.' % (n, top)""",
"""        if y['partial'] and y['status'] != 'partial':
            y['note'] = (y['note'] + ' ' if y['note'] else '') + 'الفرقة دي فيها %s مواد بس، وأكبر فرقة في نفس الكلية فيها %s.' % (ar_num(n), ar_num(top))""")

# 2) دالة أرقام عربية + تنظيف ملاحظة الرابط
s = s.replace("""def clean_url(s):""",
"""AR_D = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def ar_num(v):
    return str(v).translate(AR_D)


def clean_url(s):""")
s = s.replace("""    url = m.group(0)
    rest = s.replace(url, '').strip()
    rest = rest.strip('()').strip()
    return url, rest""",
"""    url = m.group(0)
    rest = s.replace(url, '').strip().strip('()').strip()
    if rest.startswith('و '):
        rest = 'نفس الموقع فيه صفحات تانية للفرق: ' + rest[2:].strip()
    return url, rest""")
open(p, 'w', encoding='utf-8').write(s)
print('patched script')
