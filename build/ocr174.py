# -*- coding: utf-8 -*-
"""OCR عربي لصفحات الجريدة الرسمية ١٧٤/٢٠٢٥ اللي فيها موادنا المتبقية.

بينتج /tmp/ocr174/pNNN.txt لكل صفحة، وبيتخطى الصفحات اللي اتعملت قبل كده (يقدر يكمل لو اتقطع).
الاستخدام: python3 build/ocr174.py [--all]
"""
import json, os, subprocess, sys

ROOT = '/downloads/ll'
OUT = '/tmp/ocr174'
PDF = '/tmp/oj174.pdf'
os.makedirs(OUT, exist_ok=True)

idx = json.load(open(ROOT + '/build/oj174-pageindex.json', encoding='utf-8'))
d = json.load(open(ROOT + '/content/laws/crim-procedure-2025.json', encoding='utf-8'))

if '--all' in sys.argv:
    pages = sorted({p for v in idx.values() for p in v})
else:
    need = [a['n'] for a in d['articles'] if a.get('level') != 'both']
    pages = sorted({idx[str(n)][0] for n in need if str(n) in idx})

done = 0
for p in pages:
    txt = '%s/p%03d.txt' % (OUT, p)
    if os.path.exists(txt) and os.path.getsize(txt) > 200:
        continue
    png = '/tmp/ocr174/p%03d.png' % p
    subprocess.run(['pdftoppm', '-f', str(p), '-l', str(p), '-r', '300', '-png', PDF,
                    png[:-4]], check=True)
    src = png if os.path.exists(png) else png[:-4] + '-%03d.png' % p
    subprocess.run(['tesseract', src, txt[:-4], '-l', 'ara', '--psm', '6'],
                   check=True, env=dict(os.environ, TESSDATA_PREFIX='/tmp/tess'))
    done += 1
print('صفحات مطلوبة:', len(pages), '| اتعملت دلوقتي:', done)
