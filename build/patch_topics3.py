import io

p = 'assets/js/app.js'
s = io.open(p, encoding='utf-8').read()

start = s.index('  /* ---------------- فهرس الموضوعات')
end = s.index('  /* ---------------- Branches, cases, forms, procedures, students ---------------- */')
new = r"""  /* ---------------- فهرس الموضوعات: مواد حقيقية تذكر موضوع المدخل ---------------- */
  function lawShort(id) {
    var D = window.LAW_DATA || {};
    var t = ((D[id] || {}).meta || {}).title || id;
    return t.split('—')[0].trim();
  }

  function topicBlock(e) {
    var T = window.TOPICS || {};
    var t = e && e.id ? T[e.id] : null;
    if (!t || !t.h || !t.h.length) return '';
    return '<div class="xrefs xrefs--topic"><span class="xrefs__label">مواد تذكر «' + escapeHtml(t.t) + '»</span>' +
      t.h.map(function (h) {
        return '<a class="xref" href="document.html?id=' + encodeURIComponent(h.d) + '#a' + h.n + '">' +
          escapeHtml(lawShort(h.d)) + ' — م ' + toArabicDigits(h.n) + '</a>';
      }).join('') +
      '<span class="xrefs__note">بحث بالكلمة داخل نصوص المواد</span></div>';
  }

"""
s = s[:start] + new + s[end:]
io.open(p, 'w', encoding='utf-8').write(s)
print('topicBlock replaced')

# add topics.js script to the four section pages
for page in ['cases.html', 'forms.html', 'procedures.html', 'memos.html']:
    t = io.open(page, encoding='utf-8').read()
    if 'topics.js' in t:
        continue
    anchor = '<script src="assets/js/app.js'
    i = t.index(anchor)
    t = t[:i] + '<script src="assets/js/topics.js"></script>\n' + t[i:]
    io.open(page, 'w', encoding='utf-8').write(t)
    print('topics.js added to', page)
