/* تجربة منطق صفحة الإدارة: التحقق، وتطبيق التعديلات على بيانات الموقع */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const CORE = require('../assets/js/admin-core.js');

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL:', name, extra === undefined ? '' : extra); }
}

/* 1) التحقق من الشرح */
const good = 'المادة بتنص إن أحكام القانون ده بتسري على الأعمال التجارية، وعلى كل شخص طبيعي أو اعتباري تثبت له صفة التاجر.';
ok('شرح سليم يعدي', CORE.validateSummary(good).ok, CORE.validateSummary(good).errors);
ok('شرح قصير يترفض', !CORE.validateSummary('المادة قصيرة.').ok);
ok('حروف لاتينية تترفض', !CORE.validateSummary(good.replace('التاجر.', 'Trader.')).ok);
ok('من غير نقطة يترفض', !CORE.validateSummary(good.slice(0, -1)).ok);
ok('سطر جديد يترفض', !CORE.validateSummary(good.replace('، وعلى', '،\nوعلى')).ok);
ok('أكتر من ٨٠٠ حرف يترفض', !CORE.validateSummary(good + ' جدا'.repeat(300)).ok);
ok('عبارة ممنوعة تترفض', !CORE.validateSummary(good.replace('التاجر.', 'التاجر كمساعد.')).ok);

/* 2) شروط النشر */
const edit = { summary: good, level: 'both', text: 'نص', source: 'https://example.org/law' };
ok('تعديل مكتمل ينشر', CORE.canPublish(edit, { isNew: false }).ok, CORE.canPublish(edit, { isNew: false }).reasons);
ok('مستوى check يمنع النشر', !CORE.canPublish(Object.assign({}, edit, { level: 'check' }), {}).ok);
ok('مادة جديدة من غير مصدر تمنع النشر', !CORE.canPublish(Object.assign({}, edit, { source: '' }), { isNew: true }).ok);
ok('مادة جديدة من غير نص تمنع النشر', !CORE.canPublish(Object.assign({}, edit, { text: '' }), { isNew: true }).ok);

/* 3) حزمة التعديلات: المنشور بس */
const data = {
  demo: {
    meta: { primary: { url: 'https://example.org/demo' } },
    articles: [[1, 'نص المادة واحد.', '', 'both', 1, 0, 0, ''], [2, 'نص المادة اتنين.', '', 'check', 1, 0, 0, '']],
    explain: {}, flags: {}
  }
};
const store = {
  edits: { demo: { '1': { text: 'نص المادة واحد.', summary: good, level: 'both', note: '', source: '', status: 'published' }, '2': { summary: good, level: 'check', status: 'draft' } } },
  added: {}, log: []
};
const built = CORE.bundleFromStore(store, data);
ok('المنشور بس اللي بيتصدّر', Object.keys(built.bundle.laws.demo.summaries || {}).length === 1, JSON.stringify(built.bundle));
ok('المسودة بتتعدّ', built.skippedDrafts === 1, built.skippedDrafts);

/* 4) تطبيق الحزمة على بيانات الموقع */
const bundle = {
  laws: {
    demo: {
      articles: { '1': { text: 'نص معدّل.', level: 'both' } },
      added: [{ n: 3, text: 'نص مادة تلاتة.', level: 'current', aid: 0 }],
      summaries: { '1': good, '3': good },
      flags: {}
    }
  }
};
const rep = CORE.applyBundle(data, bundle);
ok('تعديل نص موجود', data.demo.articles[0][1] === 'نص معدّل.');
ok('إضافة مادة جديدة', data.demo.articles.length === 3 && data.demo.articles[2][0] === 3);
ok('دمج الشرح', data.demo.explain['1'] === good && data.demo.explain['3'] === good);
ok('تقرير التطبيق', rep.rowsChanged === 1 && rep.rowsAdded === 1 && rep.summaries === 2, JSON.stringify(rep));

/* 5) مفتاح المادة: الـaid لو موجود */
ok('مفتاح بالرقم', CORE.articleKey([7, 'نص', '', 'both', 1, 0, 0, '']) === '7');
ok('مفتاح بالـaid', CORE.articleKey([7, 'نص', '', 'both', 1, 'a7-r', 0, '']) === 'a7-r');

console.log('pass', pass, 'fail', fail);
process.exit(fail ? 1 : 0);
