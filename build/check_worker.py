# -*- coding: utf-8 -*-
"""يفحص ملف شروح عامل واحد قبل الدمج. الاستخدام:
   python3 build/check_worker.py content/laws/<id>.summaries.json
بيرجع 0 لو تمام، و1 وبيطبع الأخطاء."""
import json, os, re, sys

FORBID = ['شرح مبدئي', 'ذكاء اصطناعي', 'أعتقد', 'في رأيي', 'ننصح', 'يجب على المحامي', 'كمحامي']
AR_DIGITS = str.maketrans('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹', '01234567890123456789')


def norm_digits(s):
    return s.translate(AR_DIGITS)


def nums(s):
    return set(re.findall(r'\d+', norm_digits(s)))


def main(path):
    lid = os.path.basename(path).replace('.summaries.json', '')
    law = json.load(open(f'content/laws/{lid}.json', encoding='utf-8'))
    by_aid = {a['aid']: a for a in law['articles'] if a.get('aid')}
    by_n = {}
    for a in law['articles']:
        by_n.setdefault(str(a['n']), []).append(a)
    data = json.load(open(path, encoding='utf-8'))
    sums = data.get('summaries') or {}
    errs = []
    warns = []
    seen_text = {}
    for k, v in sums.items():
        a = by_aid.get(k)
        if a is None:
            cand = by_n.get(k, [])
            if len(cand) == 1:
                a = cand[0]
            elif len(cand) > 1:
                errs.append(f'{k}: الرقم مكرر في القانون، والمفتاح لازم يكون aid مش الرقم')
                continue
            else:
                errs.append(f'{k}: مفيش مادة بالمفتاح ده')
                continue
        if a['level'] not in ('both', 'current'):
            errs.append(f'{k}: المادة مستواها {a["level"]} ومينفعش يتكتب لها شرح')
        t = str(v or '')
        if '\n' in t:
            errs.append(f'{k}: الشرح فيه سطر جديد')
        if not (40 <= len(t) <= 800):
            errs.append(f'{k}: الطول {len(t)} خارج ٤٠–٨٠٠ حرف')
        if not t.rstrip().endswith('.'):
            errs.append(f'{k}: الشرح مش منتهي بنقطة')
        if re.search(r'[A-Za-z]', t):
            errs.append(f'{k}: فيه حروف لاتينية')
        for w in FORBID:
            if w in t:
                errs.append(f'{k}: فيه عبارة ممنوعة: {w}')
        extra = nums(t) - nums(a.get('text') or '')
        if extra:
            warns.append(f'{k}: أرقام مش في نص المادة (غالبًا مكتوبة بالحروف): {sorted(extra)}')
        key = re.sub(r'\s+', ' ', t)
        if key in seen_text:
            errs.append(f'{k}: نفس نص شرح المادة {seen_text[key]}')
        else:
            seen_text[key] = k
    if warns:
        print('تنبيهات:\n' + '\n'.join(warns[:20]))
    if errs:
        print('\n'.join(errs))
        print(f'FAIL {len(errs)} مشكلة في {len(sums)} شرح')
        return 1
    print(f'OK {len(sums)} شرح في {lid}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
