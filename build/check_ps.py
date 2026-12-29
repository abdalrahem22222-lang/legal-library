import sys, json
sys.path.insert(0, 'build')
import srctext as S

lines = S.html_lines('/tmp/src/law-25-1920.html')
arts, order = S.parse_articles(lines)
print('ps-1920 src keys', order)
c = json.load(open('content/laws/ps-1920.json'))
for a in c['articles']:
    src = arts.get(a['n'], '')
    print('  art', a['n'], a['level'], '%.2f' % S.overlap(a['text'], src), 'srclen', len(src))
for r in c['repealed']:
    print('  repealed', r['n'], repr(arts.get(r['n'], '')[:80]))

l2 = S.html_lines('/tmp/src/law-25-1929.html')
a2, o2 = S.parse_articles(l2)
print('ps-1929 art25 src:', repr(a2.get(25, '')[:250]))
p = json.load(open('content/laws/ps-1929.json'))
print('ps-1929 art25 loaded:', repr([x for x in p['articles'] if x['n'] == 25][0]['text'][:250]))
