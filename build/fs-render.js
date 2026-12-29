(function () {
  var D = (window.FACULTY_DATA || {}).faculties || [];
  var f = document.getElementById('fs-faculty'), y = document.getElementById('fs-year');
  var out = document.getElementById('fs-out'), cnt = document.getElementById('fs-count');
  if (!f || !out) return;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var GROUPS = [['sharia', 'كليات الشريعة والقانون (الأزهر)'], ['law', 'كليات الحقوق الحكومية'], ['private', 'كليات الحقوق الخاصة']];
  f.innerHTML = GROUPS.map(function (g) {
    var items = D.filter(function (x) { return x.track === g[0]; });
    if (!items.length) return '';
    return '<optgroup label="' + g[1] + '">' + items.map(function (x) {
      return '<option value="' + esc(x.id) + '">' + esc(x.name) + '</option>';
    }).join('') + '</optgroup>';
  }).join('');
  for (var i = 1; i <= 5; i++) y.insertAdjacentHTML('beforeend', '<option value="' + i + '">الفرقة ' + ar(i) + '</option>');
  function current() { return D.filter(function (x) { return x.id === f.value; })[0]; }
  function srcLine(v) {
    if (!v) return '';
    var bits = [];
    if (v.sourceUrl) bits.push('المصدر: <a class="xref" href="' + esc(v.sourceUrl) + '" target="_blank" rel="noopener">صفحة الكلية</a>');
    else bits.push('مصدر رسمي غير متاح');
    if (v.sourceNote) bits.push(esc(v.sourceNote));
    if (v.sourceDate && v.sourceDate !== '—') bits.push('تاريخ المصدر: ' + esc(v.sourceDate));
    return bits.join(' · ');
  }
  function table(list) {
    var rows = list.map(function (s, i) {
      return '<tr><td>' + ar(i + 1) + '</td><td>' + esc(s.subject) + (s.code && s.code !== '—' ? ' <span class="cat-note">(كود ' + esc(ar(s.code)) + ')</span>' : '') +
        (s.note ? '<div class="cat-note">' + esc(s.note) + '</div>' : '') +
        '</td><td>' + ((s.hours && s.hours !== '—') ? '<span class="cat-note h-lbl">الساعات: </span>' + esc(ar(s.hours)) : '<span class="cat-note">الساعات: غير مذكورة في المصدر</span>') + '</td></tr>';
    }).join('');
    return '<table class="m-table" style="width:100%"><thead><tr><th>#</th><th>المادة</th><th>الساعات</th></tr></thead><tbody>' + rows + '</tbody></table>';
  }
  function block(v, showLabel) {
    var html = '<div class="card"' + (showLabel ? ' style="margin-bottom:12px"' : '') + '>';
    if (showLabel) html += '<h3 style="font-size:15px;margin:0 0 8px">' + esc(v.label) + '</h3>';
    if (v.partial) {
      var why = v.note ? esc(v.note) : 'عدد مواد الفرقة دي أقل من غيرها في نفس الكلية، فالقايمة ناقصة.';
      html += '<div class="notice" style="margin-bottom:10px"><div><b>قائمة جزئية.</b> ' + why + '</div></div>';
    }
    if (v.terms && v.terms.length) {
      v.terms.forEach(function (t) {
        html += '<h3 style="font-size:15px;margin:12px 0 6px">' + esc(t.label || ('الترم ' + ar(t.term))) + '</h3>' + table(t.subjects || []);
      });
    } else {
      html += table(v.subjects || []);
    }
    html += '<p class="cat-note" style="margin-top:10px">' + srcLine(v) + '</p></div>';
    return html;
  }
  function render() {
    var fac = current();
    if (!fac) { out.innerHTML = ''; return; }
    var yr = Number(y.value) || 1;
    var list = (fac.years || []).filter(function (v) { return Number(v.year) === yr; });
    if (fac.publishState === 'review') {
      cnt.textContent = 'الفرقة ' + ar(yr) + ': قيد المراجعة';
      out.innerHTML = '<div class="notice"><div><b>قيد المراجعة.</b> عندنا بيانات مواد للكلية دي بس لسه بتراجع، فمش بنعرضها قبل ما نتأكد منها.' +
        (fac.site ? ' <a class="xref" href="' + esc(fac.site) + '" target="_blank" rel="noopener">صفحة الكلية ←</a>' : '') + '</div></div>';
      return;
    }
    if (list.length) {
      var total = 0;
      list.forEach(function (v) { total += (v.subjects || []).length + (v.terms || []).reduce(function (a, t) { return a + (t.subjects || []).length; }, 0); });
      cnt.textContent = list.length > 1
        ? 'مواد الفرقة ' + ar(yr) + ': ' + list.map(function (v) {
            var n = (v.subjects || []).length + (v.terms || []).reduce(function (a, t) { return a + (t.subjects || []).length; }, 0);
            return (v.label || '') + ' ' + ar(n) + ' مادة';
          }).join(' · ')
        : 'مواد الفرقة ' + ar(yr) + ': ' + ar(total) + ' مادة';
      out.innerHTML = list.map(function (v) { return block(v, list.length > 1); }).join('') +
        (fac.durationNote ? '<p class="cat-note">' + esc(fac.durationNote) + '</p>' : '');
      return;
    }
    var legacy = (fac.legacy || []).filter(function (v) { return Number(v.year) === yr; });
    if (legacy.length) {
      cnt.textContent = 'الفرقة ' + ar(yr) + ': من النظام القديم (ملغى)';
      out.innerHTML = legacy.map(function (v) {
        var n = (v.subjects || []).length;
        return '<div class="notice" style="margin-bottom:10px"><div><b>النظام القديم.</b> الفرقة ' + ar(yr) + ' من نظام الخمس سنين اللي اتلغى بقرار المجلس الأعلى للأزهر سنة ٢٠١٧، ومش فرقة حالية. (' + ar(n) + ' مادة مسجلة من الصفحة الرسمية)</div></div>' +
          '<div class="card"><h3 style="font-size:15px;margin:0 0 8px">' + esc(v.label) + '</h3>' + table(v.subjects || []) + '</div>';
      }).join('') + '<p class="cat-note">' + srcLine({sourceUrl: (fac.years[0] || {}).sourceUrl, sourceNote: 'جداول ٢٠٢٤/٢٠٢٥ المنشورة على صفحة القسم الرسمية.', sourceDate: ''}) + '</p>' +
        (fac.durationNote ? '<p class="cat-note">' + esc(fac.durationNote) + '</p>' : '');
      return;
    }
    cnt.textContent = 'الفرقة ' + ar(yr) + ': مفيش جدول مواد منشور';
    var link = fac.site ? '<a class="xref" href="' + esc(fac.site) + '" target="_blank" rel="noopener">صفحة الكلية ←</a>' : '<span class="cat-note">مصدر رسمي غير متاح</span>';
    out.innerHTML = '<div class="notice"><div><b>مش منشور رسميًا.</b> الكلية دي مش ناشرة جدول مواد الفرقة ' + ar(yr) + ' للعامة، فمفيش مواد بتتعرض هنا. ' + link +
      (fac.note ? '<p class="cat-note" style="margin:8px 0 0">' + esc(fac.note) + '</p>' : '') + '</div></div>';
  }
  f.addEventListener('change', render); y.addEventListener('change', render);
  render();
})();
