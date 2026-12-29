import io

p = 'build/reader.js'
s = io.open(p, encoding='utf-8').read()

reps = [
    ("'شرح مبدئي محتاج مراجعة'", "'شرح محتاج مراجعة'"),
    ("'مفيش مادة بالرقم ده'", "'لا توجد مادة بهذا الرقم'"),
    ("'مفيش نتايج'", "'لا توجد نتائج'"),
    ("'جرّب كلمة تانية، أو رقم مادة زي «مادة ٥٤».'", "'جرّب كلمة أخرى، أو رقم مادة مثل «مادة ٥٤».'"),
    ("'النص الأصلي للمادة دي مش متاح من مصدر موثّق، بس الإلغاء مثبت.'", "'النص الأصلي لهذه المادة غير متاح من مصدر موثّق، لكن الإلغاء مثبت.'"),
    ("'مادة ملغاة — مش جزء من القانون الساري'", "'مادة ملغاة — ليست جزءًا من القانون الساري'"),
    ("' قانون بنصه الكامل، والبحث شغال من غير إنترنت.'", "' قانوناً بنصها الكامل وشروحها، والبحث يعمل دون إنترنت.'"),
]
for a, b in reps:
    if a in s:
        s = s.replace(a, b)
    else:
        print('MISS', a[:50])

# home: link to summaries index
old_home_chip = """      '<span class="chip">نسخة أوفلاين</span>' +"""
new_home_chip = """      '<span class="chip">نسخة أوفلاين</span> ' +
      '<a class="chip" href="#/sums">فهرس الشروح</a>' +"""
assert old_home_chip in s
s = s.replace(old_home_chip, new_home_chip)

# summaries view + route
anchor = "  var app = document.getElementById('app');"
sums_view = r"""  function sumCount(l) {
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
          '<a class="article__verified" href="#/law/' + encodeURIComponent(l.id) + '#a' + a.n + '">النص الكامل</a>' +
        '</div>' +
        (a.fl
          ? '<div class="explain"><div class="explain__head"><span class="explain__chip">شرح محتاج مراجعة</span></div><p class="explain__body">' + esc(a.fl) + '</p></div>'
          : '<p>' + esc(a.ex) + '</p>') +
      '</article>';
    }).join('');
    return '<section class="doc-head"><div class="wrap">' +
      '<a class="chip" href="#/sums">كل الشروح</a>' +
      '<h1 class="doc-title">شروح ' + esc(l.title) + '</h1>' +
      '<p class="doc-sub">' + toAr(sumCount(l)) + ' شرحاً مرتباً على أرقام المواد.</p>' +
      '</div></section>' +
      '<main class="doc-body"><div class="wrap">' + (items || '<div class="empty"><h2>لا توجد شروح لهذا القانون</h2></div>') + '</div></main>';
  }

"""
assert anchor in s
s = s.replace(anchor, sums_view + anchor, 1)

old_route = """    else if (h.indexOf('search') === 0) {"""
new_route = """    else if (h.indexOf('sums') === 0) {
      var sid = h.indexOf('sums/') === 0 ? decodeURIComponent(h.slice(5)) : '';
      body = renderSums(sid);
    }
    else if (h.indexOf('search') === 0) {"""
assert old_route in s
s = s.replace(old_route, new_route, 1)

io.open(p, 'w', encoding='utf-8').write(s)
print('reader patched')
