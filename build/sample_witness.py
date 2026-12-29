# -*- coding: utf-8 -*-
"""عيّنة مقارنة: نص القانون المدني عند ناشر تاني (mohamedhamadlaw) مقابل نص المكتبة.

المصدر ده مرجعه نسخة WIPO المعدّلة لحد القانون ٥٥/١٩٧٠، فهو شاهد على نص ما اتغيّرش بعد ١٩٧٠،
مش دليل على النص الساري. المقارنة هنا للمعاينة بس: تطابق تام = مرشح، وأي اختلاف = مانرقّيش.
"""
import sys
import json
import glob

sys.path.insert(0, 'build')
import srctext as S

c = json.load(open('content/laws/civil-code.json', encoding='utf-8'))
by_n = {}
for a in c['articles']:
    by_n.setdefault(a['n'], []).append(a)


def witness_text(path):
    lines = S.html_lines(path)
    # النص بيبدأ بعد سطر «النص المعروض مرتبط...» وينتهي عند «السريان:»
    start = None
    for i, l in enumerate(lines):
        if l.startswith('النص المعروض مرتبط'):
            start = i + 1
            break
    if start is None:
        return None
    buf = []
    for l in lines[start:]:
        if l.startswith('السريان:') or l.startswith('بحث النص'):
            break
        buf.append(l)
    return ' '.join(buf).strip()


for f in sorted(glob.glob('/tmp/src/mh-*.html')):
    n = int(f.split('mh-')[1].split('.')[0])
    w = witness_text(f)
    arts = by_n.get(n, [])
    a = arts[0] if arts else None
    if not w or not a:
        print(n, 'MISSING', bool(w), bool(a))
        continue
    same = S.norm(a['text']) == S.norm(w)
    ov = S.overlap(a['text'], w)
    print('== art %s [%s] witness %d chars | exact %s | overlap %.3f' % (n, a['level'], len(w), same, ov))
    if not same:
        print('   SITE:', S.norm(a['text'])[:160])
        print('   WITN:', S.norm(w)[:160])
