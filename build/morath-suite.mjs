/* اختبار محرك المواريث — يعمل داخل البناء، ويفشل البناء إن انكسرت حالة مطبوعة أو حالة مشتقة من نص. */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

export function runMorathSuite(opts = {}) {
  const verbose = !!opts.verbose;
  const enginePath = path.join(ROOT, 'assets', 'js', 'morath-engine.js');
  delete require.cache[require.resolve(enginePath)];
  const M = require(enginePath);
  const cases = JSON.parse(fs.readFileSync(path.join(ROOT, 'build', 'morath-cases.json'), 'utf8')).cases;

  const results = [];
  for (const c of cases) {
    const out = M.compute(c.input);
    const problems = [];
    if (c.expectReview) {
      if (!out.needsReview) problems.push('كان المتوقع «محتاجة مراجعة بشرية» فحُسبت');
    } else {
      if (!out.ok) problems.push('لم يُحسب: ' + (out.message || ''));
      else if (out.needsReview) problems.push('خرجت بمراجعة بشرية: ' + out.flags.map((f) => f.title).join(' / '));
      else {
        const got = {};
        out.rows.forEach((r) => {
          if (r.status === 'محجوب') got[r.key] = [0, 1];
          else if (r.share) got[r.key] = [r.share.n, r.share.d];
        });
        for (const [key, want] of Object.entries(c.expect)) {
          const g = got[key];
          if (!g) { problems.push(key + ': لا صف'); continue; }
          if (g[0] * want[1] !== want[0] * g[1]) problems.push(key + ': ' + g[0] + '/' + g[1] + ' بدل ' + want[0] + '/' + want[1]);
        }
        for (const key of Object.keys(got)) {
          if (!(key in c.expect)) problems.push(key + ': صف زائد ' + got[key][0] + '/' + got[key][1]);
        }
        for (const [key, want] of Object.entries(c.expectStatus || {})) {
          const gotStatus = out.rows.find(r => r.key === key)?.status;
          if (gotStatus !== want) problems.push(key + ': الصفة ' + gotStatus + ' بدل ' + want);
        }
        for (const row of out.rows) if (!row.status) problems.push(row.key + ': الصفة غير محددة');
        const total = out.total;
        if (total && (total.n !== total.d)) problems.push('مجموع الأنصباء ' + total.n + '/' + total.d);
      }
    }
    results.push({ id: c.id, source: c.source, ok: problems.length === 0, problems });
  }

  const failed = results.filter((r) => !r.ok);
  if (verbose || failed.length) {
    results.forEach((r) => {
      if (verbose || !r.ok) console.log('  ' + (r.ok ? '✓' : '✗') + ' ' + r.id + ' — ' + r.source + (r.problems.length ? ': ' + r.problems.join(' | ') : ''));
    });
  }
  return { total: results.length, passed: results.length - failed.length, failed: failed.length, results };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const r = runMorathSuite({ verbose: true });
  console.log('morath suite: ' + r.passed + '/' + r.total + ' passed, ' + r.failed + ' failed');
  process.exit(r.failed ? 1 : 0);
}
