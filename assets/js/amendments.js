(function () {
  'use strict';
  var D = window.AMENDMENTS;
  var root = document.getElementById('amd-root');
  if (!D || !root) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[Number(d)]; });
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
    if (!m) return esc(iso);
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return ar(Number(m[3])) + ' ' + months[Number(m[2]) - 1] + ' ' + ar(m[1]);
  }
  function articleHref(r) {
    return 'document.html?id=' + encodeURIComponent(r.law) + '#' + encodeURIComponent(r.aid || ('a' + r.n));
  }

  var out = [];
  var statsEl = document.getElementById('amd-stats');
  if (statsEl) {
    statsEl.innerHTML = '<p style="margin:0 0 6px"><b>الأرقام من البيانات نفسها:</b></p>' +
      '<p style="margin:0 0 4px">' + ar(D.stats.records) + ' مادة مربوطة بتعديل · ' + ar(D.stats.pairsFull || 0) + ' مادة فيها النص القديم كامل · ' + ar(D.stats.pairsPhrase || 0) + ' مادة فيها العبارة القديمة بنصها · ' +
      ar(D.stats.lawsWithRecords) + ' قانون من ' + ar(D.stats.laws) + ' فيه مواد مربوطة · ' + ar(D.stats.articles) + ' مادة في المكتبة</p>' +
      '<p class="doc-sub" style="margin:0">يعني التغطية الحالية ' + ar(D.stats.records) + ' من ' + ar(D.stats.articles) + ' مادة. الباقي حواشيه مش كافية للربط بأمان.</p>';
  }

  // ---------- قبل/بعد ----------
  if (D.pairs.length) {
    out.push('<h2 class="doc-title" style="font-size:20px;margin:8px 0 10px">قبل وبعد</h2>');
    out.push('<p class="doc-sub">النص القديم والنص الجديد جنب بعض، وكل واحد بتاريخه ومصدره. السجلات نوعين: سجل فيه النص القديم كامل، وسجل فيه العبارة القديمة بنصها لما النص الكامل مش متوفر — وكل سجل بيقول نوعه صريح.</p>');
    D.pairs.forEach(function (p) {
      out.push('<div class="sum-law" style="margin-bottom:18px">');
      out.push('<p style="margin:0 0 6px"><b>' + esc(p.lawTitle) + ' — المادة ' + esc(p.n) + '</b></p>');
      if (p.effectFrom) out.push('<p style="margin:0 0 10px">سريان النص الجديد: <b>' + fmtDate(p.effectFrom) + '</b></p>');
      out.push('<div style="display:grid;gap:12px;grid-template-columns:1fr">');
      out.push('<div style="border:1px solid var(--line,#d8d8d8);border-radius:10px;padding:10px">' +
        '<p style="margin:0 0 6px"><b>' + esc(p.previousLabel) + '</b></p>' +
        '<p style="margin:0;white-space:pre-wrap;line-height:1.9">' + esc(p.previousText) + '</p>' +
        (p.previousNote ? '<p class="doc-sub" style="margin:8px 0 0">' + esc(p.previousNote) + '</p>' : '') + '</div>');
      out.push('<div style="border:1px solid var(--line,#d8d8d8);border-radius:10px;padding:10px">' +
        '<p style="margin:0 0 6px"><b>' + esc(p.currentLabel) + '</b></p>' +
        '<p style="margin:0;white-space:pre-wrap;line-height:1.9">' + esc(p.currentText) + '</p></div>');
      out.push('</div>');
      if (p.change) out.push('<p style="margin:10px 0 6px"><b>اللي اتغير:</b> ' + esc(p.change) + '</p>');
      if (p.basis) out.push('<p class="doc-sub" style="margin:0 0 6px">المسند: ' + esc(p.basis) + '</p>');
      if (p.sources && p.sources.length) {
        out.push('<p style="margin:0 0 6px"><b>المصادر:</b></p><ul style="margin:0 0 6px;padding-inline-start:18px">' +
          p.sources.map(function (s) { return '<li style="margin-bottom:4px"><a class="xref" href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.t) + '</a></li>'; }).join('') + '</ul>');
      }
      if (p.caveat) out.push('<p class="doc-sub" style="margin:0">تحفظ: ' + esc(p.caveat) + '</p>');
      out.push('<p style="margin:10px 0 0"><a class="xref" href="' + articleHref(p) + '">افتح المادة في نص القانون</a></p>');
      out.push('</div>');
    });
  }

  // ---------- جدول ربط المواد بتعديلاتها ----------
  out.push('<h2 class="doc-title" style="font-size:20px;margin:22px 0 10px">ربط المواد بتعديلاتها</h2>');
  out.push('<p class="doc-sub">كل صف معناه إن حاشية المصدر في نص القانون بتقول إن المادة دي مسّها تعديل بالقانون ده (أو بالدستور، لو ده اللي مكتوب). الرقم والتاريخ منقولين من الحاشية زي ما هي، من غير استنتاج.</p>');
  out.push('<div style="margin:0 0 12px"><input id="amd-q" type="search" placeholder="دوّر برقم المادة أو القانون" style="width:100%;padding:10px 12px;border:1px solid var(--line,#d8d8d8);border-radius:10px;font:inherit"></div>');
  out.push('<div id="amd-rows"></div>');
  root.innerHTML = out.join('');

  var rowsEl = document.getElementById('amd-rows');
  var q = document.getElementById('amd-q');

  function renderRows() {
    var term = (q.value || '').trim();
    var list = D.records.filter(function (r) {
      if (!term) return true;
      var hay = r.lawTitle + ' ' + r.laws + ' ' + r.n + ' ' + r.gazette;
      return hay.indexOf(term) !== -1;
    });
    if (!list.length) { rowsEl.innerHTML = '<p class="doc-sub">مفيش نتايج.</p>'; return; }
    var groups = {};
    list.forEach(function (r) { (groups[r.law] = groups[r.law] || []).push(r); });
    var html = '';
    Object.keys(groups).forEach(function (law) {
      html += '<div class="sum-law" style="margin-bottom:14px"><p style="margin:0 0 8px"><b>' + esc(groups[law][0].lawTitle) + '</b></p>';
      groups[law].forEach(function (r) {
        html += '<div style="border-top:1px solid var(--line,#eee);padding:8px 0">' +
          '<p style="margin:0 0 4px"><a class="xref" href="' + articleHref(r) + '">' + esc(r.label || ('المادة ' + r.n)) + '</a>' +
          (r.pair ? ' <span style="font-size:12px;background:#0d4a41;color:#fff;border-radius:6px;padding:1px 6px">النصين متوفرين</span>' : '') + '</p>' +
          '<p class="doc-sub" style="margin:0">التعديل: <b>' + esc(r.laws) + '</b>' +
          (r.gazette ? ' · الجريدة: العدد ' + esc(r.gazette) : '') +
          (r.date ? ' · ' + fmtDate(r.date) : '') +
          (r.effect ? ' · سريان من ' + fmtDate(r.effect) : '') + '</p>' +
          (r.note ? '<p class="doc-sub" style="margin:4px 0 0">' + esc(r.note) + '</p>' : '') +
          '</div>';
      });
      html += '</div>';
    });
    rowsEl.innerHTML = html;
  }
  q.addEventListener('input', renderRows);
  renderRows();
})();
