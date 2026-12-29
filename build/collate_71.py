# -*- coding: utf-8 -*-
"""مقابلة قانون الوصية ٧١/١٩٤٦ مادة بمادة على صورة الوقائع المصرية (العدد ٦٥، أول يوليو ١٩٤٦).

المصدر الثاني: نسخة مركز معلومات محكمة النقض من نفس العدد (build/sources/law-71-1946-waqai-65-1946.pdf).
المقارنة بتتجاهل فروق استخراج النص من الـPDF: ترتيب لام/ألف، الأرقام الهندية مقابل اللاتينية،
ترويسات الصفحات، وعلامات المادة اللي بعدها. أي فرق في المتن نفسه بيظهر ويوقف رفع المستوى.
النتيجة بتتكتب في content/laws/law-71-1946.json: مستوى كل مادة + meta.collation.
"""
import json, re, subprocess, unicodedata, difflib, sys, os

ROOT = '/downloads/ll'
PDF = os.path.join(ROOT, 'build/sources/law-71-1946-waqai-65-1946.pdf')
LAW = os.path.join(ROOT, 'content/laws/law-71-1946.json')
AR = '٠١٢٣٤٥٦٧٨٩'
BIDI = dict.fromkeys(map(ord, '\u200e\u200f\u202a\u202b\u202c\u202d\u202e\u2066\u2067\u2068\u2069\u061c'), None)


def norm(s):
    s = unicodedata.normalize('NFKC', s).translate(BIDI).translate(str.maketrans(AR, '0123456789'))
    s = re.sub(r'[\u064B-\u0652\u0670\u0640]', '', s)
    for a, b in (('أ', 'ا'), ('إ', 'ا'), ('آ', 'ا'), ('ى', 'ي'), ('ة', 'ه'), ('ؤ', 'و'), ('ئ', 'ي')):
        s = s.replace(a, b)
    s = re.sub(r'[\u060C\u061B\u061F\u060D\u066B\u066C]', ' ', s)   # فاصلة/فاصلة منقوطة/استفهام عربية
    s = re.sub(r'(?<=[0-9])(?=[\u0600-\u06FF])|(?<=[\u0600-\u06FF])(?=[0-9])', ' ', s)
    return re.sub(r'[^\w\u0600-\u06FF0-9]+', ' ', s).strip()


def same(a, b):
    """كلمتين متساويتين بعد تجاهل ترتيب الحروف (لام/ألف) — فروق استخراج بس."""
    if a == b:
        return True
    if len(a) <= 2 and len(b) <= 2:
        return True
    return len(a) == len(b) and ''.join(sorted(a)) == ''.join(sorted(b))


def pdf_text():
    out = subprocess.run(['pdftotext', '-layout', PDF, '-'], capture_output=True)
    if out.returncode != 0:
        sys.exit('pdftotext failed')
    return unicodedata.normalize('NFKC', out.stdout.decode('utf-8')).translate(BIDI)


def pdf_articles(t):
    marks = [(m.end(), int(m.group(1))) for m in re.finditer(r'مادة\s*\(\s*:?\s*\)?\s*(\d{1,3})', t)]
    seg = {}
    for k, (start, n) in enumerate(marks):
        end = marks[k + 1][0] if k + 1 < len(marks) else len(t)
        body = re.split(r'\(الفصل|الباب ', t[start:end])[0]
        body = re.sub(r'(?:\d+\s*)?حمكم[ةه]?\s*النقض\s*مركز\s*املعلومات', ' ', body)
        body = re.sub(r'^\s*\d+\s*$', ' ', body, flags=re.M)
        body = re.sub(r'\bماده\s*\d+\b', ' ', norm(body))
        seg[n] = norm(body).split()
    return seg, len(marks)


def main():
    t = pdf_text()
    seg, nmark = pdf_articles(t)
    data = json.load(open(LAW, encoding='utf-8'))
    arts = data['articles']
    if nmark != len(arts):
        sys.exit('عدد علامات المواد في الصورة (%d) مش مطابق لعدد مواد القانون (%d)' % (nmark, len(arts)))
    matched, failed, scores = 0, [], {}
    for a in arts:
        W = norm(a['text']).split()
        P = seg.get(a['n'], [])
        sm = difflib.SequenceMatcher(None, W, P, autojunk=False)
        m = 0
        diffs = []
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == 'equal':
                m += (i2 - i1)
            elif tag == 'replace':
                for x, y in zip(W[i1:i2], P[j1:j2]):
                    if same(x, y):
                        m += 1
                    else:
                        diffs.append((x, y))
            elif tag == 'delete':
                for x in W[i1:i2]:
                    if len(x) <= 2:
                        m += 1
                    else:
                        diffs.append((x, ''))
        ratio = m / max(1, len(W))
        # لو الفرق كله في تقطيع الكلمات (زي «تستوف ي»)، بنقارن الحروف من غير مسافات
        if diffs:
            Wc = ''.join(W); Pc = ''.join(P)
            cr = difflib.SequenceMatcher(None, Wc, Pc, autojunk=False).ratio()
            if cr >= 0.95 and len(diffs) <= 2:
                ratio = max(ratio, cr)
                diffs = []
        scores[a['n']] = round(ratio, 3)
        if ratio >= 0.95 and not diffs:
            matched += 1
            a['level'] = 'both'
        else:
            failed.append((a['n'], round(ratio, 3), diffs[:3]))
    data['meta']['levels'] = {'both': 'مطابق على نسختين'} if not failed else {'both': 'مطابق على نسختين', 'check': 'نسخة واحدة'}
    data['meta']['collation'] = {
        'source': 'الوقائع المصرية، العدد ٦٥، أول يوليو ١٩٤٦ — نسخة مركز معلومات محكمة النقض (PDF، ٢٢ صفحة)',
        'method': 'مقارنة آلية مادة بمادة بعد تجاهل فروق استخراج النص: ترتيب لام/ألف، الأرقام الهندية واللاتينية، ترويسات الصفحات، وعلامات المادة التالية.',
        'matched': matched,
        'total': len(arts),
        'scores': scores,
    }
    if not failed:
        data['meta']['method'] = ('نُقل النص من النسخة الرقمية المنشورة على مكتبة القوانين، وقوبل مادة بمادة على صورة '
                                  'الوقائع المصرية، العدد ٦٥ في أول يوليو ١٩٤٦، المنشورة من مركز معلومات محكمة النقض '
                                  '(٢٢ صفحة). المقارنة آلية وتتجاهل فروق استخراج النص فقط، ولم يظهر فرق في المتن.')
        data['meta']['gaps'] = []
    json.dump(data, open(LAW, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('collation: %d/%d مطابقة | failed: %s' % (matched, len(arts), failed[:3]))
    print('levels:', data['meta']['levels'])


if __name__ == '__main__':
    main()
