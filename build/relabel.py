#!/usr/bin/env python3
"""يعيد تصنيف مستوى التحقق لكل القوانين:
 both  = تطابق بعد تطبيع ضيق (shingles) — «مصدران»
 auto  = تشابه كلمات ٨٠٪ بس — «تشابه آلي — يحتاج مراجعة»
 check = لا تطابق — «مراجعة»
ويحدّث content/laws/*.json
"""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(__file__))
from extract import parse, shingles, norm  # noqa

BASE = '/downloads/legal-library'
cache = os.path.join(BASE, 'build/.cache')
os.makedirs(cache, exist_ok=True)

def fetch_pdf(url, out):
    r = subprocess.run(['curl', '-sSL', '--max-time', '60', '-A', 'Mozilla/5.0', '-o', out, url],
                       capture_output=True)
    return os.path.exists(out) and os.path.getsize(out) > 10000

rows = []
for fn in sorted(os.listdir(os.path.join(BASE, 'content/laws'))):
    if not fn.endswith('.json') or fn.endswith('.summaries.json'):
        continue
    path = os.path.join(BASE, 'content/laws', fn)
    d = json.load(open(path, encoding='utf-8'))
    lid = d['id']
    pdf = next((s['url'] for s in d['meta'].get('sources', []) if s['url'].lower().endswith('.pdf')), None)
    txt_path = os.path.join(cache, lid + '.cmp.txt')
    if not os.path.exists(txt_path):
        if not pdf:
            print(lid, 'no pdf source -> unchanged'); continue
        tmp = os.path.join(cache, lid + '.pdf')
        if not fetch_pdf(pdf, tmp):
            print(lid, 'pdf download failed -> unchanged'); continue
        subprocess.run(['pdftotext', '-layout', tmp, txt_path], capture_output=True)
    if not os.path.exists(txt_path):
        print(lid, 'no text -> unchanged'); continue
    cmp_text = open(txt_path, encoding='utf-8', errors='ignore').read()
    corpus = shingles(norm(cmp_text))
    cwords = set(w for w in norm(cmp_text) if len(w) > 2)
    moved = 0
    counts = {'both': 0, 'auto': 0, 'check': 0}
    for a in d['articles']:
        t = a.get('text', '')
        if not t.strip():
            a['level'] = 'check'; counts['check'] += 1; continue
        sh = shingles(norm(t))
        words = [w for w in norm(t) if len(w) > 2]
        sr = len(sh & corpus) / len(sh) if len(sh) >= 3 else 0
        wc = len([w for w in words if w in cwords]) / len(words) if words else 0
        old = a.get('level')
        if sr >= 0.55:
            new = 'both'
        elif wc >= 0.8:
            new = 'auto'
        else:
            new = 'check'
        a['level'] = new
        counts[new] += 1
        if old == 'both' and new != 'both':
            moved += 1
    d['meta']['counts'] = counts
    json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    rows.append((lid, counts, moved))
    print(f"{lid}: both={counts['both']} auto={counts['auto']} check={counts['check']} | moved out of both={moved}")

print('\nTOTAL moved:', sum(r[2] for r in rows))
