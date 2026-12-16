/* صفحة خدمات الطلبة — كل حاجة بتترسم من بيانات content/services.json (الأسعار مش مكتوبة هنا) */
(function () {
  var D = window.SERVICES_DATA || null;
  if (!D) return;

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function n(v) { return String(v == null ? '' : v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var basisTop = document.getElementById('sv-basis');
  if (basisTop && D.basis) {
    basisTop.innerHTML = '<div class="card" style="border-inline-start:4px solid #0d4a41;font-weight:600;line-height:1.8">' + esc(D.basis) + '</div>';
  }

  var pay = document.getElementById('sv-pay');
  if (pay) {
    var ip = (D.contact && D.contact.instapay) || '';
    pay.innerHTML = ip
      ? '<div class="card sv-pay"><h2>الدفع</h2><p>الدفع عبر إنستاباي على: <b dir="ltr">' + esc(ip) + '</b></p><p class="cat-note">بعد ما تبعت الطلب على واتساب، هيوصلك تأكيد بالمبلغ وطريقة الدفع.</p></div>'
      : '<div class="card sv-pay"><h2>الدفع والتواصل</h2><p style="margin:0 0 6px">الدفع عبر إنستاباي، والتواصل عبر واتساب.</p><p class="cat-note" style="margin:0">الأرقام لسه بتتظبط، وهتظهر هنا أول ما تتحدد. <b>قريب</b>.</p></div>';
  }


  /* كتاب فرقتك — جامعة ← فرقها زي ما هي في المصدر ← موادها وكتبها.
     البيانات من content/books.json (مولّدة في assets/js/books-data.js) */
  var bk = document.getElementById('sv-books');
  var B = window.BOOKS_DATA || null;
  if (bk) {
    var unis = (B && B.universities) || [];
    var labels = (B && B.statusLabels) || {};
    var help = (B && B.statusHelp) || {};
    var active = unis.filter(function (u) { return u.status === 'active'; });
    var soon = unis.filter(function (u) { return u.status !== 'active'; });
    var curU = active.length ? active[0].id : '';
    var curY = 1;
    var pick = function (arr, v, key) { return arr.filter(function (x) { return String(x[key]) === String(v); })[0]; };
    var uniNow = function () { return pick(active, curU, 'id'); };
    var chipFor = function (st) {
      var t = labels[st] || '';
      if (!t) return '';
      var cls = st === 'confirmed' ? 'chip--ok' : (st === 'common' ? 'chip--ghost' : 'chip--demo');
      return '<span class="chip ' + cls + '" title="' + esc(help[st] || '') + '">' + esc(t) + '</span>';
    };
    var booksTable = function (books) {
      if (!books.length) return '';
      return '<details open style="margin:14px 0 0"><summary style="cursor:pointer;font-size:15px;font-weight:700">الكتب المنشورة (' + esc(arabicYear(books.length)) + ' ملف)</summary>' +
        '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">' +
        '<thead><tr style="text-align:right">' +
        '<th style="padding:8px 6px;border-bottom:1px solid rgba(13,74,65,.2)">الكتاب</th>' +
        '<th style="padding:8px 6px;border-bottom:1px solid rgba(13,74,65,.2)">المجموعة</th>' +
        '<th style="padding:8px 6px;border-bottom:1px solid rgba(13,74,65,.2)">الملف</th></tr></thead><tbody>' +
        books.map(function (b) {
          return '<tr>' +
            '<td style="padding:9px 6px;border-bottom:1px solid rgba(13,74,65,.1);vertical-align:top">' + esc(b.name || 'اسم الملف مش مقروء') +
              (b.author ? '<br><span style="opacity:.8">' + esc(b.author) + '</span>' : '') +
              (b.source ? '<br><span style="opacity:.6;font-size:11.5px">' + esc(b.source) + '</span>' : '') +
              (b.status ? '<br>' + chipFor(b.status) : '') +
              (b.fileLabel ? '<br><span style="opacity:.55;font-size:11.5px;direction:ltr">' + esc(b.fileLabel) + '</span>' : '') + '</td>' +
            '<td style="padding:9px 6px;border-bottom:1px solid rgba(13,74,65,.1);vertical-align:top">' + esc(b.category || '') + '</td>' +
            '<td style="padding:9px 6px;border-bottom:1px solid rgba(13,74,65,.1);vertical-align:top">' +
              (b.url ? '<a class="xref" href="' + esc(b.url) + '" target="_blank" rel="noopener">افتح الملف ←</a>' : '') + '</td>' +
          '</tr>';
        }).join('') + '</tbody></table></div></details>';
    };
    var subjectsTable = function (subjects) {
      if (!subjects.length) return '';
      return '<h3 style="font-size:15px;margin:14px 0 8px">المواد</h3>' +
        '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">' +
        '<thead><tr style="text-align:right">' +
        '<th style="padding:8px 6px;border-bottom:1px solid rgba(13,74,65,.2)">المادة</th>' +
        '<th style="padding:8px 6px;border-bottom:1px solid rgba(13,74,65,.2)">الساعات</th>' +
        '<th style="padding:8px 6px;border-bottom:1px solid rgba(13,74,65,.2)">زي ما هو في المصدر</th></tr></thead><tbody>' +
        subjects.map(function (x) {
          return '<tr>' +
            '<td style="padding:9px 6px;border-bottom:1px solid rgba(13,74,65,.1);vertical-align:top">' + esc(x.subject) + '</td>' +
            '<td style="padding:9px 6px;border-bottom:1px solid rgba(13,74,65,.1);vertical-align:top">' + esc(x.hours || '') + '</td>' +
            '<td style="padding:9px 6px;border-bottom:1px solid rgba(13,74,65,.1);vertical-align:top"><span class="chip chip--ghost">' + esc(x.topic || '') + '</span></td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>';
    };
    var paint = function () {
      var u = uniNow() || {};
      var years = (u.years || []).slice().sort(function (a, b) { return a.year - b.year; });
      if (years.length && !pick(years, curY, 'year')) curY = years[0].year;
      var y = pick(years, curY, 'year') || {};
      var tabsY = years.map(function (yy) {
        return '<button type="button" class="filter' + (yy.year === curY ? ' is-on' : '') + '" data-y="' + yy.year + '">الفرقة ' + esc(arabicYear(yy.year)) + '</button>';
      }).join('');
      var courseLabel = function (v) {
        v = v || '';
        if (/^نعم/.test(v)) return 'متاحة';
        if (v.indexOf('جزئيًا') >= 0 || v.indexOf('جزئيا') >= 0) return 'جزئيًا';
        if (!v || v === '—') return 'مش محددة';
        return 'غير منشورة';
      };
      var booksLabel = function (v) {
        v = v || '';
        if (/^نعم/.test(v)) return 'متاحة جزئيًا';
        if (!v || v === '—') return 'مش محددة';
        return 'غير منشورة';
      };
      var statusBlock = (u.courses || u.books)
        ? '<div style="margin:6px 0 12px">' +
            '<div class="filters" style="margin-bottom:8px">' +
              '<span class="chip chip--ghost">المقررات: ' + esc(courseLabel(u.courses)) + '</span>' +
              '<span class="chip chip--ghost">الكتب: ' + esc(booksLabel(u.books)) + '</span>' +
              (u.yearsCount ? '<span class="chip chip--ghost">الفرق: ' + esc(u.yearsCount) + '</span>' : '') +
            '</div>' +
            '<details><summary style="cursor:pointer;font-size:13px;opacity:.8">تفاصيل من المصدر</summary>' +
              '<p class="cat-note" style="margin:6px 0 2px">المقررات: ' + esc(u.courses || '') + '</p>' +
              '<p class="cat-note" style="margin:0 0 2px">الكتب: ' + esc(u.books || '') + '</p>' +
              (u.note ? '<p class="cat-note" style="margin:0">ملاحظة: ' + esc(u.note) + '</p>' : '') +
            '</details>' +
          '</div>'
        : '';
      var body;
      if (!years.length) {
        body = '<p class="cat-note" style="margin:8px 0 0">المواد والكتب التفصيلية لكل فرقة لسه بتتجمع، وهتظهر هنا أول ما تتأكد من مصدرها.</p>';
      } else if (!(y.subjects || []).length && !(y.books || []).length) {
        body = '<p class="cat-note" style="margin:8px 0 0">بيانات الفرقة ' + esc(arabicYear(curY)) + ' لسه بتتجمع.</p>';
      } else {
        body = booksTable(y.books || []) + subjectsTable(y.subjects || []);
      }
      var groups = [
        { track: 'sharia', label: 'كليات الشريعة والقانون (الأزهر)' },
        { track: 'law', label: 'كليات الحقوق الحكومية' },
        { track: 'private', label: 'كليات الحقوق في الجامعات الخاصة (قائمة غير كاملة)' }
      ];
      var uniTabs = '<select id="bk-uni" aria-label="اختر الجامعة والكلية" style="width:100%;padding:11px 12px;border-radius:10px;border:1px solid rgba(13,74,65,.25);background:#fff;font:inherit">' +
        groups.map(function (g) {
          var items = unis.filter(function (x) { return (x.track || 'sharia') === g.track; });
          if (!items.length) return '';
          return '<optgroup label="' + esc(g.label) + '">' +
            items.map(function (x) {
              var collecting = x.status !== 'active';
              return '<option value="' + esc(x.id) + '"' + (x.id === curU ? ' selected' : '') + '>' +
                esc(x.short || x.name) + (x.faculty ? ' — ' + esc(x.faculty) : '') + (collecting ? ' (قيد التجميع)' : '') + '</option>';
            }).join('') + '</optgroup>';
        }).join('') + '</select>';
      var soonLine = soon.length
        ? '<p class="cat-note" style="margin:0 0 10px">' + n(soon.length) + ' كلية لسه قيد التجميع، وتقدر تختارها وتشوف حالتها ومصدرها.</p>'
        : '';
      var legacy = (u.legacyYears || []);
      var legacyHtml = '';
      if (legacy.length) {
        legacyHtml = '<details style="margin-top:14px"><summary style="cursor:pointer;font-size:13.5px;opacity:.85">النظام القديم — ٥ سنين (ملغى من ٢٠١٧)</summary>' +
          legacy.map(function (yy) {
            return '<div style="margin-top:10px"><p class="cat-note" style="margin:0 0 6px">مواد الفرقة ' + esc(arabicYear(yy.year)) + ' في النظام القديم</p>' +
              subjectsTable(yy.subjects || []) + booksTable(yy.books || []) + '</div>';
          }).join('') + '</details>';
      }
      var dur = u.durationNote ? '<p class="cat-note" style="margin:10px 0 0">' + esc(u.durationNote) + '</p>' : '';
      var src = u.source
        ? '<p class="cat-note" style="margin:10px 0 0">المصدر: <a href="' + esc(u.source) + '" target="_blank" rel="noopener">' + esc(u.source.replace(/^https?:\/\//, '')) + '</a></p>'
        : '';
      bk.innerHTML = '<div class="card">' +
        '<h2 style="font-size:19px;margin:0 0 8px">' + esc((B && B.sectionTitle) || 'مواد فرقتك ومقرراتها') + '</h2>' +
        (B && B.booksNotice ? '<p class="doc-sub" style="margin:0 0 10px">' + esc(B.booksNotice) + '</p>' : '') +
        (B && B.bookNotice ? '<p class="cat-note" style="margin:0 0 10px">' + esc(B.bookNotice) + '</p>' : '') +
        (B && B.listTitle ? '<h3 style="font-size:15px;margin:14px 0 4px">' + esc(B.listTitle) + '</h3>' : '') +
        (B && B.listNote ? '<p class="cat-note" style="margin:0 0 8px">' + esc(B.listNote) + '</p>' : '') +
        ((B && B.announcedFaculties && B.announcedFaculties.length) ? '<p class="cat-note" style="margin:0 0 8px">' +
          B.announcedFaculties.map(function (a) { return esc(a.name) + ' — ' + esc(a.note); }).join(' · ') + '</p>' : '') +
        '<div style="margin-bottom:8px">' + uniTabs + '</div>' + soonLine +
        (years.length ? '<div class="filters" style="margin-bottom:12px">' + tabsY + '</div>' : '') +
        '<div id="bk-out">' + statusBlock + body +
          (u.sourceNote ? '<p class="cat-note" style="margin:12px 0 0">' + esc(u.sourceNote) + '</p>' : '') +
          ((B && B.uploadInvite) ? '<div style="margin-top:12px;padding:10px 12px;border:1px dashed rgba(13,74,65,.35);border-radius:10px;font-size:13px">' + esc(B.uploadInvite) +
            ((D && D.contact && D.contact.whatsapp) ? ' <a class="xref" href="https://wa.me/' + esc(D.contact.whatsapp) + '" target="_blank" rel="noopener">واتساب ←</a>' : ' <span class="cat-note">(الطريقة هتظهر هنا أول ما الأرقام تتحدد)</span>') + '</div>' : '') +
        '</div>' + legacyHtml + dur + src +
      '</div>';
      var uSel = document.getElementById('bk-uni');
      if (uSel) uSel.addEventListener('change', function () { curU = uSel.value; paint(); });
      Array.prototype.forEach.call(bk.querySelectorAll('[data-y]'), function (b) {
        b.addEventListener('click', function () { curY = +b.getAttribute('data-y'); paint(); });
      });
    };
    var arabicYear = function (n) {
      var m = { 1: 'الأولى', 2: 'التانية', 3: 'التالتة', 4: 'الرابعة', 5: 'الخامسة', 6: 'السادسة' };
      return m[n] || String(n);
    };
    if (active.length) paint();
    else bk.innerHTML = '<div class="card"><h2 style="font-size:19px;margin:0 0 8px">كتاب فرقتك</h2>' +
      '<p class="cat-note" style="margin:0">الجامعات هتظهر هنا قريب.</p></div>';
  }


  /* الأعداد في الشريط والتذييل من بيانات الموقع، مش مكتوبة بالإيد */
  (function () {
    var St = window.SITE_STATS || null;
    if (!St) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-stats="laws"]'), function (el) {
      if (St.laws) el.textContent = n(St.laws) + ' قانوناً';
    });
  })();

  var lim = document.getElementById('sv-limits');
  if (lim) {
    lim.innerHTML = '<div class="card sv-limits"><h2>حدود الخدمة</h2><ul>' +
      (D.limits || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
  }
})();
