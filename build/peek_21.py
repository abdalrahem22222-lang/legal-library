import sys, json, re
sys.path.insert(0, 'build')
import srctext as S

l = S.html_lines('/tmp/src/law-159-1981.html')
for i, x in enumerate(l):
    if x.startswith('مادة (٢١') or x.startswith('مادة (٢٢') or x.startswith('مادة (٢٣'):
        print(i, repr(x))
        for y in l[i:i + 5]:
            print('    ', y[:160])
        print('---')
