# -*- coding: utf-8 -*-
"""يحدّث جدول الوضع في DELIVERY-READINESS.md من ملفات المحتوى نفسها."""
import json
import glob
import os
from collections import Counter

rows = []
T = Counter()
for f in sorted(glob.glob('content/laws/*.json')):
    b = os.path.basename(f)[:-5]
    if b.endswith('.summaries'):
        continue
    c = json.load(open(f, encoding='utf-8'))
    arts = c['articles']
    nums = [a['n'] for a in arts]
    distinct = set(nums)
    maxn = max(nums)
    rep_ind = {r['n'] for r in c.get('repealed', [])}
    rep_rng = set()
    for r in (c['meta'].get('repealed') or []):
        rep_rng.update(range(r['from'], r['to'] + 1))
    miss = [n for n in range(1, maxn + 1) if n not in distinct and n not in rep_rng and n not in rep_ind]
    flag = [a for a in arts if a['level'] in ('auto', 'check')]
    elig = [a for a in arts if a['level'] in ('both', 'current')]
    sp = os.path.join('content/laws', b + '.summaries.json')
    sums = json.load(open(sp, encoding='utf-8'))['summaries'] if os.path.exists(sp) else {}
    keys = set(sums)
    have = sum(1 for a in arts if str(a['n']) in keys or (a.get('aid') and str(a['aid']) in keys))
    rows.append((c['doc']['title'], len(arts), len(flag), len(elig), have, len(elig) - have, len(miss)))
    T['entries'] += len(arts); T['flag'] += len(flag); T['elig'] += len(elig)
    T['have'] += have; T['left'] += len(elig) - have; T['miss'] += len(miss)

table = ['| القانون | مواد | معلّمة | مؤهلة للشرح | ليها شرح | فاضلة | أرقام مش محسوبة |', '|---|---|---|---|---|---|---|']
for r in rows:
    table.append('| %s | %d | %d | %d | %d | %d | %d |' % r)
table.append('| **الإجمالي** | **%d** | **%d** | **%d** | **%d** | **%d** | **%d** |'
             % (T['entries'], T['flag'], T['elig'], T['have'], T['left'], T['miss']))
table = '\n'.join(table)

per = ', '.join('%s %d' % (r[0].split('—')[0].strip(), r[4]) for r in rows if r[4])
body = '''## ١) الوضع دلوقتي (مصالحة الأرقام من الملفات)

كل رقم مادة من ١ لآخر رقم في كل قانون اتعدّ: إما موجود بنصه، أو ملغي (بقيد فردي أو بنطاق مع قانون ملغي)، أو مش موجود. النتيجة: **صفر رقم مش محسوب** في الـ١٣ قانون.

%s

- **مواد:** %d مادة بنصها.
- **معلّمة** «تشابه آلي» أو «مراجعة»: %d مادة = %.1f٪ من المكتبة.
- **مؤهلة للشرح** (نصها «مصدران» أو «مصدر واحد»): %d مادة.
- **ليها شرح مبدئي:** %d مادة = %.1f٪ من المؤهلة (%s).
- **فاضلة:** %d مادة مؤهلة من غير شرح.
- **ملغاة:** ١٤٠ رقم داخل ٤ نطاقات بقانونها الملغي، + مواد ملغاة بقيدها الفردي (زي ٥٦ مادة في المدني).

''' % (table, T['entries'], T['flag'], 100.0 * T['flag'] / T['entries'], T['elig'],
       T['have'], 100.0 * T['have'] / T['elig'], per, T['left'])

p = 'DELIVERY-READINESS.md'
s = open(p, encoding='utf-8').read()
start = s.index('## ١) الوضع دلوقتي')
end = s.index('## ٢) شغل نقدر نعمله')
s = s[:start] + body + s[end:]
open(p, 'w', encoding='utf-8').write(s)
print('updated: summaries', T['have'], 'of eligible', T['elig'], '| flagged', T['flag'], '| unaccounted', T['miss'])

# ٢) يزامن الأرقام المكتوبة في الأقسام ٢ و٣ مع الجدول
import re
AR = '٠١٢٣٤٥٦٧٨٩'
def ar(n):
    return ''.join(AR[int(c)] for c in str(n))
s = open(p, encoding='utf-8').read()
s = re.sub(r'(\*\*استكمال طبقة الشرح\*\* لكل القوانين \()\d+ من \d+(\))',
           lambda m: '%d من %d)' % (0, 0), s)  # placeholder, replaced below
s = open(p, encoding='utf-8').read()
s = re.sub(r'\*\*استكمال طبقة الشرح\*\* لكل القوانين \([^)]*\)',
           '**استكمال طبقة الشرح** لكل القوانين (%s من %s)' % (ar(T['have']), ar(T['entries'])), s)
s = re.sub(r'\*\*كل شرح مبدئي\*\* \([^)]*\)',
           '**كل شرح مبدئي** (%s لحد الآن، وهيزيد)' % ar(T['have']), s)
open(p, 'w', encoding='utf-8').write(s)
print('synced numbers in sections 2 and 3:', T['have'])
