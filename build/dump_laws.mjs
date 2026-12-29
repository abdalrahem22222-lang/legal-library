/* يقرأ assets/js/laws-data.js بنفس طريقة المتصفح ويطلع JSON للبيانات الفعلية.
   بيستخدمه build/make_audit.py بدل أي قراءة يدوية للأقواس. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const ROOT = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const src = fs.readFileSync(path.join(ROOT, 'assets/js/laws-data.js'), 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(src, sandbox, { filename: 'laws-data.js' });
const data = sandbox.window.LAW_DATA || {};
const out = {};
for (const id of Object.keys(data)) {
  const d = data[id];
  out[id] = {
    meta: d.meta || {},
    articles: d.articles || [],
    repealed: d.repealedArticles || [],
    explain: d.explain || {},
    flags: d.flags || {},
  };
}
const dest = path.join(ROOT, 'build/laws_data.json');
fs.writeFileSync(dest, JSON.stringify(out));
console.log('laws_data.json:', Object.keys(out).length, 'laws |',
  Object.keys(out).reduce((t, k) => t + Object.keys(out[k].explain).length, 0), 'explain keys');
