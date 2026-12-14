/* منطق صفحة الإدارة اللي مش متوقف على الشكل: التحقق من الشرح وتطبيق التعديلات.
   بيشتغل في المتصفح (window.ADMIN_CORE) وفي نود للتجربة (module.exports). */
(function (root) {
  'use strict';

  var FORBIDDEN = ['بصفتي', 'كمساعد', 'ذكاء اصطناعي', 'نموذج لغوي', 'المساعد الذكي'];
  var AR_DIGITS = /[٠-٩۰-۹]/;

  function latinCount(s) { return (String(s).match(/[A-Za-z]/g) || []).length; }

  /* التحقق من الشرح بنفس قواعد check_worker.py */
  function validateSummary(text) {
    var errors = [];
    var t = String(text == null ? '' : text);
    if (!t.trim()) { errors.push('الشرح فاضي.'); return { ok: false, errors: errors }; }
    if (t !== t.trim()) errors.push('في مسافات زيادة في أول الشرح أو آخره.');
    if (t.length < 40) errors.push('الشرح قصير: لازم ٤٠ حرف على الأقل (الحالي ' + t.length + ').');
    if (t.length > 800) errors.push('الشرح طويل: أقصى حاجة ٨٠٠ حرف (الحالي ' + t.length + ').');
    if (/[\r\n]/.test(t)) errors.push('الشرح لازم يكون فقرة واحدة من غير سطر جديد.');
    if (latinCount(t)) errors.push('في حروف لاتينية جوه الشرح: ' + latinCount(t) + '.');
    if (!/[.।]$/.test(t.trim())) errors.push('الشرح لازم ينتهي بنقطة.');
    FORBIDDEN.forEach(function (w) { if (t.indexOf(w) >= 0) errors.push('في عبارة ممنوعة: ' + w + '.'); });
    return { ok: errors.length === 0, errors: errors };
  }

  /* مفتاح المادة في ملف الشرح: الـaid لو موجود، وإلا الرقم */
  function articleKey(row) {
    if (!row) return '';
    var aid = row[5];
    if (aid && String(aid) !== '0') return String(aid);
    return String(row[0]);
  }

  function levelOf(row) { return String(row[3] || 'current'); }
  function isEligible(level) { return level === 'both' || level === 'current'; }

  /* هل التعديل جاهز للنشر؟
     الشرط: شرح سليم + مستوى تحقق معتمد + مصدر.
     المصدر موجود أصلاً في بيانات القانون، فبنطلبه بس للمواد الجديدة. */
  function canPublish(edit, ctx) {
    var reasons = [];
    var v = validateSummary(edit.summary);
    if (!v.ok) reasons = reasons.concat(v.errors);
    if (!isEligible(edit.level)) reasons.push('مستوى التحقق «' + edit.level + '» معناه إن النص محتاج مراجعة، فالمادة تفضل مسودة.');
    if (ctx && ctx.isNew && !String(edit.source || '').trim()) reasons.push('المادة الجديدة لازم يكون معاها رابط مصدر.');
    if (ctx && ctx.isNew && !String(edit.text || '').trim()) reasons.push('المادة الجديدة لازم يكون معاها نص.');
    return { ok: reasons.length === 0, reasons: reasons };
  }

  /* تطبيق حزمة التعديلات على بيانات الموقع.
     bundle: { laws: { <lawId>: { articles: {key: {text,level,note}}, added: [...], summaries: {key: s}, flags: {key: f} } } } */
  function applyBundle(lawData, bundle) {
    var report = { lawsTouched: 0, rowsChanged: 0, rowsAdded: 0, summaries: 0, flags: 0, missing: [] };
    if (!bundle || !bundle.laws) return report;
    Object.keys(bundle.laws).forEach(function (lawId) {
      var law = lawData[lawId];
      if (!law) { report.missing.push(lawId); return; }
      var patch = bundle.laws[lawId];
      var byKey = {};
      (law.articles || []).forEach(function (row) { byKey[articleKey(row)] = row; });
      Object.keys(patch.articles || {}).forEach(function (key) {
        var row = byKey[key];
        if (!row) { report.missing.push(lawId + '/' + key); return; }
        var p = patch.articles[key];
        if (typeof p.text === 'string') row[1] = p.text;
        if (typeof p.level === 'string') row[3] = p.level;
        if (typeof p.note === 'string') row[2] = p.note;
        report.rowsChanged++;
      });
      (patch.added || []).forEach(function (add) {
        var row = [add.n, add.text || '', add.note || '', add.level || 'current', 1, add.aid || 0, 0, add.label || ''];
        law.articles.push(row);
        byKey[articleKey(row)] = row;
        report.rowsAdded++;
      });
      Object.keys(patch.summaries || {}).forEach(function (key) {
        law.explain = law.explain || {};
        law.explain[key] = patch.summaries[key];
        report.summaries++;
      });
      Object.keys(patch.flags || {}).forEach(function (key) {
        law.flags = law.flags || {};
        law.flags[key] = patch.flags[key];
        report.flags++;
      });
      report.lawsTouched++;
    });
    return report;
  }

  /* حزمة التعديلات من مسودات المتصفح — بتنشر المنشور بس */
  function bundleFromStore(store, lawData) {
    var bundle = { version: 1, laws: {} };
    var skippedDrafts = 0;
    Object.keys((store && store.edits) || {}).forEach(function (lawId) {
      var law = lawData[lawId];
      if (!law) return;
      var rows = {};
      Object.keys(store.edits[lawId]).forEach(function (key) {
        var e = store.edits[lawId][key];
        if (e.status !== 'published') { skippedDrafts++; return; }
        var row = null;
        (law.articles || []).forEach(function (r) { if (articleKey(r) === key) row = r; });
        if (!row) return;
        var entry = {};
        if (typeof e.text === 'string' && e.text !== row[1]) entry.text = e.text;
        if (typeof e.level === 'string' && e.level !== row[3]) entry.level = e.level;
        if (typeof e.note === 'string' && e.note !== row[2]) entry.note = e.note;
        if (Object.keys(entry).length) { bundle.laws[lawId] = bundle.laws[lawId] || {}; bundle.laws[lawId].articles = bundle.laws[lawId].articles || {}; bundle.laws[lawId].articles[key] = entry; }
        if (e.summary && e.summary !== ((law.explain || {})[key] || '')) {
          bundle.laws[lawId] = bundle.laws[lawId] || {};
          bundle.laws[lawId].summaries = bundle.laws[lawId].summaries || {};
          bundle.laws[lawId].summaries[key] = e.summary;
        }
      });
    });
    Object.keys((store && store.added) || {}).forEach(function (lawId) {
      if (!lawData[lawId]) return;
      (store.added[lawId] || []).forEach(function (a) {
        if (a.status !== 'published') { skippedDrafts++; return; }
        bundle.laws[lawId] = bundle.laws[lawId] || {};
        bundle.laws[lawId].added = bundle.laws[lawId].added || [];
        bundle.laws[lawId].added.push({ n: a.n, text: a.text, note: a.note || '', level: a.level, aid: a.aid || 0, label: a.label || '', source: a.source || '' });
        if (a.summary) {
          bundle.laws[lawId].summaries = bundle.laws[lawId].summaries || {};
          bundle.laws[lawId].summaries[a.aid ? String(a.aid) : String(a.n)] = a.summary;
        }
      });
    });
    return { bundle: bundle, skippedDrafts: skippedDrafts };
  }

  var api = {
    validateSummary: validateSummary,
    canPublish: canPublish,
    articleKey: articleKey,
    levelOf: levelOf,
    isEligible: isEligible,
    applyBundle: applyBundle,
    bundleFromStore: bundleFromStore,
    latinCount: latinCount,
    FORBIDDEN: FORBIDDEN,
    AR_DIGITS: AR_DIGITS
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ADMIN_CORE = api;
})(typeof window !== 'undefined' ? window : this);
