/* اختبار قسم الوصية الواجبة: القسم ممنوع يعرض رقم والحاسبة الرئيسية واقفة عند «محتاجة مراجعة بشرية». */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

export function runWasiyaSuite(opts = {}) {
  const verbose = !!opts.verbose;
  const enginePath = path.join(ROOT, 'assets', 'js', 'morath-engine.js');
  const wasiyaPath = path.join(ROOT, 'assets', 'js', 'morath-wasiya.js');
  delete require.cache[require.resolve(enginePath)];
  delete require.cache[require.resolve(wasiyaPath)];
  const M = require(enginePath);
  const W = require(wasiyaPath);
  const cases = JSON.parse(fs.readFileSync(path.join(ROOT, 'build', 'morath-cases.json'), 'utf8')).cases;
  const results = [];

  function check(id, source, got, want) {
    const problems = [];
    if (Array.isArray(want)) {
      if (want.indexOf(got.kind) < 0) problems.push('خرج ' + got.kind + ' بدل ' + want.join(' أو '));
    } else if (got.kind !== want) problems.push('خرج ' + got.kind + ' بدل ' + want);
    results.push({ id, source, ok: problems.length === 0, problems });
    return problems;
  }

  const base = { wife: 1, daughter: 1, mother: 1, father: 1, estate: 1200 };

  /* ١) القاتل: المحرك يوقف، فالقسم ممنوع يعرض رقم. */
  check('wasiya-killer', 'قاتل المورث (م٥، م٢٤) يوقف الحساب', W.evaluate(M, Object.assign({}, base, { killer: true }), 'son'), 'review');
  /* ٢) اختلاف الدين: نفس القاعدة (م٦). */
  check('wasiya-religion', 'اختلاف الدين (م٦) يوقف الحساب', W.evaluate(M, Object.assign({}, base, { differentReligion: true }), 'son'), 'review');
  /* ٣) الحالة الخاصة: لا تُحسب معها. */
  check('wasiya-special', 'حالة خاصة مختارة (م٤٢–٤٧)', W.evaluate(M, Object.assign({}, base, { special: { type: 'pregnancy' } }), 'son'), 'special');
  /* ٤) الفرع وارث: م٧٦ تشترط أن يكون غير وارث. */
  check('wasiya-branch', 'ابن الابن موجود (فرع وارث)', W.evaluate(M, Object.assign({}, base, { grandson: 1 }), 'son'), 'branch');
  /* ٤ب) ابن الابن محجوب بالابن: مش فرع وارث، فالقسم لازم يحسب عادي. */
  const blocked = W.evaluate(M, { wife: 1, son: 1, grandson: 1, estate: 1200 }, 'son');
  const pb = [];
  if (blocked.kind !== 'number') pb.push('خرج ' + blocked.kind + ' بدل number مع ابن ابن محجوب');
  results.push({ id: 'wasiya-grandson-blocked', source: 'زوجة + ابن حي + ابن ابن (محجوب) — م٢٨', ok: pb.length === 0, problems: pb });
  /* ٤ج) والتأكد إن المحرك نفسه بيحجب ابن الابن في الحالة دي. */
  const bres = M.compute({ wife: 1, son: 1, grandson: 1 });
  const grow = (bres.rows || []).find((r) => r.key === 'grandson');
  const pg = [];
  if (!grow) pg.push('مفيش صف لابن الابن');
  else if (grow.status !== 'محجوب') pg.push('ابن الابن حالته ' + grow.status + ' مش محجوب');
  results.push({ id: 'engine-grandson-blocked', source: 'ابن الابن محجوب بالابن (م٢٨)', ok: pg.length === 0, problems: pg });
  /* ٤د) الحالة اللي كشفها عبد الرحيم: أرملة + حفيد من بنت متوفاة مدخل كطريق قرابة (الصنف الأول).
     الحفيد هنا وارث من ذوي الأرحام، فالمادة ٧٦ مالهاش محل — ممنوع يطلع رقم، وممنوع المجموع يعدي التركة. */
  const kinHeir = W.evaluate(M, { wife: 1, kin: [{ id: 1, class: 1, degree: 2, sex: 'm', fard: false }] }, 'daughter');
  const pk = [];
  if (kinHeir.kind === 'number') pk.push('عرض رقم والفرع وارث من ذوي الأرحام');
  if (kinHeir.kind !== 'branch' && kinHeir.kind !== 'review') pk.push('خرج ' + kinHeir.kind + ' بدل branch/review');
  results.push({ id: 'wasiya-kin-heir', source: 'أرملة + حفيد من بنت متوفاة كطريق قرابة (الصنف الأول) — م٧٦', ok: pk.length === 0, problems: pk });
  /* ٤هـ) والحالة السليمة: نفس الطريق لكن الفرع غير وارث (الأم مع الزوجة) لازم تطلع رقم. */
  const kinNotHeir = W.evaluate(M, { wife: 1, mother: 1, kin: [{ id: 1, class: 1, degree: 2, sex: 'm', fard: false }] }, 'daughter');
  const pn = [];
  if (kinNotHeir.kind !== 'review' && kinNotHeir.kind !== 'number') pn.push('خرج ' + kinNotHeir.kind + ' بدل review/number');
  if (kinNotHeir.kind === 'number') pn.push('عرض رقم مع قرابة غير مباشرة بعد التضييق');
  results.push({ id: 'wasiya-kin-not-heir', source: 'زوجة + أم + حفيد من بنت متوفاة — قرابة غير مباشرة (تضييق ١٩٦: مراجعة)', ok: pn.length === 0, problems: pn });

  /* ٤و) أرملة لوحدها + اختيار «بنت» متوفاة: مفيش فرع مستحق، فمفيش وصية واجبة — ممنوع رقم (م٧٦). */
  const noBranchD = W.evaluate(M, { wife: 1 }, 'daughter');
  const pnd = [];
  if (noBranchD.kind === 'number') pnd.push('عرض رقم من غير أي فرع مستحق (بنت)');
  if (noBranchD.kind !== 'nobranch') pnd.push('خرج ' + noBranchD.kind + ' بدل nobranch');
  results.push({ id: 'wasiya-no-branch-daughter', source: 'أرملة لوحدها + بنت متوفاة بلا فرع — م٧٦', ok: pnd.length === 0, problems: pnd });
  /* ٤ز) نفس الشيء مع اختيار «ابن» متوفى بلا أولاد. */
  const noBranchS = W.evaluate(M, { wife: 1 }, 'son');
  const pns = [];
  if (noBranchS.kind === 'number') pns.push('عرض رقم من غير أي فرع مستحق (ابن)');
  if (noBranchS.kind !== 'nobranch') pns.push('خرج ' + noBranchS.kind + ' بدل nobranch');
  results.push({ id: 'wasiya-no-branch-son', source: 'أرملة لوحدها + ابن متوفى بلا فرع — م٧٦', ok: pns.length === 0, problems: pns });

  /* ٤ح) الهلاك المشترك (مات مع المورث ولو حكمًا) — م٧٦: محتاجة مراجعة، ممنوع رقم. */
  const simYes = W.evaluate(M, { wife: 1, mother: 1, kin: [{ id: 1, class: 1, degree: 2, sex: 'm', fard: false }], simultaneous: 'yes' }, 'daughter');
  const psy = [];
  if (simYes.kind === 'number') psy.push('عرض رقم في حالة الهلاك المشترك');
  if (simYes.kind !== 'simultaneous') psy.push('خرج ' + simYes.kind + ' بدل simultaneous');
  results.push({ id: 'wasiya-simultaneous', source: 'الولد مات مع المورث ولو حكمًا — م٧٦', ok: psy.length === 0, problems: psy });
  /* ٤ط) المستخدم مش متأكد — نفس المعاملة. */
  const simUnknown = W.evaluate(M, { wife: 1, mother: 1, kin: [{ id: 1, class: 1, degree: 2, sex: 'm', fard: false }], simultaneous: 'unknown' }, 'daughter');
  const psu = [];
  if (simUnknown.kind === 'number') psu.push('عرض رقم والمستخدم مش متأكد من الهلاك المشترك');
  if (simUnknown.kind !== 'simultaneous') psu.push('خرج ' + simUnknown.kind + ' بدل simultaneous');
  results.push({ id: 'wasiya-simultaneous-unknown', source: 'مش متأكد إذا كان مات مع المورث — م٧٦', ok: psu.length === 0, problems: psu });

  /* ٥) الحالة العادية: رقم، والوصية محدودة بالثلث. */
  const plain = W.evaluate(M, { wife: 1, son: 1, grandson: 1, estate: 1200 }, 'son');
  const problems = [];
  if (plain.kind !== 'number') problems.push('خرج ' + plain.kind + ' بدل number');
  else {
    const third = M.frac(1, 3);
    if (M.cmp(plain.mand, third) > 0) problems.push('الوصية تجاوزت الثلث');
    if (plain.capped !== (M.cmp(plain.per, third) > 0)) problems.push('علامة الثلث غير متسقة');
  }
  results.push({ id: 'wasiya-plain', source: 'حالة عادية: زوجة + ابن حي + ابن ابن محجوب (فرع غير وارث)', ok: problems.length === 0, problems });

  /* ٦) حارس شامل: كل حالة في ملف الحالات متوقع لها «مراجعة بشرية» ممنوع تطلع رقم من قسم الوصية. */
  for (const c of cases) {
    if (!c.expectReview) continue;
    const got = W.evaluate(M, c.input, 'son');
    const p = [];
    if (got.kind === 'number') p.push('عرض رقم والحالة متوقفة عند المراجعة البشرية');
    results.push({ id: 'wasiya-review-' + c.id, source: c.source, ok: p.length === 0, problems: p });
  }

  const failed = results.filter((r) => !r.ok);
  if (verbose || failed.length) {
    results.forEach((r) => {
      if (verbose || !r.ok) console.log('  ' + (r.ok ? '✓' : '✗') + ' ' + r.id + ' — ' + r.source + (r.problems.length ? ': ' + r.problems.join(' | ') : ''));
    });
  }
  return { total: results.length, passed: results.length - failed.length, failed: failed.length, results };
}
