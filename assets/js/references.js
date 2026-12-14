/* مصادر رسمية للرجوع إليها — روابط الجهات المنشورة، دون نشر نصوص محمية */
window.REF_GROUPS = [
  {
    id: 'legislation',
    title: 'مصادر التشريع الرسمية',
    sub: 'الرجوع إلى النص المنشور رسميًا قبل الاستشهاد بأي مادة أو تعديل.',
    items: [
      {
        title: 'البوابة القانونية للتشريعات المصرية',
        org: 'مجلس الوزراء — مركز المعلومات ودعم اتخاذ القرار',
        what: 'بوابة رسمية تنشر التشريعات المصرية ويمكن البحث فيها بالرقم والسنة؛ تُستخدم لمعرفة آخر نص منشور وللتحقق من رقم القانون وتاريخه.',
        link: 'https://elpai.idsc.gov.eg/',
        linkLabel: 'البوابة ←'
      }
    ]
  },
  {
    id: 'judiciary',
    title: 'القضاء والمبادئ',
    sub: 'أحكام ومبادئ المحاكم، والوصول إلى النص الكامل يحتاج اشتراكًا في بعضها.',
    items: [
      {
        title: 'محكمة النقض المصرية — المبادئ والأحكام',
        org: 'محكمة النقض',
        what: 'الموقع الرسمي للمحكمة، وفيه البحث في مبادئ وأحكام النقض المدنية والجنائية. الوصول إلى النصوص الكاملة يحتاج اشتراكًا سنويًا يُستعلم عن قيمته وإجراءاته من مكتب الخدمات القضائية بدار القضاء العالي.',
        link: 'https://cc.gov.eg/',
        linkLabel: 'موقع المحكمة ←'
      }
    ]
  },
  {
    id: 'fatwa',
    title: 'الفتوى الشرعية',
    sub: 'للرجوع في المسائل التي تُبنى على الحكم الشرعي.',
    items: [
      {
        title: 'دار الإفتاء المصرية',
        org: 'دار الإفتاء المصرية',
        what: 'الموقع الرسمي للدار، وفيه الفتاوى والأبحاث الشرعية. يُستأنس به في المسائل الشرعية، ولا يُغني عن النص القانوني في المسائل التي يحكمها قانون.',
        link: 'https://www.dar-alifta.org/',
        linkLabel: 'الموقع ←'
      }
    ]
  },
  {
    id: 'digital',
    title: 'مكتبات رقمية للتحقق',
    sub: 'مصادر غير رسمية تُستأنس بها في تتبع النصوص القديمة، ويُرجع إلى الأصل الرسمي عند الاستشهاد.',
    items: [
      {
        title: 'منشورات قانونية',
        org: 'مكتبة رقمية غير رسمية',
        what: 'تضم صورًا للجريدة الرسمية ونسخًا لقوانين قديمة يصعب الوصول إلى أصلها. تُستخدم للتحقق من نص أو تاريخ، ولا تُعد بديلًا عن الجريدة الرسمية.',
        link: 'https://manshurat.org/',
        linkLabel: 'المكتبة ←'
      }
    ]
  }
];

(function () {
  if (typeof document === 'undefined') return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function render() {
    var host = document.getElementById('ref-groups');
    if (!host) return;
    host.innerHTML = (window.REF_GROUPS || []).map(function (g) {
      return '<section class="ref-group" id="' + g.id + '">' +
        '<div class="ref-group__head"><h2>' + esc(g.title) + '</h2><p>' + esc(g.sub) + '</p></div>' +
        '<div class="ref-cards">' + g.items.map(function (it) {
          return '<article class="ref-card">' +
            '<div class="ref-card__top"><span class="chip chip--ok">مصدر رسمي</span></div>' +
            '<h3>' + esc(it.title) + '</h3>' +
            '<dl class="ref-card__meta"><div><dt>الجهة</dt><dd>' + esc(it.org) + '</dd></div></dl>' +
            '<p class="ref-card__use"><b>ما يتيحه:</b> ' + esc(it.what) + '</p>' +
            '<div class="ref-card__foot">' +
              '<a class="btn btn--ghost btn--sm" href="' + esc(it.link) + '" target="_blank" rel="noopener">' + esc(it.linkLabel || 'الرابط ←') + '</a>' +
            '</div>' +
          '</article>';
        }).join('') + '</div></section>';
    }).join('');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
