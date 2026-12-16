/* محرك المواريث — على نصوص قانون المواريث ٧٧ لسنة ١٩٤٣ كما هي في المكتبة.
   لا يعتمد على أي مصدر آخر، وكل نصيب يحمل رقم المادة التي أنتجته.
   ما لا يحسمه النص يعود بعلامة «محتاجة مراجعة بشرية» ولا يُحسب. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MORATH = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------- كسور ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function frac(n, d) {
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  var ZERO = { n: 0, d: 1 };
  function add(a, b) { return frac(a.n * b.d + b.n * a.d, a.d * b.d); }
  function sub(a, b) { return frac(a.n * b.d - b.n * a.d, a.d * b.d); }
  function mul(a, b) { return frac(a.n * b.n, a.d * b.d); }
  function cmp(a, b) { return a.n * b.d - b.n * a.d; }
  function isZero(a) { return a.n === 0; }
  function toNum(a) { return a.n / a.d; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function sum(list) { return list.reduce(function (t, x) { return add(t, x); }, ZERO); }

  /* ---------- أسماء الوارثين ---------- */
  var HEIRS = [
    { key: 'husband', label: 'الزوج', group: 'الزوجية', max: 1 },
    { key: 'wife', label: 'الزوجة', group: 'الزوجية', max: 4 },
    { key: 'son', label: 'الابن', group: 'الفرع', max: 20 },
    { key: 'daughter', label: 'البنت', group: 'الفرع', max: 20 },
    { key: 'grandson', label: 'ابن الابن', group: 'الفرع', max: 20 },
    { key: 'granddaughter', label: 'بنت الابن', group: 'الفرع', max: 20 },
    { key: 'father', label: 'الأب', group: 'الأصول', max: 1 },
    { key: 'mother', label: 'الأم', group: 'الأصول', max: 1 },
    { key: 'grandfather', label: 'الجد الصحيح', group: 'الأصول', max: 1 },
    { key: 'grandmotherM', label: 'أم الأم', group: 'الأصول', max: 1 },
    { key: 'grandmotherF', label: 'أم الأب', group: 'الأصول', max: 1 },
    { key: 'fullBrother', label: 'الأخ لأبوين', group: 'الإخوة', max: 20 },
    { key: 'fullSister', label: 'الأخت لأبوين', group: 'الإخوة', max: 20 },
    { key: 'paternalBrother', label: 'الأخ لأب', group: 'الإخوة', max: 20 },
    { key: 'paternalSister', label: 'الأخت لأب', group: 'الإخوة', max: 20 },
    { key: 'maternalSibling', label: 'الأخ أو الأخت لأم', group: 'الإخوة', max: 20 },
    { key: 'fullNephew', label: 'ابن الأخ لأبوين', group: 'العمومة', max: 20 },
    { key: 'paternalNephew', label: 'ابن الأخ لأب', group: 'العمومة', max: 20 },
    { key: 'fullUncle', label: 'العم لأبوين', group: 'العمومة', max: 20 },
    { key: 'paternalUncle', label: 'العم لأب', group: 'العمومة', max: 20 },
    { key: 'fullUncleFather', label: 'عم الأب لأبوين', group: 'العمومة', max: 20 },
    { key: 'paternalUncleFather', label: 'عم الأب لأب', group: 'العمومة', max: 20 },
    { key: 'sonOfFullUncle', label: 'ابن العم لأبوين', group: 'العمومة', max: 20 },
    { key: 'sonOfPaternalUncle', label: 'ابن العم لأب', group: 'العمومة', max: 20 }
  ];
  var LABEL = {};
  HEIRS.forEach(function (h) { LABEL[h.key] = h.label; });

  var REVIEW = {
    code: 'review',
    title: 'محتاجة مراجعة بشرية'
  };

  function flag(list, title, reason, articles) {
    list.push({ title: title, reason: reason, articles: articles || [] });
  }

  /* كل مدخل طريق قرابة لشخص واحد. يُكرّر معرّف الشخص إن تعددت طرقه. */
  function kinInput(raw) {
    if (raw == null) return [];
    if (!Array.isArray(raw) || raw.length > 100) return null;
    var persons = Object.create(null);
    var result = [];
    for (var i = 0; i < raw.length; i++) {
      var x = raw[i] || {};
      var id = String(x.id == null ? i + 1 : x.id);
      var c = Number(x.class), t = Number(x.tier || 0), d = Number(x.degree);
      var sex = x.sex, side = x.side || '', strength = Number(x.strength || 0);
      var needSide = c === 2 || c === 4;
      var needStrength = c >= 3;
      if (!/^[1-9][0-9]{0,2}$/.test(id) || !Number.isInteger(c) || c < 1 || c > 4 ||
          !Number.isInteger(d) || d < 2 || d > 100 || (sex !== 'm' && sex !== 'f') ||
          (c === 4 && (!Number.isInteger(t) || t < 1 || t > 100)) ||
          (needSide && side !== 'f' && side !== 'm') ||
          ((c === 1 || c === 2) && typeof x.fard !== 'boolean') ||
          ((c === 3 || (c === 4 && t % 2 === 0)) && typeof x.agnate !== 'boolean') ||
          (needStrength && [1, 2, 3].indexOf(strength) < 0) ||
          (persons[id] && persons[id].sex !== sex)) return null;
      if (!persons[id]) persons[id] = { id: id, sex: sex, label: String(x.label || '').trim().slice(0, 80) || 'قريب رقم ' + id };
      result.push({ person: persons[id], c: c, t: c === 4 ? t : 0, d: d, side: needSide ? side : '', strength: strength,
        fard: x.fard === true ? 1 : 0, agnate: x.agnate === true ? 1 : 0 });
    }
    return result;
  }

  function kinDistribute(kin, portion) {
    function best(list, field, high) {
      if (!list.length) return list;
      var rank = (high ? Math.max : Math.min).apply(null, list.map(function (x) { return x[field]; }));
      return list.filter(function (x) { return x[field] === rank; });
    }
    var list = best(kin, 'c');
    var c = list[0].c;
    var t = 0;
    if (c === 4) {
      list = best(list, 't');
      t = list[0].t;
    }
    if (c !== 4 || t % 2 === 0) list = best(list, 'd');
    if (c === 1 || c === 2) list = best(list, 'fard', true);
    if (c === 3) list = best(best(list, 'agnate', true), 'strength', true);
    var split = list.some(function (x) { return x.side === 'f'; }) && list.some(function (x) { return x.side === 'm'; });
    var art = { 1: '٣٢', 2: '٣٣', 3: '٣٤', 4: t % 2 ? '٣٥' : '٣٦' }[c];
    var rows = Object.create(null);
    function allocate(group, groupPortion) {
      if (c === 4) {
        if (t % 2 === 0) group = best(group, 'agnate', true);
        group = best(group, 'strength', true);
      }
      var unique = Object.create(null);
      group.forEach(function (r) { unique[r.person.id] = r.person; });
      var ids = Object.keys(unique);
      var weight = ids.reduce(function (acc, id) { return acc + (unique[id].sex === 'm' ? 2 : 1); }, 0);
      ids.forEach(function (id) {
        var part = mul(groupPortion, frac(unique[id].sex === 'm' ? 2 : 1, weight));
        rows[id] = add(rows[id] || ZERO, part);
      });
    }
    if (split) {
      allocate(list.filter(function (x) { return x.side === 'f'; }), mul(portion, frac(2, 3)));
      allocate(list.filter(function (x) { return x.side === 'm'; }), mul(portion, frac(1, 3)));
    } else allocate(list, portion);
    return { shares: rows, art: art, split: split };
  }

  /* م٤٢–٤٧. المقارنة بين فروض مستقلة قبل عرض الوقف أو التسوية. */
  var SEX_PAIRS = [
    ['son','daughter','ابن / بنت'], ['grandson','granddaughter','ابن الابن / بنت الابن'],
    ['fullBrother','fullSister','أخ / أخت لأبوين'], ['paternalBrother','paternalSister','أخ / أخت لأب'],
    ['maternalSibling','maternalSibling','أخ أو أخت لأم']
  ];
  function computeSpecial(inp, opt) {
    var art = { pregnancy: ['٤٢','٤٣','٤٤'], missing: ['٤٥'], intersex: ['٤٦'], maternal: ['٤٧','٤٣'] }[opt.type];
    function failure(message) { return { ok:false, message:message, rows:[], flags:[], needsReview:false }; }
    function review(reason, flags) {
      flags = (flags || []).slice();
      flag(flags, 'لا يمكن إتمام هذه التسوية آلياً', reason, art);
      return { ok:true, presentable:false, rows:[], flags:flags, needsReview:true };
    }
    if (!art) return failure('اختر الحالة الخاصة أولاً.');
    /* تضييق مقصود: الحمل موقوف على تمثيل صحيح للقرابة، فما بيتحسبش آليًا. */
    if (opt.type === 'pregnancy') {
      return review('الحمل حالة موقوفة تحتاج مراجعة بشرية: نصيب المولود يتوقف على اتضاح حاله (المواد ٤٢–٤٤)، وعلى تصنيف قرابته لو كان من فرع بنت (المادتان ٣١ و٣٢).');
    }
    var clean = Object.assign({}, inp, {special:null});
    var estate = clean.estate != null && clean.estate !== '' ? Number(clean.estate) : null;
    function count(k) { return Math.max(0, Math.min(HEIRS.filter(function (h) { return h.key === k; })[0].max, parseInt(clean[k], 10) || 0)); }
    function raw(changes) { return compute(Object.assign({}, clean, changes || {})); }
    function addPerson(k) { var x = {}; x[k] = count(k) + 1; return raw(x); }
    function amount(r, k) { var x = r.rows.filter(function (row) { return row.key === k; })[0]; return (x && x.share) || ZERO; }
    function individual(r, k, n) { return n > 0 ? mul(amount(r,k),frac(1,n)) : ZERO; }
    function settle(rows, note) {
      var total = sum(rows.map(function (r) { return r.share || ZERO; }));
      var base = rows.reduce(function (b,r) { return r.share ? lcm(b,r.share.d) : b; },1);
      if (cmp(total,frac(1,1)) !== 0 || !Number.isSafeInteger(base)) return review('لم تتطابق الأنصبة مع كامل التركة.');
      rows.forEach(function (r) { r.sahm=r.share ? Math.round(toNum(r.share)*base) : 0; r.amount=estate != null && r.share ? estate*toNum(r.share) : null; });
      return {ok:true, presentable:true, needsReview:false, flags:[], rows:rows, base:base, total:total, estate:estate,
        perSahm:estate == null ? null : estate/base, mode:note};
    }
    function specialRow(key, label, share, status, note) { return {key:key,label:label,count:1,share:share,status:status,articles:art,note:note}; }
    function append(r, note) {
      if (!r.ok || !r.presentable) return r;
      r.mode += ' · ' + note;
      r.rows.forEach(function (row) { row.articles = Array.from(new Set(row.articles.concat(art))); });
      return r;
    }
    function noHeirs(r) { return !r.ok && r.message === 'لم تُحدَّد وارث.'; }
    function checked(list) {
      return list.filter(function (r) { return !r.ok || !r.presentable; })[0];
    }
    function elapsed(max) {
      if (!Number.isInteger(Number(opt.days)) || opt.days === '' || opt.days == null || Number(opt.days) < 0) return null;
      return Number(opt.days) <= max;
    }
    function finalRows(r, key, label) {
      if (!r.ok || !r.presentable) return r;
      var n = count(key);
      var p = individual(r,key,n+1);
      var others = r.rows.filter(function (row) { return row.key !== key || n > 0; }).map(function (row) {
        if (row.key !== key) return row;
        return Object.assign({},row,{count:n,share:row.share && sub(row.share,p)});
      });
      others.push(specialRow('special-person',label,p,p.n ? 'مستحق' : 'غير مستحق','حُسب النصيب بعد تحديد الاستحقاق في هذه الحالة.'));
      return settle(others,label);
    }
    if (opt.type === 'maternal') {
      var k = opt.heir;
      if (!LABEL[k] || !count(k)) return failure('أدخل عدد هذه الفئة في قائمة الورثة واختر صلة الشخص بها.');
      if (opt.route === 'mother') {
        if (opt.birthStatus === 'atDeath') return append(raw(), 'استحقاق من جهة الأم (م٤٧)');
        if (opt.birthStatus !== 'laterLive' && opt.birthStatus !== 'notLive') return failure('حدد واقعة الميلاد لتطبيق المادتين ٤٣ و٤٧.');
        if (opt.birthStatus === 'laterLive') {
          var within = elapsed(270);
          if (within == null) return failure('أدخل عدد الأيام من وفاة المورث حتى الولادة الحية.');
          if (within) return append(raw(), 'استحقاق من جهة الأم (م٤٧ وم٤٣)');
          /* المادة ٤٧ بتحيل لمدتي المادة ٤٣ كلتيهم: ٢٧٠ يوم، و٣٦٥ يوم لو كانت الأم في عدة وفاة أو فرقة. */
          return review('الولادة بعد ٢٧٠ يومًا: المادة ٤٧ بتحيل لمدتي المادة ٤٣ كلتيهم (٢٧٠ يومًا، و٣٦٥ يومًا لو كانت الأم في عدة وفاة أو فرقة وقت وفاة المورث). الحالة محتاجة تحديد حالة العدة ومراجعة مختص.');
        }
      } else if (opt.route !== 'father') return failure('حدد هل صلة الإرث من جهة الأم أم من جهة الأب.');
      var without = {}; without[k] = count(k) - 1;
      var eligible = raw(without);
      if (noHeirs(eligible)) return review('لا وارث آخر في المدخلات. يلزم التحقق ممن يستحق التركة وفق المادة ٤.');
      if (!eligible.ok || !eligible.presentable) return eligible;
      return settle(eligible.rows.concat(specialRow('special-person','الشخص المستبعد',ZERO,'غير مستحق','استُبعد هذا الشخص وحده وفق ضوابط المادة ٤٧ مع المدة الواردة في المادة ٤٣.')), 'تطبيق المادتين ٤٧ و٤٣');
    }
    if (opt.type === 'missing') {
      var k = opt.heir;
      if (!LABEL[k] || !count(k)) return failure('أدخل المفقود ضمن العدد الكلي لفئته، ثم اختر فئته هنا.');
      var changes = {}; changes[k] = count(k) - 1;
      var alive = raw();
      if (opt.state === 'alive') return append(alive,'ظهر المفقود حياً (م٤٥)');
      var dead = raw(changes);
      if (opt.state === 'judgment') {
        if (noHeirs(dead)) return review('لا وارث آخر في المدخلات. يلزم التحقق ممن يستحق التركة وفق المادة ٤.');
        return append(dead,'توزيع النصيب على المستحقين وقت وفاة المورث بعد الحكم بموت المفقود (م٤٥)');
      }
      if (opt.state === 'returned') {
        if (!alive.ok || !alive.presentable) return alive;
        var held = individual(alive,k,count(k));
        if (estate == null || opt.inHands == null || opt.inHands === '' || !Number.isFinite(Number(opt.inHands)) || Number(opt.inHands) < 0 || Number(opt.inHands) > estate*toNum(held)+1e-8) return failure('أدخل قيمة التركة وما بقي فعلاً من نصيب المفقود بأيدي الورثة، بما لا يتجاوز نصيبه.');
        return {ok:true,presentable:true,needsReview:false,flags:[],rows:[],base:null,total:null,estate:null,perSahm:null,
          mode:'ظهر حياً بعد الحكم بموته',resultNote:'المبلغ الذي يأخذه مما بقي بأيدي الورثة: ' + Number(opt.inHands).toLocaleString('ar-EG') + ' جنيه (المادة ٤٥).'};
      }
      if (opt.state !== 'pending') return failure('حدد وضع المفقود: هل ما زال مفقوداً أم ظهر أو صدر حكم بموته؟');
      if (noHeirs(dead)) dead = {ok:true,presentable:true,rows:[]};
      var bad = checked([alive,dead]);
      if (bad) return review('إحدى صور وجود المفقود أو غيابه لم تنتج توزيعاً معروضاً.',bad.flags);
      return provisional([alive,dead],[k,null],individual(alive,k,count(k)),true);
    }
    var pair = SEX_PAIRS[Number(opt.pair)];
    if (!pair || opt.pair === '' || opt.pair == null) return failure('اختر صلة الشخص بالمورث في الحالتين.');
    if (count(pair[0]) >= HEIRS.find(function (h) { return h.key === pair[0]; }).max || count(pair[1]) >= HEIRS.find(function (h) { return h.key === pair[1]; }).max) return failure('تجاوز عدد الورثة الحد المقبول في هذه الفئة.');
    if (opt.type === 'pregnancy') {
      var limits = { father:365, waiting:365, married:270 };
      var max = limits[opt.route];
      if (!max) return failure('حدد ما إذا كان المتوفى هو الأب أو غيره، وحال الأم وقت الوفاة.');
      if ((opt.route === 'father') !== (Number(opt.pair) === 0)) return failure('تأكد من صلة المولود بالمورث: عند وفاة الأب تكون الصلة ابناً أو بنتاً.');
      if (opt.state === 'male' || opt.state === 'female' || opt.state === 'notLive') {
        var daysOk = opt.state === 'notLive' ? false : elapsed(max);
        if (daysOk == null) return failure('أدخل عدد الأيام منذ التاريخ الذي يبدأ منه الحساب في المادة ٤٣.');
        if (!daysOk) {
          var ordinary = raw();
          if (noHeirs(ordinary)) return review('الحمل لا يستحق في هذه الصورة، ولا يوجد وارث آخر في المدخلات. راجع ترتيب المادة ٤.');
          return append(ordinary, 'لا استحقاق للحمل في هذه الصورة (م٤٣)');
        }
        var key = pair[opt.state === 'male' ? 0 : 1];
        var outcome = finalRows(addPerson(key),key,'نصيب المولود حياً');
        if (outcome.ok && outcome.presentable) outcome.afterNote = 'هذه الأنصبة النهائية للمقارنة بما صُرف فعلاً: يُردّ الزائد من الموقوف إلى من يستحقه، وإن نقص الموقوف استُكمل من حصة من استفاد من الزيادة (المادة ٤٤).';
        return outcome;
      }
      if (opt.state !== 'pending') return failure('حدد هل الحمل قائم أم حدثت الولادة.');
      var scenarios = [addPerson(pair[0]),addPerson(pair[1]),raw()];
      if (noHeirs(scenarios[2])) scenarios[2] = {ok:true,presentable:true,rows:[]};
      var bad = checked(scenarios);
      if (bad) return review('إحدى صور تقدير الحمل لم تنتج توزيعاً معروضاً.',bad.flags);
      var male = individual(scenarios[0],pair[0],count(pair[0])+1);
      var female = individual(scenarios[1],pair[1],count(pair[1])+1);
      return provisional(scenarios,[pair[0],pair[1],null],cmp(male,female)>=0 ? male : female,false);
    }
    var scenarios = [addPerson(pair[0]),addPerson(pair[1])];
    var bad = checked(scenarios);
    if (bad) return review('إحدى صور التقدير للمادة ٤٦ لم تنتج توزيعاً معروضاً.',bad.flags);
    var male = individual(scenarios[0],pair[0],count(pair[0])+1);
    var female = individual(scenarios[1],pair[1],count(pair[1])+1);
    var choose = cmp(male,female) <= 0 ? 0 : 1;
    if (cmp(male,female) === 0 && !sameOtherShares(scenarios,pair)) return review('استحقاق الشخص متساوٍ في التقديرين لكن ترتيب باقي الأنصبة يختلف. لا تعيّن المادة ٤٦ وحدها أي توزيع منهما يُعتمد.');
    return finalRows(scenarios[choose],pair[choose],'نصيب الخنثى المشكل (أقل النصيبين)');

    function other(r,key,added,missing) {
      var part = amount(r,key);
      if (key !== added) return part;
      return sub(part, individual(r,key,count(key)+(missing ? 0 : 1)));
    }
    function sameOtherShares(scenarios,pair) {
      var keys = scenarios[0].rows.concat(scenarios[1].rows).map(function (r) { return r.key; });
      return keys.every(function (key) { return cmp(other(scenarios[0],key,pair[0],false),other(scenarios[1],key,pair[1],false)) === 0; });
    }
    function provisional(scenarios,specialKeys,reserve,missing) {
      var stable = Object.create(null), all = Object.create(null);
      scenarios.forEach(function (s) { s.rows.forEach(function (r) { all[r.key]=r; }); });
      Object.keys(all).forEach(function (key) {
        var parts = scenarios.map(function (r,i) { return other(r,key,specialKeys[i],missing); });
        var minimum = parts.reduce(function (a,b) { return cmp(a,b)<0 ? a : b; });
        var r = all[key];
        var n = specialKeys.indexOf(key) >= 0 ? count(key) - (missing ? 1 : 0) : r.count;
        if (n > 0) stable[key] = Object.assign({},r,{count:n,share:minimum,status:minimum.n ? 'مؤقت' : 'لا يُصرف الآن',articles:art,
          note:'المبلغ الذي لا يتغير استحقاقه بالنقص عند تبدل الفرض. التسوية النهائية بعد اتضاح الحال.'});
      });
      var rows = Object.keys(stable).map(function (key) { return stable[key]; });
      rows.push(specialRow('special-reserve',missing ? 'نصيب المفقود' : 'نصيب الحمل الموقوف',reserve,'موقوف',missing ? 'يوقف نصيبه إلى اتضاح حاله وفق المادة ٤٥.' : 'أوفر النصيبين على تقدير مولود ذكر أو أنثى. يُسوّى بعد الولادة وفق المادة ٤٤.'));
      var left = sub(frac(1,1),sum(rows.map(function (r) { return r.share; })));
      if (left.n > 0) rows.push(specialRow('special-balance','باقٍ تحت التسوية',left,'غير موزع','ليس جزءاً من النصيب الموقوف للشخص. يُوزّع بعد اتضاح الحال.'));
      return settle(rows,missing ? 'قسمة مؤقتة مع مفقود' : 'قسمة مؤقتة مع حمل واحد');
    }
  }

  /* ---------- الحساب ---------- */
  function compute(input) {
    var inp = input || {};
    if (inp.special) return computeSpecial(inp,inp.special);
    var n = {};
    HEIRS.forEach(function (h) { n[h.key] = Math.max(0, Math.min(h.max, parseInt(inp[h.key], 10) || 0)); });

    var flags = [];
    var rows = [];
    var estate = inp.estate != null && inp.estate !== '' ? Number(inp.estate) : null;
    if (estate != null && (!Number.isFinite(estate) || estate < 0)) return {ok:false,message:'أدخل قيمة تركة صحيحة أو اتركها فارغة.',rows:[],flags:[]};
    if (n.husband && n.wife) return {ok:false,message:'لا يجتمع الزوج والزوجة بوصفهما وارثين لوفاة شخص واحد.',rows:[],flags:[]};

    var present = Object.keys(n).filter(function (k) { return n[k] > 0; });
    var kin = kinInput(inp.kin);
    if (!kin) return { ok: false, message: 'تحقق من طرق القرابة وأرقام الأشخاص والدرجات.', rows: [], flags: [], needsReview: false };
    if (!present.length && !kin.length) {
      return { ok: false, message: 'لم تُحدَّد وارث.', rows: [], flags: [], needsReview: false };
    }
    /* تضييق مقصود: مسارات القرابة غير المباشرة (ذوو الأرحام) مش مدعومة للحساب الآلي.
       التصنيف في الحالات دي محتاج مراجعة بشرية، وأحسن من رقم ممكن يطلع غلط. */
    if (kin.length) {
      flag(flags, 'قرابة غير مباشرة (ذوو الأرحام)', 'الحاسبة بتغطي الحالات المباشرة المعتادة. أي قرابة غير مباشرة — زي حفيد من بنت متوفاة، أو أولاد بنت — محتاجة تصنيف ومراجعة مع مختص، فمفيش رقم آلي هنا.', ['٣١', '٣٢', '٣٣', '٣٤', '٣٥', '٣٦', '٣٧', '٣٨']);
      return { ok: true, presentable: false, rows: [], flags: flags, needsReview: true };
    }

    /* موانع الإرث — م٥، م٦ */
    if (inp.killer) {
      flag(flags, 'قاتل المورث', 'النص يحسم أن القاتل عمداً لا يرث (المادة ٥) ولا يحجب غيره (المادة ٢٤)، لكن الحاسبة لا تعرف أي وارث هو القاتل، فتُعلَّم الحالة ولا تُحسب حتى يُحدَّد.', ['٥', '٢٤']);
    }
    if (inp.differentReligion) {
      flag(flags, 'اختلاف الدين', 'النص يحسم أنه لا توارث بين مسلم وغير مسلم (المادة ٦)، لكن الحاسبة لا تعرف دين كل وارث، فتُعلَّم الحالة ولا تُحسب حتى يُحدَّد الوارث المخالف.', ['٦']);
    }
    if (inp.pregnantHeir || inp.missingHeir || inp.hermaphrodite || inp.illegitimateChild) {
      var why = [];
      if (inp.pregnantHeir) why.push('الحمل يوقف أوفر النصيبين (المادتان ٤٢ و٤٤)');
      if (inp.missingHeir) why.push('المفقود يوقف نصيبه (المادة ٤٥)');
      if (inp.hermaphrodite) why.push('الخنثى المشكل يأخذ أقل النصيبين (المادة ٤٦)');
      if (inp.illegitimateChild) why.push('ولد الزنا وولد اللعان يرثان من الأم وقرابتها (المادة ٤٧)');
      flag(flags, 'حالة من أحكام المواد ٤٢–٤٧', 'هذه الحالات لا تُحسب هنا آلياً: ' + why.join('، ') + '.', ['٤٢', '٤٣', '٤٤', '٤٥', '٤٦', '٤٧']);
    }

    var hasChild = n.son + n.daughter + n.grandson + n.granddaughter > 0;
    var hasSonLine = n.son > 0;
    var hasDaughterLine = n.daughter + n.granddaughter > 0;

    /* ---------- الحجب ---------- */
    var blocked = {};
    function block(key, byKey, art) {
      if (n[key] > 0 && !blocked[key]) blocked[key] = { by: byKey, art: art };
    }
    /* الأب: يحجب الجد، والإخوة والأخوات وأبناءهم، والعمومة، والجدة لأب (م١٨، م٢٥، م٢٩) */
    if (n.father) {
      block('grandfather', 'father', '١٨');
      block('grandmotherF', 'father', '٢٥');
      ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle',
        'fullUncleFather', 'paternalUncleFather', 'sonOfFullUncle', 'sonOfPaternalUncle']
        .forEach(function (k) { block(k, 'father', '١٨'); });
    }
    /* الأم: تحجب الجدات مطلقاً (م٢٥) */
    if (n.mother) { block('grandmotherM', 'mother', '٢٥'); block('grandmotherF', 'mother', '٢٥'); }
    /* أم الأب لا تدلي بالجد فلا يحجبها؛ لا يتناول هذا المدخل جدات أبعد (م٢٥). */
    if (n.grandfather) {
      ['fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather',
        'sonOfFullUncle', 'sonOfPaternalUncle'].forEach(function (k) { block(k, 'grandfather', '١٧'); });
    }
    /* الابن: يحجب ابن الابن وبنت الابن، والإخوة والأخوات وأبناءهم والعمومة (م١٧، م٢٧، م٢٨) */
    if (hasSonLine) {
      ['grandson', 'granddaughter', 'fullBrother', 'fullSister', 'paternalBrother', 'paternalSister',
        'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather',
        'sonOfFullUncle', 'sonOfPaternalUncle'].forEach(function (k) { block(k, 'son', '٢٨'); });
    }
    /* ابن الابن: يحجب من دونه من الإخوة وأبناءهم والعمومة (م١٧، م٢٨) */
    if (n.grandson) {
      ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister',
        'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather',
        'sonOfFullUncle', 'sonOfPaternalUncle'].forEach(function (k) { block(k, 'grandson', '٢٨'); });
    }
    /* أولاد الأم: يحجبهم الأب والجد والفرع الوارث (م٢٦) */
    if (n.father || n.grandfather || hasChild) block('maternalSibling', n.father ? 'father' : (n.grandfather ? 'grandfather' : 'son'), '٢٦');
    /* الأخت لأب: تحجبها الشقيقتان فأكثر ما لم يوجد أخ لأب (م٢٩)، ويحجبها الأخ لأبوين (م١٧) */
    if (n.paternalSister) {
      if (n.fullSister >= 2 && !n.paternalBrother) block('paternalSister', 'fullSister', '٢٩');
      if (n.fullBrother) block('paternalSister', 'fullBrother', '١٧');
    }
    /* الأخت لأبوين مع أخ لأبوين: عصبة بالغير لا محجوبة؛ ومع الابن ونحوه محجوبة أعلاه */
    /* الإخوة لأب: يحجبهم الأخ لأبوين (م١٧) */
    if (n.fullBrother) block('paternalBrother', 'fullBrother', '١٧');
    if (n.fullBrother) block('paternalSister', 'fullBrother', '١٧');

    if (hasDaughterLine && n.fullSister && !blocked.fullSister) {
      block('paternalBrother', 'fullSister', '٢٠');
      block('paternalSister', 'fullSister', '٢٠');
    }

    /* جهة العمومة: الأقرب درجة ثم الأقوى (م١٧ + م١٨) — الأخ وابن الأخ بيحجبوا العمومة، والعم بيحجب من دونه */
    var UNCLE_LINE = ['fullUncle', 'paternalUncle', 'fullUncleFather', 'paternalUncleFather', 'sonOfFullUncle', 'sonOfPaternalUncle'];
    var NEPHEW_BLOCKERS = ['fullBrother', 'paternalBrother', 'fullNephew', 'paternalNephew'];
    NEPHEW_BLOCKERS.forEach(function (byKey) {
      if (!n[byKey] || blocked[byKey]) return;
      UNCLE_LINE.forEach(function (k) { block(k, byKey, '١٧'); });
    });
    if (n.fullBrother && !blocked.fullBrother) block('paternalNephew', 'fullBrother', '١٧');
    if (n.fullNephew && !blocked.fullNephew) block('paternalNephew', 'fullNephew', '١٨');
    /* ترتيب جهة العمومة (م١٧ + م١٨): عم الميت لأبوين ← عم الميت لأب ← ابن عم الميت لأبوين ← ابن عم الميت لأب
       ← عم الأب لأبوين ← عم الأب لأب. ابن العم وعم الأب في الدرجة الثالثة، والتقديم بالقوة واتصال الفرع لابن العم. */
    var UNCLE_ORDER = ['fullUncle', 'paternalUncle', 'sonOfFullUncle', 'sonOfPaternalUncle', 'fullUncleFather', 'paternalUncleFather'];
    UNCLE_ORDER.forEach(function (k, i) {
      if (!n[k] || blocked[k]) return;
      UNCLE_ORDER.slice(i + 1).forEach(function (lower) { block(lower, k, '١٨'); });
    });

    function alive(k) { return n[k] > 0 && !blocked[k]; }

    /* ---------- الفروض ---------- */
    var shares = {};   /* key -> {share, art, basis} */
    function setFard(k, share, art, basis) { if (!shares[k]) shares[k] = { share: share, art: art, basis: basis || 'فرض', status: 'فرض' }; }

    /* الزوج والزوجة — م١١ */
    if (alive('husband')) setFard('husband', hasChild ? frac(1, 4) : frac(1, 2), '١١');
    if (alive('wife')) setFard('wife', hasChild ? frac(1, 8) : frac(1, 4), '١١');

    /* الأم — م١٤ */
    var sibKeys = ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'maternalSibling'];
    var sibAll = sibKeys.reduce(function (t, k) { return t + n[k]; }, 0);
    var sibAlive = sibKeys.reduce(function (t, k) { return t + (alive(k) ? n[k] : 0); }, 0);
    if (alive('mother')) {
      var spouseShare = shares.husband ? shares.husband.share : (shares.wife ? shares.wife.share : null);
      if (hasChild || sibAll >= 2) {
        var blockedSiblingsAffect = !hasChild && sibAlive < 2 && sibAll >= 2;
        setFard('mother', frac(1, 6), blockedSiblingsAffect ? '١٤، ٢٣' : '١٤', blockedSiblingsAffect ? 'السدس لوجود اثنين أو أكثر من الإخوة ولو حُجبوا؛ فالمحجوب قد يحجب غيره' : 'السدس مع الفرع أو اثنين من الإخوة');
      }
      else if (spouseShare && alive('father') && sibAlive === 0) setFard('mother', mul(sub({ n: 1, d: 1 }, spouseShare), frac(1, 3)), '١٤', 'ثلث الباقي بعد فرض أحد الزوجين (الغراوان)');
      else setFard('mother', frac(1, 3), '١٤', 'الثلث');
    }

    /* الأب والجد — م٩، م٢١: السدس مع الفرع، وإلا فالباقي تعصيباً */
    if (alive('father') && hasChild) setFard('father', frac(1, 6), '٩', 'السدس مع الفرع');
    if (alive('grandfather') && hasChild) setFard('grandfather', frac(1, 6), '٩', 'السدس مع الفرع');

    /* الجدات — م١٤ */
    var gms = ['grandmotherM', 'grandmotherF'].filter(alive);
    if (gms.length) {
      var gmCount = gms.reduce(function (t, k) { return t + n[k]; }, 0);
      var each = frac(1, 6 * gmCount);
      gms.forEach(function (k) { setFard(k, mul(each, { n: n[k], d: 1 }), '١٤', 'السدس يقسم بينهن بالسوية'); });
    }

    /* البنات — م١٢: لا فرض لهن مع ابن */
    if (alive('daughter') && !n.son) {
      var dn = n.daughter;
      setFard('daughter', dn === 1 ? frac(1, 2) : frac(2, 3), '١٢', dn === 1 ? 'النصف للواحدة' : 'الثلثان للاثنتين فأكثر');
    }
    /* بنات الابن — م١٢(ب)، م٢٧ */
    if (alive('granddaughter') && !n.son && !n.grandson) {
      if (n.daughter === 0) {
        var gdn = n.granddaughter;
        setFard('granddaughter', gdn === 1 ? frac(1, 2) : frac(2, 3), '١٢', 'فرض بنات الابن عند عدم البنت');
      } else if (n.daughter === 1) {
        setFard('granddaughter', frac(1, 6), '١٢', 'السدس تكملة للثلثين مع البنت');
      } else {
        block('granddaughter', 'daughter', '٢٧');
      }
    }

    /* الأخوات الشقيقات — م١٣، م١٩، م٢٠ */
    var sisterAsAsabaWithOthers = hasDaughterLine; /* م٢٠ */
    if (alive('fullSister') && !n.fullBrother && !sisterAsAsabaWithOthers) {
      setFard('fullSister', n.fullSister === 1 ? frac(1, 2) : frac(2, 3), '١٣', n.fullSister === 1 ? 'النصف للواحدة' : 'الثلثان');
    }
    /* الأخوات لأب — م١٣(ب)، م٢٩ */
    if (alive('paternalSister') && !n.paternalBrother && !sisterAsAsabaWithOthers) {
      if (n.fullSister === 1) setFard('paternalSister', frac(1, 6), '١٣', 'السدس تكملة للثلثين مع الشقيقة');
      else if (n.fullSister === 0) setFard('paternalSister', n.paternalSister === 1 ? frac(1, 2) : frac(2, 3), '١٣', 'فرض الأخت لأب');
    }

    /* أولاد الأم — م١٠ */
    if (alive('maternalSibling')) {
      var ms = n.maternalSibling;
      setFard('maternalSibling', ms === 1 ? frac(1, 6) : frac(1, 3), '١٠', ms === 1 ? 'السدس للواحد' : 'الثلث للاثنين فأكثر، الذكر والأنثى سواء');
    }

    /* ---------- الباقي والتعصيب ---------- */
    var fardTotal = sum(Object.keys(shares).map(function (k) { return shares[k].share; }));

    /* المشاركة (المسألة الحجرية) — م١٠: إذا استغرقت الفروض التركة شارك أولاد الأم الأشقاء في ثلثهم */
    var mashraka = false;
    if (alive('maternalSibling') && (n.fullBrother + n.fullSister) > 0 && cmp(fardTotal, { n: 1, d: 1 }) === 0) {
      mashraka = true;
      var groupCount = n.maternalSibling + n.fullBrother + n.fullSister;
      var eachPart = mul(shares.maternalSibling.share, frac(1, groupCount));
      shares.maternalSibling = { share: mul(eachPart, frac(n.maternalSibling, 1)), art: '١٠', status: 'مشاركة', basis: 'المشاركة: الثلث قسم بين أولاد الأم والأشقاء بالسوية (المادة ١٠)' };
      if (n.fullBrother) shares.fullBrother = { share: mul(eachPart, frac(n.fullBrother, 1)), art: '١٠', status: 'مشاركة', basis: 'المشاركة مع أولاد الأم في الثلث (المادة ١٠)' };
      if (n.fullSister) shares.fullSister = { share: mul(eachPart, frac(n.fullSister, 1)), art: '١٠', status: 'مشاركة', basis: 'المشاركة مع أولاد الأم في الثلث (المادة ١٠)' };
    }

    var remainder = sub({ n: 1, d: 1 }, fardTotal);

    var asaba = null; /* {keys:[{key,weight}], art, basis} */
    function setAsaba(keys, art, basis) { asaba = { keys: keys, art: art, basis: basis }; }

    if (mashraka) {
      asaba = null;
    } else if (n.son) {
      var g1 = [{ key: 'son', weight: 2 * n.son }];
      if (n.daughter) g1.push({ key: 'daughter', weight: n.daughter });
      setAsaba(g1, '١٩', 'الباقي للابن والبنت للذكر مثل حظ الأنثيين');
    } else if (n.grandson) {
      var g2 = [{ key: 'grandson', weight: 2 * n.grandson }];
      if (n.granddaughter) g2.push({ key: 'granddaughter', weight: n.granddaughter });
      setAsaba(g2, '١٩', 'الباقي لابن الابن وبنت الابن');
    } else if (n.father) {
      setAsaba([{ key: 'father', weight: 1 }], '١٦', 'الباقي للأب تعصيباً');
    } else if (n.grandfather) {
      /* م٢٢: الجد مع الإخوة والأخوات */
      var sibCount = ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister'].reduce(function (t, k) { return t + (alive(k) ? n[k] : 0); }, 0);
      if (!sibCount) {
        setAsaba([{ key: 'grandfather', weight: 1 }], '١٦', 'الباقي للجد تعصيباً');
      } else {
        var malesOnly = alive('fullBrother') || alive('paternalBrother');
        var caseOne = malesOnly || hasDaughterLine; /* ذكور فقط، أو ذكور وإناث، أو إناث عصبن مع الفرع */
        var group = [{ key: 'grandfather', weight: 2 }];
        if (alive('fullBrother')) group.push({ key: 'fullBrother', weight: 2 * n.fullBrother });
        if (alive('fullSister') && !shares.fullSister) group.push({ key: 'fullSister', weight: 1 * n.fullSister });
        if (alive('paternalBrother')) group.push({ key: 'paternalBrother', weight: 2 * n.paternalBrother });
        if (alive('paternalSister') && !shares.paternalSister) group.push({ key: 'paternalSister', weight: 1 * n.paternalSister });
        var wsum = group.reduce(function (t, x) { return t + x.weight; }, 0);
        var gfProspective = caseOne ? mul(remainder, frac(2, wsum)) : remainder;
        if (cmp(gfProspective, frac(1, 6)) < 0) {
          /* الحد الأدنى محسوم: الجد يأخذ السدس فرضاً، والباقي للإخوة بالتعصيب (م٢٢ وم١٦) */
          shares.grandfather = { share: frac(1, 6), art: '٢٢', status: 'فرض', basis: caseOne ? 'اعتُبر صاحب فرض بالسدس لأن ما يناله بالمقاسمة أقل منه، والباقي للإخوة بالتعصيب' : 'اعتُبر صاحب فرض بالسدس لأن الباقي بعد أصحاب الفروض أقل منه (المادة ٢٢)' };
          remainder = sub({ n: 1, d: 1 }, add(fardTotal, frac(1, 6)));
          var sibGroup = group.slice(1);
          if (caseOne) setAsaba(sibGroup, '١٦', 'الباقي للإخوة بالتعصيب بعد سدس الجد');
        } else {
          setAsaba(caseOne ? group : [{ key: 'grandfather', weight: 1 }], '٢٢', caseOne ? 'مقاسمة الجد للإخوة كأخ (الحالة الأولى)' : 'الباقي للجد بعد أصحاب الفروض بالتعصيب (الحالة الثانية)');
        }
      }
    } else if (alive('fullBrother') || (alive('fullSister') && sisterAsAsabaWithOthers)) {
      if (n.fullBrother) setAsaba([{ key: 'fullBrother', weight: 2 * n.fullBrother }, { key: 'fullSister', weight: n.fullSister }], '١٩', 'الباقي للأخ لأبوين والأخت لأبوين للذكر مثل حظ الأنثيين');
      else setAsaba([{ key: 'fullSister', weight: n.fullSister }], '٢٠', 'الباقي للأخت لأبوين عصبة مع الغير مع البنت');
    } else if (alive('paternalBrother') || (alive('paternalSister') && sisterAsAsabaWithOthers)) {
      if (n.paternalBrother) setAsaba([{ key: 'paternalBrother', weight: 2 * n.paternalBrother }, { key: 'paternalSister', weight: n.paternalSister }], '١٩', 'الباقي للأخ لأب والأخت لأب');
      else setAsaba([{ key: 'paternalSister', weight: n.paternalSister }], '٢٠', 'الباقي للأخت لأب عصبة مع الغير مع البنت');
    } else if (alive('fullNephew')) {
      setAsaba([{ key: 'fullNephew', weight: n.fullNephew }], '١٧', 'الباقي لابن الأخ لأبوين');
    } else if (alive('paternalNephew')) {
      setAsaba([{ key: 'paternalNephew', weight: n.paternalNephew }], '١٧', 'الباقي لابن الأخ لأب');
    } else if (alive('fullUncle')) {
      setAsaba([{ key: 'fullUncle', weight: n.fullUncle }], '١٧', 'الباقي للعم لأبوين');
    } else if (alive('paternalUncle')) {
      setAsaba([{ key: 'paternalUncle', weight: n.paternalUncle }], '١٧', 'الباقي للعم لأب');
    } else if (alive('sonOfFullUncle')) {
      setAsaba([{ key: 'sonOfFullUncle', weight: n.sonOfFullUncle }], '١٧', 'الباقي لابن العم لأبوين');
    } else if (alive('sonOfPaternalUncle')) {
      setAsaba([{ key: 'sonOfPaternalUncle', weight: n.sonOfPaternalUncle }], '١٧', 'الباقي لابن العم لأب');
    } else if (alive('fullUncleFather')) {
      setAsaba([{ key: 'fullUncleFather', weight: n.fullUncleFather }], '١٧', 'الباقي لعم الأب لأبوين');
    } else if (alive('paternalUncleFather')) {
      setAsaba([{ key: 'paternalUncleFather', weight: n.paternalUncleFather }], '١٧', 'الباقي لعم الأب لأب');
    }

    /* توزيع الباقي — لا يُوزَّع إلا إذا بقي شيء بعد الفروض */
    if (asaba && cmp(remainder, ZERO) > 0) {
      var wsum = asaba.keys.reduce(function (t, x) { return t + x.weight; }, 0);
      asaba.keys.forEach(function (x) {
        if (!x.weight) return;
        var part = mul(remainder, frac(x.weight, wsum));
        if (shares[x.key]) {
          /* صاحب فرض يستكمل بالباقي، كما في المادة ٢١ */
          shares[x.key].share = add(shares[x.key].share, part);
          shares[x.key].basis = shares[x.key].basis + ' + الباقي تعصيباً';
          shares[x.key].status = 'فرض وتعصيب';
          shares[x.key].art = shares[x.key].art + '، ' + asaba.art;
        } else {
          shares[x.key] = { share: part, art: asaba.art, basis: asaba.basis, status: asaba.art === '٢٠' ? 'عصبة مع الغير' : 'تعصيب' };
        }
      });
    }

    /* ---------- مجموع الفروض: عول أو رد ---------- */
    var keys = Object.keys(shares);
    var total = sum(keys.map(function (k) { return shares[k].share; }));
    var mode = 'فرض وتعصيب';
    var awl = null;

    if (cmp(total, { n: 1, d: 1 }) > 0) {
      mode = 'عول';
      awl = total; /* م١٥: تقسم بنسبة الأنصباء */
      keys.forEach(function (k) {
        var before = shares[k].share;
        shares[k].share = frac(before.n * awl.d, before.d * awl.n);
        shares[k].beforeAwl = before;
        shares[k].basis = shares[k].basis + '، وعالت المسألة فقسمت بنسبة الأنصباء (المادة ١٥)';
        shares[k].art = shares[k].art + '، ١٥';
      });
    } else if (cmp(total, { n: 1, d: 1 }) < 0) {
      /* الرد — م٣٠ */
      var relatives = keys.filter(function (k) { return k !== 'husband' && k !== 'wife'; });
      if (relatives.length) {
        mode = 'رد';
        var relTotal = sum(relatives.map(function (k) { return shares[k].share; }));
        var left = sub({ n: 1, d: 1 }, total);
        relatives.forEach(function (k) {
          var addBack = mul(left, frac(shares[k].share.n * relTotal.d, shares[k].share.d * relTotal.n));
          shares[k].share = add(addBack, shares[k].share);
          shares[k].status = 'فرض ورد';
          shares[k].art = shares[k].art + '، ٣٠';
          shares[k].basis = shares[k].basis + '، ورُدّ الباقي بنسبة الفروض (المادة ٣٠)';
        });
      } else {
        if (!asaba && kin.length) {
          mode = 'إرث ذوي الأرحام';
          var allocation = kinDistribute(kin, sub({ n: 1, d: 1 }, total));
          Object.keys(allocation.shares).forEach(function (id) {
            shares['kin-' + id] = { share: allocation.shares[id], status: 'ذوو الأرحام', art: '٣١، ' + allocation.art + '، ٣٧، ٣٨',
              basis: 'الباقي لذوي الأرحام على ترتيب الصنف والقرابة' + (allocation.split ? '، الثلثان لقرابة الأب والثلث لقرابة الأم' : '') + '، للذكر مثل حظ الأنثيين' };
          });
        } else if (keys.length === 1 && (keys[0] === 'husband' || keys[0] === 'wife')) {
          mode = 'رد';
          shares[keys[0]].share = { n: 1, d: 1 };
          shares[keys[0]].art = shares[keys[0]].art + '، ٣٠';
          shares[keys[0]].basis = 'ردّ الباقي إلى أحد الزوجين لعدم وجود عصبة أو ذي فرض نسبي أو ذي رحم (المادة ٣٠)';
          shares[keys[0]].status = 'فرض ورد';
        }
      }
    }

    /* ---------- الصفوف ---------- */
    var finalTotal = sum(Object.keys(shares).map(function (k) { return shares[k].share; }));
    var base = 1;
    Object.keys(shares).forEach(function (k) { base = lcm(base, shares[k].share.d); });

    HEIRS.forEach(function (h) {
      if (!n[h.key]) return;
      if (blocked[h.key]) {
        rows.push({
          key: h.key, label: h.label, count: n[h.key], status: 'محجوب',
          share: null, sahm: 0, articles: [blocked[h.key].art],
          note: 'محجوب بـ' + (LABEL[blocked[h.key].by] || blocked[h.key].by)
        });
        return;
      }
      if (!shares[h.key]) return;
      var s = shares[h.key];
      rows.push({
        key: h.key, label: h.label, count: n[h.key],
        status: s.status,
        share: s.share,
        sahm: Math.round(toNum(s.share) * base),
        amount: estate != null ? estate * toNum(s.share) : null,
        articles: String(s.art).split('، ').filter(Boolean),
        note: s.basis
      });
    });

    var seenKin = Object.create(null);
    kin.forEach(function (k) {
      if (seenKin[k.person.id]) return;
      seenKin[k.person.id] = true;
      var key = 'kin-' + k.person.id;
      var s = shares[key];
      if (s) rows.push({ key: key, label: k.person.label, count: 1, status: s.status, share: s.share,
        sahm: Math.round(toNum(s.share) * base), amount: estate == null ? null : estate * toNum(s.share),
        articles: s.art.split('، '), note: s.basis });
      else rows.push({ key: key, label: k.person.label, count: 1, status: 'محجوب', share: null, sahm: 0,
        articles: ['٣١', '٣٢', '٣٣', '٣٤', '٣٥', '٣٦', '٣٧'],
        note: mode === 'إرث ذوي الأرحام' ? 'قُدّم عليه غيره من ذوي الأرحام بحسب الصنف أو ترتيب القرابة' : 'لا نصيب له لوجود عاصب بالنسب أو صاحب فرض نسبي' });
    });

    /* عرض قراءة القانون وحدها، لا إعادة القسمة الفقهية بعد العول. */
    var sistersAlive = (alive('fullSister') ? n.fullSister : 0) + (alive('paternalSister') ? n.paternalSister : 0);
    var statutoryNote = n.husband && n.mother && n.grandfather && sistersAlive === 1 && sibAll === 1 && !n.father && !hasChild && !alive('fullBrother') && !alive('paternalBrother');
    /* لا وارث من ذوي الفروض ولا عصبة */
    if (!rows.filter(function (r) { return r.status !== 'محجوب'; }).length) {
      flag(flags, 'لا وارث مستحق', 'لا يوجد في المدخلات من يرث بالفرض أو التعصيب. والنص يحسم أن التركة تُصرف على الترتيب في المادة ٤، فإذا لم يوجد وارث آلت إلى الخزانة العامة، ويُراجع قلم الكتاب في الإجراء.', ['٤', '٧']);
    }

    return {
      ok: true,
      rows: rows,
      mode: mode,
      awl: awl ? awl : null,
      base: base,
      total: finalTotal,
      estate: estate,
      perSahm: estate != null && base ? estate / base : null,
      flags: flags,
      afterNote: statutoryNote ? 'هذه الصورة تُعرف فقهياً بالأكدرية. المعروض هو حاصل تطبيق فروض المواد ١١ و١٣ و١٤ و٢٢ والعول بالمادة ١٥ من قانون المواريث. لا تطبق الحاسبة ضم نصيبي الجد والأخت وإعادة قسمتهما بعد العول، وهي طريقة فقهية لا تنص عليها هذه المواد.' : null,
      needsReview: flags.length > 0,
      presentable: flags.length === 0
    };
  }

  return {
    version: '1.0.0',
    heirs: HEIRS,
    sexPairs: SEX_PAIRS,
    labels: LABEL,
    compute: compute,
    frac: frac,
    add: add,
    sub: sub,
    mul: mul,
    cmp: cmp,
    sum: sum,
    toNum: toNum,
    lcm: lcm
  };
});
