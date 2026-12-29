# -*- coding: utf-8 -*-
"""يبني assets/js/deep-data.js من content/deep.json + نصوص المواد من build/laws_data.json.
جارد: أي إشارة لمادة لازم تتحل لرقم مادة موجود في القانون المذكور، وإلا البناء بيفشل."""
import json, os, sys

ROOT = '/downloads/ll'
deep = json.load(open(os.path.join(ROOT, 'content/deep.json'), encoding='utf-8'))
laws = json.load(open(os.path.join(ROOT, 'build/laws_data.json'), encoding='utf-8'))

def art(law, aid):
    for a in laws.get(law, {}).get('articles', []):
        if a[5] == aid:
            return a[0], (a[1] or '')
    return None, None

out = []
bad = []
for e in deep['entries']:
    e2 = dict(e)
    if e.get('kind') == 'مادة':
        num, text = art(e['law'], e['aid'])
        if text is None:
            bad.append('%s: مادة مش موجودة %s/%s' % (e['id'], e['law'], e['aid']))
        else:
            e2['text'] = text
            e2['num'] = str(num)
    # نتحقق من كل مادة مشار إليها
    for b in e.get('blocks', []):
        resolved = []
        for aid in b.get('arts', []):
            num, text = art(e.get('law') or 'civil-procedure', aid)
            if text is None:
                # جرّب القانون المدني كبديل للمواد المدنية
                num2, text2 = art('civil-code', aid)
                if text2 is None:
                    bad.append('%s/%s: مادة مش موجودة %s' % (e['id'], b['h'], aid))
                    continue
                resolved.append({'aid': aid, 'num': str(num2), 'law': 'civil-code', 'lawName': 'القانون المدني'})
            else:
                resolved.append({'aid': aid, 'num': str(num), 'law': e.get('law') or 'civil-procedure',
                                 'lawName': e.get('lawName') or 'قانون المرافعات'})
        b['artsResolved'] = resolved
    out.append(e2)

if bad:
    print('deep guard: FAIL')
    for b in bad:
        print('  ', b)
    sys.exit(1)

data = {'updated': deep['updated'], 'entries': out}
js = 'window.DEEP_DATA = ' + json.dumps(data, ensure_ascii=False).replace('<', '\\u003c') + ';\n'
open(os.path.join(ROOT, 'assets/js/deep-data.js'), 'w', encoding='utf-8').write(js)
print('deep data: %d مدخل | %d مادة مشار إليها' % (len(out), sum(len(b.get('artsResolved', [])) for e in out for b in e['blocks'])))
