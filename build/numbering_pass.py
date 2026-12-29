# -*- coding: utf-8 -*-
"""يمرّ على نصوص القوانين فيفصل المداخل التي تتشارك رقماً واحداً بنصوص مختلفة،
ويضع لكل مدخل ترتيبه داخل الرقم (seq/of) دون اختراع ترقيم فرعي غير مثبت في المصدر."""
import json, io, glob, os, shutil, collections

AR = '٠١٢٣٤٥٦٧٨٩'
def ar(n):
    return ''.join(AR[int(c)] if c.isdigit() else c for c in str(n))

backup = '/tmp/laws_pre_numbering'
os.makedirs(backup, exist_ok=True)

report = []
for f in sorted(glob.glob('content/laws/*.json')):
    if f.endswith('.summaries.json'):
        continue
    shutil.copy(f, os.path.join(backup, os.path.basename(f)))
    d = json.load(io.open(f, encoding='utf-8'))
    arts = d.get('articles') or []
    groups = collections.OrderedDict()
    for i, a in enumerate(arts):
        groups.setdefault(a.get('n'), []).append(i)

    before_dupnums = 0
    before_extra = 0
    multi = 0
    identical = 0
    for n, idxs in groups.items():
        texts = {(arts[i].get('text') or '').strip() for i in idxs}
        if len(idxs) > 1:
            before_extra += len(idxs) - 1
            if len(texts) > 1:
                before_dupnums += 1
                multi += 1
            else:
                identical += 1
        if len(texts) <= 1:
            for i in idxs:
                arts[i].pop('seq', None)
                arts[i].pop('of', None)
            continue
        of = len(idxs)
        for k, i in enumerate(idxs, 1):
            a = arts[i]
            a['seq'] = k
            a['of'] = of
            if k == 1:
                a.pop('label_dup', None)
            else:
                a['label_dup'] = 'المادة %s — نص %s من %s' % (ar(n), ar(k), ar(of))
                a['label'] = a['label_dup']
    # ترقيم فرعي مثبت في المصدر نفسه: قانون مجلس الدولة يسمّي موادَه المكرّرة صراحةً
    DOC = os.path.basename(f)[:-5]
    if DOC == 'state-council':
        FIX = {(54, 2): 'المادة ٥٤ مكررًا', (68, 2): 'المادة ٦٨ مكررًا',
               (68, 3): 'المادة ٦٨ مكررًا ثانيًا', (95, 2): 'المادة ٩٥ مكررًا'}
        for a in arts:
            key = (a.get('n'), a.get('seq'))
            if key in FIX:
                a['label_dup'] = FIX[key]
                a['dup_source_labeled'] = True
        for a in arts:
            if a.get('label_dup'):
                a['label'] = a['label_dup']

    # ضمان تفرد المعرّفات داخل القانون
    seen = {}
    for i, a in enumerate(arts):
        aid = a.get('aid')
        if not aid:
            aid = 'a%s%s' % (ar(a.get('n')) if a.get('n') is not None else 'x', '-r%d' % i if i else '')
            a['aid'] = aid
        if aid in seen:
            a['aid'] = aid + '-d%d' % i
        seen[a['aid']] = 1

    d.setdefault('meta', {})['dup_numbers'] = multi
    d['meta']['dup_extra_entries'] = before_extra
    io.open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1))
    report.append((os.path.basename(f)[:-5], len(arts), before_dupnums, before_extra, identical))

print('law | articles | numbers with >1 distinct text | extra entries | identical-only numbers')
for r in report:
    print('%-22s %5d %4d %4d %3d' % r)
print('TOTAL numbers with >1 distinct text:', sum(r[2] for r in report),
      '| extra entries:', sum(r[3] for r in report))
