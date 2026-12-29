import io

p = 'assets/js/app.js'
s = io.open(p, encoding='utf-8').read()

# ---------- 1. topic index helpers ----------
anchor = "  /* ---------------- Branches, cases, forms, procedures, students ---------------- */"
helpers = r"""  /* ---------------- فهرس الموضوعات: مواد حقيقية تذكر كلمة البحث ---------------- */
  var TOPIC_INDEX = null;
  var TOPIC_STOP = { 'المادة': 1, 'القانون': 1, 'في': 1, 'من': 1, 'على': 1, 'إلى': 1, 'عن': 1, 'أن': 1, 'أو': 1, 'التي': 1, 'الذي': 1, 'هذا': 1, 'هذه': 1, 'وإذا': 1, 'كما': 1, 'بين': 1, 'بعد': 1, 'قبل': 1, 'كل': 1, 'غير': 1, 'مع': 1, 'ولا': 1, 'وما': 1, 'وذلك': 1, 'عليه': 1, 'فيه': 1, 'لها': 1, 'له': 1, 'إذا': 1, 'لم': 1, 'لا': 1 };

  function buildTopicIndex() {
    if (TOPIC_INDEX) return TOPIC_INDEX;
    var idx = {};
    var D = window.LAW_DATA || {};
    Object.keys(D).forEach(function (id) {
      (D[id].articles || []).forEach(function (a) {
        var t = a[1] || '';
        if (!t) return;
        var words = t.split(/[^\u0621-\u064A]+/);
        var seen = {};
        for (var i = 0; i < words.length; i++) {
          var w = words[i];
          if (w.length < 4 || TOPIC_STOP[w] || seen[w]) continue;
          seen[w] = 1;
          (idx[w] = idx[w] || []).push({ d: id, n: a[0] });
        }
      });
    });
    TOPIC_INDEX = idx;
    return idx;
  }

  function lawShort(id) {
    var D = window.LAW_DATA || {};
    var t = ((D[id] || {}).meta || {}).title || id;
    return t.split('—')[0].trim();
  }

  function topicTerm(e) {
    if (e && e.keywords && e.keywords.length) {
      for (var i = 0; i < e.keywords.length; i++) {
        if (e.keywords[i] && e.keywords[i].length >= 4) return e.keywords[i];
      }
    }
    var txt = (e && (e.title || e.name || e.desc || e.summary)) || '';
    var words = txt.split(/[^\u0621-\u064A]+/).filter(function (w) { return w.length >= 5 && !TOPIC_STOP[w]; });
    words.sort(function (a, b) { return b.length - a.length; });
    return words[0] || '';
  }

  function topicBlock(e) {
    var term = topicTerm(e);
    if (!term) return '';
    var idx = buildTopicIndex();
    var hits = idx[term] || [];
    if (!hits.length) return '';
    var seenDoc = {};
    var picked = [];
    for (var i = 0; i < hits.length && picked.length < 4; i++) {
      var h = hits[i];
      if (seenDoc[h.d]) continue;
      seenDoc[h.d] = 1;
      picked.push(h);
    }
    if (!picked.length) return '';
    return '<div class="xrefs xrefs--topic"><span class="xrefs__label">مواد تذكر «' + escapeHtml(term) + '»</span>' +
      picked.map(function (h) {
        return '<a class="xref" href="document.html?id=' + encodeURIComponent(h.d) + '#a' + h.n + '">' +
          lawShort(h.d) + ' — م ' + toArabicDigits(h.n) + '</a>';
      }).join('') +
      '<span class="xrefs__note">بحث بالكلمة داخل نصوص المواد</span></div>';
  }

"""
assert anchor in s
s = s.replace(anchor, helpers + anchor, 1)

# ---------- 2. inject into cards ----------
ins = [
    ("'<div class=\"xrefs\"><span class=\"xrefs__label\">المواد المرتبطة</span>' + laws + '</div>' +",
     "'<div class=\"xrefs\"><span class=\"xrefs__label\">المواد المرتبطة</span>' + laws + '</div>' +\n        topicBlock(c) +"),
    ("'<p class=\"form-card__desc\">' + escapeHtml(f.desc) + '</p>' +",
     "'<p class=\"form-card__desc\">' + escapeHtml(f.desc) + '</p>' +\n        topicBlock(f) +"),
    ("'<p class=\"proc-card__desc\">' + escapeHtml(p.desc) + '</p>' +",
     "'<p class=\"proc-card__desc\">' + escapeHtml(p.desc) + '</p>' +\n        topicBlock(p) +"),
    ("'<p class=\"memo__sum\">' + escapeHtml(m.summary) + '</p>' +",
     "'<p class=\"memo__sum\">' + escapeHtml(m.summary) + '</p>' +\n      topicBlock(m) +"),
]
for a, b in ins:
    assert a in s, a[:50]
    s = s.replace(a, b, 1)

io.open(p, 'w', encoding='utf-8').write(s)
print('app.js topic blocks added')
