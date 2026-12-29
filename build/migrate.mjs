/* مرة واحدة: تحويل البيانات الحالية إلى ملفات محتوى مقروءة في content/laws */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const box = { window: {} };
vm.createContext(box);
vm.runInContext(rd('assets/js/library.js'), box);
vm.runInContext(rd('assets/js/laws-data.js'), box);
const LIB = box.window.LIBRARY;
const LD = box.window.LAW_DATA;

fs.mkdirSync(path.join(ROOT, 'content/laws'), { recursive: true });

const statusFor = {
  'civil-code': 'ساري — نسخة ٢٠٢١',
  'constitution-2014': 'ساري — نسخة ٢٠١٩',
  'civil-procedure': 'ساري — نسخة ٢٠٢٤'
};

const ids = Object.keys(LD);
ids.forEach((id) => {
  const p = LD[id], m = p.meta || {};
  const lib = (LIB.documents || []).find((d) => d.id === id) || { id, title: m.title, cat: 'laws' };
  const doc = Object.assign({}, lib);
  delete doc.articles;
  delete doc.repealedArticles;
  delete doc.meta;

  const out = {
    id,
    doc,
    meta: {
      title: m.title || lib.title,
      version: m.version || '',
      retrieved: m.retrieved || '',
      status: statusFor[id] || 'ساري',
      sources: [m.primary, m.second, m.third].filter(Boolean).map((s) => ({ label: s.name, url: s.url })),
      method: m.method || '',
      levels: m.levels || undefined,
      repealed: m.repealed || []
    },
    articles: (p.articles || []).map((r) => {
      const o = { n: r[0], text: String(r[1] || ''), note: r[2] || '', level: r[3] || 'current' };
      if (typeof r[5] === 'string' && r[5]) o.aid = r[5];
      if (r[6]) o.dup = true;
      return o;
    }),
    repealed: (p.repealedArticles || []).map((r) => ({ n: r[0], text: String(r[1] || ''), note: r[2] || '' }))
  };
  fs.writeFileSync(path.join(ROOT, 'content/laws', id + '.json'), JSON.stringify(out, null, 1) + '\n');
  console.log(id, out.articles.length, 'articles,', out.repealed.length, 'repealed');
});

const updated = ids.map((id) => (LD[id].meta || {}).retrieved || '').filter(Boolean).sort().pop() || '';
fs.writeFileSync(path.join(ROOT, 'content/content.json'), JSON.stringify({ updated, laws: ids }, null, 2) + '\n');
console.log('content.json updated =', updated);
