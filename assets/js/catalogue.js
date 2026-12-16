/* سجل القوانين المصرية — يُبنى من content/catalogue.json عند البناء */
(function () {
  'use strict';
  function ar(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function statusChip(s) {
    if (!s) return '';
    if (s === 'ساري') return '<span class="chip chip--ok">ساري</span>';
    if (s === 'ملغى') return '<span class="chip chip--repealed">ملغى</span>';
    if (s === 'مستبدل') return '<span class="chip chip--repealed">مستبدل</span>';
    if (s.indexOf('صادر') === 0) return '<span class="chip chip--gold">' + esc(s) + '</span>';
    return '<span class="chip chip--ghost">' + esc(s) + '</span>';
  }
  function card(x) {
    var holds = x.holds
      ? '<span class="chip chip--ok">النص كامل في المكتبة</span>'
      : '<span class="chip chip--ghost">النص قيد الإضافة</span>';
    var meta = [];
    if (x.num) meta.push('رقم ' + x.num);
    if (x.year) meta.push('سنة ' + x.year);
    if (x.area) meta.push(x.area);
    var notes = '';
    if (x.replacing) notes += '<p class="cat-note">' + esc(x.replacing) + '</p>';
    if (x.notes) notes += '<p class="cat-note">' + esc(x.notes) + '</p>';
    var src = (x.source && x.source.url)
      ? '<a class="cat-src" href="' + esc(x.source.url) + '" target="_blank" rel="noopener">المصدر' + (x.source.kind ? ' · ' + esc(x.source.kind) : '') + '</a>'
      : '';
    var inner = '<h3>' + esc(x.name) + '</h3>' +
      '<p class="cat-meta">' + esc(meta.join(' · ')) + '</p>' +
      '<div class="cat-chips">' + statusChip(x.status) + holds + '</div>' +
      notes + src;
    if (x.holds && x.id) return '<a class="sum-law cat-law" href="document.html?id=' + encodeURIComponent(x.id) + '">' + inner + '</a>';
    return '<div class="sum-law cat-law">' + inner + '</div>';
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
    var held = items.filter(function (x) { return x.holds; }).length;

    var areas = [];
    items.forEach(function (x) { if (areas.indexOf(x.area) < 0) areas.push(x.area); });
    areas.sort(function (a, b) {
      return items.filter(function (x) { return x.area === b; }).length - items.filter(function (x) { return x.area === a; }).length;
    });

    var byArea = areas.map(function (a) {
      var list = items.filter(function (x) { return x.area === a; })
        .sort(function (p, q) {
          var py = parseInt(String(p.year).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10) || 0;
          var qy = parseInt(String(q.year).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10) || 0;
          return py - qy;
        });
      return '<section class="cat-group"><h2 class="about-h2">' + esc(a) + ' <span class="sub">' + ar(list.length) + '</span></h2>' +
        '<div class="sum-grid">' + list.map(card).join('') + '</div></section>';
    }).join('');

    panel.innerHTML =
      '<p class="doc-sub" style="margin-bottom:12px">' + ar(items.length) + ' تشريعاً في السجل، منها ' + ar(held) + ' تحتفظ المكتبة بنصها كاملاً.</p>' +
      '<div class="notice" style="margin-bottom:14px"><div>' + esc(data.note || '') + '</div></div>' +
      '<div class="sum-tools"><input id="cat-q" type="search" placeholder="ابحث باسم القانون أو رقمه أو سنته…" aria-label="ابحث في السجل"></div>' +
      '<div id="cat-body">' + byArea + '</div>';

    var q = document.getElementById('cat-q');
    q.addEventListener('input', function () {
      var v = (q.value || '').trim();
      var shown = v ? items.filter(function (x) {
        return (x.name + ' ' + x.num + ' ' + x.year + ' ' + x.area + ' ' + x.status + ' ' + (x.cite || '')).indexOf(v) !== -1;
      }) : items;
      document.getElementById('cat-body').innerHTML = shown.length
        ? '<div class="sum-grid">' + shown.map(card).join('') + '</div>'
        : '<p class="doc-sub">لا توجد نتائج مطابقة.</p>';
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
