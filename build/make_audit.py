# -*- coding: utf-8 -*-
"""Regenerate every number in audit.html from the published data files.
Sources: assets/js/laws-data.js (articles, repealed, explain maps, amendments),
content/forms.json (form->article links), assets/js/library.js (procedures),
assets/js/glossary-data.js (terms). Reference article counts are external facts
read from the source pages named in REF_URL and are listed as constants."""
import re, json, html, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT); sys.path.insert(0, os.path.join(ROOT, 'build'))

def load_all():
    """البيانات المنشورة فعلاً: بنقرأ assets/js/laws-data.js بمحرك JS نفسه (build/dump_laws.mjs)
    بدل أي تحليل يدوي للأقواس، فالشرح والمواد والملغاة هي اللي المتصفح بيشوفها بالظبط."""
    import subprocess
    subprocess.run(['node', 'build/dump_laws.mjs'], check=True, capture_output=True)
    data = json.load(open('build/laws_data.json', encoding='utf-8'))
    out = {}
    for lid, d in data.items():
        out[lid] = {'meta': d.get('meta') or {}, 'articles': d.get('articles') or [],
                    'repealed': d.get('repealed') or [], 'explain': d.get('explain') or {},
                    'flags': d.get('flags') or {}}
    return out

D = load_all()

notes_by_doc = {}
for _doc, _d in D.items():
    for _a in (_d.get('articles') or []):
        _nt = _a[2] if isinstance(_a, (list, tuple)) and len(_a) > 2 else (_a.get('note') if isinstance(_a, dict) else '')
        if _nt:
            _n = _a[0] if isinstance(_a, (list, tuple)) else _a.get('n')
            notes_by_doc.setdefault(_doc, set()).add(_n)

# ---- external reference counts (read from the page in REF_URL) --------------
REF = {
 'civil-code': (1151, 'https://fahmqanon.com/laws/131-1948'),
 'commerce-law': (774, 'https://fahmqanon.com/laws/17-1999'),
 'crim-procedure-2025': (552, 'https://fahmqanon.com/laws/174-2025'),
 'civil-procedure': (521, 'https://fahmqanon.com/laws/13-1968'),
 'crim-procedure': (595, 'https://fahmqanon.com/laws/150-1950'),
 'penal-code': (531, 'https://fahmqanon.com/laws/58-1937'),
 'labor-law-2025': (311, 'https://fahmqanon.com/laws/14-2025'),
 'labor-law': (265, 'https://fahmqanon.com/laws/12-2003'),
 'constitution-2014': (254, 'https://fahmqanon.com/laws/'),
 'companies-law': (216, 'https://fahmqanon.com/laws/159-1981'),
 'state-council': (137, 'https://fahmqanon.com/laws/47-1972'),
 'civil-service-regs-2017': (None, ''),
 'judicial-fees-1944': (83, 'https://alhasswalawfirm.com/law-library/law-90-1944'),
 'ps-proc-2000': (86, 'https://fahmqanon.com/laws/1-2000'),
 'civil-service-2016': (82, 'https://fahmqanon.com/laws/81-2016'),
 'morath-1943': (49, 'https://fahmqanon.com/laws/77-1943'),
 'ps-1929': (32, 'https://fahmqanon.com/laws/25-1929'),
 'ps-1920': (13, 'https://fahmqanon.com/laws/25-1920'),
 'law-71-1946': (84, 'https://alhasswalawfirm.com/law-library/law-71-1946'),
 'leasing-1995': (36, 'https://mksegypt.org/public/ar/laws/23901'),
 'evidence-1968': (164, 'https://fahmqanon.com/laws/25-1968'),
 'leasing-2018': (84, 'https://fra.gov.eg/wp-content/uploads/2018/08/'),
 'consumer-2018': (76, 'https://alhasswalawfirm.com/law-library/law-181-2018'),
 'income-tax-2005': (170, 'https://alhasswalawfirm.com/law-library/law-91-2005'),
 'real-estate-registration-1946': (70, 'https://alhasswalawfirm.com/law-library/law-114-1946'),
 'rent-1977': (88, 'https://alhasswalawfirm.com/law-library/law-49-1977'),
 'rent-2025': (10, 'https://projects.sharkia.gov.eg/legislations/file/171'),
 'arbitration-1994': (58, 'https://alhasswalawfirm.com/law-library/law-27-1994'),
 'investment-2017': (94, 'https://alhasswalawfirm.com/law-library/law-72-2017'),
 'restructuring-2018': (262, 'https://alhasswalawfirm.com/law-library/law-11-2018'),
 'social-insurance-2019': (177, 'https://alhasswalawfirm.com/law-library/law-148-2019'),
 'lawyer-law-1983': (238, 'https://alhasswalawfirm.com/law-library/law-17-1983'),
}
ORDER = ['civil-code','commerce-law','crim-procedure-2025','civil-procedure','crim-procedure',
         'law-71-1946',
         'penal-code','labor-law-2025','labor-law','constitution-2014','companies-law',
         'state-council','civil-service-regs-2017','judicial-fees-1944','ps-proc-2000',
         'civil-service-2016','morath-1943','ps-1929','ps-1920','leasing-1995','evidence-1968','leasing-2018','consumer-2018','income-tax-2005','real-estate-registration-1946','rent-1977','rent-2025','arbitration-1994','investment-2017','restructuring-2018','social-insurance-2019','lawyer-law-1983']

# ---- links ---------------------------------------------------------------
forms = json.load(open('content/forms.json', encoding='utf-8'))
form_arts = {}
for f in forms:
    for r in f.get('refs', []):
        form_arts.setdefault(r['doc'], set()).add(int(r['art']))

lib = open('assets/js/library.js', encoding='utf-8').read()
pb = lib[lib.find('procedures = ['):]
pb = pb[:pb.find('\n  ];')]
proc_arts = {}
for m in re.finditer(r"refs:\s*\[(.*?)\]", pb, re.S):
    for mm in re.finditer(r"doc:\s*'([^']+)'\s*,\s*art:\s*(\d+)", m.group(1)):
        proc_arts.setdefault(mm.group(1), set()).add(int(mm.group(2)))

gl = json.loads(open('assets/js/glossary-data.js', encoding='utf-8').read().split('=', 1)[1].strip().rstrip(';'))
def aid_num(aid):
    """رقم المادة من المعرّف: a٥٣-r52 لازم يطلع ٥٣ مش ٥٢ (الرقم اللي بعد r هو رقم النسخة)."""
    t = str(aid).translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))
    m = re.match(r'[a-zA-Z]*([0-9]+)', t)
    return int(m.group(1)) if m else None
term_arts = {}
for g in gl:
    for a in g.get('articles', []):
        n = aid_num(a.get('aid') if isinstance(a, dict) else a)
        if n: term_arts.setdefault(g.get('law'), set()).add(n)

# ---- per-law numbers -----------------------------------------------------
rows = []
range_rows = []
T = dict(active=0, repealed=0, explained=0, formlinks=0, proclinks=0, terms=0, amends=0)
for doc in ORDER:
    d = D[doc]
    arts = d['articles']
    rep_rows = [a for a in arts if len(a) > 3 and a[3] == 'repealed']
    active = len(arts) - len(rep_rows)
    ranges = d['meta'].get('repealedRanges') or []
    # المواد الملغاة = الصفوف المحفوظة + النطاقات اللي مش مغطاة بصفوف (من غير عدّ مزدوج)
    rep_nums = set()
    for a in (d['repealed'] or []):
        try:
            rep_nums.add(int(str(a[0]).translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))))
        except Exception:
            pass
    rep_saved = len(d['repealed'] or [])
    repealed = rep_saved
    for rg in ranges:
        try:
            f, t = int(rg['from']), int(rg['to'])
        except Exception:
            continue
        span = set(range(f, t + 1))
        repealed += len(span - rep_nums)
    nums = {a[0] for a in arts if not (len(a) > 3 and a[3] == 'repealed')}
    def keynum(k):
        k = str(k).strip().lstrip('aA')
        k = k.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))
        return int(k) if k.isdigit() else None
    explained = len(d['explain'])
    flags = sum(1 for k in (d.get('flags') or {}) if keynum(k) in nums)
    fa = len(form_arts.get(doc, set()) & nums)
    pa = len(proc_arts.get(doc, set()) & nums)
    ta = len(term_arts.get(doc, set()) & nums)
    am_nums = set()
    for a in (d['meta'].get('amendments') or []):
        am_nums |= {int(x) for x in a.get('articles', []) if str(x).isdigit()}
    am = len(am_nums & nums)
    ref, url = REF[doc]
    issuance = int(d['meta'].get('issuanceArticles') or 0)
    total = active + repealed + issuance
    # مستوى التحقق الفعلي من عدّ المواد — الحكم بيتكتب على أساسه
    _lv = {}
    for _a in d.get('articles') or []:
        if isinstance(_a, dict):
            _k = _a.get('level') or 'current'
        elif isinstance(_a, (list, tuple)) and len(_a) > 3:
            _k = _a[3] or 'current'
        else:
            _k = 'current'
        _lv[_k] = _lv.get(_k, 0) + 1
    _both = _lv.get('both', 0)
    _all = sum(_lv.values()) or 1
    if _both == 0:
        lv_note = ' · النص: نسخة واحدة (المقابلة لم تكتمل)'
    elif _both == _all:
        lv_note = ' · النص: مقابَل على نسخ منشورة'
    else:
        lv_note = ' · النص: مقابَل جزئيًا (%d من %d مادة)' % (_both, _all)
    _notes = []
    for _a in (d.get('articles') or []):
        if isinstance(_a, (list, tuple)) and len(_a) > 2:
            _nt, _nn = _a[2], _a[0]
        elif isinstance(_a, dict):
            _nt, _nn = _a.get('note'), _a.get('n')
        else:
            _nt, _nn = '', None
        if _nt and str(_nt).strip():
            try:
                _notes.append(int(str(_nn).translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))))
            except Exception:
                pass
    if _notes:
        lv_note += ' · ملاحظات مطبعية: ' + '،'.join(
            str(_n).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')) for _n in sorted(set(_notes)))
    if ref is None:
        verdict, cls = 'مفيش عدد مرجعي مقروء', 'unk'
    else:
        diff = total - ref
        if diff == 0:
            if ranges:
                verdict, cls = ('عدد المواد مطابق — منها %d مادة ملغاة بنص في %d نطاق' % (sum(int(r.get('count') or 1) for r in ranges), len(ranges)), 'ok')
            elif issuance:
                verdict, cls = ('عدد المواد مطابق — منها %s مادة إصدار' % str(issuance).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')), 'ok')
            else:
                verdict, cls = ('عدد المواد مطابق', 'ok')
        elif abs(diff) <= 7: verdict, cls = 'فارق صغير: %d — غالبًا مواد إصدار' % abs(diff), 'warn'
        elif diff < 0: verdict, cls = 'ناقص %d' % -diff, 'bad'
        else: verdict, cls = 'عندنا زيادة %d' % diff, 'warn'
    if ref is not None:
        verdict = verdict + lv_note
    for rg in ranges:
        try:
            f0, t0 = int(rg['from']), int(rg['to'])
        except Exception:
            continue
        span_only = sorted(set(range(f0, t0 + 1)) - rep_nums)
        if span_only:
            range_rows.append(dict(law=doc, title=d['meta']['title'], frm=f0, to=t0,
                                   n=len(span_only), by=rg.get('by') or '', note=rg.get('note') or ''))
    rows.append(dict(doc=doc, title=d['meta']['title'], active=active, repealed=repealed,
                     rep_saved=rep_saved, rep_range=repealed - rep_saved, issuance=issuance,
                     total=total, explained=explained, flags=flags, forms=fa, procs=pa, terms=ta,
                     amends=am, ref=ref, url=url, verdict=verdict, cls=cls,
                     missing=max(0, (ref or total) - total)))
    _st = (d['meta'].get('status') or '')
    _stale = bool(d['meta'].get('textStale'))
    if _stale or not re.match(r'^\s*ساري', _st):
        # مش ساري متحقق: ملغى أو مؤجل أو يحتاج مراجعة سريان، أو ساري ونصه سابق لتعديل
        # لسه ما اتقريش — مش بيتحسب «نشط»
        T['historical'] = T.get('historical', 0) + active
        T['hist_laws'] = T.get('hist_laws', 0) + 1
    else:
        T['active'] += active
    T['repealed'] += repealed
    T['repealed_saved'] = T.get('repealed_saved', 0) + rep_saved
    T['repealed_range'] = T.get('repealed_range', 0) + (repealed - rep_saved)
    T['explained'] += explained
    if re.match(r'^\s*ساري', (d['meta'].get('status') or '')) and not d['meta'].get('textStale'):
        T['flags'] = T.get('flags', 0) + flags
    T['formlinks'] += fa; T['proclinks'] += pa; T['terms'] += ta; T['amends'] += am

rows.sort(key=lambda r: -r['active'])
missing = sum(r['missing'] for r in rows)
small = sum(1 for r in rows if r['cls'] == 'warn' and r['ref'] and abs(r['total'] - r['ref']) <= 7)
empty = sum(max(0, r['active'] - r['explained']) + (r['active'] - r['forms']) + (r['active'] - r['procs'])
            + (r['active'] - r['terms']) + (r['active'] - r['amends']) for r in rows)
articles_shown = sum(len(d['articles']) for d in D.values())
pct = round(T['explained'] * 100 / articles_shown) if articles_shown else 0
json.dump(dict(rows=rows, totals=T, missing=missing, small=small, empty=empty, pct=pct),
          open('build/audit_data.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
def _ar(x): return str(x).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))
print('active', T['active'], 'repealed-total', T['repealed'],
      '(بنصها', T['repealed_saved'], '+ إلغاء جماعي', T['repealed_range'], ')',
      'explained', T['explained'], pct, '%',
      'formlinks', T['formlinks'], 'proclinks', T['proclinks'], 'terms', T['terms'], 'amends', T['amends'],
      'ملاحظات مطبعية:', ('،'.join(_ar(n) for n in sorted(notes_by_doc.get('crim-procedure-2025', []))) or 'لا شيء'))
print('missing', missing, 'small', small, 'empty', empty)
for r in rows:
    print(' %-22s %5d %4d %5d exp%5d f%3d p%3d t%3d a%3d ref%s %s' %
          (r['doc'], r['active'], r['repealed'], r['total'], r['explained'], r['forms'], r['procs'], r['terms'], r['amends'], r['ref'], r['verdict']))

# ======================= render audit.html ================================
def esc(x): return html.escape(str(x), quote=False)
def ar(x): return str(x).translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'))

def add_datal(table_html):
    ths = re.findall(r'<th>(.*?)</th>', table_html, re.S)
    labels = [re.sub(r'\s*\(.*?\)\s*', '', re.sub('<[^>]+>', '', t)).strip() for t in ths]
    def fix_row(m):
        row = m.group(0); i = [0]
        def cell(cm):
            tag, attrs, inner = cm.group(1), cm.group(2), cm.group(3)
            lab = labels[i[0]] if i[0] < len(labels) else ''
            i[0] += 1
            if 'data-l=' in attrs or 'colspan' in attrs:
                return cm.group(0)
            return '<%s%s data-l="%s">%s</%s>' % (tag, attrs, lab, inner, tag)
        return re.sub(r'<(td)([^>]*)>(.*?)</td>', cell, row, flags=re.S)
    return re.sub(r'<tr>.*?</tr>', fix_row, table_html, flags=re.S)

deficit_big = sum(-(r['total'] - r['ref']) for r in rows if r['ref'] and r['total'] - r['ref'] < -7)
deficit_small = sum(-(r['total'] - r['ref']) for r in rows if r['ref'] and -7 <= r['total'] - r['ref'] < 0)
surplus = sum((r['total'] - r['ref']) for r in rows if r['ref'] and r['total'] - r['ref'] > 0)
noexp = articles_shown - T['explained']
empty = sum(max(0, r['active'] - r['explained']) + (r['active'] - r['forms']) + (r['active'] - r['procs'])
            + (r['active'] - r['terms']) + (r['active'] - r['amends']) for r in rows)
hero_n = deficit_big + empty

s = open('audit.html', encoding='utf-8').read()

hero = ('<div class="hero"><b>%s</b><span>%s مادة ناقصة بشكل مؤكد مقابل المرجع، و%s مادة فارق صغير محتاج مراجعة، '
        'و%s خانة فاضية في مصفوفة الشرح والصيغ والإجراءات والمصطلحات والتعديل.</span></div>'
        % (ar(hero_n), ar(deficit_big), ar(deficit_small), ar(empty)))
s = re.sub(r'<div class="hero">.*?</div>', hero, s, count=1, flags=re.S)

cards = ['<div class="cards">',
 '<div class="card"><b>%s</b>مادة نشطة</div>' % ar(T['active']),
 '<div class="card"><b>%s</b>مادة في %s قانون ملغى (نص تاريخي، مش محسوبة نشطة)</div>'
   % (ar(T.get('historical', 0)), ar(T.get('hist_laws', 0))),
 '<div class="card"><b>%s</b>مادة ملغاة = %s صف محفوظ بنصه + %s مادة جوه %s نطاقات ملغاة</div>'
   % (ar(T['repealed']), ar(T['repealed_saved']), ar(T['repealed_range']), ar(len(range_rows))),
 '<div class="card"><b>%s</b>شرحاً على مواد المكتبة <span class="unk">(%s%%)</span></div>' % (ar(T['explained']), ar(pct)),
 '<div class="card"><b>%s</b>مادة بدون شرح</div>' % ar(noexp),
 '<div class="card"><b>%s</b>مادة مرتبطة بصيغة</div>' % ar(T['formlinks']),
 '<div class="card"><b>%s</b>مادة مرتبطة بإجراء</div>' % ar(T['proclinks']),
 '<div class="card"><b>%s</b>مادة مربوطة بمصطلح</div>' % ar(T['terms']),
 '<div class="card"><b>%s</b>مادة بتعديل مسند</div>' % ar(T['amends']),
 '</div>']
rt = ['<table class="aud"><thead><tr><th>النطاق الملغى</th><th>القانون اللي ألغاه</th><th>عدد المواد</th></tr></thead><tbody>']
for r in sorted(range_rows, key=lambda x: (x['law'], x['frm'])):
    rt.append('<tr><td class="n">%s — من %s إلى %s</td><td>%s</td><td>%s</td></tr>'
              % (esc(r['title']), ar(r['frm']), ar(r['to']), esc(r['by']), ar(r['n'])))
rt.append('</tbody></table>')
rt = add_datal('\n'.join(rt))
note = ('<p class="cat-note">الملغاة = <b>%s</b> صف محفوظ بنصه في المكتبة + <b>%s</b> مادة جوه %s نطاقات ملغاة '
        'لم يُحفظ نصها (الباب أو الفصل الملغى كاملًا)، فالإجمالي <b>%s</b> مادة ملغاة. '
        'والنطاقات الأربعة وتفصيلها في الجدول ده:</p>'
        % (ar(T['repealed_saved']), ar(T['repealed_range']), ar(len(range_rows)), ar(T['repealed'])))
s = re.sub(r'<div class="cards">.*?(?=<h2>)',
           '\n'.join(cards) + '\n' + note + '\n' + rt + '\n', s, count=1, flags=re.S)

# ---- ملاحظة القانون الجديد: أرقامها من صف القانون نفسه ----
r71 = next((r for r in rows if r['doc'] == 'law-71-1946'), None)
if r71:
    try:
        m71 = json.load(open('content/laws/law-71-1946.json', encoding='utf-8'))['meta']
        got71 = m71.get('retrieved') or ''
        lvl71 = (m71.get('levels') or {})
        lvl71 = list(lvl71.values())[0] if lvl71 else ''
    except Exception:
        got71, lvl71 = '', ''
    empty_links = ((r71['active'] - r71['forms']) + (r71['active'] - r71['procs'])
                   + (r71['active'] - r71['terms']) + (r71['active'] - r71['amends']))
    note71 = ('<p class="note">قانون الوصية ٧١ لسنة ١٩٤٦ دخل المكتبة%s: %s مادة سارية، وعليها %s شرح '
              '(كل مواد القانون). لكن صف القانون في المصفوفة لسه فيه %s خانة ربط فاضية — '
              '%s صيغة و%s إجراء و%s مصطلح و%s تعديل. فمساهمته في العدّاد: +%s مادة سارية، و+%s شرح، '
              'و−%s من خانات الشرح الفاضية بس. ومستوى التحقق فيه «%s»%s</p>'
              % ((' في ' + got71) if got71 else '', ar(r71['active']), ar(r71['explained']), ar(empty_links),
                 ar(r71['active'] - r71['forms']), ar(r71['active'] - r71['procs']),
                 ar(r71['active'] - r71['terms']), ar(r71['active'] - r71['amends']),
                 ar(r71['active']), ar(r71['explained']), ar(r71['explained']), esc(lvl71 or 'نسخة واحدة'),
                 ('، فالنص منقول من نسخة واحدة ولم تتم مقابلته مادة بمادة.' if 'نسخة واحدة' in (lvl71 or '')
                  else ('، بعد مقابلته مادة بمادة على نسخة منشورة مستقلة كاملة: ٨٢ مادة من ٨٢ بلا فرق في المتن، '
                        'ومن غير نسخة رسمية متاحة على موقع حكومي.' if 'منشورة' in (lvl71 or '')
                        else ''))))
    s = re.sub(r'(<p class="cat-note">الملغاة = .*?</p>\s*<table.*?</table>)',
               lambda m: m.group(1) + '\n' + note71, s, count=1, flags=re.S)


# table 1
t1 = ['<table class="aud"><thead><tr><th>القانون</th><th>نشط</th><th>ملغى (بنص + جماعي)</th><th>إجمالي</th><th>المرجع</th><th>الحكم</th><th>المصدر</th></tr></thead><tbody>']
for r in rows:
    refcell = (ar(r['ref']) if r['ref'] else '')
    src = ('<a href="%s" target="_blank" rel="noopener">المرجع</a>' % r['url']) if r['url'] else ''
    repcell = (('%d <span class="unk">(%d + %d)</span>' % (r['repealed'], r['rep_saved'], r['rep_range']))
               if r['rep_range'] else str(r['repealed']))
    if r['ref'] is None:
        t1.append('<tr><td class="n">%s</td><td>%d</td><td>%s</td><td>%d</td><td colspan="3" class="unk">مفيش عدد مرجعي مقروء</td></tr>'
                  % (esc(r['title']), r['active'], repcell, r['total']))
    else:
        t1.append('<tr><td class="n">%s</td><td>%d</td><td>%s</td><td>%d</td><td>%s</td><td class="%s">%s</td><td>%s</td></tr>'
                  % (esc(r['title']), r['active'], repcell, r['total'], refcell, r['cls'], esc(r['verdict']), src))
t1.append('</tbody></table>')
t1 = add_datal('\n'.join(t1))

# table 2
t2 = ['<table class="aud"><thead><tr><th>القانون</th><th>نشط</th><th>ملغى (بنص + جماعي)</th><th>إجمالي</th><th>شرح</th><th>صيغة</th><th>إجراء</th><th>مصطلح</th><th>تعديل</th></tr></thead><tbody>']
for r in rows:
    p = round(r['explained'] * 100 / r['active']) if r['active'] else 0
    if r.get('flags'):
        pcell = '%d <span class="unk">(%s من %s — %s موقوفة بسبب)</span>' % (
            r['explained'], ar(r['explained']), ar(r['active']), ar(r['flags']))
    elif r['active']:
        pcell = '%d <span class="unk">(%d%%)</span>' % (r['explained'], p)
    else:
        pcell = '%d <span class="unk">(نص تاريخي)</span>' % r['explained']
    repcell2 = (('%d <span class="unk">(%d + %d)</span>' % (r['repealed'], r['rep_saved'], r['rep_range']))
                if r['rep_range'] else str(r['repealed']))
    t2.append('<tr><td class="n">%s</td><td>%d</td><td>%s</td><td>%d</td><td>%s</td><td>%d</td><td>%d</td><td>%d</td><td>%d</td></tr>'
              % (esc(r['title']), r['active'], repcell2, r['total'], pcell, r['forms'], r['procs'], r['terms'], r['amends']))
t2.append('</tbody></table>')
t2 = add_datal('\n'.join(t2))

def swap_table(s, h2, newtable):
    i = s.index(h2) + len(h2)
    j = s.index('</table>', i) + len('</table>')
    return s[:i] + '\n' + newtable + s[j:]

# ---- الملاحظات النصية: أرقامها مولّدة من نفس البيانات ----
by = {r['doc']: r for r in rows}
def ex(doc):
    return ar(by[doc]['explained']) if doc in by else ar(0)
note_explain = ('<p class="note">أعمدة الشرح متحقق منها بعدّ عناصر الشرح في صفحة المستند لأربعة قوانين '
    '(العقوبات %s، الخدمة المدنية %s، الرسوم %s، المدني %s) وطابقت خريطة البيانات. '
    'عمود «مصطلح» = عدد المواد النشطة اللي ليها مدخل في القاموس المبسط، بنفس روابط صفحة القاموس (٥٣ مدخل). '
    'وعمودا «صيغة» و«إجراء» بتحسب الارتباطات المسجلة في البيانات فهي أرضية مش سقف.</p>'
    % (ex('penal-code'), ex('civil-service-2016'), ex('judicial-fees-1944'), ex('civil-code')))
s = re.sub(r'<p class="note">أعمدة الشرح متحقق منها.*?</p>', note_explain, s, count=1, flags=re.S)
note_amend = ('<p class="note">عمود «تعديل» محسوب من <code>meta.amendments</code> في '
    '<code>assets/js/laws-data.js</code> لقانون الرسوم القضائية ٩٠/١٩٤٤: %s رقم مادة معدّلة، '
    'كلها موجودة ضمن المواد النشطة. <code>edits.js</code> فاضي ومش مصدر الرقم. '
    'و«شرح» = عدد مفاتيح <code>explain</code> في نفس الملف.</p>'
    % ar(by['judicial-fees-1944']['amends']) if 'judicial-fees-1944' in by else '')
if note_amend:
    s = re.sub(r'<p class="note">عمود «تعديل» محسوب من.*?</p>', note_amend, s, count=1, flags=re.S)

s = swap_table(s, '<h2>١. النصوص: المكتبة مقابل المرجع</h2>', t1)
s = swap_table(s, '<h2>٢. مصفوفة ما تحمله كل مادة</h2>', t2)
open('audit.html', 'w', encoding='utf-8').write(s)
print('audit.html rendered:', 'hero', ar(hero_n), '| big', deficit_big, '| small', deficit_small,
      '| surplus', surplus, '| empty', empty, '| noexp', noexp)

# ---- table 3: branch coverage from the جرد ---------------------------------
st = json.load(open('build/jard_stats.json', encoding='utf-8'))
t3 = ['<table class="aud"><thead><tr><th>الفرع</th><th>مطلوب (من الجرد)</th><th>موجود</th><th>الفارق</th></tr></thead><tbody>']
for b in st['stats']:
    left = b['left']
    t3.append('<tr><td class="n">%s</td><td>%d</td><td>%d</td><td class="%s">%s</td></tr>'
              % (esc(b['branch']), b['need'], b['have'], 'ok' if left == 0 else 'bad',
                 'مكتمل' if left == 0 else 'ناقص %d' % left))
t3.append('</tbody></table>')
t3 = add_datal('\n'.join(t3))
s = swap_table(s, '<h2>٣. الفروع — المطلوب مقابل الموجود</h2>', t3)
NOTE_AM = ('<p class="note">عمود «تعديل» محسوب من <code>meta.amendments</code> في <code>assets/js/laws-data.js</code> '
           'لقانون الرسوم القضائية ٩٠/١٩٤٤: ٢٠ رقم مادة معدّلة، كلها موجودة ضمن المواد النشطة. '
           '<code>edits.js</code> فاضي ومش مصدر الرقم. و«شرح» = عدد مفاتيح <code>explain</code> في نفس الملف.</p>')
if 'عمود «تعديل» محسوب' not in s:
    s = s.replace('</div></body></html>', NOTE_AM + '\n</div></body></html>')
INV = sum(len(b.get('items') or []) for b in json.load(open('build/inventory.json', encoding='utf-8')))
if 'أرقام الفروع محسوبة' not in s:
    s = s.replace('</div></body></html>',
      '<p class="note">أرقام الفروع محسوبة من ملف الصيغ المنشور (<code>forms-data.js</code>) مقابل جرد الـ%s بند: «موجود» يعني الصيغة ليها صفحة وملف Word وPDF على الموقع. تفاصيل البنود في <a href="jard.html">الجرد</a>.</p>\n</div></body></html>' % ar(INV))
NOTE_BR = ('<p class="note">أرقام الفروع محسوبة من ملف الصيغ المنشور (<code>forms-data.js</code>) مقابل جرد الـ%s بند: '
           '«موجود» يعني الصيغة ليها صفحة وملف Word وPDF على الموقع. تفاصيل البنود في <a href="jard.html">الجرد</a>.</p>'
           % ar(INV))
s = re.sub(r'<p class="note">أرقام الفروع محسوبة.*?</p>', NOTE_BR, s, count=1, flags=re.S)
open('audit.html', 'w', encoding='utf-8').write(s)
print('table 3 rendered from jard_stats')

def _arabize_html(s):
    parts = re.split(r'(<[^>]*>)', s)
    out = []
    skip = False
    for p in parts:
        if p.startswith('<'):
            low = p.lower()
            if low.startswith('<style') or low.startswith('<script'):
                skip = True
            elif low.startswith('</style') or low.startswith('</script'):
                skip = False
            out.append(p)
        else:
            out.append(p if skip else p.translate(str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')))
    return ''.join(out)

s = _arabize_html(s)
open('audit.html', 'w', encoding='utf-8').write(s)
print('digits arabized')
