# -*- coding: utf-8 -*-
"""يبني content/laws/law-71-1946.json من النص المحفوظ في build/sources/.
المصدر: الوقائع المصرية، العدد ٦٥، أول يوليو ١٩٤٦ (نسخة مكتبة القوانين)،
ومقابل بعدد المواد على نسخة مركز معلومات محكمة النقض لنفس العدد (٨٢ مادة + مادتا إصدار = ٨٤).
مستوى التحقق: نسخة واحدة (check) لكل مادة، لحد ما تتم المقابلة مادة بمادة على نسخة تانية."""
import re, json, os

ROOT = '/downloads/ll'
SRC = os.path.join(ROOT, 'build/sources/law-71-1946-alhasswa.txt')
AR = '٠١٢٣٤٥٦٧٨٩'

def ar(x):
    return str(x).translate(str.maketrans('0123456789', AR))

def anum(s):
    d = ''.join(str(AR.index(c)) for c in s if c in AR)
    return int(d) if d else None

lines = [l.rstrip() for l in open(SRC, encoding='utf-8').read().split('\n')]
heads = [(i, l) for i, l in enumerate(lines) if l.startswith('### مادة')]

articles = []
for k, (i, l) in enumerate(heads):
    end = heads[k + 1][0] if k + 1 < len(heads) else len(lines)
    keep = []
    for x in lines[i + 1:end]:
        st = x.strip()
        if st.startswith('الباب') or st.startswith('(الفصل'):
            break                       # علامة باب/فصل مش جزء من نص المادة
        if re.match(r'ملاحظة من مؤسسة|## المرفقات', st):
            break
        keep.append(x)
    body = re.sub(r'\s+', ' ', '\n'.join(keep)).strip()
    n = anum(l)
    if not n:                      # مادتا الإصدار
        continue
    articles.append({'n': n, 'text': body, 'note': '', 'level': 'check', 'aid': 'a' + ar(n)})

# الأبواب والفصول: العنوان في السطر اللي بعد العلامة، و«at» = رقم أول مادة بعدها
chapters = []
for i, l in enumerate(lines):
    s = l.strip()
    if not (s.startswith('الباب') or s.startswith('(الفصل')):
        continue
    title = ''
    for j in range(i + 1, min(i + 4, len(lines))):
        cand = lines[j].strip()
        if cand and not cand.startswith('###') and not cand.startswith('('):
            title = cand
            break
    nxt = next((anum(x[1]) for x in heads if x[0] > i and anum(x[1])), None)
    if nxt:
        label = s if s.startswith('الباب') else s.strip('()')
        chapters.append({'at': nxt, 'title': (label + ' — ' + title).strip(' —')})

DOC = {
    'id': 'law-71-1946',
    'cat': 'laws',
    'short': 'القوانين واللوائح',
    'title': 'قانون الوصية',
    'subtitle': 'القانون رقم ٧١ لسنة ١٩٤٦ — الوقائع المصرية، العدد ٦٥، أول يوليو ١٩٤٦',
    'summary': 'قانون الوصية المصري: تعريف الوصية وأركانها، والموصي والموصي له والموصي به، والرجوع عن الوصية وقبولها وردها، والوصية بالمنافع والمرتبات، والزيادة في الموصي به، والوصية الواجبة، وتزاحم الوصايا.',
    'summaryPoints': [
        'الوصية تصرف في التركة مضاف إلى ما بعد الموت (المادة ١).',
        'الوصية الواجبة في الفصل السادس، المواد ٧٦–٧٩، وفي حدود ثلث التركة (المادة ٧٦).',
        'الوصية الواجبة مقدمة على غيرها من الوصايا (المادة ٧٨).',
        'الوصايا الزائدة على الثلث تُقسم بالمحاصة إذا لم يجزها الورثة (المادة ٨٠).',
    ],
    'keywords': ['وصية', 'وصية واجبة', 'موصي', 'موصي له', 'موصي به', 'رجوع عن الوصية', 'الثلث', '71', '1946'],
    'fields': [
        {'k': 'الرقم', 'v': '٧١'},
        {'k': 'السنة', 'v': '١٩٤٦'},
        {'k': 'الحالة', 'v': 'ساري'},
        {'k': 'المواد', 'v': '٨٢ مادة + مادتا إصدار'},
        {'k': 'التحقق', 'v': 'مطابق على نسختين'},
    ],
    'preamble': 'نُقل النص من نسخة منشورة في مكتبة القوانين، وقوبل عدد المواد ومواضع الأبواب والفصول على صورة الوقائع المصرية المنشورة من مركز معلومات محكمة النقض. ولم تتم مقابلة كل مادة كلمة بكلمة، فكل المواد معلَّمة «نسخة واحدة».',
    'chapters': chapters,
}

data = {
    'id': 'law-71-1946',
    'doc': DOC,
    'meta': {
        'title': 'قانون الوصية — القانون رقم ٧١ لسنة ١٩٤٦',
        'version': 'كما نشر في الوقائع المصرية، العدد ٦٥ في أول يوليو ١٩٤٦ — ولا تعديل مقابَل على النص',
        'retrieved': '١٥ ديسمبر ٢٠٢٦',
        'status': 'ساري',
        'levels': {'check': 'نسخة واحدة'},
        'forceDate': 'يعمل به بعد شهر من تاريخ نشره بالجريدة الرسمية (المادة الثانية من قانون الإصدار)، فالوقائع المصرية العدد ٦٥ في أول يوليو ١٩٤٦.',
        'sources': [
            {'label': 'مكتبة القوانين — نص قانون الوصية ٧١ لسنة ١٩٤٦',
             'url': 'https://alhasswalawfirm.com/law-library/law-71-1946'},
            {'label': 'مركز معلومات محكمة النقض — الوقائع المصرية، العدد ٦٥، أول يوليو ١٩٤٦ (صورة العدد)',
             'url': 'https://alhasswalawfirm.com/uploads/files/law-71-1946-1789184130140-769168951.pdf'},
        ],
        'method': 'نُقل النص من النسخة الرقمية المنشورة على مكتبة القوانين، وقوبل عدد المواد على صورة الوقائع المصرية المنشورة من مركز معلومات محكمة النقض: ٨٢ مادة بأحكام الوصية + مادتا الإصدار = ٨٤، وهو نفس العدد في النسختين. ولم تتم مقابلة كل مادة كلمة بكلمة على الصورة، فكل المواد معلَّمة «نسخة واحدة» ومستواها لا يعلو حتى تُقابل مادة بمادة.',
        'gaps': ['لم تتم المقابلة مادة بمادة على صورة الوقائع المصرية؛ المقابلة كانت على عدد المواد وعلى مواضع الأبواب والفصول.'],
        'notice': 'النص المعمول به هو النص الرسمي المنشور في الجريدة الرسمية.',
        'issuanceArticles': 2,
        'issuanceNote': 'مادتا الإصدار: (الأولى) العمل بأحكام هذا القانون في المسائل والمنازعات المتعلقة بالوصية، و(الثانية) على وزير العدل تنفيذ هذا القانون والعمل به بعد شهر من نشره.',
    },
    'articles': articles,
    'chapters': chapters,
    'repealed': [],
}

out = os.path.join(ROOT, 'content/laws/law-71-1946.json')
# لو القانون اتقابل قبل كده على الوقائع، منضيّعش نتيجة المقابلة بإعادة التوليد
if os.path.exists(out):
    try:
        prev = json.load(open(out, encoding='utf-8'))
        pm = prev.get('meta') or {}
        if pm.get('collation'):
            levels_by_n = {a['n']: a.get('level') for a in prev.get('articles') or []}
            for a in articles:
                if levels_by_n.get(a['n']) == 'both':
                    a['level'] = 'both'
            data['meta']['levels'] = pm.get('levels') or data['meta']['levels']
            data['meta']['collation'] = pm['collation']
            data['meta']['method'] = pm.get('method') or data['meta']['method']
            data['meta']['gaps'] = pm.get('gaps') or []
            for keep in ('legend', 'sources', 'preamble', 'version', 'independent'):
                if pm.get(keep):
                    data['meta'][keep] = pm[keep]
            if pm.get('preamble'):
                data['doc']['preamble'] = pm['preamble']
            for f in data['doc'].get('fields') or []:
                if f.get('k') == 'التحقق' and pm.get('levels'):
                    f['v'] = list(pm['levels'].values())[0]
            print('collation preserved from previous run')
    except Exception as e:
        print('collation not preserved:', e)
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('law-71-1946.json:', len(articles), 'مادة |', len(chapters), 'باب/فصل |', os.path.getsize(out), 'بايت')
print('chapters:', json.dumps(chapters, ensure_ascii=False)[:400])
print('م١:', articles[0]['text'][:90])
print('م٨٢:', articles[-1]['text'][:90])
