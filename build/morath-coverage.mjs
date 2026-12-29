/* قياس تغطية محرك المواريث على فضاء الحالات الممكنة.
   الحدود: وجود/غياب لكل وارث مدعوم في المحرك، بعدد واحد لكل وارث،
   مع استبعاد ما لا يجتمع في الحياة (زوج وزوجة معاً)، واستبعاد الحالة الفارغة.
   حجم الفضاء بيتحسب من عدد الوارثين في المحرك وقت التشغيل (مش رقم مكتوب هنا). */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const M = require(path.join(ROOT, 'assets', 'js', 'morath-engine.js'));

const keys = M.heirs.map((h) => h.key);
const idxH = keys.indexOf('husband');
const idxW = keys.indexOf('wife');

const reasons = new Map();
const examples = new Map();
let total = 0, computed = 0, refused = 0, invalid = 0, badSum = 0;
const refusedSample = [];

for (let mask = 1; mask < (1 << keys.length); mask++) {
  if ((mask & (1 << idxH)) && (mask & (1 << idxW))) continue; /* زوج وزوجة معاً: لا يجتمعان */
  total++;
  const input = {};
  for (let i = 0; i < keys.length; i++) input[keys[i]] = (mask >> i) & 1;
  const res = M.compute(input);
  if (!res.ok) { invalid++; continue; }
  if (res.presentable) {
    computed++;
    const t = res.total;
    if (!t || t.n !== t.d) badSum++;
  } else {
    refused++;
    const title = res.flags.map((f) => f.title).join(' + ');
    reasons.set(title, (reasons.get(title) || 0) + 1);
    if (!examples.has(title)) {
      examples.set(title, keys.filter((k) => input[k]).join(' + '));
      if (refusedSample.length < 6) refusedSample.push({ title, shape: examples.get(title), reason: res.flags[0].reason });
    }
  }
}

console.log(JSON.stringify({
  total, computed, refused, invalid, badSum,
  computedPct: (computed / total * 100).toFixed(6),
  reasons: [...reasons.entries()].sort((a, b) => b[1] - a[1]).map(([title, n]) => ({ title, n, example: examples.get(title) })),
  sample: refusedSample
}, null, 1));
