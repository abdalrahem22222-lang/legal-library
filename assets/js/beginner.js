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
    { t: 'المعارضة في حكم غيابي في جنحة', v: '١٠ أيام', note: 'من إعلان الحكم الغيابي، خلاف ميعاد المسافة القانونية.', law: 'crim-procedure', aid: 'a٣٩٨-r359', label: 'المادة ٣٩٨' },
    { t: 'استئناف الحكم في الجنح', v: '١٠ أيام', note: 'من تاريخ النطق بالحكم الحضوري أو إعلان الحكم الغيابي أو الحكم الصادر في المعارضة.', law: 'crim-procedure', aid: 'a٤٠٦-r367', label: 'المادة ٤٠٦' },
    { t: 'استئناف النائب العام للحكم في الجنح', v: '٣٠ يوماً', note: 'من وقت صدور الحكم.', law: 'crim-procedure', aid: 'a٤٠٦-r367', label: 'المادة ٤٠٦' },
    { t: 'استئناف الأمر الجنائي', v: '١٠ أيام', note: 'من تاريخ إعلانه لباقي الخصوم، ومن تاريخ صدوره للنيابة العامة.', law: 'crim-procedure', aid: 'a١٦٦-r168', label: 'المادة ١٦٦' },
    { t: 'ميعاد الحضور بالجلسة', v: '١٥ يوماً / ٨ أيام', note: '١٥ يوماً أمام المحكمة الابتدائية والاستئناف، و٨ أيام أمام المحاكم الجزئية، و٢٤ ساعة في المستعجل.', law: 'civil-procedure', aid: 'a66', label: 'المادة ٦٦' },
    { t: 'التظلم من الأمر الصادر من قاضي التنفيذ أو قلم الكتاب', v: '١٠ أيام', note: 'من تاريخ إعلان الأمر، أمام محكمة المواد الجزئية أو الابتدائية حسب الأحوال.', law: 'civil-procedure', aid: 'a206', label: 'المادة ٢٠٦' }
  ];




  /* كبسولات: ما له مادة يُسند إليها، وما هو ممارسة يُوسم «إرشاد عملي». */
  var CAPSULES = [
    { t: 'الشطب', d: 'إذا لم يحضر المدعي ولا المدعى عليه، حكمت المحكمة في الدعوى إن كانت صالحة للحكم، وإلا قررت شطبها. وإذا انقضى ستون يومًا ولم يطلب أحد الخصوم السير فيها، أو لم يحضر الطرفان بعد السير، اعتُبرت كأن لم تكن.',
      arts: [{ aid: 'a82', label: 'المادة ٨٢' }], deadline: { t: 'تجديد الدعوى بعد شطبها', v: '٦٠ يومًا', aid: 'a82' }, form: { id: 'f-claim', t: 'صحيفة دعوى' } },
    { t: 'بطلان الصحيفة', d: 'الصحيفة يجب أن تشتمل على البيانات التي عددتها المادة ٦٣، ومنها توقيع المدعي أو وكيله. ولا يُقيد قلم الكتاب الصحيفة إلا مصحوبة بدليل سداد الرسوم وبصور بقدر عدد المدعى عليهم (م ٦٥). أما عدم مراعاة ميعاد إعلان الصحيفة فلا يترتب عليه بطلان الإعلان (م ٦٩).',
      arts: [{ aid: 'a63', label: 'المادة ٦٣' }, { aid: 'a65', label: 'المادة ٦٥' }, { aid: 'a69', label: 'المادة ٦٩' }], deadline: { t: 'إعلان صحيفة الدعوى', v: '٣٠ يومًا', aid: 'a68' }, form: { id: 'f-claim', t: 'صحيفة دعوى' } },
    { t: 'رفع الدعوى على غير ذي صفة', d: 'الخصومة تُرفع من صاحب الصفة فيها: مَن وجهت إليه الطلبات، أو من يمثله قانونًا. رفعها على غير ذي صفة يعرّضها لعدم القبول. لا تنص المكتبة على مادة مستقلة بهذا العنوان، فاسأل محاميك عن الصفة قبل رفع الدعوى.',
      arts: [], practice: true },
    { t: 'الصحيفة بلا توقيع محامٍ', d: 'في دعاوى الأحوال الشخصية أمام المحكمة الجزئية لا يلزم توقيع محامٍ على الصحيفة. أما أمام باقي المحاكم فالصحيفة تُوقَّع من المدعي أو وكيله، وتوقيع محامٍ مقبول أمام المحكمة هو القاعدة العملية، وتحقق من درجة القيد المطلوبة أمام المحكمة التي ترفع أمامها.',
      arts: [{ aid: 'a63', label: 'المادة ٦٣' }], practice: true, extra: 'المادة ٣ من قانون إجراءات الأحوال الشخصية ١/٢٠٠٠' }
  ];

  /* رحلة القيد بالنقابة: منقولة عن صفحة إدارة القيد الرسمية، إرشاد عملي لا نص قانوني. */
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
    { t: 'الجدول العام', withTreatment: '—', withoutTreatment: '٢٥٠ جنيهًا' },
    { t: 'الجدول الابتدائي', withTreatment: '٤٥٠ جنيهًا', withoutTreatment: '٣٠٠ جنيه' },
    { t: 'جدول الاستئناف', withTreatment: '٥٠٠ جنيه', withoutTreatment: '٣٥٠ جنيهًا' },
    { t: 'جدول النقض', withTreatment: '٦٠٠ جنيه', withoutTreatment: '٤٥٠ جنيهًا' }
  ];
  var BAR_FEES_SRC = 'https://egyls.com/%D9%86%D9%82%D8%A7%D8%A8%D8%A9-%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D9%85%D9%8A%D9%86-%D8%AA%D9%86%D8%B4%D8%B1-%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D8%A7%D8%B4%D8%AA%D8%B1%D8%A7%D9%83%D8%A7%D8%AA/';
  var BAR_FEES_SOURCE_DATE = '١٦ نوفمبر ٢٠٢٦';

  /* خارطة رفع الدعوى: كل مرحلة مسندة إلى مادتها. */
  var STAGES = [
    { t: '١. تحضير الصحيفة', d: 'تُرفع الدعوى بصحيفة تودع قلم كتاب المحكمة، ويجب أن تشتمل على البيانات التي عددتها المادة ٦٣: اسم المدعي ولقبه ومهنته وموطنه، واسم المدعى عليه وموطنه، والموضوع، والطلبات، وتوقيع المدعي أو وكيله.', arts: [{ aid: 'a63', label: 'المادة ٦٣' }] },
    { t: '٢. الرسوم والمرفقات', d: 'لا يقيد قلم الكتاب الصحيفة إلا إذا كانت مصحوبة بما يدل على سداد الرسوم المقررة أو إعفاء المدعي منها، وبصور من الصحيفة بقدر عدد المدعى عليهم فضلاً عن صورتين تودعان في ملف الدعوى.', arts: [{ aid: 'a65', label: 'المادة ٦٥' }], extra: '<a class="xref" href="calculators.html#fee-routes">طريق الرسم بحسب نوع الدعوى ←</a>' },
    { t: '٣. القيد وتحديد الجلسة', d: 'يقيد قلم الكتاب الدعوى في يوم تقديم الصحيفة في السجل الخاص بذلك، بعد أن يثبت في حضور المدعي أو من يمثله تاريخ الجلسة المحددة لنظرها في أصل الصحيفة وصورها.', arts: [{ aid: 'a67', label: 'المادة ٦٧' }] },
    { t: '٤. الإعلان', d: 'كل إعلان أو تنفيذ يكون بواسطة المحضرين، وعلى قلم المحضرين أن يعلن صحيفة الدعوى خلال ثلاثين يوماً من تسليمها إليه إلا إذا كانت الجلسة تقع داخل الميعاد. وعدم مراعاة الميعاد لا يترتب عليه بطلان الإعلان. ويجوز للمدعى عليه طلب اعتبار الدعوى كأن لم تكن إذا لم يُكلَّف بالحضور خلال ثلاثة أشهر من تقديم الصحيفة وكان التأخير من فعل المدعي.', arts: [{ aid: 'a6', label: 'المادة ٦' }, { aid: 'a68', label: 'المادة ٦٨' }, { aid: 'a69', label: 'المادة ٦٩' }, { aid: 'a70', label: 'المادة ٧٠' }] }
  ];

  var OFFICES = [
    { t: 'قلم الكتاب', d: 'يستلم الصحيفة ويقيدها في السجل في يوم التقديم، ويثبت تاريخ الجلسة في الأصل والصور، ولا يقيد الصحيفة إلا مصحوبة بدليل سداد الرسوم وبالصور المطلوبة.', arts: [{ aid: 'a65', label: 'المادة ٦٥' }, { aid: 'a67', label: 'المادة ٦٧' }] },
    { t: 'قلم المحضرين', d: 'يتولى الإعلان والتنفيذ، وميعاد إعلان الصحيفة ثلاثون يوماً من تسليمها إليه إلا إذا كانت الجلسة تقع داخل الميعاد، وعدم مراعاة الميعاد لا يترتب عليه بطلان الإعلان.', arts: [{ aid: 'a6', label: 'المادة ٦' }, { aid: 'a68', label: 'المادة ٦٨' }, { aid: 'a69', label: 'المادة ٦٩' }] },
    { t: 'قلم الجلسات والجدول', d: 'تسجيل القضايا في جدول الجلسة وترتيب المناداة وتحرير المحضر: العمل اليومي فيه متعارف عليه في المحاكم ولا تنص عليه مادة عندنا، فاسأل في محكمتك عن المسار المتبع فيها.', arts: [], practice: true },
    { t: 'قلم الحفظ', d: 'حفظ ملفات الدعاوى بعد الحكم، واستخراج الصور والأوراق: الإجراء تفصيل إداري مش منصوص عندنا؛ اللي عليه نص هو حق الخصوم في طلب صور من الأوراق أثناء التحقيق في الجنائي (م ٨٤ إجراءات جنائية).', arts: [], practice: true, extraLaw: 'crim-procedure', extraArts: [{ aid: 'a٨٤-r84', label: 'المادة ٨٤ إجراءات جنائية' }] },
    { t: 'إدارة التنفيذ', d: 'تنشأ بمقر كل محكمة ابتدائية، ويرأسها قاض بمحكمة الاستئناف ويعاونه قضاة ومعاونو تنفيذ، ولها إصدار القرارات والأوامر المتعلقة بالتنفيذ، والتظلم منها بعريضة لمدير الإدارة.', arts: [{ aid: 'a274', label: 'المادة ٢٧٤' }] },
    { t: 'قاضي التنفيذ', d: 'أحكامه في المنازعات الوقتية والموضوعية تُستأنف أمام المحكمة الابتدائية أياً كانت قيمتها، والإشكال في التنفيذ يُعرض عليه.', arts: [{ aid: 'a277', label: 'المادة ٢٧٧' }, { aid: 'a312', label: 'المادة ٣١٢' }] }
  ];

  /* ٢.٣ الإجراءات الجنائية والنيابة: كل بند مسند إلى مادته، والإرشاد العملي موسوم كده. */
  var CRIM = [
    { t: 'الاطلاع وتصوير الأوراق أثناء التحقيق', d: 'للمتهم والمجني عليه والمدعي بالحقوق المدنية والمسؤول عنها أن يطلبوا على نفقتهم أثناء التحقيق صوراً من الأوراق أياً كان نوعها، إلا إذا كان حاصلاً بغير حضورهم بقرار صادر بذلك.', law: 'crim-procedure', arts: [{ aid: 'a٨٤-r84', label: 'المادة ٨٤' }] },
    { t: 'الحبس الاحتياطي ومدته', d: 'لقاضي التحقيق بعد استجواب المتهم أو في حالة هربه أن يأمر بحبسه احتياطياً في الجنايات والجنح المعاقب عليها بالحبس سنة على الأقل، إذا توافرت إحدى الحالات أو الدواعي التي عددتها المادة (التلبس، الخشية من الهروب، الإضرار بمصلحة التحقيق، الإخلال الجسيم بالأمن العام).', law: 'crim-procedure', arts: [{ aid: 'a١٣٤-r136', label: 'المادة ١٣٤' }] },
    { t: 'المعارضة في الحكم الغيابي (جنح)', d: 'تُقبل في الجنح المعاقب عليها بعقوبة مقيدة للحرية، من المتهم أو المسؤول عن الحقوق المدنية، خلال العشرة أيام التالية لإعلانه بالحكم الغيابي خلاف ميعاد المسافة. وإذا لم يحصل الإعلان لشخص المتهم يبدأ الميعاد من يوم علمه.', law: 'crim-procedure', arts: [{ aid: 'a٣٩٨-r359', label: 'المادة ٣٩٨' }], deadline: '١٠ أيام' },
    { t: 'الاستئناف في الجنح', d: 'يحصل الاستئناف بتقرير في قلم كتاب المحكمة التي أصدرت الحكم في ظرف عشرة أيام من تاريخ النطق بالحكم الحضوري أو إعلان الحكم الغيابي أو من تاريخ الحكم الصادر في المعارضة، وللنائب العام أن يستأنف في ثلاثين يوماً.', law: 'crim-procedure', arts: [{ aid: 'a406', label: 'المادة ٤٠٦' }], deadline: '١٠ أيام' },
    { t: 'التوكيل العام في الشهر العقاري', practice: true, d: 'التوكيل العام بالقضايا بيتحرر في مكتب الشهر العقاري الكائن في دائرتك: بتروح بأصل بطاقة الرقم القومي، والنموذج بيتحرر في المكتب، وبيتحدد فيه نوع التوكيل (عام في القضايا أو خاص) والجهات اللي هتمثل فيها. الرسوم بتتحدد في المكتب حسب النموذج، فاسأل هناك قبل السداد. وقانون الشهر العقاري ١١٤ لسنة ١٩٤٦ مش محمّل عندنا بنصه، فالقواعد التفصيلية خدها من المكتب نفسه.' }
  ];

  /* حقيبة الصيغ: ١٥ صيغة، ولكل واحدة متى تُستخدم ومتى تكون الأداة الغلط. */
  var FORMS_GUIDE = [
    { id: 'f-sale', t: 'عقد بيع ابتدائي (منقول)', use: 'بيع منقول بثمن محدد وتسليم فوري، مع ضمان البائع لملكية المبيع.', avoid: 'مش أداة نقل ملكية عقار؛ العقار له طريق الشهر العقاري.' },
    { id: 'f-lease', t: 'عقد إيجار سكني', use: 'إيجار وحدة للسكن بمدة وأجرة محددتين مع بيان الالتزامات والصيانة.', avoid: 'مش أداة لإثبات علاقة عمل أو انتفاع تجاري طويل؛ وللإيجار القديم أحكام خاصة.' },
    { id: 'f-receipt-trust', t: 'إيصال أمانة', use: 'إقرار باستلام مبلغ أو منقول على سبيل الأمانة مع التعهد بالرد.', avoid: 'ما ينفعش يغطي بيعاً أو سلفة بفائدة؛ ومش بديل عن عقد يحدد المقابل.' },
    { id: 'f-account-settlement', t: 'عقد اتفاق وتصفية حساب', use: 'اتفاق ينهي حساباً قائماً ويحدد الرصيد النهائي وطريقة السداد.', avoid: 'ما ينفعش لإنهاء نزاع على ملكية عين أو لتنازل عن حق عيني.' },
    { id: 'f-notice', t: 'إنذار بالوفاء على يد محضر', use: 'مطالبة رسمية بدين حال مع تكليف بالوفاء في ميعاد.', avoid: 'مش إجراء قضائي؛ الإنذار لا يقطع التقادم من تلقاء نفسه ولا ينفذ به.' },
    { id: 'f-notice-rent-tender', t: 'إنذار بعرض أجرة', use: 'إعلان المستأجر بعرض الأجرة ورفض المؤجر قبولها، تمهيداً للإيداع.', avoid: 'ما ينفعش مع إيجار لم يحل ميعاده أو قبل تحديد الأجرة المستحقة.' },
    { id: 'f-signature-validation', t: 'صحيفة صحة توقيع', use: 'دعوى للقضاء بصحة توقيع منكر على محرر.', avoid: 'مش أداة لإثبات صحة الالتزام نفسه أو قيمته؛ ولا تُرفع قبل إنكار التوقيع.' },
    { id: 'f-claim-eviction', t: 'صحيفة طرد للغصب', use: 'استرداد حيازة عقار أو منقول فُقد بالغصب.', avoid: 'ما تنفعش لحالة عقد إيجار قائم (المسار إيجار لا غصب) ولا لنزاع ملكية.' },
    { id: 'f-claim-nafaqa', t: 'صحيفة نفقة زوجية أو نفقة صغار', use: 'دعوى نفقة أمام المحكمة الجزئية ببيان الصفة والمستحقين والمتأخرات.', avoid: 'مش أداة لتعديل حكم نفقة قائم (ده طلب مستقل) ولا لتقسيم تركة.' },
    { id: 'f-claim-tort-crime', t: 'صحيفة تعويض عن جنحة', use: 'دعوى مدنية بالتعويض عن ضرر نشأ عن جريمة، بالطريق المدني أو مع الدعوى الجنائية.', avoid: 'ما تُرفعش بعد سقوط الدعوى الجنائية بمضي المدة إلا في حدود قواعد التقادم المدني.' },
    { id: 'f-defense', t: 'مذكرة دفاع مدنية', use: 'دفاع المدعى عليه: دفع شكلي ثم موضوعي ثم طلب.', avoid: 'مش مكان لإضافة طلبات جديدة غير المطالب بها في الدعوى.' },
    { id: 'f-memo-assault', t: 'مذكرة دفاع في جنحة ضرب', use: 'جنحة ضرب لم تبلغ الجسامة المنصوص عليها في المادتين ٢٤٠ و٢٤١.', avoid: 'ما تنفعش لو الجسامة بلغت حد المادتين ٢٤٠ و٢٤١ (جناية).' },
    { id: 'f-memo-embezzlement', t: 'مذكرة دفاع في جنحة تبديد', use: 'تبديد أو خيانة أمانة، وتُبنى على نفي التسليم أو عدم تحقق معنى الأمانة.', avoid: 'ما تنفعش لو الواقعة سرقة أو نصب؛ لكل وصف أركانه.' },
    { id: 'f-req-court-certificate', t: 'طلب شهادة من واقع الجدول', use: 'استخراج شهادة بما هو مقيد في جدول الدعاوى من قلم الكتاب.', avoid: 'مش بديل عن صورة رسمية من حكم؛ دي لها طريقها.' },
    { id: 'f-req-doc-permit', t: 'طلب تصريح باستخراج مستندات', use: 'تصريح باستخراج صور أو مستندات من ملف ببيان الصفة والغرض.', avoid: 'ما يُستخدمش من غير بيان الصفة؛ ولو الطلب أثناء تحقيق جنائي فالمادة ٨٤ إجراءات جنائية هي المرجع.' }
  ];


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

  function boot() {
    var dbox = document.getElementById('bg-dictionary');
    var lbox = document.getElementById('bg-deadlines-list');
    var q = document.getElementById('bg-q');
    var hits = document.getElementById('bg-hits');
    var count = document.getElementById('bg-count');
    renderH206();
    if (dbox) dbox.innerHTML = DICTIONARY.map(dictCard).join('');
    if (lbox) lbox.innerHTML = DEADLINES.map(deadlineRow).join('');



    var kbox = document.getElementById('bg-caps-list');
    if (kbox) {
      kbox.innerHTML = CAPSULES.map(function (c) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(c.t) + '</b>' +
          (c.practice ? ' <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' : '') +
          (c.deadline ? ' <span class="chip chip--gold" style="font-size:11px">ميعاد: ' + esc(c.deadline.v) + '</span>' : '') +
          (c.form ? ' <a class="chip chip--ghost" style="font-size:11px" href="forms.html#' + esc(c.form.id) + '">صيغة: ' + esc(c.form.t) + '</a>' : '') +
          '<div style="font-size:14.5px;line-height:1.9;color:var(--ink-2);margin-top:4px">' + esc(c.d) + '</div>' +
          (c.deadline ? '<div class="cat-note" style="margin-top:4px">الميعاد: ' + esc(c.deadline.t) + ' — ' + esc(c.deadline.v) + ' · ' + link('civil-procedure', c.deadline.aid, 'نص المادة') + '</div>' : '') +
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
        return '<tr><td>' + esc(f.t) + '</td><td>' + esc(f.withTreatment) + '</td><td>' + esc(f.withoutTreatment) + '</td></tr>';
      }).join('');
      bbox.innerHTML = BAR_STAGES.map(function (s) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(s.t) + '</b> <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' +
          '<div style="font-size:13.5px;line-height:1.85;color:var(--ink-2);margin-top:4px">' + esc(s.note) + '</div>' +
          '<ul style="margin:6px 0 0;padding-inline-start:18px;font-size:14px;line-height:1.9;color:var(--ink-2)">' +
            s.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>';
      }).join('') +
      '<h3 style="font-size:15px;margin:16px 0 6px">الاشتراك السنوي للنقابة لعام ٢٠٢٧</h3>' +
      '<table dir="rtl" style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr><th>درجة القيد</th><th>اشتراك بالعلاج</th><th>اشتراك بدون علاج</th></tr></thead><tbody>' + feeRows + '</tbody></table>' +
      '<p class="cat-note" style="margin-top:8px">القيم خاصة بالمحامي الحر، بحسب جدول اشتراكات النقابة لعام ٢٠٢٧ المنشور في ' + esc(BAR_FEES_SOURCE_DATE) + '. تحقق من المبلغ النهائي لدى إدارة التحصيل قبل السداد.</p>' +
      '<p class="cat-note">' + '<a class="xref" href="' + BAR_FEES_SRC + '" target="_blank" rel="noopener">إعلان أسعار الاشتراكات لعام ٢٠٢٧، نقابة المحامين ←</a></p>';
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
    var crm = document.getElementById('bg-crim');
    if (crm) {
      crm.innerHTML = CRIM.map(function (c) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(c.t) + '</b>' +
          (c.pending ? ' <span class="chip chip--ghost" style="font-size:11px">مصدره مش عندنا</span>' : '') +
          (c.practice ? ' <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' : '') +
          (c.deadline ? ' <span class="chip chip--gold" style="font-size:11px">' + esc(c.deadline) + '</span>' : '') +
          '<div style="font-size:14.5px;line-height:1.9;color:var(--ink-2);margin-top:4px">' + esc(c.d) + '</div>' +
          (((c.arts || []).length) ? '<div class="gl-source" style="margin-top:6px"><span class="cat-note">قانون الإجراءات الجنائية</span><span>' +
            c.arts.map(function (a) { return link(c.law, a.aid, a.label); }).join('، ') + '</span></div>' : '') +
          '</div>';
      }).join('');
    }

    var fbox = document.getElementById('bg-forms');
    if (fbox) {
      fbox.innerHTML = FORMS_GUIDE.map(function (f) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px"><a href="forms.html#' + esc(f.id) + '">' + esc(f.t) + '</a></b>' +
          '<div style="font-size:14px;line-height:1.9;color:var(--ink-2);margin-top:6px"><b>متى تُستخدم:</b> ' + esc(f.use) + '</div>' +
          '<div style="font-size:14px;line-height:1.9;color:var(--ink-3);margin-top:4px"><b>متى تكون الأداة الغلط:</b> ' + esc(f.avoid) + '</div>' +
          '<div class="cat-note" style="margin-top:6px"><a href="files/' + esc(f.id) + '.docx" download>تحميل Word</a> · <a href="files/' + esc(f.id) + '.pdf" download>PDF</a></div>' +
          '</div>';
      }).join('');
    }

    var obox = document.getElementById('bg-offices');
    if (obox) {
      obox.innerHTML = OFFICES.map(function (o) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14px">' + esc(o.t) + '</b>' +
          ((o.arts || []).length
            ? ' <span class="chip chip--ghost" style="font-size:11px">منصوص — ' + esc((o.arts || []).map(function (a) { return a.label; }).join('، ')) + '</span>'
            : ' <span class="chip chip--ghost" style="font-size:11px">متداول — مش منصوص في مادة عندنا</span>') +
          '<div style="font-size:14px;line-height:1.9;color:var(--ink-2);margin-top:4px">' + esc(o.d) + '</div>' +
          (((o.arts || []).length) ? '<div class="gl-source" style="margin-top:6px"><span class="cat-note">قانون المرافعات</span><span>' +
            o.arts.map(function (a) { return link('civil-procedure', a.aid, a.label); }).join('، ') + '</span></div>' : '') +
          (((o.extraArts || []).length) ? '<div class="gl-source" style="margin-top:4px"><span class="cat-note">إضافة</span><span>' +
            o.extraArts.map(function (a) { return link(o.extraLaw || 'crim-procedure', a.aid, a.label); }).join('، ') + '</span></div>' : '') +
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
    CRIM.forEach(function (c) {
      index.push({
        kind: 'إجراء جنائي', title: c.t, body: c.d,
        hay: norm([c.t, c.d].join(' ')),
        html: '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px"><b style="font-size:14.5px">' + esc(c.t) + '</b>' +
              '<div style="font-size:14.5px;line-height:1.9;color:var(--ink-2);margin-top:4px">' + esc(c.d) + '</div>' +
              (((c.arts || []).length) ? '<div class="cat-note" style="margin-top:6px">' + c.arts.map(function (a) { return link(c.law, a.aid, a.label); }).join('، ') + '</div>' : '') + '</div>'
      });
    });
    FORMS_GUIDE.forEach(function (f) {
      index.push({
        kind: 'صيغة', title: f.t, body: f.use + ' ' + f.avoid,
        hay: norm([f.t, f.use, f.avoid].join(' ')),
        html: '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px"><b style="font-size:14.5px"><a href="forms.html#' + esc(f.id) + '">' + esc(f.t) + '</a></b>' +
              '<div style="font-size:14px;line-height:1.9;color:var(--ink-2);margin-top:4px">' + esc(f.use) + '</div></div>'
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
