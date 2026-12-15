/* بوابة المحامي المبتدئ: مصطلحات الرول وجدول المواعيد، مع بحث داخل القسم فقط. */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function n(x) { return String(x).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(x) { return String(x || '').toLowerCase().replace(/[\u064B-\u065F\u0670ـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\w\u0600-\u06ff ]+/g, ' ').replace(/\s+/g, ' ').trim(); }

  var LAW = {
    'civil-procedure': 'قانون المرافعات المدنية والتجارية',
    'crim-procedure': 'قانون الإجراءات الجنائية',
    'ps-proc-2000': 'قانون تنظيم بعض أوضاع وإتقاضي مسائل الأحوال الشخصية'
  };

  /* المصطلحات: كل بند إما مسند إلى مادة، أو مكتوب عليه أنه متداول في العمل. */
  var DICTIONARY = [
    {
      term: 'شطب الدعوى',
      aliases: ['شطب', 'الشطب'],
      definition: 'إذا لم يحضر المدعي ولا المدعى عليه، ولم تكن الدعوى صالحة للحكم فيها، قررت المحكمة شطبها. وإذا انقضى ستون يوماً بعد الشطب ولم يطلب أحد الخصوم السير فيها، أو لم يحضر الطرفان بعد السير، اعتُبرت الدعوى كأن لم تكن. وتحكم المحكمة إذا غاب المدعي وحده في الجلسة الأولى وحضر المدعى عليه.',
      law: 'civil-procedure', articles: [{ aid: 'a82', label: 'المادة ٨٢' }]
    },
    {
      term: 'اعتبار الدعوى كأن لم تكن',
      aliases: ['كأن لم تكن'],
      definition: 'أثر يمحو الدعوى ويرجع الأمر إلى ما كان عليه قبل رفعها. ومن صوره نص المادة ٧٠: يجوز للمدعى عليه أن يطلب اعتبار الدعوى كأن لم تكن إذا لم يُكلَّف بالحضور خلال ثلاثة أشهر من تقديم الصحيفة إلى قلم الكتاب، وكان التأخير راجعاً إلى فعل المدعي.',
      law: 'civil-procedure', articles: [{ aid: 'a70', label: 'المادة ٧٠' }, { aid: 'a82', label: 'المادة ٨٢' }]
    },
    {
      term: 'انقطاع سير الخصومة',
      aliases: ['انقطاع الخصومة'],
      definition: 'ينقطع سير الخصومة بحكم القانون بوفاة أحد الخصوم، أو بفقده أهلية الخصومة، أو بزوال صفة من كان يباشر الخصومة عنه من النائبين، إلا إذا كانت الدعوى قد تهيأت للحكم. ويترتب على الانقطاع وقف جميع مواعيد المرافعات التي كانت جارية في حق الخصوم، وبطلان الإجراءات التي تحصل أثناءه.',
      law: 'civil-procedure', articles: [{ aid: 'a130', label: 'المادة ١٣٠' }, { aid: 'a132', label: 'المادة ١٣٢' }]
    },
    {
      term: 'إعلان صحيفة الدعوى',
      aliases: ['إعلان الصحيفة', 'إعادة الإعلان'],
      definition: 'على قلم المحضرين أن يعلن صحيفة الدعوى خلال ثلاثين يوماً على الأكثر من تاريخ تسليمها إليه، إلا إذا كانت الجلسة تقع داخل هذا الميعاد فيجب الإعلان قبلها. وعدم مراعاة هذا الميعاد لا يترتب عليه بطلان الإعلان.',
      law: 'civil-procedure', articles: [{ aid: 'a68', label: 'المادة ٦٨' }, { aid: 'a69', label: 'المادة ٦٩' }]
    },
    {
      term: 'المعارضة في حكم غيابي (جنح)',
      aliases: ['معارضة', 'المعارضة'],
      definition: 'تُقبل المعارضة في الأحكام الغيابية الصادرة في الجنح المعاقب عليها بعقوبة مقيدة للحرية، من المتهم أو المسؤول عن الحقوق المدنية، في خلال العشرة أيام التالية لإعلانه بالحكم الغيابي، خلاف ميعاد المسافة القانونية. وإذا لم يحصل الإعلان لشخص المتهم فله ميعاد آخر على التفصيل الوارد في المادة.',
      law: 'crim-procedure', articles: [{ aid: 'a٣٩٨-r359', label: 'المادة ٣٩٨' }]
    },
    {
      term: 'أجل للمذكرات',
      aliases: ['للمذكرات', 'مذكرات'],
      practice: true,
      definition: 'مصطلح متداول في قرارات الجلسات، معناه تأجيل الجلسة لتبادل المذكرات بين الخصوم. ولا تحدد المادة مدته، وإنما يحدده القاضي في الجلسة، فراجع قرار الجلسة نفسه.',
      law: '', articles: []
    },
    {
      term: 'حجز للحكم',
      aliases: ['حجز الدعوى', 'للحكم'],
      practice: true,
      definition: 'مصطلح متداول، معناه أن المحكمة أنهت المرافعة وحجزت الدعوى للحكم، ويُحدد النطق بالحكم في جلسة لاحقة. الميعاد الذي يُعلن في الجلسة هو الذي يُعمل به.',
      law: '', articles: []
    },
    {
      term: 'مد أجل الحكم',
      aliases: ['مد الأجل'],
      practice: true,
      definition: 'مصطلح متداول، معناه تأجيل النطق بالحكم إلى جلسة أخرى بعد حجز الدعوى. يُتبع فيه ما يُعلن في الجلسة.',
      law: '', articles: []
    }
  ];

  /* جدول المواعيد: الميعاد من نص المادة. */
  var DEADLINES = [
    { t: 'استئناف حكم في دعوى مدنية أو تجارية', v: '٤٠ يوماً', note: 'ما لم ينص القانون على غير ذلك.', law: 'civil-procedure', aid: 'a227', label: 'المادة ٢٢٧' },
    { t: 'استئناف في المواد المستعجلة', v: '١٥ يوماً', note: 'أياً كانت المحكمة التي أصدرت الحكم.', law: 'civil-procedure', aid: 'a227', label: 'المادة ٢٢٧' },
    { t: 'استئناف النائب العام أو من يقوم مقامه', v: '٦٠ يوماً', note: '', law: 'civil-procedure', aid: 'a227', label: 'المادة ٢٢٧' },
    { t: 'تجديد الدعوى بعد شطبها', v: '٦٠ يوماً', note: 'إن انقضت ولم يطلب أحد الخصوم السير في الدعوى اعتُبرت كأن لم تكن.', law: 'civil-procedure', aid: 'a82', label: 'المادة ٨٢' },
    { t: 'إعلان صحيفة الدعوى', v: '٣٠ يوماً', note: 'من تاريخ تسليم الصحيفة إلى قلم المحضرين، إلا إذا كانت الجلسة تقع داخل الميعاد.', law: 'civil-procedure', aid: 'a68', label: 'المادة ٦٨' },
    { t: 'اعتبار الدعوى كأن لم تكن', v: '٣ أشهر', note: 'من تاريخ تقديم الصحيفة إلى قلم الكتاب، إذا لم يُكلَّف المدعى عليه بالحضور وكان التأخير من فعل المدعي.', law: 'civil-procedure', aid: 'a70', label: 'المادة ٧٠' },
    { t: 'المعارضة في حكم غيابي في جنحة', v: '١٠ أيام', note: 'من إعلان الحكم الغيابي، خلاف ميعاد المسافة القانونية.', law: 'crim-procedure', aid: 'a٣٩٨-r359', label: 'المادة ٣٩٨' }
  ];




  /* كبسولات: ما له مادة يُسند إليها، وما هو ممارسة يُوسم «إرشاد عملي». */
  var CAPSULES = [
    { t: 'الشطب', d: 'إذا لم يحضر المدعي ولا المدعى عليه، حكمت المحكمة في الدعوى إن كانت صالحة للحكم، وإلا قررت شطبها. وإذا انقضى ستون يومًا ولم يطلب أحد الخصوم السير فيها، أو لم يحضر الطرفان بعد السير، اعتُبرت كأن لم تكن.', arts: [{ aid: 'a82', label: 'المادة ٨٢' }] },
    { t: 'بطلان الصحيفة', d: 'الصحيفة يجب أن تشتمل على البيانات التي عددتها المادة ٦٣، ومنها توقيع المدعي أو وكيله. ولا يُقيد قلم الكتاب الصحيفة إلا مصحوبة بدليل سداد الرسوم وبصور بقدر عدد المدعى عليهم (م ٦٥). أما عدم مراعاة ميعاد إعلان الصحيفة فلا يترتب عليه بطلان الإعلان (م ٦٩).', arts: [{ aid: 'a63', label: 'المادة ٦٣' }, { aid: 'a65', label: 'المادة ٦٥' }, { aid: 'a69', label: 'المادة ٦٩' }] },
    { t: 'رفع الدعوى على غير ذي صفة', d: 'الخصومة تُرفع من صاحب الصفة فيها: مَن وجهت إليه الطلبات، أو من يمثله قانونًا. رفعها على غير ذي صفة يعرّضها لعدم القبول. لا تنص المكتبة على مادة مستقلة بهذا العنوان، فاسأل محاميك عن الصفة قبل رفع الدعوى.', arts: [], practice: true },
    { t: 'الصحيفة بلا توقيع محامٍ', d: 'في دعاوى الأحوال الشخصية أمام المحكمة الجزئية لا يلزم توقيع محامٍ على الصحيفة. أما أمام باقي المحاكم فالصحيفة تُوقَّع من المدعي أو وكيله، وتوقيع محامٍ مقبول أمام المحكمة هو القاعدة العملية، وتحقق من درجة القيد المطلوبة أمام المحكمة التي ترفع أمامها.', arts: [{ aid: 'a63', label: 'المادة ٦٣' }], practice: true, extra: 'المادة ٣ من قانون إجراءات الأحوال الشخصية ١/٢٠٠٠' }
  ];

  /* رحلة القيد بالنقابة: منقولة عن صفحة إدارة القيد الرسمية، إرشاد عملي لا نص قانوني. */
  var BAR_SRC = 'https://egyls.com/service/لجنة-القيد/';
  var BAR_UPDATED = 'آخر تحديث للصفحة: ٢٨ ديسمبر ٢٠٢٢';
  var BAR_STAGES = [
    { t: '١. القيد أول مرة (الجدول العام)', note: 'تُقدم الأوراق من صاحب الشأن شخصيًا.',
      items: ['شهادة ميلاد كمبيوتر.', 'صحيفة حالة جنائية حديثة موجهة للنقابة.', 'شهادة عن السمعة والبيانات كالنموذج الموضح.', 'إيصال من النقابة بسداد رسوم القيد من إدارة التحصيل.', 'شهادة النجاح في الليسانس (لا تُقبل إفادة).', 'أصل شهادة الثانوية العامة.', 'شهادة حديثة للمعاملة العسكرية أو تأدية الخدمة.', 'شهادة من مكتب المحامي الذي سيتدرب به، على أن يكون درجة قيده استئناف أو نقض، مصدقًا عليها من النقابة الفرعية.', 'ست صور شخصية بالزي الرسمي وصورة بطاقة الرقم القومي.', 'شهادة من التأمينات مطبوعة بالكمبيوتر ومعتمدة.', 'نموذج الكشف الطبي من النقابة العامة.'] },
    { t: '٢. القيد الابتدائي', note: 'تُقدم الأوراق من صاحب الشأن شخصيًا.',
      items: ['صورة بطاقة الرقم القومي بمهنة محام.', 'إيصال سداد الرسوم من إدارة التحصيل.', 'شهادة تعديل قيد من السجلات بعد سداد الرسوم.', 'المعاملة العسكرية أو الإعفاء النهائي إن لم يُقدم من قبل.', 'شهادة إنهاء تدريب من مكتب المحامي، معتمدة من النقابة الفرعية.', 'برنت تأمينات قطاع عام وخاص وحكومي.', 'لمحامي الإدارات القانونية: موافقة الشئون القانونية بجهة العمل على تعديل درجة القيد.'] },
    { t: '٣. القيد بالاستئناف', note: 'يشترط أن يكون المحامي قد اشتغل بالمحاماة فعلاً خمس سنوات على الأقل من تاريخ قيده أمام المحاكم الابتدائية.',
      items: ['شهادة بعنوان المكتب من النقابة الفرعية.', 'صورة بطاقة الرقم القومي بمهنة محام.', 'إيصال سداد الرسوم.', 'شهادة تعديل قيد من إدارة السجلات.', 'برنت تأمينات قطاع عام وخاص وحكومي.', 'المعاملة العسكرية أو الإعفاء النهائي إن لم يُقدم من قبل.', 'لمحامي الإدارات القانونية: موافقة الشئون القانونية بجهة العمل.'] },
    { t: '٤. القيد بالنقض', note: 'يشترط للقيد أمام النقض مضي عشر سنوات على الاشتغال الفعلي أمام محاكم الاستئناف مع أبحاث أو مذكرات أو فتاوى قانونية مبتكرة.',
      items: ['صورة البطاقة الشخصية وصورة الكارنيه.', 'برنت تأمينات.', 'عشر مذكرات أو صحف قُدمت لمحكمة استئناف، صور رسمية، مع كشف مختوم من المحكمة.', 'شهادة بعدم صدور أحكام تأديبية.', 'لمحامي الإدارات القانونية: موافقة الشئون القانونية، وبيان بالإجازات بدون مرتب، وبيان بالجزاءات، وبيان حالة وظيفية، وتوكيل جهة العمل.'] }
  ];
  var BAR_FEES = [
    { t: 'الجدول العام', v: '١٥٠ جنيهًا' },
    { t: 'جدول الابتدائي', v: '٢٠٠ جنيه' },
    { t: 'جدول الاستئناف', v: '٢٥٠ جنيهًا' },
    { t: 'جدول النقض', v: '٣٥٠ جنيهًا' }
  ];

  /* خارطة رفع الدعوى: كل مرحلة مسندة إلى مادتها. */
  var STAGES = [
    { t: '١. تحضير الصحيفة', d: 'تُرفع الدعوى بصحيفة تودع قلم كتاب المحكمة، ويجب أن تشتمل على البيانات التي عددتها المادة ٦٣: اسم المدعي ولقبه ومهنته وموطنه، واسم المدعى عليه وموطنه، والموضوع، والطلبات، وتوقيع المدعي أو وكيله.', arts: [{ aid: 'a63', label: 'المادة ٦٣' }] },
    { t: '٢. الرسوم والمرفقات', d: 'لا يقيد قلم الكتاب الصحيفة إلا إذا كانت مصحوبة بما يدل على سداد الرسوم المقررة أو إعفاء المدعي منها، وبصور من الصحيفة بقدر عدد المدعى عليهم فضلاً عن صورتين تودعان في ملف الدعوى.', arts: [{ aid: 'a65', label: 'المادة ٦٥' }], extra: '<a class="xref" href="calculators.html#fee-routes">طريق الرسم بحسب نوع الدعوى ←</a>' },
    { t: '٣. القيد وتحديد الجلسة', d: 'يقيد قلم الكتاب الدعوى في يوم تقديم الصحيفة في السجل الخاص بذلك، بعد أن يثبت في حضور المدعي أو من يمثله تاريخ الجلسة المحددة لنظرها في أصل الصحيفة وصورها.', arts: [{ aid: 'a67', label: 'المادة ٦٧' }] },
    { t: '٤. الإعلان', d: 'كل إعلان أو تنفيذ يكون بواسطة المحضرين، وعلى قلم المحضرين أن يعلن صحيفة الدعوى خلال ثلاثين يوماً من تسليمها إليه إلا إذا كانت الجلسة تقع داخل الميعاد. وعدم مراعاة الميعاد لا يترتب عليه بطلان الإعلان. ويجوز للمدعى عليه طلب اعتبار الدعوى كأن لم تكن إذا لم يُكلَّف بالحضور خلال ثلاثة أشهر من تقديم الصحيفة وكان التأخير من فعل المدعي.', arts: [{ aid: 'a6', label: 'المادة ٦' }, { aid: 'a68', label: 'المادة ٦٨' }, { aid: 'a69', label: 'المادة ٦٩' }, { aid: 'a70', label: 'المادة ٧٠' }] }
  ];

  var OFFICES = [
    { t: 'قلم الكتاب', d: 'يستلم الصحيفة ويقيدها في السجل في يوم التقديم، ويثبت تاريخ الجلسة في الأصل والصور. دوره منصوص في المادتين ٦٥ و٦٧.', arts: [{ aid: 'a65', label: 'المادة ٦٥' }, { aid: 'a67', label: 'المادة ٦٧' }] },
    { t: 'قلم المحضرين', d: 'يتولى الإعلان والتنفيذ، وميعاد إعلان الصحيفة ثلاثون يوماً من تسليمها إليه. منصوص في المادتين ٦ و٦٨.', arts: [{ aid: 'a6', label: 'المادة ٦' }, { aid: 'a68', label: 'المادة ٦٨' }] },
    { t: 'سكرتير الجلسة والجدول والحفظ والتنفيذ', d: 'تقسيم العمل اليومي بين هذه المكاتب متعارف عليه في المحاكم ولا تنص عليه مادة في المكتبة، فاسأل في محكمتك عن المسار المتبع فيها.', arts: [], practice: true }
  ];

  function link(law, aid, label) {
    if (!law || !aid) return '';
    return '<a class="xref" href="document.html?id=' + encodeURIComponent(law) + '#' + encodeURIComponent(aid) + '">' + esc(label) + '</a>';
  }

  function dictCard(d) {
    return '<article class="card gl-entry">' +
      '<span class="chip chip--ghost">' + (d.practice ? 'مصطلح متداول في العمل' : 'مسند إلى مادة') + '</span>' +
      '<h3 style="margin:6px 0 4px;font-size:17px">' + esc(d.term) + '</h3>' +
      '<p style="font-size:14.5px;line-height:1.9;color:var(--ink-2)">' + esc(d.definition) + '</p>' +
      ((d.articles || []).length ? '<div class="gl-source"><span class="cat-note">' + esc(LAW[d.law] || '') + '</span><span>' +
        d.articles.map(function (a) { return link(d.law, a.aid, a.label); }).join('، ') + '</span></div>' : '') +
      '</article>';
  }

  function deadlineRow(r) {
    return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
      '<div style="display:flex;gap:10px;align-items:baseline;flex-wrap:wrap">' +
        '<b style="font-size:14.5px">' + esc(r.t) + '</b>' +
        '<span class="chip chip--ghost" style="font-size:12px">' + esc(r.v) + '</span></div>' +
      (r.note ? '<div class="cat-note" style="margin-top:4px">' + esc(r.note) + '</div>' : '') +
      '<div class="gl-source" style="margin-top:6px"><span class="cat-note">' + esc(LAW[r.law] || '') + '</span><span>' + link(r.law, r.aid, r.label) + '</span></div>' +
      '</div>';
  }

  function boot() {
    var dbox = document.getElementById('bg-dictionary');
    var lbox = document.getElementById('bg-deadlines-list');
    var q = document.getElementById('bg-q');
    var hits = document.getElementById('bg-hits');
    var count = document.getElementById('bg-count');
    if (dbox) dbox.innerHTML = DICTIONARY.map(dictCard).join('');
    if (lbox) lbox.innerHTML = DEADLINES.map(deadlineRow).join('');



    var kbox = document.getElementById('bg-caps-list');
    if (kbox) {
      kbox.innerHTML = CAPSULES.map(function (c) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(c.t) + '</b>' +
          (c.practice ? ' <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' : '') +
          '<div style="font-size:14.5px;line-height:1.9;color:var(--ink-2);margin-top:4px">' + esc(c.d) + '</div>' +
          (((c.arts || []).length || c.extra) ? '<div class="gl-source" style="margin-top:6px"><span class="cat-note">' +
            ((c.arts || []).length ? 'قانون المرافعات' : 'إشارة') + '</span><span>' +
            (c.arts || []).map(function (a) { return link('civil-procedure', a.aid, a.label); }).join('، ') +
            (c.extra ? (c.arts && c.arts.length ? ' · ' : '') + esc(c.extra) : '') + '</span></div>' : '') +
          '</div>';
      }).join('');
    }

    var bbox = document.getElementById('bg-bar-list');
    if (bbox) {
      var feeRows = BAR_FEES.map(function (f) {
        return '<tr><td>' + esc(f.t) + '</td><td>' + esc(f.v) + '</td></tr>';
      }).join('');
      bbox.innerHTML = BAR_STAGES.map(function (s) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(s.t) + '</b> <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' +
          '<div style="font-size:13.5px;line-height:1.85;color:var(--ink-2);margin-top:4px">' + esc(s.note) + '</div>' +
          '<ul style="margin:6px 0 0;padding-inline-start:18px;font-size:14px;line-height:1.9;color:var(--ink-2)">' +
            s.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>';
      }).join('') +
      '<h3 style="font-size:15px;margin:16px 0 6px">رسوم القيد والاشتراكات</h3>' +
      '<table style="width:100%;border-collapse:collapse;font-size:14px">' + feeRows + '</table>' +
      '<p class="cat-note" style="margin-top:8px">' + esc(BAR_UPDATED) + ' · المصدر: صفحة إدارة التحصيل بنقابة المحامين. ' +
        'الأرقام المنشورة على الصفحة من تاريخها المذكور، والنقابة أعلنت أسعار اشتراكات لعام ٢٠٢٧، فتحقق من الرسم الحالي في إدارة التحصيل قبل السداد.</p>' +
      '<p class="cat-note">' + '<a class="xref" href="' + BAR_SRC + '" target="_blank" rel="noopener">صفحة إدارة القيد بالنقابة ←</a></p>';
    }

    var cbox = document.getElementById('bg-stages');
    if (cbox) {
      cbox.innerHTML = STAGES.map(function (s) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(s.t) + '</b>' +
          '<div style="font-size:14.5px;line-height:1.9;color:var(--ink-2);margin-top:4px">' + esc(s.d) + '</div>' +
          '<div class="gl-source" style="margin-top:6px"><span class="cat-note">قانون المرافعات</span><span>' +
            (s.arts || []).map(function (a) { return link('civil-procedure', a.aid, a.label); }).join('، ') +
            (s.extra ? ' · ' + s.extra : '') + '</span></div></div>';
      }).join('');
    }
    var obox = document.getElementById('bg-offices');
    if (obox) {
      obox.innerHTML = OFFICES.map(function (o) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14px">' + esc(o.t) + '</b>' +
          (o.practice ? ' <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' : '') +
          '<div style="font-size:14px;line-height:1.9;color:var(--ink-2);margin-top:4px">' + esc(o.d) + '</div>' +
          ((o.arts || []).length ? '<div class="gl-source" style="margin-top:6px"><span class="cat-note">قانون المرافعات</span><span>' +
            o.arts.map(function (a) { return link('civil-procedure', a.aid, a.label); }).join('، ') + '</span></div>' : '') +
          '</div>';
      }).join('');
    }

    if (!q) return;

    var index = [];
    DICTIONARY.forEach(function (d) {
      index.push({
        kind: 'مصطلح',
        title: d.term,
        body: d.definition,
        hay: norm([d.term].concat(d.aliases || []).concat([d.definition]).join(' ')),
        html: dictCard(d)
      });
    });
    DEADLINES.forEach(function (r) {
      index.push({
        kind: 'ميعاد',
        title: r.t + ' — ' + r.v,
        body: r.note || '',
        hay: norm([r.t, r.v, r.note || '', r.label].join(' ')),
        html: deadlineRow(r)
      });
    });

    function render() {
      var needle = norm(q.value);
      if (!needle) { hits.innerHTML = ''; count.textContent = ''; return; }
      var terms = needle.split(' ').filter(Boolean);
      var found = index.filter(function (e) { return terms.every(function (t) { return e.hay.indexOf(t) >= 0; }); });
      count.textContent = found.length ? 'نتائج داخل البوابة: ' + n(found.length) : 'لا نتيجة داخل البوابة. جرّب كلمة أقصر.';
      hits.innerHTML = found.map(function (e) { return '<div style="margin-top:10px">' + e.html + '</div>'; }).join('');
    }
    q.addEventListener('input', render);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
