# -*- coding: utf-8 -*-
"""يشيل حواشي الناشر اللي اتلزقت في نص المادة.

المشكلة: في بعض القوانين، نص آخر مادة (وأحياناً مواد تانية) فيه بعد النص
سطر فاصل «______» وبعده حواشي المصدر («(١) معدلة بالقانون رقم...»)، وأحياناً
عنوان الفصل اللي بعده. ده مش نص قانون، فلازم يتشال من جسم المادة.

التشغيل:  python3 build/fix_footnotes.py          (تجربة، بيطبع بس)
          python3 build/fix_footnotes.py --apply  (يكتب الملفات)
"""
import json
import re
import sys
import glob
import os

SEP = re.compile(r'^[\s_\-–—ـ]{5,}$')
FN = re.compile(r'^[\(\（]\s*[٠-٩0-9]{1,2}\s*(?:[/\\]|،|,)?\s*[٠-٩0-9]{0,2}\s*[\)\）]')
FN_WORDS = ('قانون', 'الجريدة', 'معدل', 'ملغا', 'مضاف', 'مستبدل', 'قُضى', 'منشور')


def cut_footnotes(text):
    lines = (text or '').split('\n')
    cut_at = None
    for i, l in enumerate(lines):
        s = l.strip()
        if not s:
            continue
        # نقطع عند سطر الفاصل بس. قاعدة الحواشي اللي بتبدأ بـ«(١)» اتشالت
        # لأنها بتصطاد ترقيم الفقرات جوه المواد (زي القانون المدني).
        if SEP.match(s) and len(re.sub(r'\s', '', s)) >= 5:
            cut_at = i
            break
    if cut_at is None:
        return text, ''
    kept = '\n'.join(lines[:cut_at]).rstrip()
    removed = '\n'.join(lines[cut_at:]).strip()
    return kept, removed


def main(apply=False):
    total_changed = 0
    for f in sorted(glob.glob('content/laws/*.json')):
        c = json.load(open(f, encoding='utf-8'))
        changed = []
        for a in c['articles']:
            new, removed = cut_footnotes(a.get('text'))
            if removed:
                changed.append((a['n'], len(a['text']), len(new), removed[:70].replace('\n', ' ')))
                a['text'] = re.sub(r'\n{3,}', '\n\n', new)
        for r in c.get('repealed', []):
            new, removed = cut_footnotes(r.get('text'))
            if removed:
                changed.append(('repealed %s' % r['n'], len(r['text']), len(new), removed[:70].replace('\n', ' ')))
                r['text'] = re.sub(r'\n{3,}', '\n\n', new)
        if changed:
            total_changed += len(changed)
            print(os.path.basename(f), '->', len(changed), 'مادة')
            for ch in changed[:4]:
                print('    ', ch)
            short = [ch for ch in changed if ch[2] < 40]
            if short:
                print('     تحذير: قصير جداً بعد القص:', short)
        if apply and changed:
            with open(f, 'w', encoding='utf-8') as fh:
                json.dump(c, fh, ensure_ascii=False, indent=1)
                fh.write('\n')
    print('إجمالي المواد المتغيرة:', total_changed, '| apply =', apply)


if __name__ == '__main__':
    main('--apply' in sys.argv)
