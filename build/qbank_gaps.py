# -*- coding: utf-8 -*-
"""يستخرج المواد التي لا سؤال لها في بنك الأسئلة، ليُبنى عليها دفعات لاحقة."""
import json, io, glob, os, re

def norm(t):
    return re.sub(r'\s+', ' ', (t or '')).strip()

# أسئلة البنك
qby = {}
for f in glob.glob('content/questions/**/*.json', recursive=True):
    if f.endswith('_index.json'):
        continue
    d = json.load(io.open(f, encoding='utf-8'))
    law = d.get('law')
    if not law:
        continue
    for q in d.get('questions', []):
        qby.setdefault(law, []).append(q)

laws = {}
for f in sorted(glob.glob('content/laws/*.json')):
    if f.endswith('.summaries.json'):
        continue
    lid = os.path.basename(f)[:-5]
    d = json.load(io.open(f, encoding='utf-8'))
    m = d.get('meta', {})
    qs = qby.get(lid, [])
    heads = {}
    for q in qs:
        heads.setdefault(q.get('article'), []).append(norm(q.get('article_text'))[:40])
    missing = []
    for a in d.get('articles', []):
        head = norm(a.get('text'))[:40]
        cands = heads.get(a.get('n'), [])
        if head and any(c and head.startswith(c) for c in cands):
            continue
        if not head and cands:
            continue
        missing.append({
            'n': a.get('n'), 'aid': a.get('aid'), 'label': a.get('label') or '',
            'seq': a.get('seq'), 'of': a.get('of'), 'level': a.get('level') or 'current',
            'note': a.get('note') or '', 'text': a.get('text') or '',
        })
    repealed_only = [{'n': r.get('n'), 'note': (r.get('note') or '')[:80]}
                     for r in (d.get('repealed') or []) if not (r.get('text') or '').strip()]
    laws[lid] = {
        'repealed_entries': len(repealed_only),
        'repealed_note': 'المواد التي ليس في المصدر إلا كلمة «ملغاة» لا تُطلب لها أسئلة، وتُعرض في قسم الملغاة.',
        'law': lid, 'law_title': m.get('title') or lid,
        'law_status': m.get('status') or '', 'law_version': m.get('version') or '',
        'law_source': m.get('primary') or None,
        'articles_total': len(d.get('articles', [])), 'questions': len(qs),
        'missing_count': len(missing), 'missing': missing,
    }

out = {
    'generated': '2026-12-14',
    'note': 'المواد القائمة التي لا سؤال لها بعد في بنك الأسئلة، مع نص كل مادة ومستوى تحققها ومعرّف مدخلها (aid) حتى لا تختلط المواد المتشاركة في رقم واحد. تُطلب لكل مادة ثلاثة أسئلة: مباشر، تطبيق، تفكيك، بنفس مخطط الدفعات الحالي.',
    'laws': laws,
}
io.open('/downloads/questions-gaps.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
for lid, v in sorted(laws.items(), key=lambda kv: -kv[1]['missing_count']):
    print('%-22s arts %4d questions %5d missing %4d' % (lid, v['articles_total'], v['questions'], v['missing_count']))
print('total missing:', sum(v['missing_count'] for v in laws.values()))
