/* تجربة كاملة لمسار النشر: من تعديل في صفحة الإدارة لحد ظهوره في صفحة المادة */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = '/downloads/ll';
const CORE = require(path.join(ROOT, 'assets/js/admin-core.js'));

/* 1) بيانات الموقع زي ما الصفحة بتشوفها */
const lawDataJs = fs.readFileSync(path.join(ROOT, 'assets/js/laws-data.js'), 'utf8');
global.window = {};
new Function('window', lawDataJs)(global.window);
const DATA = global.window.LAW_DATA;

/* 2) مسودة المتصفح: تعديل منشور على مادة في القانون المدني */
const targetLaw = 'civil-code';
const firstRow = DATA[targetLaw].articles[0];
const key = (firstRow[5] && String(firstRow[5]) !== '0') ? String(firstRow[5]) : String(firstRow[0]);
const store = {
  edits: {
    [targetLaw]: {
      [key]: {
        text: firstRow[1],
        summary: 'تجربة نشر: المادة دي بتقول إن أحكام القانون المدني بتنظم المعاملات المدنية بين الأشخاص، والشرح ده تجربة للتأكد إن النشر شغال.',
        level: 'both', note: 'ملاحظة تجربة النشر', source: '', status: 'published'
      }
    }
  },
  added: {}, log: []
};
const built = CORE.bundleFromStore(store, DATA);
console.log('bundle laws:', Object.keys(built.bundle.laws).length, '| skipped drafts:', built.skippedDrafts);

/* 3) نولّد edits.js بنفس الكود اللي في صفحة الإدارة */
const applier = `
(function () {
  var E = window.LAW_EDITS, D = window.LAW_DATA;
  if (!E || !E.laws || !D) return;
  Object.keys(E.laws).forEach(function (id) {
    var law = D[id]; if (!law) return;
    var patch = E.laws[id] || {};
    var byKey = {};
    (law.articles || []).forEach(function (row) { byKey[(row[5] && String(row[5]) !== '0') ? String(row[5]) : String(row[0])] = row; });
    Object.keys(patch.articles || {}).forEach(function (k) {
      var row = byKey[k]; if (!row) return;
      var p = patch.articles[k];
      if (typeof p.text === 'string') row[1] = p.text;
      if (typeof p.level === 'string') row[3] = p.level;
      if (typeof p.note === 'string') row[2] = p.note;
    });
    (patch.added || []).forEach(function (a) {
      if (!a || a.n == null) return;
      law.articles.push([a.n, a.text || '', a.note || '', a.level || 'current', 1, a.aid || 0, 0, a.label || '']);
    });
    law.articles.sort(function (a, b) { return a[0] - b[0]; });
    law.explain = law.explain || {};
    Object.keys(patch.summaries || {}).forEach(function (k) { law.explain[k] = patch.summaries[k]; });
    law.flags = law.flags || {};
    Object.keys(patch.flags || {}).forEach(function (k) { law.flags[k] = patch.flags[k]; });
  });
})();
`;
const fileText = 'window.LAW_EDITS = ' + JSON.stringify({ version: 1, generated_at: 'test', laws: built.bundle.laws }) + ';\n' + applier;
fs.writeFileSync(path.join(ROOT, 'assets/js/edits.js'), fileText);

/* 4) نحاكي تحميل الصفحة: laws-data ثم edits */
global.window = {};
new Function('window', lawDataJs)(global.window);
new Function('window', fileText)(global.window);
const after = global.window.LAW_DATA[targetLaw];
const row = after.articles.find((r) => ((r[5] && String(r[5]) !== '0') ? String(r[5]) : String(r[0])) === key);
console.log('summary applied:', (after.explain[key] || '').indexOf('تجربة نشر') === 0);
console.log('note applied:', row[2] === 'ملاحظة تجربة النشر');
console.log('other summaries intact:', Object.keys(after.explain).length >= 965);
