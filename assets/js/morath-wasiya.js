/* الوصية الواجبة — قانون الوصية ٧١ لسنة ١٩٤٦، المواد ٧٦–٧٩.
   الحساب: نصيب الولد اللي مات قبل المورث لو كان حيًا وقت الوفاة، في حدود ثلث التركة (م ٧٦).
   مش بنحسب الحالة لو الفرع وارث، ولا لو الحاسبة رجّعت «محتاجة مراجعة بشرية»،
   ولا لو فيه حالة خاصة (م ٤٢–٤٧) أو قرابة من ذوي الأرحام — في الحالات دي بنوقف ونقول السبب. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MORATH_WASIYA = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------- منطق الحساب (نقي، يعمل في Node للاختبار) ---------- */
  /* بيرجّع واحد من:
     {kind:'special'}  حالة خاصة مختارة
     {kind:'error', message}
     {kind:'review', flags}  المحرك وقف عند «محتاجة مراجعة بشرية»
     {kind:'branch'}  الفرع وارث
     {kind:'unknown'}  مفيش صف للولد في الصورة الافتراضية
     {kind:'number', per, mand, capped, third} */
  function evaluate(E, inp, type) {
    if (!E) return { kind: 'error', message: 'تعذر تحميل محرك الحساب.' };
    var input = inp || {};
    if (input.special) return { kind: 'special' };
    /* المادة ٧٦ بتشمل «مات معه ولو حكمًا» (الغرقى والهدمى) — الحالة دي محتاجة مراجعة، مفيش رقم آلي. */
    if (input.simultaneous === 'yes' || input.simultaneous === 'unknown') {
      return { kind: 'simultaneous', uncertain: input.simultaneous === 'unknown' };
    }
    var base = E.compute(input);
    if (!base.ok) return { kind: 'error', message: base.message || 'تحقق من بيانات الورثة الأول.' };
    if (base.needsReview || base.presentable === false) return { kind: 'review', flags: base.flags || [] };
    /* الفرع وارث بس لو حالته وارث فعلًا — الصف المحجوب مش دليل وراثة.
       الفحص على كل أصناف فرع الولد: الحفيد والحفيدة، وأي طريق قرابة من الصنف الأول
       (فروع المتوفى من ذوي الأرحام) زي ابن البنت المتوفاة. المادة ٧٦ بتشترط الفرع «غير وارث». */
    var branchKin = Object.create(null);
    (Array.isArray(input.kin) ? input.kin : []).forEach(function (x, i) {
      if (!x) return;
      if (Number(x.class) !== 1) return;
      branchKin[String(x.id == null || x.id === '' ? i + 1 : x.id)] = true;
    });
    function isBranchRow(r) {
      if (!r) return false;
      if (r.key === 'grandson' || r.key === 'granddaughter') return true;
      if (String(r.key).indexOf('kin-') === 0) return !!branchKin[String(r.key).slice(4)];
      return false;
    }
    function rowShare(r) {
      return (r && r.status !== 'محجوب' && r.share && r.share.n > 0) ? (r.share.n / r.share.d) : 0;
    }
    var branchRows = (base.rows || []).filter(isBranchRow);
    /* مفيش فرع مستحق في المدخلات: المادة ٧٦ بتجعل الوصية لفرع الابن/البنت المتوفاة، مش لمجرد إن الولد مات. */
    if (!branchRows.length) return { kind: 'nobranch' };
    var heirBranch = branchRows.some(function (r) { return rowShare(r) > 0; });
    if (heirBranch) return { kind: 'branch' };
    var key = type === 'son' ? 'son' : 'daughter';
    var inp2 = {};
    Object.keys(input).forEach(function (k) { inp2[k] = input[k]; });
    inp2[key] = (inp2[key] || 0) + 1;
    var hyp = E.compute(inp2);
    if (!hyp.ok) return { kind: 'error', message: hyp.message || 'تحقق من بيانات الورثة الأول.' };
    if (hyp.needsReview || hyp.presentable === false) return { kind: 'review', flags: hyp.flags || [] };
    var row = null;
    (hyp.rows || []).forEach(function (r) { if (r.key === key) row = r; });
    if (!row || !row.share || !row.count) return { kind: 'unknown' };
    var per = E.frac(row.share.n, row.share.d * row.count);
    var third = E.frac(1, 3);
    var capped = E.cmp(per, third) > 0;
    var mand = capped ? third : per;
    /* حارس أخير: مفيش حساب يطلع مجموعه أكبر من التركة. لو حصل، بنرفض ونقول السبب بدل ما نعرض رقم. */
    var branchTaken = branchRows.reduce(function (t, r) { return t + rowShare(r); }, 0);
    if (branchTaken > 0) return { kind: 'branch' };
    if (branchTaken + (mand.n / mand.d) > 1 + 1e-9) return { kind: 'over', mand: mand };
    return { kind: 'number', per: per, mand: mand, capped: capped, third: third };
  }

  /* ---------- واجهة الصفحة ---------- */
  function mount() {
    var E = (typeof window !== 'undefined') ? window.MORATH : null;
    var box = document.getElementById('w-out');
    var sel = document.getElementById('w-type');
    var simSel = document.getElementById('w-simultaneous');
    var form = document.getElementById('m-form');
    if (!E || !box || !sel || !form) return;

    function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function money(n) { return ar(Math.round(n).toLocaleString('en-US')); }
    function fr(f) { return f.d === 1 ? ar(f.n) : ar(f.n) + '/' + ar(f.d); }
    function notice(t) { return '<div class="notice" style="margin-top:10px"><div>' + t + '</div></div>'; }

    /* نفس قارئ نموذج الحاسبة الرئيسي، عشان الحالات الخاصة (القاتل، اختلاف الدين،
       الحمل، المفقود، الخنثى، ابن الزنا) والقرابة توصل للمحرك بدل ما تتوه. */
    function readInput() {
      if (typeof window.MORATH_UI_READ === 'function') return window.MORATH_UI_READ();
      var o = {};
      E.heirs.forEach(function (h) {
        var el = document.getElementById('h-' + h.key);
        o[h.key] = el ? (parseInt(el.value, 10) || 0) : 0;
      });
      var est = document.getElementById('m-estate');
      o.estate = est && String(est.value).trim() !== '' ? Number(est.value) : null;
      var k = document.getElementById('m-killer');
      o.killer = !!(k && k.checked);
      var r = document.getElementById('m-religion');
      o.differentReligion = !!(r && r.checked);
      return o;
    }

    function reviewHtml(flags) {
      var html = '<div class="notice" style="margin-top:10px"><div><b>الحالة دي محتاجة مراجعة بشرية في حساب الأنصبة، فالوصية الواجبة مش هتتحسب آليًا.</b>';
      (flags || []).forEach(function (f) {
        html += '<p style="margin:8px 0 0"><b>' + esc(f.title) + '</b>' + (f.reason ? ': ' + esc(f.reason) : '') + '</p>';
      });
      html += '<p class="cat-note" style="margin:8px 0 0">شوف التفاصيل في نتيجة حاسبة المواريث فوق. القسم ده بيسيب الأرقام فاضية عن قصد.</p></div></div>';
      return html;
    }

    function render() {
      var type = sel.value;
      if (!type) { box.innerHTML = ''; return; }
      var inp = readInput();
      inp.simultaneous = simSel ? (simSel.value || '') : '';
      var res = evaluate(E, inp, type);
      if (res.kind === 'error') { box.innerHTML = notice(esc(res.message)); return; }
      if (res.kind === 'special') { box.innerHTML = notice('فيه حالة خاصة مختارة في الحاسبة (المواد ٤٢–٤٧). الحالات دي بتتحسب لوحدها، والوصية الواجبة مش بتتحسب معاها آليًا.'); return; }
      if (res.kind === 'review') { box.innerHTML = reviewHtml(res.flags); return; }
      if (res.kind === 'branch') {
        box.innerHTML = notice('فرع الولد اللي مات وارث في الحالة دي — حفيدًا كان أو حفيدة، أو قريبًا من فروع المتوفى من ذوي الأرحام زي ابن البنت. الوصية الواجبة مشروطة في المادة ٧٦ بأن يكون الفرع <b>غير وارث</b>، فالحاسبة مش بتحسبها هنا — <a href="document.html?id=law-71-1946#a٧٦">راجع المادة ٧٦</a>.');
        return;
      }
      if (res.kind === 'simultaneous') {
        var art = (typeof window !== 'undefined' && window.WASIYA_A76) || null;
        var htmlSim = notice('المادة ٧٦ بتشمل الولد اللي مات <b>مع</b> المورث ولو حكمًا (زي الغرقى والهدمى)، والحالة دي محتاجة مراجعة بشرية، فالحاسبة مش بتطلع رقم لوحدها — راجع المادة مع مختص.');
        if (art) {
          htmlSim += '<div class="sum-law" style="margin-top:10px"><p class="cat-note" style="margin:0 0 6px"><b>' + esc(art.label) + ' من قانون الوصية ٧١ لسنة ١٩٤٦:</b></p>' +
            '<p style="font-size:14px;line-height:1.95;margin:0">' + esc(art.text) + '</p></div>';
        }
        box.innerHTML = htmlSim;
        return;
      }
      if (res.kind === 'nobranch') {
        box.innerHTML = notice('مفيش فرع مستحق في المدخلات، فمفيش وصية واجبة. المادة ٧٦ بتجعل الوصية <b>لفرع</b> الابن أو البنت اللي مات قبل المورث، مش للابن أو البنت نفسهم — أدخل أولاد الابن في قائمة الورثة، وأولاد البنت في طرق القرابة، وبعدها احسب. <a href="document.html?id=law-71-1946#a٧٦">راجع المادة ٧٦</a>.');
        return;
      }
      if (res.kind === 'over') {
        box.innerHTML = notice('الحساب في الحالة دي بيعدي التركة، فالحاسبة مش هتعرض رقم. الوصية الواجبة بتتحدد بحدود المادة ٧٦ (الفرع غير وارث، وفي حدود ثلث التركة) — <a href="document.html?id=law-71-1946#a٧٦">راجع المادة ٧٦</a> مع محامٍ.');
        return;
      }
      if (res.kind === 'unknown') {
        box.innerHTML = notice('مش قادر أحدد نصيب الولد لو كان حيًا في الحالة دي — محتاجة مراجعة بشرية.');
        return;
      }
      var per = res.per, mand = res.mand;
      var html = '<div class="sum-law" style="margin-top:12px">';
      html += '<p style="font-size:14px;line-height:1.9;margin:0 0 8px">';
      html += 'نصيب ' + (type === 'son' ? 'الابن' : 'البنت') + ' اللي مات قبل المورث، لو كان حيًا وقت الوفاة: <b>' + fr(per) + '</b> من التركة.';
      html += '</p><p style="font-size:14px;line-height:1.9;margin:0 0 8px">';
      html += 'الوصية الواجبة = الأقل من النصيب ده وثلث التركة (المادة ٧٦): <b>' + fr(mand) + '</b>';
      if (inp.estate != null && isFinite(inp.estate)) html += ' = <b>' + money(inp.estate * E.toNum(mand)) + ' جنيه</b>';
      html += res.capped ? ' — والنصيب أكبر من الثلث، فاتحدد بالثلث.' : ' — والنصيب أقل من الثلث، فبتتحدد بنصيب الولد.';
      html += '</p>';
      html += '<p class="cat-note" style="margin:8px 0 0">الوصية الواجبة بتخرج من التركة قبل قسمتها على الورثة، وبتتقدم على غيرها من الوصايا (المادة ٧٨). والحاسبة مش بتعيد توزيع الباقي على الورثة بعد خصمها، ومش بتحسب وصية اختيارية. والرقم ده منفصل عن جدول الأنصبة، ومش قسمة نهائية للتركة — راجعها مع مختص. ولو الميت كان أوصى للفرع بأقل من نصيبه بتكمّل له (المادة ٧٧).</p>';
      html += '<p class="cat-note" style="margin:6px 0 0">والحساب ده على أساس إن الميت ما كانش أعطى الفرع حاجة بغير عوض؛ ولو كان أعطاه، المادة ٧٦ بتخصم اللي أخده وتكمّل الباقي.</p>';
      html += '<p class="cat-note" style="margin:6px 0 0">الأساس: <a href="document.html?id=law-71-1946#a٧٦">المادة ٧٦</a> و<a href="document.html?id=law-71-1946#a٧٧">٧٧</a> و<a href="document.html?id=law-71-1946#a٧٨">٧٨</a> و<a href="document.html?id=law-71-1946#a٧٩">٧٩</a> من قانون الوصية ٧١ لسنة ١٩٤٦.</p>';
      html += '</div>';
      box.innerHTML = html;
    }

    form.addEventListener('input', render);
    form.addEventListener('change', render);
    sel.addEventListener('change', render);
    if (simSel) simSel.addEventListener('change', render);
    window.setTimeout(render, 300);
    return render;
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
  }

  return { evaluate: evaluate, mount: mount };
});
