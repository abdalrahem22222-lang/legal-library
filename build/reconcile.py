# -*- coding: utf-8 -*-
"""مصالحة أرقام المحتوى: كل مادة في كل قانون — موجودة، ملغاة، ناقصة، معلّمة، وليها شرح ولا لأ."""
import json
import glob
import os
from collections import Counter

rows = []
T = Counter()
for f in sorted(glob.glob('content/laws/*.json')):
    b = os.path.basename(f)[:-5]
    if b.endswith('.summaries'):
        continue
    c = json.load(open(f, encoding='utf-8'))
    arts = c['articles']
    nums = [a['n'] for a in arts]
    distinct = set(nums)
    maxn = max(nums)
    rep_ind = {r['n'] for r in c.get('repealed', [])}
    rep_rng = set()
    for r in (c['meta'].get('repealed') or []):
        rep_rng.update(range(r['from'], r['to'] + 1))
    missing = [n for n in range(1, maxn + 1) if n not in distinct and n not in rep_rng and n not in rep_ind]
    flagged = [a for a in arts if a['level'] in ('auto', 'check')]
    eligible = [a for a in arts if a['level'] in ('both', 'current')]
    sp = os.path.join('content/laws', b + '.summaries.json')
    sums = json.load(open(sp, encoding='utf-8'))['summaries'] if os.path.exists(sp) else {}
    keys = set(sums.keys())
    have = 0
    for a in arts:
        if str(a['n']) in keys or (a.get('aid') and str(a['aid']) in keys):
            have += 1
    row = dict(law=b, entries=len(arts), distinct=len(distinct), maxn=maxn,
               rep_ind=len(rep_ind), rep_rng=len(rep_rng), missing=len(missing),
               flagged=len(flagged), eligible=len(eligible), summaries=have,
               uncovered_eligible=len(eligible) - have)
    rows.append(row)
    for k in ('entries', 'flagged', 'eligible', 'summaries', 'uncovered_eligible', 'missing', 'rep_rng'):
        T[k] += row[k]

hdr = '%-22s %6s %6s %6s %6s %6s %6s %6s'
print(hdr % ('law', 'arts', 'flag', 'elig', 'summ', 'left', 'replR', 'miss'))
for r in rows:
    print(hdr % (r['law'], r['entries'], r['flagged'], r['eligible'], r['summaries'],
                 r['uncovered_eligible'], r['rep_rng'], r['missing']))
print(hdr % ('TOTAL', T['entries'], T['flagged'], T['eligible'], T['summaries'],
             T['uncovered_eligible'], T['rep_rng'], T['missing']))
print()
print('flagged share of all articles: %.1f%%' % (100.0 * T['flagged'] / T['entries']))
print('summary coverage of eligible: %.1f%%' % (100.0 * T['summaries'] / T['eligible']))
