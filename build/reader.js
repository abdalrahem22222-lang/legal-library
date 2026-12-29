/* نسخة أوفلاين — قارئ مستقل بيشتغل من غير إنترنت ومن غير سيرفر */
(function () {
  var D = window.__LIB__ || { laws: [] };
  var LAWS = D.laws || [];
  var byId = {};
  LAWS.forEach(function (l) { byId[l.id] = l; });

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function toAr(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(s) {
    return String(s == null ? '' : s)
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/[٠-٩]/g, function (d) { return String(AR.indexOf(d)); })
      .replace(/[^0-9A-Za-z\u0600-\u06FF]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function words(q) { var n = norm(q); return n ? n.split(' ').filter(function (t) { return t.length > 1; }) : []; }

  var ICON = {
    search: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    print: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m20 6-11 11-5-5"/></svg>',
    back: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>'
  };

  var LV = __LEVEL_LABELS__;
  /* نفس حل دالة levelLabel في الموقع بالحرف: auto ثابت، بعده meta.levels للقانون، بعده الجدول العام */
  function levelLabel(l, lv) {
    if (lv === 'auto') return 'مطابقة نصية — تحتاج مراجعة';
    var lvls = (l && l.levels) || {};
    if (lvls[lv]) return lvls[lv];
    if (lv === 'repealed') return 'ملغاة';
    if (lv === 'visual') return LV.visual || 'نسخة مصورة — قراءة بصرية';
    return lv === 'both' ? LV.both : (lv === 'current' ? LV.current : LV.check);
  }
  function artLevelChip(l, lv) { return '<span class="chip chip--' + (lv === 'both' ? 'ok' : lv === 'current' ? 'ghost' : 'demo') + '">' + esc(levelLabel(l, lv || 'current')) + '</span>'; }

  /* ---------- search ---------- */
  function artQuery(q) {
    var n = norm(q), m = n.match(/^(?:الماده|ماده|م)\s*([0-9]{1,4})$/);
    return m ? m[1] : null;
  }
  function artHits(num) {
    var out = [];
    LAWS.forEach(function (l) {
      (l.arts || []).forEach(function (a) { if (String(a.n) === String(num)) out.push({ law: l, art: a, rep: false }); });
      (l.rep || []).forEach(function (a) { if (String(a.n) === String(num)) out.push({ law: l, art: a, rep: true }); });
    });
    return out;
  }
  function kwHits(q) {
    var tms = words(q);
    if (!tms.length) return [];
    var nq = norm(q), out = [];
    LAWS.forEach(function (l) {
      var hits = 0, best = '', bestRep = false;
      (l.arts || []).forEach(function (a) {
        var body = String(a.t || '');
        var nBody = norm(body);
        var c = 0;
        tms.forEach(function (t) { if (nBody.indexOf(t) !== -1) c++; });
        if (c) { hits += c; if (!best) { best = body; bestRep = false; } }
      });
      (l.rep || []).forEach(function (a) {
        var body = String(a.t || '');
        if (!body) return;
        var nBody = norm(body), c = 0;
        tms.forEach(function (t) { if (nBody.indexOf(t) !== -1) c++; });
        if (c) { hits += c; if (!best) { best = body; bestRep = true; } }
      });
      var inTitle = norm(l.title + ' ' + (l.subtitle || '')).indexOf(nq) !== -1 && nq.length > 2;
      if (hits || inTitle) out.push({ law: l, hits: hits, snippet: best, rep: bestRep, titleMatch: inTitle });
    });
    out.sort(function (a, b) { return (b.hits + (b.titleMatch ? 3 : 0)) - (a.hits + (a.titleMatch ? 3 : 0)); });
    return out;
  }

  /* ---------- views ---------- */
  function sub(l) {
    var t = String(l.title || ''), sb = String(l.subtitle || '');
    if (!sb) return '';
    var n1 = norm(t), n2 = norm(sb);
    if (n1 === n2 || n1.indexOf(n2) !== -1) return '';
    return sb;
  }

  function totalArts() { return LAWS.reduce(function (t, l) { return t + (l.arts || []).length; }, 0); }

  /* شارة المستوى من عدّ المواد الفعلي — مفيش ادعاء ثابت في الكود */
  function levelChip(l, withIcon) {
    var n = { both: 0, current: 0, auto: 0, check: 0 };
    (l.arts || []).forEach(function (a) { n[a.lv || 'current'] = (n[a.lv || 'current'] || 0) + 1; });
    var total = (l.arts || []).length;
    if (n.both > 0 && n.both === total) {
      return '<span class="chip chip--ok">' + (withIcon ? ICON.check + ' ' : '') + 'مقابَل على نسخ منشورة — ' + toAr(total) + ' مادة</span>';
    }
    if (n.both > 0) {
      return '<span class="chip chip--warn">مقابَل جزئيًا — ' + toAr(n.both) + ' من ' + toAr(total) + ' مادة</span>';
    }
    return '<span class="chip chip--warn">نسخة واحدة — لم تكتمل المقابلة</span>';
  }

  function lawCard(l) {
    var nRep = (l.rep || []).length;
    return '<a class="result" href="#/law/' + encodeURIComponent(l.id) + '">' +
      '<div class="result__top"><span class="chip chip--ghost">' + esc(l.catName || 'تشريع') + '</span>' +
        levelChip(l, true) + '</div>' +
      '<h2>' + esc(l.title) + '</h2>' +
      '<p class="result__snippet">' + esc(sub(l)) + '</p>' +
      '<div class="result__foot"><span>' + esc(l.version || '') + '</span><span class="go">افتح القانون ←</span></div>' +
    '</a>';
  }

  function renderHome() {
    return '<section class="doc-head"><div class="wrap">' +
      '<span class="chip">نسخة أوفلاين</span> ' +
      '<a class="chip" href="#/sums">فهرس الشروح</a>' +
      (Object.keys(D.bank || {}).length ? '<a class="chip" href="#/bank">بنك الأسئلة</a>' : '') +
      ((D.glossary || []).length ? '<a class="chip" href="#/glossary">القاموس القانوني</a>' : '') +
      ((D.forms || []).length ? '<a class="chip" href="#/forms">الصيغ والعقود</a>' : '') +
      '<a class="chip" href="#/calc">الحاسبات</a>' +
      (window.MORATH ? '<a class="chip" href="#/morath">حاسبة المواريث</a>' : '') +
      (D.dir && D.dir.courts ? '<a class="chip" href="#/dir">دليل الجهات</a>' : '') +
      ((D.intl || {}).instruments && D.intl.instruments.length ? '<a class="chip" href="#/intl">الصكوك الدولية</a>' : '') +
      '<h1 class="doc-title">المكتبة القانونية المصرية</h1>' +
      '<p class="doc-sub">' + toAr(LAWS.length) + ' قانوناً بنصها الكامل وشروحها، والبحث يعمل دون إنترنت.</p>' +
      '<dl class="doc-meta"><div><dt>القوانين</dt><dd>' + toAr(LAWS.length) + '</dd></div>' +
        '<div><dt>المواد</dt><dd>' + toAr(totalArts()) + '</dd></div>' +
        '<div><dt>مواد ملغاة</dt><dd>' + toAr(LAWS.reduce(function (t, l) { return t + (l.rep || []).length; }, 0)) + '</dd></div>' +
        '<div><dt>البحث</dt><dd>برقم المادة أو بالكلمة</dd></div></dl>' +
      '</div></section>' +
      '<main class="doc-body"><div class="wrap"><div class="results">' + LAWS.map(lawCard).join('') + '</div></div></main>';
  }

  function renderLaw(id) {
    var l = byId[id];
    if (!l) return renderHome();
    var idx = (l.arts || []).map(function (a) {
      return '<a class="idx-num idx-num--' + (a.lv || 'both') + '" href="#' + a.id + '">' + toAr(a.n) + '</a>';
    }).join('');
    if ((l.rep || []).length) {
      idx += '<span class="idx-divider">ملغاة</span>' + l.rep.map(function (a) {
        return '<a class="idx-num idx-num--repealed" href="#' + a.id + '">' + toAr(a.n) + '</a>';
      }).join('');
    }

    var body = '';
    (l.arts || []).forEach(function (a) {
      body += '<article class="article" id="' + a.id + '">' +
        '<div class="article__head">' +
          '<span class="article__num">' + toAr(a.n) + '</span>' +
          '<span class="article__label">' + esc(a.lb || ('المادة ' + toAr(a.n))) + '</span>' +
          '<span class="article__verified article__verified--' + (a.lv || 'both') + '">' + ICON.check + ' ' + levelLabel(l, a.lv || 'current') + '</span>' +
        '</div>' +
        String(a.t || '').split('\n\n').filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
        (a.nt ? '<div class="article__note">' + esc(a.nt) + '</div>' : '') +
        (a.fl
          ? '<div class="explain"><div class="explain__head"><span class="explain__chip">محتاج مراجعة</span><span class="explain__for">' + esc(a.lb || ('المادة ' + toAr(a.n))) + '</span></div><p class="explain__body">' + esc(a.fl) + '</p></div>'
          : (a.ex
            ? '<div class="explain"><div class="explain__head"><span class="explain__for">' + esc(a.lb || ('المادة ' + toAr(a.n))) + '</span></div><p class="explain__body">' + esc(a.ex) + '</p></div>'
            : '')) +
      '</article>';
    });

    if ((l.rep || []).length) {
      var prev = null;
      body += '<section class="rep-block" id="repealed"><div class="rep-head"><h2>المواد الملغاة</h2>' +
        '<span class="chip chip--repealed">' + toAr(l.rep.length) + ' مادة ملغاة</span></div>' +
        '<p class="rep-note">المواد دي مش جزء من القانون الساري. النص المعروض هو النص القديم قبل الإلغاء. بتفضل ظاهرة هنا وفي البحث للتوثيق، ومش بتتحسب ضمن مواد القانون النافذة.</p>' +
        l.rep.map(function (a) {
          var note = String(a.nt || '').trim();
          var show = note && note !== prev; prev = note || prev;
          return '<article class="article article--repealed" id="' + a.id + '">' +
            '<div class="article__head"><span class="article__num">' + toAr(a.n) + '</span>' +
              '<span class="article__label">' + esc(a.lb || ('المادة ' + toAr(a.n))) + '</span>' +
              '<span class="article__repealed">ملغاة</span></div>' +
            (a.t ? String(a.t).split('\n\n').filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('')
                  : '<p class="rep-missing">النص الأصلي للمادة دي مش متاح من مصدر موثّق لحد الآن، فما بنكتبهوش. الإلغاء نفسه مثبت في المصدر.</p>') +
            (show ? '<div class="article__repealnote"><b>سبب الإلغاء:</b> ' + esc(note) + '</div>' : '') +
          '</article>';
        }).join('') + '</section>';
    }

    var n = { both: 0, auto: 0, current: 0, check: 0 };
    (l.arts || []).forEach(function (a) { n[a.lv || 'current'] = (n[a.lv || 'current'] || 0) + 1; });

    return '<section class="doc-head"><div class="wrap">' +
      '<a class="chip chip--ghost" href="#/">' + ICON.back + ' كل القوانين</a> ' +
      '<span class="chip">' + esc(l.catName || '') + '</span> ' +
      levelChip(l, true) +
      (l.status ? ' <span class="chip ' + (/ملغى|مؤجل/.test(l.status) ? 'chip--repealed' : 'chip--ok') + '">' + esc(l.status) + '</span>' : '') +
      '<h1 class="doc-title">' + esc(l.title) + '</h1>' +
      (sub(l) ? '<p class="doc-sub">' + esc(sub(l)) + '</p>' : '') +
      '<dl class="doc-meta">' +
        '<div><dt>النسخة</dt><dd>' + esc(l.version || '—') + '</dd></div>' +
        '<div><dt>آخر تحقق</dt><dd>' + esc(l.retrieved || '—') + '</dd></div>' +
        '<div><dt>التحقق</dt><dd>' + toAr(n.both) + ' ' + levelLabel(l, 'both') + ' · ' + toAr(n.current || 0) + ' ' + levelLabel(l, 'current') + ' · ' + toAr(n.auto || 0) + ' ' + levelLabel(l, 'auto') + ' · ' + toAr(n.check) + ' ' + levelLabel(l, 'check') + '</dd></div>' +
        ((l.rep || []).length ? '<div><dt>ملغاة</dt><dd>' + toAr(l.rep.length) + ' مادة</dd></div>' : '') +
        ((l.amendIndex || []).length ? '<div><dt>التعديلات</dt><dd>' + toAr(l.amendIndex.length) + ' قانون معدِّل</dd></div>' : '') +
      '</dl>' +
      '<div class="doc-actions"><button class="btn btn--ghost btn--sm" id="btn-print">' + ICON.print + ' طباعة / حفظ PDF</button></div>' +
      '<details class="notice" style="margin-top:14px"><summary><b>مصادر التحقق</b></summary>' +
        '<ul style="margin:10px 0 0;line-height:2">' + (l.sources || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
        (l.method ? '<p style="margin:10px 0 0;line-height:2">' + esc(l.method) + '</p>' : '') +
        ((l.repRanges || []).length ? '<div style="margin:10px 0 0;line-height:2"><b>نطاقات ملغاة بنص القانون الملغي:</b><ul style="margin:6px 0 0;padding-inline-start:18px">' + l.repRanges.map(function (r) { return '<li>المواد ' + toAr(r.f) + '–' + toAr(r.t) + ' — ' + esc(r.n) + '</li>'; }).join('') + '</ul></div>' : '') +
        ((l.amendIndex || []).length ? '<div style="margin:12px 0 0;line-height:2"><b>التعديلات المنشورة في المكتبة (' + toAr(l.amendIndex.length) + '):</b> ' +
          'كل سطر قانون عدّل مواد القانون ده، وتاريخ نشره، وعدد المواد اللي اتعدلت بيه، ولينك أول مادة معدلة فيه.' +
          '<ul style="margin:6px 0 0;padding-inline-start:18px">' + l.amendIndex.map(function (a) {
            return '<li>' + esc(a.law) + (a.date ? ' — الجريدة الرسمية ' + esc(a.date) : ' — التاريخ مش منشور مع المادة') +
              ' — ' + toAr(a.count) + ' مادة، <a href="#' + a.first.aid + '">ابدأ من المادة ' + toAr(a.first.n) + '</a></li>';
          }).join('') + '</ul></div>' : '') +
      '</details>' +
      '</div></section>' +
      '<main class="doc-body"><div class="wrap"><div class="doc-layout">' +
        '<aside class="index-col"><div class="index-card"><h3>فهرس المواد</h3><ul class="index-list"><li class="idx-grid">' + idx + '</li></ul></div></aside>' +
        '<div class="article-col"><div class="article-body">' + body + '</div></div>' +
      '</div></div></main>';
  }

  function renderSearch(q) {
    var num = artQuery(q);
    var html = '<section class="doc-head"><div class="wrap"><h1 class="doc-title">نتائج البحث</h1><p class="doc-sub">' + esc(q) + '</p></div></section>' +
      '<main class="doc-body"><div class="wrap"><div class="results">';
    if (num) {
      var hits = artHits(num);
      html += hits.length ? hits.map(function (h) {
        return '<a class="result' + (h.rep ? ' result--repealed' : '') + '" href="#/law/' + encodeURIComponent(h.law.id) + '#' + h.art.id + '">' +
          '<div class="result__top"><span class="chip chip--ghost">مادة ' + toAr(h.art.n) + '</span>' +
            (h.rep ? '<span class="chip chip--repealed">ملغاة</span>' : artLevelChip(h.law, h.art.lv)) + '</div>' +
          '<h2>' + esc(h.law.title) + '</h2>' +
          '<p class="result__snippet">' + (h.art.t ? esc(h.art.t) : '<i>النص الأصلي لهذه المادة غير متاح من مصدر موثّق، لكن الإلغاء مثبت.</i>') + '</p>' +
          '<div class="result__foot"><span>' + (h.rep ? 'مادة ملغاة — ليست جزءًا من القانون الساري' : '') + '</span><span class="go">افتح المادة ←</span></div>' +
        '</a>';
      }).join('') : '<div class="empty"><h2>لا توجد مادة بهذا الرقم</h2></div>';
    } else {
      var res = kwHits(q);
      html += res.length ? res.map(function (r) {
        return '<a class="result" href="#/law/' + encodeURIComponent(r.law.id) + '">' +
          '<div class="result__top"><span class="chip chip--ghost">' + esc(r.law.catName || '') + '</span>' +
            (r.hits ? '<span class="chip chip--ok">' + toAr(r.hits) + ' تطابق</span>' : '') + '</div>' +
          '<h2>' + esc(r.law.title) + '</h2>' +
          '<p class="result__snippet">' + (r.snippet ? (r.rep ? 'مادة ملغاة — ' : '') + esc(r.snippet.slice(0, 320)) : esc(r.law.subtitle || '')) + '</p>' +
          '<div class="result__foot"><span>' + esc(r.law.version || '') + '</span><span class="go">افتح القانون ←</span></div>' +
        '</a>';
      }).join('') : '<div class="empty"><h2>لا توجد نتائج</h2><p>جرّب كلمة أخرى، أو رقم مادة مثل «مادة ٥٤».</p></div>';
    }
    return html + '</div></div></main>';
  }

  function sumCount(l) {
    return (l.arts || []).filter(function (a) { return a.ex || a.fl; }).length;
  }

  function renderSums(lawId) {
    if (!lawId) {
      var total = LAWS.reduce(function (t, l) { return t + sumCount(l); }, 0);
      return '<section class="doc-head"><div class="wrap">' +
        '<span class="chip">فهرس الشروح</span>' +
        '<h1 class="doc-title">شروح مواد القوانين</h1>' +
        '<p class="doc-sub">' + toAr(total) + ' شرحاً في ' + toAr(LAWS.length) + ' قانوناً، وكل شرح يُقرأ مع نص مادته.</p>' +
        '</div></section>' +
        '<main class="doc-body"><div class="wrap"><div class="results">' +
        LAWS.map(function (l) {
          return '<a class="result" href="#/sums/' + encodeURIComponent(l.id) + '">' +
            '<div class="result__top"><span class="chip chip--ghost">' + esc(l.catName || 'تشريع') + '</span>' +
              '<span class="chip chip--ok">' + toAr(sumCount(l)) + ' شرح</span></div>' +
            '<h2>' + esc(l.title) + '</h2>' +
            '<p class="result__snippet">' + toAr((l.arts || []).length) + ' مادة · ' + toAr(sumCount(l)) + ' شرح</p>' +
            '<div class="result__foot"><span>' + esc(l.version || '') + '</span><span class="go">افتح الشروح ←</span></div>' +
          '</a>';
        }).join('') +
        '</div></div></main>';
    }
    var l = byId[lawId];
    if (!l) return renderSums();
    var items = (l.arts || []).filter(function (a) { return a.ex || a.fl; }).map(function (a) {
      return '<article class="article" id="s' + a.n + '">' +
        '<div class="article__head">' +
          '<span class="article__num">' + toAr(a.n) + '</span>' +
          '<span class="article__label">' + esc(a.lb || ('المادة ' + toAr(a.n))) + '</span>' +
          '<a class="article__verified" href="#/law/' + encodeURIComponent(l.id) + '#' + a.id + '">النص الكامل</a>' +
        '</div>' +
        (a.fl
          ? '<div class="explain"><div class="explain__head"></div><p class="explain__body">' + esc(a.fl) + '</p></div>'
          : '<p>' + esc(a.ex) + '</p>') +
      '</article>';
    }).join('');
    return '<section class="doc-head"><div class="wrap">' +
      '<a class="chip" href="#/sums">كل الشروح</a>' +
      '<h1 class="doc-title">شروح ' + esc(l.title) + '</h1>' +
      '<p class="doc-sub">' + (sumCount(l) ? toAr(sumCount(l)) + ' شرحاً مرتباً على أرقام المواد.' : 'لا شروح لهذا القانون بعد.') + '</p>' +
      '</div></section>' +
      '<main class="doc-body"><div class="wrap">' + (items || '<div class="empty"><h2>لا توجد شروح لهذا القانون</h2></div>') + '</div></main>';
  }


  /* ---------- الصيغ والحاسبات والصكوك وبنك الأسئلة ---------- */
  var FORMS = (D.forms || []);
  var INTL = (D.intl || { instruments: [], egyptian_rules: [] });
  var BANK = (D.bank || {});

  function renderFormsOffline() {
    if (!FORMS.length) return '<main class="doc-body"><div class="wrap"><div class="empty"><h2>لا توجد صيغ في هذه النسخة</h2></div></div></main>';
    return '<header class="doc-head"><div class="wrap"><h1 class="doc-title">الصيغ والعقود</h1>' +
      '<p class="doc-sub">' + toAr(FORMS.length) + ' صيغة. البنود المنقوطة أماكن تُملأ، وراجع البيانات والتواريخ والمبالغ قبل الاستخدام.</p></div></header>' +
      '<main class="doc-body"><div class="wrap">' + FORMS.map(function (f) {
        return '<section class="off-card" id="' + f.id + '"><h2>' + esc(f.title) + '</h2>' +
          '<p class="doc-sub">' + esc(f.desc || '') + '</p>' +
          (f.lines || []).map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') +
          '<p class="off-note">صيغة من إعداد المكتبة، وليست نموذجاً رسمياً.</p></section>';
      }).join('') + '</div></main>';
  }

  function renderCalcOffline() {
    return '<header class="doc-head"><div class="wrap"><h1 class="doc-title">الحاسبات</h1>' +
      '<p class="doc-sub">النتيجة تقديرية، والجهة المختصة هي التي تحدد الرسم النهائي والميعاد.</p></div></header>' +
      '<main class="doc-body"><div class="wrap">' +
      '<section class="off-card"><h2>رسوم الدعاوى</h2>' +
      '<p class="doc-sub">فئات المادة ١ من قانون الرسوم القضائية ٩٠/١٩٤٤، بحد المادة ٩.</p>' +
      '<input id="of-fee" type="number" inputmode="numeric" placeholder="قيمة الطلب بالجنيه" class="off-input">' +
      '<div id="of-fee-out" class="doc-sub"></div>' +
      '<p class="off-note">٢% لغاية ٢٥٠ جنيهاً، و٣% حتى ٢٠٠٠، و٤% حتى ٤٠٠٠، و٥% لما زاد، وبحد ألف جنيه للرسوم النسبية.</p></section>' +
      '<section class="off-card"><h2>ميعاد الاستئناف</h2>' +
      '<p class="doc-sub">المادة ٢٢٧ من قانون المرافعات: ٤٠ يوماً، و١٥ في المستعجلة، و٦٠ للنائب العام.</p>' +
      '<input id="of-date" type="date" class="off-input">' +
      '<select id="of-kind" class="off-input"><option value="40">حكم عادي — ٤٠ يوماً</option><option value="15">مستعجل — ١٥ يوماً</option><option value="60">النائب العام — ٦٠ يوماً</option></select>' +
      '<div id="of-date-out" class="doc-sub"></div>' +
      '<p class="off-note">لا تحسب العطلة القضائية ولا انقطاع الميعاد؛ راجع قلم الكتاب.</p></section>' +
      '<section class="off-card"><h2>مكافأة نهاية الخدمة</h2>' +
      '<p class="doc-sub">المادة ١٢٦ من ١٢/٢٠٠٣ والمادة ١٧٢ من ١٤/٢٠٢٥، ونصّهما واحد.</p>' +
      '<input id="of-wage" type="number" inputmode="numeric" placeholder="آخر أجر شهري" class="off-input">' +
      '<input id="of-years" type="number" inputmode="decimal" placeholder="عدد السنوات" class="off-input">' +
      '<label class="off-note"><input id="of-ins" type="checkbox"> له حقوق تأمينية عن هذه المدة</label>' +
      '<div id="of-eos-out" class="doc-sub"></div>' +
      '<p class="off-note">نصف شهر عن كل سنة من الخمس الأولى، وشهر عن كل سنة تالية، على آخر أجر، ولا مكافأة إن كانت له حقوق تأمينية عن المدة.</p></section>' +
      '</div></main>';
  }

  function bindCalc() {
    var f = document.getElementById('of-fee');
    var out = document.getElementById('of-fee-out');
    if (f) f.addEventListener('input', function () {
      var v = parseFloat(f.value || '0');
      if (!v || v <= 0) { out.textContent = ''; return; }
      var br = [[250, 0.02], [2000, 0.03], [4000, 0.04], [Infinity, 0.05]];
      var prev = 0, total = 0;
      br.forEach(function (b) { if (v > prev) { total += (Math.min(v, b[0]) - prev) * b[1]; prev = Math.min(v, b[0]); } });
      var capped = total > 1000; if (capped) total = 1000;
      out.textContent = 'الرسم التقديري: ' + toAr(Math.round(total * 100) / 100) + ' جنيه' + (capped ? ' (بحد ألف جنيه)' : '');
    });
    var d = document.getElementById('of-date'), k = document.getElementById('of-kind'), o = document.getElementById('of-date-out');
    function calcDate() {
      if (!d || !d.value) { if (o) o.textContent = ''; return; }
      var days = parseInt(k.value, 10);
      var end = new Date(new Date(d.value + 'T00:00:00').getTime() + days * 86400000);
      o.textContent = 'آخر يوم مقدَّر: ' + toAr(end.getDate() + '/' + (end.getMonth() + 1) + '/' + end.getFullYear());
    }
    if (d) d.addEventListener('change', calcDate);
    if (k) k.addEventListener('change', calcDate);
    var w = document.getElementById('of-wage'), y = document.getElementById('of-years'),
        ins = document.getElementById('of-ins'), eo = document.getElementById('of-eos-out');
    function eos() {
      if (!eo) return;
      var wage = parseFloat((w && w.value) || '0'), years = parseFloat((y && y.value) || '0');
      if (!wage || !years) { eo.textContent = ''; return; }
      if (ins && ins.checked) { eo.textContent = 'لا مكافأة عن هذه المدة بمقتضى المادتين.'; return; }
      var first = Math.min(years, 5), rest = Math.max(years - 5, 0);
      eo.textContent = 'المكافأة التقديرية: ' + toAr(Math.round(first * wage / 2 + rest * wage)) + ' جنيه';
    }
    if (w) w.addEventListener('input', eos);
    if (y) y.addEventListener('input', eos);
    if (ins) ins.addEventListener('change', eos);
  }

  function renderIntlOffline() {
    return '<header class="doc-head"><div class="wrap"><h1 class="doc-title">الصكوك الدولية</h1>' +
      '<p class="doc-sub">صكوك دولية لا تشريع مصري.</p></div></header>' +
      '<main class="doc-body"><div class="wrap">' +
      INTL.instruments.map(function (x) {
        return '<section class="off-card"><h2>' + esc(x.name) + '</h2>' +
          '<p class="doc-sub">' + esc(x.adopted || '') + ' · ' + esc(x.egypt_status || '') + '</p>' +
          '<p>' + esc(x.what || '') + '</p><p class="off-note">عند مصر: ' + esc(x.egypt_date || '') + '</p></section>';
      }).join('') + '</div></main>';
  }

  function renderBankOffline() {
    var ids = Object.keys(BANK);
    if (!ids.length) return '<main class="doc-body"><div class="wrap"><div class="empty"><h2>لا يوجد بنك أسئلة في هذه النسخة</h2></div></div></main>';
    var total = ids.reduce(function (t, id) { return t + BANK[id].qs.length; }, 0);
    return '<header class="doc-head"><div class="wrap"><h1 class="doc-title">بنك الأسئلة</h1>' +
      '<p class="doc-sub">' + toAr(total) + ' سؤالاً في ' + toAr(ids.length) + ' قانوناً.</p></div></header>' +
      '<main class="doc-body"><div class="wrap">' + ids.map(function (id) {
        var b = BANK[id];
        return '<section class="off-card"><h2>' + esc(b.title) + ' <span class="chip chip--ghost">' + toAr(b.qs.length) + ' سؤالاً</span></h2>' +
          b.qs.slice(0, 400).map(function (q) {
            return '<details class="off-q"><summary>' + esc((q[1] || '') + ' — ' + q[3]) + '</summary><p>' + esc(q[4]) + '</p></details>';
          }).join('') +
          (b.qs.length > 400 ? '<p class="off-note">تُعرض ٤٠٠ من ' + toAr(b.qs.length) + ' في النسخة الأوفلاين.</p>' : '') +
          '</section>';
      }).join('') + '</div></main>';
  }

  var app = document.getElementById('app');
  /* ---------- دليل الجهات (من نفس ملف بيانات الموقع) ---------- */
  function cnt(v, one, two, few, many) {
    v = Number(v) || 0;
    if (v === 1) return one;
    if (v === 2) return two;
    if (v >= 3 && v <= 10) return toAr(v) + ' ' + few;
    return toAr(v) + ' ' + many;
  }

  function byGov(items) {
    var g = {}, order = [];
    (items || []).forEach(function (it) {
      var k = it.gov || 'غير محدد';
      if (!g[k]) { g[k] = []; order.push(k); }
      g[k].push(it);
    });
    order.sort(function (a, b) { return g[b].length - g[a].length || String(a).localeCompare(String(b), 'ar'); });
    return order.map(function (k) { return { gov: k, items: g[k] }; });
  }

  function govBlocks(groups, rowFn, noun) {
    noun = noun || ['مقر واحد', 'مقران', 'مقرات', 'مقراً'];
    return groups.map(function (g) {
      return '<details class="card" style="margin-bottom:10px">' +
        '<summary style="cursor:pointer;font-weight:600;padding:4px 0">' + esc(g.gov) +
        ' <span class="chip chip--ghost">' + cnt(g.items.length, noun[0], noun[1], noun[2], noun[3]) + '</span></summary>' +
        '<ul style="margin:10px 0 0;padding-inline-start:18px;line-height:1.95;font-size:14px">' +
        g.items.map(rowFn).join('') + '</ul></details>';
    }).join('');
  }

  function renderDir() {
    var G = D.dir || {};
    var courts = G.courts || null, n21 = G.notary2021 || null, post = G.notaryPost || null, portal = G.notary || null;
    var head = '<section class="doc-head"><div class="wrap">' +
      '<a class="chip chip--ghost" href="#/">' + ICON.back + ' كل القوانين</a> <span class="chip">دليل الجهات</span>' +
      '<h1 class="doc-title">دليل الجهات والمقرات</h1>' +
      '<p class="doc-sub">المحاكم ومقرات الشهر العقاري والمنافذ البريدية، منقولة كما تنشرها الجهات نفسها، من نفس ملف بيانات الموقع.</p>' +
      '<dl class="doc-meta">' +
        (courts ? '<div><dt>المحاكم</dt><dd>' + toAr(courts.items.length) + '</dd></div>' : '') +
        (n21 ? '<div><dt>مقرات ٢٠٢١</dt><dd>' + toAr(n21.items.length) + '</dd></div>' : '') +
        (post ? '<div><dt>منافذ بريدية</dt><dd>' + toAr(post.items.length) + '</dd></div>' : '') +
        (portal ? '<div><dt>منافذ البوابة</dt><dd>' + toAr(portal.items.length) + '</dd></div>' : '') +
      '</dl></div></section>';
    var body = '';

    if (courts) {
      body += '<section style="margin-bottom:26px">' +
        '<h2 class="about-h2">المحاكم <span class="chip chip--ghost">' + cnt(courts.items.length, 'محكمة واحدة', 'محكمتان', 'محاكم', 'محكمة') + ' في ' +
          cnt(byGov(courts.items).length, 'محافظة واحدة', 'محافظتين', 'محافظات', 'محافظة') + '</span></h2>' +
        '<p class="doc-sub">' + esc(courts.note || '') + ' المصدر: ' + esc(courts.source || '') + '</p>' +
        govBlocks(byGov(courts.items), function (c) {
          return '<li><b>' + esc(c.name) + '</b>' + (c.degree ? ' <span class="cat-note">' + esc(c.degree) + '</span>' : '') +
            (c.address ? '<div class="cat-note">' + esc(c.address) + '</div>' : '') + '</li>';
        }, ['محكمة واحدة', 'محكمتان', 'محاكم', 'محكمة']) + '</section>';
    }

    if (n21) {
      body += '<section style="margin-bottom:26px">' +
        '<h2 class="about-h2">' + esc(n21.title || 'مقرات الشهر العقاري ٢٠٢١') + ' <span class="chip chip--ghost">' +
          cnt(n21.items.length, 'مقر واحد', 'مقران', 'مقرات', 'مقراً') + ' في ' +
          cnt(byGov(n21.items).length, 'محافظة واحدة', 'محافظتين', 'محافظات', 'محافظة') + '</span></h2>' +
        '<p class="doc-sub">' + esc(n21.intro || '') + ' المصدر: ' + esc(n21.source || '') + '</p>' +
        govBlocks(byGov(n21.items), function (c) {
          return '<li><b>' + esc(c.name) + '</b>' + (c.address ? '<div class="cat-note">' + esc(c.address) + '</div>' : '') + '</li>';
        }) + '</section>';
    }

    if (post) {
      body += '<section style="margin-bottom:26px">' +
        '<h2 class="about-h2">' + esc(post.title || 'المنافذ البريدية') + ' <span class="chip chip--ghost">' +
          cnt(post.items.length, 'منفذ واحد', 'منفذان', 'منافذ', 'منفذاً') + ' في ' +
          cnt(byGov(post.items).length, 'محافظة واحدة', 'محافظتين', 'محافظات', 'محافظة') + '</span></h2>' +
        '<p class="doc-sub">' + esc(post.intro || '') + '</p>' +
        (post.pagesNote ? '<p class="cat-note">' + esc(post.pagesNote) + '</p>' : '') +
        govBlocks(byGov(post.items), function (c) {
          return '<li><b>م' + toAr(c.no) + ' — ' + esc(c.name) + '</b>' +
            (c.address ? '<div class="cat-note">' + esc(c.address) + '</div>' : '') + '</li>';
        }, ['منفذ واحد', 'منفذان', 'منافذ', 'منفذاً']) + '</section>';
    }

    if (portal) {
      body += '<section style="margin-bottom:26px">' +
        '<h2 class="about-h2">' + esc(portal.title || 'منافذ الشهر العقاري على البوابة') + ' <span class="chip chip--ghost">' +
          cnt(portal.items.length, 'منفذ واحد', 'منفذان', 'منافذ', 'منفذاً') + '</span></h2>' +
        '<p class="doc-sub">' + esc(portal.intro || '') + ' المصدر: ' + esc(portal.source || '') +
          (portal.retrieved ? ' — ' + esc(portal.retrieved) : '') + '</p>' +
        govBlocks(byGov(portal.items), function (c) {
          return '<li><b>' + esc(c.name) + '</b>' + (c.cat ? ' <span class="cat-note">' + esc(c.cat) + '</span>' : '') +
            (c.address ? '<div class="cat-note">' + esc(c.address) + '</div>' : '') + '</li>';
        }, ['منفذ واحد', 'منفذان', 'منافذ', 'منفذاً']) + '</section>';
    }

    (G.sections || []).forEach(function (s) {
      body += '<section style="margin-bottom:26px">' +
        '<h2 class="about-h2">' + esc(s.title) + '</h2>' +
        (s.sub ? '<p class="doc-sub">' + esc(s.sub) + '</p>' : '') +
        (s.items || []).map(function (it) {
          return '<div class="card" style="margin-bottom:10px">' +
            '<div class="result__top"><span class="chip chip--ghost">' + esc(it.kind || '') + '</span></div>' +
            '<h3 style="margin:6px 0;font-size:16px">' + esc(it.name) + '</h3>' +
            '<p class="result__snippet">' + esc(it.what || '') + '</p>' +
            (it.note ? '<p class="cat-note">' + esc(it.note) + '</p>' : '') +
            (it.url ? '<p class="cat-note">' + esc(it.urlLabel || '') + ': <span dir="ltr" style="word-break:break-all;overflow-wrap:anywhere">' + esc(it.url) + '</span></p>' : '') +
            '</div>';
        }).join('') + '</section>';
    });

    return head + '<main class="doc-body"><div class="wrap">' + (body || '<p class="doc-sub">لا يوجد دليل في هذه النسخة.</p>') + '</div></main>';
  }

  function renderMorathOffline() {
    var M = window.MORATH;
    if (!M) return '<header class="doc-head"><div class="wrap"><h1 class="doc-title">حاسبة المواريث</h1></div></header><main class="doc-body"><div class="wrap"><p class="doc-sub">تعذر تحميل المحرك في هذه النسخة.</p></div></main>';
    var groups = [];
    M.heirs.forEach(function (h) {
      var g = groups.filter(function (x) { return x.name === h.group; })[0];
      if (!g) { g = { name: h.group, items: [] }; groups.push(g); }
      g.items.push(h);
    });
    return '<header class="doc-head"><div class="wrap"><h1 class="doc-title">حاسبة المواريث</h1>' +
      '<p class="doc-sub">على نصوص قانون المواريث ٧٧ لسنة ١٩٤٣، مع بيان المادة التي أنتجت كل نصيب. والنتيجة تقديرية، وما لا يحسمه النص لا يُحسب.</p></div></header>' +
      '<main class="doc-body"><div class="wrap">' +
      '<section class="off-card"><h2>الورثة</h2>' +
      '<p class="doc-sub">زد العدد لكل وارث موجود، والباقي صفر.</p>' +
      groups.map(function (g) {
        return '<h3 class="off-h3">' + esc(g.name) + '</h3>' + g.items.map(function (h) {
          return '<div class="off-row"><span>' + esc(h.label) + '</span>' +
            '<input type="number" min="0" max="' + h.max + '" value="0" inputmode="numeric" class="off-num" id="mm-' + h.key + '" aria-label="' + esc(h.label) + '"></div>';
        }).join('');
      }).join('') +
      window.MORATH_FIELDS.markup('mm-kin') +
      window.MORATH_FIELDS.specialMarkup('mm-special') +
      '<div class="off-row"><span>قيمة التركة بالجنيه (اختياري)</span><input type="number" min="0" id="mm-estate" inputmode="numeric" class="off-num"></div>' +
      '<p style="margin-top:12px"><button type="button" class="off-btn" id="mm-run">احسب الأنصباء</button></p>' +
      '<div id="mm-out" class="doc-sub" style="margin-top:12px"></div>' +
      '</section></div></main>';
  }

  function bindMorath() {
    var M = window.MORATH;
    var btn = document.getElementById('mm-run');
    if (!M || !btn) return;
    var kinFields = window.MORATH_FIELDS.bind('mm-kin', '#/law/morath-1943#a٣١', function () { document.getElementById('mm-out').innerHTML = ''; });
    var specialFields = window.MORATH_FIELDS.specialBind('mm-special', function () { document.getElementById('mm-out').innerHTML = ''; });
    function ar2(v) { return toAr(v); }
    function ft(f) { return !f ? '—' : (f.d === 1 ? ar2(f.n) : ar2(f.n) + '/' + ar2(f.d)); }
    function run() {
      var input = { kin: kinFields.read(), special:specialFields.read() };
      M.heirs.forEach(function (h) { var el = document.getElementById('mm-' + h.key); input[h.key] = el ? (parseInt(el.value, 10) || 0) : 0; });
      var est = document.getElementById('mm-estate');
      input.estate = est && est.value !== '' ? Number(est.value) : null;
      var res = M.compute(input);
      var out = document.getElementById('mm-out');
      if (!res.ok) { out.innerHTML = '<p>' + esc(res.message) + '</p>'; return; }
      if (res.resultNote) { out.innerHTML='<div class="off-note"><b>'+esc(res.mode)+'</b><p>'+esc(res.resultNote)+'</p></div>'; return; }
      var head = '<p><span class="chip chip--ghost">أصل المسألة: ' + ar2(res.base) + '</span> <span class="chip chip--ghost">' + esc(res.mode) + '</span></p>';
      if (!res.presentable) {
        out.innerHTML = res.flags.map(function (f) {
          return '<div class="off-note" style="border:1px solid #e6cf9a;background:#fdf7e7;border-radius:10px;padding:10px;margin-bottom:8px">' +
            '<b>' + esc(f.title) + '</b><br>' + esc(f.reason) +
            '<br><span class="cat-note">المواد: ' + f.articles.map(function (a) { return 'م' + ar2(a); }).join('، ') + '</span></div>';
        }).join('') + '<p><b>لم تُحسب أنصبة.</b> هذه الواقعة تحتاج مراجعة بشرية.</p>';
        return;
      }
      var rows = res.rows.filter(function (r) { return r.status !== 'محجوب'; });
      var blocked = res.rows.filter(function (r) { return r.status === 'محجوب'; });
      out.innerHTML = head + rows.map(function (r) {
        return '<div class="off-row" style="align-items:flex-start"><span>' + esc(r.label) + (r.count > 1 ? ' (' + ar2(r.count) + ')' : '') +
          '<br><span class="cat-note">' + esc(r.status) + ': ' + esc(r.note) + ' (م' + r.articles.map(ar2).join('، م') + ')</span></span>' +
          '<b style="white-space:nowrap">' + ft(r.share) + '</b></div>' +
          (res.estate != null ? '<div class="cat-note" style="margin:-4px 0 8px">' + ar2(Math.round((r.amount || 0) * 100) / 100) + ' جنيه</div>' : '');
      }).join('') +
      (res.afterNote ? '<p class="cat-note">'+esc(res.afterNote)+'</p>' : '') +
      (blocked.length ? '<p class="cat-note">محجوبون: ' + blocked.map(function (r) { return esc(r.label) + ' (' + esc(r.note) + ')'; }).join('، ') + '</p>' : '') +
      '<p class="cat-note">الأنصبة على المواد المذكورة، ولا تشمل الوصية والدين والتجهيز (المادة ٤). والنص المعمول به هو النص الرسمي المنشور في الجريدة الرسمية.</p>';
    }
    btn.addEventListener('click', run);
  }

  function route() {
    var h = (location.hash || '#/').replace(/^#\/?/, '');
    var body;
    if (!h) body = renderHome();
    else if (h.indexOf('law/') === 0) body = renderLaw(decodeURIComponent(h.slice(4)));
    else if (h.indexOf('sums') === 0) {
      var sid = h.indexOf('sums/') === 0 ? decodeURIComponent(h.slice(5)) : '';
      body = renderSums(sid);
    }
    else if (h.indexOf('search') === 0) {
      var m = h.match(/[?&]q=([^&]*)/);
      body = renderSearch(decodeURIComponent(m ? m[1] : ''));
    }
    else if (h === 'glossary') body = '<header class="doc-head"><div class="wrap"><h1 class="doc-title">القاموس القانوني المبسط</h1><p class="doc-sub">معاني المصطلحات مع روابط موادها.</p></div></header><main class="doc-body"><div class="wrap" id="gl-off"></div></main>';
    else if (h.indexOf('forms') === 0) body = renderFormsOffline();
    else if (h.indexOf('calc') === 0) body = renderCalcOffline();
    else if (h.indexOf('morath') === 0) body = renderMorathOffline();
    else if (h.indexOf('dir') === 0) body = renderDir();
    else if (h.indexOf('intl') === 0) body = renderIntlOffline();
    else if (h.indexOf('bank') === 0) body = renderBankOffline();
    else body = renderHome();
    app.innerHTML = body;
    if (h === 'glossary') window.LEGAL_GLOSSARY.mount(document.getElementById('gl-off'), D.glossary, true);
    var pf = document.getElementById('print-foot');
    if (pf) pf.textContent = (h.indexOf('law/') === 0) ? (byId[decodeURIComponent(h.slice(4))] || {}).title || '' : '';
    bindCalc();
    bindMorath();
    var pr = document.getElementById('btn-print');
    if (pr) pr.addEventListener('click', function () { window.print(); });
    var anchor = (location.hash.split('#')[2] || '');
    try { anchor = decodeURIComponent(anchor); } catch (err) {}
    if (anchor) { var t = document.getElementById(anchor); if (t) t.scrollIntoView({ block: 'start' }); }
    else window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);

  document.getElementById('q-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = document.getElementById('q').value.trim();
    if (v) location.hash = '#/search?q=' + encodeURIComponent(v);
  });

  route();
})();
