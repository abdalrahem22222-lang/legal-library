# -*- coding: utf-8 -*-
"""النسخة الأوفلاين: شارة مستوى التحقق تتولد من عدّ المواد (both) مش من عدد كل المواد."""
p = 'build/reader.js'
s = open(p, encoding='utf-8').read()

# دالة مساعدة قبل lawCard
old = """  function lawCard(l) {"""
new = """  /* شارة المستوى من عدّ المواد الفعلي — مفيش ادعاء ثابت في الكود */
  function levelChip(l, withIcon) {
    var n = { both: 0, current: 0, auto: 0, check: 0 };
    (l.arts || []).forEach(function (a) { n[a.lv || 'current'] = (n[a.lv || 'current'] || 0) + 1; });
    var total = (l.arts || []).length;
    if (n.both > 0 && n.both === total) {
      return '<span class="chip chip--ok">' + (withIcon ? ICON.check + ' ' : '') + 'مقابَل على نسخ منشورة — ' + toAr(total) + ' مادة</span>';
    }
    if (n.both > 0) {
      return '<span class="chip chip--warn">مقابَل جزئيًا — ' + toAr(n.both) + ' من ' + toAr(total) + ' مادة</span>';
    }
    return '<span class="chip chip--warn">نسخة واحدة — لم تكتمل المقابلة</span>';
  }

  function lawCard(l) {"""
assert old in s
s = s.replace(old, new, 1)

old2 = """        '<span class="chip chip--ok">' + ICON.check + ' ' + toAr(l.arts.length) + ' مادة' + (nRep ? ' + ' + toAr(nRep) + ' ملغاة' : '') + '</span></div>' +"""
new2 = """        levelChip(l, true) + '</div>' +"""
assert old2 in s
s = s.replace(old2, new2, 1)

old3 = """      '<span class="chip chip--ok">' + ICON.check + ' نص منسوب للمصدر — ' + toAr(l.arts.length) + ' مادة</span>' +"""
new3 = """      levelChip(l, true) +"""
assert old3 in s
s = s.replace(old3, new3, 1)

open(p, 'w', encoding='utf-8').write(s)
print('offline level chip now data-driven')
