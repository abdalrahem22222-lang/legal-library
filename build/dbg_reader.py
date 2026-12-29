import re
s = open('build/reader.js', encoding='utf-8').read()
for kw in ['exCount', 'flCount', '.ex', '.fl', 'summar', 'شرح']:
    idx = [m.start() for m in re.finditer(re.escape(kw), s)]
    print(kw, len(idx))
    for i in idx[:4]:
        print('   ', s[max(0, i - 60):i + 80].replace('\n', ' '))
