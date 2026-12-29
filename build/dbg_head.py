import sys, re
sys.path.insert(0, 'build')
import srctext as S

l = S.html_lines('/tmp/src/law-1-2000.html')
heads = [x for x in l if x.startswith('مادة')]
print('heads', len(heads))
for h in heads[:5]:
    print(repr(h), '->', S.HEAD.match(h))
print('sample line repr around a heading:')
for i, x in enumerate(l):
    if x.startswith('مادة (١)'):
        print(i, repr(x), repr(l[i - 1]), repr(l[i + 1]))
        break
