# -*- coding: utf-8 -*-
"""H208: ناخد قسم الرسوم بتاع المراجع بالحرف"""
import os
os.chdir('/downloads/ll')
p = 'assets/js/beginner.js'
s = open(p, encoding='utf-8').read()

# 1) البيانات: نستبدل بلوك BAR_FEES كله بنسخة المراجع
start = s.index("  /* رسوم اشتراك ٢٠٢٧")
end = s.index("];", start) + 2
new_data = """  var BAR_FEES = [
    { t: 'الجدول العام', withTreatment: '—', withoutTreatment: '٢٥٠ جنيهًا' },
    { t: 'الجدول الابتدائي', withTreatment: '٤٥٠ جنيهًا', withoutTreatment: '٣٠٠ جنيه' },
    { t: 'جدول الاستئناف', withTreatment: '٥٠٠ جنيه', withoutTreatment: '٣٥٠ جنيهًا' },
    { t: 'جدول النقض', withTreatment: '٦٠٠ جنيه', withoutTreatment: '٤٥٠ جنيهًا' }
  ];
  var BAR_FEES_SRC = 'https://egyls.com/%D9%86%D9%82%D8%A7%D8%A8%D8%A9-%D8%A7%D9%84%D9%85%D8%AD%D8%A7%D9%85%D9%8A%D9%86-%D8%AA%D9%86%D8%B4%D8%B1-%D8%A3%D8%B3%D8%B9%D8%A7%D8%B1-%D8%A7%D9%84%D8%A7%D8%B4%D8%AA%D8%B1%D8%A7%D9%83%D8%A7%D8%AA/';
  var BAR_FEES_SOURCE_DATE = '١٦ نوفمبر ٢٠٢٦';"""
s = s[:start] + new_data + s[end:]

# 2) العرض: نفس بلوك المراجع
old_render_start = s.index("      var feeRows = BAR_FEES.map")
old_render_end = s.index("    }\n\n    var cbox")
new_render = """      var feeRows = BAR_FEES.map(function (f) {
        return '<tr><td>' + esc(f.t) + '</td><td>' + esc(f.withTreatment) + '</td><td>' + esc(f.withoutTreatment) + '</td></tr>';
      }).join('');
      bbox.innerHTML = BAR_STAGES.map(function (s) {
        return '<div style="border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px">' +
          '<b style="font-size:14.5px">' + esc(s.t) + '</b> <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' +
          '<div style="font-size:13.5px;line-height:1.85;color:var(--ink-2);margin-top:4px">' + esc(s.note) + '</div>' +
          '<ul style="margin:6px 0 0;padding-inline-start:18px;font-size:14px;line-height:1.9;color:var(--ink-2)">' +
            s.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>';
      }).join('') +
      '<h3 style="font-size:15px;margin:16px 0 6px">الاشتراك السنوي للنقابة لعام ٢٠٢٧</h3>' +
      '<table dir="rtl" style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr><th>درجة القيد</th><th>اشتراك بالعلاج</th><th>اشتراك بدون علاج</th></tr></thead><tbody>' + feeRows + '</tbody></table>' +
      '<p class="cat-note" style="margin-top:8px">القيم خاصة بالمحامي الحر، بحسب جدول اشتراكات النقابة لعام ٢٠٢٧ المنشور في ' + esc(BAR_FEES_SOURCE_DATE) + '. تحقق من المبلغ النهائي لدى إدارة التحصيل قبل السداد.</p>' +
      '<p class="cat-note">' + '<a class="xref" href="' + BAR_FEES_SRC + '" target="_blank" rel="noopener">إعلان أسعار الاشتراكات لعام ٢٠٢٧، نقابة المحامين ←</a></p>';
"""
s = s[:old_render_start] + new_render + s[old_render_end:]
open(p, 'w', encoding='utf-8').write(s)
print('reviewer fee block adopted | BAR_FEES_YEAR left:', s.count('BAR_FEES_YEAR'), '| ٢٠٢٥:', s.count('٢٠٢٥'))
