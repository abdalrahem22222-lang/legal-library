import sys, json
sys.path.insert(0, 'build')
import srctext as S

l = S.html_lines('/tmp/src/law-159-1981.html')
arts, order = S.parse_articles(l)
c = json.load(open('content/laws/companies-law.json'))
loaded = [a for a in c['articles'] if a['n'] == 129]
print('LOADED 129 count', len(loaded))
for a in loaded:
    print('  aid', a.get('aid'), 'label', a.get('label'), 'rep', a.get('rep'), '|', a['text'][:100].replace('\n', ' '))
print()
for k in order:
    if str(k).split('/')[0] in ('129', '135'):
        print('SRC', k, '|', arts[k][:110].replace('\n', ' '))
