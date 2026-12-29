# -*- coding: utf-8 -*-
"""قوائم المصادر تطابق اللي اشتغلنا عليه فعلًا، وأرقام الأوديت بالعربي."""
import json

# قانون ٧١: وصف نسخة lawhub مايدّعيش إن المقابلة تمت
p = 'content/laws/law-71-1946.json'
d = json.load(open(p, encoding='utf-8'))
for s in d['meta']['sources']:
    if 'lawhub' in s.get('url', ''):
        s['label'] = 'lawhub — نص قانون الوصية ٧١ لسنة ١٩٤٦ (نسخة منشورة مستقلة، بدأت عليها المقابلة ولم تكتمل)'
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ١٧٤/٢٠٢٥: النسخة اللي اتقابلت فعلًا هي lawhub، فلازم تبقى في قايمة المصادر
p = 'content/laws/crim-procedure-2025.json'
d = json.load(open(p, encoding='utf-8'))
m = d['meta']
srcs = [s for s in m.get('sources', []) if 'lawhub' not in s.get('url', '')]
srcs.insert(1, {'label': 'lawhub — نص قانون الإجراءات الجنائية ١٧٤ لسنة ٢٠٢٥ (نسخة منشورة مستقلة، عليها تمت المقابلة)',
                'url': 'https://lawhub.info/eg/?p=15000'})
m['sources'] = srcs
m['independent'] = ('لا — النص منقول من نسخة منشورة عند مكتبة القوانين، وقوبل على نسخة منشورة مستقلة عند موقع آخر (lawhub). '
                    'والملفات المصورة المنشورة على موقع مكتب المحاماة استُخدمت للتحقق من هوية العدد لا للمقابلة. '
                    'ولا توجد نسخة رسمية منشورة على موقع حكومي.')
m['method'] = m['method'].replace('على نسخة منشورة مستقلة كاملة،', 'على نسخة منشورة مستقلة كاملة (lawhub)،')
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('sources fixed for law 71 and 174/2025')

# الأوديت: أرقام عربية في حكم المواد الإصدار
p = 'build/make_audit.py'
s = open(p, encoding='utf-8').read()
old = """                verdict, cls = ('مطابق — منها %d مادة إصدار' % issuance, 'ok')"""
new = """                verdict, cls = ('مطابق — منها %s مادة إصدار' % ar(issuance), 'ok')"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('audit issuance number in Arabic digits')
