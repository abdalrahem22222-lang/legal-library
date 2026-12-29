# -*- coding: utf-8 -*-
"""تقطيع المواد: شيل بقايا كلمة «المادة» من آخر كل مقطع (بتحسب كلمة «ال» زايدة)."""
p = 'build/collate.py'
s = open(p, encoding='utf-8').read()
old = """        body = t[e:end]
        if len(norm(body)) >= 15:"""
new = """        body = t[e:end]
        body = re.sub(r'\\s*\\u0627\\u0644\\s*$', '', body)
        if len(norm(body)) >= 15:"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('segmenter trims marker residue')
