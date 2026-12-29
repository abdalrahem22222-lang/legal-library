#!/usr/bin/env python3
"""استخراج مواد قانون من صفحة مكتبة القوانين + تعليم مستوى التحقق مقابل نص تاني.
الاستخدام: extract.py <law-id> <page-url> [compare.txt]
"""
import sys, re, html, json, subprocess, os

AR = '٠١٢٣٤٥٦٧٨٩'
EAST = ''.join(chr(0x06F0 + i) for i in range(10))  # ۰-۹

def toint(s):
    s = s.translate({ord(c): str(i) for i, c in enumerate(AR)})
    s = s.translate({ord(c): str(i) for i, c in enumerate(EAST)})
    m = re.search(r'[0-9]+', s)
    return int(m.group(0)) if m else None

def norm(t):
    t = t.translate({ord(c): str(i) for i, c in enumerate(AR)})
    t = t.translate({ord(c): str(i) for i, c in enumerate(EAST)})
    t = re.sub(r'[\u064B-\u0652\u0670\u0640\u202a-\u202e\u200e\u200f\u2066-\u2069]', '', t)
    t = re.sub(r'[أإآٱ]', 'ا', t)
    for a, b in [('ى','ي'),('ة','ه'),('ؤ','و'),('ئ','ي')]:
        t = t.replace(a, b)
    t = re.sub(r'[^0-9A-Za-z\u0600-\u06FF]+', ' ', t)
    return t.split()

def shingles(words, k=4):
    return set(' '.join(''.join(sorted(w)) for w in words[i:i+k]) for i in range(len(words)-k+1))

def fetch(url, out):
    subprocess.run(['curl','-sSL','-A','Mozilla/5.0','-o',out,url], check=True, timeout=90)

def parse(page_html):
    chunks = re.split(r'<h3>(.*?)</h3>', page_html, flags=re.S)
    arts, issuance = [], []
    for i in range(1, len(chunks), 2):
        head = html.unescape(re.sub(r'<[^>]+>', '', chunks[i])).strip()
        body = chunks[i+1] if i+1 < len(chunks) else ''
        m = re.match(r'مادة\s*\(([^)]+)\)', head)
        if not m:
            continue
        inner = m.group(1).strip()
        n = toint(inner)
        dup = 1 if 'مكرر' in inner else 0
        ps = [re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', p))).strip()
              for p in re.findall(r'<p[^>]*>(.*?)</p>', body, flags=re.S)]
        text = '\n\n'.join([p for p in ps if p])
        if n is None:
            issuance.append({'label': inner, 'text': text})
            continue
        arts.append({'n': n, 'dup': dup, 'text': text})
    return arts, issuance

def main():
    law_id, url = sys.argv[1], sys.argv[2]
    cmp_file = sys.argv[3] if len(sys.argv) > 3 else None
    tmp = f'/tmp/{law_id}.html'
    fetch(url, tmp)
    page = open(tmp, encoding='utf-8', errors='ignore').read()
    arts, issuance = parse(page)
    corpus = set()
    corpus_words = set()
    if cmp_file and os.path.exists(cmp_file):
        cmp_text = open(cmp_file, encoding='utf-8', errors='ignore').read()
        corpus = shingles(norm(cmp_text))
        corpus_words = set(w for w in norm(cmp_text) if len(w) > 2)
    out = []
    both = chk = 0
    for a in arts:
        t = a['text'].strip()
        lvl = 'current'
        ratio = None
        if corpus and t:
            sh = shingles(norm(t))
            words = [w for w in norm(t) if len(w) > 2]
            wc = round(len([w for w in words if w in corpus_words]) / len(words), 2) if words else 0
            if len(sh) >= 3:
                ratio = round(len(sh & corpus) / len(sh), 2)
            else:
                ratio = wc
            lvl = 'both' if (ratio >= 0.55 or wc >= 0.8) else 'check'
            if lvl == 'both': both += 1
            else: chk += 1
        out.append({'n': a['n'], 'dup': a['dup'], 'text': t, 'level': lvl, 'ratio': ratio})
    json.dump({'articles': out, 'issuance': issuance},
              open(f'/tmp/{law_id}-extracted.json', 'w'), ensure_ascii=False)
    nums = [a['n'] for a in out]
    print(f'{law_id}: articles={len(out)} max={max(nums) if nums else 0} both={both} check={chk} issuance={len(issuance)}')
    gaps = [n for n in range(1, (max(nums) if nums else 0) + 1) if n not in nums]
    print('gaps:', gaps[:20], '...' if len(gaps) > 20 else '')

if __name__ == '__main__':
    main()
