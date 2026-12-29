# -*- coding: utf-8 -*-
"""لقب كل مادة مكررة في قانون الشركات من عنوانها في المصدر نفسه، وتصحيح المادة ٢١.

المصدر بيكتب العناوين بالشكل: «مادة (١٢٩ مكررًا / ١)»، فبناخد اللي جوه القوسين كلقب.
كمان: المادة ٢١ سارية بنصها، والملغاة هي «٢١ مكررًا» — كانت متسجلة غلط في قسم الملغاة.
"""
import sys
import json
import re

sys.path.insert(0, 'build')
import srctext as S

SRC = '/tmp/src/law-159-1981.html'
LAW = 'content/laws/companies-law.json'
HEAD = re.compile('^(?:مادة|المادة)[ \\t\\u00a0]*[(\uff08]([^)\uff09]*)')


def main(apply=False):
    lines = S.html_lines(SRC)
    labels = []   # بالترتيب: (رقم, لقب)
    for l in lines:
        m = HEAD.match(l)
        if not m:
            continue
        inner = m.group(1).strip()
        num = re.match('^([0-9\u0660-\u0669]{1,3})', inner)
        if not num:
            continue
        n = int(num.group(1).translate(S.TO_LATIN))
        suffix = inner[num.end():].strip()
        labels.append((n, suffix))

    c = json.load(open(LAW, encoding='utf-8'))
    by_num = {}
    for a in c['articles']:
        by_num.setdefault(a['n'], []).append(a)

    changed = 0
    for n, items in by_num.items():
        src = [(k, s) for k, s in labels if k == n]
        for i, a in enumerate(items):
            suffix = src[i][1] if i < len(src) else ''
            if i == 0:
                continue  # المادة الأساسية بتاخد اللقب الافتراضي
            if suffix:
                label = '%s %s' % (str(a['n']), suffix)
                if a.get('label') != label:
                    a['label'] = label
                    changed += 1
    print('ألقاب اتظبطت:', changed)

    # المادة ٢١: السارية هي ٢١ نفسها، والملغاة هي ٢١ مكررًا
    for r in c.get('repealed', []):
        if r['n'] == 21:
            r['label'] = '٢١ مكررًا'
            r['aid'] = 'r21'
            if not r.get('note', '').startswith('٢١ مكررًا'):
                r['note'] = '٢١ مكررًا — ' + r.get('note', '')
    print('repealed 21:', [(r['n'], r.get('label'), r.get('note')) for r in c['repealed'] if r['n'] == 21])

    if apply:
        with open(LAW, 'w', encoding='utf-8') as fh:
            json.dump(c, fh, ensure_ascii=False, indent=1)
            fh.write('\n')
        print('اتكتب')

    for a in c['articles']:
        if a['n'] <= 34:
            print(a['n'], '|', a.get('label') or '-', '|', a['level'], '|', a.get('aid'))


if __name__ == '__main__':
    main('--apply' in sys.argv)
