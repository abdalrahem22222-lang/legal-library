# -*- coding: utf-8 -*-
"""problem.html — «المشكلة الواحدة»: بحث بالمشكلة يطلّع النص والمبدأ والصيغة في صفحة واحدة.
كل عنصر مسند: المادة من المكتبة (بمستوى تحقق both/current)، المبدأ من أرشيف المبادئ، الصيغة من الصيغ."""
import json, html, os, re, collections
ROOT='/downloads/ll'
V=open(os.path.join(ROOT,'sw.js'),encoding='utf-8').read().split('legal-library-')[1].split("'")[0]
def esc(t): return html.escape(t or '', quote=False)
AR=str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩')
def ar(x): return str(x).translate(AR)
TITLES={'labor-law-2025':'قانون العمل ١٤/٢٠٢٥','labor-law':'قانون العمل ١٢/٢٠٠٣',
 'civil-code':'القانون المدني','civil-procedure':'قانون المرافعات','penal-code':'قانون العقوبات',
 'ps-proc-2000':'إجراءات الأحوال الشخصية','ps-1920':'قانون النفقة ٢٥/١٩٢٠','morath-1943':'قانون المواريث',
 'state-council':'قانون مجلس الدولة','companies-law':'قانون الشركات'}
LAWCACHE={}
def law(lid):
    if lid not in LAWCACHE: LAWCACHE[lid]=json.load(open(os.path.join(ROOT,'content/laws/%s.json'%lid),encoding='utf-8'))
    return LAWCACHE[lid]
def art(lid,n):
    hits=[a for a in law(lid)['articles'] if str(a['n'])==str(n)]
    for a in hits:
        if a.get('level') in ('both','current'): return a
    return hits[0] if hits else None
def artlink(lid,n,label=None):
    a=art(lid,n)
    if not a: return esc(label or n)
    return '<a href="document.html?id=%s#%s">%s</a>'%(lid,a['aid'],esc(label or ('المادة %s'%ar(n))))
PR=json.load(open(os.path.join(ROOT,'content/principles.json'),encoding='utf-8'))['entries']
GENRIC={'عمل','حكم','دعوى','ضرب','تزوير','إيجار','نفقة','ميراث','وصية','حصة','حصص','أولاد','قانون','تعويض'}
def principles(topic, keys, arts, k=2):
    """مبادئ الحالة: كلمات الحالة المميزة في نص المبدأ، بشرط كلمتين، أو كلمة + نفس الموضوع.
    مفيش لزق مبدأ لمجرد تطابق رقم مادة في قانون تاني — الأفضل «لا مبدأ مطابق» من مبدأ مش على الحالة."""
    strong=[kw for kw in keys if kw not in GENRIC]
    scored=[]
    for p in PR:
        t=(p.get('principle_text') or '')
        if not t: continue
        kw_hit=sum(1 for kw in strong if kw in t)
        same=(p.get('topic')==topic)
        if not (same and kw_hit>=2): continue
        scored.append((2*kw_hit, p))
    scored.sort(key=lambda x:-x[0])
    return [p for _,p in scored[:k]]

PROBLEMS=[
 dict(q='اتفصلت من شغلي من غير مبرر', keys=['فصل','تعسف','عمل','مكافأة','إنذار','استقالة'],
   laws=[('labor-law-2025',165),('labor-law-2025',164),('labor-law',120),('labor-law',122)],
   topic='عمل', forms=[('f-claim','صحيفة دعوى'),('f-notice','إنذار على يد محضر')], proc='calculators.html#fasl-calc'),
 dict(q='مستأجر مش بيدفع الأجرة', keys=['إيجار','أجرة','فسخ','طرد','إخلاء','حبس'],
   laws=[('civil-code',603),('civil-code',589),('civil-code',605)], topic='مدني',
   forms=[('f-notice','إنذار على يد محضر'),('f-claim','صحيفة دعوى')], proc='procedures.html#p-civil-claim'),
 dict(q='حد ضربني وسبّبلي إصابة', keys=['ضرب','إصابة','تعويض','جنحة','جرح','إيذاء'],
   laws=[('penal-code',241),('penal-code',242),('civil-code',163)], topic='جنائي',
   forms=[('f-claim-tort-crime','صحيفة تعويض عن جنحة'),('f-memo-assault','مذكرة دفاع في جنحة ضرب')], proc='procedures.html#p-criminal-complaint'),
 dict(q='واحد مديون لي وإيصال أمانة', keys=['دين','إيصال أمانة','تبديد','خيانة أمانة','ائتمن','أمانة'],
   laws=[('penal-code',341),('penal-code',340)], topic='جنائي',
   forms=[('f-receipt-trust','إيصال أمانة'),('f-notice','إنذار على يد محضر')], proc='procedures.html#p-civil-claim'),
 dict(q='زوجي مش بينفق على الأولاد', keys=['نفقة','أولاد','حضانة','إنفاق'],
   laws=[('ps-1920',1),('ps-1920',4),('ps-proc-2000',72),('ps-proc-2000',76)], topic='أحوال شخصية',
   forms=[('f-claim-nafaqa','صحيفة نفقة')], proc='procedures.html#p-family-claim'),
 dict(q='توقيعي على ورقة مزوّر', keys=['تزوير','توقيع','مزور','محرر'],
   laws=[('penal-code',215),('penal-code',212)], topic='جنائي',
   forms=[('f-signature-validation','صحيفة صحة توقيع')], proc='procedures.html#p-civil-claim'),
 dict(q='حكم ضدي وعايز أستأنف', keys=['استئناف','ميعاد','حكم','طعن'],
   laws=[('civil-procedure',227),('civil-procedure',213),('civil-procedure',232)], topic='إجراءات',
   forms=[('f-appeal-brief','صحيفة استئناف')], proc='procedures.html#p-appeal'),
 dict(q='قرار إداري اتظلمت منه', keys=['إداري','إلغاء','تظلم','مجلس الدولة'],
   laws=[('state-council',10),('state-council',24),('state-council',25)], topic='إداري',
   forms=[('f-claim-admin-appeal-supreme','طعن إداري')], proc='procedures.html#p-admin-appeal'),
 dict(q='شريكي في الشركة مش بيدفع حصته', keys=['شركة','شريك','حصص','حصة','تأسيس'],
   laws=[('companies-law',29),('companies-law',1)], topic='تجاري',
   forms=[('f-claim','صحيفة دعوى')], proc='procedures.html#p-civil-claim'),
 dict(q='ورثة بيسألوا عن نصيبهم', keys=['ميراث','تركة','نصيب','وصية','حجب'],
   laws=[('morath-1943',8),('morath-1943',23)], topic='أحوال شخصية',
   forms=[], proc='morath-calc.html'),
]

def art_title(lid,n):
    return TITLES.get(lid,lid)+' — المادة '+ar(n)
def card(p, idx=0):
    arts=[]; pend=[]
    for lid,n in p['laws']:
        a=art(lid,n)
        if not a: continue
        if a.get('level') not in ('both','current'):
            pend.append('<li class="pr-none">%s — النص في المكتبة لسه تحت المراجعة، <a href="document.html?id=%s#%s">افتح المادة</a></li>'%(esc(art_title(lid,n)),lid,a['aid']))
            continue
        title=TITLES.get(lid,lid)
        st=((law(lid).get('meta') or {}).get('status') or '')
        chip=''
        if st and not st.startswith('ساري'):
            chip=' <span class="pr-tag">%s</span>'%esc(st)
        arts.append('<li><b>%s — %s</b>%s<div class="pr-txt">%s</div></li>'%(esc(title),artlink(lid,n,'المادة %s'%n),chip,esc(re.sub(r'\s+',' ',a['text'])[:260])))
    prs=[]
    for x in principles(p['topic'], p['keys'], [n for _lid,n in p['laws']], 2):
        cite='%s — %s'%(x.get('court',''),x.get('case_citation_ar',''))
        prs.append('<li><b>%s</b><div class="pr-txt">%s</div><div class="pr-cite">%s · %s</div></li>'%(esc(x.get('published_subject') or x.get('topic') or 'مبدأ'),esc((x.get('principle_text') or '')[:320]),esc(cite),esc(x.get('session_date_as_printed',''))))
    fms=['<li><a href="forms.html#%s">%s</a> · <a href="files/%s.docx" download>Word</a> · <a href="files/%s.pdf" download>PDF</a></li>'%(f,esc(t),f,f) for f,t in p['forms']]
    return ('<details class="pr-card"'+(' open' if idx==0 else '')+'><summary><span class="pr-q">%s</span><span class="pr-arrow">←</span></summary>'
            '<div class="pr-body">'
            '<h3>النصوص</h3><ul class="pr-list">%s</ul>'
            '<h3>من المبادئ</h3><ul class="pr-list">%s</ul>'
            '<h3>الصيغة</h3><ul class="pr-list">%s</ul>'
            '<h3>الإجراء</h3><p class="pr-txt"><a href="%s">افتح خطوات الإجراء ←</a></p>'
            '</div></details>')%(esc(p['q']),(''.join(arts)+''.join(pend)) or '<li class="pr-none">لا نص مباشر</li>',''.join(prs) or '<li class="pr-none">لا مبدأ مطابق في الأرشيف</li>',''.join(fms) or '<li class="pr-none">لا صيغة لهذه الحالة</li>',esc(p['proc']))

CSS='assets/css/style.css?v=%s'%V
page=f"""<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>المشكلة الواحدة — المكتبة القانونية المصرية</title>
<meta name="description" content="اكتب مشكلتك، وتطلع لك في صفحة واحدة: النصوص التي تحكمها، ومبدأ قضائي، والصيغة الجاهزة، وخطوات الإجراء.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="stylesheet" href="{CSS}">
<style>
.pb-wrap{{max-width:820px;margin:0 auto;padding:20px 18px 60px}}
.pb-h1{{font-size:26px;line-height:1.5;margin:10px 0 6px}}
.pb-sub{{font-size:14.5px;line-height:1.9;color:var(--ink-3);margin:0 0 16px}}
#pb-q{{width:100%;padding:13px 15px;border-radius:12px;border:1px solid var(--line,#e3dcc9);font-size:15px}}
.pr-card{{border:1px solid var(--line,#e3dcc9);border-radius:14px;background:#fff;margin:0 0 12px;overflow:hidden}}
.pr-card summary{{cursor:pointer;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;font-weight:700;font-size:16px;list-style:none}}
.pr-card summary::-webkit-details-marker{{display:none}}
.pr-arrow{{color:#b99a4e}}
.pr-body{{padding:0 16px 16px}}
.pr-body h3{{font-size:13.5px;margin:14px 0 6px;color:#0f3d2e}}
.pr-list{{list-style:none;padding:0;margin:0}}
.pr-list li{{border-top:1px solid #f0ebdc;padding:8px 0;font-size:14px;line-height:1.85;color:var(--ink-2)}}
.pr-txt{{font-size:13.5px;line-height:1.9;color:var(--ink-3);margin-top:3px}}
.pr-cite{{font-size:12px;color:#8a7b55;margin-top:3px}}
.pr-none{{color:var(--ink-3);font-size:13px}}
.pr-tag{{display:inline-block;margin-inline-start:6px;padding:2px 8px;border-radius:999px;background:#fbeae6;color:#a3321f;font-size:11.5px;font-weight:700}}
</style>
</head>
<body>
<div class="pb-wrap">
  <p style="font-size:13px;color:var(--ink-3)"><a href="index.html">الرئيسية</a> ← المشكلة الواحدة</p>
  <h1 class="pb-h1">المشكلة الواحدة: من الحكاية إلى النص والمبدأ والصيغة</h1>
  <p class="pb-sub">اكتب مشكلتك بالعامية، أو اختار واحدة من الحالات الجاهزة تحت. كل بطاقة بتجمع: النصوص التي تحكم الحالة، ومبدأ من أرشيف المبادئ، والصيغة الجاهزة، وخطوات الإجراء. وكل نص جنبه مادته، وكل مبدأ جنبه رقم قضيته وتاريخها.</p>
  <input id="pb-q" type="search" placeholder="اكتب مشكلتك: اتفصلت من شغلي… مستأجر مش بيدفع…" aria-label="اكتب مشكلتك">
  <p class="pb-sub" id="pb-count" role="status" aria-live="polite" style="margin-top:8px">١٠ حالات جاهزة — اختار واحدة أو اكتب كلمة من مشكلتك</p>
  <div id="pb-list">{''.join(card(p,i) for i,p in enumerate(PROBLEMS))}</div>
  <p class="pb-sub" style="margin-top:18px">النتائج هنا عرض عملي للحالة، وليست فتوى في واقعة بعينها. ولو جنب القانون علامة حمرا، فحالته مش «ساري» (ملغى أو العمل به مؤجل) وده من بيانات المكتبة، والنص المعمول به هو النص الرسمي المنشور في الجريدة الرسمية.</p>
</div>
<footer class="site-footer"><div class="wrap"><div class="footer-bottom" style="margin-top:0;border-top:0;padding-top:0">
<span>© ٢٠٢٦ المكتبة القانونية المصرية — إعداد عبد الرحيم البدري.</span>
<span><a href="index.html">الرئيسية</a> · <a href="beginner.html">بوابة المبتدئ</a> · <a href="forms.html">الصيغ</a></span>
</div></div></footer>
<script>
(function(){{
  var q=document.getElementById('pb-q'), list=document.getElementById('pb-list'), cnt=document.getElementById('pb-count');
  var cards=[].slice.call(list.querySelectorAll('.pr-card'));
  var base=cards.map(function(c){{return c.open;}});
  q.addEventListener('input', function(){{
    var v=q.value.trim();
    if(!v){{ cards.forEach(function(c,i){{c.hidden=false;c.open=base[i];}}); cnt.textContent=''; return; }}
    var hit=0;
    cards.forEach(function(c,i){{
      var t=c.textContent;
      var ok=t.indexOf(v)>=0;
      c.hidden=!ok; c.open=ok; if(ok) hit++;
    }});
    cnt.textContent = hit? ('حالات مطابقة: '+String(hit).replace(/[0-9]/g,function(d){{return '٠١٢٣٤٥٦٧٨٩'[+d];}})) : 'مفيش حالة جاهزة بالكلمة دي — جرّب كلمة أقصر أو استخدم البحث العام';
  }});
}})();
</script>
</body>
</html>"""
open(os.path.join(ROOT,'problem.html'),'w',encoding='utf-8').write(page)
print('problem.html', os.path.getsize(os.path.join(ROOT,'problem.html')),'bytes')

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


for _f in [os.path.join(ROOT,'problem.html')]:
    _s = open(_f, encoding='utf-8').read()
    open(_f, 'w', encoding='utf-8').write(_arabize_nodes(_s))
print('digits arabized in', ["os.path.join(ROOT,'problem.html')"])
