import sys
sys.path.insert(0, 'build')
import srctext as S

lines = S.html_lines('/tmp/src/law-150-1950.html')
arts, order = S.parse_articles(lines)
for k in (169, 419):
    t = arts.get(k, '')
    print('=====', k, len(t))
    print(t[-800:])
