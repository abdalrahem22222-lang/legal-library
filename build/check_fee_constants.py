# -*- coding: utf-8 -*-
"""جارد الحاسبات: يمنع انحراف أرقام حاسبة الرسوم عن نص المادتين في المكتبة.
كل رقم في الحاسبة (الفئات، الحدود القصوى، الرسوم الثابتة) لازم يطابق رقمًا في نص المادة المنشورة،
فلو اتغير نص المادة أو اتغير رقم في الحاسبة من غير التاني، البناء يفشل."""
import json, re, sys

LAW = '/downloads/ll/content/laws/judicial-fees-1944.json'
CALC = '/downloads/ll/calculators.html'
AR = '٠١٢٣٤٥٦٧٨٩'

def ar2int(s):
    return int(''.join(str(AR.index(ch)) if ch in AR else ch for ch in s))

def nums(text):
    """كل الأرقام في النص، عربية أو لاتينية، بترتيب ظهورها."""
    out = []
    for m in re.finditer(r'[٠-٩]+|[0-9]+', text):
        try:
            out.append(ar2int(m.group(0)))
        except ValueError:
            pass
    return out

def fail(msg):
    print('fees guard: FAIL — ' + msg)
    sys.exit(1)

law = json.load(open(LAW, encoding='utf-8'))
arts = {a['n']: a for a in law['articles']}
for n in (1, 3, 4, 9):
    if n not in arts:
        fail('المادة %s مش موجودة في ملف القانون' % n)

t1, t3, t4, t9 = (arts[n]['text'] for n in (1, 3, 4, 9))

# ---------- من النص ----------
# المادة ١: الفئات ٢٪ حتى ٢٥٠، ٣٪ حتى ٢٠٠٠، ٤٪ حتى ٤٠٠٠، ٥٪ فيما زاد
m = re.findall(r'([٠-٩]+)\s*%', t1)
if len(m) < 4:
    fail('مش لاقي أربع نسب في المادة ١')
pcts_text = [ar2int(x) for x in m[:4]]
if pcts_text != [2, 3, 4, 5]:
    fail('نسب المادة ١ اتغيرت في النص: %s' % pcts_text)
brackets_text = [250, 2000, 4000]
for b in brackets_text:
    if str(b).translate(str.maketrans('0123456789', AR)) not in t1:
        fail('حد الفئة %d مش موجود في نص المادة ١' % b)
# الرسوم الثابتة في المادة ١ (الفقرة الثانية) بالترتيب: مستعجل، جزئي، كلي، إفلاس
seg1 = t1.split('مجهولة القيمة')[-1]
fixed1_text = nums(seg1)[:4]
if fixed1_text != [10, 5, 15, 50]:
    fail('الرسوم الثابتة في المادة ١ اتغيرت: %s' % fixed1_text)
# المادة ٣: ١٠ / ١٥ / ٣٠
fixed3_text = nums(t3.split('مجهولة القيمة')[-1])[:3]
if fixed3_text != [10, 15, 30]:
    fail('الرسوم الثابتة في المادة ٣ اتغيرت: %s' % fixed3_text)
# المادة ٤: ٧٥ نقض و٤٠ وقف تنفيذ
fixed4_text = nums(t4)[:2]
if fixed4_text != [75, 40]:
    fail('الرسوم الثابتة في المادة ٤ اتغيرت: %s' % fixed4_text)
# المادة ٩: السقوف مكتوبة في النص بالحروف، فالمطابقة على لفظ النص نفسه
CAP_WORDS = [
    ('أكثر من ألف جنيه', 'أربعين ألف', 1000, 40000),
    ('أكثر من ألفي جنيه', 'مائة ألف', 2000, 100000),
    ('أكثر من خمسة آلاف', 'مليون', 5000, 1000000),
    ('أكثر من عشرة آلاف', None, 10000, None),
]
pos = 0
for cap_word, thr_word, cap_val, thr_val in CAP_WORDS:
    i = t9.find(cap_word, pos)
    if i < 0:
        fail('لفظ السقف «%s» مش موجود في نص المادة ٩' % cap_word)
    pos = i + len(cap_word)
    if thr_word and thr_word not in t9[i:i + 220]:
        fail('حد السقف «%s» مش موجود في جملة السقف %d' % (thr_word, cap_val))
caps_text = [(c, t) for _, _, c, t in CAP_WORDS]

# المادة ٩: الأساس هو المحكوم به في جميع الأحوال — النص نفسه موجود، والحاسبة ما بترجعش لمنطق «أكبر من قيمة الدعوى بس»
if 'وفي جميع الأحوال' not in t9:
    fail('قاعدة «وفي جميع الأحوال، يسوى الرسم على أساس ما حكم به» مش موجودة في نص المادة ٩')

# ---------- من الحاسبة ----------
calc = open(CALC, encoding='utf-8').read()
rates_code = re.findall(r'\{ to: (\d+|Infinity), pct: (\d+) \}', calc)
if len(rates_code) != 4:
    fail('مش لاقي أربع فئات في كود الحاسبة')
rates_code = [(int(t) if t != 'Infinity' else None, int(p)) for t, p in rates_code]
exp_rates = [(250, 2), (2000, 3), (4000, 4), (None, 5)]
if rates_code != exp_rates:
    fail('فئات الحاسبة مش مطابقة للمادة ١: %s' % rates_code)

caps_code = re.findall(r'\{ to: (\d+|Infinity), cap: (\d+) \}', calc)
if len(caps_code) != 4:
    fail('مش لاقي أربع سقوف في كود الحاسبة')
caps_code = [(int(c), int(t) if t != 'Infinity' else None) for t, c in caps_code]
exp_caps = [(1000, 40000), (2000, 100000), (5000, 1000000), (10000, None)]
if caps_code != exp_caps:
    fail('سقوف الحاسبة مش مطابقة للمادة ٩: %s' % caps_code)

fixed_code = re.findall(r"\['([^']*)', (\d+)\]", calc)
fixed_code_vals = [int(v) for _, v in fixed_code]
exp_fixed = [10, 5, 15, 50, 10, 15, 30, 75, 40]
if fixed_code_vals[:9] != exp_fixed:
    fail('الرسوم الثابتة في الحاسبة مش مطابقة للمواد ١ و٣ و٤: %s' % fixed_code_vals[:9])

# الرسوم الثابتة في النص كذلك بالترتيب نفسه
if fixed1_text + fixed3_text + fixed4_text != exp_fixed:
    fail('ترتيب الرسوم الثابتة في النصوص مش مطابق: %s' % (fixed1_text + fixed3_text + fixed4_text))

# ---------- منطق التسوية على المحكوم به ----------
if 'j > v' in calc or 'j>v' in calc:
    fail('الحاسبة رجعت تقارن المحكوم به بقيمة الدعوى؛ المادة ٩ بتسوّي الرسم على المحكوم به في جميع الأحوال')
if "base = j; settled = true;" not in calc:
    fail('مفيش في الحاسبة فرع بيسوّي الرسم على المحكوم به في جميع الأحوال')
if 'يُرد' not in calc or 'يُستكمل' not in calc:
    fail('الحاسبة مش بتوضح فرق الرسم (يُرد أو يُستكمل)')

print('fees guard: ok (فئات %s | سقوف %s | ثابتة %s | التسوية على المحكوم به في جميع الأحوال — كلها مطابقة لنصوص المواد ١ و٣ و٤ و٩)'
      % ([p for _, p in rates_code], [c for c, _ in caps_code], exp_fixed))
