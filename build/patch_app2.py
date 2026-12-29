# -*- coding: utf-8 -*-
"""كل جملة توثيق على الصفحة تتولد من عدّ المواد الفعلي."""
p = 'assets/js/app.js'
s = open(p, encoding='utf-8').read()

anchor = "  function levelLabel(d, lv) {"
helper = """  /* شيب المستوى بيتولد من عدّ المواد الفعلي — مش من وجود مفتاح في meta.levels */
  function levelChip(d) {
    var c = (d && d.meta && d.meta.counts) || {};
    var both = c.both || 0, cur = c.current || 0, auto = c.auto || 0, chk = c.check || 0;
    var total = both + cur + auto + chk;
    if (both > 0 && both === total) {
      return '<a class="chip chip--ok" href="#sources">' + icon('check') + ' مقابَل على نسخ منشورة — ' + cntAr(both, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</a>';
    }
    if (both > 0) {
      return '<a class="chip chip--warn" href="#sources" title="جزء من المواد اتقابل على نسخة منشورة مستقلة، والباقي لسه">مقابَل جزئيًا — ' + cntAr(both, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + ' من ' + cntAr(total, 'مادة', 'مادتين', 'مواد', 'مادة') + '</a>';
    }
    return '<span class="chip chip--warn" title="النص منقول من نسخة منشورة واحدة، ولم تكتمل مقابلته على نسخة ثانية">نسخة واحدة — لم تكتمل المقابلة</span>';
  }

"""
assert anchor in s
s = s.replace(anchor, helper + anchor, 1)

old2 = """        ? ((d.meta && d.meta.levels && d.meta.levels.check)
            ? '<span class="chip chip--warn" title="نص منقول من نسخة واحدة، ولم تتم مقابلته مادة بمادة">' + ' نسخة واحدة — محتاج مقابلة</span>'
            : '<a class="chip chip--ok" href="#sources">' + icon('check') + ' نص منسوب للمصدر — ' + cntAr(d.meta ? d.meta.total : L.docSources[d.id].verifiedCount, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</a>')"""
new2 = """        ? levelChip(d)"""
assert old2 in s
s = s.replace(old2, new2, 1)

old3 = """        (d.meta ? '<span class="chip chip--ok">' + icon('check') + ' ' + cntAr(d.meta.total, 'مادة موثّقة واحدة', 'مادتان موثّقتان', 'مواد موثّقة', 'مادة موثّقة') + '</span>' : ((L.docSources || {})[d.id] ? '<span class="chip chip--ok">' + icon('check') + ' ' + cntAr(L.docSources[d.id].verifiedCount, 'مادة موثّقة واحدة', 'مادتان موثّقتان', 'مواد موثّقة', 'مادة موثّقة') + '</span>' : '')) +"""
new3 = """        (d.meta ? levelChip(d) : ((L.docSources || {})[d.id] ? '<span class="chip chip--warn">نص منقول — ' + cntAr(L.docSources[d.id].verifiedCount, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '</span>' : '')) +"""
assert old3 in s
s = s.replace(old3, new3, 1)

s = s.replace("""          '<span class="status-pill status-pill--ok">موثّق</span>' +""",
              """          '<span class="status-pill status-pill--ok">نص منقول</span>' +""", 1)
s = s.replace("""          '<div><dt>المواد الموثّقة</dt><dd>'""",
              """          '<div><dt>المواد المنقولة</dt><dd>'""", 1)

old5 = """      d.preamble = 'النص الكامل منشور من نسخة رقمية موثّقة، وكل مادة معلّمة بطريقة التحقق منها. تفاصيل المصادر والنسخة في صندوق «ملخص التحقق» تحت.';"""
new5 = """      var _cc0 = (d.meta && d.meta.counts) || {};
      d.preamble = (_cc0.both
        ? 'نص المواد هنا منقول من نسخ منشورة، ومقابَل منها ' + toArabicDigits(_cc0.both) + ' مادة على نسخة منشورة مستقلة. تفاصيل المصادر والنسخة في صندوق «ملخص التحقق» تحت.'
        : 'نص المواد هنا منقول من نسخة منشورة واحدة، ولم تكتمل مقابلته على نسخة ثانية. تفاصيل المصادر والنسخة في صندوق «ملخص التحقق» تحت.');"""
assert old5 in s
s = s.replace(old5, new5, 1)

s = s.replace("""              ? ((a.level === 'auto' || a.level === 'check')""", """              ? (a.level !== 'both'""", 1)
s = s.replace("""          ((es.state === 'summary' && (a.level === 'auto' || a.level === 'check'))""",
              """          ((es.state === 'summary' && a.level !== 'both')""", 1)
s = s.replace("""title="الشرح مبني على النص المنقول، والنص نفسه لسه تحت المراجعة">""",
              """title="الشرح مبني على النص المنقول، والنص نفسه لم تكتمل مقابلته">""", 1)
s = s.replace("""'<p class="explain__warn">الشرح ده مبني على نص المادة زي ما هو منقول. والنص نفسه لسه تحت المراجعة، فارجع لنص المادة فوق قبل الاعتماد عليه.</p>'""",
              """'<p class="explain__warn">الشرح ده مبني على نص المادة زي ما هو منقول. والنص نفسه لسه ما اتقابلش على نسخة تانية، فارجع لنص المادة فوق قبل الاعتماد عليه.</p>'""", 1)

open(p, 'w', encoding='utf-8').write(s)
print('app.js patched')
