/* قسم مراجع المحامين — بيانات المراجع بس، من غير نشر نصوص محمية */
window.REF_GROUPS = [
  {
    id: 'commentaries',
    title: 'شروح ومراجع كبرى',
    sub: 'المراجع اللي بترجع لها لما تحتاج تحلل مادة أو تبني دفاع.',
    items: [
      {
        title: 'الوسيط في شرح القانون المدني',
        author: 'عبد الرازق أحمد السنهوري',
        edition: 'بيانات الطبعة محتاجة تأكيد',
        use: 'المرجع الأساسي في المدني: نظرية الالتزام، والعقود المسماة، والحقوق العينية. بيفيدك في تفسير المادة وأصلها الفقهي.',
        rights: 'حقوق محفوظة للمؤلف ودار النشر — مش منشور على الموقع',
        verify: true
      },
      {
        title: 'شرح قانون العقوبات',
        author: 'محمود نجيب حسني',
        edition: 'بيانات الطبعة محتاجة تأكيد',
        use: 'القسم العام والعقوبات الخاصة، وأركان الجريمة والمسؤولية الجنائية.',
        rights: 'حقوق محفوظة — متاح في المكتبات',
        verify: true
      },
      {
        title: 'التعليق على نصوص قانون المرافعات',
        author: 'أحمد أبو الوفا',
        edition: 'بيانات الطبعة محتاجة تأكيد',
        use: 'شرح مواد المرافعات مادة مادة، وبيفيد في الإجراءات والمواعيد والاختصاص.',
        rights: 'حقوق محفوظة — متاح في المكتبات',
        verify: true
      }
    ]
  },
  {
    id: 'manuals',
    title: 'أدلة عملية',
    sub: 'كتب بتشرح الشغل اليومي: صياغة، إجراءات، ومرافعة.',
    items: [
      {
        title: 'دليل صياغة العقود والمذكرات',
        author: 'محتاج تحديد مرجع معتمد',
        edition: '—',
        use: 'قوالب الصياغة وشروط العقد وبنية المذكرة. مكانه هنا كمرجع عملي، ومش بديل عن صيغ القسم.',
        rights: 'لسه محتاج مرجع مصرح',
        verify: true
      },
      {
        title: 'دليل إجراءات التقاضي على درجات',
        author: 'محتاج تحديد مرجع معتمد',
        edition: '—',
        use: 'خطوات الدعوى من أول الإنذار لحد التنفيذ، ومواعيد كل مرحلة.',
        rights: 'لسه محتاج مرجع مصرح',
        verify: true
      }
    ]
  },
  {
    id: 'citation',
    title: 'أدوات التوثيق والاستشهاد',
    sub: 'مصادر رسمية ترجع لها عشان تستشهد بنص أو حكم.',
    items: [
      {
        title: 'الجريدة الرسمية والوقائع المصرية',
        author: 'مصدر رسمي',
        edition: 'النشر الرسمي للقوانين',
        use: 'الاستشهاد بنص القانون لازم يرجع لرقم العدد وتاريخ النشر في الجريدة الرسمية.',
        rights: 'مصدر رسمي عام',
        link: '',
        verify: false
      },
      {
        title: 'مركز معلومات محكمة النقض',
        author: 'مصدر رسمي',
        edition: 'أحكام ومبادئ',
        use: 'الاستشهاد بالمبادئ وأرقام الطعون، ومراجعة آخر نص منشور للقانون.',
        rights: 'مصدر رسمي عام',
        link: 'https://alhasswalawfirm.com/law-library/law-131-1948',
        verify: false
      },
      {
        title: 'نسخة القانون من مصلحة الضرائب المصرية',
        author: 'مصدر رسمي',
        edition: 'نص القانون المدني الأصلي ١٩٤٨',
        use: 'مقارنة النص الأصلي بأي تعديل لاحق قبل الاستشهاد.',
        rights: 'مصدر رسمي عام',
        link: 'https://www.eta.gov.eg/sites/default/files/2024-10/law-131-1948.pdf',
        verify: false
      }
    ]
  }
];

(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var host = document.getElementById('ref-groups');
  if (!host) return;
  host.innerHTML = window.REF_GROUPS.map(function (g) {
    return '<section class="ref-group" id="' + g.id + '">' +
      '<div class="ref-group__head"><h2>' + esc(g.title) + '</h2><p>' + esc(g.sub) + '</p></div>' +
      '<div class="ref-cards">' + g.items.map(function (it) {
        return '<article class="ref-card">' +
          '<div class="ref-card__top">' +
            (it.verify ? '<span class="chip chip--demo">بيانات محتاجة تأكيد</span>' : '<span class="chip chip--ok">مصدر رسمي</span>') +
          '</div>' +
          '<h3>' + esc(it.title) + '</h3>' +
          '<dl class="ref-card__meta">' +
            '<div><dt>المؤلف</dt><dd>' + esc(it.author) + '</dd></div>' +
            '<div><dt>الطبعة</dt><dd>' + esc(it.edition) + '</dd></div>' +
          '</dl>' +
          '<p class="ref-card__use"><b>بيفيدك في إيه:</b> ' + esc(it.use) + '</p>' +
          '<div class="ref-card__foot">' +
            '<span>' + esc(it.rights) + '</span>' +
            (it.link ? '<a class="btn btn--ghost btn--sm" href="' + esc(it.link) + '" target="_blank" rel="noopener">الرابط ←</a>' : '') +
          '</div>' +
        '</article>';
      }).join('') + '</div></section>';
  }).join('');
})();
