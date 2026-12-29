# -*- coding: utf-8 -*-
"""ترقية المواد المعلّمة «تشابه آلي» أو «مراجعة» لما النص يطابق مصدر تاني بالكامل.

المعيار: كل كلمات نص المادة موجودة في المقطع المقابل من المصدر التاني (fuzzy_overlap = 1.0)،
والمقارنة بتقبل اختلاف ترتيب حروف الكلمة عشان عيب استخراج الـPDF. أقل من 1.0 = مانترقّيش.
"""
import sys
import json
import re
import unicodedata

sys.path.insert(0, 'build')
import srctext as S

MARK = re.compile('مادة[ \t]*\\([ \t\u202a-\u202e]*\\)[ \t\u202a-\u202e]*([0-9\u0660-\u0669]{1,3})')

JOBS = [
    ('crim-procedure-2025', '/tmp/src/crim-gaz.txt'),
    ('ps-1929', '/tmp/src/ps1929.txt'),
]


def load_blocks(path):
    raw = open(path, encoding='utf-8').read()
    raw = unicodedata.normalize('NFKC', raw)
    for ch in ('\u202a', '\u202b', '\u202c', '\u202d', '\u202e', '\u2067', '\u2069'):
        raw = raw.replace(ch, '')
    return S.block_by_marker(raw, MARK)


def main(apply=False):
    for law, pdf in JOBS:
        blocks, order = load_blocks(pdf)
        c = json.load(open('content/laws/%s.json' % law, encoding='utf-8'))
        promoted, checked = [], 0
        for a in c['articles']:
            if a['level'] not in ('auto', 'check'):
                continue
            checked += 1
            blk = blocks.get(a['n']) or blocks.get(str(a['n']))
            if not blk:
                continue
            if S.fuzzy_overlap(a['text'], blk) >= 0.999:
                promoted.append(a['n'])
                if apply:
                    a['level'] = 'both'
        print(law, '| معلّم:', checked, '| اتأكد بالكامل:', len(promoted), promoted[:20])
        if apply:
            from collections import Counter
            cnt = Counter(x['level'] for x in c['articles'])
            c['meta']['counts'] = dict(cnt)
            note = ('اتعملت مراجعة للمواد المعلّمة «تشابه آلي» أو «مراجعة» بمقارنة كلمة بكلمة مع مقطع المادة '
                    'في نسخة الجريدة الرسمية (PDF). المواد اللي اتطابقت بالكامل (%d مادة) اترفعت لـ«مصدران»: %s. '
                    'باقي المواد المعلّمة فضلت زي ما هي، لأن نص الـPDF فيه حروف متبدلة من الاستخراج، '
                    'ومقارنة أقل من تطابق كامل ما تكفيش للتأكيد.'
                    % (len(promoted), '، '.join(str(x) for x in promoted)))
            c['meta']['method'] = c['meta'].get('method', '') + ' ' + note
            with open('content/laws/%s.json' % law, 'w', encoding='utf-8') as fh:
                json.dump(c, fh, ensure_ascii=False, indent=1)
                fh.write('\n')
            print('   counts:', dict(cnt))


if __name__ == '__main__':
    main('--apply' in sys.argv)
