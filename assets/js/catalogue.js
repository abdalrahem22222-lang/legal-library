/* سجل القوانين المصرية — يُبنى من content/catalogue.json عند البناء */
(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function boot() {
    var panel = document.getElementById('cat-panel');
    if (!panel) return;
    var data = window.CATALOGUE;
    if (!data || !data.items || !data.items.length) {
      panel.innerHTML = '<p class="doc-sub">تعذّر تحميل السجل.</p>';
      return;
    }
    var items = data.items;
    var full = items.filter(function (x) { return x.status === 'full'; }).length;
    var pending = items.length - full;

    var areas = [];
    items.forEach(function (x) { if (areas.indexOf(x.area) < 0) areas.push(x.area); });
    areas.sort(function (a, b) { return items.filter(function (x) { return x.area === b; }).length - items.filter(function (x) { return x.area === a; }).length; });

    function card(x) {
      var status = x.status === 'full'
        ? '<span class="chip chip--ok">النص كامل</span>'
        : '<span class="chip chip--ghost">النص قيد الإضافة</span>';
      var meta = [];
      if (x.num) meta.push('رقم ' + x.num);
      if (x.year) meta.push('سنة ' + x.year);
      var inner = '<h3>' + esc(x.name) + '</h3>' +
        '<p>' + esc(meta.join(' · ')) + '</p>';
      return x.status === 'full' && x.id
        ? '<a class="sum-law" href="document.html?id=' + encodeURIComponent(x.id) + '"><div class="sum-law__top">' + status + '</div>' + inner + '</a>'
        : '<div class="sum-law"><div class="sum-law__top">' + status + '</div>' + inner + '</div>';
    }

    var byArea = areas.map(function (a) {
      var list = items.filter(function (x) { return x.area === a; })
        .sort(function (p, q) { return parseInt(p.year || 0, 10) - parseInt(q.year || 0, 10); });
      return '<section class="cat-group"><h2 class="about-h2">' + esc(a) + ' <span class="sub">' + list.length + '</span></h2>' +
        '<div class="sum-grid">' + list.map(card).join('') + '</div></section>';
    }).join('');

    panel.innerHTML =
      '<p class="doc-sub" style="margin-bottom:12px">' + full + ' قانوناً بنصه الكامل، و' + pending + ' قيد الإضافة.</p>' +
      '<div class="notice" style="margin-bottom:14px"><div>' + esc(data.note || '') + '</div></div>' +
      '<div class="sum-tools"><input id="cat-q" type="search" placeholder="ابحث باسم القانون أو رقمه أو سنته…" aria-label="ابحث في السجل"></div>' +
      '<div id="cat-body">' + byArea + '</div>';

    var q = document.getElementById('cat-q');
    q.addEventListener('input', function () {
      var v = (q.value || '').trim();
      var shown = v ? items.filter(function (x) {
        return (x.name + ' ' + x.num + ' ' + x.year + ' ' + x.area).indexOf(v) !== -1;
      }) : items;
      document.getElementById('cat-body').innerHTML = shown.length
        ? '<div class="sum-grid">' + shown.map(card).join('') + '</div>'
        : '<p class="doc-sub">لا توجد نتائج مطابقة.</p>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
