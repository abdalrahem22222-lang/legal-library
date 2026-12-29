# -*- coding: utf-8 -*-
"""صفحات المواد اللي فيها فروق كلمات حقيقية في ١٧٤/٢٠٢٥."""
import json

m = json.load(open('build/law174-pages.json', encoding='utf-8'))['mapping']
want = {17, 48, 68, 117, 126, 197, 209, 220, 228}
out = {}
for pg, ns in m.items():
    for n in ns:
        if n in want:
            out.setdefault(int(pg), []).append(n)
for pg in sorted(out):
    print('ص', pg, '→', sorted(out[pg]))
