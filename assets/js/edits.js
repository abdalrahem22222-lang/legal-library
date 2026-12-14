/* ملف مولّد آليًا من content/edits.json — التعديل من صفحة الإدارة */
window.LAW_EDITS = {"version":1,"generated_at":"١٢ ديسمبر ٢٠٢٦","laws":{}};
(function () {
  var E = window.LAW_EDITS, D = window.LAW_DATA;
  if (!E || !E.laws || !D) return;
  Object.keys(E.laws).forEach(function (id) {
    var law = D[id]; if (!law) return;
    var patch = E.laws[id] || {};
    var byKey = {};
    (law.articles || []).forEach(function (row) { byKey[(row[5] && String(row[5]) !== '0') ? String(row[5]) : String(row[0])] = row; });
    Object.keys(patch.articles || {}).forEach(function (k) {
      var row = byKey[k]; if (!row) return;
      var p = patch.articles[k];
      if (typeof p.text === 'string') row[1] = p.text;
      if (typeof p.level === 'string') row[3] = p.level;
      if (typeof p.note === 'string') row[2] = p.note;
    });
    (patch.added || []).forEach(function (a) {
      if (!a || a.n == null) return;
      law.articles.push([a.n, a.text || '', a.note || '', a.level || 'current', 1, a.aid || 0, 0, a.label || '']);
    });
    law.articles.sort(function (a, b) { return a[0] - b[0]; });
    law.explain = law.explain || {};
    Object.keys(patch.summaries || {}).forEach(function (k) { law.explain[k] = patch.summaries[k]; });
    law.flags = law.flags || {};
    Object.keys(patch.flags || {}).forEach(function (k) { law.flags[k] = patch.flags[k]; });
  });
})();
