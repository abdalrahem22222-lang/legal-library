# -*- coding: utf-8 -*-
"""H207: جدول رسوم ٢٠٢٧ للمحامي الحر من إعلان النقابة ١٦ نوفمبر ٢٠٢٦ (مقروء من صورة الجدول)"""
import os
os.chdir('/downloads/ll')
p = 'assets/js/beginner.js'
s = open(p, encoding='utf-8').read()

start = s.index("  /* رسوم ٢٠٢٥ المنشورة في مقال النقابة")
end = s.index("];", start) + 2
new = """  /* رسوم اشتراك ٢٠٢٧ — الجدول مقروء من صورة إعلان النقابة بتاريخ ١٦ نوفمبر ٢٠٢٦، وهو خاص بالمحامي الحر. */
  var BAR_FEES_YEAR = '٢٠٢٧';
  var BAR_FEES_SRC = 'https://egyls.com/%D9%86%D9%82%D8%A7%D8%A8%D8%A9-%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D9%85%D9%8A%D9%86-%D8%AA%D9%86%D8%B4%D8%B1-%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D8%A7%D8%B4%D8%AA%D8%B1%D8%A7%D9%83%D8%A7%D8%AA/';
  var BAR_FEES_IMG = 'https://egyls.com/wp-content/uploads/2026/11/WhatsApp-Image-2026-11-16-at-12.26.40-PM.jpeg';
  var BAR_FEES_SRC_DATE = '١٦ نوفمبر ٢٠٢٦';
  var BAR_FEES = [
    { t: 'جدول عام', with: '—', without: '٢٥٠ جنيهًا' },
    { t: 'ابتدائي', with: '٤٥٠ جنيهًا', without: '٣٠٠ جنيه' },
    { t: 'استئناف', with: '٥٠٠ جنيه', without: '٣٥٠ جنيهًا' },
    { t: 'نقض', with: '٦٠٠ جنيه', without: '٤٥٠ جنيهًا' }
  ];"""
s = s[:start] + new + s[end:]

old_block = s[s.index("      var feeRows = BAR_FEES.map"):s.index("    }\n\n    var cbox")]
new_block = """      var feeRows = BAR_FEES.map(function (f) {
        return '<tr><td>' + esc(f.t) + '</td><td>' + esc(f.with) + '</td><td>' + esc(f.without) + '</td></tr>';
      }).join('');
      bbox.innerHTML = BAR_STAGES.map(function (s) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(s.t) + '</b> <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' +
          '<div style="font-size:13.5px;line-height:1.85;color:var(--ink-2);margin-top:4px">' + esc(s.note) + '</div>' +
          '<ul style="margin:6px 0 0;padding-inline-start:18px;font-size:14px;line-height:1.9;color:var(--ink-2)">' +
            s.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>';
      }).join('') +
      '<h3 style="font-size:15px;margin:16px 0 6px">رسوم اشتراك ' + esc(BAR_FEES_YEAR) + ' — المحامي الحر</h3>' +
      '<table style="width:100%;border-collapse:collapse;font-size:14px">' +
        '<thead><tr><th style="text-align:right">الدرجة</th><th style="text-align:right">مع العلاج</th><th style="text-align:right">بدون علاج</th></tr></thead>' +
        '<tbody>' + feeRows + '</tbody></table>' +
      '<p class="cat-note" style="margin-top:8px">الجدول منقول من صورة إعلان النقابة بتاريخ ' + esc(BAR_FEES_SRC_DATE) + '، وهو خاص بالمحامي الحر زي ما مكتوب في الإعلان نفسه. ' +
        'المصدر: <a class="xref" href="' + BAR_FEES_SRC + '" target="_blank" rel="noopener">إعلان النقابة ' + esc(BAR_FEES_SRC_DATE) + ' ←</a> · ' +
        '<a class="xref" href="' + BAR_FEES_IMG + '" target="_blank" rel="noopener">صورة الجدول ←</a></p>' +
      '<div class="notice" style="margin-top:10px"><div><b>اللي مش في الجدول أو عنده حالة مختلفة</b> (محامي إدارات قانونية، أو معاش، أو اشتراك أسرة) يسأل إدارة القيد بالنقابة عن رسمه، والرسوم بتتغير كل سنة. ' +
        '<a class="xref" href="' + BAR_SRC + '" target="_blank" rel="noopener">صفحة إدارة القيد بالنقابة ←</a></div></div>';
"""
s = s.replace(old_block, new_block, 1)
open(p, 'w', encoding='utf-8').write(s)
print('fees 2027 patched; ٢٠٢٥ occurrences:', s.count('٢٠٢٥'))
