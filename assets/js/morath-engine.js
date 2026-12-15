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
    { key: 'grandmotherM', label: 'الجدة لأم', group: 'الأصول', max: 4 },
    { key: 'grandmotherF', label: 'الجدة لأب', group: 'الأصول', max: 4 },
    { key: 'fullBrother', label: 'الأخ لأبوين', group: 'الإخوة', max: 20 },
    { key: 'fullSister', label: 'الأخت لأبوين', group: 'الإخوة', max: 20 },
    { key: 'paternalBrother', label: 'الأخ لأب', group: 'الإخوة', max: 20 },
    { key: 'paternalSister', label: 'الأخت لأب', group: 'الإخوة', max: 20 },
    { key: 'maternalSibling', label: 'الأخ أو الأخت لأم', group: 'الإخوة', max: 20 },
    { key: 'fullNephew', label: 'ابن الأخ لأبوين', group: 'العمومة', max: 20 },
    { key: 'paternalNephew', label: 'ابن الأخ لأب', group: 'العمومة', max: 20 },
    { key: 'fullUncle', label: 'العم لأبوين', group: 'العمومة', max: 20 },
    { key: 'paternalUncle', label: 'العم لأب', group: 'العمومة', max: 20 }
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

  /* ---------- الحساب ---------- */
  function compute(input) {
    var inp = input || {};
    var n = {};
    HEIRS.forEach(function (h) { n[h.key] = Math.max(0, Math.min(h.max, parseInt(inp[h.key], 10) || 0)); });

    var flags = [];
    var rows = [];
    var estate = inp.estate != null && inp.estate !== '' ? Number(inp.estate) : null;

    var present = Object.keys(n).filter(function (k) { return n[k] > 0; });
    if (!present.length) {
      return { ok: false, message: 'لم تُحدَّد وارث.', rows: [], flags: [], needsReview: false };
    }

    /* موانع الإرث — م٥، م٦ */
    if (inp.killer) {
      flag(flags, 'قاتل المورث', 'القاتل عمداً من موانع الإرث، فلا نصيب له، ولا يحجب غيره (المادتان ٥ و٢٤).', ['٥', '٢٤']);
    }
    if (inp.differentReligion) {
      flag(flags, 'اختلاف الدين', 'لا توارث بين مسلم وغير مسلم (المادة ٦)، ويُراجع في التطبيق على الواقعة.', ['٦']);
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
      ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle']
        .forEach(function (k) { block(k, 'father', '١٨'); });
    }
    /* الأم: تحجب الجدات مطلقاً (م٢٥) */
    if (n.mother) { block('grandmotherM', 'mother', '٢٥'); block('grandmotherF', 'mother', '٢٥'); }
    /* الجد الصحيح: يحجب الجدة التي هي أصل له (م٢٥)، ويحجب الإخوة بالجهة (م١٧) */
    if (n.grandfather) {
      block('grandmotherF', 'grandfather', '٢٥');
      ['fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle'].forEach(function (k) { block(k, 'grandfather', '١٧'); });
    }
    /* الابن: يحجب ابن الابن وبنت الابن، والإخوة والأخوات وأبناءهم والعمومة (م١٧، م٢٧، م٢٨) */
    if (hasSonLine) {
      ['grandson', 'granddaughter', 'fullBrother', 'fullSister', 'paternalBrother', 'paternalSister',
        'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle'].forEach(function (k) { block(k, 'son', '٢٨'); });
    }
    /* ابن الابن: يحجب من دونه من الإخوة وأبناءهم والعمومة (م١٧، م٢٨) */
    if (n.grandson) {
      ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister',
        'fullNephew', 'paternalNephew', 'fullUncle', 'paternalUncle'].forEach(function (k) { block(k, 'grandson', '٢٨'); });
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

    function alive(k) { return n[k] > 0 && !blocked[k]; }

    /* ---------- الفروض ---------- */
    var shares = {};   /* key -> {share, art, basis} */
    function setFard(k, share, art, basis) { if (!shares[k]) shares[k] = { share: share, art: art, basis: basis || 'فرض' }; }

    /* الزوج والزوجة — م١١ */
    if (alive('husband')) setFard('husband', hasChild ? frac(1, 4) : frac(1, 2), '١١');
    if (alive('wife')) setFard('wife', hasChild ? frac(1, 8) : frac(1, 4), '١١');

    /* الأم — م١٤ */
    var sibAlive = ['fullBrother', 'fullSister', 'paternalBrother', 'paternalSister', 'maternalSibling']
      .reduce(function (t, k) { return t + (alive(k) ? n[k] : 0); }, 0);
    if (alive('mother')) {
      var spouseShare = shares.husband ? shares.husband.share : (shares.wife ? shares.wife.share : null);
      if (hasChild || sibAlive >= 2) setFard('mother', frac(1, 6), '١٤', 'السدس مع الفرع أو اثنين من الإخوة');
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
      shares.maternalSibling = { share: mul(eachPart, frac(n.maternalSibling, 1)), art: '١٠', basis: 'المشاركة: الثلث قسم بين أولاد الأم والأشقاء بالسوية (المادة ١٠)' };
      if (n.fullBrother) shares.fullBrother = { share: mul(eachPart, frac(n.fullBrother, 1)), art: '١٠', basis: 'المشاركة مع أولاد الأم في الثلث (المادة ١٠)' };
      if (n.fullSister) shares.fullSister = { share: mul(eachPart, frac(n.fullSister, 1)), art: '١٠', basis: 'المشاركة مع أولاد الأم في الثلث (المادة ١٠)' };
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
        var malesOnly = (n.fullBrother + n.paternalBrother) > 0;
        var caseOne = malesOnly || hasDaughterLine; /* ذكور فقط، أو ذكور وإناث، أو إناث عصبن مع الفرع */
        var group = [{ key: 'grandfather', weight: 2 }];
        if (alive('fullBrother')) group.push({ key: 'fullBrother', weight: 2 * n.fullBrother });
        if (alive('fullSister')) group.push({ key: 'fullSister', weight: 1 * n.fullSister });
        if (alive('paternalBrother')) group.push({ key: 'paternalBrother', weight: 2 * n.paternalBrother });
        if (alive('paternalSister')) group.push({ key: 'paternalSister', weight: 1 * n.paternalSister });
        var wsum = group.reduce(function (t, x) { return t + x.weight; }, 0);
        var gfProspective = caseOne ? mul(remainder, frac(2, wsum)) : remainder;
        var sisterFlag = false;
        if (!caseOne) {
          var sisFard = add(shares.fullSister ? shares.fullSister.share : ZERO, shares.paternalSister ? shares.paternalSister.share : ZERO);
          if (cmp(sisFard, ZERO) > 0 && cmp(gfProspective, frac(1, 6)) <= 0) {
            sisterFlag = true;
            flag(flags, 'الجد مع الأخت في الحالة الثانية من المادة ٢٢',
              'الأخت تأخذ فرضها فيستهلك الباقي، فيُعتبر الجد صاحب فرض بالسدس وتعود المسألة عولاً، وهو خلاف المقاسمة التي درجت عليها الكتب. النص يحتمل القراءتين، فلا يُحسب هنا.',
              ['٢٢', '١٣', '١٥']);
          }
        }
        if (!sisterFlag && cmp(gfProspective, frac(1, 6)) < 0) {
          flag(flags, 'الحد الأدنى للجد مع الإخوة',
            'إذا نزل ما يناله الجد بالمقاسمة أو بالتعصيب عن السدس اعتبره النص صاحب فرض بالسدس، ولم يبيّن نصيب الإخوة بعد ذلك ولا كيفية توزيع الباقي، فلا يُحسب هنا.',
            ['٢٢', '١٥', '١٦']);
        }
        setAsaba(caseOne ? group : [{ key: 'grandfather', weight: 1 }], '٢٢', caseOne ? 'مقاسمة الجد للإخوة كأخ (الحالة الأولى)' : 'الباقي للجد بعد أصحاب الفروض بالتعصيب (الحالة الثانية)');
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
          shares[x.key].art = shares[x.key].art + '، ' + asaba.art;
        } else {
          shares[x.key] = { share: part, art: asaba.art, basis: asaba.basis };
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
          shares[k].art = shares[k].art + '، ٣٠';
          shares[k].basis = shares[k].basis + '، ورُدّ الباقي بنسبة الفروض (المادة ٣٠)';
        });
      } else {
        /* لا عصبة ولا ذوو فروض نسبية: الباقي للزوج أو الزوجة (م٣٠)، وإلا فذوو الأرحام */
        mode = 'رد';
        if (keys.length === 1 && (keys[0] === 'husband' || keys[0] === 'wife')) {
          shares[keys[0]].share = { n: 1, d: 1 };
          shares[keys[0]].art = shares[keys[0]].art + '، ٣٠';
          shares[keys[0]].basis = 'ردّ الباقي إلى أحد الزوجين لعدم وجود عصبة أو ذي فرض نسبي (المادة ٣٠)';
        } else {
          flag(flags, 'ذوو الأرحام', 'لا عصبة ولا صاحب فرض نسبي، والباقي لذوي الأرحام على ترتيب المواد ٣١–٣٨، ولا يُحسب هنا.', ['٣١', '٣٢', '٣٣', '٣٤', '٣٥', '٣٦', '٣٧', '٣٨']);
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
        status: s.basis.indexOf('المشاركة') >= 0 ? 'مشاركة' : (s.basis.indexOf('عصبة') >= 0 ? 'عصبة' : (s.art.indexOf('٢٠') >= 0 ? 'عصبة مع الغير' : 'فرض')),
        share: s.share,
        sahm: Math.round(toNum(s.share) * base),
        amount: estate != null ? estate * toNum(s.share) : null,
        articles: String(s.art).split('، ').filter(Boolean),
        note: s.basis
      });
    });

    /* الأكدرية: زوج + أم + جد + أخت لأب */
    if (n.husband && n.mother && n.grandfather && n.paternalSister && !n.father && !hasChild) {
      flag(flags, 'المسألة الأكدرية', 'صورتها زوج وأم وجد وأخت لأب، وحلها المعهود يضم نصيب الجد إلى نصيب الأخت ثم يقسم للذكر مثل حظ الأنثيين، ولا نص في المادة ٢٢ يأمر بهذا الضم. فلا تُحسب هنا.', ['٢٢', '١٤', '١١', '١٣']);
    }
    /* لا وارث من ذوي الفروض ولا عصبة */
    if (!rows.filter(function (r) { return r.status !== 'محجوب'; }).length) {
      flag(flags, 'لا وارث مستحق', 'لا يوجد في المدخلات من يرث بالفرض أو التعصيب، وتُراجع الواقعة قبل أي تصرف في التركة.', ['٤', '٧']);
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
      needsReview: flags.length > 0,
      presentable: flags.length === 0
    };
  }

  return {
    version: '1.0.0',
    heirs: HEIRS,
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
