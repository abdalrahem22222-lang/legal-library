import sys, json, re, html
sys.path.insert(0, 'build')
import srctext as S

s = open('/tmp/src/law-1-2000.html', encoding='utf-8', errors='replace').read()
t = re.sub(r'<script[\s\S]*?</script>', '', s)
t = re.sub(r'<[^>]+>', '\n', t)
t = html.unescape(t)
lines = [l.strip() for l in t.split('\n') if l.strip()]
for l in lines[:110]:
    if 'تعديل' in l or 'النص الرسمي' in l or 'الجريدة' in l:
        print('HDR:', l[:200])

print('--- ps overlaps after footnote cut ---')
for law, page in [('ps-1920', 'law-25-1920'), ('ps-1929', 'law-25-1929'), ('ps-proc-2000', 'law-1-2000')]:
    l = S.html_lines('/tmp/src/%s.html' % page)
    arts, order = S.parse_articles(l)
    c = json.load(open('content/laws/%s.json' % law))
    res = []
    for i, a in enumerate(c['articles']):
        k = order[i] if i < len(order) else None
        res.append(S.overlap(a['text'], arts.get(k, '')))
    print(law, 'n=%d' % len(res), 'exact(1.0)=%d' % sum(1 for r in res if r >= 0.999),
          'min=%.2f' % min(res), 'below .95:', [round(r, 2) for r in res if r < 0.95])
