import json, glob, re, os
pats = ['___', 'يُستبدل بنص', 'يستبدل بنص', 'الجريدة الرسمية - العدد', 'الجريدة الرسمية – العدد',
        'قُضى بعدم دستورية', 'تُضاف مواد جديدة', 'مصححة بالاستدراك', 'العدد ٢٧']
for f in sorted(glob.glob('content/laws/*.json')):
    c = json.load(open(f))
    hits = []
    for a in c['articles']:
        t = a.get('text') or ''
        for p in pats:
            if p in t:
                hits.append((a['n'], p, t[:60].replace('\n', ' '), len(t)))
                break
    print(os.path.basename(f), 'articles', len(c['articles']), 'suspicious', len(hits))
    for h in hits[:6]:
        print('   ', h)
