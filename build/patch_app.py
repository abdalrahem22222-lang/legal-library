import io

p = 'assets/js/app.js'
s = io.open(p, encoding='utf-8').read()

old_menu = """  var MENU_SECTIONS = [
    { name: 'كل القوانين', href: 'laws.html' },
    { name: 'الدستور', href: 'search.html?cat=constitution' },
    { name: 'القوانين واللوائح', href: 'search.html?cat=laws' },
    { name: 'قرارات جمهورية', href: 'search.html?cat=decrees' },
    { name: 'أحكام المحاكم', href: 'search.html?cat=judgments' },
    { name: 'آراء فقهية', href: 'search.html?cat=doctrine' },
    { name: 'الكتب والمراجع', href: 'books.html' },
    { name: 'المذكرات والقضايا', href: 'memos.html' },
    { name: 'أنواع القضايا', href: 'cases.html' },
    { name: 'الصيغ والعقود', href: 'forms.html' },
    { name: 'الإجراءات والأوراق', href: 'procedures.html' },
    { name: 'ركن الطلاب', href: 'students.html' },
    { name: 'مراجع المحامين', href: 'references.html' },
    { name: 'المبادئ', href: 'principles.html' }
  ];"""

new_menu = """  var MENU_SECTIONS = [
    { name: 'كل القوانين', href: 'laws.html' },
    { name: 'شروح القوانين', href: 'summaries.html' },
    { name: 'الدستور', href: 'search.html?cat=constitution' },
    { name: 'القوانين واللوائح', href: 'search.html?cat=laws' },
    { name: 'الكتب والمراجع', href: 'books.html' },
    { name: 'المذكرات والقضايا', href: 'memos.html' },
    { name: 'أنواع القضايا', href: 'cases.html' },
    { name: 'الصيغ والعقود', href: 'forms.html' },
    { name: 'الإجراءات والأوراق', href: 'procedures.html' },
    { name: 'ركن الطلاب', href: 'students.html' },
    { name: 'مراجع المحامين', href: 'references.html' },
    { name: 'المبادئ', href: 'principles.html' }
  ];"""

assert old_menu in s, 'menu block not found'
s = s.replace(old_menu, new_menu)

old_sum = """    if (tab === 'summaries') {
      html = '<div class="stu-grid">' + (L.documents || []).filter(function (d) { return (d.summaryPoints || []).length || (d.articles || []).length; }).map(function (d) {
        var pts = (d.summaryPoints || []).length ? d.summaryPoints : [d.summary || ''];
        return '<a class="stu-card" href="document.html?id=' + encodeURIComponent(d.id) + '">' +
          '<div class="stu-card__top"><span class="branch-tag">' + escapeHtml((cat(d.cat) || {}).short || '') + '</span><span class="chip chip--demo">نموذج</span></div>' +
          '<h3>' + escapeHtml(d.title) + '</h3>' +
          '<ul>' + pts.slice(0, 3).map(function (x) { return '<li>' + escapeHtml(x) + '</li>'; }).join('') + '</ul>' +
        '</a>';
      }).join('') + '</div>';
    } else if (tab === 'breakdown') {"""

new_sum = """    if (tab === 'summaries') {
      var D = window.LAW_DATA || {};
      var lawIds = Object.keys(D);
      var totalSum = lawIds.reduce(function (a, id) { return a + Object.keys(D[id].explain || {}).length; }, 0);
      html = '<p class="doc-sub" style="margin-bottom:12px">' + toArabicDigits(totalSum) +
        ' شرحاً في ' + toArabicDigits(lawIds.length) + ' قانوناً. اختر قانوناً لعرض شروحه مرتبة على أرقام المواد.</p>' +
        '<div class="stu-grid">' + lawIds.map(function (id) {
          var m = D[id].meta || {}, n = Object.keys(D[id].explain || {}).length;
          return '<a class="stu-card" href="summaries.html?law=' + encodeURIComponent(id) + '">' +
            '<div class="stu-card__top"><span class="branch-tag">' + escapeHtml(m.status || '') + '</span>' +
            '<span class="chip chip--ok">' + toArabicDigits(n) + ' شرح</span></div>' +
            '<h3>' + escapeHtml(m.title || id) + '</h3>' +
            '<p>' + toArabicDigits((D[id].articles || []).length) + ' مادة · ' + toArabicDigits(n) + ' شرح</p>' +
          '</a>';
        }).join('') + '</div>';
    } else if (tab === 'breakdown') {"""

assert old_sum in s, 'students block not found'
s = s.replace(old_sum, new_sum)

io.open(p, 'w', encoding='utf-8').write(s)
print('app.js updated')
