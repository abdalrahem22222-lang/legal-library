# -*- coding: utf-8 -*-
"""إضافة مواد «مكرر» الناقصة في قانون الشركات + توحيد معرّفات المواد المتكررة.

المواد الناقصة: ١٢٩ مكررًا (١–٩) و١٣٥ مكررًا (أ–د) — موجودة في المصدر المنشور
اللي باقي القانون متحمّل منه، وكانت ساقطة من الملف. النص بينتقل من المصدر حرفيًا
بعد شيل علامة «مكررًا / ١» من أوله.

التشغيل: python3 build/add_missing_articles.py [--apply]
"""
import sys
import json
import re

sys.path.insert(0, 'build')
import srctext as S

SRC = '/tmp/src/law-159-1981.html'
LAW = 'content/laws/companies-law.json'

# مفتاح المصدر -> (رقم المادة، اللقب، المعرّف)
PLAN = [
    ('129/3', 129, '١٢٩ مكررًا (١)', 'a129-r1'),
    ('129/4', 129, '١٢٩ مكررًا (٢)', 'a129-r2'),
    ('129/5', 129, '١٢٩ مكررًا (٣)', 'a129-r3'),
    ('129/6', 129, '١٢٩ مكررًا (٤)', 'a129-r4'),
    ('129/7', 129, '١٢٩ مكررًا (٥)', 'a129-r5'),
    ('129/8', 129, '١٢٩ مكررًا (٦)', 'a129-r6'),
    ('129/9', 129, '١٢٩ مكررًا (٧)', 'a129-r7'),
    ('129/10', 129, '١٢٩ مكررًا (٨)', 'a129-r8'),
    ('129/11', 129, '١٢٩ مكررًا (٩)', 'a129-r9'),
    ('135/3', 135, '١٣٥ مكررًا (أ)', 'a135-r1'),
    ('135/4', 135, '١٣٥ مكررًا (ب)', 'a135-r2'),
    ('135/5', 135, '١٣٥ مكررًا (ج)', 'a135-r3'),
    ('135/6', 135, '١٣٥ مكررًا (د)', 'a135-r4'),
]

LEAD = re.compile('^\\s*مكرر[ًا]*\\s*(?:[/\\\\]\\s*[0-9٠-٩\u0621-\u064a]{1,2}\\s*)?')
SEP = re.compile('^[\\s_\\-–—ـ]{5,}$')


def clean(t):
    lines = (t or '').split('\n')
    if lines:
        lines[0] = LEAD.sub('', lines[0])
    for i, l in enumerate(lines):
        if SEP.match(l.strip()) and len(re.sub('[\\s]', '', l)) >= 5:
            lines = lines[:i]
            break
    return re.sub('\n{3,}', '\n\n', '\n'.join(lines).strip())


def main(apply=False):
    arts, order = S.parse_articles(S.html_lines(SRC))
    c = json.load(open(LAW, encoding='utf-8'))
    have = set(a.get('aid') for a in c['articles'])
    added = []
    for key, n, label, aid in PLAN:
        if aid in have:
            continue
        text = clean(arts[key])
        if len(text) < 30:
            print('!! نص قصير جدا للمفتاح', key, repr(text))
            continue
        added.append({
            'n': n, 'text': text, 'note': '',
            'level': 'current', 'label': label, 'aid': aid,
        })
    print('مواد هتتضاف:', len(added))

    # إدخال كل مادة بعد آخر مادة بنفس الرقم في الملف
    for a in added:
        idx = max(i for i, x in enumerate(c['articles']) if x['n'] == a['n'])
        c['articles'].insert(idx + 1, a)

    # توحيد المعرّفات: أي مادة مكررة من غير معرّف تاخد معرّف فريد
    seen = {}
    for a in c['articles']:
        n = a['n']
        seen[n] = seen.get(n, 0) + 1
        if seen[n] > 1 and not a.get('aid'):
            a['aid'] = 'a%d-r' % n if seen[n] == 2 else 'a%d-r%d' % (n, seen[n] - 1)
        elif seen[n] == 1 and not a.get('aid'):
            a['aid'] = 'a%d' % n
    # لو معرّف اتكرر، نميّزه
    used = set()
    for a in c['articles']:
        if a.get('aid') in used:
            i = 2
            while '%s-%d' % (a['aid'], i) in used:
                i += 1
            a['aid'] = '%s-%d' % (a['aid'], i)
        used.add(a.get('aid'))

    from collections import Counter
    cnt = Counter(a['level'] for a in c['articles'])
    print('counts بعد الإضافة:', dict(cnt), '| إجمالي المواد:', len(c['articles']))

    if apply:
        with open(LAW, 'w', encoding='utf-8') as fh:
            json.dump(c, fh, ensure_ascii=False, indent=1)
            fh.write('\n')
        print('اتكتب الملف')
    for a in added:
        print('  +', a['label'], a['aid'], len(a['text']), a['text'][:80].replace('\n', ' '))


if __name__ == '__main__':
    main('--apply' in sys.argv)
