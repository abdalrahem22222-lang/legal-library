import sys, json
sys.path.insert(0, 'build')
import srctext as S

l = S.html_lines('/tmp/src/law-1-2000.html')
print('lines', len(l))
for x in l[80:120]:
    print('  ', x[:110])
print('--- headings by regex ---')
arts, order = S.parse_articles(l)
print(len(order), order[:8], order[-5:])
