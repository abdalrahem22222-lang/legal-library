import sys
sys.path.insert(0, 'build')
import srctext as S
l = S.html_lines('/tmp/src/law-1-2000.html')
h = [x for x in l if x.startswith('مادة (') and len(x) < 14][:3]
for x in h:
    print(repr(x), [hex(ord(c)) for c in x])
