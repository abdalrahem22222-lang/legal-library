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
      var rows = ids.map(function (id) {
        var p = D[id], m = p.meta || {}, ex = p.explain || {};
        var n = Object.keys(ex).length, arts = (p.articles || []).length;
        return '<a class="sum-law" href="summaries.html?law=' + encodeURIComponent(id) + '">' +
          '<div class="sum-law__top"><span class="chip chip--ok">' + (n ? ad(n) + ' شرح' : 'لا شروح') + '</span>' +
          '<span class="chip chip--ghost">' + ad(arts) + ' مادة</span></div>' +
          '<h3>' + esc(m.title || id) + '</h3>' +
          '<p>' + esc(m.status || '') + '</p></a>';
      }).join('');
      var total = ids.reduce(function (a, id) { return a + Object.keys(D[id].explain || {}).length; }, 0);
      panel.innerHTML = '<p class="doc-sub" style="margin-bottom:14px">' + ad(total) +
        ' شرحاً في ' + ad(ids.length) + ' قانوناً. اختر قانوناً لعرض شروحه مرتبة على أرقام المواد.</p>' +
        '<div class="sum-grid">' + rows + '</div>';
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

    panel.innerHTML =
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
