/* الصكوك الدولية والقانون الدولي الخاص — يُبنى من content/international.json */
function aidOf(law, n) {
    var m = (window.AIDS || {})[law];
    return (m && m[String(n)]) || ('a' + n);
  }
(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function statusChip(s) {
    if (!s) return '';
    if (s.indexOf('طرف') === 0) return '<span class="chip chip--ok">' + esc(s) + '</span>';
    if (s.indexOf('ليست طرف') >= 0 || s.indexOf('لم تصادق') >= 0) return '<span class="chip chip--gold">' + esc(s) + '</span>';
    return '<span class="chip chip--ghost">' + esc(s) + '</span>';
  }
  function boot() {
    var d = window.INTL;
    var box = document.getElementById('intl-instruments');
    var rules = document.getElementById('intl-rules');
    if (!d || !box) return;

    box.innerHTML = '<h2 class="about-h2">صكوك دولية وحالة مصر</h2>' +
      '<p class="doc-sub" style="margin-bottom:12px">' + d.instruments.length + ' صكًا. توضح البطاقات إجراء مصر، وتاريخ الإيداع وتاريخ سريان الصك عليها، من سجل الوديع حين تتوفر هذه البيانات. آخر مراجعة: ' + esc(d.verified_on) + '.</p>' +
      '<div class="sum-grid">' + d.instruments.map(function (x) {
        return '<div class="sum-law">' +
          '<div class="sum-law__top">' + statusChip(x.egypt_status) +
            (x.egypt_action ? '<span class="chip chip--gold">' + esc(x.egypt_action) + '</span>' : '') +
            '<span class="chip chip--ghost">' + esc(x.kind) + '</span></div>' +
          '<h3>' + esc(x.name) + '</h3>' +
          '<p class="cat-meta">' + esc(x.adopted) + '</p>' +
          '<p>' + esc(x.what) + '</p>' +
          (x.egypt_action && x.egypt_deposit_date && x.egypt_effective_date ?
            (x.egypt_signature_date ? '<p class="cat-note"><b>تاريخ التوقيع:</b> ' + esc(x.egypt_signature_date) + '</p>' : '') +
            '<p class="cat-note"><b>تاريخ الإيداع لدى الوديع:</b> ' + esc(x.egypt_deposit_date) + '</p>' +
            '<p class="cat-note"><b>تاريخ سريان الصك على مصر:</b> ' + esc(x.egypt_effective_date) + '</p>' +
            (x.egypt_note ? '<p class="cat-note">' + esc(x.egypt_note) + '</p>' : '') +
            (x.egypt_statements || []).map(function (s) {
              return '<p class="cat-note"><b>' + esc(s.type) + (s.date ? ' — ' + esc(s.date) : '') + (s.articles ? '، ' + esc(s.articles) : '') + ':</b> ' + esc(s.details) + '</p>';
            }).join('') : '<p class="cat-note"><b>عند مصر:</b> ' + esc(x.egypt_date) + '</p>') +
          (x.source && x.source.url ? '<a class="cat-src" href="' + esc(x.source.url) + '" target="_blank" rel="noopener">' + esc(x.source.label) + '</a>' : '') +
        '</div>';
      }).join('') + '</div>';

    if (rules) {
      rules.innerHTML = '<h2 class="about-h2">قواعد القانون الدولي الخاص داخل التشريع المصري</h2>' +
        '<p class="doc-sub" style="margin-bottom:12px">هذه ليست صكوكًا دولية، بل نصوص مصرية تحكم علاقة القضاء المصري بالقوانين والأحكام الأجنبية.</p>' +
        '<div class="sum-grid">' + d.egyptian_rules.map(function (r) {
          var links = '';
          if (r.holds && r.law_id) {
            links = '<a class="xref" href="document.html?id=' + encodeURIComponent(r.law_id) + '#' + aidOf(r.law_id, r.from) + '">المواد ' + r.from + ' وما بعدها في ' + esc(r.law_title) + ' ←</a>';
            if (r.extra && r.extra.length) {
              links += r.extra.map(function (n) {
                return ' <a class="xref" href="document.html?id=' + encodeURIComponent(r.law_id) + '#' + aidOf(r.law_id, n) + '">المادة ' + n + ' ←</a>';
              }).join('');
            }
          } else if (r.source && r.source.url) {
            links = '<a class="cat-src" href="' + esc(r.source.url) + '" target="_blank" rel="noopener">' + esc(r.source.label) + '</a>';
          }
          return '<div class="sum-law">' +
            '<div class="sum-law__top">' + (r.holds ? '<span class="chip chip--ok">النص في المكتبة</span>' : '<span class="chip chip--ghost">النص غير موجود بعد</span>') + '</div>' +
            '<h3>' + esc(r.name) + '</h3>' +
            '<p class="cat-meta">' + esc(r.law_title) + '</p>' +
            '<p>' + esc(r.what) + '</p>' + links +
          '</div>';
        }).join('') + '</div>';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
