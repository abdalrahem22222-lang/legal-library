/* حاسبة المواعيد القانونية — المواد ١٥ و١٨ و٢٢٧ مرافعات، مع جدول العطلات الرسمية */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var WEEK = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  /* مدد إجرائية مسندة لنصوص المواد المنشورة في المكتبة — كل مدة لها مادتها */
  var RULES = {
    'crim-appeal': { days: 10, law: 'قانون الإجراءات الجنائية ١٥٠ لسنة ١٩٥٠', art: '٤٠٦', href: 'document.html?id=crim-procedure#a٤٠٦-r367',
      start: 'من تاريخ النطق بالحكم الحضوري، أو إعلان الحكم الغيابي، أو الحكم الصادر في المعارضة (المادة ٤٠٦).' },
    'crim-opposition': { days: 10, law: 'قانون الإجراءات الجنائية ١٥٠ لسنة ١٩٥٠', art: '٣٩٨', href: 'document.html?id=crim-procedure#a٣٩٨-r359',
      start: 'من إعلان الحكم الغيابي، في الجنح المعاقب عليها بعقوبة مقيدة للحرية (المادة ٣٩٨).' },
    'admin-annulment': { days: 60, law: 'قانون مجلس الدولة ٤٧ لسنة ١٩٧٢', art: '٢٤', href: 'document.html?id=state-council#a24',
      start: 'من نشر القرار الإداري في الجريدة الرسمية أو في النشرات التي تصدرها المصالح العامة، أو إعلان صاحب الشأن به (المادة ٢٤).' }
  };


  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function fmt(d) { return WEEK[d.getDay()] + ' ' + ar(d.getDate()) + ' ' + MONTHS[d.getMonth()] + ' ' + ar(d.getFullYear()); }
  function addDays(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }

  function holidayMap() {
    var H = window.HOLIDAYS || { years: {} }, map = {}, meta = {};
    Object.keys(H.years || {}).forEach(function (y) {
      var yr = H.years[y];
      (yr.days || []).forEach(function (h) { map[h.d] = { name: h.name, note: h.note || '', year: y }; });
      meta[y] = { status: yr.status || '', source: yr.source || '', url: yr.url || '' };
    });
    return { map: map, meta: meta, H: H };
  }

  function boot() {
    var dateEl = document.getElementById('dl-date');
    if (!dateEl) return;
    var kindEl = document.getElementById('dl-kind');
    var triggerEl = document.getElementById('dl-trigger');
    var daysEl = document.getElementById('dl-days');
    var customWrap = document.getElementById('dl-custom-wrap');
    var out = document.getElementById('dl-out');
    var steps = document.getElementById('dl-steps');
    var holBox = document.getElementById('dl-holidays');
    var HM = holidayMap();

    function renderHolidays() {
      if (!holBox) return;
      var H = HM.H;
      var years = Object.keys(H.years || {}).sort();
      holBox.innerHTML = years.map(function (y) {
        var yr = H.years[y], m = HM.meta[y];
        return '<div class="card" style="margin-bottom:12px">' +
          '<div class="chip chip--ghost">' + esc('سنة ' + ar(y)) + '</div> ' +
          '<span class="chip ' + (m.status === 'منشور' ? 'chip--ok' : 'chip--gold') + '">' + esc(m.status) + '</span>' +
          '<p class="cat-note" style="margin:8px 0">' + esc(m.source) + ' — <a href="' + esc(m.url) + '" target="_blank" rel="noopener">المصدر ←</a></p>' +
          '<ul style="margin:0;padding-inline-start:18px;font-size:13.5px;line-height:2">' +
          (yr.days || []).map(function (h) {
            var d = new Date(h.d + 'T00:00:00');
            return '<li>' + fmt(d) + ' — ' + esc(h.name) + (h.note ? ' <span class="cat-note">(' + esc(h.note) + ')</span>' : '') + '</li>';
          }).join('') + '</ul></div>';
      }).join('') +
      '<p class="cat-note">تُحدَّث هذه القائمة من ملف بيانات مستقل، فتُعدَّل بتعديل الملف دون تغيير الصفحة. وسنة غير مدرجة في القائمة لا تُحسب عطلاتها، وتنبّه الحاسبة إلى ذلك.</p>';
    }

    function compute() {
      if (!dateEl.value) { out.textContent = 'اختر التاريخ لعرض الميعاد.'; steps.innerHTML = ''; return; }
      var parts = dateEl.value.split('-').map(Number);
      var base = new Date(parts[0], parts[1] - 1, parts[2]);
      var kind = kindEl.value;
      var rule = RULES[kind] || null;
      var days = rule ? rule.days : (kind === 'custom' ? parseInt(daysEl.value, 10) : parseInt(kind, 10));
      if (!days || days < 1) { out.textContent = 'أدخل عدد أيام صحيحًا.'; steps.innerHTML = ''; return; }

      var start = addDays(base, 1);
      var end = addDays(start, days - 1);
      var moved = [];
      var guard = 0;
      while (HM.map[key(end)] && guard < 60) { moved.push({ d: new Date(end), h: HM.map[key(end)] }); end = addDays(end, 1); guard++; }
      var unknownYear = !HM.meta[String(end.getFullYear())];
      var trig = triggerEl ? triggerEl.value : 'unknown';
      var baseLabel = trig === 'serve' ? 'تاريخ إعلان الحكم'
        : (trig === 'issue' ? 'تاريخ صدور الحكم' : 'التاريخ المدخل');

      var lines = [];
      lines.push(baseLabel + ': <b>' + fmt(base) + '</b> — لا يُحسب هذا اليوم من الميعاد (المادة ١٥).');
      if (trig === 'issue') {
        lines.push('يبدأ ميعاد الطعن من تاريخ صدور الحكم ما لم ينص القانون على غير ذلك (المادة ٢١٣).');
      } else if (trig === 'serve') {
        lines.push('يبدأ الميعاد من تاريخ إعلان الحكم في الأحوال المنصوص عليها في المادة ٢١٣: تخلف المحكوم عليه عن الحضور في جميع الجلسات المحددة ولم يقدم مذكرة بدفاعه، أو حدوث سبب من أسباب انقطاع الخصومة.');
      } else {
        lines.push('لم يُحدَّد أصل الميعاد: هل هو تاريخ صدور الحكم أم تاريخ إعلانه؟ الأمر في المادة ٢١٣، والحساب أدناه توضيحي حتى يُحدَّد.');
      }
      lines.push('يبدأ الميعاد من: <b>' + fmt(start) + '</b>.');
      lines.push('عدد أيام الميعاد: <b>' + ar(days) + '</b> يوماً، فينقضي بانقضاء اليوم الأخير منه (المادة ١٥).');
      if (rule) {
        lines.push('المدة مسندة إلى المادة ' + rule.art + ' من ' + esc(rule.law) + ' — ' +
          '<a href="' + esc(rule.href) + '">نص المادة ←</a>');
        lines.push('أصل الميعاد: ' + esc(rule.start));
      }
      lines.push('آخر يوم قبل النظر في العطلات: ' + fmt(addDays(start, days - 1)) + '.');
      if (moved.length) {
        moved.forEach(function (m) {
          lines.push('صادف آخر الميعاد عطلة رسمية: <b>' + esc(m.h.name) + '</b> (' + fmt(m.d) + ')، فامتد إلى أول يوم عمل بعدها (المادة ١٨).');
        });
      } else {
        lines.push('لم يصادف آخر يوم عطلة رسمية مدرجة، فلا امتداد بمقتضى المادة ١٨.');
      }

      var jv = (HM.H.judicial_vacation || null);
      var inVac = false;
      if (jv) {
        var from = jv.from.split('-').map(Number), to = jv.to.split('-').map(Number);
        var md = (end.getMonth() + 1) * 100 + end.getDate();
        inVac = md >= (from[0] * 100 + from[1]) && md <= (to[0] * 100 + to[1]);
      }

      var yrMeta = HM.meta[String(end.getFullYear())];
      var weeklyRest = (end.getDay() === 5 || end.getDay() === 6);
      var softYear = !!(yrMeta && yrMeta.status && yrMeta.status !== 'منشور');
      var illustrative = (trig === 'unknown') || unknownYear || weeklyRest || softYear;
      out.innerHTML = (illustrative ? 'حساب توضيحي — آخر يوم تقديري للميعاد: <b>' : 'آخر يوم مقدَّر للميعاد: <b>') + fmt(end) + '</b>';
      var extra = '';
      if (trig === 'unknown') {
        extra += '<div class="notice" style="margin-top:10px"><div><b>هذا حساب توضيحي لا ميعاد معتمد.</b> ' +
          'الميعاد يبدأ من تاريخ صدور الحكم أو من تاريخ إعلانه بحسب الحالة (المادة ٢١٣)، فحدد أيهما قبل الاعتماد، ' +
          'ولا يُعتد بهذا التاريخ إلا بعد تأكيده من قلم الكتاب.</div></div>';
      }
      if (weeklyRest) {
        extra += '<div class="notice" style="margin-top:10px"><div>آخر يوم يقع يوم ' + WEEK[end.getDay()] +
          '، وهو يوم راحة أسبوعية غير مدرج في جدول العطلات الرسمية، ولا تعتبره الحاسبة عطلة رسمية من تلقاء نفسها. ' +
          'فإن كان عمل المحكمة في دائرتك يتوقف فيه، فالميعاد يحتاج تأكيداً من قلم الكتاب.</div></div>';
      }
      if (softYear) {
        extra += '<div class="notice" style="margin-top:10px"><div>جدول عطلات سنة ' + ar(end.getFullYear()) + ' حالته «' + esc(yrMeta.status) +
          '»، فقد تتغير عطلاته، ويُراجع بعد إعلانها نهائياً.</div></div>';
      }
      if (inVac) {
        extra += '<div class="notice" style="margin-top:10px"><div><b>آخر الميعاد يقع في العطلة القضائية.</b> ' +
          'العطلة القضائية تبدأ أول يوليو وتنتهي آخر سبتمبر (المادتان ١٠٥ و١٠٦ من قانون مجلس الدولة). ' +
          'والمثبت في نصوص المكتبة أن الميعاد يمتد إذا صادف آخر يوم عطلة رسمية (المادة ١٨)، وليس فيها نص يحكم أثر العطلة القضائية على سريان المواعيد؛ ' +
          'فلا تمتد الحاسبة بالميعاد من أجلها، ويُرجع في ذلك إلى قانون السلطة القضائية ٤٦ لسنة ١٩٧٢ وإلى قلم الكتاب.</div></div>';
      }
      if (unknownYear) {
        extra += '<div class="notice" style="margin-top:10px"><div>لا يوجد في جدول العطلات بيان لسنة ' + ar(end.getFullYear()) +
          '، فلم تُحسب عطلاتها. يُحدَّث الجدول من مصدره الرسمي، ويُراجع قلم الكتاب.</div></div>';
      }
      extra += '<div class="notice" style="margin-top:10px"><div>النتيجة تقديرية، والمرجع فيها قلم الكتاب. ' +
        'ولا تدخل فيها المواعيد المحددة بمسافة (المادتان ١٦ و١٧)، ولا وقف الميعاد أو انقطاعه، ولا أثر الغش أو التزوير في بدء الميعاد (المادة ٢٢٨).</div></div>';
      steps.innerHTML = lines.map(function (l) { return '<div style="margin-bottom:6px">' + l + '</div>'; }).join('') + extra;
    }

    function syncKind() {
      if (customWrap) customWrap.hidden = kindEl.value !== 'custom';
      compute();
    }

    renderHolidays();
    dateEl.addEventListener('change', compute);
    dateEl.addEventListener('input', compute);
    kindEl.addEventListener('change', syncKind);
    if (triggerEl) triggerEl.addEventListener('change', compute);
    if (daysEl) daysEl.addEventListener('input', compute);
    syncKind();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
