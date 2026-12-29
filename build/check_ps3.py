import sys, json
sys.path.insert(0, 'build')
import srctext as S

# مقارنة نص المكتبة مع نص الصفحة المصدر، بالمادة (مش بالترتيب)
for law, page in [('ps-1920', 'law-25-1920'), ('ps-1929', 'law-25-1929'), ('ps-proc-2000', 'law-1-2000')]:
    l = S.html_lines('/tmp/src/%s.html' % page)
    arts, order = S.parse_articles(l)
    c = json.load(open('content/laws/%s.json' % law))
    print('==', law, 'src arts', len(order), 'loaded', len(c['articles']))
    # مطابقة بالرقم مع ترتيب المكرر
    used = set()
    low = []
    for a in c['articles']:
        n = a['n']
        cands = [k for k in order if str(k).split('/')[0] == str(n) and k not in used]
        best = (0.0, None)
        for k in cands:
            r = S.overlap(a['text'], arts[k])
            if r > best[0]:
                best = (r, k)
        if best[1]:
            used.add(best[1])
        if best[0] < 0.95:
            low.append((n, round(best[0], 2), a['level']))
    print('   exact/1.0 =', len(c['articles']) - len(low), '| below .95 =', len(low), low[:12])
