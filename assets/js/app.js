/* ============================================================
   المكتبة القانونية المصرية — منطق الواجهة (نموذج)
   لا يحتاج أي مكتبات خارجية ولا خطوة بناء.
   ============================================================ */
(function () {
  'use strict';

  var L = window.LIBRARY || { documents: [], categories: [] };
  if (window.PROC_EXTRA && window.PROC_EXTRA.length && L.procedures) {
    var _haveP = {}; L.procedures.forEach(function (p) { _haveP[p.id] = 1; });
    L.procedures = L.procedures.concat(window.PROC_EXTRA.filter(function (p) { return !_haveP[p.id]; }));
  }
  if (window.PROC_PAPERS_EXTRA && L.procPapers) {
    var _haveR = {}; L.procPapers.forEach(function (r) { if (r.proc) _haveR[r.proc] = 1; });
    L.procPapers = L.procPapers.concat(window.PROC_PAPERS_EXTRA.filter(function (r) { return !_haveR[r.proc]; }));
  }

  /* ---------------- Icons ---------------- */
  var ICONS = {
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5V5.5Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H19v3H6.5A2.5 2.5 0 0 1 4 20.5Z"/>',
    gavel: '<path d="m14 4 6 6"/><path d="m10 8 6 6"/><path d="m3 21 7-7"/><path d="M13.5 4.5 19.5 10.5"/><path d="m8.5 9.5 6 6"/>',
    stamp: '<path d="M5 21h14"/><path d="M6 17h12v-2a2 2 0 0 0-2-2h-1.5l.5-6a2.5 2.5 0 0 0-5 0l.5 6H8a2 2 0 0 0-2 2v2Z"/>',
    scale: '<path d="M12 3v18"/><path d="M7 21h10"/><path d="M5 7h14"/><path d="m5 7-3 7h6L5 7Z"/><path d="m19 7-3 7h6l-3-7Z"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    chevron: '<path d="m14 6-6 6 6 6"/>',
    list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    warn: '<path d="M12 9v4"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/>',
    link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
    print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/>',
    close: '<path d="m6 6 12 12"/><path d="m18 6-12 12"/>',
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z"/>',
    arrow: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    books: '<path d="M4 4h5v16H4z"/><path d="M9 4h5v16H9z"/><path d="m14.6 5 4.4-1.2 3 15.6-4.4 1.2z"/>',
    memo: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6"/><path d="M9 16h4"/>',
    users: '<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="8" r="3.4"/><path d="M20 20v-1.5a3.5 3.5 0 0 0-2.6-3.4"/><path d="M15.5 4.6a3.4 3.4 0 0 1 0 6.6"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.6"/><path d="M20 5v6h-6"/>',
    check: '<path d="m4 12.5 5 5L20 6.5"/>',
    download: '<path d="M12 4v10"/><path d="m8 11 4 4 4-4"/><path d="M4 19h16"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.5 3 14 0 18"/><path d="M12 3c-3 3.5-3 14 0 18"/>',
    calc: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8"/><path d="M8 11h.01"/><path d="M12 11h.01"/><path d="M16 11h.01"/><path d="M8 15h.01"/><path d="M12 15h.01"/><path d="M16 15v4"/><path d="M8 19h4"/>',
    doc: '<path d="M14 3v5h5"/><path d="M19 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h9l6 6v11a1 1 0 0 1-1 1Z"/>'
  };

  /* رابط المادة من معرّفها الفعلي (aid) لا من رقمها */
  function aidOf(docId, n) {
    var A = (window.AIDS || {})[docId];
    if (A && A[String(n)]) return A[String(n)];
    var L = (window.LAW_DATA || {})[docId];
    if (!L) return null;
    var i;
    if (L.articles) for (i = 0; i < L.articles.length; i++) if (String(L.articles[i][0]) === String(n)) return L.articles[i][5];
    if (L.repealedArticles) for (i = 0; i < L.repealedArticles.length; i++) if (String(L.repealedArticles[i][0]) === String(n)) return L.repealedArticles[i][5];
    return null;
  }
  function artHref(docId, n) {
    var id = aidOf(docId, n);
    return '#' + (id || ('a' + n));
  }
  /* تصحيح أي رابط #a<رقم> في الصفحة إلى معرّف المادة الحقيقي */
  /* لو الرابط في العنوان يحمل معرّف مادة غير مطابق، يُرد إلى معرّف المادة الحقيقي */
  function healHash() {
    var h;
    try { h = decodeURIComponent((location.hash || '').replace(/^#/, '')); } catch (e) { h = (location.hash || '').replace(/^#/, ''); }
    if (!h) return;
    if (document.getElementById(h)) return;
    var docId = new URLSearchParams(location.search).get('id');
    if (!docId) return;
    var m = h.match(/^a[٠-٩0-9]+/);
    if (!m) return;
    var num = m[0].slice(1).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    var id = aidOf(docId, num);
    if (id && document.getElementById(id)) {
      location.replace(location.pathname + location.search + '#' + id);
      var el = document.getElementById(id);
      if (el && el.scrollIntoView) el.scrollIntoView();
    }
  }

  function fixAnchors(root) {
    var links = (root || document).querySelectorAll('a[href*="#a"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i], href = a.getAttribute('href') || '';
      var m = href.match(/^(.*?document\.html\?id=([^#]+))#a(\d+)$/);
      if (m) {
        var id = aidOf(decodeURIComponent(m[2]), m[3]);
        if (id) a.setAttribute('href', m[1] + '#' + id);
      }
    }
  }

  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------------- Text helpers ---------------- */
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function toArabicDigits(v) {
    return String(v).replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }
  /* عدّ عربي: ١ مفرد، ٢ مثنى، ٣–١٠ جمع، ١١ فأكثر مفرد منصوب */
  function cntAr(v, one, two, few, many) {
    v = Number(v) || 0;
    if (v === 1) return one;
    if (v === 2) return two;
    if (v >= 3 && v <= 10) return toArabicDigits(v) + ' ' + few;
    return toArabicDigits(v) + ' ' + many;
  }
  /* عدد الشروح: الصفر يُقرأ «لا شروح» ولا يُقرأ «٠ شرحاً». */
  function cntSum(v) {
    v = Number(v) || 0;
    return v ? cntAr(v, 'شرح واحد', 'شرحان', 'شروح', 'شرحاً') : 'لا شروح';
  }
  var ORDINALS = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
  /* Strip source-page footnotes / neighbouring headings from a repeal note */
  function cleanRepealNote(note) {
    var s = String(note || '');
    s = s.replace(/^\s*م[\u064B-\u0652]*لغاة[\.\s]*/, '');
    s = s.replace(/^\s*\(ملغاة\)[\.\s]*/, '');
    s = s.replace(/^\([١٢٣]\)\s*/g, '').replace(/\s*\([١٢٣]\)\s*/g, ' ');
    var cuts = ['الفصل الثالث تقسيم', 'الكتاب الثاني العقود المسماة', 'الكتاب الثاني'];
    cuts.forEach(function (c) { var i = s.indexOf(c); if (i > 0) s = s.slice(0, i); });
    var parts = s.split(/(?<=\.)\s+/);
    parts = parts.filter(function (t) { return t.indexOf('٣٧٧') === -1 && t.trim().length; });
    s = parts.join(' ').replace(/\s{2,}/g, ' ').replace(/\s+([.،])/g, '$1').trim();
    return s;
  }

  function articleLabel(n) {
    if (n == null) return '';
    return 'المادة ' + (ORDINALS[n - 1] || toArabicDigits(n));
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* Arabic-aware normalization that keeps an index map back to the original
     string, so search hits can be highlighted in the original text. */
  var DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;
  function normalizeWithMap(input) {
    var out = '', map = [];
    for (var i = 0; i < input.length; i++) {
      var ch = input[i];
      if (DIACRITICS.test(ch)) continue;
      var c = ch;
      if (c === 'أ' || c === 'إ' || c === 'آ' || c === 'ٱ') c = 'ا';
      else if (c === 'ى') c = 'ي';
      else if (c === 'ة') c = 'ه';
      else if (c === 'ؤ') c = 'و';
      else if (c === 'ئ') c = 'ي';
      else if (c >= '٠' && c <= '٩') c = String(AR_DIGITS.indexOf(c));
      else if (c >= '۰' && c <= '۹') c = String(c.charCodeAt(0) - 0x06F0);
      else c = c.toLowerCase();
      out += c; map.push(i);
    }
    return { text: out, map: map };
  }
  function normalize(s) { return normalizeWithMap(String(s || '')).text; }

  function terms(q) {
    return normalize(q).split(/[\s،,؛;:."'()\[\]]+/).filter(function (t) { return t.length > 1 || /[0-9]/.test(t); });
  }

  /* Match a normalized term inside normalized text, tolerating the Arabic
     definite article and common prefixes/suffixes (العقود ~ عقود). */
  function findRanges(normText, term) {
    var out = [], re;
    var esc = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      re = new RegExp('(?<![\\p{L}])(?:ال|و|ف|ب|ل|ك)?' + esc + '(?:ة|ه|ات|ين|ون)?(?![\\p{L}])', 'gu');
    } catch (e) {
      re = new RegExp(esc, 'g');
    }
    var m, guard = 0;
    while ((m = re.exec(normText)) !== null) {
      out.push([m.index, m.index + m[0].length]);
      if (!m[0].length) re.lastIndex++;
      if (++guard > 60) break;
    }
    return out;
  }

  /* Highlight every term occurrence in `text`, returning safe HTML. */
  function highlight(text, q) {
    var src = String(text || '');
    var tms = terms(q);
    if (!tms.length) return escapeHtml(src);
    var norm = normalizeWithMap(src);
    var marks = [];
    tms.forEach(function (t) {
      findRanges(norm.text, t).forEach(function (r) {
        marks.push([norm.map[r[0]], norm.map[r[1] - 1] + 1]);
      });
    });
    if (!marks.length) return escapeHtml(src);
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [];
    marks.forEach(function (m) {
      var last = merged[merged.length - 1];
      if (last && m[0] <= last[1]) last[1] = Math.max(last[1], m[1]);
      else merged.push([m[0], m[1]]);
    });
    var html = '', pos = 0;
    merged.forEach(function (m) {
      html += escapeHtml(src.slice(pos, m[0])) + '<mark>' + escapeHtml(src.slice(m[0], m[1])) + '</mark>';
      pos = m[1];
    });
    return html + escapeHtml(src.slice(pos));
  }

  /* Snippet window around the first hit. */
  function snippet(text, q, len) {
    len = len || 190;
    var src = String(text || '');
    var tms = terms(q);
    var norm = normalizeWithMap(src);
    var at = -1;
    for (var i = 0; i < tms.length && at < 0; i++) {
      var r = findRanges(norm.text, tms[i]);
      if (r.length) at = r[0][0];
    }
    if (at < 0) return src.slice(0, len) + (src.length > len ? '…' : '');
    var start = Math.max(0, at - 60);
    var end = Math.min(src.length, start + len);
    return (start > 0 ? '…' : '') + src.slice(start, end) + (end < src.length ? '…' : '');
  }

  /* ---------------- Data helpers ---------------- */
  function cat(id) {
    for (var i = 0; i < L.categories.length; i++) if (L.categories[i].id === id) return L.categories[i];
    return { id: id, name: id, short: id, icon: 'doc', desc: '' };
  }
  function doc(id) {
    for (var i = 0; i < L.documents.length; i++) if (L.documents[i].id === id) return L.documents[i];
    return null;
  }
  function countIn(catId) {
    return L.documents.filter(function (d) { return d.cat === catId; }).length;
  }
  function explainLabel(d) {
    if (d.cat === 'judgments') return 'قراءة الحكم';
    if (d.cat === 'doctrine') return 'الخلاصة العملية';
    return 'شرح مبسّط';
  }
  function repealedRangesHtml(d) {
    var rr = (d && d.meta && d.meta.repealedRanges) || [];
    if (!rr.length) return '';
    return '<div class="law-notice law-notice--ranges"><b>مواد ملغاة بنص:</b> ' +
      rr.map(function (r) {
        return 'المواد من ' + toArabicDigits(r.from) + ' إلى ' + toArabicDigits(r.to) +
          ' — ' + escapeHtml(r.by) + (r.note ? ' (' + escapeHtml(r.note) + ')' : '');
      }).join(' · ') + '</div>';
  }
  function docNotice(d) {
    var n = (d && d.meta && d.meta.notice) || '';
    if (!n) return '';
    return '<div class="law-notice" role="note"><b>تنبيه:</b> ' + escapeHtml(n) + '</div>';
  }
  function explainState(d, a) {
    var keys = [String(a.n)];
    if (a.aid) keys.unshift(String(a.aid));
    var fl = null, ex = null, i;
    for (i = 0; i < keys.length; i++) {
      if (!fl && (d.flagMap || {})[keys[i]]) fl = d.flagMap[keys[i]];
      if (!ex && (d.explainMap || {})[keys[i]]) ex = d.explainMap[keys[i]];
    }
    /* المادة المعلَّمة بترجع ملاحظتها ومعاها الشرح لو موجود — الملاحظة بتتعرض فوق والشرح تحتها */
    if (fl) return { state: 'flagged', text: fl, summary: ex || '' };
    if (ex) return { state: 'summary', text: ex };
    return { state: 'none', text: '' };
  }

  function explainFor(d, a, i) {
    if (a.explain) return a.explain;
    var pool = L.explainPool || [];
    if (!pool.length) return '';
    return pool[(i + (d.id ? d.id.length : 0)) % pool.length];
  }
  function summaryFor(d) {
    if (d.summaryPoints && d.summaryPoints.length) return d.summaryPoints;
    return (L.summaryByCat && L.summaryByCat[d.cat]) || [];
  }

  /* Official Court of Cassation principles search (subscription) */
  function principlesUrl(d) {
    var crim = /penal|crim/.test(d.id || '') || d.cat === 'penal';
    return 'https://cc.gov.eg/judgments_search/' + (crim ? 'criminal' : 'civil');
  }

  function docText(d) {
    var parts = [d.title, d.subtitle || '', d.summary || ''];
    (d.articles || []).forEach(function (a) { parts.push(a.label || ''); parts.push((a.text || []).join(' ')); });
    return parts.join(' \n ');
  }

  /* ---------------- البحث بالمعنى ---------------- */
  var STOP = { 'في':1,'من':1,'على':1,'الى':1,'إلى':1,'عن':1,'ان':1,'أن':1,'إن':1,'الذي':1,'التي':1,'ما':1,'لا':1,'هو':1,'هي':1,'ثم':1,'او':1,'أو':1,'و':1,'ب':1,'ل':1,'ك':1,'هذا':1,'هذه':1,'ذلك':1,'تلك':1,'قد':1,'كان':1,'كانت':1,'يكون':1,'لم':1,'لن':1,'بل':1,'اذا':1,'إذا':1,'حتى':1,'كل':1,'بعض':1,'غير':1,'بين':1,'عند':1,'مع':1,'بعد':1,'قبل':1,'كما':1,'لكن':1,'هناك':1,'اليه':1,'عليه':1,'فيه':1,'منه':1,'له':1,'لها':1,'بها':1,'به':1 };

  function meaningSearch(q, catId) {
    var SY = window.SYNONYMS || { concepts: {} };
    var concepts = SY.concepts || {};
    var lawHints = SY.laws || {};
    var nq = normalize(q).trim();
    if (!nq) return [];

    /* 1) المفاهيم التي تمسّها الجملة، ودرجة تخصيص كل مفهوم (كم كلمة من كلماته وردت في الجملة) */
    var queryConcepts = {};   /* cid -> وزن */
    Object.keys(concepts).forEach(function (cid) {
      var hits = 0;
      (concepts[cid] || []).forEach(function (t) {
        var n = normalize(t);
        if (n && nq.indexOf(n) !== -1) hits += (n.indexOf(' ') !== -1 ? 2 : 1);
      });
      if (hits) queryConcepts[cid] = hits;
    });
    var qcIds = Object.keys(queryConcepts);
    if (!qcIds.length) return [];
    var anchors = SY.anchors || {};
    /* رأس السؤال: المفهوم الذي يسمّي التصرف أو الجزاء المطلوب (فسخ، بطلان، تعويض، فصل، نفقة…) */
    var heads = (SY.head || []).filter(function (cid) { return queryConcepts[cid]; });

    /* 2) تمريرة أولى: تكرار المفاهيم في المواد، لحساب وزن كل مفهوم (الأندر أثقل) */
    var N = 0, df = {};
    var scanAll = function (fn) {
      (L.documents || []).forEach(function (d) {
        if (catId && d.cat !== catId) return;
        (d.articles || []).forEach(function (a, i) {
          var body = normalize(((a.text || []).join(' ') || '') + ' ' + (a.label || ''));
          N++;
          fn(d, a, body, i);
        });
      });
    };
    scanAll(function (d, a, body) {
      qcIds.forEach(function (cid) {
        var has = (concepts[cid] || []).some(function (t) { var n = normalize(t); return n && body.indexOf(n) !== -1; });
        if (has) df[cid] = (df[cid] || 0) + 1;
      });
    });
    var idf = {};
    qcIds.forEach(function (cid) { idf[cid] = Math.log(1 + (N / Math.max(1, df[cid] || 1))); });
    /* المفهوم المحوري: أعلى وزنًا وأقل انتشارًا */
    var coreId = null, coreBest = -1, coreTerm = '';
    qcIds.forEach(function (cid) {
      var w = idf[cid] * queryConcepts[cid];
      if (w > coreBest) {
        coreBest = w; coreId = cid;
        var terms = (concepts[cid] || []).map(normalize).filter(Boolean).sort(function (a, b) { return b.length - a.length; });
        coreTerm = terms[0] || '';
      }
    });

    /* 3) تمريرة ثانية: لكل مادة، كم مفهومًا من مفاهيم السؤال تحقّق، وكم مرة، ووزن كل مفهوم */
    var res = [];
    scanAll(function (d, a, body, i) {
      var score = 0, covered = 0, why = [];
      qcIds.forEach(function (cid) {
        var tf = 0, firstAt = -1;
        (concepts[cid] || []).forEach(function (t) {
          var n = normalize(t);
          if (!n) return;
          var at = body.indexOf(n);
          while (at !== -1 && tf < 6) {
            tf++;
            if (firstAt === -1 || at < firstAt) firstAt = at;
            at = body.indexOf(n, at + n.length);
          }
        });
        if (tf) {
          covered++;
          var w = idf[cid] * queryConcepts[cid] * (heads.indexOf(cid) > -1 ? 3 : 1);
          score += w * (1 + Math.log(tf));
          /* المادة التي تفتتح بتعريف المفهوم أقرب إلى مركزه */
          if (firstAt > -1 && firstAt < 60) score += w * 0.8;
          if (why.length < 4) why.push(cid);
        }
      });
      /* المواد المرجعية لكل مفهوم: تُحسب قبل شرط التغطية، فمادة مرجعية قد لا ترد فيها ألفاظ السؤال */
      var anchorBonus0 = 0;
      qcIds.forEach(function (cid) {
        var list = (anchors[cid] || []);
        for (var k = 0; k < list.length; k++) {
          if (list[k][0] === d.id && String(list[k][1]) === String(a.n)) {
            anchorBonus0 += (heads.indexOf(cid) > -1 ? 1000 : 400) / (1 + k * 0.4);
            if (why.indexOf(cid) === -1) why.push(cid);
          }
        }
      });
      if (!covered && !anchorBonus0) return;
      /* تغطية المفاهيم شرط الترتيب: من يجمع مفهومين يسبق من يكرر مفهومًا واحدًا */
      score *= Math.pow(covered, 1.6);
      if (covered === qcIds.length) score *= 1.3;
      /* المفهوم الأكثر تخصيصًا في السؤال هو محور البحث: مادة لا تذكره ليست جوابًا */
      if (coreId && body.indexOf(coreTerm) === -1) score *= 0.3;
      /* المادة التي تفتتح بالمفهوم المحوري أقرب إلى تعريفه */
      if (coreId && body.indexOf(coreTerm) > -1 && body.indexOf(coreTerm) < 90) score *= 1.9;
      /* الفقرة القصيرة المتخصصة تسبق المادة الطويلة العامة */
      score = score / (1 + Math.log(1 + body.length / 300));
      Object.keys(lawHints).forEach(function (cid) {
        if (!queryConcepts[cid]) return;
        if ((lawHints[cid] || []).indexOf(d.id) !== -1) score *= (cid === coreId ? 1.6 : 1.2);
      });
      score += anchorBonus0;
      var exText = ((d.explain || {})[String(a.n)] || '') + '';
      res.push({ doc: d, art: a, ex: exText, score: score, why: why });
    });
    res.sort(function (x, y) { return y.score - x.score; });
    return res.slice(0, 12);
  }

  function formsFor(docId, artN) {
    return ((window.FORMS || []) || []).filter(function (f) {
      return (f.refs || []).some(function (r) { return r.doc === docId && String(r.art) === String(artN); });
    });
  }

  /* ---------------- Search ---------------- */
  function searchAll(q, catId) {
    var tms = terms(q);
    var pool = L.documents.filter(function (d) { return !catId || d.cat === catId; });
    if (!tms.length) return pool.map(function (d) { return { doc: d, score: 0, snippet: d.summary, hits: 0 }; });

    var nq = normalize(q).trim();
    var out = [];
    pool.forEach(function (d) {
      var nTitle = normalize(d.title + ' ' + (d.subtitle || ''));
      var nKeys = normalize((d.keywords || []).join(' '));
      var nSum = normalize(d.summary || '');
      var score = 0, matchedTerms = 0;

      if (nTitle.indexOf(nq) !== -1 && nq.length > 2) score += 60;
      tms.forEach(function (t) {
        var hit = false;
        if (findRanges(nTitle, t).length) { score += 12; hit = true; }
        if (findRanges(nKeys, t).length) { score += 7; hit = true; }
        if (findRanges(nSum, t).length) { score += 4; hit = true; }
        if (hit) matchedTerms++;
      });

      var hits = 0, best = '', bestRep = false;
      var scan = (d.articles || []).concat((d.repealedArticles || []).map(function (a) {
        return { n: a.n, label: (a.label || articleLabel(a.n)) + ' (ملغاة)', text: a.text, repealed: true };
      }));
      scan.forEach(function (a, idxA) {
        var body = (a.text || []).join(' ') + ' ' + explainFor(d, a, idxA);
        var nBody = normalize(body + ' ' + (a.label || ''));
        var c = 0;
        tms.forEach(function (t) { c += findRanges(nBody, t).length; });
        if (c) {
          hits += c;
          if (!best) { best = (a.label || articleLabel(a.n) || '') + ': ' + body; bestRep = !!a.repealed; }
        }
      });
      if (hits) score += Math.min(hits, 6);

      if (score > 0) {
        out.push({
          doc: d,
          score: score + matchedTerms,
          hits: hits,
          snippet: best ? (bestRep ? 'مادة ملغاة — ' : '') + best : snippet(d.summary || '', q)
        });
      }
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out;
  }

  /* ---------------- Renderers ---------------- */
  function docRow(d) {
    var c = cat(d.cat);
    return '<a class="doc-row" href="document.html?id=' + encodeURIComponent(d.id) + '">' +
      '<div class="doc-row__top">' +
        '<span class="chip chip--ghost">' + escapeHtml(c.short) + '</span>' +
        '<span class="chip chip--gold">' + escapeHtml(explainLabel(d)) + '</span>' +
        ((d.meta || (L.docSources || {})[d.id]) ? '' : '') +
        (L.amendments && L.amendments[d.id] ? '<span class="status-pill status-pill--' + (L.amendments[d.id].status === 'معدّل' ? 'mod' : 'ok') + '">' + escapeHtml(L.amendments[d.id].status) + '</span>' : '') +
        (d.meta ? levelChip(d) : ((L.docSources || {})[d.id] ? '<span class="chip chip--warn">نص منقول — ' + cntAr(L.docSources[d.id].verifiedCount, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</span>' : '')) +
        ((d.meta && d.meta.status) ? '<span class="chip ' + (/ملغى|مؤجل|مؤجلة/.test(d.meta.status) ? 'chip--repealed' : 'chip--ok') + '">' + escapeHtml(d.meta.status) + '</span>' : '') +
      '</div>' +
      '<h3>' + escapeHtml(d.title) + ' <span class="sub">' + escapeHtml(d.subtitle || '') + '</span></h3>' +
      '<p>' + escapeHtml(d.summary || '') + '</p>' +
      '<div class="doc-row__meta">' +
        '<i>' + icon('list') + ' ' + cntAr(lawArticles(d), 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</i>' +
        '<i>' + icon('doc') + ' ' + escapeHtml(c.name) + '</i>' +
      '</div>' +
    '</a>';
  }

  function lawArticles(d) {
    var ld = (window.LAW_DATA || {})[d.id];
    if (ld && ld.articles) return ld.articles.length;
    return (d.articles || []).length;
  }

  function lawSummaries(d) {
    var ld = (window.LAW_DATA || {})[d.id];
    var ex = (ld && ld.explain) || {};
    var n = 0;
    Object.keys(ex).forEach(function (k) { if (String(ex[k] || '').trim()) n++; });
    return n;
  }

  function lawYear(d) {
    var m = String((d.title || '') + ' ' + (d.subtitle || '')).match(/لسنة\s*([٠-٩0-9]{4})/);
    if (m) return m[1];
    var m2 = String((d.title || '') + ' ' + (d.subtitle || '')).match(/[٠-٩0-9]{4}/);
    return m2 ? m2[0] : '';
  }

  function lawCard(d) {
    var c = cat(d.cat);
    var arts = lawArticles(d);
    var ex = lawSummaries(d);
    var yr = lawYear(d);
    var status = (d.meta && d.meta.status) || '';
    return '<a class="doc-row" href="document.html?id=' + encodeURIComponent(d.id) + '">' +
      '<div class="doc-row__top">' +
        '<span class="chip chip--ghost">' + escapeHtml(c.short) + '</span>' +
        (yr ? '<span class="chip chip--gold">' + escapeHtml(yr) + '</span>' : '') +
        '<span class="chip chip--ok">' + icon('list') + ' ' + cntAr(arts, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</span>' +
        (ex ? '<span class="chip chip--ok">' + cntAr(ex, 'شرح واحد', 'شرحان', 'شروح', 'شرحاً') + '</span>' : '<span class="chip chip--demo">من غير شرح</span>') +
        (status ? '<span class="chip ' + (/ملغى|مؤجل/.test(status) ? 'chip--repealed' : 'chip--ok') + '">' + escapeHtml(status) + '</span>' : '') +
      '</div>' +
      '<h3>' + escapeHtml(d.title) + ' <span class="sub">' + escapeHtml(d.subtitle || '') + '</span></h3>' +
      '<div class="doc-row__meta"><i>' + icon('doc') + ' ' + escapeHtml(c.name) + '</i><span class="go">افتح القانون ←</span></div>' +
    '</a>';
  }


  /* ---------- قائمة جانبية على كل الصفحات ---------- */
  var MENU_SECTIONS = [
    { name: 'خدمات للطلبة', href: 'services.html', icon: 'book' },
    { name: 'كل القوانين', href: 'laws.html', icon: 'books' },
    { name: 'شروح القوانين', href: 'summaries.html', icon: 'pen' },
    { name: 'سجل القوانين', href: 'laws-index.html', icon: 'list' },
    { name: 'الدستور', href: 'search.html?cat=constitution', icon: 'scale' },
    { name: 'القوانين واللوائح', href: 'search.html?cat=laws', icon: 'doc' },
    { name: 'الكتب والمراجع', href: 'books.html', icon: 'book' },
    { name: 'المذكرات والقضايا', href: 'memos.html', icon: 'memo' },
    { name: 'أنواع القضايا', href: 'cases.html', icon: 'gavel' },
    { name: 'الصيغ والعقود', href: 'forms.html', icon: 'doc' },
    { name: 'الإجراءات والأوراق', href: 'procedures.html', icon: 'stamp' },
    { name: 'ركن الطلاب — ملخصات وأدوات', href: 'students.html', icon: 'users' },
    { name: 'مواد الكليات', href: 'faculty-subjects.html', icon: 'books' },
    { name: 'القاموس القانوني', href: 'glossary.html', icon: 'book' },
    { name: 'بوابة المحامي المبتدئ', href: 'beginner.html', icon: 'stamp' },
    { name: 'مراجع المحامين', href: 'references.html', icon: 'doc' },
    { name: 'المبادئ', href: 'principles.html', icon: 'scale' },
    { name: 'الصكوك الدولية', href: 'international.html', icon: 'globe' },
    { name: 'الحاسبات القانونية', href: 'calculators.html', icon: 'calc' }
  ];
  var MENU_LAWS = [
    { name: 'الدستور', href: 'document.html?id=constitution-2014', icon: 'scale' },
    { name: 'القانون المدني', href: 'document.html?id=civil-code', icon: 'doc' },
    { name: 'قانون العقوبات', href: 'document.html?id=penal-code', icon: 'doc' },
    { name: 'المرافعات المدنية والتجارية', href: 'document.html?id=civil-procedure', icon: 'doc' },
    { name: 'الإجراءات الجنائية ١٩٥٠', href: 'document.html?id=crim-procedure', icon: 'doc' },
    { name: 'الإجراءات الجنائية ٢٠٢٥ (العمل به مؤجل)', href: 'document.html?id=crim-procedure-2025', icon: 'doc' },
    { name: 'القانون التجاري', href: 'document.html?id=commerce-law', icon: 'doc' },
    { name: 'قانون الشركات', href: 'document.html?id=companies-law', icon: 'doc' },
    { name: 'قانون العمل ٢٠٠٣', href: 'document.html?id=labor-law', icon: 'doc' },
    { name: 'قانون العمل ٢٠٢٥', href: 'document.html?id=labor-law-2025', icon: 'doc' },
    { name: 'الأحوال الشخصية ١٩٢٠', href: 'document.html?id=ps-1920', icon: 'doc' },
    { name: 'الأحوال الشخصية ١٩٢٩', href: 'document.html?id=ps-1929', icon: 'doc' },
    { name: 'مسائل الأحوال الشخصية', href: 'document.html?id=ps-proc-2000', icon: 'doc' }
  ];



  /* ارتفاع الهيدر الثابت عند العرض الحالي، عشان كل أنكور ينزل تحته بالكامل */
  function setAnchorOffset() {
    var h = document.querySelector('.site-header');
    var top = 0;
    if (h) {
      var cs = getComputedStyle(h);
      if (cs.position === 'sticky' || cs.position === 'fixed') top += h.offsetHeight;
    }
    var tb = document.querySelector('.topbar');
    if (tb) {
      var c2 = getComputedStyle(tb);
      if (c2.position === 'sticky' || c2.position === 'fixed') top += tb.offsetHeight;
    }
    document.documentElement.style.setProperty('--anchor-off', Math.round(top) + 'px');
  }
  setAnchorOffset();
  window.addEventListener('load', setAnchorOffset);
  window.addEventListener('resize', setAnchorOffset);
  window.addEventListener('orientationchange', setAnchorOffset);

  /* روابط قديمة للبوابة: نحوّلها لأنكور الجديد وننزل عليه، عشان اللينك القديم يفتح على القسم مش على أول الصفحة */
  var ALIAS = { 'bg-dict': 'bg-p4-1', 'bg-courts': 'bg-p2-2', 'bg-bar': 'bg-p1-1', 'bg-caps': 'bg-p6', 'bg-deadlines': 'bg-p5-1' };
  function resolveAlias() {
    var h = (location.hash || '').replace('#', '');
    if (!h || !ALIAS[h]) return;
    var target = document.getElementById(ALIAS[h]);
    if (!target) return;
    target.scrollIntoView({ block: 'start' });
    if (history.replaceState) history.replaceState(null, '', '#' + ALIAS[h]);
  }
  function aliasTick() { resolveAlias(); setTimeout(resolveAlias, 300); setTimeout(resolveAlias, 1200); }
  if (document.readyState === 'complete') setTimeout(aliasTick, 0);
  else window.addEventListener('load', function () { setTimeout(aliasTick, 0); });
  window.addEventListener('hashchange', function () { setTimeout(resolveAlias, 0); });

  function initDrawer() {
    var header = document.querySelector('.site-header .wrap');
    if (!header) return;
    if (document.getElementById('drawer')) return;

    var btn = document.getElementById('menu-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'menu-btn';
      btn.type = 'button';
      btn.className = 'icon-btn menu-btn';
      btn.setAttribute('aria-label', 'القائمة');
      btn.setAttribute('aria-controls', 'drawer');
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></svg>';
      header.insertBefore(btn, header.firstChild);
    }

    var NAV = window.NAV_SECTIONS || {};
    var accSeq = 0;
    function accLi(x) {
      var parts = (NAV[x.href] && NAV[x.href].items) || [];
      accSeq += 1;
      var subId = 'drawer-sub-' + accSeq;
      var rows = parts.map(function (p) {
        var head = '<li class="drawer__sub-head"><a href="' + p.href + '">' + p.title + '</a></li>';
        var kids = (p.items || []).map(function (it) {
          return '<li><a class="drawer__sub-item" href="' + it.href + '">' + it.title + '</a></li>';
        }).join('');
        return head + kids;
      }).join('');
      return '<li class="drawer__acc">' +
        '<div class="drawer__acc-row">' +
          '<a href="' + x.href + '">' + icon(x.icon || 'doc', 'icon--menu') + '<span>' + x.name + '</span></a>' +
          '<button type="button" class="drawer__acc-btn" aria-expanded="false" aria-controls="' + subId + '" aria-label="أقسام ' + x.name + '">' +
            '<svg class="icon drawer__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          '</button>' +
        '</div>' +
        '<ul class="drawer__sub" id="' + subId + '" hidden>' +
          '<li><a class="drawer__sub-top" href="' + x.href + '">أعلى الصفحة</a></li>' + rows +
        '</ul></li>';
    }

    var S = window.SITE_STATS || {};
    var CNT = {
      'laws.html': ['laws', 'قانون'], 'summaries.html': ['summaries', 'شرح'],
      'students.html': ['questions', 'سؤال'], 'forms.html': ['forms', 'صيغة'],
      'cases.html': ['caseTypes', 'نوع'], 'procedures.html': ['procedures', 'إجراء'],
      'memos.html': ['memos', ''], 'calculators.html': ['calculators', 'حاسبة'],
      'international.html': ['instruments', 'صك'], 'references.html': ['references', 'مرجع'],
      'principles.html': ['principles', 'مبدأ'], 'glossary.html': ['terms', 'مصطلح'],
      'courts.html': ['directory', 'جهة']
    };
    var QUICK = [
      { name: 'القوانين', href: 'laws.html', icon: 'book' },
      { name: 'الصيغ والعقود', href: 'forms.html', icon: 'doc' },
      { name: 'ركن الطلاب', href: 'students.html', icon: 'cap' }
    ];
    function countFor(href) {
      var c = CNT[href];
      if (!c) return '';
      var v = S[c[0]];
      if (!v) return '';
      return toArabicDigits(v) + (c[1] ? ' ' + c[1] : '');
    }
    function arIdx(n) {
      var d = toArabicDigits(n);
      return d.length < 2 ? '٠' + d : d;
    }
    function tile(x, i) {
      var parts = (NAV[x.href] && NAV[x.href].items) || [];
      var n = countFor(x.href);
      var cls = 'dtile dtile--c' + (i % 4) + (parts.length ? ' dtile--group' : '');
      var inner = '<span class="dtile__top">' +
          '<span class="dtile__idx" aria-hidden="true">' + arIdx(i + 1) + '</span>' +
          '<span class="dtile__ico">' + icon(x.icon || 'doc', 'icon--tile') + '</span>' +
        '</span>' +
        '<span class="dtile__name">' + x.name + '</span>' +
        (n ? '<span class="dtile__num">' + n + '</span>' : '');
      var sty = ' style="--i:' + i + '"';
      if (!parts.length) return '<a class="' + cls + '" href="' + x.href + '" data-href="' + x.href + '"' + sty + '>' + inner + '</a>';
      accSeq += 1;
      var subId = 'drawer-sub-' + accSeq;
      var rows = parts.map(function (p) {
        var head = '<li class="drawer__sub-head"><a href="' + p.href + '">' + p.title + '</a></li>';
        return head + (p.items || []).map(function (it) {
          return '<li><a class="drawer__sub-item" href="' + it.href + '">' + it.title + '</a></li>';
        }).join('');
      }).join('');
      return '<div class="' + cls + '" data-href="' + x.href + '"' + sty + '>' +
          '<button type="button" class="dtile__btn dtile__more" aria-expanded="false" aria-controls="' + subId + '" aria-label="أقسام ' + x.name + '">' +
            inner +
            '<svg class="icon drawer__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="dsub" id="' + subId + '" hidden><ul>' +
          '<li class="drawer__sub-head"><a href="' + x.href + '">أعلى الصفحة</a></li>' + rows +
        '</ul></div>';
    }

    var wrap = document.createElement('div');
    wrap.className = 'drawer';
    wrap.id = 'drawer';
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="drawer__scrim" data-close></div>' +
      '<aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1">' +
        '<div class="drawer__head">' +
          '<strong id="drawer-title">الأقسام</strong>' +
          '<button type="button" class="icon-btn" data-close aria-label="إغلاق القائمة">' +
            '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12"/><path d="m18 6-12 12"/></svg>' +
          '</button>' +
        '</div>' +
        '<nav class="drawer__body" aria-label="أقسام المكتبة">' +
          '<form class="drawer__search" action="search.html" role="search">' +
            '<label class="sr-only" for="drawer-q">ابحث في المكتبة</label>' +
            '<input id="drawer-q" name="q" type="search" placeholder="ابحث باسم قانون أو رقم مادة…" autocomplete="off">' +
            '<button type="submit" class="btn btn--sm">ابحث</button>' +
          '</form>' +
          '<div class="dquick">' +
            '<span class="dquick__label">الأكثر استخدامًا</span>' +
            '<div class="dquick__row">' +
              QUICK.map(function (q) { return '<a class="dquick__chip" href="' + q.href + '">' + icon(q.icon, 'icon--menu') + '<span>' + q.name + '</span></a>'; }).join('') +
            '</div>' +
          '</div>' +
          '<div class="dtiles">' +
            MENU_SECTIONS.map(function (x, i) { return tile(x, i); }).join('') +
          '</div>' +
          '<div class="dacc">' +
            '<button type="button" class="dacc__head" aria-expanded="false" aria-controls="drawer-laws">' +
              '<span>القوانين</span>' +
              '<span class="dacc__count">' + (S.laws ? toArabicDigits(S.laws) + ' قانون' : '') + '</span>' +
              '<svg class="icon drawer__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
            '</button>' +
            '<div class="dacc__body" id="drawer-laws" hidden><ul>' +
              MENU_LAWS.map(function (x) { return '<li><a href="' + x.href + '">' + x.name + '</a></li>'; }).join('') +
            '</ul></div>' +
          '</div>' +
          '<p class="dsign">المكتبة القانونية المصرية</p>' +
        '</nav>' +
      '</aside>';
    document.body.appendChild(wrap);

    var panel = wrap.querySelector('.drawer__panel');
    var lastFocus = null;

    var closeTimer = null;
    function open() {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
      lastFocus = document.activeElement;
      wrap.hidden = false;
      document.documentElement.classList.add('drawer-open');
      btn.setAttribute('aria-expanded', 'true');
      requestAnimationFrame(function () { wrap.classList.add('is-open'); });
      panel.focus();
    }
    function close() {
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('drawer-open');
      if (closeTimer) clearTimeout(closeTimer);
      closeTimer = setTimeout(function () { wrap.hidden = true; closeTimer = null; }, 180);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function isOpen() { return !wrap.hidden && wrap.classList.contains('is-open'); }

    var ACC_BTNS = Array.prototype.slice.call(wrap.querySelectorAll('.drawer__acc-btn, .dtile__more'));
    ACC_BTNS.forEach(function (b) {
      b.addEventListener('click', function () {
        var sub = document.getElementById(b.getAttribute('aria-controls'));
        var openNow = b.getAttribute('aria-expanded') === 'true';
        ACC_BTNS.forEach(function (o) {
          if (o === b) return;
          o.setAttribute('aria-expanded', 'false');
          var s2 = document.getElementById(o.getAttribute('aria-controls'));
          if (s2) s2.hidden = true;
          var t2 = o.closest('.dtile');
          if (t2) t2.classList.remove('is-open');
        });
        b.setAttribute('aria-expanded', openNow ? 'false' : 'true');
        if (sub) sub.hidden = openNow;
        var tl = b.closest('.dtile');
        if (tl && b.classList.contains('dtile__more')) tl.classList.toggle('is-open', !openNow);
      });
    });
    Array.prototype.forEach.call(wrap.querySelectorAll('.dsub a, .dacc__body a'), function (a) {
      a.addEventListener('click', function () { close(); });
    });

    var LAWS_BTN = wrap.querySelector('.dacc__head');
    if (LAWS_BTN) {
      LAWS_BTN.addEventListener('click', function () {
        var body = document.getElementById(LAWS_BTN.getAttribute('aria-controls'));
        var openNow = LAWS_BTN.getAttribute('aria-expanded') === 'true';
        LAWS_BTN.setAttribute('aria-expanded', openNow ? 'false' : 'true');
        if (body) body.hidden = openNow;
      });
    }
    var here = location.pathname.split('/').pop() + location.search;
    Array.prototype.forEach.call(wrap.querySelectorAll('.dtile, .dacc__body a'), function (el) {
      var a = el.tagName === 'A' ? el : el.querySelector('a[href]');
      var h = el.getAttribute('data-href') || (a && a.getAttribute('href'));
      if (!h) return;
      if (h === here || (h === location.pathname.split('/').pop() && here === h)) el.classList.add('is-active');
    });

    btn.addEventListener('click', function () { isOpen() ? close() : open(); });
    wrap.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close') || e.target.closest('[data-close]')) close();
    });
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var items = Array.prototype.filter.call(panel.querySelectorAll('a[href], button'),
        function (el) { return !el.closest('[hidden]') && el.offsetParent !== null; });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) close();
    });
  }

  function renderHome() {
    var catGrid = document.getElementById('cat-grid');
    if (catGrid) {
      catGrid.innerHTML = L.categories.map(function (c) {
        var isBooks = c.id === 'books';
        var isMemos = c.id === 'memos';
        var n = isBooks ? (L.books || []).length : (isMemos ? (L.memos || []).length : countIn(c.id));
        var unit = isBooks ? 'كتاب' : (isMemos ? 'عنصر' : 'مستند');
        return '<a class="cat" href="' + (c.href || 'search.html?cat=' + c.id) + '">' +
          '<div class="cat__top">' +
            '<span class="cat__icon">' + icon(c.icon) + '</span>' +
            '<span class="cat__count"><b>' + toArabicDigits(n) + '</b> ' + unit + '</span>' +
          '</div>' +
          '<h3>' + escapeHtml(c.name) + '</h3>' +
          '<p>' + escapeHtml(c.desc) + '</p>' +
        '</a>';
      }).join('');
    }
    /* ---------------- الصفحة الرئيسية: الأعداد وقائمة المحتويات من البيانات ---------------- */
    (function home() {
      var S = window.SITE_STATS || null;
      if (!S) return;
      function n(v) { return toArabicDigits(v || 0); }
      function cnt(v, one, two, few, many) {
        if (v === 1) return one;
        if (v === 2) return two;
        if (v >= 3 && v <= 10) return n(v) + ' ' + few;
        return n(v) + ' ' + many;
      }
      var statsEl = document.getElementById('home-stats');
      if (statsEl) {
        statsEl.innerHTML = '<li><b>' + n(S.laws) + '</b><span>قانون</span></li>' +
          '<li><b>' + n(S.articles) + '</b><span>مادة</span></li>' +
          '<li><b>' + n(S.summaries) + '</b><span>شرح</span></li>';
      }
      if (statsEl && (S.collInd != null || S.collSame != null)) {
        var cp = document.createElement('p');
        cp.className = 'statsline';
        cp.innerHTML = 'مقابَل على نسخة من ناشر تاني: <b>' + n(S.collInd || 0) + '</b> مادة' + (S.collSame ? ' · مقابَل بنسخة من نفس الناشر: <b>' + n(S.collSame) + '</b> مادة' : '');
        statsEl.parentNode.insertBefore(cp, statsEl.nextSibling);
      }
      var listEl = document.getElementById('home-contents');
      if (!listEl) return;
      var rows = [];
      rows.push(['laws.html', 'القوانين', cnt(S.laws, 'قانون واحد', 'قانونان', 'قوانين', 'قانوناً') + ' · ' + n(S.articles) + ' مادة بنصوصها']);
      rows.push(['summaries.html', 'شروح القوانين', n(S.summaries) + ' شرحاً مرتبة على أرقام المواد']);
      if (S.constitution) {
        rows.push(['search.html?cat=constitution', 'الدستور', n(S.constitution.articles) + ' مادة · ' + n(S.constitution.summaries) + ' شرحاً · نسخة ٢٠١٩']);
      }
      rows.push(['cases.html', 'أنواع القضايا', cnt(S.caseTypes, 'نوع واحد', 'نوعان', 'أنواع', 'نوعاً') + ' مربوطاً بمواد القوانين']);
      rows.push(['forms.html', 'الصيغ والعقود', cnt(S.forms, 'صيغة واحدة', 'صيغتان', 'صيغ', 'صيغة') + ' قابلة للتعديل']);
      rows.push(['procedures.html', 'الإجراءات والأوراق', cnt(S.procedures, 'إجراء واحد', 'إجراءان', 'إجراءات', 'إجراءاً') + ' بخطواتها وأوراقها']);
      rows.push(['students.html', 'ركن الطلاب', n(S.questions) + ' سؤالاً وملخصات وتفكيك للمواد']);
      rows.push(['calculators.html', 'الحاسبات القانونية', cnt(S.calculators, 'حاسبة واحدة', 'حاسبتان', 'حاسبات', 'حاسبة') + ' محسوبة على نصوص المواد']);
      if (S.instruments) {
        rows.push(['international.html', 'الصكوك الدولية', cnt(S.instruments, 'صك واحد', 'صكّان', 'صكوك', 'صكاً') + ' موقعة ومصدقة من مصر']);
      }
      rows.push(['morath.html', 'دليل المواريث', 'نصوص قانون المواريث ٧٧/١٩٤٣ مرتبة على أبوابها، للقراءة والدراسة']);
      rows.push(['courts.html', 'دليل المحاكم والجهات', 'المحاكم والنيابات والشهر العقاري والسجل التجاري، بمصادرها الرسمية']);
      rows.push(['books.html', 'الكتب والمراجع', cnt(S.books, 'كتاب واحد', 'كتابان', 'كتب', 'كتاباً') + ' ببياناتها وفهارسها']);
      rows.push(['memos.html', 'المذكرات والقضايا', cnt(S.memos, 'هيكل واحد', 'هيكلان', 'هياكل', 'هيكلاً') + ' تدريبية']);
      rows.push(['references.html', 'مراجع المحامين', cnt(S.references, 'مصدر واحد', 'مصدران', 'مصادر', 'مصدراً') + ' رسمية للرجوع إليها']);
      listEl.innerHTML = rows.map(function (r) {
        return '<li><a href="' + r[0] + '">' + escapeHtml(r[1]) + ' <span>' + escapeHtml(r[2]) + '</span></a></li>';
      }).join('');
    })();

    var lawList = document.getElementById('home-laws');
    if (lawList) {
      var laws = (L.documents || []).filter(function (d) { return !!(window.LAW_DATA || {})[d.id]; });
      laws.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'ar'); });
      lawList.innerHTML = laws.map(lawCard).join('');
    }
    var moreEl = document.getElementById('home-more');
    if (moreEl) {
      var blocks = [];
      ['decrees', 'judgments', 'doctrine'].forEach(function (cid) {
        var c = cat(cid);
        var docs = (L.documents || []).filter(function (d) { return d.cat === cid; });
        if (!docs.length) return;
        blocks.push('<div class="section__head" style="margin-top:22px"><div><h2>' + escapeHtml(c.name) + '</h2><p>' +
          escapeHtml(c.desc || '') + '</p></div><a href="search.html?cat=' + cid + '">كل القسم ←</a></div>' +
          '<div class="docs">' + docs.map(docRow).join('') + '</div>');
      });
      moreEl.innerHTML = blocks.join('');
    }
    var toolsEl = document.getElementById('home-tools');
    if (toolsEl) {
      var tools = [
        { href: 'cases.html', icon: 'gavel', n: (L.caseTypes || []).length, name: 'أنواع القضايا', desc: 'ابدأ من نوع القضية، وشوف المواد والصيغ والإجراء المرتبط.' },
        { href: 'forms.html', icon: 'memo', n: ((window.FORMS || L.forms) || []).length, name: 'الصيغ والعقود', desc: 'صيغ قابلة للتعديل، مع أخطاء شائعة لكل صيغة.' },
        { href: 'procedures.html', icon: 'list', n: (L.procedures || []).length, name: 'الإجراءات والأوراق', desc: 'خطوات كل إجراء والأوراق المطلوبة فيه.' },
        { href: 'students.html', icon: 'users', n: (L.questions || []).length, name: 'ركن الطلاب', desc: 'ملخصات، تفكيك مواد، وبنك أسئلة.' }
      ];
      toolsEl.innerHTML = tools.map(function (t) {
        return '<a class="tool" href="' + t.href + '">' +
          '<span class="tool__icon">' + icon(t.icon) + '</span>' +
          '<span class="tool__n">' + toArabicDigits(t.n) + '</span>' +
          '<h3>' + t.name + '</h3><p>' + t.desc + '</p></a>';
      }).join('');
    }
    var catStat = document.getElementById('stat-cats');
    if (catStat) catStat.textContent = toArabicDigits(L.categories.length);
    var artStat = document.getElementById('stat-articles');
    if (artStat) {
      var totalArts = 0;
      Object.keys(window.LAW_DATA || {}).forEach(function (id) {
        totalArts += ((window.LAW_DATA[id] || {}).articles || []).length;
      });
      artStat.textContent = toArabicDigits(totalArts);
    }
    var stat = document.getElementById('stat-explain');
    if (stat) {
      /* عدد الشروح المكتوبة فعلًا، مش عدد المواد */
      var n = 0;
      var LD = window.LAW_DATA || {};
      Object.keys(LD).forEach(function (id) {
        var ex = (LD[id] && LD[id].explain) || {};
        Object.keys(ex).forEach(function (k) { if (String(ex[k] || '').trim()) n++; });
      });
      stat.textContent = toArabicDigits(n);
    }
  }

  function caseTypesFor(docId, artN) {
    return (L.caseTypes || []).filter(function (ct) {
      return (ct.docs || []).some(function (x) { return x.doc === docId && String(x.art) === String(artN); });
    });
  }

  function toAsciiDigits(v) {
    return String(v == null ? '' : v).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }

  function articleQuery(q) {
    var n = normalize(q).trim();
    var m = n.match(/^(?:الماده|ماده|م)\s*([0-9]{1,4})$/);
    return m ? m[1] : null;
  }

  function articleHits(num, catId) {
    var out = [];
    (L.documents || []).forEach(function (d) {
      if (catId && d.cat !== catId) return;
      (d.articles || []).forEach(function (a) {
        if (String(a.n) === String(num)) out.push({ doc: d, art: a });
      });
      (d.repealedArticles || []).forEach(function (a) {
        if (String(a.n) === String(num)) out.push({ doc: d, art: a, repealed: true });
      });
    });
    return out;
  }

  function principleHits(q, catId) {
    var tms = terms(q);
    if (!tms.length) return [];
    return (L.caseTypes || []).filter(function (ct) {
      if (catId && !(branch(ct.branch) && (branch(ct.branch).docs || []).some(function (dd) { return (docById(dd) || {}).cat === catId; }))) return false;
      var hay = normalize(ct.name + ' ' + ct.desc + ' ' + (ct.tips || []).join(' '));
      return tms.some(function (t) { return findRanges(hay, t).length; });
    });
  }

  /* فهرس التعديلات: مستخرج من ملاحظات المواد نفسها في البيانات — القانون المعدِّل وتاريخه وعدد مواده */
  function amendIndexHtml(d) {
    var ld = (window.LAW_DATA || {})[d.id] || {};
    var list = (ld.meta && ld.meta.amendIndex) || [];
    if (!list.length) return '';
    var rows = list.map(function (a) {
      return '<li>' + escapeHtml(a.law) +
        (a.date ? ' — الجريدة الرسمية ' + escapeHtml(a.date) : ' — التاريخ مش منشور مع المادة') +
        ' — ' + cntAr(a.count, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') +
        (a.first ? '، <a href="#' + a.first.aid + '">ابدأ من المادة ' + toArabicDigits(a.first.n) + '</a>' : '') +
        '</li>';
    }).join('');
    return '<details class="notice" style="margin-top:12px"><summary><b>التعديلات المنشورة في المكتبة (' +
      toArabicDigits(list.length) + ')</b></summary>' +
      '<p style="margin:10px 0 0;line-height:2">كل سطر قانون عدّل مواد القانون ده، وتاريخ نشره، وعدد المواد اللي اتعدلت بيه، ولينك أول مادة معدلة. والبيانات دي متجمعة من ملاحظات المواد نفسها، مش من قايمة خارجية.</p>' +
      '<ul style="margin:8px 0 0;padding-inline-start:18px;line-height:2">' + rows + '</ul></details>';
  }

  function artLevelLabel(d, a) {
    if (a && a.level === 'both' && a.coll) return a.coll === 'same' ? 'مقابَل — نسخة تانية من نفس الناشر' : 'مقابَل — نسخة من ناشر تاني';
    return levelLabel(d, a && a.level);
  }

  function renderDocument() {
    var params = new URLSearchParams(location.search);
    var d = doc(params.get('id')) || L.documents[0];
    if (!d) return;
    var c = cat(d.cat);
    document.title = d.title + ' — ' + (L.meta ? L.meta.title : 'المكتبة القانونية');

    var head = document.getElementById('doc-head');
    head.innerHTML =
      '<div class="crumbs">' +
        '<a href="index.html">' + icon('home') + ' الرئيسية</a>' + icon('chevron') +
        '<a href="search.html?cat=' + c.id + '">' + escapeHtml(c.name) + '</a>' + icon('chevron') +
        '<span>' + escapeHtml(d.title) + '</span>' +
      '</div>' +
      '<span class="chip">' + escapeHtml(c.name) + '</span> ' +
      ((d.meta || (L.docSources || {})[d.id])
        ? levelChip(d)
        : '<span class="chip chip--demo">نص تجريبي — نموذج</span>') +
      docNotice(d) +
      repealedRangesHtml(d) +
      ((d.meta && /ملغى/.test(d.meta.status || ''))
        ? '<p class="status-banner status-banner--repealed">' + icon('gavel') + ' ' + escapeHtml(d.meta.status) + '</p>'
        : '') +
      ((d.meta && /يحتاج مراجعة سريان/.test(d.meta.status || ''))
        ? '<p class="status-banner status-banner--check">' + icon('gavel') + ' لم نتحقق من سريان هذا النص — راجعه قبل الاعتماد عليه.</p>'
        : '') +
      '<h1 class="doc-title">' + escapeHtml(d.title) + '</h1>' +
      '<p class="doc-sub">' + escapeHtml(d.subtitle || '') + '</p>' +
      ((d.fields && d.fields.length) ? '<dl class="doc-meta">' : '') + (d.fields || []).map(function (f) {
        var v = f.v;
        if ((f.k === 'عدد المواد' || f.k === 'عدد النصوص') && (v === '—' || v === '' || v == null)) v = toArabicDigits((d.articles || []).length);
        return '<div><dt>' + escapeHtml(f.k) + '</dt><dd>' + escapeHtml(v) + '</dd></div>';
      }).join('') +
      (function () {
        var ld = (window.LAW_DATA || {})[d.id];
        var ex = (ld && ld.explain) || {};
        var exCount = 0;
        Object.keys(ex).forEach(function (k) { if (String(ex[k] || '').trim()) exCount++; });
        if (exCount) return '<div><dt>الشروح</dt><dd>' + cntAr(exCount, 'شرح واحد', 'شرحان', 'شروح', 'شرحاً') + '</dd></div>';
        if (d.full) return '<div><dt>الشرح</dt><dd>غير مضاف إلى هذا القانون</dd></div>';
        return '<div><dt>الشروح</dt><dd>' + toArabicDigits((d.articles || []).length) + ' ' + escapeHtml(explainLabel(d)) + '</dd></div>';
      })() +
      ((d.fields && d.fields.length) ? '</dl>' : '') +
      (d.meta && d.meta.coverage ? '<div class="notice notice--warn" role="note" style="margin:14px 0"><div><b>النص المنشور هنا مش كامل.</b> ' + escapeHtml(d.meta.coverage.text) + '</div></div>' : '') +
      amendIndexHtml(d) +
      '<div class="doc-actions">' +
        '<button class="btn btn--ghost btn--sm" id="btn-print">' + icon('print') + ' طباعة / PDF</button>' +
        '<button class="btn btn--ghost btn--sm" id="btn-copy-doc">' + icon('link') + ' نسخ رابط المستند</button>' +
        '<a class="btn btn--ghost btn--sm" href="' + principlesUrl(d) + '" target="_blank" rel="noopener" title="موقع محكمة النقض — المبادئ الرسمية (اشتراك)">' + icon('gavel') + ' مبادئ النقض ↗</a>' +
      '</div>';

    var body = document.getElementById('doc-body');
    var full = !!d.full;
    var html = '';

    /* view bar: text layer vs text + explanation layer */
    html += '<div class="viewbar">' +
      '<div class="seg" role="group" aria-label="طريقة العرض">' +
        '<button type="button" class="seg__btn is-on" data-view="both">النص + الشرح</button>' +
        '<button type="button" class="seg__btn" data-view="text">النص فقط</button>' +
      '</div>' +
      '<span class="viewbar__hint">الشرح طبقة مستقلة عن النص الرسمي</span>' +
    '</div>';

    if (d.preamble) html += '<p class="preamble">' + escapeHtml(d.preamble) + '</p>';

    /* law-level summary (student layer) */
    var points = summaryFor(d);
    if (points.length) {
      html += '<div class="summary">' +
        '<div class="summary__head">' +
          '<span class="summary__title">ملخص للطلبة</span>' +
          (full ? '<span class="chip">ملخص تحريري — ليس نص القانون</span>' : '') +
        '</div>' +
        '<ul class="summary__list">' + points.map(function (p) {
          return '<li>' + escapeHtml(p) + '</li>';
        }).join('') + '</ul>' +
        '<div class="summary__foot">ملخص مكتوب بلغة مبسّطة، ومستقل عن نص المواد. الشرح التفصيلي تحت كل مادة.</div>' +
      '</div>';
    }

    var amd = (L.amendments || {})[d.id];
    if (amd && !d.meta) {
      html += '<div class="amend">' +
        '<div class="amend__head">' +
          '<span class="amend__title">حالة النص والتعديلات</span>' +
          '<span class="status-pill status-pill--' + (amd.status === 'معدّل' ? 'mod' : 'ok') + '">' + escapeHtml(amd.status) + '</span>' +
          '<span class="amend__upd">آخر تحديث: ' + escapeHtml(amd.updated) + '</span>' +
          '' +
        '</div>' +
        '<ol class="amend__list">' + (amd.items || []).map(function (it) {
          return '<li><b>' + escapeHtml(it.y) + '</b><span>' + escapeHtml(it.note) + '</span></li>';
        }).join('') + '</ol>' +
        '<div class="amend__foot">' + ((L.docSources || {})[d.id]
          ? 'هذا السجل مبني على ما تذكره النسخة المنشورة. أما التعديلات التفصيلية وأرقام القوانين المعدِّلة فتُراجع من الجريدة الرسمية.'
          : 'سجل التعديلات هنا نموذجي للتوضيح فقط. التواريخ وأرقام القوانين الحقيقية تُراجع من الجريدة الرسمية عند الإطلاق.') + '</div>' +
      '</div>';
    }

    var srcInfo = (L.docSources || {})[d.id];
    if (d.meta) {
      var mm = d.meta, cnt = mm.counts || {};
      html += '<div class="srcbox" id="sources">' +
        '<div class="srcbox__head">' +
          '<span class="srcbox__title">مصدر النص والنسخة — ملخص التحقق</span>' +
          '<span class="status-pill status-pill--ok">' + (((cnt.both || 0) + (cnt.ind || 0)) ? 'مقابَل على نسخ منشورة' : 'نص منقول') + '</span>' +
        '</div>' +
        '<dl class="srcbox__meta">' +
          '<div><dt>النسخة</dt><dd>' + escapeHtml(mm.version) + '</dd></div>' +
          '<div><dt>تاريخ التحقق</dt><dd>' + escapeHtml(mm.retrieved) + '</dd></div>' +
          '<div><dt>إجمالي المواد</dt><dd>' + cntAr(mm.total, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</dd></div>' +
          (mm.forceDate ? '<div><dt>السريان</dt><dd>' + escapeHtml(mm.forceDate) + '</dd></div>' : '') +
          (mm.independent ? '<div><dt>استقلال المصادر</dt><dd>' + escapeHtml(mm.independent) + '</dd></div>' : '') +
        '</dl>' +
        '<div class="vsum" style="--vsum-cols:' + (((cnt.ind || 0) ? 1 : 0) + ((cnt.both || 0) ? 1 : 0) + ((cnt.current || 0) ? 1 : 0) + ((cnt.auto || 0) ? 1 : 0) + ((cnt.check || 0) ? 1 : 0)) + '">' +
          ((cnt.ind || 0) ? '<div class="vsum__item vsum__item--both"><b>' + toArabicDigits(cnt.ind || 0) + '</b><span>' + escapeHtml(levelLabel(d, 'ind')) + '</span></div>' : '') +
          ((cnt.both || 0) ? '<div class="vsum__item vsum__item--both"><b>' + toArabicDigits(cnt.both || 0) + '</b><span>' + escapeHtml(levelLabel(d, 'both')) + '</span></div>' : '') +
          ((cnt.current || 0) ? '<div class="vsum__item vsum__item--current"><b>' + toArabicDigits(cnt.current || 0) + '</b><span>' + escapeHtml(levelLabel(d, 'current')) + '</span></div>' : '') +
          ((cnt.auto || 0) ? '<div class="vsum__item vsum__item--auto"><b>' + toArabicDigits(cnt.auto || 0) + '</b><span>' + escapeHtml(levelLabel(d, 'auto')) + '</span></div>' : '') +
          ((cnt.check || 0) ? '<div class="vsum__item vsum__item--check"><b>' + toArabicDigits(cnt.check || 0) + '</b><span>' + escapeHtml(levelLabel(d, 'check')) + '</span></div>' : '') +
        '</div>' +
        '<ul class="vsum__legend">' + (function () {
          var items = [];
          if ((cnt.ind || 0) > 0) items.push('<b>' + escapeHtml(levelLabel(d, 'ind')) + ':</b> نص المادة نقل من النسخة المنشورة، ثم قوبل مادة بمادة على نسخة منشورة عند ناشر مستقل، فلم يظهر أي فرق في المتن.');
          if ((cnt.both || 0) > 0) items.push('<b>' + escapeHtml(levelLabel(d, 'both')) + ':</b> نص المادة نقل من النسخة المنشورة، ثم قوبل مادة بمادة مع ' + escapeHtml((d && d.meta && d.meta.collation && (d.meta.collation.scanLabel || d.meta.collation.label)) || 'نسخة منشورة تانية') + '، فلم يظهر فرق في المتن.');
          if ((cnt.current || 0) > 0) items.push('<b>' + escapeHtml(levelLabel(d, 'current')) + ':</b> نص المادة منقول من نسخة منشورة واحدة، ولم تكتمل مقابلته على نسخة ثانية. ويظل النص منقولًا لا مكتوبًا.');
          if ((cnt.auto || 0) > 0) items.push('<b>' + escapeHtml(levelLabel(d, 'auto')) + ':</b> النص قوبل آليًا والمقابلة لم تكتمل، فيُقرأ مع هذا التنبيه.');
          if ((cnt.check || 0) > 0) items.push('<b>' + escapeHtml(levelLabel(d, 'check')) + ':</b> النص منقول، لكن المقابلة لم تأت مطابقة أو لم تكتمل، فيُقرأ مع هذا التنبيه.');
          return items.map(function (l) { return '<li>' + l + '</li>'; }).join('');
        })() + '</ul>' +
        ((mm.repealed || []).length ? '<div class="srcbox__repealed"><b>مواد ملغاة:</b> ' + mm.repealed.map(function (r) {
          return 'المواد ' + toArabicDigits(r.from) + '–' + toArabicDigits(r.to) + ' — ' + escapeHtml(r.note.slice(0, 180)) + (r.note.length > 180 ? '…' : '');
        }).join(' | ') + '</div>' : '') +
        '<ol class="srcbox__list">' +
          [mm.primary, mm.second, mm.third].filter(Boolean).map(function (so) {
            return '<li><a href="' + so.url + '" target="_blank" rel="noopener">' + escapeHtml(so.name) + '</a></li>';
          }).join('') +
        '</ol>' +
        ((mm.gaps || []).length ? '<p class="srcbox__gaps"><b>مواد غير موجودة في المصدر:</b> ' + mm.gaps.map(escapeHtml).join(' · ') + '</p>' : '') +
        '<p class="srcbox__method">' + escapeHtml(mm.method) + '</p>' +
      '</div>';
    } else if (srcInfo) {
      html += '<div class="srcbox" id="sources">' +
        '<div class="srcbox__head">' +
          '<span class="srcbox__title">' + escapeHtml(srcInfo.title) + '</span>' +
          '<span class="status-pill status-pill--ok">نص منقول</span>' +
          '<span class="chip chip--demo">المواد ' + toArabicDigits(srcInfo.verifiedCount + 1) + '–' + toArabicDigits(srcInfo.totalCount) + ' منها نماذج</span>' +
        '</div>' +
        '<dl class="srcbox__meta">' +
          '<div><dt>النسخة</dt><dd>' + escapeHtml(srcInfo.version) + '</dd></div>' +
          '<div><dt>تاريخ التحقق</dt><dd>' + escapeHtml(srcInfo.retrieved) + '</dd></div>' +
          '<div><dt>المواد المنقولة</dt><dd>' + toArabicDigits(srcInfo.verifiedCount) + ' من ' + toArabicDigits(srcInfo.totalCount) + '</dd></div>' +
        '</dl>' +
        '<ol class="srcbox__list">' + (srcInfo.sources || []).map(function (so) {
          return '<li><a href="' + so.url + '" target="_blank" rel="noopener">' + escapeHtml(so.label) + '</a></li>';
        }).join('') + '</ol>' +
        '<p class="srcbox__method">' + escapeHtml(srcInfo.method) + '</p>' +
      '</div>';
    }

    if (d.meta && d.meta.dupNumbers) {
      html += '<div class="notice notice--inline" id="dupnotice" style="margin:14px 0">' +
        '<div><b>أرقام تحمل أكثر من نص في المصدر.</b> ' +
        'يورد المصدر أكثر من نص تحت ' + toArabicDigits(d.meta.dupNumbers) + ' رقماً في هذا القانون، دون ترقيم فرعي مثبت في النسخة التي بين أيدينا. ' +
        'وفُصل كل نص في مدخل مستقل مرقّم بترتيبه في المصدر، من غير نسبة أي نص إلى ترقيم لم يثبت.</div></div>';
    }
    var chapters = d.chapters || [];
    (d.articles || []).forEach(function (a, i) {
      chapters.forEach(function (ch) { if (ch.at === a.n) html += '<div class="chapter">' + escapeHtml(ch.title) + '</div>'; });
      if (i === 0 && chapters.length && chapters[0].at === 1 && a.n !== 1) html = html;
      var id = a.aid || ('a' + (a.n != null ? a.n : 'x' + i));
      var es = explainState(d, a);
      var amd = null;
      ((d.meta && d.meta.amendments) || []).forEach(function (m) {
        if (!amd && (m.articles || []).indexOf(a.n) >= 0) amd = m;
      });
      var amdChip = '';
      if (amd) {
        var done = (amd.transcribed || []).indexOf(a.n) >= 0;
        amdChip = '<span class="article__amend" title="' + escapeHtml(amd.source || '') + '">' +
          (done ? 'نصها المعدل بالقانون ' : 'عُدلت بالقانون ') + escapeHtml(amd.law) +
          (done ? '' : ' — النص المعروض قبل التعديل') + '</span>';
      }
      html += '<article class="article" id="' + id + '">' +
        '<div class="article__head">' +
          (a.n != null ? '<span class="article__num">' + toArabicDigits(a.n) + '</span>' : '') +
          '<span class="article__label">' + escapeHtml(a.label_dup || a.label || articleLabel(a.n)) + '</span>' +
          amdChip +
          ((a.level === 'check' && String(a.note || '').trim().indexOf('ملغاة') === 0)
            ? '<span class="article__repealed">ملغاة — مش سارية</span>'
            : (a.verified
              ? '<a class="article__verified article__verified--' + (a.level || 'both') + '" href="#sources" title="' +
                  escapeHtml('مستوى التحقق: ' + artLevelLabel(d, a)) +
                '">' + icon('check') + ' ' +
                levelLabel(d, a.level) + '</a>'
              : '<span class="article__demo">نموذج</span>')) +
          '<a class="article__pr" href="' + principlesUrl(d) + '" target="_blank" rel="noopener" title="ابحث عن مبادئ هذه المادة في موقع محكمة النقض (اشتراك)">مبادئ</a>' +
          '<button class="article__copy" data-copy="' + id + '" aria-label="نسخ رابط المادة" title="نسخ رابط المادة">' + icon('link') + '</button>' +
        '</div>' +
        artParas(a) +
        (a.note ? '<div class="article__note">' + escapeHtml(a.note) + '</div>' : '') +
        ((caseTypesFor(d.id, a.n) || []).length ?
          '<div class="art-xref"><span class="art-xref__label">' + icon('gavel') + ' أنواع القضايا</span>' +
          caseTypesFor(d.id, a.n).map(function (ct) {
            return '<a class="xref xref--case" href="cases.html#' + ct.id + '">' + escapeHtml(ct.name) + '</a>';
          }).join('') + '</div>' : '') +
        ((full && es.state === 'none') ? '' : '<div class="explain">' +
          '<div class="explain__head">' +
            (es.state === 'summary'
              ? (a.level !== 'both'
                  ? '<span class="explain__chip explain__chip--warn" title="الشرح مبني على النص المنقول، والنص نفسه لم تكتمل مقابلته">النص لسه تحت المراجعة</span>'
                  : '')
              : '<span class="explain__chip">' + escapeHtml(es.state === 'flagged' ? 'محتاج مراجعة' : 'من غير شرح') + '</span>') +
            '<span class="explain__for">' + escapeHtml(a.label || articleLabel(a.n) || '') + '</span>' +
          '</div>' +
          '<p class="explain__body">' + escapeHtml(es.state === 'summary' ? es.text : (es.state === 'flagged' ? (es.text || 'الشرح موقوف على هذه المادة: معناها يحتاج مراجعة بشرية قبل أي تبسيط.') : 'لا يوجد شرح لهذه المادة.')) + '</p>' +
          ((es.state === 'flagged' && es.summary)
            ? '<p class="explain__body explain__body--after"><b>الشرح:</b> ' + escapeHtml(es.summary) + '</p>'
            : '') +
          (((es.state === 'summary' || (es.state === 'flagged' && es.summary)) && a.level !== 'both')
            ? '<p class="explain__warn">الشرح ده مبني على نص المادة زي ما هو منقول. والنص نفسه لسه ما اتقابلش على نسخة تانية، فارجع لنص المادة فوق قبل الاعتماد عليه.</p>'
            : '') +
        '</div>') +
      '</article>';
    });

    /* Index */
    var idxItems = (d.articles || []).map(function (a, i) {
      var id = a.aid || ('a' + (a.n != null ? a.n : 'x' + i));
      var label = a.label || (articleLabel(a.n) + (a.rep ? ' مكرر' : ''));
      if (full) {
        return '<a class="idx-num idx-num--' + ((a.level === 'check' && String(a.note || '').trim().indexOf('ملغاة') === 0) ? 'repealed' : (a.level || 'both')) + '" href="#' + id + '" data-idx="' + id + '"' +
          ((a.level === 'check' && String(a.note || '').trim().indexOf('ملغاة') === 0) ? ' title="مادة ملغاة" aria-label="مادة ملغاة"' : '') + '>' +
          toArabicDigits(a.n) + ((a.level === 'check' && String(a.note || '').trim().indexOf('ملغاة') === 0) ? '<i class="idx-rep-mark">ملغاة</i>' : '') + '</a>';
      }
      return '<li><a href="#' + id + '" data-idx="' + id + '">' +
        (a.n != null ? '<span class="idx-n">' + toArabicDigits(a.n) + '</span>' : '') +
        escapeHtml(label) + '</a></li>';
    }).join('');
    var repItems = (d.repealedArticles || []).map(function (a) {
      return '<a class="idx-num idx-num--repealed" href="#' + a.aid + '" data-idx="' + a.aid + '">' + toArabicDigits(a.n) + '</a>';
    }).join('');
    var items = full ? '<li class="idx-grid">' + idxItems +
      (repItems ? '<span class="idx-divider">ملغاة</span>' + repItems : '') + '</li>' : idxItems;
    if ((d.repealedArticles || []).length) {
      var rp = d.repealedArticles;
      var repNotes = rp.map(function (a) { return cleanRepealNote(a.note); }).filter(Boolean);
      var prevNote = null;
      rp.forEach(function (a) {
        var cn = cleanRepealNote(a.note);
        a._showNote = !!(cn && cn !== prevNote);
        prevNote = cn || prevNote;
      });
      html += '<section class="rep-block" id="repealed">' +
        '<div class="rep-head">' +
          '<h2>المواد الملغاة</h2>' +
          '<span class="chip chip--repealed">' + cntAr(rp.length, 'مادة ملغاة واحدة', 'مادتان ملغاتان', 'مواد ملغاة', 'مادة ملغاة') + '</span>' +
        '</div>' +
        '<p class="rep-note">' + (rp.some(function (a) { return a.text && a.text.length; })
          ? 'هذه المواد ليست جزءاً من القانون الساري. والنص المعروض هو النص القديم قبل الإلغاء، نقلًا عن الجريدة الرسمية، وسبب الإلغاء وسنته مثبت في المصدر. وتبقى ظاهرة هنا وفي البحث للتوثيق، ولا تُحسب ضمن مواد القانون النافذة.'
          : 'هذه المواد ليست جزءاً من القانون الساري، ونصها القديم غير متاح من مصدر موثّق عندنا، فلم يُكتب. وأرقامها وسبب إلغائها مثبتة في المصدر، وتبقى ظاهرة للتوثيق، ولا تُحسب ضمن مواد القانون النافذة.') + '</p>' +

        rp.map(function (a) {
          return '<article class="article article--repealed" id="' + a.aid + '">' +
            '<div class="article__head">' +
              '<span class="article__num">' + toArabicDigits(a.n) + '</span>' +
              '<span class="article__label">' + escapeHtml(a.label || articleLabel(a.n)) + '</span>' +
              '<span class="article__repealed">ملغاة</span>' +
              '<button class="article__copy" data-copy="' + a.aid + '" aria-label="نسخ رابط المادة">' + icon('link') + '</button>' +
            '</div>' +
            (a.text && a.text.length
              ? artParas(a)
              : '<p class="rep-missing">النص الأصلي لهذه المادة غير متاح من مصدر موثّق، فلا يُكتب. والإلغاء نفسه مثبت في المصدر.</p>') +
            (a._showNote ? '<div class="article__repealnote"><b>سبب الإلغاء:</b> ' + escapeHtml(cleanRepealNote(a.note)) + '</div>' : '') +
          '</article>';
        }).join('') +
      '</section>';
    }

    body.innerHTML = html;

    var idx = document.getElementById('index-list');
    if (idx) idx.innerHTML = items;
    var sheetIdx = document.getElementById('sheet-list');
    if (sheetIdx) sheetIdx.innerHTML = items;

    /* Deep link to an article */
    if (location.hash) {
      var target = null;
      try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { target = null; }
      if (target) setTimeout(function () { target.scrollIntoView({ block: 'start' }); }, 60);
    }

    /* Prev / next */
    var pos = L.documents.indexOf(d);
    var prev = L.documents[pos - 1], next = L.documents[pos + 1];
    var nav = document.getElementById('doc-nav');
    if (nav) {
      nav.innerHTML =
        (next ? '<a href="document.html?id=' + next.id + '"><small>التالي</small><strong>' + escapeHtml(next.title) + '</strong></a>' : '') +
        (prev ? '<a href="document.html?id=' + prev.id + '"><small>السابق</small><strong>' + escapeHtml(prev.title) + '</strong></a>' : '');
    }

    /* Active index item on scroll */
    var links = Array.prototype.slice.call(document.querySelectorAll('[data-idx]'));
    var arts = Array.prototype.slice.call(document.querySelectorAll('.article'));
    if ('IntersectionObserver' in window && arts.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('data-idx') === e.target.id); });
        });
      }, { rootMargin: '-72px 0px -70% 0px', threshold: 0 });
      arts.forEach(function (a) { io.observe(a); });
    }

    /* Reading progress */
    var bar = document.getElementById('progress-bar');
    if (bar) {
      var onScroll = function () {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
      };
      document.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    /* Buttons */
    Array.prototype.forEach.call(document.querySelectorAll('.seg__btn'), function (b) {
      b.addEventListener('click', function () {
        var view = b.getAttribute('data-view');
        Array.prototype.forEach.call(document.querySelectorAll('.seg__btn'), function (x) {
          x.classList.toggle('is-on', x === b);
        });
        document.body.classList.toggle('text-only', view === 'text');
      });
    });

    document.getElementById('btn-print').addEventListener('click', function () { window.print(); });
    document.getElementById('btn-copy-doc').addEventListener('click', function () {
      copy(location.href.split('#')[0], 'تم نسخ رابط المستند');
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-copy]');
      if (!t) return;
      copy(location.href.split('#')[0] + '#' + t.getAttribute('data-copy'), 'تم نسخ رابط المادة');
    });
  }

  function copy(text, msg) {
    var done = function () { toast(msg); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('انسخ الرابط من شريط العنوان'); }
      document.body.removeChild(ta);
    }
  }

  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.style.cssText = 'position:fixed;bottom:22px;inset-inline-start:50%;transform:translateX(50%);' +
        'background:#132029;color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;z-index:120;' +
        'box-shadow:0 8px 24px -8px rgba(0,0,0,.5);opacity:0;transition:opacity .2s';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.style.opacity = '0'; }, 2000);
  }

  function renderSearch() {
    var params = new URLSearchParams(location.search);
    var q = (params.get('q') || '').trim();
    var catId = params.get('cat') || '';
    var scope = params.get('scope') || 'all';
    var input = document.getElementById('search-input');
    if (input) input.value = q;

    var base = 'search.html?q=' + encodeURIComponent(q);
    var scopes = [
      { id: 'all', name: 'كل المكتبة' },
      { id: 'art', name: 'برقم المادة' },
      { id: 'principle', name: 'بالمبدأ أو نوع القضية' },
      { id: 'meaning', name: 'بالمعنى (جملة كاملة)' }
    ];
    var scopeEl = document.getElementById('scope-filters');
    if (scopeEl) {
      scopeEl.innerHTML = scopes.map(function (s) {
        return '<a class="filter' + (scope === s.id ? ' is-on' : '') + '" href="' + base +
          '&scope=' + s.id + (catId ? '&cat=' + catId : '') + '">' + s.name + '</a>';
      }).join('');
    }

    var artNum0 = articleQuery(q);
    var artMode = (scope === 'art' || (artNum0 && scope === 'all'));
    var artNumRaw = artNum0 || ((q.match(/[0-9٠-٩]+/) || [''])[0] || '').replace(/[^0-9٠-٩]/g, '');
    var artNumNorm = toAsciiDigits(artNumRaw);
    var filters = document.getElementById('filters');
    if (filters && scope === 'principle') { filters.innerHTML = ''; filters.style.display = 'none'; }
    if (filters && scope !== 'principle') {
      filters.style.display = '';
      var counts = {}, allCount = 0;
      if (!q) {
        (L.documents || []).forEach(function (d) { counts[d.cat] = (counts[d.cat] || 0) + 1; });
        allCount = (L.documents || []).length;
      } else if (artMode && artNumNorm) {
        var ah = articleHits(artNumNorm, '');
        allCount = ah.length;
        ah.forEach(function (h) { counts[h.doc.cat] = (counts[h.doc.cat] || 0) + 1; });
      } else {
        searchAll(q, '').forEach(function (r) { counts[r.doc.cat] = (counts[r.doc.cat] || 0) + 1; });
        allCount = searchAll(q, '').length;
      }
      var allHref = q ? (base + '&scope=' + scope) : 'laws.html#laws';
      var chips = '<a class="filter' + (catId ? '' : ' is-on') + '" href="' + allHref + '">الكل <b>' + toArabicDigits(allCount) + '</b></a>';
      chips += L.categories.filter(function (c) {
        if (c.id === 'books' || c.id === 'memos') return false;
        return (L.documents || []).some(function (d) { return d.cat === c.id; });
      }).map(function (c) {
        return '<a class="filter' + (catId === c.id ? ' is-on' : '') + '" href="' + base +
          '&scope=' + scope + '&cat=' + c.id + '">' + escapeHtml(c.short) +
          ' <b>' + toArabicDigits(counts[c.id] || 0) + '</b></a>';
      }).join('');
      filters.innerHTML = chips;
    }

    var headEl = document.getElementById('results-head');
    var listEl = document.getElementById('results');
    var artNum = articleQuery(q);

    if (!q) {
      if (catId) {
        var ccat = cat(catId);
        var inCat = (L.documents || []).filter(function (d) { return d.cat === catId; });
        inCat.sort(function (a, b) { return String(a.title).localeCompare(String(b.title), 'ar'); });
        headEl.innerHTML = '<h1>' + escapeHtml(ccat.name) + '</h1><p>' +
          cntAr(inCat.length, 'مستند واحد', 'مستندان', 'مستندات', 'مستنداً') + ' في القسم ده. اكتب كلمة أو رقم مادة أعلاه لتضييق النتيجة.</p>';
        if (!inCat.length) {
          listEl.innerHTML = '<div class="empty">' + icon('search') +
            '<h2>لا توجد مستندات في هذا القسم</h2><p>جرّب قسمًا آخر من عوامل التصفية أعلاه.</p></div>';
          return;
        }
        listEl.innerHTML = '<div class="docs">' + inCat.map(docRow).join('') + '</div>';
        return;
      }
      headEl.innerHTML = '<h1>ابحث في المكتبة</h1><p>ابحث باسم قانون، برقم مادة، بكلمة من النص، أو بمبدأ قانوني.</p>';
      listEl.innerHTML = '<div class="empty">' + icon('search') +
        '<h2>ابدأ بكلمة أو رقم</h2><p>مثال: «القانون المدني»، «مادة ٥»، «عقد العمل»، «نفقة». وللبحث بالمعنى اكتب جملة كاملة مثل: «فسخ عقد الإيجار لعدم سداد الأجرة»، ثم اختر «بالمعنى».</p></div>';
      return;
    }

    /* وضع البحث برقم المادة */
    if (artMode) {
      var num = artNumNorm;
      if (!num) {
        headEl.innerHTML = '<h1>ابحث برقم المادة</h1>';
        listEl.innerHTML = '<div class="empty">' + icon('search') + '<h2>اكتب رقم المادة</h2><p>مثال: «مادة ٥» أو «مادة ١٢».</p></div>';
        return;
      }
      var hits = articleHits(num, catId);
      headEl.innerHTML = '<h1>المادة رقم ' + toArabicDigits(num) + '</h1><p>' + cntAr(hits.length, 'نتيجة واحدة', 'نتيجتان', 'نتائج', 'نتيجة') +
        ' في ' + cntAr((L.documents || []).length, 'مستند واحد', 'مستندان', 'مستندات', 'مستنداً') + (catId ? ' داخل ' + escapeHtml(cat(catId).name) : '') + '</p>';
      if (!hits.length) {
        listEl.innerHTML = '<div class="empty">' + icon('search') + '<h2>لا توجد مادة بهذا الرقم</h2><p>هذا الرقم غير موجود في القوانين المحمّلة. جرّب رقمًا آخر، أو ابحث بالكلمة.</p></div>';
        return;
      }
      listEl.innerHTML = hits.map(function (h) {
        var c = cat(h.doc.cat);
        var isRep = !!h.repealed;
        var body = (h.art.text || []).join(' ');
        return '<a class="result' + (isRep ? ' result--repealed' : '') + '" href="document.html?id=' + encodeURIComponent(h.doc.id) + '#' + (h.art.aid || ('a' + h.art.n)) + '">' +
          '<div class="result__top"><span class="chip chip--ghost">' + escapeHtml(c.short) + '</span>' +
            ((h.doc.meta && h.doc.meta.status) ? '<span class="chip ' + (/ملغى|مؤجل/.test(h.doc.meta.status) ? 'chip--repealed' : 'chip--ok') + '">' + escapeHtml(h.doc.meta.status) + '</span>' : '') +
            '<span class="chip chip--gold">مادة ' + toArabicDigits(h.art.n) + '</span>' +
            (isRep
              ? '<span class="chip chip--repealed">ملغاة</span>'
              : (h.art.verified ? '<span class="chip chip--ok">' + levelLabel(h.doc, h.art.level) + '</span>' : '')) +
          '</div>' +
          '<h2>' + escapeHtml(h.doc.title) + '</h2>' +
          ((h.doc.meta && h.doc.meta.notice) ? '<p class="law-notice law-notice--sm">' + escapeHtml(h.doc.meta.notice) + '</p>' : '') +
          '<p class="result__snippet">' + (body ? escapeHtml(body) : '<i>النص الأصلي لهذه المادة غير متاح من مصدر موثّق، لكن الإلغاء مثبت.</i>') + '</p>' +
          '<div class="result__foot"><span>' + (isRep ? 'مادة ملغاة — ليست جزءًا من القانون الساري' : 'الشرح: ' + escapeHtml(explainLabel(h.doc))) + '</span><span class="go">افتح المادة ←</span></div>' +
        '</a>';
      }).join('');
      return;
    }

    /* وضع البحث بالمبدأ أو نوع القضية */
    if (scope === 'principle') {
      var pts = principleHits(q, catId);
      headEl.innerHTML = '<h1>مبادئ وأنواع قضايا عن «' + escapeHtml(q) + '»</h1><p>' + toArabicDigits(pts.length) + ' نوع قضية مرتبط</p>';
      if (!pts.length) {
        listEl.innerHTML = '<div class="empty">' + icon('gavel') + '<h2>لا يوجد مبدأ مطابق</h2><p>جرّب: «تعويض»، «فصل»، «نفقة»، «إخلاء»، «شيك»، «قرار إداري».</p></div>';
        return;
      }
      listEl.innerHTML = pts.map(function (ct) {
        var b = branch(ct.branch);
        return '<a class="result" href="cases.html#' + ct.id + '">' +
          '<div class="result__top"><span class="branch-tag">' + escapeHtml(b.short) + '</span><span class="chip chip--demo">نموذج</span></div>' +
          '<h2>' + escapeHtml(ct.name) + '</h2>' +
          '<p class="result__snippet">' + escapeHtml(ct.desc) + '</p>' +
          '<div class="result__foot"><span>' + cntAr((ct.docs || []).length, 'مادة مرتبطة واحدة', 'مادتان مرتبطتان', 'مواد مرتبطة', 'مادة مرتبطة') + '</span><span class="go">افتح نوع القضية ←</span></div>' +
        '</a>';
      }).join('');
      return;
    }

    if (scope === 'meaning') {
      var mres = meaningSearch(q, catId);
      headEl.innerHTML = '<h1>البحث بالمعنى: «' + escapeHtml(q) + '»</h1>' +
        '<p>' + cntAr(mres.length, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + ' أقرب إلى معنى ما كتبت، ومعها شرحها وما يقابلها من الصيغ.</p>';
      if (!mres.length) {
        listEl.innerHTML = '<div class="empty">' + icon('search') +
          '<h2>لم أجد مادة قريبة</h2><p>جرّب جملة أقصر، أو كلمة واحدة من الموضوع، أو ابحث برقم المادة.</p></div>';
        return;
      }
      listEl.innerHTML = mres.map(function (r) {
        var d = r.doc, a = r.art;
        var body = (a.text || []).join(' ');
        var short = body.length > 320 ? body.slice(0, 320) + '…' : body;
        var fms = formsFor(d.id, a.n);
        var id = a.aid || ('a' + a.n);
        return '<div class="result result--plain">' +
          '<div class="result__top">' +
            '<span class="chip chip--ghost">' + escapeHtml(lawShort(d.id)) + '</span>' +
            '<span class="chip chip--gold">مادة ' + toArabicDigits(a.n) + '</span>' +
            (a.level && a.level !== 'repealed' ? '<span class="chip chip--ok">' + escapeHtml(levelLabel(d, a.level)) + '</span>' : '') +
          '</div>' +
          '<p class="result__snippet">' + escapeHtml(short) + '</p>' +
          (r.ex ? '<div class="explain" style="margin-top:8px"><div class="explain__head"><span class="explain__for">شرح المادة</span></div><p class="explain__body">' + escapeHtml(r.ex.length > 300 ? r.ex.slice(0, 300) + '…' : r.ex) + '</p></div>' : '') +
          (fms.length ? '<div class="xrefs"><span class="xrefs__label">صيغ تستند إلى هذه المادة</span>' +
            fms.map(function (f) { return '<a class="xref xref--alt" href="forms.html#' + f.id + '">' + escapeHtml(f.title) + '</a>'; }).join('') + '</div>' : '') +
          '<div class="result__foot"><a class="xref" href="document.html?id=' + encodeURIComponent(d.id) + '#' + id + '">النص الكامل ←</a>' +
            '<span class="go">' + escapeHtml((r.why || []).join(' · ')) + '</span></div>' +
        '</div>';
      }).join('');
      return;
    }

    var results = searchAll(q, catId);
    headEl.innerHTML = '<h1>نتائج البحث عن «' + escapeHtml(q) + '»</h1>' +
      '<p>' + cntAr(results.length, 'مستند واحد', 'مستندان', 'مستندات', 'مستنداً') +
      (catId ? ' في ' + escapeHtml(cat(catId).name) : '') + '</p>';

    if (!results.length) {
      listEl.innerHTML = '<div class="empty">' + icon('search') +
        '<h2>لا توجد نتائج مطابقة</h2><p>جرّب كلمة أقصر، أو ابحث برقم المادة، أو بالمبدأ.</p></div>';
      return;
    }

    listEl.innerHTML = results.map(function (r) {
      var d = r.doc, c = cat(d.cat);
      var amd = (L.amendments || {})[d.id];
      return '<a class="result" href="document.html?id=' + encodeURIComponent(d.id) + '">' +
        '<div class="result__top">' +
          '<span class="chip chip--ghost">' + escapeHtml(c.short) + '</span>' +
          ((d.meta || (L.docSources || {})[d.id]) ? '' : '') +
          ((d.meta && d.meta.status) ? '<span class="chip ' + (/ملغى|مؤجل/.test(d.meta.status) ? 'chip--repealed' : 'chip--ok') + '">' + escapeHtml(d.meta.status) + '</span>' : '') +
          (amd ? '<span class="status-pill status-pill--' + (amd.status === 'معدّل' ? 'mod' : 'ok') + '">' + escapeHtml(amd.status) + '</span>' : '') +
        '</div>' +
        '<h2>' + highlight(d.title, q) + ' <span class="sub">' + highlight(d.subtitle || '', q) + '</span></h2>' +
        ((d.meta && d.meta.notice) ? '<p class="law-notice law-notice--sm">' + escapeHtml(d.meta.notice) + '</p>' : '') +
        '<p class="result__snippet">' + highlight(r.snippet, q) + '</p>' +
        '<div class="result__foot">' +
          '<span>' + cntAr((d.articles || []).length, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</span>' +
          (r.hits ? '<span>' + cntAr(r.hits, 'تطابق واحد', 'تطابقان', 'تطابقات', 'تطابقاً') + ' داخل النصوص</span>' : '') +
          '<span class="go">فتح المستند ←</span>' +
        '</div>' +
      '</a>';
    }).join('');
  }

  /* ---------------- Books layer ---------------- */
  function renderBooks() {
    var params = new URLSearchParams(location.search);
    var subject = params.get('subject') || '';
    var list = document.getElementById('book-list');
    var filters = document.getElementById('book-filters');
    if (!list) return;

    var books = (L.books || []).filter(function (b) { return !subject || b.subject === subject; });

    if (filters) {
      filters.innerHTML = '<a class="filter' + (subject ? '' : ' is-on') + '" href="books.html">الكل <b>' +
        toArabicDigits((L.books || []).length) + '</b></a>' +
        (L.bookSubjects || []).map(function (sj) {
          var n = (L.books || []).filter(function (b) { return b.subject === sj.id; }).length;
          if (!n && subject !== sj.id) return '';
          return '<a class="filter' + (subject === sj.id ? ' is-on' : '') + '" href="books.html?subject=' +
            sj.id + '">' + escapeHtml(sj.name) + ' <b>' + toArabicDigits(n) + '</b></a>';
        }).join('');
    }

    if (!books.length) {
      list.innerHTML = '<div class="empty">' + icon('books') +
        '<h2>لا توجد كتب في هذا الموضوع</h2><p>جرّب موضوعًا آخر.</p></div>';
      return;
    }

    list.innerHTML = books.map(bookCard).join('');
  }

  function bookCard(b) {
      var meta = ['<span>المؤلف: ' + escapeHtml(b.author) + '</span>'];
      if (b.publisher) meta.push('<span>الناشر: ' + escapeHtml(b.publisher) + '</span>');
      if (b.year && b.year !== '—') meta.push('<span>سنة النشر: ' + escapeHtml(b.year) + '</span>');
      if (b.pages) meta.push('<span>' + escapeHtml(b.pages) + ' صفحة</span>');
      var link = b.url ? '<a class="book__link" href="' + escapeHtml(b.url) +
        '" target="_blank" rel="noopener noreferrer">' + escapeHtml(b.urlLabel || 'صفحة الكتاب عند الناشر') + '</a>' : '';
      var dl = (b.downloads || []).map(function (d) {
        return '<div class="book__dl">' +
          '<a class="book__dl-btn" href="' + escapeHtml(d.file) + '" download>' +
            icon('download') + '<span>' + escapeHtml(d.label) + '</span></a>' +
          '<div class="book__dl-meta">' +
            '<span>' + escapeHtml(d.pages) + '</span>' +
            '<span>' + escapeHtml(d.size) + '</span>' +
            (d.source ? '<a href="' + escapeHtml(d.source) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(d.sourceLabel || 'المصدر') + '</a>' : '') +
          '</div>' +
          (d.note ? '<p class="book__dl-note">' + escapeHtml(d.note) + '</p>' : '') +
        '</div>';
      }).join('');
      return '<article class="book">' +
        '<div class="book__cover" aria-hidden="true">' + icon('books') + '</div>' +
        '<div class="book__body">' +
          '<div class="book__top">' +
            '<span class="chip chip--ghost">' + escapeHtml(b.subjectName) + '</span>' +
            '<span class="status status--' + escapeHtml(b.status) + '">' + escapeHtml(b.statusName) + '</span>' +
          '</div>' +
          '<h2 class="book__title">' + escapeHtml(b.title) + '</h2>' +
          '<div class="book__meta">' + meta.join('') + '</div>' +
          '<p class="book__note">' + escapeHtml(b.note) + '</p>' +
          ((b.toc && b.toc.length) ? '<details class="book__toc">' +
            '<summary>الفهرس — ' + cntAr(b.toc.length, 'باب واحد', 'بابان', 'أبواب', 'باباً') + '</summary>' +
            '<ol>' + b.toc.map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join('') + '</ol>' +
          '</details>' : '') +
          (dl ? '<div class="book__dls">' + dl + '</div>' : '') +
          (link ? '<div class="book__foot">' + link + '</div>' : '') +
        '</div>' +
      '</article>';
  }

  /* ---------------- Memos & practice cases ---------------- */
  function renderMemos() {
    var params = new URLSearchParams(location.search);
    var kind = params.get('kind') || '';
    var list = document.getElementById('memo-list');
    var filters = document.getElementById('memo-filters');
    if (!list) return;

    var all = L.memos || [];
    var items = all.filter(function (m) { return !kind || m.kind === kind; });

    if (filters) {
      var kinds = [
        { id: '', name: 'الكل' },
        { id: 'memo', name: 'مذكرات نموذجية' },
        { id: 'case', name: 'قضايا افتراضية' }
      ];
      filters.innerHTML = kinds.map(function (k) {
        var n = k.id ? all.filter(function (m) { return m.kind === k.id; }).length : all.length;
        return '<a class="filter' + (kind === k.id ? ' is-on' : '') + '" href="memos.html' +
          (k.id ? '?kind=' + k.id : '') + '">' + k.name + ' <b>' + toArabicDigits(n) + '</b></a>';
      }).join('');
    }

    if (!items.length) {
      list.innerHTML = '<div class="empty">' + icon('memo') + '<h2>لا يوجد شيء هنا</h2><p>جرّب نوعًا آخر.</p></div>';
      return;
    }

    list.innerHTML = items.map(memoCard).join('');
  }

  function memoCard(m) {
    var isCase = m.kind === 'case';
    var blocks = (m.blocks || []).map(function (b) {
      return '<div class="memo__block"><h4>' + escapeHtml(b.h) + '</h4><p>' + escapeHtml(b.t) + '</p></div>';
    }).join('');
    var qs = (m.questions || []).length
      ? '<div class="memo__qs"><h4>أسئلة تتدرب عليها</h4><ol>' +
        m.questions.map(function (q) { return '<li>' + escapeHtml(q) + '</li>'; }).join('') + '</ol></div>'
      : '';
    return '<article class="memo' + (isCase ? ' memo--case' : '') + '">' +
      '<div class="memo__top">' +
        '<span class="memo__kind">' + icon(isCase ? 'search' : 'memo') + (isCase ? 'قضية افتراضية' : 'مذكرة نموذجية') + '</span>' +
        '<span class="chip chip--ghost">' + escapeHtml(m.subject) + '</span>' +
        '<span class="chip chip--ghost">' + escapeHtml(m.level) + '</span>' +
        '' +
      '</div>' +
      '<h2 class="memo__title">' + escapeHtml(m.title) + '</h2>' +
      '<p class="memo__sum">' + escapeHtml(m.summary) + '</p>' +
      '<details class="memo__body">' +
        '<summary>' + (isCase ? 'افتح السيناريو والأسئلة' : 'افتح الهيكل والبنود') + '</summary>' +
        blocks + qs +
      '</details>' +
    '</article>';
  }


  /* ---------------- فهرس الموضوعات: مواد حقيقية تذكر موضوع المدخل ---------------- */
  function lawShort(id) {
    var D = window.LAW_DATA || {};
    var t = ((D[id] || {}).meta || {}).title || ((window.DOC_TITLES || {})[id] || {}).title || id;
    return t.split('—')[0].trim();
  }

  /* ---------------- Branches, cases, forms, procedures, students ---------------- */
  function branch(id) { return (L.branches || []).filter(function (b) { return b.id === id; })[0] || { name: id, short: id, icon: 'doc' }; }
  function docById(id) {
    var d = (L.documents || []).filter(function (x) { return x.id === id; })[0];
    if (d) return d;
    var T = (window.DOC_TITLES || {})[id];
    return T ? { id: id, title: T.title, cat: T.cat, short: T.short } : null;
  }
  function formById(id) { return ((window.FORMS || L.forms) || []).filter(function (f) { return f.id === id; })[0]; }
  function procById(id) { return (L.procedures || []).filter(function (p) { return p.id === id; })[0]; }

  function branchChips(el, active, base, counts) {
    if (!el) return;
    var html = '<a class="filter' + (active ? '' : ' is-on') + '" href="' + base + '">الكل <b>' +
      toArabicDigits(Object.keys(counts).reduce(function (t, k) { return t + counts[k]; }, 0)) + '</b></a>';
    html += (L.branches || []).map(function (b) {
      return '<a class="filter' + (active === b.id ? ' is-on' : '') + '" href="' + base + '?branch=' + b.id + '">' +
        escapeHtml(b.short) + ' <b>' + toArabicDigits(counts[b.id] || 0) + '</b></a>';
    }).join('');
    el.innerHTML = html;
  }

  function renderCases() {
    var params = new URLSearchParams(location.search);
    var bId = params.get('branch') || '';
    var list = document.getElementById('case-list');
    if (!list) return;
    var all = L.caseTypes || [];
    var counts = {};
    all.forEach(function (c) { counts[c.branch] = (counts[c.branch] || 0) + 1; });
    branchChips(document.getElementById('case-filters'), bId, 'cases.html', counts);

    var items = all.filter(function (c) { return !bId || c.branch === bId; });
    list.innerHTML = items.map(function (c) {
      var b = branch(c.branch);
      var laws = (c.docs || []).map(function (x) {
        var d = docById(x.doc);
        if (!d) return '';
        return '<a class="xref" href="document.html?id=' + encodeURIComponent(x.doc) + artHref(x.doc, x.art) + '">' +
          escapeHtml(d.title) + ' — م ' + toArabicDigits(x.art) + '</a>';
      }).join('');
      var forms = (c.forms || []).map(function (f) {
        var fm = formById(f);
        return fm ? '<a class="xref xref--alt" href="forms.html#' + f + '">' + escapeHtml(fm.title) + '</a>' : '';
      }).join('');
      var p = procById(c.procedure);
      return '<article class="case-card" id="' + c.id + '">' +
        '<div class="case-card__top">' +
          '<span class="branch-tag">' + escapeHtml(b.short) + '</span>' +
          '<span class="chip chip--ghost">' + escapeHtml(c.level) + '</span>' +
          '' +
        '</div>' +
        '<h2 class="case-card__title">' + escapeHtml(c.name) + '</h2>' +
        '<p class="case-card__desc">' + escapeHtml(c.desc) + '</p>' +
        '<div class="xrefs"><span class="xrefs__label">المواد المرتبطة</span>' + laws + '</div>' +
        '<div class="xrefs"><span class="xrefs__label">الصيغ المناسبة</span>' + forms + '</div>' +
        (p ? '<div class="xrefs"><span class="xrefs__label">الإجراء</span><a class="xref xref--proc" href="procedures.html#' + p.id + '">' + escapeHtml(p.title) + '</a></div>' : '') +
        '<ul class="case-card__tips">' + (c.tips || []).map(function (t) { return '<li>' + escapeHtml(t) + '</li>'; }).join('') + '</ul>' +
      '</article>';
    }).join('');
  }

  function renderDirectory() {
    var D = window.DIRECTORY || null;
    var host = document.getElementById('dir-sections');
    if (!host || !D) return;
    var cov = document.getElementById('dir-coverage');
    if (cov && D.coverage) {
      var cItems = (D.courts && D.courts.items) || [];
      var cGovs = {};
      cItems.forEach(function (c) { cGovs[c.gov] = 1; });
      cov.textContent = D.coverage
        .replace('{courts}', cntAr(cItems.length, 'محكمة واحدة', 'محكمتان', 'محاكم', 'محكمة') +
          ' في ' + cntAr(Object.keys(cGovs).length, 'محافظة واحدة', 'محافظتين', 'محافظات', 'محافظة'))
        .replace('{outlets}', cntAr((D.notary && D.notary.total) || 0, 'منفذ واحد', 'منفذان', 'منافذ', 'منفذاً'));
    }
    host.innerHTML = (D.sections || []).map(function (sec) {
      return '<h2 class="about-h2" style="margin-top:22px">' + escapeHtml(sec.title) + '</h2>' +
        '<p class="doc-sub">' + escapeHtml(sec.sub || '') + '</p>' +
        '<div class="docs">' + (sec.items || []).map(function (it) {
          return '<article class="card" style="margin-bottom:12px">' +
            '<div class="form-card__top" style="margin-bottom:8px"><span class="chip chip--ghost">' + escapeHtml(it.kind || '') + '</span></div>' +
            '<h3 style="margin:0 0 6px;font-size:17px">' + escapeHtml(it.name) + '</h3>' +
            '<p class="cat-note" style="margin:0 0 10px">' + escapeHtml(it.what || '') + '</p>' +
            (it.note ? '<p class="cat-note" style="margin:0 0 10px">' + escapeHtml(it.note) + '</p>' : '') +
            '<div class="form-tools">' +
              '<a class="btn btn--ghost btn--sm" href="' + escapeHtml(it.url) + '" target="_blank" rel="noopener">' + escapeHtml(it.urlLabel || 'الموقع الرسمي') + '</a>' +
              ((it.source && it.source !== it.url) ? '<a class="btn btn--ghost btn--sm" href="' + escapeHtml(it.source) + '" target="_blank" rel="noopener">' + escapeHtml(it.sourceLabel || 'المصدر') + '</a>' : '') +
            '</div></article>';
        }).join('') + '</div>';
    }).join('') +
    renderCourts(D) +
    renderNotary(D) +
    renderNotary2021(D) +
    renderNotaryPost(D);
  }

  function renderNotaryPost(D) {
    var N = D.notaryPost;
    if (!N || !(N.items || []).length) return '';
    var groups = {};
    (N.items || []).forEach(function (o) { (groups[o.gov] = groups[o.gov] || []).push(o); });
    var govs = Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length || a.localeCompare(b, 'ar'); });
    return '<h2 class="about-h2" style="margin-top:30px">' + escapeHtml(N.title) + '</h2>' +
      '<p class="doc-sub">' + escapeHtml(N.intro || '') + '</p>' +
      '<p class="cat-note" style="margin-bottom:12px">' +
        cntAr(N.items.length, 'منفذ بريدي واحد', 'منفذان بريديان', 'منافذ بريدية', 'منفذاً بريدياً') + ' في ' +
        cntAr(govs.length, 'محافظة واحدة', 'محافظتين', 'محافظات', 'محافظة') + '، منقولة من الكتيب كما هي. ' +
        '<a href="' + escapeHtml(N.sourceUrl) + '" target="_blank" rel="noopener">افتح نسخة الكتيب (PDF) ←</a>' +
      '</p>' +
      (N.pagesNote ? '<p class="cat-note" style="margin-bottom:12px">' + escapeHtml(N.pagesNote) + '</p>' : '') +
      govs.map(function (g) {
        return '<details class="card" style="margin-bottom:10px">' +
          '<summary style="cursor:pointer;font-weight:700;font-size:16px">' + escapeHtml(g) +
            ' <span class="chip chip--ghost">' + cntAr(groups[g].length, 'منفذ واحد', 'منفذان', 'منافذ', 'منفذاً') + '</span>' +
            ' <span class="chip chip--ghost">٢٠٢١</span></summary>' +
          '<div style="margin-top:10px">' + groups[g].map(function (o) {
            return '<article style="border-top:1px solid var(--line);padding:10px 0">' +
              '<h3 style="margin:0 0 4px;font-size:15.5px">' + escapeHtml(o.name) +
                ' <span class="chip chip--ghost" style="font-weight:400">م ' + toArabicDigits(o.no || '') + '</span></h3>' +
              (o.address ? '<p class="cat-note" style="margin:0">' + escapeHtml(o.address) + '</p>' : '') +
              '</article>';
          }).join('') + '</div></details>';
      }).join('');
  }

  function renderNotary2021(D) {
    var N = D.notary2021;
    if (!N || !(N.items || []).length) return '';
    var groups = {};
    (N.items || []).forEach(function (o) { (groups[o.gov] = groups[o.gov] || []).push(o); });
    var govs = Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length || a.localeCompare(b, 'ar'); });
    return '<h2 class="about-h2" style="margin-top:30px">' + escapeHtml(N.title) + '</h2>' +
      '<p class="doc-sub">' + escapeHtml(N.intro || '') + '</p>' +
      '<p class="cat-note" style="margin-bottom:12px">' +
        cntAr(N.total, 'مقر واحد', 'مقران', 'مقار', 'مقراً') + ' في ' +
        cntAr(govs.length, 'محافظة واحدة', 'محافظتين', 'محافظات', 'محافظة') + '، منقولة من الكتيب كما هي. ' +
        '<a href="' + escapeHtml(N.sourceUrl) + '" target="_blank" rel="noopener">افتح نسخة الكتيب (PDF) ←</a>' +
      '</p>' +
      '<p class="cat-note" style="margin-bottom:12px">' + escapeHtml(N.source) +
        '. والأصل منشور على موقع وزارة التخطيط والتعاون الدولي (mpbs.gov.eg) في قسم التقارير والأبحاث.</p>' +
      govs.map(function (g) {
        return '<details class="card" style="margin-bottom:10px">' +
          '<summary style="cursor:pointer;font-weight:700;font-size:16px">' + escapeHtml(g) +
            ' <span class="chip chip--ghost">' + cntAr(groups[g].length, 'مقر واحد', 'مقران', 'مقار', 'مقراً') + '</span>' +
            ' <span class="chip chip--ghost">٢٠٢١</span></summary>' +
          '<div style="margin-top:10px">' + groups[g].map(function (o) {
            return '<article style="border-top:1px solid var(--line);padding:10px 0">' +
              '<h3 style="margin:0 0 4px;font-size:15.5px">' + escapeHtml(o.name) + '</h3>' +
              (o.address ? '<p class="cat-note" style="margin:0">' + escapeHtml(o.address) + '</p>' : '') +
              '</article>';
          }).join('') + '</div></details>';
      }).join('');
  }

  function renderNotary(D) {
    var N = D.notary;
    if (!N || !(N.items || []).length) return '';
    var groups = {};
    (N.items || []).forEach(function (o) { (groups[o.gov] = groups[o.gov] || []).push(o); });
    var govs = Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length || a.localeCompare(b, 'ar'); });
    return '<h2 class="about-h2" style="margin-top:30px">' + escapeHtml(N.title) + '</h2>' +
      '<p class="doc-sub">' + escapeHtml(N.intro || '') + '</p>' +
      '<p class="cat-note" style="margin-bottom:12px">' +
        cntAr(N.total, 'منفذ واحد', 'منفذان', 'منافذ', 'منفذاً') + ' في ' +
        cntAr(govs.length, 'محافظة واحدة', 'محافظتين', 'محافظات', 'محافظة') + ' كما تنشرها البوابة' +
        (N.closed ? '، ومنها ' + toArabicDigits(N.closed) + ' يذكر المصدر نفسه أنه أُغلق' : '') +
        (N.noMap ? '، ومنها ' + toArabicDigits(N.noMap) + ' بلا رابط خريطة لأن إحداثياتها المنشورة لا تقع في موضعها الصحيح' : '') + '. ' +
        '<a href="' + escapeHtml(N.sourceUrl) + '" target="_blank" rel="noopener">' + escapeHtml(N.source) + ' ←</a>' +
      '</p>' +
      govs.map(function (g) {
        return '<details class="card" style="margin-bottom:10px">' +
          '<summary style="cursor:pointer;font-weight:700;font-size:16px">' + escapeHtml(g) +
            ' <span class="chip chip--ghost">' + cntAr(groups[g].length, 'منفذ واحد', 'منفذان', 'منافذ', 'منفذاً') + '</span></summary>' +
          '<div style="margin-top:10px">' + groups[g].map(function (o) {
            var map = (o.lat && o.lon) ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(o.lat + ',' + o.lon) : '';
            return '<article style="border-top:1px solid var(--line);padding:10px 0">' +
              '<h3 style="margin:0 0 4px;font-size:15.5px">' + escapeHtml(o.name) +
                (o.status === 'closed' ? ' <span class="chip chip--ghost">مغلق</span>' : '') + '</h3>' +
              '<p class="cat-note" style="margin:0 0 6px">' + escapeHtml(o.cat || '') +
                (o.address ? ' — ' + escapeHtml(o.address) : '') + '</p>' +
              (o.note ? '<p class="cat-note" style="margin:0 0 6px">' + escapeHtml(o.note) + '</p>' : '') +
              '<div class="form-tools">' +
                '<a class="btn btn--ghost btn--sm" href="' + escapeHtml(N.sourceUrl) + '" target="_blank" rel="noopener">صفحة المنفذ على البوابة</a>' +
                (map ? '<a class="btn btn--ghost btn--sm" href="' + escapeHtml(map) + '" target="_blank" rel="noopener">الموقع على الخريطة</a>' : '') +
              '</div></article>';
          }).join('') + '</div></details>';
      }).join('');
  }

  function renderCourts(D) {
    var C = D.courts;
    if (!C || !(C.items || []).length) return '';
    var groups = {};
    (C.items || []).forEach(function (c) { (groups[c.gov] = groups[c.gov] || []).push(c); });
    var govs = Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length || a.localeCompare(b, 'ar'); });
    return '<h2 class="about-h2" style="margin-top:26px">المحاكم في المحافظات</h2>' +
      '<p class="doc-sub">' + cntAr(C.items.length, 'محكمة واحدة', 'محكمتان', 'محاكم', 'محكمة') + ' في ' +
        cntAr(govs.length, 'محافظة واحدة', 'محافظتين', 'محافظات', 'محافظة') + '، بالاسم والدرجة والعنوان كما تنشره وزارة العدل.</p>' +
      '<p class="cat-note" style="margin-bottom:12px">' + escapeHtml(C.note || '') +
        ' <a href="' + escapeHtml(C.sourceUrl || 'https://moj.gov.eg/') + '" target="_blank" rel="noopener">' + escapeHtml(C.source || 'المصدر') + ' ←</a></p>' +
      govs.map(function (g) {
        return '<details class="card" style="margin-bottom:10px">' +
          '<summary style="cursor:pointer;font-weight:700;font-size:16px">' + escapeHtml(g) +
            ' <span class="chip chip--ghost">' + cntAr(groups[g].length, 'محكمة واحدة', 'محكمتان', 'محاكم', 'محكمة') + '</span></summary>' +
          '<div style="margin-top:10px">' + groups[g].map(function (c) {
            var map = (c.lat && c.long) ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(c.lat + ',' + c.long) : '';
            return '<article style="border-top:1px solid var(--line);padding:10px 0">' +
              '<h3 style="margin:0 0 4px;font-size:15.5px">' + escapeHtml(c.name) + '</h3>' +
              '<p class="cat-note" style="margin:0 0 6px">' + escapeHtml(c.degree || '') +
                (c.address ? ' — ' + escapeHtml(c.address) : '') + '</p>' +
              (c.note ? '<p class="cat-note" style="margin:0 0 6px">' + escapeHtml(c.note) + '</p>' : '') +
              '<div class="form-tools">' +
                (c.url ? '<a class="btn btn--ghost btn--sm" href="' + escapeHtml(c.url) + '" target="_blank" rel="noopener">صفحة المحكمة على البوابة</a>' : '') +
                (map ? '<a class="btn btn--ghost btn--sm" href="' + escapeHtml(map) + '" target="_blank" rel="noopener">الموقع على الخريطة</a>' : '') +
              '</div></article>';
          }).join('') + '</div></details>';
      }).join('');
  }

  function renderMorath() {
    var host = document.getElementById('morath-body');
    if (!host) return;
    var D = (window.LAW_DATA || {})['morath-1943'];
    if (!D) { host.innerHTML = '<p class="doc-sub">تعذّر تحميل نص القانون.</p>'; return; }
    var arts = D.articles || [], chaps = D.chapters || [];
    var byChap = {};
    var current = 'مواد القانون';
    chaps.forEach(function (c) { byChap[c.title] = []; });
    arts.forEach(function (a) {
      var ch = 'مواد القانون';
      chaps.forEach(function (c) { if (a[0] >= c.at) ch = c.title; });
      (byChap[ch] = byChap[ch] || []).push(a);
    });
    var order = chaps.map(function (c) { return c.title; });
    if (byChap['مواد القانون']) order.unshift('مواد القانون');
    host.innerHTML = order.filter(function (k) { return (byChap[k] || []).length; }).map(function (k) {
      return '<section style="margin-bottom:22px">' +
        '<h2 class="about-h2">' + escapeHtml(k) + '</h2>' +
        (byChap[k] || []).map(function (a) {
          var id = a[5] || ('a' + a[0]);
          return '<article class="card" id="m' + a[0] + '" style="margin-bottom:10px">' +
            '<div class="form-card__top" style="margin-bottom:6px">' +
              '<a class="chip chip--gold" href="document.html?id=morath-1943#' + id + '">المادة ' + toArabicDigits(a[0]) + '</a>' +
            '</div>' +
            '<p style="margin:0;line-height:1.9">' + escapeHtml((a[1] || '').replace(/\n\n/g, ' ')) + '</p>' +
          '</article>';
        }).join('') + '</section>';
    }).join('');
  }

  function renderForms() {
    var params = new URLSearchParams(location.search);
    var hint = document.getElementById('form-list');
    if (hint && !document.getElementById('form-hint')) {
      var d = document.createElement('p');
      d.id = 'form-hint';
      d.className = 'doc-sub';
      d.style.margin = '0 0 12px';
      d.textContent = 'صيغ من إعداد المكتبة، وليست نماذج رسمية صادرة عن جهة قضائية أو إدارية. البنود المنقوطة أماكن تُملأ، فراجع الأسماء والتواريخ والمبالغ والمرفقات قبل الاستخدام، وتأكد من الإجراء والميعاد أمام الجهة المختصة؛ فهذه صيغ للعمل لا فتوى.';
      hint.parentNode.insertBefore(d, hint);
    }
    var bId = params.get('branch') || '';
    var list = document.getElementById('form-list');
    if (!list) return;
    var all = window.FORMS || L.forms || [];
    var counts = {};
    all.forEach(function (f) { counts[f.branch] = (counts[f.branch] || 0) + 1; });
    branchChips(document.getElementById('form-filters'), bId, 'forms.html', counts);

    var items = all.filter(function (f) { return !bId || f.branch === bId; });
    list.innerHTML = items.map(function (f) {
      var b = branch(f.branch);
      return '<article class="form-card" id="' + f.id + '">' +
        '<div class="form-card__top">' +
          '<span class="branch-tag">' + escapeHtml(b.short) + '</span>' +
          '<span class="chip chip--ghost">' + escapeHtml(f.kind) + '</span>' +
          '<span class="chip chip--ghost">' + escapeHtml(f.level) + '</span>' +
          (f.pending ? '<span class="chip chip--demo">قيد التجميع</span>' : '') +
        '</div>' +
        '<h2 class="form-card__title">' + escapeHtml(f.title) + '</h2>' +
        '<p class="form-card__desc">' + escapeHtml(f.desc) + '</p>' +
        (f.pending ? '<p class="cat-note" style="margin:-4px 0 8px">' + escapeHtml(f.pendingReason || 'الصيغة لسه قيد التجميع') + '</p>' : '') +
        (f.use ? '<div class="form-use"><h3>متى تستخدمها</h3><p>' + escapeHtml(f.use) + '</p></div>' : '') +
        (f.wrong ? '<div class="form-use form-use--warn"><h3>متى تكون الأداة الغلط</h3><p>' + escapeHtml(f.wrong) + '</p></div>' : '') +
        '<div class="form-tools">' +
          '<button class="btn btn--ghost btn--sm" data-form-copy="' + f.id + '">' + icon('link') + ' نسخ النص</button>' +
          '<button class="btn btn--ghost btn--sm" data-form-print="' + f.id + '">' + icon('print') + ' طباعة</button>' +
          '<button class="btn btn--ghost btn--sm" data-form-reset="' + f.id + '">' + icon('refresh') + ' تفريغ</button>' +
          '<a class="btn btn--ghost btn--sm" href="files/' + encodeURIComponent(f.id) + '.docx" download>' + icon('download') + ' تنزيل Word</a>' +
          '<a class="btn btn--ghost btn--sm" href="files/' + encodeURIComponent(f.id) + '.pdf" target="_blank" rel="noopener">' + icon('download') + ' PDF</a>' +
          '<span class="form-tools__hint">المستطيلات قابلة للتعديل — اكتب مكان النقط</span>' +
        '</div>' +
        '<div class="form-doc" id="doc-' + f.id + '" contenteditable="true" spellcheck="false" dir="rtl">' +
          (f.lines || []).map(function (l) { return '<p>' + escapeHtml(l) + '</p>'; }).join('') +
        '</div>' +
        (f.noBasis && !(f.refs || []).length ?
          '<div class="xrefs"><span class="xrefs__label">صيغة عامة</span><p class="cat-note" style="margin:0">' + escapeHtml(f.noBasisNote || 'صيغة عامة مش مسندة لمادة قانونية.') + '</p></div>' : '') +
        ((f.refs || []).length ?
          '<div class="xrefs"><span class="xrefs__label">المواد التي تستند إليها الصيغة</span>' +
          f.refs.map(function (r) {
            var dd = docById(r.doc);
            return '<a class="xref" href="document.html?id=' + encodeURIComponent(r.doc) + artHref(r.doc, r.art) + '">' +
              escapeHtml(dd ? lawShort(r.doc) : r.doc) + ' — م ' + toArabicDigits(r.art) + '</a>';
          }).join('') + '</div>' : '') +
        '<div class="form-notes">' +
          '<h3>أخطاء شائعة</h3><ul>' + (f.notes || []).map(function (n) { return '<li>' + escapeHtml(n) + '</li>'; }).join('') + '</ul>' +
        '</div>' +
      '</article>';
    }).join('');

    list.addEventListener('click', function (e) {
      var cp = e.target.closest('[data-form-copy]');
      var pr = e.target.closest('[data-form-print]');
      var rs = e.target.closest('[data-form-reset]');
      if (cp) {
        var el = document.getElementById('doc-' + cp.getAttribute('data-form-copy'));
        var txt = el.innerText.replace(/\u00a0/g, ' ');
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('تم نسخ نص الصيغة'); });
        else toast('النسخ غير متاح في هذا المتصفح');
      }
      if (pr) {
        var box = document.getElementById('doc-' + pr.getAttribute('data-form-print'));
        var w = window.open('', '_blank');
        if (w) { w.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>صيغة</title></head><body style="font-family:serif;padding:40px;line-height:2">' + box.innerHTML + '</body></html>'); w.document.close(); w.print(); }
      }
      if (rs) {
        var id = rs.getAttribute('data-form-reset');
        var f = formById(id);
        var el2 = document.getElementById('doc-' + id);
        if (f && el2) el2.innerHTML = (f.lines || []).map(function (l) { return '<p>' + escapeHtml(l) + '</p>'; }).join('');
      }
    });
  }

  function renderProcedures() {
    var params = new URLSearchParams(location.search);
    var bId = params.get('branch') || '';
    var list = document.getElementById('proc-list');
    if (!list) return;
    var all = L.procedures || [];
    var counts = {};
    all.forEach(function (p) { counts[p.branch] = (counts[p.branch] || 0) + 1; });
    branchChips(document.getElementById('proc-filters'), bId, 'procedures.html', counts);

    var pendBox = document.getElementById('proc-pending-notice');
    if (pendBox) {
      var pendLaws = {}, pendCount = 0;
      Object.keys(window.PROC_REFS_STATUS || {}).forEach(function (pid) {
        var st = window.PROC_REFS_STATUS[pid];
        if (!st || !(st.pending || []).length) return;
        var pr = all.filter(function (x) { return x.id === pid; })[0];
        if (bId && pr && pr.branch !== bId) return;
        pendCount++;
        st.pending.forEach(function (x) { pendLaws[x.id] = x.status; });
      });
      var lines = Object.keys(pendLaws).map(function (k) { return pendLaws[k]; });
          var inForce = {};
          Object.keys(window.PROC_REFS_STATUS || {}).forEach(function (pid) {
            var st2 = window.PROC_REFS_STATUS[pid];
            if (!st2 || !(st2.pending || []).length) return;
            var pr2 = all.filter(function (x) { return x.id === pid; })[0];
            if (bId && pr2 && pr2.branch !== bId) return;
            st2.pending.forEach(function (x) { if (x.inForceTitle) inForce[x.inForceId] = x.inForceTitle; });
          });
          var inForceLine = Object.keys(inForce).map(function (k) { return escapeHtml(inForce[k]); }).join(' · ');
          pendBox.innerHTML = pendCount
        ? '<div class="notice" style="margin:0 0 14px"><b>تنبيه على بعض الإجراءات.</b> ' +
          toArabicDigits(pendCount) + ' إجراء في الدليل مبني على نص قانون حالته: ' + escapeHtml(lines.join(' · ')) +
          '. والساري الآن: ' + inForceLine +
          '. فالخطوات اللي تحت مبنية على القانون الجديد اللي لسه مش نافذ، والقارئ لازم يتأكد من الجهة المختصة قبل ما يعتمد عليها.</div>'
        : '';
    }
    var ptab = document.getElementById('proc-papers-table');
    if (ptab) {
      var FEE_NOTE = 'آخر تحديث للرسوم: قانون ١٢٦ لسنة ٢٠٠٩ — الجريدة الرسمية، ٣١ مايو ٢٠٠٩.';
      function refList(refs) {
        var byDoc = {}, order = [];
        (refs || []).forEach(function (r) {
          if (!docById(r.doc)) return;
          if (!byDoc[r.doc]) { byDoc[r.doc] = []; order.push(r.doc); }
          byDoc[r.doc].push(r.art);
        });
        return order.map(function (docId) {
          var d = docById(docId);
          var arts = byDoc[docId].map(function (n) {
            return '<a class="xref" href="document.html?id=' + encodeURIComponent(docId) + artHref(docId, n) + '">م ' + toArabicDigits(n) + '</a>';
          }).join('، ');
          return escapeHtml(d.title) + ' — ' + arts;
        }).join(' · ');
      }
      var rows = (L.procPapers || []).filter(function (e) {
        if (!bId || !e.proc) return !bId;
        var pr = all.filter(function (x) { return x.id === e.proc; })[0];
        return pr && pr.branch === bId;
      });
      ptab.innerHTML = rows.map(function (e) {
        var pr = e.proc ? all.filter(function (x) { return x.id === e.proc; })[0] : null;
        var title = pr ? pr.title : e.title;
        var papers = (pr && pr.docs || []);
        var papersHtml = e.papersUnknown
          ? '<span class="pp-soon">مستني مصدر</span>'
          : '<ul class="pp-list">' + papers.map(function (d) { return '<li>' + escapeHtml(d) + '</li>'; }).join('') + '</ul>' +
            '<span class="pp-tag">إرشاد عملي</span>';
        var toHtml = e.to && e.to.unknown
          ? '<span class="pp-soon">مستني مصدر</span> <span class="pp-why">' + escapeHtml(e.to.why || '') + '</span>'
          : escapeHtml(e.to.t) + ((e.to.refs || []).length ? '<div class="pp-refs">' + refList(e.to.refs) + '</div>' : '') +
            (e.to.practical ? ' <span class="pp-tag">إرشاد عملي</span>' : '');
        var feeHtml = e.fee.unknown
          ? '<span class="pp-soon">مستني مصدر</span> <span class="pp-why">' + escapeHtml(e.fee.why || '') + '</span>'
          : escapeHtml(e.fee.t) + ((e.fee.refs || []).length ? '<div class="pp-refs">' + refList(e.fee.refs) + '</div>' : '') +
            (e.fee.ext ? '<div class="pp-refs"><a class="xref" href="' + e.fee.ext + '" target="_blank" rel="noopener">نص المادة على المصدر ←</a></div>' : '') +
            (e.fee.note ? '<div class="pp-note">' + escapeHtml(e.fee.note) + '</div>' : '<div class="pp-note">' + FEE_NOTE + '</div>');
        return '<div class="pp-row">' +
          '<div class="pp-head">' + (pr ? '<a href="#' + pr.id + '">' + escapeHtml(title) + '</a>' : escapeHtml(title)) + '</div>' +
          '<div class="pp-field"><span class="pp-lbl">الأوراق المطلوبة</span>' + papersHtml + '</div>' +
          '<div class="pp-field"><span class="pp-lbl">تُقدَّم إلى</span>' + toHtml + '</div>' +
          '<div class="pp-field"><span class="pp-lbl">الرسم</span>' + feeHtml + '</div>' +
        '</div>';
      }).join('');
    }

    var items = all.filter(function (p) { return !bId || p.branch === bId; });
    list.innerHTML = items.map(function (p) {
      var b = branch(p.branch);
      return '<article class="proc-card" id="' + p.id + '">' +
        '<div class="proc-card__top">' +
          '<span class="branch-tag">' + escapeHtml(b.short) + '</span>' +
          '<span class="chip chip--ghost">' + escapeHtml(p.time) + '</span>' +
          '' +
        '</div>' +
        '<h2 class="proc-card__title">' + escapeHtml(p.title) + '</h2>' +
        '<p class="proc-card__desc">' + escapeHtml(p.desc) + '</p>' +
        (function () {
          var st = (window.PROC_REFS_STATUS || {})[p.id];
          if (!st || !(st.pending || []).length) return '';
          var sts = st.pending.map(function (x) { return escapeHtml(x.status); }).join(' · ');
          var alt = st.pending.map(function (x) { return x.inForceTitle ? escapeHtml(x.inForceTitle) : ''; }).filter(Boolean).join(' · ');
          return '<div class="notice proc-pending" style="margin:0 0 12px"><b>تنبيه.</b> ' + sts +
            (alt ? '. والساري الآن: ' + alt + '. والخطوات اللي تحت مبنية على القانون الجديد اللي لسه مش نافذ' : '') +
            '. راجع الجهة المختصة قبل الاعتماد على الخطوات دي.</div>';
        })() +
        '<ol class="steps">' + (p.steps || []).map(function (st) {
          return '<li><b>' + escapeHtml(st.t) + '</b><span>' + escapeHtml(st.d) + '</span></li>';
        }).join('') + '</ol>' +
        ((p.refs || []).length ? '<div class="xrefs"><span class="xrefs__label">المواد التي تحكم هذا الإجراء</span>' +
          p.refs.map(function (r) {
            var d = docById(r.doc);
            if (!d) return '';
            return '<a class="xref" href="document.html?id=' + encodeURIComponent(r.doc) + artHref(r.doc, r.art) + '">' +
              escapeHtml(d.title) + ' — م ' + toArabicDigits(r.art) + '</a>';
          }).join('') + '</div>' : '') +
        (function () {
          var st = (window.PROC_REFS_STATUS || {})[p.id];
          if (!st) return '';
          if (!st.allVerified) {
            var which = st.refs.filter(function (r) { return r.level !== 'both' && r.level !== 'current'; })
              .map(function (r) { return 'م ' + toArabicDigits(r.art); }).join('، ');
            return '<p class="pp-note" style="margin:6px 0 0">مراجع الإجراء: ' + toArabicDigits(st.refs.length) + ' مادة — منها ' + which + ' مستواها «مراجعة» على صفحة المادة، فراجعها قبل الاعتماد.</p>';
          }
          return '<p class="pp-note" style="margin:6px 0 0">مراجع الإجراء: ' + toArabicDigits(st.refs.length) + ' مادة، كلها مقابَلة.</p>';
        })() +
        '<div class="proc-cols">' +
          '<div class="proc-box"><h4>الأوراق المطلوبة <span style="font-weight:400;font-size:12px;color:var(--ink-3)">(إرشاد عملي)</span></h4><ul>' +
            (p.docs || []).map(function (d) {
              var da = (p.docArts || {})[d];
              var link = '';
              if (da && docById(da.doc)) link = ' <a class="xref" href="document.html?id=' + encodeURIComponent(da.doc) + artHref(da.doc, da.art) + '">م ' + toArabicDigits(da.art) + '</a>';
              return '<li>' + escapeHtml(d) + link + '</li>';
            }).join('') + '</ul>' +
            '<p class="cat-note" style="margin:8px 0 0;font-size:12px">القائمة إرشاد عملي متعارف عليه في أقلام الكتاب، وليست نص مادة. وما بجانبه رقم مادة فرابط إلى النص الذي يسنده في المكتبة.</p></div>' +
          '<div class="proc-box proc-box--warn"><h4>تنبيهات</h4><ul>' +
            (p.warn || []).map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
        '<div class="xrefs"><span class="xrefs__label">الرسم</span><a class="xref" href="calculators.html#fee-routes">طريق الرسم بحسب نوع الدعوى — الحاسبات القانونية ←</a></div>' +
      '</article>';
    }).join('');
  }

  /* بند اتقضي بعدم دستوريته جوه نص المادة: يظهر مشطوب مع سطر يوضح إنه سقط */
  function artParas(a) {
    return (a.text || []).map(function (p) {
      var s = String(p == null ? '' : p);
      if (/قض[ىي] بعدم دستورية/.test(s) && /^\s*[٠-٩0-9]+\s*-/.test(s)) {
        return '<p class="art-void"><s>' + escapeHtml(s) + '</s>' +
          '<span class="art-void__tag">قُضي بعدم دستورية هذا البند</span></p>';
      }
      return '<p>' + escapeHtml(s) + '</p>';
    }).join('');
  }

  function renderStudents() {
    var params = new URLSearchParams(location.search);
    var tab = params.get('tab') || 'summaries';
    var tabs = document.getElementById('student-tabs');
    if (!tabs) return;
    var defs = [
      { id: 'summaries', name: 'ملخصات القوانين' },
      { id: 'breakdown', name: 'تفكيك المواد' },
      { id: 'bank', name: 'بنك الأسئلة' },
      { id: 'applied', name: 'قضايا تطبيقية' },
      { id: 'draft', name: 'تدريب المذكرات' },
      { id: 'map', name: 'خرائط ذهنية' }
    ];
    tabs.innerHTML = defs.map(function (d) {
      return '<a class="filter' + (tab === d.id ? ' is-on' : '') + '" href="students.html?tab=' + d.id + '">' + d.name + '</a>';
    }).join('');

    var panel = document.getElementById('student-panel');
    var html = '';

    if (tab === 'summaries') {
      var D = window.LAW_DATA || {};
      var lawIds = Object.keys(D);
      var totalSum = lawIds.reduce(function (a, id) { return a + Object.keys(D[id].explain || {}).length; }, 0);
      html = '<p class="doc-sub" style="margin-bottom:12px">' + cntAr(totalSum, 'شرح واحد', 'شرحان', 'شروح', 'شرحاً') +
        ' في ' + cntAr(lawIds.length, 'قانون واحد', 'قانونان', 'قوانين', 'قانوناً') + '. اختر قانوناً لعرض شروحه مرتبة على أرقام المواد.</p>' +
        '<div class="stu-grid">' + lawIds.map(function (id) {
          var m = D[id].meta || {}, n = Object.keys(D[id].explain || {}).length;
          return '<a class="stu-card" href="summaries.html?law=' + encodeURIComponent(id) + '">' +
            '<div class="stu-card__top"><span class="branch-tag">' + escapeHtml(m.status || '') + '</span>' +
            '<span class="chip chip--ok">' + cntSum(n) + '</span></div>' +
            '<h3>' + escapeHtml(m.title || id) + '</h3>' +
            '<p>' + cntAr((D[id].articles || []).length, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + ' · ' + cntSum(n) + '</p>' +
          '</a>';
        }).join('') + '</div>';
    } else if (tab === 'breakdown') {
      html = (L.breakdowns || []).map(function (b) {
        var br = branch(b.branch);
        return '<article class="card stu-block">' +
          '<div class="stu-block__top"><span class="branch-tag">' + escapeHtml(br.short) + '</span><span class="chip chip--demo">نموذج</span></div>' +
          '<h2 class="about-h2">' + escapeHtml(b.title) + '</h2>' +
          '<ol class="steps steps--tight">' + (b.method || []).map(function (m) { return '<li><span>' + escapeHtml(m) + '</span></li>'; }).join('') + '</ol>' +
          '<div class="bd-example"><h4>' + escapeHtml(b.example.label) + '</h4>' +
            '<div class="bd-parts">' + (b.example.parts || []).map(function (p) {
              return '<div class="bd-part"><b>' + escapeHtml(p.h) + '</b><span>' + escapeHtml(p.t) + '</span></div>';
            }).join('') + '</div>' +
          '</div>' +
        '</article>';
      }).join('');
    } else if (tab === 'map') {
      var MD = window.LAW_DATA || {};
      var mIds = Object.keys(MD);
      var mapLaw = params.get('law') || '';
      var shortText = function (t, w) {
        var parts = String(t || '').replace(/\s+/g, ' ').trim().split(' ');
        return parts.slice(0, w || 9).join(' ') + (parts.length > (w || 9) ? '…' : '');
      };
      if (!mapLaw || !MD[mapLaw]) {
        var withCh = mIds.filter(function (id) { return (MD[id].chapters || []).length > 0; });
        html = '<p class="doc-sub" style="margin-bottom:12px">خريطة لكل قانون: الأبواب والفصول، وتحتها كل مادة برقمها وأول كلماتها، تقدر تفتحها وتقفلها. ' +
          cntAr(withCh.length, 'قانون واحد', 'قانونان', 'قوانين', 'قانوناً') + ' عندنا له أبواب وفصول مسماة، والباقي خريطة مسطحة على المواد.</p>' +
          '<div class="stu-grid">' + mIds.map(function (id) {
            var m = MD[id].meta || {}, ch = (MD[id].chapters || []).length;
            return '<a class="stu-card" href="students.html?tab=map&law=' + encodeURIComponent(id) + '">' +
              '<div class="stu-card__top"><span class="branch-tag">' + escapeHtml(m.status || '') + '</span>' +
              '<span class="chip chip--ghost">' + (ch ? cntAr(ch, 'باب/فصل', 'بابان/فصلان', 'أبواب وفصول', 'باباً وفصلاً') : 'مسطحة') + '</span></div>' +
              '<h3>' + escapeHtml(m.title || id) + '</h3>' +
              '<p>' + cntAr((MD[id].articles || []).length, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</p></a>';
          }).join('') + '</div>';
      } else {
        var ML = MD[mapLaw], mm = ML.meta || {};
        var chs = (ML.chapters || []).slice().sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
        var arts = (ML.articles || []).filter(function (a) { return a[3] !== 'repealed'; });
        var groups = [];
        if (chs.length) {
          var first = chs[0].at || 1;
          var pre = arts.filter(function (a) { return a[0] < first; });
          if (pre.length) groups.push({ title: 'قبل الأبواب', items: pre });
          chs.forEach(function (c, i) {
            var from = c.at || 1, to = (i + 1 < chs.length ? chs[i + 1].at : Infinity);
            var items = arts.filter(function (a) { return a[0] >= from && a[0] < to; });
            var sameAtNext = (i + 1 < chs.length && (chs[i + 1].at || 1) === from);
            /* عنوان باب وفصله بيبدأوا عند نفس المادة: الباب يبقى عنوان تحته الفصل */
            if (!items.length && sameAtNext) { groups.push({ title: c.title, items: [], head: true }); return; }
            groups.push({ title: c.title, items: items });
          });
        } else {
          groups.push({ title: 'كل المواد', items: arts });
        }
        var node = function (a) {
          var aid = a[5] || ('a' + a[0]);
          return '<li><a class="mm-art" href="document.html?id=' + encodeURIComponent(mapLaw) + '#' + encodeURIComponent(aid) + '">' +
            '<b>م ' + toArabicDigits(a[0]) + '</b> <span>' + escapeHtml(shortText(a[1])) + '</span></a></li>';
        };
        html = '<div class="sum-tools" style="margin-bottom:12px"><a class="filter" href="students.html?tab=map">← كل الخرائط</a>' +
          '<span class="chip chip--ok">' + cntAr(arts.length, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</span></div>' +
          '<h2 class="about-h2" style="margin-bottom:6px">' + escapeHtml(mm.title || mapLaw) + '</h2>' +
          '<p class="doc-sub">' + (chs.length ? cntAr(chs.length, 'باب أو فصل واحد', 'بابان أو فصلان', 'أبواب وفصول', 'باباً وفصلاً') : 'الخريطة مسطحة على المواد لأن النسخة المنشورة مش مقسمة أبواباً وفصولاً') + '.</p>' +
          '<div class="mindmap">' + groups.filter(function (g) { return g.head || g.items.length; }).map(function (g) {
            if (g.head) return '<div class="mm-bab">' + escapeHtml(g.title) + '</div>';
            if (!g.items.length) return '';
            return '<details class="mm-group"' + (chs.length <= 3 ? ' open' : '') + '><summary><b>' + escapeHtml(g.title) + '</b> <span class="mm-count">' + toArabicDigits(g.items.length) + '</span></summary>' +
              '<ul class="mm-list">' + g.items.map(node).join('') + '</ul></details>';
          }).join('') + '</div>';
      }
    } else if (tab === 'bank') {
      var QB = window.QBANK || null;
      if (!QB || !QB.index) {
        html = '<p class="doc-sub">تعذّر تحميل بنك الأسئلة.</p>';
      } else {
        var lvName = window.__LEVEL_LABELS || { both: 'مقابَل على نسخ منشورة — لا فروق في المتن', current: 'نسخة واحدة', auto: 'مطابقة نصية — تحتاج مراجعة', check: 'تحتاج مراجعة' };
        var kindName = { direct: 'مباشر', application: 'تطبيق', breakdown: 'تفكيك' };
        var kindChip = { direct: 'chip--ok', application: 'chip--ghost', breakdown: 'chip--demo' };
        /* ربط سؤال المادة بمدخلها الصحيح حين يتشارك رقم واحد أكثر من نص */
        var artAnchor = function (docId, n, text) {
          var L = (window.LAW_DATA || {})[docId];
          if (!L || !L.articles) return '#a' + n;
          var head = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 40);
          var hit = null;
          L.articles.forEach(function (a) {
            if (a[0] !== n) return;
            if (head && String(a[1] || '').replace(/\s+/g, ' ').trim().indexOf(head) === 0) hit = a;
          });
          return '#' + ((hit && hit[5]) ? hit[5] : ('a' + n));
        };
        var total = QB.index.total_questions;
        var qk = params.get('qk') || '';
        var ql = params.get('ql') || '';

        var chips = '<div class="filters" style="margin-bottom:12px">' +
          '<a class="filter' + (qk ? '' : ' is-on') + '" href="students.html?tab=bank' + (ql ? '&ql=' + ql : '') + '">الكل <b>' + toArabicDigits(total) + '</b></a>' +
          ['direct', 'application', 'breakdown'].map(function (k) {
            var n = 0;
            Object.keys(QB.laws).forEach(function (id) {
              (QB.laws[id].questions || []).forEach(function (q) { if (q.kind === k) n++; });
            });
            return '<a class="filter' + (qk === k ? ' is-on' : '') + '" href="students.html?tab=bank&qk=' + k + (ql ? '&ql=' + ql : '') + '">' +
              kindName[k] + ' <b>' + toArabicDigits(n) + '</b></a>';
          }).join('') +
          '</div>';

        var lawSel = '<div class="sum-tools" style="margin-bottom:14px"><select id="qb-law" aria-label="اختر قانوناً">' +
          '<option value="">كل القوانين (' + toArabicDigits(Object.keys(QB.laws).length) + ')</option>' +
          QB.index.laws.map(function (l) {
            return '<option value="' + escapeHtml(l.law) + '"' + (ql === l.law ? ' selected' : '') + '>' +
              escapeHtml(l.title) + ' — ' + toArabicDigits(l.counts.total) + '</option>';
          }).join('') + '</select></div>';

        var shown = 0;
        var sections = QB.index.laws.filter(function (l) { return !ql || l.law === ql; }).map(function (l) {
          var pack = QB.laws[l.law];
          if (!pack) return '';
          var qs = (pack.questions || []).filter(function (q) { return !qk || q.kind === qk; });
          if (!qs.length) return '';
          shown += qs.length;
          return '<section class="qbank">' +
            '<h2 class="about-h2">' + escapeHtml(pack.law_title) + ' <span class="sub">' + cntAr(qs.length, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً') + '</span></h2>' +
            '<p class="doc-sub" style="margin:-4px 0 10px">' + escapeHtml(pack.law_status || '') +
              (pack.law_version ? ' · ' + escapeHtml(pack.law_version) : '') + '</p>' +
            qs.map(function (q) {
              return '<details class="qa">' +
                '<summary><span class="qa__n">' + escapeHtml(q.article_label || '') + '</span>' +
                  '<span class="chip ' + (kindChip[q.kind] || 'chip--ghost') + '">' + escapeHtml(kindName[q.kind] || q.kind) + '</span> ' +
                  escapeHtml(q.q) + '</summary>' +
                '<p>' + escapeHtml(q.answer) + '</p>' +
                (q.article_text
                  ? '<div class="qb-art"><div class="qb-art__head">نص المادة ' +
                      escapeHtml(String(q.article || '')) +
                      (function () {
                        var D = (window.LAW_DATA || {})[q.doc || q.law_id || q.law];
                        if (!D) return '';
                        var lv = null, A = D.articles || [];
                        for (var i = 0; i < A.length; i++) { if (String(A[i][0]) === String(q.article)) { lv = A[i][3]; break; } }
                        if (!lv) return '';
                        return '<span class="chip chip--ghost">' + escapeHtml(levelLabel(D, lv)) + '</span>';
                      })() + '</div>' +
                      '<p>' + escapeHtml(q.article_text) + '</p>' +
                      (q.article_note ? '<div class="article__note">' + escapeHtml(q.article_note) + '</div>' : '') +
                    '</div>'
                  : '') +
                '<a class="xref" href="document.html?id=' + encodeURIComponent(q.doc) + artAnchor(q.doc, q.article, q.article_text) + '">افتح المادة في القانون ←</a>' +
              '</details>';
            }).join('') +
          '</section>';
        }).join('');

        /* أسئلة مراجعة سريعة بإجابة نموذجية — من بيانات المكتبة، لا نص مكتوب هنا */
        var quick = (L.questions || []);
        var curated = '';
        if (quick.length) {
          curated = '<section class="qbank" style="margin-bottom:18px">' +
            '<h2 class="about-h2">أسئلة مراجعة سريعة <span class="sub">' +
              cntAr(quick.length, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً') + '</span></h2>' +
            '<p class="doc-sub" style="margin:-4px 0 10px">إجابات نموذجية قصيرة للتدريب والمراجعة، وليست فتوى ولا رأيًا في نزاع قائم.</p>' +
            quick.map(function (q) {
              var b = branch(q.branch);
              return '<details class="qa">' +
                '<summary><span class="branch-tag">' + escapeHtml(b.short) + '</span> ' + escapeHtml(q.q) + '</summary>' +
                '<p>' + escapeHtml(q.answer) + '</p>' +
                (q.doc
                  ? '<a class="xref" href="document.html?id=' + encodeURIComponent(q.doc) + '">افتح القانون المرتبط ←</a>'
                  : '') +
              '</details>';
            }).join('') +
          '</section>';
        }
        html = curated + chips + lawSel + '<p class="doc-sub" style="margin-bottom:10px">' + cntAr(shown, 'سؤال واحد معروض', 'سؤالان معروضان', 'أسئلة معروضة', 'سؤالاً معروضاً') + ' من ' + toArabicDigits(total) + '.</p>' + sections;
      }
    } else if (tab === 'draft') {
      var DR = window.DRAFTING || null;
      var drs = (DR && DR.items) || [];
      if (!drs.length) {
        html = '<p class="doc-sub">لم تُحمَّل تمارين الصياغة.</p>';
      } else {
        html = '<div class="notice" style="margin-bottom:14px"><div>' + escapeHtml((DR && DR.note) || '') + '</div></div>' +
          '<p class="doc-sub" style="margin-bottom:12px">' + cntAr(drs.length, 'تمرين واحد', 'تمرينان', 'تمارين', 'تمريناً') +
          ' — كل تمرين فيه الوقائع والمطلوب وهيكل خطوات، وكل خطوة مربوطة بمادة منشورة متحققة عندنا.</p>' +
          drs.map(function (d) {
            return '<article class="card stu-block" id="' + escapeHtml(d.id) + '" style="margin-bottom:14px">' +
              '<div class="stu-block__top"><span class="chip chip--ghost">تمرين صياغة</span>' +
                '<span class="chip chip--demo">' + escapeHtml(d.level) + '</span></div>' +
              '<h3 style="margin:8px 0 10px;font-size:17px">' + escapeHtml(d.title) + '</h3>' +
              '<div class="bd-example"><h4>الوقائع</h4>' +
                (d.facts || []).map(function (f) { return '<p style="margin:0 0 6px">' + escapeHtml(f) + '</p>'; }).join('') + '</div>' +
              '<div class="bd-example" style="margin-top:10px"><h4>المطلوب</h4>' +
                '<p style="margin:0">' + escapeHtml(d.ask) + '</p></div>' +
              '<h4 style="margin:12px 0 6px;font-size:14px">هيكل الخطوات</h4>' +
              '<ol class="steps steps--tight">' + (d.outline || []).map(function (o) {
                return '<li><span><b>' + escapeHtml(o.h) + ':</b> ' + escapeHtml(o.t) + '</span></li>';
              }).join('') + '</ol>' +
              ((d.arts || []).length ? '<div class="xrefs"><span class="xrefs__label">المواد التي تُطبق</span>' +
                d.arts.map(function (r) {
                  return '<a class="xref" href="document.html?id=' + encodeURIComponent(r.doc) + artHref(r.doc, r.aid) + '">' + escapeHtml(r.label) + '</a>';
                }).join('') + '</div>' : '') +
              (d.note ? '<p class="cat-note" style="margin:10px 0 0;font-size:12px">' + escapeHtml(d.note) + '</p>' : '') +
            '</article>';
          }).join('');
      }
    } else {
      var SC = window.STUDY_CASES || null;
      var cases = (SC && SC.cases) || [];
      if (!cases.length) {
        html = '<p class="doc-sub">لم تُحمّل القضايا التطبيقية.</p>';
      } else {
        var groups = {};
        cases.forEach(function (c) { (groups[c.law] = groups[c.law] || []).push(c); });
        html = '<div class="notice" style="margin-bottom:14px"><div>' +
          'الوقائع أدناه افتراضية من إعداد المكتبة للتدريب، ولا تشير إلى أشخاص أو وقائع حقيقية، وليست رأيًا قانونيًا في نزاع قائم. ' +
          'والحلول المعروضة تدريب على تطبيق النصوص المنشورة في المكتبة.</div></div>' +
          '<p class="doc-sub" style="margin-bottom:12px">' + cntAr(cases.length, 'قضية واحدة', 'قضيتان', 'قضايا', 'قضية') + ' في ' +
          cntAr(Object.keys(groups).length, 'قانون واحد', 'قانونان', 'قوانين', 'قانوناً') + '. اختر قضية لعرض التكييف والمواد والدفوع ونموذج الإجابة.</p>' +
          Object.keys(groups).map(function (lawId) {
            return '<h2 class="about-h2" style="margin-top:22px">' + escapeHtml(lawShort(lawId)) + '</h2>' +
              groups[lawId].map(function (c) {
                var b = branch(c.branch);
                return '<article class="card stu-block" id="' + c.id + '" style="margin-bottom:14px">' +
                  '<div class="stu-block__top"><span class="branch-tag">' + escapeHtml(b.short) + '</span>' +
                    '<span class="chip chip--ghost">' + escapeHtml(c.topic) + '</span>' +
                    '<span class="chip chip--demo">' + escapeHtml(c.level) + '</span></div>' +
                  '<h3 style="margin:8px 0 10px;font-size:17px">' + escapeHtml(c.title) + '</h3>' +
                  '<div class="bd-example"><h4>الواقعة</h4>' +
                    (c.facts || []).map(function (f) { return '<p style="margin:0 0 6px">' + escapeHtml(f) + '</p>'; }).join('') + '</div>' +
                  '<div class="bd-example" style="margin-top:10px"><h4>التكييف القانوني</h4>' +
                    '<p style="margin:0">' + escapeHtml(c.takyif) + '</p></div>' +
                  ((c.refs || []).length ? '<div class="xrefs"><span class="xrefs__label">المواد التي تُطبق</span>' +
                    c.refs.map(function (r) {
                      return '<a class="xref" href="document.html?id=' + encodeURIComponent(r.doc) + artHref(r.doc, r.art) + '">' +
                        escapeHtml(lawShort(r.doc)) + ' — م ' + toArabicDigits(r.art) + '</a>';
                    }).join('') + '</div>' : '') +
                  '<div class="bd-parts" style="margin-top:10px">' +
                    '<div class="bd-part"><b>الطلبات</b><span>' + (c.claims || []).map(function (x) { return '• ' + escapeHtml(x); }).join('<br>') + '</span></div>' +
                    '<div class="bd-part"><b>الدفوع المتوقعة</b><span>' + (c.defenses || []).map(function (x) { return '• ' + escapeHtml(x); }).join('<br>') + '</span></div>' +
                  '</div>' +
                  '<details class="memo__body" style="margin-top:10px"><summary>نموذج الإجابة</summary>' +
                    (c.answer || []).map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; }).join('') +
                  '</details>' +
                '</article>';
              }).join('');
          }).join('');
      }
    }
    panel.innerHTML = html;
  }

  /* ---------------- Mobile index sheet ---------------- */
  function initSheet() {
    var open = document.getElementById('btn-index');
    var sheet = document.getElementById('sheet');
    if (!open || !sheet) return;
    var close = function () { sheet.classList.remove('is-open'); document.body.style.overflow = ''; };
    open.addEventListener('click', function () {
      sheet.classList.add('is-open'); document.body.style.overflow = 'hidden';
    });
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]') || e.target.closest('a')) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  /* ---------------- Verified law data ---------------- */
  /* شيب المستوى بيتولد من عدّ المواد الفعلي — مش من وجود مفتاح في meta.levels */
  function levelChip(d) {
    var c = (d && d.meta && d.meta.counts) || {};
    var ind = c.ind || 0;
    var both = (c.both || 0) + ind, cur = c.current || 0, auto = c.auto || 0, chk = c.check || 0;
    var total = both + cur + auto + chk;
    /* حماية: البسط مينفعش يبقى أكبر من المقام. لو حصل، بنوقّف الشيب على الحياد ونسجّل خطأ */
    if (both > total) {
      if (window.console) console.error('levelChip: both ' + both + ' > total ' + total + ' — ' + (d && d.id));
      return '<span class="chip chip--warn">نسخة واحدة — لم تكتمل المقابلة</span>';
    }
    var _coll = (d && d.meta && d.meta.collation) || null;
    var _kind = '';
    if (_coll && (_coll.independent || _coll.same)) {
      var _pub = (_coll.publisher ? ' (' + _coll.publisher + ')' : '');
      if (_coll.independent && _coll.same) _kind = ' — ناشر تاني' + _pub + ' جزئيًا';
      else if (_coll.independent) _kind = ' — ناشر تاني' + _pub;
      else _kind = ' — نسخة تانية من نفس الناشر';
    }
    if (ind > 0) _kind = ' — منها ' + toArabicDigits(ind) + ' على مصدر مستقل';
    if (both > 0 && both === total) {
      return '<a class="chip chip--ok" href="#sources" title="' + escapeHtml(_coll ? ('ناشر تاني: ' + (_coll.independent || 0) + ' مادة · نفس الناشر: ' + (_coll.same || 0) + ' مادة') : '') + '">' + icon('check') + ' مقابَل' + _kind + ' — ' + cntAr(both, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</a>';
    }
    if (both > 0) {
      var _clab = (d && d.meta && d.meta.collation && (d.meta.collation.scanLabel || d.meta.collation.label)) || 'نسخة منشورة عند ناشر تاني';
      return '<a class="chip chip--warn" href="#sources" title="جزء من المواد اتقابل على ' + _clab + '، والباقي لسه">مقابَل جزئيًا' + _kind + ' — ' + cntAr(both, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + ' من ' + cntAr(total, 'مادة', 'مادتين', 'مواد', 'مادة') + '</a>';
    }
    return '<span class="chip chip--warn" title="النص منقول من نسخة منشورة واحدة، ولم تكتمل مقابلته على نسخة ثانية">نسخة واحدة — لم تكتمل المقابلة</span>';
  }

  function levelLabel(d, lv) {
    if (lv === 'auto') return 'مطابقة نصية — تحتاج مراجعة';
    if (lv === 'ind') return 'مقابَل على مصدر مستقل — لا فروق في المتن';
    var lvls = (d && d.meta && d.meta.levels) || {};
    if (lvls[lv]) return lvls[lv];
    if (lv === 'repealed') return 'ملغاة';
    if (lv === 'visual') return 'نسخة مصورة — قراءة بصرية';
    return lv === 'both' ? 'مقابَل على نسخ منشورة — لا فروق في المتن' : (lv === 'current' ? 'نسخة واحدة' : 'تحتاج مراجعة');
  }

  function applyLawData() {
    var D = window.LAW_DATA;
    if (!D) return;
    Object.keys(D).forEach(function (id) {
      var d = doc(id), pack = D[id];
      if (!d || !pack) return;
      d.full = true;
      d.meta = pack.meta;
      d.chapters = [];
      d.articles = (pack.articles || []).map(function (row) {
        return {
          n: row[0],
          text: String(row[1] || '').split('\n\n'),
          note: row[2] || '',
          verified: true,
          level: row[3] || 'current',
          cov: row[4],
          aid: row[5] || ('a' + row[0]),
          rep: row[6] || 0,
          label: row[7] || '',
          coll: row[8] === 's' ? 'same' : (row[8] === 'i' ? 'ind' : '')
        };
      });
      d.explainMap = pack.explain || {};
      d.flagMap = pack.flags || {};
      d.repealed = (pack.meta && pack.meta.repealed) || [];
      d.repealedArticles = (pack.repealedArticles || []).map(function (row) {
        return {
          n: row[0],
          text: row[1] ? String(row[1]).split('\n\n').map(function (t) { return t.trim(); }).filter(Boolean) : [],
          note: row[2] || '',
          verified: true,
          level: 'repealed',
          repealed: true,
          label: row[4] || '',
          aid: row[5] || ('r' + row[0])
        };
      });
      var _cc0 = (d.meta && d.meta.counts) || {};
      var _cl = (d.meta && d.meta.collation) || null;
      var _clOn = (_cl && (_cl.scanLabel || _cl.label)) ? (_cl.scanLabel || _cl.label) : 'نسخة منشورة عند ناشر تاني';
      d.preamble = (_cc0.both
        ? 'نص المواد هنا منقول من نسخ منشورة، ومقابَل منها ' + toArabicDigits(_cc0.both) + ' مادة على ' + _clOn + '. تفاصيل المصادر والنسخة في صندوق «ملخص التحقق» تحت.'
        : 'نص المواد هنا منقول من نسخة منشورة واحدة، ولم تكتمل مقابلته على نسخة ثانية. تفاصيل المصادر والنسخة في صندوق «ملخص التحقق» تحت.');
      if (d.meta) {
        d.meta.total = d.articles.length;
        if (!d.meta.counts) {
          var cc = { ind: 0, both: 0, auto: 0, current: 0, check: 0 };
          d.articles.forEach(function (a) { cc[a.level || 'current'] = (cc[a.level || 'current'] || 0) + 1; });
          d.meta.counts = cc;
        }
      }
      var nArts = d.articles.length;
      var nRep = (d.repealedArticles || []).length;
      if (!nRep) { (d.repealed || []).forEach(function (r) { nRep += (r.to - r.from + 1); }); }
      /* كارت البيانات: لو القانون مش فيه خانات مكتوبة، بتتولّد من بياناته نفسها (الرقم والسنة من العنوان، الحالة من الميتا) */
      if (!d.fields || !d.fields.length) {
        var _src = ((d.meta && d.meta.title) || d.title || '') + ' ' + (d.subtitle || '');
        var _m = /رقم\s+([٠-٩0-9]+)\s+لسنة\s+([٠-٩0-9]+)/.exec(_src);
        var _f = [];
        if (_m) { _f.push({ k: 'الرقم', v: _m[1] }); _f.push({ k: 'السنة', v: _m[2] }); }
        var _st = ((d.meta && d.meta.status) || '').split(/\s*[—–]\s*|\s+-\s+/)[0].trim();
        if (_st) _f.push({ k: 'الحالة', v: _st });
        _f.push({ k: 'عدد المواد', v: '' });
        d.fields = _f;
      }
      d.fields = (d.fields || []).map(function (f) {
        if (f.k === 'الحالة') return { k: 'الحالة', v: (((d.meta && d.meta.status) || 'ساري').split(/\s*[—–]\s*|\s+-\s+/)[0].trim()) || 'ساري' };
        if (f.k === 'عدد المواد') return { k: 'عدد المواد', v: cntAr(nArts, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + (nRep ? ' (+' + toArabicDigits(nRep) + ' ملغاة)' : '') };
        return f;
      });
    });
  }

  /* ---------------- Boot ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    applyLawData();
    try { initDrawer(); } catch (e) {}
  var page = document.body.getAttribute('data-page');
    if (page === 'home' || page === 'laws' || page === 'welcome') renderHome();
    if (page === 'document') { renderDocument(); initSheet(); }
    if (page === 'search') renderSearch();
    if (page === 'books') renderBooks();
    if (page === 'memos') renderMemos();
    if (page === 'cases') renderCases();
    if (page === 'forms') renderForms();
    if (page === 'directory') renderDirectory();
    if (page === 'morath') renderMorath();
    if (page === 'procedures') renderProcedures();
    if (page === 'students') renderStudents();
    fixAnchors();
    setTimeout(fixAnchors, 250);
    healHash();
    setTimeout(healHash, 300);
    window.addEventListener('hashchange', healHash);
  });

  window.APP = { search: searchAll, normalize: normalize };
})();
