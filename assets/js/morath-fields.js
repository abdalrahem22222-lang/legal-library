/* حقول القرابة المشتركة بين نسختي الحاسبة. */
(function (root) {
  'use strict';
  function field(name, prompt, element) { return '<label class="off-row m-opt"><span>' + prompt + '</span>' + element.replace('>', ' data-kin-field="' + name + '">') + '</label>'; }
  function select(name, prompt, opts) { return field(name, prompt, '<select>' + opts.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>'); }
  function number(name, prompt, min, max, value) { return field(name, prompt, '<input type="number" inputmode="numeric" min="' + min + '" max="' + max + '" value="' + value + '">'); }
  function markup(id) {
    return '<details class="m-kin" id="' + id + '"><summary>ذوو الأرحام (المواد ٣١–٣٨)</summary>' +
      '<p class="doc-sub">مثل أولاد البنت، والجد غير الصحيح، وبنات الأخ، والخال والخالة. لا تُدرج هنا من أدخلته في قائمة الورثة أعلاه. أضف طريق القرابة لكل شخص، واستخدم الرقم نفسه إذا كان للشخص أكثر من طريق.</p>' +
      '<p class="doc-sub">تُحسب الدرجة بعدد الروابط من المتوفى إلى القريب. فابن البنت درجته الثانية، وابن ابن البنت درجته الثالثة. <a data-kin-law>راجع الأصناف والطوائف في المادة ٣١</a>.</p>' +
      '<div data-kin-list></div><button type="button" data-kin-add class="m-reset off-btn">أضف طريق قرابة</button></details>';
  }
  var strength = [['3', 'لأبوين'], ['2', 'لأب'], ['1', 'لأم']];
  var title = [['', 'اختر الصنف'], ['1', '١. فروع المتوفى من ذوي الأرحام'], ['2', '٢. أصول المتوفى من ذوي الأرحام'], ['3', '٣. فروع إخوة المتوفى وأخواته'], ['4', '٤. فروع أجداد المتوفى وجداته']];
  function sync(row) {
    var c = Number(row.querySelector('[data-kin-field="class"]').value);
    var t = Number(row.querySelector('[data-kin-field="tier"]').value);
    var show = { tier: c === 4, side: c === 2 || c === 4, strength: c === 3 || c === 4, fard: c === 1 || c === 2,
      agnate: c === 3 || (c === 4 && t % 2 === 0) };
    Object.keys(show).forEach(function (key) { var el = row.querySelector('[data-kin-field="' + key + '"]'); el.disabled = !show[key]; el.closest('label').hidden = !show[key]; });
  }
  function bind(id, lawUrl, onChange) {
    var box = document.getElementById(id);
    if (!box) return;
    box.querySelector('[data-kin-law]').href = lawUrl;
    var list = box.querySelector('[data-kin-list]');
    var nextId = 0;
    box.addEventListener('click', function (event) {
      if (event.target.hasAttribute('data-kin-add') && list.children.length < 100) {
        var row = document.createElement('fieldset');
        row.className = 'm-kin-row';
        row.innerHTML = '<legend>طريق القرابة</legend>' + number('id', 'رقم الشخص', 1, 999, ++nextId) +
          field('label', 'اسم القرابة (اختياري)', '<input type="text" maxlength="80" placeholder="مثال: ابن البنت">') +
          select('class', 'الصنف حسب المادة ٣١', title) +
          number('degree', 'الدرجة', 2, 100, '') + number('tier', 'رقم الطائفة في الصنف الرابع', 1, 100, '') +
          select('sex', 'الجنس', [['', 'اختر'], ['m', 'ذكر'], ['f', 'أنثى']]) +
          select('side', 'جهة القرابة', [['', 'اختر'], ['f', 'جهة الأب'], ['m', 'جهة الأم']]) +
          select('strength', 'قوة القرابة', [['', 'اختر']].concat(strength)) +
          select('fard', 'يدلي بصاحب فرض؟', [['', 'اختر'], ['yes', 'نعم'], ['no', 'لا']]) +
          select('agnate', 'يدلي بعاصب؟', [['', 'اختر'], ['yes', 'نعم'], ['no', 'لا']]) +
          '<button type="button" class="m-reset off-btn" data-kin-remove>احذف الطريق</button>';
        list.appendChild(row); sync(row); row.querySelector('[data-kin-field="class"]').focus();
        if (onChange) onChange();
      } else if (event.target.hasAttribute('data-kin-remove')) {
        event.target.closest('fieldset').remove(); if (onChange) onChange();
      }
    });
    box.addEventListener('input', function (event) { if (event.target.hasAttribute('data-kin-field')) { sync(event.target.closest('fieldset')); if (onChange) onChange(); } });
    return {
      read: function () {
        return Array.prototype.map.call(list.children, function (row) {
          var x = {};
          Array.prototype.forEach.call(row.querySelectorAll('[data-kin-field]'), function (f) {
            if (f.disabled) return;
            var key = f.getAttribute('data-kin-field');
            x[key] = key === 'fard' || key === 'agnate' ? (f.value ? f.value === 'yes' : null) : f.value;
          });
          return x;
        });
      },
      reset: function () { list.innerHTML = ''; nextId = 0; }
    };
  }
  function specialMarkup(id) {
    var M = root.MORATH;
    var heirs = [['', 'اختر الفئة']].concat(M.heirs.map(function (h) { return [h.key,h.label]; }));
    var pairs = [['', 'اختر الصلة']].concat(M.sexPairs.map(function (p,i) { return [i,p[2]]; }));
    return '<details class="m-kin" id="' + id + '"><summary>حالات خاصة (المواد ٤٢–٤٧)</summary><fieldset class="m-kin-row"><legend>الحالة</legend>' +
      select('type','نوع الحالة',[['','لا توجد حالة خاصة'],['pregnancy','حمل واحد'],['missing','مفقود واحد'],['intersex','الخنثى المشكل'],['maternal','أحكام الإرث بسبب النسب للأم (م٤٧)']]) +
      '<p class="doc-sub" data-special-help></p>' +
      select('pair','صلة الشخص في فرض الذكورة والأنوثة',pairs) +
      select('heir','فئة الشخص في قائمة الورثة',heirs) +
      select('pregRoute','صفة المورث وحال الأم وقت الوفاة',[['','اختر'],['father','المتوفى هو الأب والأم زوجته أو معتدته'],['waiting','المتوفى ليس الأب، وتوفي والأم في عدة وفاة أو فرقة'],['married','المتوفى ليس الأب، وكان الحمل من زوجية قائمة وقت الوفاة']]) +
      select('pregState','حالة الحمل',[['','اختر'],['pending','الحمل قائم'],['male','وُلد حياً (ذكر)'],['female','وُلدت حية (أنثى)'],['notLive','لم يولد حياً']]) +
      select('missingState','وضع المفقود',[['','اختر'],['pending','ما زال مفقوداً'],['alive','ظهر حياً دون حكم بموته'],['judgment','حُكم بموته'],['returned','ظهر حياً بعد الحكم بموته']]) +
      field('inHands','ما بقي من نصيبه بأيدي الورثة بالجنيه','<input type="number" min="0" step="0.01" inputmode="decimal">') +
      select('matRoute','جهة القرابة',[['','اختر'],['mother','من جهة الأم'],['father','من جهة الأب']]) +
      select('birthStatus','واقعة الميلاد',[['','اختر'],['atDeath','كان حياً وقت الوفاة'],['laterLive','ولد حياً بعدها في حالة الفقرة الأخيرة من م٤٣'],['notLive','لم يولد حياً']]) +
      number('days','الفاصل بالأيام',0,10000,'') + '<p class="doc-sub" data-days-help></p></fieldset></details>';
  }
  function specialBind(id, onChange) {
    var el = document.getElementById(id);
    if (!el) return;
    function control(key) { return el.querySelector('[data-kin-field="' + key + '"]'); }
    function get(key) { return control(key).value; }
    function sync() {
      var type = get('type'), preg = type === 'pregnancy', missing = type === 'missing', maternal = type === 'maternal';
      var matBirth = maternal && get('matRoute') === 'mother';
      var pregDays = preg && (get('pregState') === 'male' || get('pregState') === 'female');
      var days = pregDays || (matBirth && get('birthStatus') === 'laterLive');
      var visible = { pair: preg || type === 'intersex', heir: missing || maternal, pregRoute: preg, pregState: preg,
        missingState: missing, inHands: missing && get('missingState') === 'returned', matRoute: maternal, birthStatus: matBirth, days: days };
      Object.keys(visible).forEach(function (key) { control(key).disabled = !visible[key]; control(key).closest('label').hidden = !visible[key]; });
      el.querySelector('[data-special-help]').textContent = (preg || type === 'intersex') ? 'لا تضف هذا الشخص ضمن العدد أعلاه. أدخل باقي الورثة ثم اختر الصلة هنا. الحاسبة تقارن بين احتمالي الذكورة والأنوثة لشخص واحد.' :
        (missing || maternal) ? 'أدخل هذا الشخص ضمن العدد الكلي لفئته أعلاه، ثم اختر الفئة هنا. يطبق الاختيار على شخص واحد. المادة ٤٧ تخص ولد الزنا وولد اللعان.' : '';
      el.querySelector('[data-days-help]').textContent = days ? ((!preg || get('pregRoute') === 'married') ? 'يُحسب من تاريخ وفاة المورث حتى الولادة الحية، بحد أقصى ٢٧٠ يوماً.' : 'يُحسب من الوفاة أو الفرقة بحسب الحالة حتى الولادة الحية، بحد أقصى ٣٦٥ يوماً.') : '';
    }
    el.addEventListener('input', function () { sync(); if (onChange) onChange(); });
    sync();
    return {
      read: function () {
        var type = get('type');
        if (!type) return null;
        return { type:type, pair:get('pair'), heir:get('heir'), route:get(type === 'pregnancy' ? 'pregRoute' : 'matRoute'),
          state:get(type === 'pregnancy' ? 'pregState' : 'missingState'), birthStatus:get('birthStatus'), days:get('days'), inHands:get('inHands') };
      },
      reset: function () { Array.prototype.forEach.call(el.querySelectorAll('input, select'),function (e) { if (e.tagName === 'SELECT') e.selectedIndex=0; else e.value=''; }); sync(); }
    };
  }
  root.MORATH_FIELDS = { markup: markup, bind: bind, specialMarkup:specialMarkup, specialBind:specialBind };
})(window);
