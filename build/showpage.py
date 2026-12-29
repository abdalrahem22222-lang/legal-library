# -*- coding: utf-8 -*-
"""طباعة رأس صفحات محددة من نص الجريدة الرسمية لمعرفة أرقام المواد فيها."""
import sys

t = open('/tmp/oj174.txt', encoding='utf-8').read()
pages = t.split('\f')
for a in sys.argv[1:]:
    i = int(a)
    body = pages[i - 1].replace('\u202b', '').replace('\u202c', '').replace('\u202a', '')
    lines = [l.strip() for l in body.split('\n') if l.strip()]
    print('=== text page', i)
    print(' | '.join(lines[:14])[:700])
    print()
