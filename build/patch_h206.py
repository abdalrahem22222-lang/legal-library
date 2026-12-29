# -*- coding: utf-8 -*-
"""H206: قفل لافتات «مستني مصدر» في بوابة المحامي المبتدئ"""
import os, re
os.chdir('/downloads/ll')

# ---------- 1) beginner.js : بيانات ومكوّنات جديدة ----------
p = 'assets/js/beginner.js'
s = open(p, encoding='utf-8').read()

DATA = r"""
  /* ===== بيانات H206: التمرين والخدمات النقابية + مصطلحات الجلسات والتنفيذ ===== */
  var TRAINEE = {
    t: 'شهادة إنهاء التمرين (اللي بيتقال عليها «إقرار التمرين»)',
    src: 'https://egyls.com/service/%D9%84%D8%AC%D9%86%D8%A9-%D8%A7%D9%84%D9%82%D9%8A%D8%AF/',
    read: 'الصفحة اتقرأت ١٦ ديسمبر ٢٠٢٦',
    items: [
      'في قايمة أوراق القيد الابتدائي على صفحة إدارة القيد بالنقابة، المطلوب «شهادة إنهاء تدريب من المحامي الذي تم التدريب بمكتبه، ثم اعتمادها من النقابة الفرعية التابعة لها».',
      'ونفس الصفحة فيها لينك «استمارات القيد أول مرة»، فالاستمارة نفسها بتتاخد من هناك أو من النقابة الفرعية بتاعتك.',
      'ملاحظة مهمة: مفيش على صفحة إدارة القيد نموذج منشور باسم «إقرار التمرين» لوحده؛ اللي منشور هو شهادة إنهاء التدريب. فلو النقابة الفرعية بتاعتك بتطلب نموذجًا باسم تاني، خده منها ومن المحامي اللي اتدربت في مكتبه، ومتستخدمش نموذجًا من نت.'
    ]
  };

  var BAR_SERVICES = [
    {
      t: 'مشروع العلاج (البطاقة وخطابات العلاج)',
      src: 'https://egyls.com/service/%D8%A5%D8%AF%D8%A7%D8%B1%D8%A9-%D8%A7%D9%84%D8%B9%D9%84%D8%A7%D8%AC/',
      read: 'الصفحة اتقرأت ١٦ ديسمبر ٢٠٢٦',
      items: [
        'الترتيب اللي منشور على صفحة إدارة العلاج: بتجدد الكارنيه للعام الجديد أول، وبعد كده تشترك في مشروع العلاج وتستخرج البطاقة العلاجية من إدارة بطاقات العلاج (مقرها النادي النهري بالمعادي).',
        'الفئات اللي يحق للمحامي يشترك عنها: الأبناء طول مدة الدراسة وحتى ٢٥ سنة، والزوجة، والوالدين.',
        'خطاب العلاج بيتاخد بتقرير طبي أصلي مختوم من الجهة اللي عملت الكشف، من إدارة خطابات العلاج، وبدون رسوم على المحامي.',
        'الرسوم السنوية بتتغير من سنة لسنة، فاسأل إدارة بطاقات العلاج عن رسم السنة الحالية قبل ما تدفع؛ مش بنكتب أرقام رسوم هنا لأنها بتتعدل.'
      ]
    },
    {
      t: 'البطاقة الضريبية وفتح ملف ضريبي',
      src: 'https://portal.eta.gov.eg/sites/default/files/2025-08/guide.of_.the_.egyptian.tax_.authority.services.second%20edition.pdf',
      read: 'دليل الخدمات الضريبية — إصدار ٢٠٢٥',
      items: [
        'التسجيل بيتم في المأمورية المختصة بمحل المكتب، أو أونلاين من بوابة مصلحة الضرائب المصرية.',
        'خطوات التسجيل والمستندات المطلوبة موجودة في «دليل الخدمات الضريبية» الرسمي الصادر ٢٠٢٥ (فيه نموذج التسجيل والمستندات المرفقة).',
        'المستندات بتختلف حسب شكل النشاط (محامي حر أو في إدارة قانونية)، فخد القايمة النهائية من المأمورية المختصة بمحل مكتبك قبل ما تروح؛ ومتعتمدش على قايمة من موقع مش رسمي.'
      ]
    }
  ];

  var SESSION_TERMS = [
    { term: 'للإعلان', practice: true, law: 'civil-procedure', articles: [{ aid: 'a68', label: 'المادة ٦٨' }, { aid: 'a69', label: 'المادة ٦٩' }],
      definition: 'تأجيل الجلسة عشان الخصم يتعلن بصحيفة الدعوى. النص بيقول إن قلم المحضرين يعلن الصحيفة في ٣٠ يوم من تسليمها إليه إلا لو الجلسة واقعة داخل الميعاد، وعدم مراعاة الميعاد مش بيرتب بطلان الإعلان.' },
    { term: 'لإعادة الإعلان', practice: true,
      definition: 'الإعلان اتعمل بس فيه عيب، فالجلسة بتتأجل عشان يتعاد الإعلان صح. راجع في ملف الدعوى سبب الإعادة: بطلان في الإعلان نفسه ولا عنوان ناقص ولا إعلان لشخص مش صاحب صفة.' },
    { term: 'للاستجواب', practice: true, law: 'crim-procedure', articles: [{ aid: 'a١٣٤-r136', label: 'المادة ١٣٤ إجراءات جنائية' }],
      definition: 'تأجيل لاستجواب الخصم أو الشاهد. في الجنائي استجواب المتهم له نص صريح (م ١٣٤ إجراءات جنائية عند قاضي التحقيق)، وفي المدني الاستجواب بيتم قدام المحكمة وغالبًا بيتحول لسماع شاهد أو تحقيق.' },
    { term: 'للتحقيق', practice: true,
      definition: 'إحالة الدعوى أو نقطة فيها للتحقيق قبل الحكم: سماع شهود، أو مناقشة مستند، أو ندب خبير. الجلسة اللي بعدها بتكون لتقديم نتيجة التحقيق، مش للحكم.' },
    { term: 'وقف تعليقي', practice: true, law: 'civil-procedure', articles: [{ aid: 'a129', label: 'المادة ١٢٩' }],
      definition: 'وقف الدعوى لحين الفصل في مسألة تانية معلق عليها الحكم. المادة ١٢٩ بتدي المحكمة الحق ده لما يكون الحكم في موضوع الدعوى معلق على الفصل في مسألة أخرى، والوقف هنا مش وقف بالاتفاق (اللي في م ١٢٨) ولا وقف وجوبي.' }
  ];

  var EXEC_TERMS = [
    { term: 'الصورة الرسمية من الحكم', practice: true, law: 'civil-procedure', articles: [{ aid: 'a181', label: 'المادة ١٨١' }],
      definition: 'نسخة من الحكم بخاتم المحكمة وتوقيع الكاتب. دي اللي بتتاخد للعلم وللطعن، ومش كفاية للتنفيذ.' },
    { term: 'الصورة التنفيذية', practice: true, law: 'civil-procedure', articles: [{ aid: 'a181', label: 'المادة ١٨١' }, { aid: 'a183', label: 'المادة ١٨٣' }],
      definition: 'الصورة اللي عليها الصيغة التنفيذية، وهي اللي التنفيذ بيتم بموجبها، وبتتسلم للخصم اللي تعود عليه منفعة من التنفيذ. الصورة التنفيذية التانية لنفس الخصم ممنوعة إلا لو الأولى ضاعت.' },
    { term: 'المعارضة', practice: true,
      definition: 'اعتراض على حكم صدر في مواجهة الخصم من غير إعلان صحيح أو من غير حضوره. في الجنح ليها نص (م ٣٩٨ إجراءات جنائية) ومشروحة في قاموس الرول فوق.' },
    { term: 'الاستئناف', practice: true,
      definition: 'طعن في الحكم أمام المحكمة الأعلى درجة، بيتعرض فيه الموضوع تاني، وبيتقبل في الميعاد المحدد في جدول المواعيد فوق. مش طعن في القانون، ده فرق النقض.' },
    { term: 'النقض', practice: true,
      definition: 'طعن أمام محكمة النقض لمخالفة القانون أو الخطأ في تطبيقه أو في تأويله، مش لإعادة تقدير الوقائع. بيتقدم بأسباب محددة، ومحكمة النقض بتراقب القانون مش الوقائع.' },
    { term: 'التماس إعادة النظر', practice: true, law: 'civil-procedure', articles: [{ aid: 'a245', label: 'المادة ٢٤٥' }],
      definition: 'طعن استثنائي في حكم نهائي لأسباب محددة في القانون، ومش طريق تالت للاستئناف. المحكمة بتفصل أول في جواز قبول الالتماس قبل ما تدخل في الموضوع.' },
    { term: 'الإشكال في التنفيذ', practice: true, law: 'civil-procedure', articles: [{ aid: 'a312', label: 'المادة ٣١٢' }, { aid: 'a314', label: 'المادة ٣١٤' }],
      definition: 'منازعة بتعرض وقت التنفيذ على قاضي التنفيذ. لو المطلوب فيها إجراء وقتي، لمعاون التنفيذ إنه يوقف التنفيذ أو يمضي فيه على سبيل الاحتياط مع تكليف الخصوم بالمرافعة.' },
    { term: 'الحجز التحفظي (الاحتياطي)', practice: true,
      definition: 'حجز على أموال المدين قبل الحكم، لضمان الوفاء لو كسبت. جوه باب الحجز الاحتياطي في قانون المرافعات؛ راجع مواد الباب في المكتبة قبل الاستخدام لأن شروطه بتختلف عن الحجز التنفيذي.' },
    { term: 'الحجز التنفيذي', practice: true,
      definition: 'حجز بعد الحكم وبموجب الصورة التنفيذية، وده اللي بيدخل بعده البيع. الفرق العملي إن التحفظي إجراء تحوط قبل الحكم، والتنفيذي خطوة في طريق التنفيذ الجبري.' }
  ];
"""

anchor = "  function link(law, aid, label) {"
assert anchor in s
s = s.replace(anchor, DATA + "\n" + anchor, 1)

# مكوّنات عرض البندات
RENDER = r"""
  function itemList(items) {
    return '<ul style="margin:6px 0 0;padding-inline-start:18px;font-size:14px;line-height:1.9;color:var(--ink-2)">' +
      items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
  }

  function srcFoot(src, label, read) {
    return '<p class="cat-note" style="margin-top:6px">' + esc(read || '') +
      ' · <a class="xref" href="' + esc(src) + '" target="_blank" rel="noopener">' + esc(label) + ' ←</a></p>';
  }

  function renderH206() {
    var tr = document.getElementById('bg-trainee');
    if (tr) {
      tr.innerHTML = '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
        '<b style="font-size:14.5px">' + esc(TRAINEE.t) + '</b>' + itemList(TRAINEE.items) +
        srcFoot(TRAINEE.src, 'صفحة إدارة القيد بالنقابة', TRAINEE.read) + '</div>';
    }
    var sv = document.getElementById('bg-services');
    if (sv) {
      sv.innerHTML = BAR_SERVICES.map(function (b) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(b.t) + '</b>' + itemList(b.items) +
          srcFoot(b.src, 'المصدر الرسمي', b.read) + '</div>';
      }).join('');
    }
    var st = document.getElementById('bg-session-terms');
    if (st) st.innerHTML = SESSION_TERMS.map(dictCard).join('');
    var et = document.getElementById('bg-exec-terms');
    if (et) et.innerHTML = EXEC_TERMS.map(dictCard).join('');
  }
"""
anchor2 = "  function boot() {"
assert anchor2 in s
s = s.replace(anchor2, RENDER + "\n" + anchor2, 1)

# نداء العرض داخل boot
anchor3 = "    if (dbox) dbox.innerHTML = DICTIONARY.map(dictCard).join('');"
assert anchor3 in s
s = s.replace(anchor3, "    renderH206();\n" + anchor3, 1)

# وسوم المكاتب: منصوص أو متداول
old_office = """          (o.practice ? ' <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' : '') +"""
new_office = """          ((o.arts || []).length
            ? ' <span class="chip chip--ghost" style="font-size:11px">منصوص — ' + esc((o.arts || []).map(function (a) { return a.label; }).join('، ')) + '</span>'
            : ' <span class="chip chip--ghost" style="font-size:11px">متداول — مش منصوص في مادة عندنا</span>') +"""
assert old_office in s
s = s.replace(old_office, new_office, 1)
open(p, 'w', encoding='utf-8').write(s)
print('beginner.js patched')

# ---------- 2) beginner.html : استبدال اللافتات ----------
h = 'beginner.html'
t = open(h, encoding='utf-8').read()
reps = [
    ('<div class="bg-soon">نموذج «إقرار التمرين» — مستني مصدر</div>', '<div id="bg-trainee"></div>'),
    ('<div class="bg-soon">خطوات مشروع العلاج والبطاقة الضريبية وفتح ملف ضريبي — مستني مصدر</div>', '<div id="bg-services"></div>'),
    ('<div class="bg-soon">«للإعلان»، «لإعادة الإعلان»، «للاستجواب»، «للتحقيق»، «وقف تعليقي» — مستني مصدر</div>', '<div id="bg-session-terms"></div>'),
    ('<div class="bg-soon">الفرق بين الصورة الرسمية والتنفيذية، والفرق بين المعارضة والاستئناف والنقض والتماس إعادة النظر، والإشكال في التنفيذ والحجز التحفظي والتنفيذي — مستني مصدر</div>', '<div id="bg-exec-terms"></div>'),
    ('<p class="cat-note">الجهة التي تنشر هذه الخطوات هي النقابة نفسها: <a class="xref" href="https://egyls.com/" target="_blank" rel="noopener">موقع نقابة المحامين المصرية ←</a></p>',
     '<p class="cat-note">مصدر خطوات النقابة: <a class="xref" href="https://egyls.com/" target="_blank" rel="noopener">موقع نقابة المحامين المصرية ←</a> · ومصدر الضرائب: <a class="xref" href="https://www.eta.gov.eg/" target="_blank" rel="noopener">مصلحة الضرائب المصرية ←</a></p>'),
    ('<p class="doc-sub">من المحضر للنيابة للجلسة: كل بند جنبه مادته، والبند اللي مصدره مش عندنا مكتوب عليه «مستني مصدر».</p>',
     '<p class="doc-sub">من المحضر للنيابة للجلسة: كل بند جنبه مادته، والبند اللي مصدره مش عندنا مكتوب عليه صريح.</p>'),
    ('<p class="doc-sub">دور كل مكتب، ومنصوص أو متداول.</p>',
     '<p class="doc-sub">دور كل مكتب: إما منصوص بمادته، وإما متداول في العمل وبنسميه كده.</p>'),
]
for a, b in reps:
    assert a in t, a[:60]
    t = t.replace(a, b, 1)
open(h, 'w', encoding='utf-8').write(t)
print('beginner.html patched | باقي لافتات مستني مصدر:', t.count('مستني مصدر'))
