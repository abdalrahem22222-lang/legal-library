/* حاسبة المواعيد القانونية — المواد ١٥ و١٨ و٢٢٧ مرافعات، مع جدول العطلات الرسمية */
(function () {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var WEEK = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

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
      var days = kind === 'custom' ? parseInt(daysEl.value, 10) : parseInt(kind, 10);
      if (!days || days < 1) { out.textContent = 'أدخل عدد أيام صحيحًا.'; steps.innerHTML = ''; return; }

      var start = addDays(base, 1);
      var end = addDays(start, days - 1);
      var moved = [];
      var guard = 0;
      while (HM.map[key(end)] && guard < 60) { moved.push({ d: new Date(end), h: HM.map[key(end)] }); end = addDays(end, 1); guard++; }
      var unknownYear = !HM.meta[String(end.getFullYear())];

      var lines = [];
      lines.push('تاريخ الحكم أو الإعلان: <b>' + fmt(base) + '</b> — لا يُحسب هذا اليوم من الميعاد (المادة ١٥).');
      lines.push('يبدأ الميعاد من: <b>' + fmt(start) + '</b>.');
      lines.push('عدد أيام الميعاد: <b>' + ar(days) + '</b> يوماً، فينقضي بانقضاء اليوم الأخير منه (المادة ١٥).');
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

      out.innerHTML = 'آخر يوم مقدَّر للميعاد: <b>' + fmt(end) + '</b>';
      var extra = '';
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
    if (daysEl) daysEl.addEventListener('input', compute);
    syncKind();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
