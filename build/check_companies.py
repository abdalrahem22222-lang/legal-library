import sys, json
sys.path.insert(0, 'build')
import srctext as S

l = S.html_lines('/tmp/src/law-159-1981.html')
arts, order = S.parse_articles(l)
c = json.load(open('content/laws/companies-law.json'))
loaded = [a['n'] for a in c['articles']]
repealed = [r['n'] for r in c.get('repealed', [])]
print('source blocks', len(order))
print('source base numbers', len([k for k in order if '/' not in str(k)]))
print('source mokarrar', [k for k in order if '/' in str(k)])
print('loaded', len(loaded), 'base', len([n for n in loaded if loaded.count(n) == 1]))
print('repealed', repealed)
srcset = set(int(str(k).split('/')[0]) for k in order)
print('base numbers in source not in loaded/repealed:', sorted(srcset - set(loaded) - set(repealed)))
print('loaded numbers not in source:', sorted(set(loaded) - srcset))
# مكرر: which numbers appear more than once in loaded
from collections import Counter
cc = Counter(loaded)
print('loaded duplicates:', {k: v for k, v in cc.items() if v > 1})
cs = Counter(int(str(k).split('/')[0]) for k in order)
print('source duplicates:', {k: v for k, v in cs.items() if v > 1})
