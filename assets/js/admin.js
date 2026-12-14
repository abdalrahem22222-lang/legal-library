/* صفحة الإدارة — التحكم في الشاشة والتخزين على الجهاز */
(function () {
  'use strict';

  var CORE = window.ADMIN_CORE;
  var DATA = window.LAW_DATA || {};
  var STORE_KEY = 'lladmin.store.v1';
  var LOCK_KEY = 'lladmin.lock.v1';
  var PAGE = 60;

  var $ = function (id) { return document.getElementById(id); };
  var state = { lawId: null, key: null, isNew: false, filter: 'all', q: '', shown: PAGE, store: null };

  /* ---------- أدوات ---------- */
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function nowIso() { return new Date().toISOString(); }
  function stamp(iso) {
    var d = new Date(iso);
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    return ar(d.getFullYear()) + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }
  function status(msg) { $('admin-status').textContent = msg || ''; }

  /* ---------- تخزين ---------- */
  function emptyStore() { return { version: 1, edits: {}, added: {}, log: [] }; }
  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return emptyStore();
      var s = JSON.parse(raw);
      s.edits = s.edits || {}; s.added = s.added || {}; s.log = s.log || [];
      return s;
    } catch (e) { return emptyStore(); }
  }
  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state.store)); }
    catch (e) { status('المتصفح رفض يحفظ: المساحة اتملّت.'); }
  }
  function pushLog(lawId, key, field, st) {
    state.store.log.unshift({ at: nowIso(), law: lawId, key: String(key), field: field, status: st });
    if (state.store.log.length > 500) state.store.log.length = 500;
  }

  /* ---------- القفل ---------- */
  function simpleHash(s) {
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return 'h' + h.toString(16) + ':' + s.length;
  }
  function hashPass(pass) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      var data = new TextEncoder().encode('lladmin:' + pass);
      return window.crypto.subtle.digest('SHA-256', data).then(function (buf) {
        var b = new Uint8Array(buf), out = '';
        for (var i = 0; i < b.length; i++) out += ('0' + b[i].toString(16)).slice(-2);
        return 's256:' + out;
      }).catch(function () { return simpleHash(pass); });
    }
    return Promise.resolve(simpleHash(pass));
  }
  function getLock() { try { return JSON.parse(localStorage.getItem(LOCK_KEY) || 'null'); } catch (e) { return null; } }
  function setLock(v) { localStorage.setItem(LOCK_KEY, JSON.stringify(v)); }

  function showLock() {
    var lock = getLock();
    $('lock-screen').hidden = false;
    $('app').hidden = true;
    $('btn-lock').hidden = true;
    $('lock-hint').textContent = lock
      ? 'ادخل كلمة السر اللي اخترتها للصفحة دي.'
      : 'أول مرة: اختار كلمة سر للصفحة. بعد كده هتدخلها كل مرة تفتح الصفحة.';
    $('lock-pass2').hidden = !!lock;
    $('lock-pass2-label').hidden = !!lock;
    $('lock-submit').textContent = lock ? 'دخول' : 'حفظ كلمة السر والدخول';
    $('lock-error').textContent = '';
    $('lock-pass').value = ''; $('lock-pass2').value = '';
    $('lock-pass').focus();
  }

  function unlock() {
    $('lock-screen').hidden = true;
    $('app').hidden = false;
    $('btn-lock').hidden = false;
    state.store = loadStore();
    buildLawSelect();
    renderList();
    renderLog();
    renderExportSummary();
    status('منشور: ' + ar(countStore('published')) + ' · مسودة: ' + ar(countStore('draft')));
  }

  function countStore(which) {
    var n = 0;
    Object.keys(state.store.edits).forEach(function (l) {
      Object.keys(state.store.edits[l]).forEach(function (k) { if (state.store.edits[l][k].status === which) n++; });
    });
    Object.keys(state.store.added).forEach(function (l) {
      (state.store.added[l] || []).forEach(function (a) { if (a.status === which) n++; });
    });
    return n;
  }

  /* ---------- قائمة القوانين ---------- */
  function lawTitle(id) { return (DATA[id] && DATA[id].meta && DATA[id].meta.title) || id; }
  function lawIds() { return Object.keys(DATA).sort(function (a, b) { return lawTitle(a).localeCompare(lawTitle(b), 'ar'); }); }

  function buildLawSelect() {
    var sel = $('sel-law');
    sel.innerHTML = '';
    lawIds().forEach(function (id) {
      var o = el('option', null, lawTitle(id));
      o.value = id;
      sel.appendChild(o);
    });
    var saved = localStorage.getItem('lladmin.law');
    state.lawId = (saved && DATA[saved]) ? saved : lawIds()[0];
    sel.value = state.lawId;
    sel.onchange = function () {
      state.lawId = sel.value; state.key = null; state.isNew = false; state.shown = PAGE;
      localStorage.setItem('lladmin.law', state.lawId);
      $('editor').hidden = true;
      var ph2 = document.getElementById('placeholder');
      if (ph2) ph2.hidden = false;
      renderList();
    };
  }

  /* ---------- صفوف المادة ---------- */
  function rows(lawId) { return (DATA[lawId] && DATA[lawId].articles) || []; }
  function keyOf(row) { return CORE.articleKey(row); }
  function editOf(lawId, key) { return (state.store.edits[lawId] || {})[key]; }
  function addedOf(lawId) { return state.store.added[lawId] || []; }
  function findRow(lawId, key) {
    var r = rows(lawId).filter(function (x) { return keyOf(x) === key; })[0];
    if (r) return r;
    var a = addedOf(lawId).filter(function (x) { return (x.aid ? String(x.aid) : String(x.n)) === key; })[0];
    if (!a) return null;
    return [a.n, a.text || '', a.note || '', a.level || 'current', 1, a.aid || 0, 0, a.label || ''];
  }
  function summaryOf(lawId, key) {
    var e = editOf(lawId, key);
    if (e && typeof e.summary === 'string') return e.summary;
    var add = addedOf(lawId).filter(function (x) { return (x.aid ? String(x.aid) : String(x.n)) === key; })[0];
    if (add && typeof add.summary === 'string') return add.summary;
    var ex = (DATA[lawId] && DATA[lawId].explain) || {};
    return ex[key] || '';
  }
  function levelOf(lawId, key) {
    var e = editOf(lawId, key);
    if (e && e.level) return e.level;
    var r = findRow(lawId, key);
    return r ? CORE.levelOf(r) : 'current';
  }
  function isDraft(lawId, key) {
    var e = editOf(lawId, key);
    if (e && e.status === 'draft') return true;
    var add = addedOf(lawId).filter(function (x) { return (x.aid ? String(x.aid) : String(x.n)) === key; })[0];
    return !!(add && add.status === 'draft');
  }

  function visibleItems() {
    var lawId = state.lawId;
    var q = state.q.trim();
    var items = rows(lawId).map(function (r) { return { key: keyOf(r), row: r, added: false }; });
    addedOf(lawId).forEach(function (a) {
      var k = a.aid ? String(a.aid) : String(a.n);
      if (!items.some(function (i) { return i.key === k; })) items.push({ key: k, row: [a.n, a.text || '', a.note || '', a.level, 1, a.aid || 0, 0, ''], added: true });
    });
    items = items.filter(function (i) {
      var sum = summaryOf(lawId, i.key);
      if (state.filter === 'has' && !sum) return false;
      if (state.filter === 'none' && sum) return false;
      if (state.filter === 'draft' && !isDraft(lawId, i.key)) return false;
      if (state.filter === 'flagged' && CORE.isEligible(levelOf(lawId, i.key))) return false;
      if (q) {
        var hay = ar(i.row[0]) + ' ' + String(i.row[1] || '') + ' ' + sum;
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    return items;
  }

  function renderList() {
    var list = $('article-list');
    list.innerHTML = '';
    var items = visibleItems();
    var shown = items.slice(0, state.shown);
    shown.forEach(function (i) {
      var li = el('li');
      if (i.key === state.key && !state.isNew) li.className = 'is-active';
      var b = el('button');
      b.type = 'button';
      var num = el('span', 'num', 'م ' + ar(i.row[0]));
      var snip = el('span', 'snip', summaryOf(state.lawId, i.key) || 'من غير شرح');
      b.appendChild(num); b.appendChild(snip);
      if (isDraft(state.lawId, i.key)) b.appendChild(el('span', 'admin-badge admin-badge--draft', 'مسودة'));
      if (!CORE.isEligible(levelOf(state.lawId, i.key))) b.appendChild(el('span', 'admin-badge admin-badge--flagged', 'مراجعة'));
      b.onclick = function () { openArticle(i.key, false); };
      li.appendChild(b);
      list.appendChild(li);
    });
    $('btn-more').hidden = items.length <= state.shown;
    var withSum = items.filter(function (i) { return !!summaryOf(state.lawId, i.key); }).length;
    $('list-count').textContent = ar(shown.length) + ' من ' + ar(items.length) + ' مادة';
    $('law-counts').textContent = 'فيها شرح: ' + ar(withSum);
  }

  /* ---------- المحرر ---------- */
  function openArticle(key, isNew, opts) {
    opts = opts || {};
    state.key = key; state.isNew = !!isNew;
    var row = findRow(state.lawId, key);
    var e = editOf(state.lawId, key) || {};
    var add = addedOf(state.lawId).filter(function (x) { return (x.aid ? String(x.aid) : String(x.n)) === key; })[0] || {};

    $('editor').hidden = false;
    var ph = document.getElementById('placeholder');
    if (ph) ph.hidden = true;
    $('ed-newrow').hidden = !isNew;
    $('ed-title').textContent = isNew ? 'مادة جديدة' : ('المادة ' + ar(row ? row[0] : key));
    $('ed-num').value = isNew ? (row ? row[0] : '') : (row ? row[0] : '');
    $('ed-aid').value = (row && row[5] && String(row[5]) !== '0') ? row[5] : '';
    $('ed-text').value = typeof e.text === 'string' ? e.text : (row ? row[1] : (add.text || ''));
    $('ed-level').value = e.level || (row ? CORE.levelOf(row) : (add.level || 'current'));
    $('ed-note').value = typeof e.note === 'string' ? e.note : (row ? (row[2] || '') : (add.note || ''));
    $('ed-source').value = e.source || add.source || ((DATA[state.lawId].meta.primary && DATA[state.lawId].meta.primary.url) || '');
    $('ed-summary').value = summaryOf(state.lawId, key);
    $('ed-msg').textContent = '';

    var badge = $('ed-badge');
    badge.className = 'admin-badge';
    if (isDraft(state.lawId, key)) { badge.className = 'admin-badge admin-badge--draft'; badge.textContent = 'مسودة'; }
    else if (!CORE.isEligible(levelOf(state.lawId, key))) { badge.className = 'admin-badge admin-badge--flagged'; badge.textContent = 'محتاج مراجعة — مفيش شرح منشور'; }
    else if (summaryOf(state.lawId, key)) { badge.textContent = 'فيه شرح'; }
    else { badge.textContent = 'من غير شرح'; }

    validateNow();
    renderHistory();
    renderList();
    if (window.innerWidth <= 820 && !opts.silent) {
      try { $('editor').scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { $('editor').scrollIntoView(); }
    }
    if (window.innerWidth > 820) { try { $('ed-summary').focus({ preventScroll: true }); } catch (e) { $('ed-summary').focus(); } }
  }

  function validateNow() {
    var t = $('ed-summary').value;
    $('ed-len').textContent = ar(t.length);
    var res = CORE.validateSummary(t);
    var ul = $('ed-errors');
    ul.innerHTML = '';
    (t.trim() ? res.errors : []).forEach(function (m) { ul.appendChild(el('li', null, m)); });
    return res;
  }

  function collectEdit() {
    return {
      text: $('ed-text').value,
      summary: $('ed-summary').value,
      level: $('ed-level').value,
      note: $('ed-note').value,
      source: $('ed-source').value.trim()
    };
  }

  function saveEdit(statusWanted) {
    var key = state.key;
    if (!key) return;
    var draft = collectEdit();
    var check = CORE.canPublish(draft, { isNew: state.isNew });
    if (statusWanted === 'published' && !check.ok) {
      var ul = $('ed-errors');
      ul.innerHTML = '';
      check.reasons.forEach(function (m) { ul.appendChild(el('li', null, m)); });
      $('ed-msg').textContent = 'اتحفظت كمسودة. النشر موقوف لحد ما الشروط تتوفر.';
      statusWanted = 'draft';
    }

    if (state.isNew) {
      var n = parseInt($('ed-num').value, 10);
      var aid = $('ed-aid').value.trim();
      if (!n || n < 1) { $('ed-msg').textContent = 'اكتب رقم مادة صحيح.'; return; }
      state.store.added[state.lawId] = state.store.added[state.lawId] || [];
      var existing = state.store.added[state.lawId].filter(function (x) { return (x.aid ? String(x.aid) : String(x.n)) === key; })[0];
      var rec = { n: n, aid: aid || 0, text: draft.text, summary: draft.summary, level: draft.level, note: draft.note, source: draft.source, status: statusWanted, at: nowIso() };
      if (existing) Object.assign(existing, rec);
      else state.store.added[state.lawId].push(rec);
      pushLog(state.lawId, key, 'مادة جديدة', statusWanted);
    } else {
      state.store.edits[state.lawId] = state.store.edits[state.lawId] || {};
      state.store.edits[state.lawId][key] = {
        text: draft.text, summary: draft.summary, level: draft.level, note: draft.note, source: draft.source,
        status: statusWanted, at: nowIso()
      };
      pushLog(state.lawId, key, 'نص/شرح', statusWanted);
    }
    saveStore();
    $('ed-msg').textContent = statusWanted === 'published' ? 'اتنشرت. باقي تصدير الحزمة.' : 'اتحفظت كمسودة.';
    var badge = $('ed-badge');
    badge.className = 'admin-badge' + (statusWanted === 'draft' ? ' admin-badge--draft' : '');
    badge.textContent = statusWanted === 'draft' ? 'مسودة' : 'فيه شرح';
    renderList(); renderLog(); renderExportSummary(); renderHistory();
    status('اتحفظ في ' + stamp(nowIso()));
  }


  /* ملف النشر: نفس شكل assets/js/edits.js اللي الموقع بيقراه */
  function buildEditsFile(bundle) {
    var payload = { version: 1, generated_at: nowIso(), laws: bundle.laws };
    var applier = [
      '(function () {',
      '  var E = window.LAW_EDITS, D = window.LAW_DATA;',
      '  if (!E || !E.laws || !D) return;',
      '  Object.keys(E.laws).forEach(function (id) {',
      '    var law = D[id]; if (!law) return;',
      '    var patch = E.laws[id] || {};',
      '    var byKey = {};',
      "    (law.articles || []).forEach(function (row) { byKey[(row[5] && String(row[5]) !== '0') ? String(row[5]) : String(row[0])] = row; });",
      '    Object.keys(patch.articles || {}).forEach(function (k) {',
      '      var row = byKey[k]; if (!row) return;',
      '      var p = patch.articles[k];',
      "      if (typeof p.text === 'string') row[1] = p.text;",
      "      if (typeof p.level === 'string') row[3] = p.level;",
      "      if (typeof p.note === 'string') row[2] = p.note;",
      '    });',
      '    (patch.added || []).forEach(function (a) {',
      '      if (!a || a.n == null) return;',
      "      law.articles.push([a.n, a.text || '', a.note || '', a.level || 'current', 1, a.aid || 0, 0, a.label || '']);",
      '    });',
      '    law.articles.sort(function (a, b) { return a[0] - b[0]; });',
      '    law.explain = law.explain || {};',
      '    Object.keys(patch.summaries || {}).forEach(function (k) { law.explain[k] = patch.summaries[k]; });',
      '    law.flags = law.flags || {};',
      '    Object.keys(patch.flags || {}).forEach(function (k) { law.flags[k] = patch.flags[k]; });',
      '  });',
      '})();',
      ''
    ].join('\n');
    return '/* ملف التعديلات — بيتحط في assets/js/edits.js */\n' +
      'window.LAW_EDITS = ' + JSON.stringify(payload) + ';\n' + applier;
  }

  function renderHistory() {
    var ul = $('ed-history-list');
    ul.innerHTML = '';
    var key = state.key;
    var items = state.store.log.filter(function (l) { return l.law === state.lawId && l.key === String(key); }).slice(0, 20);
    if (!items.length) { ul.appendChild(el('li', null, 'مفيش تعديلات على المادة دي من الصفحة.')); return; }
    items.forEach(function (l) {
      ul.appendChild(el('li', null, stamp(l.at) + ' — ' + l.field + ' — ' + (l.status === 'published' ? 'نشر' : 'مسودة')));
    });
  }

  function renderLog() {
    var tb = $('log-body');
    tb.innerHTML = '';
    state.store.log.slice(0, 200).forEach(function (l) {
      var tr = el('tr');
      tr.appendChild(el('td', null, stamp(l.at)));
      tr.appendChild(el('td', null, lawTitle(l.law)));
      tr.appendChild(el('td', null, ar(l.key)));
      tr.appendChild(el('td', null, l.field));
      tr.appendChild(el('td', null, l.status === 'published' ? 'نشر' : 'مسودة'));
      tb.appendChild(tr);
    });
    if (!state.store.log.length) {
      var tr = el('tr'); var td = el('td', null, 'مفيش تعديلات لسه.'); td.colSpan = 5; tr.appendChild(td); tb.appendChild(tr);
    }
  }

  function renderExportSummary() {
    var built = CORE.bundleFromStore(state.store, DATA);
    var laws = Object.keys(built.bundle.laws).length;
    $('export-summary').textContent =
      'منشور وجاهز للتصدير: ' + ar(countStore('published')) + ' تعديل في ' + ar(laws) + ' قانون. ' +
      'مسودات مش هتتصدّر: ' + ar(built.skippedDrafts) + '.';
  }

  /* ---------- الأحداث ---------- */
  $('lock-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var pass = $('lock-pass').value;
    var pass2 = $('lock-pass2').value;
    var lock = getLock();
    if (!pass || pass.length < 6) { $('lock-error').textContent = 'كلمة السر ٦ حروف على الأقل.'; return; }
    if (!lock) {
      if (pass !== pass2) { $('lock-error').textContent = 'التأكيد مش مطابق.'; return; }
      hashPass(pass).then(function (h) {
        setLock({ h: h, at: nowIso() });
        unlock();
      });
      return;
    }
    hashPass(pass).then(function (h) {
      if (h !== lock.h) { $('lock-error').textContent = 'كلمة السر غلط.'; return; }
      unlock();
    });
  });

  $('btn-reset-lock').addEventListener('click', function () {
    if (!confirm('هيتشال القفل من الجهاز ده. التعديلات مش هتتمسح. تكمل؟')) return;
    localStorage.removeItem(LOCK_KEY);
    showLock();
  });

  $('btn-lock').addEventListener('click', function () {
    $('app').hidden = true; $('editor').hidden = true;
    showLock();
  });

  $('q').addEventListener('input', function () { state.q = this.value; state.shown = PAGE; renderList(); });
  $('sel-filter').addEventListener('change', function () { state.filter = this.value; state.shown = PAGE; renderList(); });
  $('btn-more').addEventListener('click', function () { state.shown += PAGE; renderList(); });

  $('btn-new').addEventListener('click', function () {
    state.key = 'new-' + Date.now();
    openArticle(state.key, true);
    try { $('ed-num').focus({ preventScroll: true }); } catch (e) { $('ed-num').focus(); }
  });

  $('ed-summary').addEventListener('input', function () { validateNow(); $('ed-len').textContent = ar(this.value.length); });

  $('btn-publish').addEventListener('click', function () { saveEdit('published'); });
  $('btn-draft').addEventListener('click', function () { saveEdit('draft'); });

  $('btn-revert').addEventListener('click', function () {
    if (!state.key || state.isNew) return;
    if (!confirm('هيرجع للنص والشرح الأصلي في الموقع، وهيتشال تعديلك من الجهاز. تكمل؟')) return;
    if (state.store.edits[state.lawId]) delete state.store.edits[state.lawId][state.key];
    saveStore(); pushLog(state.lawId, state.key, 'رجوع للأصل', 'draft'); saveStore();
    openArticle(state.key, false); renderLog(); renderExportSummary();
  });

  $('btn-export-web').addEventListener('click', function () {
    var built = CORE.bundleFromStore(state.store, DATA);
    download('edits.js', buildEditsFile(built.bundle), 'text/javascript;charset=utf-8');
    status('اتنزّل ملف النشر (' + ar(countStore('published')) + ' تعديل). ارفعه في assets/js/.');
  });

  $('btn-export').addEventListener('click', function () {
    var built = CORE.bundleFromStore(state.store, DATA);
    var payload = { version: 1, generated_at: nowIso(), laws: built.bundle.laws };
    download('edits.json', JSON.stringify(payload, null, 1));
    status('اتنزّلت حزمة التعديلات (' + ar(countStore('published')) + ' تعديل).');
  });

  $('btn-export-log').addEventListener('click', function () {
    download('edits-log.json', JSON.stringify({ generated_at: nowIso(), log: state.store.log }, null, 1));
    status('اتنزّل سجل التعديلات.');
  });

  $('btn-export-backup').addEventListener('click', function () {
    download('admin-backup.json', JSON.stringify(state.store, null, 1));
    status('اتنزّلت نسخة احتياطية كاملة.');
  });

  /* ---------- بداية ---------- */
  if (!Object.keys(DATA).length) {
    document.getElementById('lock-screen').hidden = true;
    document.getElementById('app').hidden = false;
    document.getElementById('app').innerHTML = '<div class="admin-card"><h2>البيانات مش محمّلة</h2><p class="admin-muted">الصفحة دي بتقرا بيانات المكتبة من ملف الموقع. افتحها من جوه مجلد الموقع نفسه.</p></div>';
    return;
  }
  showLock();
})();
