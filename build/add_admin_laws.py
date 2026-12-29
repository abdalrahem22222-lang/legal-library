# -*- coding: utf-8 -*-
"""يبني ملفي قانون الخدمة المدنية ٨١/٢٠١٦ ولائحته التنفيذية ١٢١٦/٢٠١٧ من النص المقروء."""
import json, io, re, os

AR = '٠١٢٣٤٥٦٧٨٩'
def ar(n):
    return ''.join(AR[int(c)] if c.isdigit() else c for c in str(n))

def norm(t):
    t = re.sub(r'\n{3,}', '\n\n', t.strip())
    return t

def parse_articles(text):
    """يرجع (مواد الإصدار, المواد المرقّمة)"""
    start = text.find('## المواد')
    body = text[start:] if start > 0 else text
    parts = re.split(r'\n### مادة \((.*?)\)\n', body)
    prom, arts = [], []
    for i in range(1, len(parts), 2):
        label = parts[i].strip()
        txt = norm(parts[i + 1])
        if re.match(r'^[٠-٩]+$', label):
            arts.append((int(''.join(str(AR.index(c)) for c in label)), txt))
        else:
            prom.append((label, txt))
    return prom, arts

# ---------- قانون الخدمة المدنية ٨١/٢٠١٦ ----------
raw81 = json.load(io.open('/tmp/l81_clean.json', encoding='utf-8'))
prom81 = [(l, t) for l, t in raw81['arts'] if not re.match(r'^[٠-٩]+$', l)]
body81 = [(int(''.join(str(AR.index(c)) for c in l)), t) for l, t in raw81['arts'] if re.match(r'^[٠-٩]+$', l)]

notes81 = {
    64: 'قُضي بعدم دستورية نص الفقرة الأولى من هذه المادة بحكم المحكمة الدستورية العليا رقم ١٠٠ لسنة ٤٣ قضائية دستورية، المنشور بالجريدة الرسمية العدد ٤٤ مكرر في ٤ نوفمبر ٢٠٢١. والنص مثبت كما نُشر، والقضاء بعدم الدستورية مثبت في الحاشية نفسها.',
    69: 'أُضيف إلى هذه المادة بند جديد رقم (١١) بالقانون رقم ١٣٥ لسنة ٢٠٢١، المنشور بالجريدة الرسمية العدد ٢٩ مكرر بتاريخ ٢٨ يوليو ٢٠٢١.',
}

law81 = {
    'id': 'civil-service-2016',
    'doc': {
        'id': 'civil-service-2016', 'cat': 'laws',
        'title': 'قانون الخدمة المدنية — القانون رقم ٨١ لسنة ٢٠١٦',
        'subtitle': 'الوظيفة العامة والتعيين والترقية والأجور والتأديب في الجهاز الإداري للدولة',
        'summary': 'القانون الذي ينظم الخدمة المدنية في مصر: الوظائف ومجموعاتها، والتعيين والترقية والنقل، والأجور والبدلات، والواجبات والحقوق، والتأديب والجزاءات، وانتهاء الخدمة. صدر في ١ نوفمبر ٢٠١٦ وألغى قانون نظام العاملين المدنيين بالدولة ٤٧/١٩٧٨.',
    },
    'meta': {
        'title': 'قانون الخدمة المدنية — القانون رقم ٨١ لسنة ٢٠١٦',
        'version': 'منشور في الجريدة الرسمية العدد ٤٣ مكرر (أ) بتاريخ ١ نوفمبر ٢٠١٦ — العمل به من ٢ نوفمبر ٢٠١٦، وفقًا لآخر تعديل صادر في ٤ نوفمبر ٢٠٢٣',
        'retrieved': '١٤ ديسمبر ٢٠٢٦',
        'status': 'ساري — ألغى قانون نظام العاملين المدنيين بالدولة ٤٧/١٩٧٨',
        'sources': [
            {'label': 'مكتبة القوانين — نص قانون الخدمة المدنية ٨١ لسنة ٢٠١٦ (وفق آخر تعديل ٢٠٢٣)', 'url': 'https://alhasswalawfirm.com/law-library/law-81-2016'},
            {'label': 'الجريدة الرسمية — العدد ٤٣ مكرر (أ) في ١ نوفمبر ٢٠١٦ (نسخة PDF من المكتبة نفسها)', 'url': 'https://alhasswalawfirm.com/uploads/files/law-81-2016-1789184619643-7481146.pdf'},
        ],
        'method': 'النص من نسخة رقمية منشورة واحدة (٧٧ مادة في القانون المرافق، و٥ مواد في قانون الإصدار)، ولم تُقابل المادة بمادة مع نسخة ثانية، فكل المواد معلَّمة «مصدر واحد». والحواشي المنشورة مع النص مثبتة في مواضعها: إضافة البند (١١) إلى المادة ٦٩ بالقانون ١٣٥/٢٠٢١، وعدم دستورية الفقرة الأولى من المادة ٦٤ بحكم المحكمة الدستورية ١٠٠ لسنة ٤٣ ق. ولم يُكتب أي نص من الذاكرة.',
        'levels': {'both': 0, 'current': 77, 'check': 0},
        'repealed': [],
        'independent': '',
        'forceDate': '٢ نوفمبر ٢٠١٦',
        'promulgation': [{'label': l, 'text': t} for l, t in prom81],
    },
    'articles': [{'n': n, 'text': t, 'note': notes81.get(n, ''), 'level': 'current', 'aid': 'a%d' % n} for n, t in body81],
    'repealed': [],
}

# ---------- اللائحة التنفيذية ١٢١٦/٢٠١٧ ----------
t1216 = io.open('/tmp/l1216.txt', encoding='utf-8').read()
prom12, body12 = parse_articles(t1216)
# اقتطاع الحواشي/الجداول من آخر مادة إن وجدت
last_n, last_t = body12[-1]
for marker in ('جدول رقم', '(١) '):
    k = last_t.find(marker)
    if 0 < k:
        last_t = last_t[:k].rstrip()
        body12[-1] = (last_n, last_t)
        break

law1216 = {
    'id': 'civil-service-regs-2017',
    'doc': {
        'id': 'civil-service-regs-2017', 'cat': 'laws',
        'title': 'اللائحة التنفيذية لقانون الخدمة المدنية — قرار رقم ١٢١٦ لسنة ٢٠١٧',
        'subtitle': 'اللائحة التنفيذية لقانون الخدمة المدنية ٨١/٢٠١٦',
        'summary': 'اللائحة التي تنفذ قانون الخدمة المدنية ٨١/٢٠١٦: إعلانات الوظائف والتعيين والترقية وتقييم الأداء والأجور والتأديب، وإجراءاتها التفصيلية.',
    },
    'meta': {
        'title': 'اللائحة التنفيذية لقانون الخدمة المدنية — قرار رقم ١٢١٦ لسنة ٢٠١٧',
        'version': 'صادرة عن رئيس مجلس الوزراء تنفيذًا لقانون الخدمة المدنية ٨١/٢٠١٦',
        'retrieved': '١٤ ديسمبر ٢٠٢٦',
        'status': 'سارية — تنفيذ لقانون الخدمة المدنية ٨١/٢٠١٦',
        'sources': [
            {'label': 'مكتبة القوانين — نص اللائحة التنفيذية لقانون الخدمة المدنية (قرار ١٢١٦/٢٠١٧)', 'url': 'https://alhasswalawfirm.com/law-library/decree-1216-2017'},
        ],
        'method': 'النص من نسخة رقمية منشورة واحدة (١٢٢ مادة)، ولم تُقابل بمادة مع نسخة ثانية، فكل المواد معلَّمة «مصدر واحد». ولم يُكتب أي نص من الذاكرة.',
        'levels': {'both': 0, 'current': len(body12), 'check': 0},
        'repealed': [], 'independent': '', 'forceDate': '',
        'promulgation': [{'label': l, 'text': t} for l, t in prom12],
    },
    'articles': [{'n': n, 'text': t, 'note': '', 'level': 'current', 'aid': 'a%d' % n} for n, t in body12],
    'repealed': [],
}

for law in (law81, law1216):
    io.open('content/laws/%s.json' % law['id'], 'w', encoding='utf-8').write(json.dumps(law, ensure_ascii=False, indent=1))
    print(law['id'], 'articles', len(law['articles']), 'promulgation', len(law['meta']['promulgation']),
          'max n', max(a['n'] for a in law['articles']))
