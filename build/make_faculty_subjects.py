# -*- coding: utf-8 -*-
"""content/faculty-subjects.json من:
- content/books.json (قايمة الكليات الكاملة)
- content/faculty-courses.csv (صف لكل مادة: الفرقة، الترم، المادة، الساعات، حالة النشر، المصدر، تاريخ المصدر، ملاحظة)
قواعد: كل صف بياخد مصدره من صفه، والرابط بيتنضف من أي شرح بين قوسين، والملاحظات الجزئية بتظهر مع الفرقة."""
import csv, json, os, re

ROOT = '/downloads/ll'
books = json.load(open(os.path.join(ROOT, 'content/books.json'), encoding='utf-8'))['universities']
rows = list(csv.DictReader(open(os.path.join(ROOT, 'content/faculty-courses.csv'), encoding='utf-8-sig')))

AR_D = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def ar_num(v):
    return str(v).translate(AR_D)


def clean_url(s):
    s = (s or '').strip()
    m = re.search(r'https?://[^\s()]+', s)
    if not m:
        return '', s
    url = m.group(0)
    rest = s.replace(url, '').strip().strip('()').strip()
    if rest.startswith('و '):
        rest = 'نفس الموقع فيه صفحات تانية للفرق: ' + rest[2:].strip()
    return url, rest

KEYS = [
 ('azhar-asyut', ['أزهر', 'أسيوط']), ('azhar-tanta', ['أزهر', 'طنطا']),
 ('azhar-damanhour', ['أزهر', 'دمنهور']), ('azhar-tifnaz', ['أزهر', 'تفهنا']),
 ('azhar-cairo', ['أزهر', 'القاهرة']),
 ('cairo-law', ['القاهرة']), ('alexu-law', ['الإسكندرية']), ('mansoura-law', ['المنصورة']),
 ('sohag-law', ['سوهاج']), ('zu-law', ['الزقازيق']), ('menoufia-law', ['المنوفية']),
 ('asu-law', ['عين شمس']), ('helwan-law', ['حلوان']), ('aun-law', ['أسيوط']), ('tanta-law', ['طنطا']),
 ('bsu-law', ['بني سويف']), ('damietta-law', ['دمياط']), ('aswan-law', ['أسوان']), ('kfs-law', ['كفر الشيخ']),
 ('psu-law', ['بورسعيد']), ('scue-law', ['السويس', 'قناة السويس']), ('svu-law', ['جنوب الوادي']),
 ('minia-law', ['المنيا']), ('benha-law', ['بنها']), ('usc-law', ['السادات']),
 ('buc-law', ['بدر بالقاهرة', 'BUC']), ('pua-law', ['فاروس', 'PUA']), ('bue-law', ['البريطانية', 'BUE']),
 ('guc-law', ['الألمانية', 'GUC']), ('aast-law', ['العربية للعلوم', 'AAST']), ('delta-law', ['الدلتا']),
 ('bua-law', ['بدر بأسيوط', 'BUA']), ('ecu-law', ['الصينية', 'ECU']),
]
ORD = [('الأولى', 1), ('الاولى', 1), ('الأول', 1), ('الاول', 1), ('الثانية', 2), ('الثاني', 2),
       ('الثالثة', 3), ('الثالث', 3), ('الرابعة', 4), ('الرابع', 4), ('الخامسة', 5), ('الخامس', 5)]
HOLD = set()
BAD_HOSTS = ('azhar-test.com',)
DROP_ROWS = {'zu-law'}
NOTE_OVERRIDE = {
    ('sohag-law', 3): 'العنوان النصي للفرقة التالتة مش ظاهر في الصفحة، والمواد مستخرجة من تسلسل الأكواد.',
}
# صفحة المصدر لكل فرقة في كلية القاهرة (المراجع أكد إن كل صفحة فيها مواد فرقتها)
SRC_OVERRIDE = {
    ('cairo-law', 1): 'https://www.law.cu.edu.eg/ebooksArOne',
    ('cairo-law', 2): 'https://www.law.cu.edu.eg/ebooksArTwo',
    ('cairo-law', 3): 'https://www.law.cu.edu.eg/ebooksArThree',
    ('cairo-law', 4): 'https://www.law.cu.edu.eg/ebooksArFour',
}
FAC_NOTE = {
    'zu-law': 'الكلية عندها صفحة «المقررات الدراسية» فاضية، والموجود على موقعها مقالات «موضوعات أبحاث مقررات» لسنة ٢٠١٩/٢٠٢٠، وهي مش لائحة مواد حالية، فمفيش مواد بتتعرض هنا لحد ما نلاقي مصدر لائحة حالي.',
}

def fac_of(row):
    name = row.get('الكلية') or ''
    for fid, keys in KEYS:
        if all(k in name for k in keys):
            return fid
    return None

buckets = {}
for r in rows:
    fid = fac_of(r)
    if not fid:
        continue
    buckets.setdefault(fid, []).append(r)

out = []
for u in books:
    fid = u['id']
    yrs = []
    by_label = {}
    for r in buckets.get(fid, []):
        label = (r.get('الفرقة') or '').strip()
        by_label.setdefault(label, []).append(r)
    for label, rs in by_label.items():
        if fid in DROP_ROWS:
            continue
        year = None
        for w, n in ORD:
            if w in label:
                year = n; break
        if not year:
            m = re.search(r'(\d)', label)
            if m:
                year = int(m.group(1))
        if not year:
            continue
        status = 'partial' if any((x.get('حالة النشر') or '') == 'partial' for x in rs) else 'published'
        url, url_note = clean_url(rs[0].get('المصدر'))
        date = (rs[0].get('تاريخ المصدر') or '').strip()
        note = next(((x.get('ملاحظة') or '').strip() for x in rs if (x.get('ملاحظة') or '').strip()), '')
        if (fid, year) in NOTE_OVERRIDE:
            note = NOTE_OVERRIDE[(fid, year)]
        terms = {}
        for x in rs:
            t = (x.get('الترم') or '—').strip()
            if t in ('—', '-', ''):
                continue
            terms.setdefault(t, []).append(x)
        term_list = None
        if terms and fid not in ('sohag-law', 'zu-law'):
            term_list = []
            for i, (t, xs) in enumerate(sorted(terms.items()), 1):
                term_list.append({'term': i, 'label': t, 'subjects': [
                    {'subject': x.get('اسم المادة') or '', 'hours': (x.get('الساعات') or '').strip(), 'code': (x.get('الكود') or '').strip()}
                    for x in xs]})
        if term_list:
            yrs.append({'year': year, 'label': label, 'status': status, 'sourceUrl': url, 'sourceNote': url_note,
                        'sourceDate': date, 'note': note, 'terms': term_list, 'subjects': []})
        else:
            yrs.append({'year': year, 'label': label, 'status': status, 'sourceUrl': url, 'sourceNote': url_note,
                        'sourceDate': date, 'note': note, 'terms': None,
                        'subjects': [{'subject': x.get('اسم المادة') or '', 'hours': (x.get('الساعات') or '').strip(),
                                      'code': (x.get('الكود') or '').strip()} for x in rs]})
    yrs.sort(key=lambda y: (y['year'], 0 if 'عربي' in (y['label'] or '') else 1, y['label']))
    counts = [len(y['subjects']) + sum(len(t['subjects']) for t in (y['terms'] or [])) for y in yrs]
    top = max(counts) if counts else 0
    for y in yrs:
        n = len(y['subjects']) + sum(len(t['subjects']) for t in (y['terms'] or []))
        y['count'] = n
        y['topCount'] = top
        y['partial'] = bool(y['status'] == 'partial' or (top and n * 10 < top * 6))
        if y['partial'] and y['status'] != 'partial':
            y['note'] = (y['note'] + ' ' if y['note'] else '') + 'الفرقة دي فيها %s مواد بس، وأكبر فرقة في نفس الكلية فيها %s.' % (ar_num(n), ar_num(top))
    if fid in HOLD:
        yrs = []  # ممنوع أي مواد للكليات اللي لسه بتراجع تطلع في الباندل المنشور
    for y in yrs:
        key = (fid, y['year'])
        if key in SRC_OVERRIDE:
            y['sourceUrl'] = SRC_OVERRIDE[key]
            y['sourceNote'] = ''
    publish = 'review' if fid in HOLD else 'published'
    site = u.get('source') or ''
    for bad in BAD_HOSTS:
        if bad in site:
            site = ''
        for y in yrs:
            if bad in (y.get('sourceUrl') or ''):
                y['sourceUrl'] = ''
    if not yrs and fid == 'azhar-cairo':
        src = 'http://fshariaandlaw.edu.eg/Home/StudyScheduleSections/2'
        for yb in (u.get('years') or []):
            subs = yb.get('subjects') or []
            ARW = {1: 'الأولى', 2: 'الثانية', 3: 'الثالثة', 4: 'الرابعة', 5: 'الخامسة'}
            yrs.append({'year': yb.get('year'), 'label': 'الفرقة %s' % ARW.get(yb.get('year'), yb.get('year')), 'status': 'published',
                        'sourceUrl': src, 'sourceNote': 'جداول ٢٠٢٤/٢٠٢٥ المنشورة على صفحة القسم الرسمية.', 'sourceDate': '٢٠٢٤/٢٠٢٥',
                        'note': 'جداول الدراسة منشورة كصور على صفحة القسم الرسمية.',
                        'terms': None,
                        'subjects': [{'subject': x.get('subject') or '', 'hours': x.get('hours') or '',
                                      'code': '', 'note': x.get('topic') or ''} for x in subs]})
        counts = [len(y['subjects']) for y in yrs]
        top = max(counts) if counts else 0
        for y in yrs:
            y['count'] = len(y['subjects']); y['topCount'] = top; y['partial'] = False
    legacy = []
    for yb in (u.get('legacyYears') or []):
        ARW = {1: 'الأولى', 2: 'الثانية', 3: 'الثالثة', 4: 'الرابعة', 5: 'الخامسة'}
        legacy.append({'year': yb.get('year'), 'label': 'النظام القديم — ٥ سنين (ملغى من ٢٠١٧) — الفرقة %s' % ARW.get(yb.get('year'), yb.get('year')),
                       'subjects': [{'subject': x.get('subject') or '', 'hours': x.get('hours') or '', 'code': '', 'note': x.get('topic') or ''} for x in (yb.get('subjects') or [])]})
    out.append({'id': fid, 'name': u.get('name') or '', 'short': u.get('short') or '', 'track': u.get('track') or '',
                'status': u.get('status') or '', 'publishState': publish, 'site': site, 'years': yrs,
                'note': FAC_NOTE.get(fid, ''), 'durationNote': u.get('durationNote') or '', 'legacy': legacy})

json.dump({'updated': '2026-12-17', 'faculties': out}, open(os.path.join(ROOT, 'content/faculty-subjects.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('faculties:', len(out), '| with years:', sum(1 for f in out if f['years']))
for f in out:
    if f['years']:
        print('  ', f['id'], f['publishState'], [(y['year'], y['label'], 'partial' if y['partial'] else 'ok', y['count'], bool(y['sourceUrl'])) for y in f['years']])
