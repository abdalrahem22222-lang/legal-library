# -*- coding: utf-8 -*-
"""المقطّع: عنوان الباب/الفصل اللي بييجي بعد المادة بيتحسب جوه المادة — نشيله."""
p = 'build/collate.py'
s = open(p, encoding='utf-8').read()
old = """        body = re.sub(r'\\s*\\u0627\\u0644\\s*$', '', body)"""
new = """        body = re.sub(r'\\s*\\u0627\\u0644\\s*$', '', body)
        # عنوان باب/فصل بيتبع المادة في نص المصدر — مش جزء من المتن
        body = re.split(r'\\n\\s*(?:\\u0627\\u0644\\u0628\\u0627\\u0628|\\u0627\\u0644\\u0641\\u0635\\u0644)\\b', body)[0]"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('segmenter cuts chapter headings')
