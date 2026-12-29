import io, json, re

s = io.open('assets/js/library.js', encoding='utf-8').read()
out = {}
for pat in ['caseTypes', 'forms', 'procedures', 'memos']:
    i = s.index('L.' + pat + ' = [')
    j = s.index('\n  ];', i)
    block = s[i:j]
    for m in re.finditer(r"id: '([^']+)'", block):
        out.setdefault(pat, []).append(m.group(1))
for k, v in out.items():
    print(k, len(v))
    print('  ', ', '.join(v))
