# -*- coding: utf-8 -*-
"""H229: تحسين صياغة حاسبة الفائدة القانونية على نص المادتين ٢٢٦ و٢٢٧
(شروط الاستحقاق، بداية الميعاد، تنبيه المبلغ محل النزاع)."""
P = '/downloads/ll/calculators.html'
s = open(P, encoding='utf-8').read()

OLD_SUB = ('<p class="doc-sub">على المادتين ٢٢٦ و٢٢٧ من القانون المدني ١٣١ لسنة ١٩٤٨: ٤٪ في المسائل المدنية و٥٪ في المسائل التجارية '
           'من تاريخ المطالبة القضائية، ما لم يحدد الاتفاق أو العرف التجاري تاريخًا آخر. ويجوز الاتفاق على سعر آخر بحد أقصى ٧٪.</p>')
NEW_SUB = ('<p class="doc-sub">الفائدة القانونية بتخص التزام بمبلغ نقدي معلوم المقدار وقت الطلب، والمدين متأخر في الوفاء به (المادة ٢٢٦). '
           'والبداية الأصلية هي تاريخ المطالبة القضائية، إلا لو فيه اتفاق أو عرف تجاري أو استثناء قانوني بيحدد تاريخًا تاني. '
           'والسعر ٤٪ في المسائل المدنية و٥٪ في التجارية، ويجوز الاتفاق على سعر آخر بحد أقصى ٧٪ (المادة ٢٢٧).</p>')
assert OLD_SUB in s, 'doc-sub not found'
s = s.replace(OLD_SUB, NEW_SUB, 1)

OUT_ANCHOR = '      <div id="int-out" class="doc-sub" style="font-size:15px;color:var(--ink)">أدخل المبلغ والتاريخين لعرض الفائدة.</div>'
assert OUT_ANCHOR in s, 'int-out not found'
DISPUTED = ('      <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;color:var(--ink-3);margin:2px 0 10px">\n'
            '        <input id="int-disputed" type="checkbox" style="margin-top:3px">\n'
            '        <span>المبلغ نفسه محل نزاع أو لسه محتاج تقدير من المحكمة</span>\n'
            '      </label>\n')
s = s.replace(OUT_ANCHOR, DISPUTED + OUT_ANCHOR, 1)

i = s.find('      <p class="cat-note">الحساب فائدة بسيطة')
j = s.find('</p>', i) + len('</p>')
assert i > 0 and j > i, 'footer note not found'
NEW_NOTE = ('      <p class="cat-note">الحساب فائدة بسيطة على أساس سنة ٣٦٥ يوم من التاريخ اللي تدخله. '
            'الحاسبة تقديرية: مش بتثبت استحقاق الفائدة ولا تاريخ بدايتها، ومش بتغني عن تقدير المحكمة أو الخبير. '
            'ولو المبلغ نفسه مش محدد، علّم على الخانة فوق عشان ما يطلعش رقم نهائي.</p>')
s = s[:i] + NEW_NOTE + s[j:]

# JS: عنصر المبلغ محل النزاع + تنبيه بدل الرقم
s = s.replace("  var custom = document.getElementById('int-custom');",
              "  var custom = document.getElementById('int-custom');\n  var disputed = document.getElementById('int-disputed');", 1)
s = s.replace("  function calc() {\n    var a = parseFloat(amount.value);",
              "  function calc() {\n    if (disputed && disputed.checked) {\n"
              "      out.textContent = 'المبلغ مش محدد قضائيًا، فمفيش رقم فائدة يتعرض. الحاسبة بتحسب على مبلغ معلوم المقدار، وتقدير المبلغ نفسه للمحكمة.';\n"
              "      steps.textContent = '';\n      return;\n    }\n    var a = parseFloat(amount.value);", 1)
s = s.replace("  [amount, kind, from, to, custom].forEach(function (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); });",
              "  [amount, kind, from, to, custom, disputed].forEach(function (el) { if (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); } });", 1)

open(P, 'w', encoding='utf-8').write(s)
print('interest wording updated')
