# -*- coding: utf-8 -*-
"""أدوات مساعدة: قراءة نص قانون من صفحة HTML، وتقسيمه لمواد، ومقارنة نصوص.

الغرض: مقارنة نص المكتبة مع نسخة منشورة تانية بطريقة مفهومة، بدل تشابه الكلمات السطحي.
مفيش هنا أي نص قانوني — الملف ده أدوات بس.
"""
import re
import html
import unicodedata

DIGITS = '0123456789\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'
TO_LATIN = {}
for _i, _c in enumerate('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'):
    TO_LATIN[ord(_c)] = str(_i)

WS = ' \t\u00a0\u200f\u200e'

TASHKEEL = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]')

# عنوان مادة: «مادة (١٢)» أو «مادة ١٢» أو «المادة (١٢)»
HEAD_NUM = re.compile('^(?:مادة|المادة)[ \t\u00a0]*[(\uff08]?[ \t\u00a0]*(?:رقم[ \t]*)?([0-9\u0660-\u0669]{1,3})')
# أي عنوان مادة، حتى لو رقمه مكتوب بالحروف
HEAD_ANY = re.compile('^(?:مادة|المادة)[ \t\u00a0]*[(\uff08]')


def norm(s):
    """تطبيع عربي ضيق: NFKC، شيل التشكيل والتطويل، توحيد الهمزات والياء والتاء."""
    s = unicodedata.normalize('NFKC', s or '')
    s = TASHKEEL.sub('', s)
    s = (s.replace('\u0623', '\u0627').replace('\u0625', '\u0627').replace('\u0622', '\u0627')
          .replace('\u0649', '\u064a').replace('\u0629', '\u0647')
          .replace('\u0624', '\u0648').replace('\u0626', '\u064a'))
    s = re.sub('[^0-9A-Za-z\u0621-\u064a]+', ' ', s)
    return ' '.join(s.split())


def tokens(s):
    return norm(s).split()


def html_lines(path):
    s = open(path, encoding='utf-8', errors='replace').read()
    t = re.sub('<script[\\s\\S]*?</script>', '', s)
    t = re.sub('<style[\\s\\S]*?</style>', '', t)
    t = re.sub('<[^>]+>', '\n', t)
    t = html.unescape(t)
    return [l.strip() for l in t.split('\n') if l.strip()]


def parse_articles(lines):
    """يرجّع (dict, order): مفتاح المادة = رقمها، والمكرر بيتكتب «رقم/٢».

    أي عنوان «مادة (...)» بيقفل المادة اللي قبله، ولو رقمه بالحروف مش بنعدّه مادة مرقّمة.
    """
    out = {}
    order = []
    cur = None
    buf = []

    def flush():
        if cur is not None:
            out[cur] = '\n'.join(buf).strip()

    for l in lines:
        m = HEAD_NUM.match(l)
        if m:
            flush()
            num = int(m.group(1).translate(TO_LATIN))
            key = num
            i = 2
            while key in out:
                key = '%d/%d' % (num, i)
                i += 1
            cur = key
            order.append(key)
            buf = [l[m.end():].strip(' )\uff09')]
            continue
        if HEAD_ANY.match(l):
            flush()
            cur = None
            buf = []
            continue
        if cur is not None:
            buf.append(l)
    flush()
    return out, order


def overlap(a, b):
    """نسبة كلمات النص أ اللي موجودة في ب (بعد التطبيع)."""
    ta, tb = tokens(a), set(tokens(b))
    if not ta:
        return 0.0
    return sum(1 for w in ta if w in tb) / len(ta)


def fuzzy_overlap(a, b):
    """زي overlap بس بتقبل نفس حروف الكلمة بترتيب مختلف (عيب استخراج PDF)."""
    ta = tokens(a)
    tb = set(tokens(b))
    anag = {}
    for w in tb:
        anag.setdefault(''.join(sorted(w)), set()).add(w)
    if not ta:
        return 0.0
    hit = 0
    for w in ta:
        if w in tb or w in anag.get(''.join(sorted(w)), ()):
            hit += 1
    return hit / len(ta)


def block_by_marker(text, marker_re):
    """يقطع نص خام (من PDF) عند عناوين زي «(المادة ١٢)»."""
    blocks = {}
    order = []
    cur = None
    buf = []
    for l in text.split('\n'):
        s = l.strip()
        m = marker_re.search(s)
        if m:
            if cur is not None:
                blocks[cur] = '\n'.join(buf).strip()
            num = int(m.group(1).translate(TO_LATIN))
            key = num
            i = 2
            while key in blocks:
                key = '%d/%d' % (num, i)
                i += 1
            cur = key
            order.append(key)
            buf = [s[m.end():]]
            continue
        if cur is not None:
            buf.append(s)
    if cur is not None:
        blocks[cur] = '\n'.join(buf).strip()
    return blocks, order
