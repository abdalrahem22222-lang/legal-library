import json, re, io

d = json.load(open('/tmp/sc2.json'))
order = ['القسم_القضائي', 'قسما_الفتوى_و_التشريع', 'أحكام_عامة', 'في_نظام_أعضاء_مجلس_الدولة', 'الوظائف_الادارية_والكتابية']
pages = {}
for item in d:
    key = item['url'].split('/')[-1]
    pages[key] = item.get('text') or ''

for k in order:
    t = pages.get(k, '')
    arts = re.findall(r'مادة\s*\(?([٠-٩0-9]+)\)?\s*[:：]', t)
    print(k, 'chars', len(t), 'article markers', len(arts), arts[:8])

# combined text
alltext = '\n\n'.join(pages[k] for k in order)
open('/tmp/state_council_raw.txt', 'w', encoding='utf-8').write(alltext)
nums = re.findall(r'مادة\s*\(?([٠-٩0-9]+)\)?\s*[:：]', alltext)
def to_int(s):
    return int(s.translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')))
ns = [to_int(x) for x in nums]
print('total markers', len(ns), 'min', min(ns), 'max', max(ns), 'unique', len(set(ns)))
missing = [i for i in range(1, max(ns) + 1) if i not in set(ns)]
print('missing', missing[:40], 'count', len(missing))
