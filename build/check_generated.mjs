/* فحص الملفات المولّدة: ممنوع ادعاء توثيق في ملف مولّد مش مسنود بالبيانات.

   الفحص البنيوي (بيفشل البناء):
   - عدّاد المستويات في laws-data.js لازم يطابق مواد content/laws.
   - عدّ «both» في الملف الأوفلاين لازم يطابق البيانات.
   - أي وصف مستوى (label) فيه ادعاء مقابلة لازم يكون وراه مواد فعلية على المستوى ده.

   فحص النصوص الحرة (تحذير مش فشل لحد ما النصوص تتنضف): كلمات «موثّق/مطابق/قوبل» في نصوص
   مولّدة لقانون مفيش فيه ولا مادة «both» — بتتطبع كتحذير عشان تتصلح في الشغل الجاي. */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lawsDir = path.join(ROOT, 'content', 'laws');
const problems = [];
const warnings = [];

const data = {};
let totalBoth = 0;
for (const f of fs.readdirSync(lawsDir)) {
  if (!f.endsWith('.json') || f.endsWith('.summaries.json')) continue;
  const d = JSON.parse(fs.readFileSync(path.join(lawsDir, f), 'utf8'));
  const real = {};
  for (const a of d.articles || []) { const k = a.level || 'current'; real[k] = (real[k] || 0) + 1; }
  data[d.id] = real;
  totalBoth += real.both || 0;
  // وصف مستوى «both» موجود من غير ولا مادة عليه = ادعاء مش مسنود
  const lvBoth = ((d.meta || {}).levels || {}).both;
  if (lvBoth && !(real.both > 0)) problems.push(d.id + ': وصف «' + lvBoth + '» موجود ومفيش مادة على المستوى ده');
}

/* ١) عدّادات laws-data.js لازم تطابق المواد */
const ldPath = path.join(ROOT, 'assets', 'js', 'laws-data.js');
if (fs.existsSync(ldPath)) {
  const ld = fs.readFileSync(ldPath, 'utf8');
  for (const [id, real] of Object.entries(data)) {
    const i = ld.indexOf('"' + id + '"] = ');
    if (i < 0) { problems.push(id + ': مش موجود في laws-data.js'); continue; }
    const seg = ld.slice(i, i + 600);
    const m = seg.match(/"counts":\{([^}]*)\}/);
    if (!m) continue;
    const stored = {};
    m[1].split(',').forEach((pair) => { const parts = pair.split(':'); if (parts[0]) stored[parts[0].replace(/"/g, '')] = Number(parts[1]); });
    for (const k of Object.keys(real)) if ((stored[k] || 0) !== real[k]) problems.push(id + ': عدّاد ' + k + ' = ' + (stored[k] || 0) + ' والمواد ' + real[k]);
  }
  // نصوص حرة فيها كلمات توثيق لقوانين مفيش فيها ولا مادة both
  for (const [id, real] of Object.entries(data)) {
    if (real.both > 0) continue;
    const i = ld.indexOf('"' + id + '"] = ');
    if (i < 0) continue;
    const seg = ld.slice(i, i + 4000);
    ['موثّق', 'قوبلت بنسختين', 'مطابق على نسختين'].forEach((w) => {
      if (seg.includes(w)) warnings.push(id + ': نص مولّد فيه «' + w + '» ومفيش مادة both');
    });
  }
}

/* ١ب) ممنوع العبارتين القديمتين في أي ملف مولّد أو مُشحون (بما فيهم app.js) */
const BANNED = ['قوبلت بنسختين', 'نص موثّق'];
(function scanBanned() {
  const files = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('_') || e.name.startsWith('.')) continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { walk(full); continue; }
      if (/\.(html|js)$/.test(e.name) && !e.name.endsWith('.mjs')) files.push(full);
    }
  };
  for (const f of fs.readdirSync(ROOT)) {
    if (f.endsWith('.html')) files.push(path.join(ROOT, f));
  }
  walk(path.join(ROOT, 'assets', 'js'));
  const off = path.join(ROOT, 'offline');
  if (fs.existsSync(off)) walk(off);
  for (const f of files) {
    const txt = fs.readFileSync(f, 'utf8');
    for (const w of BANNED) {
      if (txt.includes(w)) problems.push('عبارة محظورة «' + w + '» في ' + path.relative(ROOT, f));
    }
  }
})();

/* ١ج) أي «X مادة من Y مادة» على صفحة لازم يكون البسط ≤ المقام */
(function chipMath() {
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const toInt = (t) => Number(String(t).replace(/[٠-٩]/g, (c) => AR.indexOf(c)));
  const scan = (file, txt) => {
    const re = /([٠-٩]{1,6})\s*مادة\s*من\s*([٠-٩]{1,6})\s*مادة/g;
    let m;
    while ((m = re.exec(txt))) {
      const a = toInt(m[1]), b = toInt(m[2]);
      if (a > b) problems.push('بسط أكبر من المقام «' + m[0] + '» في ' + path.relative(ROOT, file));
    }
  };
  const roots = [];
  for (const f of fs.readdirSync(ROOT)) if (f.endsWith('.html')) roots.push(path.join(ROOT, f));
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(html|js)$/.test(e.name)) roots.push(full);
    }
  };
  walk(path.join(ROOT, 'offline'));
  walk(path.join(ROOT, 'assets', 'js'));
  for (const f of roots) scan(f, fs.readFileSync(f, 'utf8'));
})();

/* ١د) رقم الإجمالي واحد: مجموع فئات الشيب = عدد المواد في الكارت = عدد الصفوف في laws-data.js */
(function lawCounts() {
  const file = path.join(ROOT, 'assets', 'js', 'laws-data.js');
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(file, 'utf8'), sandbox, { timeout: 20000 });
  const D = sandbox.window.LAW_DATA || {};
  const ids = Object.keys(D);
  if (!ids.length) problems.push('laws-data.js: مفيش بيانات قوانين');
  for (const id of ids) {
    const d = D[id] || {};
    const arts = d.articles || [];
    const cc = (d.meta && d.meta.counts) || {};
    const keys = Object.keys(cc);
    const sum = keys.reduce((a, k) => a + (cc[k] || 0), 0);
    keys.forEach((k) => {
      if (cc[k] > arts.length) problems.push(id + ': فئة «' + k + '» (' + cc[k] + ') أكبر من إجمالي المواد (' + arts.length + ')');
    });
    if (sum !== arts.length) problems.push(id + ': مجموع فئات الشيب ' + sum + ' ≠ عدد المواد في الكارت ' + arts.length);
    if (d.meta && typeof d.meta.total === 'number' && d.meta.total !== arts.length) problems.push(id + ': إجمالي الكارت ' + d.meta.total + ' ≠ عدد المواد ' + arts.length);
  }
})();

/* ٢-٠) النسخة الأوفلاين ممنوع تتنشر في الشجرة */
{
  const pub = path.join(ROOT, 'offline', 'library-offline.html');
  if (fs.existsSync(pub)) problems.push('offline/library-offline.html موجود في الشجرة المنشورة — النسخة الأوفلاين مش بتتنشر');
}

/* ٢) الملف الأوفلاين لازم يطابق البيانات */
const offPath = path.join(ROOT, 'offline', 'library-offline.html');
if (fs.existsSync(offPath)) {
  const off = fs.readFileSync(offPath, 'utf8');
  const offBoth = (off.match(/"lv":"both"/g) || []).length;
  if (offBoth !== totalBoth) problems.push('الملف الأوفلاين: both = ' + offBoth + ' والبيانات ' + totalBoth);
}

/* ٣) أي إسناد لقانون ملغى لازم يبان عليه إنه ملغى (المصطلحات وأي قسم جاي) */
{
  const glPath = path.join(ROOT, 'assets', 'js', 'glossary-data.js');
  if (fs.existsSync(glPath)) {
    const src = fs.readFileSync(glPath, 'utf8');
    let rows = [];
    try { rows = JSON.parse(src.replace(/^window\.GLOSSARY = /, '').replace(/;\s*$/, '')); } catch (e) { problems.push('glossary-data.js: مش JSON صالح — ' + e.message); }
    rows.forEach((r) => {
      if (/ملغى/.test(r.lawStatus || '') && !r.repealed) problems.push('مصطلح على قانون ملغى من غير علامة: ' + r.term);
      if (r.repealed && !/ملغى/.test(r.lawStatus || '')) problems.push('مصطلح معلَّم ملغى من غير نص الحالة: ' + r.term);
    });
    const uiPath = path.join(ROOT, 'assets', 'js', 'glossary.js');
    const ui = fs.readFileSync(uiPath, 'utf8');
    if (!/gl-repealed/.test(ui)) problems.push('glossary.js: مفيش سطر «قانون ملغى» في الكارت');
  }
}

/* ٤) حاسبة الفائدة: الأسعار المكتوبة في الحاسبة لازم تكون منصوصة في مواد القانون المدني ٢٢٦ و٢٢٧ */
{
  const calcPath = path.join(ROOT, 'calculators.html');
  if (fs.existsSync(calcPath)) {
    const html = fs.readFileSync(calcPath, 'utf8');
    const m = html.match(/var RATES = \{ civil: (\d+), commercial: (\d+), max: (\d+) \}/);
    if (!m) {
      if (/int-out/.test(html)) problems.push('حاسبة الفائدة: مفيش تعريف RATES بالشكل المتوقع');
    } else {
      const civil = Number(m[1]), commercial = Number(m[2]), max = Number(m[3]);
      const lawPath = path.join(lawsDir, 'civil-code.json');
      const law = JSON.parse(fs.readFileSync(lawPath, 'utf8'));
      const text = (n) => {
        const a = (law.articles || []).find((x) => Number(x.n) === n);
        return a ? String(a.text || '') : '';
      };
      const words = { 4: 'أربعة في المائة', 5: 'خمسة في المائة', 7: 'سبعة في المائة' };
      const a226 = text(226), a227 = text(227);
      if (!a226.includes(words[civil])) problems.push('حاسبة الفائدة: سعر المدني ' + civil + '٪ مش منصوص في المادة ٢٢٦');
      if (!a226.includes(words[commercial])) problems.push('حاسبة الفائدة: سعر التجاري ' + commercial + '٪ مش منصوص في المادة ٢٢٦');
      if (!a227.includes(words[max])) problems.push('حاسبة الفائدة: الحد الأقصى ' + max + '٪ مش منصوص في المادة ٢٢٧');
      if (civil >= commercial) problems.push('حاسبة الفائدة: سعر المدني لازم يكون أقل من التجاري حسب المادة ٢٢٦');
    }
  }
}

/* ٥) مدد حاسبة المواعيد: كل مدة مسندة لمادة منشورة، ونص المادة لازم يذكر عدد الأيام */
{
  const dlPath = path.join(ROOT, 'assets', 'js', 'deadlines.js');
  if (fs.existsSync(dlPath)) {
    const src = fs.readFileSync(dlPath, 'utf8');
    const words = { 10: 'عشرة', 15: 'خمسة عشر', 30: 'ثلاثون', 40: 'أربعون', 60: 'ستون' };
    const re = /'(crim-appeal|crim-opposition|admin-annulment)':\s*\{ days: (\d+),[^}]*href: 'document\.html\?id=([^#']+)#([^']+)'/g;
    let m, seen = 0;
    while ((m = re.exec(src))) {
      seen++;
      const [, id, daysStr, lawId, aid] = m;
      const days = Number(daysStr);
      const lawPath = path.join(lawsDir, lawId + '.json');
      if (!fs.existsSync(lawPath)) { problems.push('حاسبة المواعيد: قانون غير موجود للقاعدة ' + id + ' — ' + lawId); continue; }
      const law = JSON.parse(fs.readFileSync(lawPath, 'utf8'));
      const art = (law.articles || []).find((a) => (a.aid || ('a' + a.n)) === aid);
      if (!art) { problems.push('حاسبة المواعيد: مادة غير موجودة للقاعدة ' + id + ' — ' + lawId + '#' + aid); continue; }
      const txt = String(art.text || '');
      const w = words[days];
      if (!w) { problems.push('حاسبة المواعيد: مفيش كلمة عربية معرّفة للعدد ' + days + ' في القاعدة ' + id); continue; }
      if (!txt.includes(w)) problems.push('حاسبة المواعيد: نص المادة ' + art.n + ' مش فيه «' + w + '» للقاعدة ' + id);
    }
    if (seen === 0) problems.push('حاسبة المواعيد: مفيش قواعد مسندة مقروءة في deadlines.js');
  }
}

if (warnings.length) {
  console.log('generated files check: تحذيرات (' + warnings.length + ')');
  warnings.slice(0, 12).forEach((w) => console.log('   ~ ' + w));
}
if (problems.length) {
  console.error('generated files check FAILED:');
  problems.slice(0, 20).forEach((p) => console.error(' - ' + p));
  process.exit(1);
}
console.log('generated files check: ok (' + totalBoth + ' مادة both | العدّادات والملف الأوفلاين مطابقين للبيانات)');
