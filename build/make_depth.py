# -*- coding: utf-8 -*-
"""يبني depth.html — نموذج العمق: مادة واحدة ببلوك كامل + قسم واحد بنفس العمق.
كل جزء قانوني مأخوذ من نصوص المواد عندنا، والعملي موسوم «إرشاد عملي»."""
import json, html, os
ROOT = '/downloads/ll'
V = open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read().split("legal-library-")[1].split("'")[0]

def law(lid):
    return json.load(open(os.path.join(ROOT,'content/laws/%s.json'%lid),encoding='utf-8'))
def art(lid, n):
    for a in law(lid)['articles']:
        if str(a['n'])==str(n): return a
    return None
def esc(t): return html.escape(t or '', quote=False)
def link(lid, n, label=None):
    a = art(lid, n)
    if not a: return esc(label or str(n))
    return '<a href="document.html?id=%s#%s">%s</a>' % (lid, a['aid'], esc(label or ('المادة %s' % n)))

cp = 'civil-procedure'; cc = 'civil-code'
a248 = art(cp,248); a249=art(cp,249); a250=art(cp,250); a251=art(cp,251); a252=art(cp,252); a253=art(cp,253)

CSS = 'assets/css/style.css?v=%s' % V
def head(title, desc):
    return f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="stylesheet" href="{CSS}">
<style>
.dp-wrap{{max-width:820px;margin:0 auto;padding:22px 18px 60px}}
.dp-h1{{font-size:27px;line-height:1.5;margin:10px 0 6px}}
.dp-sub{{font-size:14.5px;line-height:1.9;color:var(--ink-3);margin:0 0 22px}}
.dp-card{{border:1px solid var(--line,#e3dcc9);border-radius:14px;background:#fff;padding:18px;margin:0 0 18px}}
.dp-card--soft{{background:#fbf8ef}}
.dp-h2{{font-size:20px;margin:0 0 10px}}
.dp-h3{{font-size:16px;margin:18px 0 8px}}
.dp-p{{font-size:15px;line-height:2;color:var(--ink-2);margin:0 0 10px}}
.dp-txt{{font-size:15.5px;line-height:2.1;background:#f4f1e6;border-radius:10px;padding:14px 16px;margin:0 0 12px}}
.dp-ul{{margin:0 0 10px;padding-inline-start:20px}}
.dp-ul li{{font-size:15px;line-height:2;color:var(--ink-2);margin-bottom:6px}}
.dp-tag{{display:inline-block;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:20px;margin-inline-start:6px;vertical-align:middle}}
.dp-tag--law{{background:#e7efe6;color:#2c5b3a}}
.dp-tag--prac{{background:#f6e9c9;color:#7a5a12}}
.dp-steps{{counter-reset:s;list-style:none;padding:0;margin:0}}
.dp-steps li{{counter-increment:s;position:relative;padding-inline-start:38px;margin-bottom:12px;font-size:15px;line-height:1.95;color:var(--ink-2)}}
.dp-steps li:before{{content:counter(s);position:absolute;inset-inline-start:0;top:2px;width:26px;height:26px;border-radius:50%;background:#0f3d2e;color:#fff;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center}}
.dp-rel{{display:grid;gap:10px}}
.dp-rel a{{font-weight:700}}
.dp-note{{font-size:13px;color:var(--ink-3);line-height:1.9;margin:6px 0 0}}
</style>
</head>
<body>
<div class="dp-wrap">
  <p style="font-size:13px;color:var(--ink-3)"><a href="index.html">الرئيسية</a> ← نموذج العمق</p>
  <h1 class="dp-h1">نموذج العمق: مادة واحدة وقسم واحد بشرح كامل</h1>
  <p class="dp-sub">دي عيّنة للمراجعة قبل تعميم الشكل على المكتبة كلها: مادة واحدة ثقيلة ببلوك كامل، وقسم واحد بنفس العمق بدل سطر التعريف. كل جزء قانوني مصدره نص المادة عندنا وبيظهر مكانه وسم <span class="dp-tag dp-tag--law">من النص</span>، وكل جزء عملي عليه وسم <span class="dp-tag dp-tag--prac">إرشاد عملي</span> ومش منسوب لمادة.</p>
"""
body = []
# ---------------- المادة ----------------
body.append('<section class="dp-card">')
body.append('<h2 class="dp-h2">١. مادة واحدة: %s من قانون المرافعات المدنية والتجارية %s</h2>' % (link(cp,248,'المادة ٢٤٨'), '(القانون ١٣ لسنة ١٩٦٨)'))
body.append('<h3 class="dp-h3">نص المادة <span class="dp-tag dp-tag--law">من النص</span></h3>')
body.append('<div class="dp-txt">%s</div>' % esc(a248['text']).replace('\n\n','<br><br>'))
body.append('<h3 class="dp-h3">معنى النص</h3>')
body.append('<p class="dp-p">المادة بتفتح باب الطعن بالنقض أمام محكمة النقض في الأحكام اللي بتصدر من محاكم الاستئناف، بشرطين متجمعين: إن قيمة الدعوى تكون أكتر من خمسمية ألف جنيه أو تكون غير مقدرة القيمة، وإن الحكم يكون فيه سبب من السببين اللي ذكرتهم المادة: مخالفة القانون أو خطأ في تطبيقه أو تأويله، أو بطلان في الحكم نفسه أو في الإجراءات أثّر في الحكم. يعني مش أي حكم استئناف بيتطعن فيه، ولازم السبب يدخل في واحد من البندين.</p>')
body.append('<h3 class="dp-h3">امتى تستخدمها <span class="dp-tag dp-tag--law">من النص</span></h3>')
body.append('<ul class="dp-ul">'
            '<li>الحكم صادر من محكمة استئناف (مش ابتدائي ولا جزئي) — %s.</li>'
            '<li>قيمة الدعوى أكتر من ٥٠٠ ألف جنيه، أو الدعوى غير مقدرة القيمة — %s.</li>'
            '<li>سبب الطعن: مخالفة القانون أو خطأ في تطبيقه أو في تأويله — البند ١ من %s.</li>'
            '<li>أو بطلان في الحكم أو في الإجراءات أثّر في الحكم — البند ٢ من %s.</li>'
            '</ul>' % (link(cp,248,'المادة ٢٤٨'), link(cp,248,'المادة ٢٤٨'), link(cp,248,'المادة ٢٤٨'), link(cp,248,'المادة ٢٤٨')))
body.append('<h3 class="dp-h3">اللي بيحصل عمليًا <span class="dp-tag dp-tag--prac">إرشاد عملي</span></h3>')
body.append('<ol class="dp-steps">'
            '<li>حدد الحكم المطعون فيه وتاريخه، واتأكد إنه حكم استئناف نهائي، وحدد سبب الطعن من البندين في المادة ٢٤٨.</li>'
            '<li>احسب الميعاد: ٦٠ يوم من تاريخ الحكم (%s). الميعاد ده مش بيسري على طعن النائب العام لمصلحة القانون.</li>'
            '<li>جهّز صحيفة الطعن: تودع قلم كتاب محكمة النقض أو المحكمة اللي أصدرت الحكم، ويوقّعها محام مقبول أمام النقض، وتشتمل على بيان الحكم وتاريخه وأسباب الطعن وطلبات الطاعن (%s).</li>'
            '<li>لو محتاج وقف التنفيذ: الطعن نفسه ما بيوقفش التنفيذ، ولازم تطلب الوقف في صحيفة الطعن وتوضح الضرر الجسيم اللي يتعذر تداركه (%s).</li>'
            '<li>راجع الأسباب اللي هتذكرها في الصحيفة قبل الإيداع، لأن السبب اللي ما اتذكرش فيها ما ينفعش التمسك بيه بعد كده إلا لو من النظام العام (%s).</li>'
            '</ol>' % (link(cp,252,'المادة ٢٥٢'), link(cp,253,'المادة ٢٥٣'), link(cp,251,'المادة ٢٥١'), link(cp,253,'المادة ٢٥٣')))
body.append('<h3 class="dp-h3">المواد المرتبطة</h3>')
body.append('<div class="dp-rel">'
            '<div>%s — الطعن في حكم انتهائي فصل في نزاع خلافًا لحكم سبق وحاز قوة الأمر المقضي.</div>'
            '<div>%s — طعن النائب العام لمصلحة القانون، ولا يفيد منه الخصوم.</div>'
            '<div>%s — وقف تنفيذ الحكم وشرائطه والكفالة.</div>'
            '<div>%s — ميعاد الطعن ٦٠ يومًا.</div>'
            '<div>%s — شروط صحيفة الطعن وتوقيعها وبياناتها وبطلانها.</div>'
            '</div>' % (link(cp,249), link(cp,250), link(cp,251), link(cp,252), link(cp,253)))
body.append('<h3 class="dp-h3">الغلطات الشائعة <span class="dp-tag dp-tag--prac">إرشاد عملي</span></h3>')
body.append('<ul class="dp-ul">'
            '<li>افتراض إن الطعن بالنقض بيوقف التنفيذ لوحده — ما بيوقفش إلا لو المحكمة أمرت بكده (%s).</li>' % link(cp,251,'المادة ٢٥١') +
            '<li>صحيفة من غير توقيع محام مقبول أمام النقض، أو من غير بيان الحكم وتاريخه وأسباب الطعن — المادة ٢٥٣ بتقول إن الطعن في الحالة دي باطل والمحكمة بتحكم بيه من تلقاء نفسها.</li>'
            '<li>إضافة سبب جديد بعد إيداع الصحيفة — ما ينفعش إلا للأسباب المبنية على النظام العام (%s).</li>' % link(cp,253,'المادة ٢٥٣') +
            '<li>الخلط بين النقض والتماس إعادة النظر أو الاستئناف: النقض مش درجة تقاضي تالتة في الموضوع، والسبب لازم يكون مخالفة قانون أو بطلان مش إعادة تقدير للوقائع.</li>'
            '</ul>')
body.append('<h3 class="dp-h3">مثال <span class="dp-tag dp-tag--prac">إرشاد عملي</span></h3>')
body.append('<p class="dp-p">مثال افتراضي للتوضيح: حكم استئنافي في دعوى قيمتها ٧٥٠ ألف جنيه، والمحكمة طبّقت نص مادة على واقعة إنذار اتقدم بعد الميعاد واعتبرته في الميعاد. سبب الطعن هنا يدخل تحت البند ١ (خطأ في تطبيق القانون) لأنه تفسير للميعاد، وتجهيز الصحيفة يمشي على الخطوات اللي فوق. المثال للتوضيح ومش فتوى في واقعة معينة.</p>')
body.append('<p class="dp-note">النص المعمول به هو النص الرسمي المنشور في الجريدة الرسمية. مستوى التحقق لكل مادة مبين على صفحتها.</p>')
body.append('</section>')

# ---------------- القسم ----------------
body.append('<section class="dp-card dp-card--soft">')
body.append('<h2 class="dp-h2">٢. قسم واحد: «أنواع القضايا» — نوع «تعويض عن ضرر»</h2>')
body.append('<p class="dp-p">القسم في المكتبة حاليًا سطرين لكل نوع. الشكل المقترح إن كل نوع يبقى بلوك كامل: الأساس القانوني، الخطوات، الصيغ، والأخطاء الشائعة.</p>')
body.append('<h3 class="dp-h3">الفكرة</h3>')
body.append('<p class="dp-p">دعوى بتعويض عن خطأ سبب ضررًا: حادث، إهمال، أو إخلال بالتزام. القاعدة العامة إن كل خطأ سبب ضررًا للغير يلزم من ارتكبه بالتعويض (%s)، والمسؤولية عن الأعمال غير المشروعة بتتحقق لو صدرت من شخص مميز (%s).</p>' % (link(cc,163,'المادة ١٦٣ مدني'), link(cc,164,'المادة ١٦٤ مدني')))
body.append('<h3 class="dp-h3">الأساس القانوني <span class="dp-tag dp-tag--law">من النص</span></h3>')
body.append('<div class="dp-rel">'
            '<div>%s — «كل خطأ سبب ضررًا للغير يلزم من ارتكبه بالتعويض».</div>'
            '<div>%s — المسؤولية عن الأعمال غير المشروعة متى صدرت من شخص مميز، وحكم الضرر من غير المميز.</div>'
            '<div>%s — تقدير التعويض ومراعاة الظروف الملابسة.</div>'
            '<div>%s — تقادم دعوى التعويض: ٣ سنوات من العلم بالفعل وبالمسؤول، و١٥ سنة في كل حال.</div>'
            '</div>' % (link(cc,163), link(cc,164), link(cc,170), link(cc,172)))
body.append('<h3 class="dp-h3">الخطوات <span class="dp-tag dp-tag--prac">إرشاد عملي</span></h3>')
body.append('<ol class="dp-steps">'
            '<li>حدد الطلب بدقة في سطر واحد: مبلغ التعويض المطلوب وسببه.</li>'
            '<li>اجمع المستندات: تقرير الحادث أو المحضر، الفواتير، تقارير الخبرة الطبية، المراسلات. رقّمهم ورتّبهم بالتاريخ.</li>'
            '<li>إنذار أو مطالبة سابقة لو العلاقة تسمح بده.</li>'
            '<li>حدد المحكمة المختصة: الاختصاص النوعي والقيمي والمكاني.</li>'
            '<li>قدّم الصحيفة في قلم الكتاب وخد رقم الدعوى ورقم الجلسة.</li>'
            '<li>أعلن الخصم على يد محضر.</li>'
            '<li>احضر أول جلسة بأصل المستندات وصور كافية.</li>'
            '</ol>')
body.append('<h3 class="dp-h3">الصيغ</h3>')
body.append('<div class="dp-rel">'
            '<div><a href="files/f-claim.docx" download>صحيفة دعوى (Word)</a> و<a href="files/f-claim.pdf" download>نسخة PDF</a></div>'
            '<div><a href="files/f-defense.docx" download>مذكرة دفاع (Word)</a> و<a href="files/f-defense.pdf" download>نسخة PDF</a></div>'
            '</div>')
body.append('<h3 class="dp-h3">أخطاء شائعة <span class="dp-tag dp-tag--prac">إرشاد عملي</span></h3>')
body.append('<ul class="dp-ul">'
            '<li>إهمال ركن الضرر أو عدم ربطه بالخطأ — أهم ركن في الدعوى إثبات الضرر وربطه بالخطأ.</li>'
            '<li>الاعتماد على المذكرات بدل مستندات الضرر — مستندات الضرر أهم من المذكرات.</li>'
            '<li>نسيان التقادم: ٣ سنوات من العلم بالفعل وبالشخص المسؤول، و١٥ سنة في كل حال (%s).</li>' % link(cc,172,'المادة ١٧٢ مدني') +
            '</ul>')
body.append('<p class="dp-note">ده نموذج عرض للشكل المقترح. لو اتوافق عليه، هيتطبق على المواد الثقيلة والقسم كله بنفس البنية، وكل رقم أو قاعدة هتيجي من نص المادة مع رابطها.</p>')
body.append('</section>')

body.append("""  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-bottom" style="margin-top:0;border-top:0;padding-top:0">
        <span>© ٢٠٢٦ المكتبة القانونية المصرية — إعداد عبد الرحيم البدري.</span>
        <span><a href="index.html">الرئيسية</a> · <a href="document.html?id=civil-procedure">قانون المرافعات</a> · <a href="cases.html">أنواع القضايا</a></span>
      </div>
    </div>
  </footer>
</div>
</body>
</html>""")

open(os.path.join(ROOT,'depth.html'),'w',encoding='utf-8').write(head('نموذج العمق — مادة ٢٤٨ مرافعات وقسم أنواع القضايا','نموذج لشكل الشرح العميق: مادة واحدة ببلوك كامل وقسم واحد بنفس العمق.') + '\n'.join(body))
print('depth.html written', os.path.getsize(os.path.join(ROOT,'depth.html')), 'bytes')

def _arabize_nodes(s):
    import re as _re
    parts = _re.split(r'(<[^>]*>)', s)
    out = []
    skip = False
    tr = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
    for p in parts:
        if p.startswith('<'):
            low = p.lower()
            if low.startswith('<style') or low.startswith('<script'):
                skip = True
            elif low.startswith('</style') or low.startswith('</script'):
                skip = False
            out.append(p)
        else:
            out.append(p if skip else p.translate(tr))
    return ''.join(out)


for _f in [os.path.join(ROOT,'depth.html')]:
    _s = open(_f, encoding='utf-8').read()
    open(_f, 'w', encoding='utf-8').write(_arabize_nodes(_s))
print('digits arabized in', ["os.path.join(ROOT,'depth.html')"])
