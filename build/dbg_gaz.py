import unicodedata
import re

raw = open('/tmp/src/crim-gaz.txt', encoding='utf-8').read()
n = unicodedata.normalize('NFKC', raw)
lines = [l.strip() for l in n.split('\n')]
cand = [l for l in lines if 'ادة' in l and len(l) < 40]
print('short lines with ada:', len(cand))
for l in cand[:12]:
    print(repr(l))
print('--- lines 40..70 ---')
for l in lines[40:70]:
    print(repr(l[:100]))
