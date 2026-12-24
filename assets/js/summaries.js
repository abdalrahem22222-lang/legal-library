/* صفحة شروح القوانين — تُبنى من الشروح المحفوظة مع كل قانون */
(function () {
  'use strict';

  function ad(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* تصنيف حالة القانون: الأرقام بتتحسب من نفس الفلتر اللي المقدمة بتستخدمه (ساري بس)،
     والقوانين المؤجلة والتاريخية واللي محتاجة مراجعة بتتعرض في قسم منفصل موسوم. */
  function stateOf(meta) {
    var st = String((meta && meta.status) || '');
    if (/^\s*ساري/.test(st) && meta && meta.textStale) {
      return { key: 'stale', label: 'ساري — نصه سابق لتعديل', note: st };
    }
    if (/^\s*ساري/.test(st)) return { key: 'active', label: 'ساري', note: '' };
    if (/مؤجل/.test(st)) return { key: 'deferred', label: 'مؤجل العمل به', note: st };
    if (/^\s*ملغى/.test(st) || /ملغى/.test(st)) return { key: 'repealed', label: 'تاريخي — ملغى', note: st };
    return { key: 'review', label: 'محتاج مراجعة سريان', note: st };
  }
  /* عدّ عربي سليم: ١ قانون واحد، ٢ قانونين، ٣–١٠ قوانين، ١١+ قانوناً */
  function lawsAr(n) {
    if (n === 1) return 'قانون واحد';
    if (n === 2) return 'قانونين';
    if (n >= 3 && n <= 10) return ad(n) + ' قوانين';
    return ad(n) + ' قانوناً';
  }

  var GROUPS = [
    { key: 'stale', title: 'قوانين سارية ونصها سابق لتعديل', why: 'القانون ساري، لكن التعديل الأخير عليه لسه ما اتقريش نصه من صورة الجريدة، فالنص المعروض سابق للتعديل وشروحه مش داخلة في الأرقام.' },
    { key: 'deferred', title: 'قوانين مؤجل العمل بها', why: 'صادرة ومنشورة، بس العمل بها مؤجل، فشروحها مش داخلة في أرقام المكتبة السارية.' },
    { key: 'repealed', title: 'قوانين تاريخية (ملغاة)', why: 'نصوصها وشروحها محفوظة للدراسة والتاريخ، ومش داخلة في أرقام المكتبة السارية.' },
    { key: 'review', title: 'قوانين محتاجة مراجعة سريان', why: 'لم تُراجع حالة سريانها بعد، فمش داخلة في أرقام المكتبة السارية لحد ما تتراجع.' }
  ];

  function boot() {
    var D = window.LAW_DATA || {};
    var panel = document.getElementById('sum-panel');
    if (!panel) return;
    var params = new URLSearchParams(location.search);
    var law = params.get('law');
    var ids = Object.keys(D);
    if (!ids.length) {
      panel.innerHTML = '<p class="doc-sub">تعذّر تحميل بيانات القوانين.</p>';
      return;
    }

    if (!law || !D[law]) {
      var card = function (id) {
        var p = D[id], m = p.meta || {}, ex = p.explain || {};
        var n = Object.keys(ex).length, arts = (p.articles || []).length;
        var st = stateOf(m);
        return '<a class="sum-law" href="summaries.html?law=' + encodeURIComponent(id) + '">' +
          '<div class="sum-law__top">' +
            (st.key === 'active' ? '' : '<span class="chip chip--warn">' + esc(st.label) + '</span>') +
            '<span class="chip chip--ok">' + (n ? ad(n) + ' شرح' : 'لا شروح') + '</span>' +
            '<span class="chip chip--ghost">' + ad(arts) + ' مادة</span></div>' +
          '<h3>' + esc(m.title || id) + '</h3>' +
          '<p>' + esc(m.status || '') + '</p></a>';
      };
      var by = { active: [], stale: [], deferred: [], repealed: [], review: [] };
      ids.forEach(function (id) { by[stateOf(D[id].meta).key].push(id); });

      var sumOf = function (list) {
        return list.reduce(function (a, id) { return a + Object.keys(D[id].explain || {}).length; }, 0);
      };
      var actTotal = sumOf(by.active);

      var html = '<p class="doc-sub" style="margin-bottom:14px"><b>' + ad(actTotal) + ' شرحاً في ' +
        ad(by.active.length) + ' قانوناً سارياً.</b> الأرقام دي محسوبة على القوانين السارية بس — ' +
        'القوانين المؤجلة والتاريخية واللي محتاجة مراجعة سريان، واللي نصها سابق لتعديل لسه ما اتقريش، معروضة تحت في أقسام لوحدها ومش داخلة في العدد.</p>' +
        '<div class="sum-grid">' + by.active.map(card).join('') + '</div>';

      GROUPS.forEach(function (g) {
        var list = by[g.key] || [];
        if (!list.length) return;
        html += '<section class="section" style="margin-top:26px">' +
          '<h2 class="doc-title" style="font-size:19px;margin:0 0 6px">' + esc(g.title) + '</h2>' +
          '<p class="doc-sub" style="margin:0 0 12px">' + esc(g.why) +
            ' العدد عندهم: ' + ad(sumOf(list)) + ' شرحاً في ' + lawsAr(list.length) + ' — مش محسوب فوق.</p>' +
          '<div class="sum-grid">' + list.map(card).join('') + '</div></section>';
      });

      panel.innerHTML = html;
      document.title = 'شروح مواد القوانين — المكتبة القانونية المصرية';
      return;
    }

    var pack = D[law], meta = pack.meta || {}, ex = pack.explain || {};
    var nums = Object.keys(ex).map(Number).filter(function (n) { return !isNaN(n); })
      .sort(function (a, b) { return a - b; });
    document.title = 'شروح ' + (meta.title || '') + ' — المكتبة القانونية المصرية';

    var items = nums.map(function (n) {
      return '<article class="sum-item" id="s' + n + '" data-n="' + n + '" data-t="' + esc(ex[String(n)]).slice(0, 400) + '">' +
        '<div class="sum-item__head">' +
          '<span class="sum-item__n">المادة ' + ad(n) + '</span>' +
          '<a class="xref" href="document.html?id=' + encodeURIComponent(law) + '#' + ((window.AIDS || {})[law] || {})[String(n)] + '">النص الكامل ←</a>' +
        '</div>' +
        '<p>' + esc(ex[String(n)]) + '</p>' +
      '</article>';
    }).join('');

    var laws = ids.map(function (id) {
      return '<option value="' + esc(id) + '"' + (id === law ? ' selected' : '') + '>' + esc((D[id].meta || {}).title || id) + '</option>';
    }).join('');

    var pst = stateOf(meta);
    var warn = (pst.key === 'active') ? '' :
      '<div class="notice" style="margin-bottom:14px"><div><b>' + esc(pst.label) + '.</b> ' +
      esc(pst.note || '') + ' شروح القانون ده معروضة للاطلاع، ومش داخلة في أرقام المكتبة السارية.</div></div>';

    panel.innerHTML = warn +
      '<div class="sum-head">' +
        '<h2>' + esc(meta.title || '') + '</h2>' +
        '<p>' + esc(meta.status || '') + ' · ' + (nums.length ? ad(nums.length) + ' شرحاً' : 'لا شروح') + ' · ' +
          '<a href="document.html?id=' + encodeURIComponent(law) + '">نص القانون كاملاً</a></p>' +
      '</div>' +
      '<div class="sum-tools">' +
        '<select id="sum-law" aria-label="اختر قانوناً">' + laws + '</select>' +
        '<input id="sum-q" type="search" inputmode="search" placeholder="ابحث في الشروح أو برقم المادة…" aria-label="ابحث في الشروح">' +
      '</div>' +
      '<p class="sum-count" id="sum-count"></p>' +
      '<div id="sum-list">' + items + '</div>';

    var list = document.getElementById('sum-list');
    var countEl = document.getElementById('sum-count');
    var qEl = document.getElementById('sum-q');
    var sel = document.getElementById('sum-law');
    var cards = Array.prototype.slice.call(list.querySelectorAll('.sum-item'));

    function refresh() {
      var q = (qEl.value || '').trim();
      var norm = q.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
      var shown = 0;
      cards.forEach(function (c) {
        var hit = !q || c.getAttribute('data-n') === norm ||
          (c.textContent || '').indexOf(q) !== -1;
        c.hidden = !hit;
        if (hit) shown++;
      });
      countEl.textContent = q ? (shown ? ad(shown) + ' شرحاً مطابقاً' : 'لا شروح مطابقة') : (cards.length ? ad(cards.length) + ' شرحاً' : 'لا شروح');
    }
    qEl.addEventListener('input', refresh);
    sel.addEventListener('change', function () {
      location.href = 'summaries.html?law=' + encodeURIComponent(sel.value);
    });
    refresh();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
