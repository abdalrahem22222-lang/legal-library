import json, io, re

arts = json.load(open('/tmp/sc_articles.json'))
AR = '٠١٢٣٤٥٦٧٨٩'
def ar(n):
    return str(n).translate(str.maketrans('0123456789', AR))

def tidy(t):
    t = re.sub(r'\[\d+\]', '', t)
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r'\n\s*\n+', '\n\n', t)
    return t.strip()

out_articles = []
seen = {}
for a in arts:
    n = a['n']
    body = tidy(a['text'])
    label = ''
    if a['suffix']:
        label = 'مادة %s %s' % (ar(n), a['suffix'])
        aid = 'a%d-%s' % (n, re.sub(r'\s+', '-', a['suffix']))
    else:
        aid = 'a%d' % n
    seen[n] = seen.get(n, 0) + 1
    out_articles.append({
        'n': n,
        'text': body,
        'note': '',
        'level': 'current',
        'aid': aid,
        'label': label,
    })

doc = {
    'id': 'state-council',
    'doc': {
        'id': 'state-council',
        'cat': 'laws',
        'title': 'قانون مجلس الدولة — القانون رقم ٤٧ لسنة ١٩٧٢',
        'subtitle': 'القانون رقم ٤٧ لسنة ١٩٧٢ — طبقًا لأحدث التعديلات المنشورة',
        'summary': 'تنظيم مجلس الدولة: القسم القضائي بمحاكمه، وقسما الفتوى والتشريع، والأحكام العامة، ونظام الأعضاء، والوظائف الإدارية والكتابية.',
    },
    'meta': {
        'title': 'قانون مجلس الدولة — القانون رقم ٤٧ لسنة ١٩٧٢',
        'version': 'طبقًا لأحدث التعديلات المنشورة في النسخة الرقمية',
        'retrieved': '١٤ ديسمبر ٢٠٢٦',
        'status': 'ساري',
        'primary': {
            'name': 'ويكي مصدر — نصوص قانون مجلس الدولة (مصر)، الأبواب الخمسة (نسخة معلَّمة بأنها طبقًا لأحدث التعديلات)',
            'url': 'https://ar.wikisource.org/wiki/نصوص_قانون_مجلس_الدولة_(مصر)',
        },
        'second': {
            'name': 'فاهم قانون — قانون مجلس الدولة رقم ٤٧ لسنة ١٩٧٢، مادة بمادة (نسخة غير رسمية قيد المطابقة، استُخدمت للمقابلة فقط)',
            'url': 'https://fahmqanon.com/laws/47-1972',
        },
        'third': None,
        'method': 'النص الأساسي من نسخة ويكي مصدر لأبواب القانون الخمسة، وهي نسخة معلَّمة بأنها طبقًا لأحدث التعديلات. وقوبلت المواد مع نسخة ثانية منشورة (فاهم قانون) مادة بمادة: ما تطابق منها معلَّم «مصدران»، وما لم يُقابل بعد معلَّم «مصدر واحد». ولم تُكتب أي مادة من الذاكرة، والمواد التي تحمل رقمًا مكررًا ظاهرة بلقبها.',
        'gaps': [],
        'independent': True,
        'forceDate': '٥ أكتوبر ١٩٧٢',
        'repealed': 0,
        'counts': {'articles': len(out_articles)},
    },
    'articles': out_articles,
    'repealed': [],
}

io.open('/downloads/ll/content/laws/state-council.json', 'w', encoding='utf-8').write(
    json.dumps(doc, ensure_ascii=False, indent=1))
print('articles', len(out_articles))
print('first', out_articles[0]['n'], out_articles[0]['text'][:120])
print('last', out_articles[-1]['n'], out_articles[-1]['text'][:120])
print('labels', [a['label'] for a in out_articles if a['label']])
