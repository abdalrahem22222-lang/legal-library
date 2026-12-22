/* موسوعة المبادئ — عرض وتصفية لمجموعة المبادئ المحفوظة في content/principles.json */
(function () {
  'use strict';
  var P = window.PRINCIPLES;
  var list = document.getElementById('pr-list');
  if (!P || !list) return;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }


  /* الأعداد المذكورة في النص من البيانات نفسها */
  (function () {
    var E2 = P.entries || [];
    var withRefs = E2.filter(function (e) { return (e.article_refs || []).length; }).length;
    Array.prototype.forEach.call(document.querySelectorAll('[data-pr="total"]'), function (el) { el.textContent = ar(E2.length); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-pr="withrefs"]'), function (el) { el.textContent = ar(withRefs); });
  })();
  var state = { court: '', topic: '', q: '', shown: 40 };
  var E = P.entries || [];

  function filtered() {
    var q = state.q.trim();
    return E.filter(function (e) {
      if (state.court && e.court_code !== state.court) return false;
      if (state.topic && e.topic !== state.topic) return false;
      if (q) {
        var hay = [e.principle_text, e.case_citation_ar, e.published_subject, e.topic, e.chamber_or_circuit].join(' ');
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function card(e) {
    var refs = (e.article_refs || []).map(function (r) { return esc(typeof r === 'string' ? r : JSON.stringify(r)); }).join('، ');
    return '<article class="pr-card">' +
      '<div class="pr-top">' +
        '<span class="chip chip--ok">' + esc(e.court) + '</span>' +
        (e.court_code === 'constitutional' ? '<span class="chip chip--ghost" title="مبدأ منقول من ناشر واحد، لم يُقابل بمصدر ثانٍ مستقل">مصدر واحد</span>' : '') +
        '<span class="chip chip--ghost">' + esc(e.topic) + '</span>' +
        '<span class="chip">' + esc(e.published_subject) + '</span>' +
      '</div>' +
      '<h3 class="pr-cite">' + esc(e.case_type) + ' رقم ' + ar(e.case_number) + ' لسنة ' + ar(e.judicial_year) +
        ' ق — جلسة ' + esc(ar(e.session_date_as_printed || e.session_date)) + '</h3>' +
      (e.chamber_or_circuit ? '<p class="pr-meta">' + esc(e.chamber_or_circuit) + (e.presiding_judge ? ' — رئيس الدائرة: ' + esc(e.presiding_judge) : '') + '</p>' : '') +
      '<p class="pr-text">' + esc(e.principle_text) + '</p>' +
      (refs ? '<p class="pr-refs">المواد المذكورة في المبدأ: ' + refs + '</p>' : '') +
      '<p class="pr-src"><a href="' + esc(e.source_url) + '" target="_blank" rel="noopener">موضع قراءة النص ←</a>' +
        (e.topic_index_url ? ' · <a href="' + esc(e.topic_index_url) + '" target="_blank" rel="noopener">فهرس الموضوع</a>' : '') + '</p>' +
    '</article>';
  }

  function render() {
    var rows = filtered();
    var shown = rows.slice(0, state.shown);
    list.innerHTML = shown.length ? shown.map(card).join('') :
      '<p class="doc-sub">لا مبدأ يطابق هذا الاختيار.</p>';
    var count = document.getElementById('pr-count');
    if (count) count.textContent = ar(rows.length) + ' مبدأ' + (rows.length > shown.length ? ' — يُعرض ' + ar(shown.length) : '');
    var more = document.getElementById('pr-more');
    if (more) more.hidden = rows.length <= shown.length;
  }

  document.getElementById('pr-courts').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-court]');
    if (!b) return;
    state.court = b.getAttribute('data-court');
    state.shown = 40;
    [].slice.call(this.querySelectorAll('[data-court]')).forEach(function (x) { x.classList.toggle('is-on', x === b); });
    render();
  });
  document.getElementById('pr-topics').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-topic]');
    if (!b) return;
    state.topic = b.getAttribute('data-topic');
    state.shown = 40;
    [].slice.call(this.querySelectorAll('[data-topic]')).forEach(function (x) { x.classList.toggle('is-on', x === b); });
    render();
  });
  var q = document.getElementById('pr-q');
  if (q) q.addEventListener('input', function () { state.q = q.value; state.shown = 40; render(); });
  var more = document.getElementById('pr-more');
  if (more) more.addEventListener('click', function () { state.shown += 40; render(); });

  render();
})();
