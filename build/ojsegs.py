# -*- coding: utf-8 -*-
"""تقطيع طبقة نص الجريدة الرسمية ١٧٤/٢٠٢٥ لمواد بأرقامها الصح (على مستوى الملف كله).

عناوين المواد في طبقة النص شكلها: «مادة ( ‪) 122» — الرقم بعد القوسين، فالتقطيع العادي بيفشل.
التقطيع على مستوى الملف كله عشان المادة اللي بتكمل على صفحة تانية تفضل كاملة.
بيطلع build/oj174-segments.json: {"121": ["نص المادة", ...]}
"""
import json, re

t = open('/tmp/oj174.txt', encoding='utf-8', errors='replace').read()
t = t.replace('\f', ' ')
HDR = re.compile('مادة\\s*\\([^0-9\\n]{0,14}?(\\d{1,3})')

out = {}
marks = list(HDR.finditer(t))
for i, m in enumerate(marks):
    n = int(m.group(1))
    end = marks[i + 1].start() if i + 1 < len(marks) else len(t)
    body = re.sub('\\s+', ' ', t[m.end():end]).strip()
    if not body:
        continue
    out.setdefault(str(n), []).append(body)

json.dump(out, open('build/oj174-segments.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('مواد مقطّعة:', len(out), '| مقاطع:', len(marks))
for k in ('121', '122', '460', '531'):
    print(k, [len(x) for x in out.get(k, [])])
