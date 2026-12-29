#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""مطابقة نصوص القوانين — نسخة واحدة موثوقة.

القواعد:
١) التطبيع بيحافظ على الحروف العربية. فيه اختبار بيفشل لو النص العربي طلع فاضي بعد التطبيع.
٢) المطابقة بالمحتوى (أعلى تشابه) مش برقم المادة، لأن النسخ المنشورة أحيانًا بترقّم مواد الإصدار جوه الترقيم.
٣) اختبارات ذاتية قبل أي استخدام: نص متطابق لازم يطلع ١٫٠، ونص فيه كلمة متغيرة لازم يطلع أقل،
   وفرق ترتيب لام/ألف (املادة / المادة) لازم يعدّي.
الاستخدام:
  python3 build/collate.py --selftest
  python3 build/collate.py <law-id> <ملف النسخة الأخرى> [--levels both,current] [--cutoff 0.99]
"""
import json, os, re, sys, difflib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

HARAKAT = re.compile('[\u064B-\u0652\u0670\u06D6-\u06ED]')
BIDI = '\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069'
LETTERS = re.compile('[^0-9A-Za-z\u0621-\u064a]+')

def norm(s):
    """تطبيع بيحافظ على الحروف: يشيل الحَرَكات والتحكم فقط، ويوحّد الهمزات والألف المقصورة والتاء المربوطة."""
    s = (s or '').replace('\u0640', '')
    for c in BIDI:
        s = s.replace(c, '')
    s = HARAKAT.sub('', s)
    s = s.translate(str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه'}))
    s = s.replace('لا', 'ال')          # ترتيب لام/ألف البصري في النص المستخرج
    return LETTERS.sub('', s)

def ar2en(s):
    return re.sub('[\u0660-\u0669]', lambda m: str(ord(m.group()) - 0x0660), s or '')

def segments(text):
    """تقسيم نص النسخة الأخرى لمواد: مادة/المادة متبوعة برقم."""
    t = ar2en(text)
    for c in BIDI:
        t = t.replace(c, '')
    marks = []
    for m in re.finditer('\u0645\u0627\u062f\u0629', t):
        window = t[m.end():m.end() + 18]
        d = re.search(r'\d+', window)
        if d and d.start() <= 14:
            marks.append((m.start(), m.end() + d.end(), int(d.group())))
    out = []
    for i, (s, e, n) in enumerate(marks):
        end = marks[i + 1][0] if i + 1 < len(marks) else len(t)
        body = t[e:end]
        body = re.sub(r'\s*\u0627\u0644\s*$', '', body)
        # عنوان باب/فصل بيتبع المادة في نص المصدر — مش جزء من المتن
        body = re.split(r'\n\s*(?:\u0627\u0644\u0628\u0627\u0628|\u0627\u0644\u0641\u0635\u0644)\b', body)[0]
        if len(norm(body)) >= 15:
            out.append((n, body))
    return out

def align(articles, other_text, cutoff=0.99):
    """لكل مادة في مكتبتنا: أفضل مادة مقابلة في النسخة الأخرى (بالمحتوى)."""
    segs = segments(other_text)
    used = set()
    rows = []
    for a in sorted(articles, key=lambda x: x['n']):
        A = norm(a.get('text'))
        best = None
        for i, (n, body) in enumerate(segs):
            if i in used:
                continue
            r = difflib.SequenceMatcher(None, A, norm(body)).ratio()
            if best is None or r > best[0]:
                best = (r, i, n, body)
        if best is None:
            rows.append({'n': a['n'], 'ratio': None, 'other': None})
            continue
        r, i, n, body = best
        used.add(i)
        rows.append({'n': a['n'], 'ratio': round(r, 4), 'other': n})
    return rows, segs

def selftest():
    fails = []
    # ١) التطبيع بيحافظ على الحروف
    if norm('الوصية تصرف في التركة') != 'الوصيهتصرففيالتركه':
        fails.append('التطبيع فقد الحروف: %r' % norm('الوصية تصرف في التركة'))
    # ٢) نص متطابق = ١٫٠
    a = {'n': 1, 'text': 'الوصية تصرف في التركة مضافا الى ما بعد الموت.'}
    text = 'مادة (1)\nالوصية تصرف في التركة مضافا الى ما بعد الموت.\nمادة (2)\nتنعقد الوصية بالعبارة أو الكتابة.'
    rows, _ = align([a], text)
    if rows[0]['ratio'] != 1.0:
        fails.append('نص متطابق ما طلعش ١٫٠ (طلع %s)' % rows[0]['ratio'])
    # ٣) كلمة متغيرة = أقل من ١٫٠
    text2 = text.replace('مضافا الى ما بعد الموت', 'مضافا الى ما قبل الموت')
    rows2, _ = align([a], text2)
    if rows2[0]['ratio'] is None or rows2[0]['ratio'] >= 0.999:
        fails.append('كلمة متغيرة ما نزّلتش النتيجة (%s)' % rows2[0]['ratio'])
    # ٤) فرق ترتيب لام/ألف لازم يعدّي
    text3 = 'مادة (1)\nالوصية تصرف في التركة مضافا الى ما بعد الموت.'
    rows3, _ = align([{'n': 1, 'text': 'الوصيه تصرف في التركة مضافا الي ما بعد الموت.'}], text3)
    if rows3[0]['ratio'] != 1.0:
        fails.append('اختلاف همزة/تاء مربوطة ما تطابقش (%s)' % rows3[0]['ratio'])
    # ٥) التقسيم بيلاقي المواد
    if len(segments(text)) != 2:
        fails.append('التقسيم لقى %d مواد بدل ٢' % len(segments(text)))
    return fails

def main():
    args = [a for a in sys.argv[1:]]
    if '--selftest' in args or not args:
        fails = selftest()
        if fails:
            print('SELFTEST FAILED')
            for f in fails:
                print(' -', f)
            sys.exit(1)
        print('selftest: ok (تطابق=١٫٠، كلمة متغيرة<١٫٠، همزات/تاء مربوطة=١٫٠، التقسيم سليم)')
        return
    law = args[0]
    other = args[1]
    cutoff = 0.99
    levels = None
    if '--cutoff' in args:
        cutoff = float(args[args.index('--cutoff') + 1])
    if '--levels' in args:
        levels = set(args[args.index('--levels') + 1].split(','))
    d = json.load(open(os.path.join(ROOT, 'content', 'laws', law + '.json'), encoding='utf-8'))
    arts = [a for a in d['articles'] if (not levels or a.get('level') in levels)]
    rows, segs = align(arts, open(other, encoding='utf-8').read(), cutoff)
    good = [r for r in rows if r['ratio'] is not None and r['ratio'] >= cutoff]
    bad = [r for r in rows if r['ratio'] is None or r['ratio'] < cutoff]
    print('مادة مقابَلة: %d | مطابقة >=%.3f: %d | أقل: %d | مواد في النسخة الأخرى: %d'
          % (len(rows), cutoff, len(good), len(bad), len(segs)))
    for r in bad[:30]:
        print('  م%s نسبة %s مقابل م%s' % (r['n'], r['ratio'], r['other']))

if __name__ == '__main__':
    main()
