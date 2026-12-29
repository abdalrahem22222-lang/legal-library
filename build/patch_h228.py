# -*- coding: utf-8 -*-
"""H228: إضافة حاسبة الفائدة القانونية إلى calculators.html
مبنية على المادتين ٢٢٦ و٢٢٧ من القانون المدني (٤٪ مدني، ٥٪ تجاري، والاتفاق بحد أقصى ٧٪)."""
P = '/downloads/ll/calculators.html'
s = open(P, encoding='utf-8').read()

ANCHOR = '    <h2 class="about-h2" id="court-fees">رسوم الدعاوى</h2>'
assert ANCHOR in s
assert 'int-out' not in s

MARKUP = '''    <h2 class="about-h2">حاسبة الفائدة القانونية</h2>
    <p class="doc-sub">على المادتين ٢٢٦ و٢٢٧ من القانون المدني ١٣١ لسنة ١٩٤٨: ٤٪ في المسائل المدنية و٥٪ في المسائل التجارية من تاريخ المطالبة القضائية، والاتفاق على سعر آخر بحد أقصى ٧٪.</p>
    <div class="sum-law" style="margin-bottom:22px">
      <label for="int-amount" style="font-size:13px;color:var(--ink-3)">المبلغ الأصلي بالجنيه</label>
      <input id="int-amount" type="number" min="1" step="100" inputmode="decimal" placeholder="مثال: 100000" style="width:100%;padding:10px;margin:6px 0 10px;border:1px solid var(--line);border-radius:10px;font-size:16px">
      <label for="int-kind" style="font-size:13px;color:var(--ink-3)">نوع المسألة</label>
      <select id="int-kind" style="width:100%;padding:10px;margin:6px 0 10px;border:1px solid var(--line);border-radius:10px;font-size:16px">
        <option value="civil" selected>مدنية — ٤٪ (المادة ٢٢٦)</option>
        <option value="commercial">تجارية — ٥٪ (المادة ٢٢٦)</option>
      </select>
      <label for="int-from" style="font-size:13px;color:var(--ink-3)">تاريخ المطالبة القضائية</label>
      <input id="int-from" type="date" style="width:100%;padding:10px;margin:6px 0 10px;border:1px solid var(--line);border-radius:10px;font-size:16px">
      <label for="int-to" style="font-size:13px;color:var(--ink-3)">تاريخ الحساب</label>
      <input id="int-to" type="date" style="width:100%;padding:10px;margin:6px 0 10px;border:1px solid var(--line);border-radius:10px;font-size:16px">
      <label for="int-custom" style="font-size:13px;color:var(--ink-3)">سعر متفق عليه — اختياري، بحد أقصى ٧٪ (المادة ٢٢٧)</label>
      <input id="int-custom" type="number" min="0" max="7" step="0.25" inputmode="decimal" placeholder="اتركه فاضي لو مفيش اتفاق" style="width:100%;padding:10px;margin:6px 0 10px;border:1px solid var(--line);border-radius:10px;font-size:16px">
      <div id="int-out" class="doc-sub" style="font-size:15px;color:var(--ink)">أدخل المبلغ والتاريخين لعرض الفائدة.</div>
      <div id="int-steps" class="cat-note" style="margin-top:10px"></div>
      <a class="xref" href="document.html?id=civil-code#a٢٢٦">المادة ٢٢٦ ←</a>
      <a class="xref" href="document.html?id=civil-code#a٢٢٧">المادة ٢٢٧ ←</a>
      <p class="cat-note">الحساب فائدة بسيطة على أساس سنة ٣٦٥ يوم، من التاريخ اللي تدخله في خانة المطالبة. والمادة ٢٢٦ بتحيل على الاتفاق أو العرف التجاري في تحديد تاريخ بدء الفوائد، فلو فيه اتفاق أو عرف بيحدد تاريخًا تاني، الرقم هنا مش هو المستحق. والحاسبة مش بتفترض أي اتفاق ومش بتضيف فوائد على فوائد، والنتيجة تقديرية ترجع فيها للمحكمة أو الخبير.</p>
    </div>

'''

s = s.replace(ANCHOR, MARKUP + ANCHOR, 1)

SCRIPT_ANCHOR = '</body>'
assert SCRIPT_ANCHOR in s

JS = '''<script>
(function () {
  var RATES = { civil: 4, commercial: 5, max: 7 }; // المادتان ٢٢٦ و٢٢٧ من القانون المدني
  var amount = document.getElementById('int-amount');
  var kind = document.getElementById('int-kind');
  var from = document.getElementById('int-from');
  var to = document.getElementById('int-to');
  var custom = document.getElementById('int-custom');
  var out = document.getElementById('int-out');
  var steps = document.getElementById('int-steps');
  if (!amount || !out) return;
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function money(n) {
    var parts = (Math.round(n * 100) / 100).toFixed(2).split('.');
    return ar(parts[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g, '،')) + '٫' + ar(parts[1]);
  }
  function calc() {
    var a = parseFloat(amount.value);
    var f = from.value ? new Date(from.value) : null;
    var t = to.value ? new Date(to.value) : null;
    if (!a || a <= 0 || !f || !t) { out.textContent = 'أدخل المبلغ والتاريخين لعرض الفائدة.'; steps.textContent = ''; return; }
    var days = Math.round((t - f) / 86400000);
    if (days <= 0) { out.textContent = 'تاريخ الحساب لازم يكون بعد تاريخ المطالبة.'; steps.textContent = ''; return; }
    var rate = RATES[kind.value] || RATES.civil;
    var note = 'السعر ' + ar(rate) + '٪ من المادة ٢٢٦.';
    var c = parseFloat(custom.value);
    if (!isNaN(c) && c > 0) {
      if (c > RATES.max) { c = RATES.max; note = 'السعر المتفق عليه اتخفض للحد الأقصى ' + ar(RATES.max) + '٪ (المادة ٢٢٧).'; }
      else { rate = c; note = 'السعر المتفق عليه ' + ar(c) + '٪، وفي حدود الحد الأقصى في المادة ٢٢٧.'; }
    }
    var val = a * rate / 100 * days / 365;
    out.textContent = 'الفائدة التقديرية: ' + money(val) + ' جنيهًا — على مبلغ ' + money(a) + ' لمدة ' + ar(days) + ' يوم.';
    steps.textContent = note + ' الحساب: المبلغ × السعر ÷ ١٠٠ × الأيام ÷ ٣٦٥.';
  }
  [amount, kind, from, to, custom].forEach(function (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); });
  calc();
})();
</script>
'''

s = s.replace(SCRIPT_ANCHOR, JS + SCRIPT_ANCHOR, 1)
open(P, 'w', encoding='utf-8').write(s)
print('calculator inserted')
