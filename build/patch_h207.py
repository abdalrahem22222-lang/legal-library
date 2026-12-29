# -*- coding: utf-8 -*-
"""H207: رسوم النقابة تبقى «رسوم ٢٠٢٥» بمصدرها المؤرخ + سطر الرسم الحالي"""
import os
os.chdir('/downloads/ll')
p = 'assets/js/beginner.js'
s = open(p, encoding='utf-8').read()

old_data = """  var BAR_FEES = [
    { t: 'الجدول العام', v: '١٥٠ جنيهًا' },
    { t: 'جدول الابتدائي', v: '٢٠٠ جنيه' },
    { t: 'جدول الاستئناف', v: '٢٥٠ جنيهًا' },
    { t: 'جدول النقض', v: '٣٥٠ جنيهًا' }
  ];"""
new_data = """  /* رسوم ٢٠٢٥ المنشورة في مقال النقابة بتاريخ ٣١ ديسمبر ٢٠٢٤ — أرقام تاريخية، مش الرسم الحالي. */
  var BAR_FEES_YEAR = '٢٠٢٥';
  var BAR_FEES_SRC = 'https://egyls.com/%D8%B3%D8%AF%D8%A7%D8%AF-%D8%B1%D8%B3%D9%88%D9%85-%D8%AA%D8%AC%D8%AF%D9%8A%D8%AF-%D8%A8%D8%B7%D8%A7%D9%82%D8%A9-%D8%A7%D9%84%D8%B9%D8%B6%D9%88%D9%8A%D8%A9-%D9%88%D8%A7%D9%84%D8%A7%D8%B4%D8%AA%D8%B1-2/';
  var BAR_FEES_SRC_DATE = '٣١ ديسمبر ٢٠٢٤';
  var BAR_FEES = [
    { t: 'تجديد بطاقة العضوية — الجدول العام', v: '١٥٠ جنيهًا' },
    { t: 'تجديد بطاقة العضوية — الجدول الابتدائي', v: '٢٠٠ جنيه' },
    { t: 'تجديد بطاقة العضوية — جدول الاستئناف', v: '٢٥٠ جنيهًا' },
    { t: 'تجديد بطاقة العضوية — جدول النقض', v: '٣٥٠ جنيهًا' }
  ];"""
assert old_data in s
s = s.replace(old_data, new_data, 1)

old_block = """      '<h3 style="font-size:15px;margin:16px 0 6px">رسوم القيد والاشتراكات</h3>' +
      '<table style="width:100%;border-collapse:collapse;font-size:14px">' + feeRows + '</table>' +
      '<p class="cat-note" style="margin-top:8px">' + esc(BAR_UPDATED) + ' · المصدر: صفحة إدارة التحصيل بنقابة المحامين. ' +
        'الأرقام المنشورة على الصفحة من تاريخها المذكور، والنقابة أعلنت أسعار اشتراكات لعام ٢٠٢٧، فتحقق من الرسم الحالي في إدارة التحصيل قبل السداد.</p>' +
      '<p class="cat-note">' + '<a class="xref" href="' + BAR_SRC + '" target="_blank" rel="noopener">صفحة إدارة القيد بالنقابة ←</a></p>';"""
new_block = """      '<h3 style="font-size:15px;margin:16px 0 6px">رسوم ' + esc(BAR_FEES_YEAR) + ' (أرقام تاريخية)</h3>' +
      '<p class="cat-note" style="margin:0 0 6px">دي رسوم سنة ' + esc(BAR_FEES_YEAR) + ' المنشورة في بيان النقابة بتاريخ ' + esc(BAR_FEES_SRC_DATE) + '، مش الرسم الحالي.</p>' +
      '<table style="width:100%;border-collapse:collapse;font-size:14px">' + feeRows + '</table>' +
      '<p class="cat-note" style="margin-top:8px">المصدر: <a class="xref" href="' + BAR_FEES_SRC + '" target="_blank" rel="noopener">بيان النقابة بتاريخ ' + esc(BAR_FEES_SRC_DATE) + ' ←</a></p>' +
      '<div class="notice" style="margin-top:10px"><div><b>الرسوم بتتغير كل سنة،</b> واسأل إدارة القيد بالنقابة عن رسم السنة الحالية. ' +
        '<a class="xref" href="' + BAR_SRC + '" target="_blank" rel="noopener">صفحة إدارة القيد بالنقابة ←</a></div></div>';"""
assert old_block in s
s = s.replace(old_block, new_block, 1)
open(p, 'w', encoding='utf-8').write(s)
print('beginner.js fees patched')
