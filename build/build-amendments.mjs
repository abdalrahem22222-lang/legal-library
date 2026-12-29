// Emits assets/js/amendments-data.js for amendments.html from content/amendments.json.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('.', import.meta.url).pathname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'content/amendments.json'), 'utf8'));

const laws = {};
let articlesTotal = 0;
for (const file of fs.readdirSync(path.join(root, 'content/laws'))) {
  if (!file.endsWith('.json') || file.endsWith('.summaries.json')) continue;
  const law = JSON.parse(fs.readFileSync(path.join(root, 'content/laws', file), 'utf8'));
  laws[law.id] = { title: law.meta.title, status: law.meta.status || '', n: (law.articles || []).length };
  articlesTotal += (law.articles || []).length;
}

const ar = (x) => String(x).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

const records = data.records.map((r) => ({
  law: r.law,
  lawTitle: (laws[r.law] || {}).title || r.law,
  n: ar(r.n),
  aid: r.aid || '',
  label: r.label || '',
  laws: r.amendingLaws.map((l) => (l.number ? ar(l.number) + '/' + ar(l.year) : 'دستور سنة ' + ar(l.year))).join('، '),
  gazette: r.gazetteIssue || '',
  date: r.gazetteDate || '',
  effect: r.effectFrom || '',
  note: r.note || '',
  pair: r.verifiedPair ? true : false,
}));

const pairs = data.records.filter((r) => r.verifiedPair).map((r) => ({
  kind: r.kind || 'full',
  law: r.law,
  lawTitle: (laws[r.law] || {}).title || r.law,
  n: ar(r.n),
  aid: r.aid || '',
  previousLabel: r.previousLabel || 'النص قبل التعديل',
  previousText: r.previousText || '',
  previousNote: r.previousNote || '',
  currentLabel: r.currentLabel || 'النص بعد التعديل',
  currentText: r.currentText || '',
  effectFrom: r.effectFrom || '',
  change: r.change || '',
  sources: r.sources || [],
  caveat: r.caveat || '',
  basis: r.basis || '',
}));

const byLaw = {};
for (const r of records) byLaw[r.law] = (byLaw[r.law] || 0) + 1;

const payload = {
  stats: {
    records: records.length,
    pairs: pairs.length,
    pairsFull: pairs.filter((x) => x.kind !== 'phrase').length,
    pairsPhrase: pairs.filter((x) => x.kind === 'phrase').length,
    lawsWithRecords: Object.keys(byLaw).length,
    laws: Object.keys(laws).length,
    articles: articlesTotal,
    skipped: data.skipped.length,
  },
  byLaw,
  records,
  pairs,
};
const out = 'window.AMENDMENTS = ' + JSON.stringify(payload, null, 1) + ';\n';
fs.writeFileSync(path.join(root, 'assets/js/amendments-data.js'), out);
console.log('amendments-data.js:', records.length, 'records |', pairs.length, 'pairs |', Object.keys(byLaw).length, 'laws');
