/* واجهة حاسبة المواريث — تعرض المدخلات والنتيجة على نصوص قانون المواريث ٧٧/١٩٤٣ */
(function () {
  'use strict';
  var M = window.MORATH;
  if (!M) return;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fracText(f) { if (!f) return '—'; return f.d === 1 ? ar(f.n) : ar(f.n) + '/' + ar(f.d); }
  function artLink(a) {
    return '<a href="document.html?id=morath-1943#a' + ar(a) + '">م' + ar(a) + '</a>';
  }

  var form = document.getElementById('m-form');
  var out = document.getElementById('m-out');
  var notes = document.getElementById('m-notes');
  if (!form) return;

  /* ---------- المدخلات ---------- */
  var groups = [];
  M.heirs.forEach(function (h) {
    var g = groups.filter(function (x) { return x.name === h.group; })[0];
    if (!g) { g = { name: h.group, items: [] }; groups.push(g); }
    g.items.push(h);
  });

  function stepper(h) {
    return '<div class="m-heir" data-key="' + h.key + '">' +
      '<span class="m-heir__label">' + esc(h.label) + '</span>' +
      '<span class="m-heir__ctrl">' +
        '<button type="button" class="m-btn" data-step="-1" aria-label="أنقص">−</button>' +
        '<input type="number" id="h-' + h.key + '" min="0" max="' + h.max + '" value="0" inputmode="numeric" aria-label="' + esc(h.label) + '">' +
        '<button type="button" class="m-btn" data-step="1" aria-label="زد">+</button>' +
      '</span>' +
    '</div>';
  }

  form.innerHTML =
    '<div class="card" style="padding:14px">' +
      '<h2 class="about-h2" style="margin-top:0">الورثة</h2>' +
      '<p class="doc-sub" style="margin-bottom:10px">زد العدد لكل وارث موجود. من ليس موجوداً يبقى صفراً.</p>' +
      groups.map(function (g) {
        return '<div class="m-group"><h3 class="m-group__title">' + esc(g.name) + '</h3>' +
          g.items.map(stepper).join('') + '</div>';
      }).join('') +
      window.MORATH_FIELDS.markup('m-kin') +
      window.MORATH_FIELDS.specialMarkup('m-special') +
      '<div class="m-opts">' +
        '<label class="m-opt"><span>قيمة التركة بالجنيه (اختياري)</span><input type="number" id="m-estate" min="0" step="1000" inputmode="numeric" placeholder="مثال: 500000"></label>' +
        '<label class="m-opt m-opt--check"><input type="checkbox" id="m-killer"> <span>الوارث قاتل المورث عمداً</span></label>' +
        '<label class="m-opt m-opt--check"><input type="checkbox" id="m-religion"> <span>اختلاف الدين بين الوارث والمورث</span></label>' +
      '</div>' +
      '<div class="m-actions">' +
        '<button type="button" class="m-go" id="m-run">احسب الأنصباء</button>' +
        '<button type="button" class="m-reset" id="m-reset">تصفير</button>' +
      '</div>' +
    '</div>';

  var kinFields = window.MORATH_FIELDS.bind('m-kin', 'document.html?id=morath-1943#a٣١', function () { out.innerHTML = ''; });

  var specialFields = window.MORATH_FIELDS.specialBind('m-special', function () { out.innerHTML = ''; });

  /* ---------- القراءة ---------- */
  function read() {
    var input = { kin: kinFields.read(), special:specialFields.read() };
    M.heirs.forEach(function (h) {
      var el = document.getElementById('h-' + h.key);
      input[h.key] = el ? (parseInt(el.value, 10) || 0) : 0;
    });
    var est = document.getElementById('m-estate');
    input.estate = est && est.value !== '' ? Number(est.value) : null;
    input.killer = document.getElementById('m-killer').checked;
    input.differentReligion = document.getElementById('m-religion').checked;
    return input;
  }
  /* قارئ واحد للنموذج: قسم الوصية الواجبة بيستخدمه هو نفسه، عشان الحالات الخاصة توصل للمحرك. */
  window.MORATH_UI_READ = read;

  /* ---------- العرض ---------- */
  /* نصوص المواد المرجعية للحالة اللي محتاجة مراجعة — من بيانات القانون، مش مكتوبة هنا */
  function artTexts(list) {
    var DB = (typeof window !== 'undefined' && window.MORATH_ART) || null;
    if (!DB || !list || !list.length) return '';
    var AR = '٠١٢٣٤٥٦٧٨٩';
    function norm(n) { return String(n).replace(/[٠-٩]/g, function (c) { return String(AR.indexOf(c)); }); }
    return list.map(function (n) {
      var a = DB[norm(n)] || DB[String(n)];
      if (!a || !a.text) return '';
      return '<div class="sum-law" style="margin-top:8px"><p class="cat-note" style="margin:0 0 4px"><b>' + esc(a.label) + ':</b></p>' +
        '<p style="font-size:13.5px;line-height:1.95;margin:0">' + esc(a.text) + '</p></div>';
    }).join('');
  }

  function flagsHtml(res) {
    return res.flags.map(function (f) {
      return '<div class="m-flag">' +
        '<div class="m-flag__title">' + esc(f.title) + ' <span class="chip chip--gold">محتاجة مراجعة بشرية</span></div>' +
        '<p>' + esc(f.reason) + '</p>' +
        (f.articles.length ? '<p class="cat-note">المواد: ' + f.articles.map(artLink).join('،&nbsp;') + '</p>' : '') +
        artTexts(f.articles) +
      '</div>';
    }).join('');
  }

  function render() {
    var input = read();
    var res = M.compute(input);
    if (!res.ok) {
      out.innerHTML = '<div class="notice"><div>' + esc(res.message) + '</div></div>';
      return;
    }
    if (res.resultNote) { out.innerHTML='<div class="notice"><div><b>'+esc(res.mode)+'</b><p>'+esc(res.resultNote)+'</p></div></div>'; return; }
    var head = '<div class="m-sum">' +
      '<span class="chip chip--ghost">أصل المسألة: ' + ar(res.base) + '</span> ' +
      '<span class="chip chip--ghost">' + esc(res.mode) + '</span>' +
      (res.estate != null && res.perSahm != null ? ' <span class="chip chip--ghost">قيمة السهم: ' + ar(Math.round(res.perSahm * 100) / 100) + ' جنيه</span>' : '') +
      '</div>';

    if (!res.presentable) {
      out.innerHTML = flagsHtml(res) +
        '<div class="notice" style="margin-top:12px"><div><b>لم تُحسب أنصبة.</b> لم تُعرض أرقام. راجع السبب الموضح أعلاه. والمرجع في تقديرها قلم الكتاب أو مختص في المواريث.</div></div>';
      return;
    }

    var rows = res.rows.filter(function (r) { return r.status !== 'محجوب'; });
    var blocked = res.rows.filter(function (r) { return r.status === 'محجوب'; });
    var table = '<table class="m-table"><thead><tr>' +
      '<th>الوارث</th><th>العدد</th><th>الصفة</th><th>النصيب</th><th>السهام</th>' +
      (res.estate != null ? '<th>من التركة</th>' : '') +
      '<th>المواد</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' +
          '<td data-th="الوارث"><b>' + esc(r.label) + '</b></td>' +
          '<td data-th="العدد">' + ar(r.count) + '</td>' +
          '<td data-th="الصفة">' + esc(r.status) + '</td>' +
          '<td data-th="النصيب"><b>' + fracText(r.share) + '</b></td>' +
          '<td data-th="السهام">' + ar(r.sahm) + '</td>' +
          (res.estate != null ? '<td data-th="من التركة">' + ar(Math.round((r.amount || 0) * 100) / 100) + ' جنيه</td>' : '') +
          '<td data-th="المواد">' + r.articles.map(artLink).join('،&nbsp;') + '</td>' +
        '</tr>';
      }).join('') +
      '</tbody></table>';

    var notesRows = rows.map(function (r) { return '<li><b>' + esc(r.label) + ':</b> ' + esc(r.note) + '</li>'; }).join('');

    out.innerHTML = head + table + (res.afterNote ? '<div class="notice"><div>'+esc(res.afterNote)+'</div></div>' : '') +
      '<div class="m-why"><h3 class="m-group__title">لماذا هذا النصيب</h3><ul>' + notesRows + '</ul>' +
      (blocked.length ? '<h3 class="m-group__title">المحجوبون</h3><ul>' +
        blocked.map(function (r) { return '<li><b>' + esc(r.label) + ':</b> ' + esc(r.note) + ' (' + r.articles.map(artLink).join('،&nbsp;') + ')</li>'; }).join('') + '</ul>' : '') +
      '</div>' +
      '<div class="notice" style="margin-top:12px"><div>الأنصبة محسوبة على نصوص المواد المذكورة في الجدول، ولا تشمل الوصية ولا الدين ولا التجهيز (المادة ٤)، ولا الوصية الواجبة (أحكامها في المواد ٧٦–٧٩ من <a href="document.html?id=law-71-1946#a٧٦">قانون الوصية ٧١ لسنة ١٩٤٦</a>، والحاسبة لا تحسبها بعد). والنص المعمول به هو النص الرسمي المنشور في الجريدة الرسمية.</div></div>';
  }

  /* ---------- الأحداث ---------- */
  form.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.m-btn') : null;
    if (btn) {
      var wrap = btn.closest('.m-heir');
      var key = wrap.getAttribute('data-key');
      var inp = document.getElementById('h-' + key);
      var max = parseInt(inp.getAttribute('max'), 10) || 20;
      var v = (parseInt(inp.value, 10) || 0) + parseInt(btn.getAttribute('data-step'), 10);
      inp.value = Math.max(0, Math.min(max, v));
      render();
      return;
    }
    if (e.target.id === 'm-run') render();
    if (e.target.id === 'm-reset') {
      M.heirs.forEach(function (h) { var el = document.getElementById('h-' + h.key); if (el) el.value = 0; });
      ['m-killer', 'm-religion'].forEach(function (id) { var el = document.getElementById(id); if (el) el.checked = false; });
      var est = document.getElementById('m-estate'); if (est) est.value = '';
      kinFields.reset(); specialFields.reset();
      out.innerHTML = '';
    }
  });
  form.addEventListener('input', function (e) {
    if (e.target && e.target.id && e.target.id.indexOf('h-') === 0) render();
  });

  if (notes) {
    notes.innerHTML = 'المحرك يعمل على نصوص قانون المواريث ٧٧ لسنة ١٩٤٣ كما هي منشورة في المكتبة: الفروض (المواد ٨–١٥)، والتعصيب (١٦–٢٢)، والحجب (٢٣–٢٩)، والرد (٣٠)، وإرث ذوي الأرحام (٣١–٣٨)، مع الإشارة إلى موضع كل قاعدة. وتتوفر حسابات الحالات الخاصة في المواد ٤٢–٤٧ لشخص واحد في المرة. لا تشمل الحاسبة العصوبة السببية (٣٩–٤٠) أو الوصية الواجبة (مواد ٧٦–٧٩ من قانون الوصية ٧١/١٩٤٦).';
  }
})();
