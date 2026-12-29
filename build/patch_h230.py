# -*- coding: utf-8 -*-
"""H230: توسيع حاسبة المواعيد بمدد إجرائية مسندة لنصوص منشورة في المكتبة
(استئناف جنائي ١٠ أيام — إجراءات ١٩٥٠ م ٤٠٦، معارضة في حكم غيابي ١٠ أيام — م ٣٩٨،
 دعوى إلغاء ٦٠ يومًا — مجلس الدولة م ٢٤)."""
import re

JS = '/downloads/ll/calculators.html'  # unused placeholder to keep paths explicit
DL = '/downloads/ll/assets/js/deadlines.js'
s = open(DL, encoding='utf-8').read()

RULES = """
  /* مدد إجرائية مسندة لنصوص المواد المنشورة في المكتبة — كل مدة لها مادتها */
  var RULES = {
    'crim-appeal': { days: 10, law: 'قانون الإجراءات الجنائية ١٥٠ لسنة ١٩٥٠', art: '٤٠٦', href: 'document.html?id=crim-procedure#a٤٠٦-r367',
      start: 'من تاريخ النطق بالحكم الحضوري، أو إعلان الحكم الغيابي، أو الحكم الصادر في المعارضة (المادة ٤٠٦).' },
    'crim-opposition': { days: 10, law: 'قانون الإجراءات الجنائية ١٥٠ لسنة ١٩٥٠', art: '٣٩٨', href: 'document.html?id=crim-procedure#a٣٩٨-r359',
      start: 'من إعلان الحكم الغيابي، في الجنح المعاقب عليها بعقوبة مقيدة للحرية (المادة ٣٩٨).' },
    'admin-annulment': { days: 60, law: 'قانون مجلس الدولة ٤٧ لسنة ١٩٧٢', art: '٢٤', href: 'document.html?id=state-council#a24',
      start: 'من نشر القرار الإداري في الجريدة الرسمية أو في النشرات التي تصدرها المصالح العامة، أو إعلان صاحب الشأن به (المادة ٢٤).' }
  };
"""

anchor = "  var WEEK = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];"
assert anchor in s
s = s.replace(anchor, anchor + "\n" + RULES, 1)

OLD_DAYS = "      var days = kind === 'custom' ? parseInt(daysEl.value, 10) : parseInt(kind, 10);"
NEW_DAYS = ("      var rule = RULES[kind] || null;\n"
            "      var days = rule ? rule.days : (kind === 'custom' ? parseInt(daysEl.value, 10) : parseInt(kind, 10));")
assert OLD_DAYS in s
s = s.replace(OLD_DAYS, NEW_DAYS, 1)

OLD_LINE = "      lines.push('عدد أيام الميعاد: <b>' + ar(days) + '</b> يوماً، فينقضي بانقضاء اليوم الأخير منه (المادة ١٥).');"
NEW_LINE = (OLD_LINE + "\n"
            "      if (rule) {\n"
            "        lines.push('المدة مسندة إلى المادة ' + rule.art + ' من ' + esc(rule.law) + ' — ' +\n"
            "          '<a href=\"' + esc(rule.href) + '\">نص المادة ←</a>');\n"
            "        lines.push('أصل الميعاد: ' + esc(rule.start));\n"
            "      }")
assert OLD_LINE in s
s = s.replace(OLD_LINE, NEW_LINE, 1)

# زر التشغيل لا يعرض «الميعاد آخر بالأيام» عند اختيار قاعدة
OLD_SYNC = "      if (customWrap) customWrap.hidden = kindEl.value !== 'custom';"
assert OLD_SYNC in s

open(DL, 'w', encoding='utf-8').write(s)
print('deadlines.js extended')

P = '/downloads/ll/calculators.html'
h = open(P, encoding='utf-8').read()
OLD_OPT = '        <option value="60">استئناف النائب العام أو من يقوم مقامه — ٦٠ يوماً (المادة ٢٢٧)</option>\n'
assert OLD_OPT in h
NEW_OPT = (OLD_OPT +
           '        <option value="crim-appeal">استئناف حكم جنائي — ١٠ أيام (الإجراءات الجنائية ١٩٥٠، المادة ٤٠٦)</option>\n'
           '        <option value="crim-opposition">معارضة في حكم غيابي جنائي — ١٠ أيام (الإجراءات الجنائية ١٩٥٠، المادة ٣٩٨)</option>\n'
           '        <option value="admin-annulment">دعوى إلغاء قرار إداري — ٦٠ يوماً (مجلس الدولة ٤٧ لسنة ١٩٧٢، المادة ٢٤)</option>\n')
h = h.replace(OLD_OPT, NEW_OPT, 1)

OLD_SUB = '<p class="doc-sub">على المواد ١٥ و١٨ و٢١٣ و٢٢٧ من قانون المرافعات المدنية والتجارية، مع جدول العطلات الرسمية.</p>'
assert OLD_SUB in h
NEW_SUB = ('<p class="doc-sub">على المواد ١٥ و١٨ و٢١٣ و٢٢٧ من قانون المرافعات المدنية والتجارية، ومادتين من قانون الإجراءات الجنائية ١٩٥٠ (٤٠٦ و٣٩٨) '
           'والمادة ٢٤ من قانون مجلس الدولة ٤٧ لسنة ١٩٧٢، مع جدول العطلات الرسمية.</p>')
h = h.replace(OLD_SUB, NEW_SUB, 1)
open(P, 'w', encoding='utf-8').write(h)
print('calculators.html options added')
