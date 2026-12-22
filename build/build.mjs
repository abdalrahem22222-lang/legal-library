/* ==========================================================
   بناء الموقع من ملفات المحتوى
   المدخلات: content/laws/*.json  (نصوص القوانين)
   المخرجات:
     assets/js/laws-data.js                      بيانات الموقع
     manifest.webmanifest + sw.js + assets/js/pwa.js   تطبيق أوفلاين
     offline/library-offline.html                     ملف واحد مستقل (اسم ثابت، من غير تاريخ في الاسم)
   ========================================================== */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { runMorathSuite } from './morath-suite.mjs';
import { runWasiyaSuite } from './test_wasiya.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
import './extract-amendments.mjs';
import './build-amendments.mjs';

const wr = (p, s) => { fs.mkdirSync(path.dirname(path.join(ROOT, p)), { recursive: true }); fs.writeFileSync(path.join(ROOT, p), s); };
const ar = (v) => String(v == null ? '' : v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

/* حراسة بايتات ملفات المستخدم: قبل أي كتابة وبعد ما نخلص،
   أي ملف عنده نسخة مرجعية في build/reference لازم يفضل بايت ببايت زي ما هو. */
try {
  const out = execFileSync('python3', [path.join(ROOT, 'build', 'check_files.py')], { encoding: 'utf8' });
  if (out) process.stdout.write(out);
} catch (e) {
  if (e.stderr) process.stderr.write(String(e.stderr));
}
/* عدّ عربي: ١ مفرد، ٢ مثنى، ٣–١٠ جمع، ١١ فأكثر مفرد منصوب */
const cntAr = (v, one, two, few, many) => {
  v = Number(v) || 0;
  if (v === 1) return one;
  if (v === 2) return two;
  if (v >= 3 && v <= 10) return ar(v) + ' ' + few;
  return ar(v) + ' ' + many;
};

/* ---------- المحتوى ---------- */
const contentMeta = JSON.parse(rd('content/content.json'));
const ids = contentMeta.laws || [];
const laws = ids.map((id) => {
  const c = JSON.parse(rd('content/laws/' + id + '.json'));
  if (!c.doc || !c.meta) throw new Error('ملف ' + id + '.json ناقص: لازم فيه doc و meta');
  if (!Array.isArray(c.articles) || !c.articles.length) throw new Error('ملف ' + id + '.json مفيهوش مواد');
  c.articles.forEach((a) => {
    if (a.n == null) throw new Error(id + ': مادة من غير رقم');
    if (!['both', 'auto', 'current', 'check'].includes(a.level)) throw new Error(id + ' مادة ' + a.n + ': مستوى تحقق غير معروف: ' + a.level);
  });
  return c;
});
const updated = contentMeta.updated || '';
const updatedIso = contentMeta.updated_iso || '';
/* تاريخ البناء نفسه: بيتحسب وقت البناء، مش بيتقرا من البيانات */
const BUILD_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const buildNow = new Date();
const buildDateAr = ar(String(buildNow.getDate())) + ' ' + BUILD_MONTHS[buildNow.getMonth()] + ' ' + ar(String(buildNow.getFullYear()));

/* اختبار محرك المواريث: يكسر البناء إن انكسرت حالة مطبوعة أو حالة مشتقة من نص */
const morathTest = runMorathSuite();
console.log('morath suite:', morathTest.passed + '/' + morathTest.total, morathTest.failed ? 'FAILED' : 'ok');
if (morathTest.failed) {
  console.error('morath suite failed: ' + morathTest.failed + ' of ' + morathTest.total);
  process.exit(1);
}

/* اختبار قسم الوصية الواجبة: ممنوع يعرض رقم والحاسبة الرئيسية واقفة */
const wasiyaTest = runWasiyaSuite();
console.log('wasiya suite:', wasiyaTest.passed + '/' + wasiyaTest.total, wasiyaTest.failed ? 'FAILED' : 'ok');
if (wasiyaTest.failed) {
  console.error('wasiya suite failed: ' + wasiyaTest.failed + ' of ' + wasiyaTest.total);
  process.exit(1);
}

const dirObj = (() => {
  const dp = path.join(ROOT, 'content', 'directory.json');
  if (!fs.existsSync(dp)) return null;
  try {
    const dir = JSON.parse(fs.readFileSync(dp, 'utf8'));
    const np = path.join(ROOT, 'content', 'notary.json');
    if (fs.existsSync(np)) dir.notary = JSON.parse(fs.readFileSync(np, 'utf8'));
    const np21 = path.join(ROOT, 'content', 'notary-2021.json');
    if (fs.existsSync(np21)) dir.notary2021 = JSON.parse(fs.readFileSync(np21, 'utf8'));
    if (dir.notary2021) {
      const cdir = path.join(ROOT, 'content');
      fs.readdirSync(cdir).filter(f => /^notary-2021-delta.*\.json$/.test(f)).sort().forEach(f => {
        const delta = JSON.parse(fs.readFileSync(path.join(cdir, f), 'utf8'));
        dir.notary2021.items = dir.notary2021.items.concat(delta);
      });
      dir.notary2021.total = dir.notary2021.items.length;
    }
    const npost = path.join(ROOT, 'content', 'notary-post-2021.json');
    if (fs.existsSync(npost)) {
      dir.notaryPost = JSON.parse(fs.readFileSync(npost, 'utf8'));
      dir.notaryPost.total = dir.notaryPost.items.length;
    }
    return dir;
  } catch (e) { console.warn('directory: skipped', e.message); return null; }
})();

/* مكتبة الموقع (أسماء الأقسام) — نقرأها من library.js */
const libSrc = rd('assets/js/library.js');
const catName = {};
const catMatch = libSrc.match(/categories\s*:\s*\[([\s\S]*?)\n\s*\]/);
if (catMatch) {
  (catMatch[1].match(/\{[^{}]*\}/g) || []).forEach((raw) => {
    const id = (raw.match(/id:\s*'([^']+)'/) || [])[1];
    const name = (raw.match(/name:\s*'([^']+)'/) || [])[1];
    if (id && name) catName[id] = name;
  });
}

/* ---------- تعديلات صفحة الإدارة ---------- */
/* لو فيه content/edits.json (من تصدير صفحة الإدارة) بيتطبق فوق المحتوى قبل البناء */
let EDITS = { laws: {} };
try { EDITS = JSON.parse(rd('content/edits.json')); } catch (e) { EDITS = { laws: {} }; }
const editStats = { laws: 0, rows: 0, added: 0, summaries: 0 };

/* ---------- assets/js/laws-data.js ---------- */
const lawData = {};
const amendSkipped = [];
const docEntries = [];
laws.forEach((c) => {
  const m = c.meta, src = m.sources || [];
  let sm = { summaries: {}, flags: {} };
  try { sm = JSON.parse(rd('content/laws/' + c.id + '.summaries.json')); } catch (e) { sm = { summaries: {}, flags: {} }; }
  c.summaries = sm.summaries || {};
  c.flags = sm.flags || {};

  const ed = (EDITS.laws || {})[c.id];
  if (ed) {
    editStats.laws++;
    const byKey = {};
    c.articles.forEach((a) => { byKey[String(a.aid || a.n)] = a; });
    Object.keys(ed.articles || {}).forEach((k) => {
      const row = byKey[k];
      if (!row) { console.warn('edits: ' + c.id + ' مفيش مادة بالمفتاح ' + k); return; }
      const p = ed.articles[k];
      if (typeof p.text === 'string') row.text = p.text;
      if (typeof p.level === 'string') row.level = p.level;
      if (typeof p.note === 'string') row.note = p.note;
      editStats.rows++;
    });
    (ed.added || []).forEach((add) => {
      if (!add || add.n == null) return;
      if (!['both', 'auto', 'current', 'check'].includes(add.level || 'current')) throw new Error('edits: ' + c.id + ' مادة ' + add.n + ' مستوى غير معروف');
      const row = { n: add.n, text: add.text || '', note: add.note || '', level: add.level || 'current' };
      if (add.aid) row.aid = add.aid;
      if (add.label) row.label = add.label;
      if (add.source) row.source = add.source;
      c.articles.push(row);
      editStats.added++;
    });
    c.articles.sort((a, b) => a.n - b.n);
    Object.keys(ed.summaries || {}).forEach((k) => { c.summaries[k] = ed.summaries[k]; editStats.summaries++; });
    Object.keys(ed.flags || {}).forEach((k) => { c.flags[k] = ed.flags[k]; });
  }
  lawData[c.id] = {
    meta: {
      title: m.title,
      version: m.version || '',
      retrieved: m.retrieved || '',
      status: m.status || 'ساري',
      primary: src[0] ? { name: src[0].label, url: src[0].url } : undefined,
      second: src[1] ? { name: src[1].label, url: src[1].url } : undefined,
      third: src[2] ? { name: src[2].label, url: src[2].url } : undefined,
      method: m.method || '',
      gaps: m.gaps || [],
      counts: (function () {
        const lc = {};
        c.articles.forEach((a) => { const k = a.level || 'current'; lc[k] = (lc[k] || 0) + 1; });
        return lc;
      })(),
      independent: m.independent || '',
      forceDate: m.forceDate || '',
      repealed: m.repealed || [],
      dupNumbers: m.dup_numbers || 0,
      amendments: m.amendments || undefined,
      /* فهرس التعديلات: بيتقبل بس الملاحظة اللي بتتكلم عن المادة دي وحدها.
         أي ملاحظة بتجمع تعديلات مواد تانية (زي «المادة ٣٦٥ مستبدلة بالقانون…») بتتشال بالكامل،
         لأن نسبة التعديل للمادة دي مش مدعومة بنص الملاحظة. */
      amendIndex: (function () {
        const AMEND_VERB = /(استبدلت|استبدل|عدلت|معدلة|معدل|أضيفت|أضيف|حذفت|نقلت)/;
        const map = new Map();
        (c.articles || []).forEach((a) => {
          const note = (a.note || '').trim();
          if (!note || note.length > 320) return;
          if (!AMEND_VERB.test(note)) return;
          const own = String(a.n);
          /* أي إشارة لمادة أو نطاق مواد تاني (مفرد أو جمع) معناها إن الملاحظة مش خاصة بالمادة دي */
          const refs = note.match(/الماد(?:ة|تين|تان)\s+([٠-٩0-9]+)/g) || [];
          if (refs.some((r) => { const n = (r.match(/([٠-٩0-9]+)/) || [])[1]; return n && n !== own; })) return;
          if (/المواد\s+[٠-٩0-9]/.test(note)) return;
          if (/[٠-٩0-9]\s*[-–—]\s*[٠-٩0-9]/.test(note)) return;
          if (/(ألغيت|ألغى|ألغت|إلغاء|ملغاة|ملغى)/.test(note)) return;
          const lm = note.match(/بالقانون\s+(?:رقم\s+)?([٠-٩0-9]+)\s*لسنة\s*([٠-٩0-9]+)/);
          if (!lm) return;
          const key = 'القانون ' + lm[1] + ' لسنة ' + lm[2];
          const dm = note.match(/بتاريخ\s*([٠-٩0-9]{1,2})\s*\/\s*([٠-٩0-9]{1,2})\s*\/\s*([٠-٩0-9]{4})/);
          const date = dm ? dm[1] + '/' + dm[2] + '/' + dm[3] : '';
          const rec = map.get(key) || { law: key, date: date, arts: [] };
          if (!rec.date && date) rec.date = date;
          rec.arts.push({ n: a.n, aid: a.aid || ('a' + a.n) });
          map.set(key, rec);
        });
        /* التعديلات الموثقة في بيانات القانون نفسه (meta.amendments) — معتمدة بقايمة مواد صريحة */
        const structured = new Set();
        const byNum = {};
        (c.articles || []).forEach((a) => { if (!byNum[String(a.n)]) byNum[String(a.n)] = a; });
        ((c.meta && c.meta.amendments) || []).forEach((am) => {
          const lawNum = String(am.law || '').replace('/', ' لسنة ');
          const key = 'القانون ' + lawNum;
          const arts = (am.articles || []).map((n) => byNum[String(n)]).filter(Boolean).map((a) => ({ n: a.n, aid: a.aid || ('a' + a.n) }));
          if (!arts.length) return;
          map.set(key, { law: key, date: am.date || '', arts: arts });
          structured.add(key);
        });
        const list = Array.from(map.values()).map((r) => ({ law: r.law, date: r.date, count: r.arts.length, first: r.arts[0] }));
        list.sort((x, y) => y.count - x.count);
        /* الفهرسة بالـ aid لأن أرقام المواد ممكن تتكرر (مواد مكررة) */
        const artsByAid = {};
        (c.articles || []).forEach((a) => { artsByAid[a.aid || ('a' + a.n)] = a; });
        list.forEach((row) => {
          if (structured.has(row.law)) return;
          const num = row.law.replace('القانون ', '').split(' لسنة ')[0];
          const year = row.law.split(' لسنة ')[1] || '';
          (map.get(row.law) || { arts: [] }).arts.forEach((x) => {
            const note = ((artsByAid[x.aid] || {}).note) || '';
            if (note.indexOf(num) < 0 || (year && note.indexOf(year) < 0)) {
              throw new Error('amend index: ' + c.id + ' م' + x.n + ' ملاحظتها مش بتذكر ' + row.law);
            }
          });
        });
        return list;
      })(),
      notice: m.notice || '',
      levels: m.levels || undefined,
      legend: m.legend || undefined,
      repealedRanges: m.repealedRanges || undefined,
      issuanceArticles: m.issuanceArticles || 0,
      issuanceNote: m.issuanceNote || ''
    },
    articles: c.articles.map((a) => [a.n, a.text, a.note || '', a.level || 'current', 1, a.aid || 0, a.dup ? 1 : 0, a.label || '']),
    repealedArticles: (c.repealed || []).map((r) => [r.n, r.text || '', r.note || '', 'repealed', r.label || '', r.aid || ('r' + r.n)]),
    chapters: c.chapters || (c.doc && c.doc.chapters) || [],
    explain: c.summaries,
    flags: c.flags
  };
  /* فحص: رقم الإجمالي واحد في الكارت والشيب والأوديت — مجموع فئات العدّاد لازم يساوي عدد الصفوف */
  (function countInvariant() {
    const cc = lawData[c.id].meta.counts;
    const keys = Object.keys(cc);
    const sum = keys.reduce((a, k) => a + (cc[k] || 0), 0);
    keys.forEach((k) => {
      if (cc[k] > c.articles.length) throw new Error('عدّاد «' + k + '» (' + cc[k] + ') أكبر من إجمالي المواد (' + c.articles.length + ') في ' + c.id);
    });
    if (sum !== c.articles.length) throw new Error('رقم الإجمالي مختلف: مجموع فئات الشيب ' + sum + ' ≠ عدد المواد في الكارت ' + c.articles.length + ' في ' + c.id);
  })();
  const doc = Object.assign({}, c.doc);
  delete doc.articles;
  docEntries.push(doc);
});

const glossary = JSON.parse(rd('content/glossary.json')).map((entry, i, rows) => {
  if (!entry.term || !entry.category || !entry.definition || rows.findIndex(r => r.term === entry.term) !== i) throw new Error('glossary: missing fields or duplicate entry at ' + i);
  const law = laws.find(l => l.id === entry.law);
  const refs = (entry.articles || []).map(aid => {
    const art = law?.articles.find(a => a.aid === aid);
    if (!art || !['both', 'current'].includes(art.level)) throw new Error('glossary: unverified article for ' + entry.term + ' -> ' + aid);
    return { aid, label: art.label || 'المادة ' + ar(art.n) };
  });
  if (!refs.length) throw new Error('glossary: no article for ' + entry.term);
  const lawStatus = law.meta.status || '';
  const repealed = /ملغى/.test(lawStatus);
  /* قانون منشور لكن العمل به مؤجل أو لم يصر نافذًا: الحالة بتتقرأ من بيانات القانون نفسه، مش مكتوبة هنا */
  const notInForce = !repealed && !/^\s*ساري/.test(lawStatus);
  if (notInForce && !lawStatus) throw new Error('glossary: law status missing for ' + entry.term);
  return {...entry, title:law.meta.title || law.doc.title, lawStatus, repealed, notInForce, articles:refs};
});
wr('assets/js/glossary-data.js', 'window.GLOSSARY = ' + JSON.stringify(glossary).replace(/</g, '\\u003c') + ';\n');
/* نص المادة ٧٦ من قانون الوصية لقسم الوصية الواجبة — بيتولد من بيانات القانون، مش مكتوب في الكود */
const wasiyaArt = (() => {
  const law = laws.find((l) => l.id === 'law-71-1946');
  if (!law) throw new Error('wasiya: law-71-1946 missing');
  const art = (law.articles || []).find((a) => String(a.n) === '76');
  if (!art || !art.text) throw new Error('wasiya: article 76 missing');
  return { n: 76, aid: art.aid || 'a٧٦', label: art.label || 'المادة ٧٦', text: art.text };
})();
wr('assets/js/wasiya-article.js', 'window.WASIYA_A76 = ' + JSON.stringify(wasiyaArt).replace(/</g, '\\u003c') + ';\n');
/* نصوص المواد اللي بتظهر مع «محتاجة مراجعة بشرية» — من بيانات القانون */
const morathArt = (() => {
  /* ٣١ و٣٢ من قانون المواريث ٧٧/١٩٤٣ (ذوو الأرحام)، والباقي من قانون الوصية ٧١/١٩٤٦ */
  /* كلها من قانون المواريث ٧٧/١٩٤٣: ٣١–٣٢ ذوو الأرحام، ٤٢–٤٤ الحمل والمدد، ٤٧ النسب للأم */
  const src = { '31': 'morath-1943', '32': 'morath-1943', '42': 'morath-1943', '43': 'morath-1943', '44': 'morath-1943', '47': 'morath-1943' };
  const out = {};
  Object.keys(src).forEach((n) => {
    const law = laws.find((l) => l.id === src[n]);
    const art = law && (law.articles || []).find((a) => String(a.n) === n);
    if (art && art.text) out[n] = { label: (art.label || ('المادة ' + ar(art.n))) + ' — ' + ((law.meta && law.meta.title) || ''), text: art.text };
  });
  return out;
})();
wr('assets/js/morath-articles.js', 'window.MORATH_ART = ' + JSON.stringify(morathArt).replace(/</g, '\\u003c') + ';\n');

/* بيانات مواد الكليات: بتتولد من content/faculty-subjects.json (ناتج build/make_faculty_subjects.py) */
{
  execFileSync('python3', [path.join(ROOT, 'build', 'make_faculty_subjects.py')], { encoding: 'utf8' });
  const fac = JSON.parse(rd('content/faculty-subjects.json'));
  wr('assets/js/faculty-data.js', 'window.FACULTY_DATA = ' + JSON.stringify(fac).replace(/</g, '\\u003c') + ';\n');
  const withSubs = fac.faculties.filter((f) => (f.years || []).some((y) => (y.subjects || []).length || (y.terms || []).length)).length;
  /* جارد: ممنوع أي رابط مصدر مقطوع بقوس أو من دومين تجريبي */
  const badUrls = [];
  for (const f of fac.faculties) {
    const urls = [f.site || ''].concat((f.years || []).map((y) => y.sourceUrl || ''));
    for (const u of urls) {
      if (!u) continue;
      if (/[()]/.test(u) || /azhar-test|example\.com|localhost/.test(u)) badUrls.push(f.id + ' -> ' + u);
    }
  }
  const leaked = fac.faculties.filter((f) => f.publishState === 'review' && (f.years || []).length);
  if (leaked.length) { console.error('faculty review guard: FAIL — كليات قيد المراجعة وموادها في الباندل: ' + leaked.map((f) => f.id).join(', ')); process.exit(1); }
  console.log('faculty review guard: ok (مفيش مواد لكليات قيد المراجعة في الباندل)');
  if (badUrls.length) { console.error('faculty source guard: FAIL\n' + badUrls.join('\n')); process.exit(1); }
  console.log('faculty source guard: ok (كل روابط المصادر نظيفة)');
  console.log('faculty data: ' + fac.faculties.length + ' كلية | ' + withSubs + ' عندها جدول مواد منشور');
}
console.log('morath review articles: ' + Object.keys(morathArt).join('، '));
console.log('wasiya article 76: منشور من البيانات (' + wasiyaArt.text.length + ' حرف)');
const gPending = glossary.filter((g) => g.notInForce).length;
console.log('glossary:', glossary.length, 'verified entries' + (gPending ? ' | ' + gPending + ' مصطلح من قانون العمل به مؤجل (بيتكتب حالته على الصفحة)' : ''));

/* ---------- خدمات الطلبة: الأسعار من content/services.json فقط ---------- */
const services = (() => {
  const f = path.join(ROOT, 'content', 'services.json');
  if (!fs.existsSync(f)) return null;
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  const bad = [];
  (d.services || []).forEach((sv) => {
    if (!sv.id || !sv.title || !sv.duration) bad.push((sv.id || '?') + ': ناقص بيانات');
    if (!(sv.what || []).length) bad.push(sv.id + ': مفيش «إيه اللي بتاخده»');
    if (!(sv.prices || []).length) bad.push(sv.id + ': مفيش سعر');
    (sv.prices || []).forEach((p) => { if (typeof p.price !== 'number' || !(p.price > 0)) bad.push(sv.id + ': سعر غير صالح ' + p.label); });
    if (sv.orderUrl && !/^https:\/\/wa\.me\//.test(sv.orderUrl)) bad.push(sv.id + ': رابط واتساب مش من أداة الروابط');
  });
  if (!(d.limits || []).length) bad.push('limits: لازم سطر حدود الخدمة');
  if (bad.length) { console.error('SERVICES GUARD FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
  wr('assets/js/services-data.js', 'window.SERVICES_DATA = ' + JSON.stringify(d).replace(/</g, '\\u003c') + ';\n');
  const page = fs.readFileSync(path.join(ROOT, 'services.html'), 'utf8');
  /* النص المرئي بس: نشيل الستايل والسكربت والوسوم، عشان «100%» في CSS ما تتحسبش سعرًا */
  const visible = page
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
  const tokens = visible.split(/[^0-9٠-٩]+/).filter(Boolean);
  const ar = (x) => String(x).replace(/[0-9]/g, (c) => '٠١٢٣٤٥٦٧٨٩'[+c]);
  (d.services || []).forEach((sv) => (sv.prices || []).forEach((p) => {
    const x = String(p.price);
    if (tokens.includes(x) || tokens.includes(ar(x))) { console.error('SERVICES GUARD FAILED: السعر ' + x + ' مكتوب بالإيد في نص services.html'); process.exit(1); }
  }));
  console.log('services:', (d.services || []).length, 'خدمات | الأسعار من البيانات | instapay:', (d.contact && d.contact.instapay) ? 'مضبوط' : 'فاضي');
  return d;
})();

/* ---------- إجراءات إضافية من content/procedures-extra.json (بإسناد مواد متحقَّق منها) ---------- */
let procBase = 0;
const procExtra = (() => {
  let rows = [];
  try { rows = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'procedures-extra.json'), 'utf8')); }
  catch (e) { return []; }
  const LIBW = {};
  try { new Function('window', fs.readFileSync(path.join(ROOT, 'assets', 'js', 'library.js'), 'utf8'))(LIBW); } catch (e) {}
  const LIBPROC = (LIBW.LIBRARY && LIBW.LIBRARY.procedures) || [];
  procBase = LIBPROC.length;
  const seen = new Set(LIBPROC.map((p) => p.id));
  const bad = [];
  rows.forEach((p) => {
    if (!p.id || !p.title || !p.branch || !(p.steps || []).length) bad.push((p.id || '?') + ': ناقص بيانات');
    if (seen.has(p.id)) bad.push(p.id + ': معرّف مكرر');
    seen.add(p.id);
    (p.refs || []).forEach((r) => {
      const law = laws.find((l) => l.id === r.doc);
      if (!law) { bad.push(p.id + ': قانون غير موجود ' + r.doc); return; }
      const art = (law.articles || []).find((a) => a.n === r.art);
      if (!art) { bad.push(p.id + ': مادة غير موجودة ' + r.doc + ' م ' + r.art); return; }
      if (/ملغى/.test(law.meta.status || '')) bad.push(p.id + ': مرجع لقانون ملغى ' + r.doc + ' م ' + r.art);
      r._level = art.level;
      r._lawStatus = law.meta.status || '';
    });
    p.refsAllVerified = (p.refs || []).every((r) => ['both', 'current'].includes(r._level));
  });
  if (bad.length) { console.error('PROCEDURES GUARD FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
  return rows;
})();
wr('assets/js/procedures-extra.js', 'window.PROC_EXTRA = ' + JSON.stringify(procExtra).replace(/</g, '\\u003c') + ';\n');
console.log('procedures:', procBase, 'أساسية +', procExtra.length, 'إضافية');

/* صفوف جدول «الأوراق والرسوم» للإجراءات الجديدة — اللي مش متأكد منه بيتعلَّم «مستني مصدر» */
const procPapersExtra = procExtra.map((p) => {
  const pp = p.papers || {};
  const row = { proc: p.id, papersUnknown: !(p.docs || []).length };
  row.to = pp.to ? { t: pp.to.t, refs: pp.to.refs || [] } : { unknown: true, why: 'محتاج مصدر للجهة المقدَّم إليها' };
  row.fee = pp.fee ? { t: pp.fee.t, refs: pp.fee.refs || [] } : { unknown: true, why: 'محتاج مصدر للرسم المقرر' };
  return row;
});
wr('assets/js/procedures-papers-extra.js', 'window.PROC_PAPERS_EXTRA = ' + JSON.stringify(procPapersExtra).replace(/</g, '\\u003c') + ';\n');
console.log('papers rows:', procPapersExtra.length, '| to unknown:', procPapersExtra.filter((r) => r.to.unknown).length, '| fee unknown:', procPapersExtra.filter((r) => r.fee.unknown).length);

/* حالة مراجع كل إجراء (الأساسية والإضافية): كل مرجع بمستواه، وأي قانون ملغى يفشل البناء */
{
  const badRefs = [];
  const status = {};
  const LIBW2 = {};
  try { new Function('window', fs.readFileSync(path.join(ROOT, 'assets', 'js', 'library.js'), 'utf8'))(LIBW2); } catch (e) {}
  const baseProcs = (LIBW2.LIBRARY && LIBW2.LIBRARY.procedures) || [];
  const all = baseProcs.concat(procExtra);
  all.forEach((p) => {
    const rows = (p.refs || []).map((r) => {
      const law = laws.find((l) => l.id === r.doc);
      if (!law) { badRefs.push(p.id + ': قانون غير موجود ' + r.doc); return null; }
      const art = (law.articles || []).find((a) => a.n === r.art);
      if (!art) { badRefs.push(p.id + ': مادة غير موجودة ' + r.doc + ' م ' + r.art); return null; }
      if (/ملغى/.test(law.meta.status || '')) badRefs.push(p.id + ': مرجع لقانون ملغى ' + r.doc + ' م ' + r.art);
      let pend = null;
      if (/مؤجل|لم يصبح ساري|لم يصبح سار/.test(law.meta.status || '')) {
        /* الساري الآن: قانون حالته «ساري» وموضوعه نفسه (أول كلمات العنوان متطابقة) */
        const key = (law.meta.title || '').split('—')[0].trim().split(/\s+/).slice(0, 3).join(' ');
        const alt = laws.find((l) => l.id !== law.id && /ساري/.test((l.meta && l.meta.status) || '') && key && (l.meta.title || '').indexOf(key) === 0);
        pend = { id: r.doc, title: law.meta.title || '', status: law.meta.status || '',
                 inForceId: alt ? alt.id : '', inForceTitle: alt ? (alt.meta.title || '') : '', inForceStatus: alt ? (alt.meta.status || '') : '' };
      }
      return { doc: r.doc, art: r.art, level: art.level, pending: pend };
    }).filter(Boolean);
    const pend = [];
    rows.forEach((r) => { if (r.pending && !pend.some((x) => x.id === r.pending.id)) pend.push(r.pending); });
    status[p.id] = { refs: rows, pending: pend, allVerified: rows.length > 0 && rows.every((r) => ['both', 'current'].includes(r.level)) };
  });
  if (badRefs.length) { console.error('PROCEDURE REFS GUARD FAILED:\n  ' + badRefs.join('\n  ')); process.exit(1); }
  wr('assets/js/procedures-refs-status.js', 'window.PROC_REFS_STATUS = ' + JSON.stringify(status).replace(/</g, '\\u003c') + ';\n');
  const unv = Object.keys(status).filter((k) => !status[k].allVerified);
  console.log('procedure refs status:', Object.keys(status).length, 'إجراء | غير مكتمل التحقق:', unv.length, unv.join(', '));
  const pendNoAlt = [];
  Object.keys(status).forEach((k) => (status[k].pending || []).forEach((x) => { if (!x.inForceTitle) pendNoAlt.push(k + ' -> ' + x.id); }));
  if (pendNoAlt.length) { console.error('PENDING-LAW GUARD FAILED: قانون مؤجل من غير ذكر الساري الآن:\n  ' + pendNoAlt.join('\n  ')); process.exit(1); }
  const pendIds = Object.keys(status).filter((k) => (status[k].pending || []).length);
  const pendLaws = {};
  pendIds.forEach((k) => status[k].pending.forEach((x) => { pendLaws[x.id] = x.status; }));
  console.log('procedures on postponed laws:', pendIds.length, pendIds.join(', '));
  Object.keys(pendLaws).forEach((k) => console.log('   postponed law:', k, '|', pendLaws[k]));
  Object.keys(status).forEach((k) => (status[k].pending || []).forEach((x) => { if (x.inForceTitle) console.log('   in force now for', x.id, '->', x.inForceTitle); }));
  const appSrc = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'app.js'), 'utf8');
  if (pendIds.length && !/proc-pending/.test(appSrc)) { console.error('PENDING-LAW GUARD FAILED: مفيش تنبيه في الكارت للإجراءات المبنية على قانون مؤجل'); process.exit(1); }
  if (pendIds.length && !/proc-pending-notice/.test(fs.readFileSync(path.join(ROOT, 'procedures.html'), 'utf8'))) { console.error('PENDING-LAW GUARD FAILED: مفيش تنبيه في أول قسم الإجراءات'); process.exit(1); }
}
wr('assets/js/laws-data.js',

  'window.LAW_DATA = window.LAW_DATA || {};\n' +
  ids.map((id) => "window.LAW_DATA[" + JSON.stringify(id) + "] = " + JSON.stringify(lawData[id]) + ";").join('\n') + '\n' +
  '(function () {\n' +
  '  var docs = window.LIBRARY && window.LIBRARY.documents;\n' +
  '  if (!docs) return;\n' +
  '  var add = ' + JSON.stringify(docEntries) + ';\n' +
  '  add.forEach(function (d) {\n' +
  '    var i = -1;\n' +
  '    for (var k = 0; k < docs.length; k++) { if (docs[k].id === d.id) { i = k; break; } }\n' +
  '    if (i >= 0) docs[i] = Object.assign({}, docs[i], d); else docs.push(d);\n' +
  '  });\n' +
  '})();\n'
);

/* ---------- assets/js/edits.js — تعديلات صفحة الإدارة ---------- */
/* الملف ده هو اللي بيتنشر على الموقع: بيطبق التعديلات فوق بيانات المكتبة وقت التحميل */
const editsForWeb = { version: 1, generated_at: updated, laws: (EDITS.laws || {}) };
wr('assets/js/edits.js',

  'window.LAW_EDITS = ' + JSON.stringify(editsForWeb) + ';\n' +
  '(function () {\n' +
  '  var E = window.LAW_EDITS, D = window.LAW_DATA;\n' +
  '  if (!E || !E.laws || !D) return;\n' +
  '  Object.keys(E.laws).forEach(function (id) {\n' +
  '    var law = D[id]; if (!law) return;\n' +
  '    var patch = E.laws[id] || {};\n' +
  '    var byKey = {};\n' +
  '    (law.articles || []).forEach(function (row) { byKey[(row[5] && String(row[5]) !== \'0\') ? String(row[5]) : String(row[0])] = row; });\n' +
  '    Object.keys(patch.articles || {}).forEach(function (k) {\n' +
  '      var row = byKey[k]; if (!row) return;\n' +
  '      var p = patch.articles[k];\n' +
  '      if (typeof p.text === \'string\') row[1] = p.text;\n' +
  '      if (typeof p.level === \'string\') row[3] = p.level;\n' +
  '      if (typeof p.note === \'string\') row[2] = p.note;\n' +
  '    });\n' +
  '    (patch.added || []).forEach(function (a) {\n' +
  '      if (!a || a.n == null) return;\n' +
  '      law.articles.push([a.n, a.text || \'\', a.note || \'\', a.level || \'current\', 1, a.aid || 0, 0, a.label || \'\']);\n' +
  '    });\n' +
  '    law.articles.sort(function (a, b) { return a[0] - b[0]; });\n' +
  '    law.explain = law.explain || {};\n' +
  '    Object.keys(patch.summaries || {}).forEach(function (k) { law.explain[k] = patch.summaries[k]; });\n' +
  '    law.flags = law.flags || {};\n' +
  '    Object.keys(patch.flags || {}).forEach(function (k) { law.flags[k] = patch.flags[k]; });\n' +
  '  });\n' +
  '})();\n');

/* ---------- CSS + خطوط ---------- */
let css = rd('assets/css/style.css');
const fontDir = path.join(ROOT, 'assets/fonts');
const used = new Set();
css = css.replace(/url\('\.\.\/fonts\/([^']+)'\)/g, (all, file) => {
  used.add(file);
  return "url('data:font/woff;base64," + fs.readFileSync(path.join(fontDir, file)).toString('base64') + "')";
});
css += `
/* ---- نسخة أوفلاين ---- */
.off-card{background:#fff;border:1px solid rgba(20,40,35,.12);border-radius:14px;padding:14px 15px;margin:0 0 12px}
.off-card h2{font-size:16px;margin:0 0 6px}
.off-input{width:100%;padding:10px;margin:6px 0 8px;border:1px solid rgba(20,40,35,.18);border-radius:10px;font-size:16px;font-family:inherit}
.off-row{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(20,40,35,.07);font-size:14px}
.off-num{width:70px;padding:7px 6px;border:1px solid rgba(20,40,35,.18);border-radius:9px;font-size:15px;font-family:inherit;text-align:center}
.off-h3{font-size:13.5px;margin:12px 0 4px;color:#6b6b62;font-weight:600}
.off-btn{width:100%;padding:11px;border:0;border-radius:10px;background:#0d4a41;color:#f6f1e3;font-family:inherit;font-weight:600;font-size:15px;cursor:pointer}
.off-note{font-size:12px;color:#6b6b62;margin:8px 0 0}
.off-q{margin:6px 0;border-bottom:1px solid rgba(20,40,35,.08);padding-bottom:6px}
.off-q summary{cursor:pointer;font-size:13.5px;line-height:1.8}
.off-q p{margin:6px 0 0;font-size:13px;color:#3a3a34}
.offline-bar{position:sticky;top:0;z-index:50;background:#0d4a41;color:#f6f1e3;padding:9px 0}
.offline-bar .wrap{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.offline-bar__brand{font-family:'Kufi',sans-serif;font-size:14.5px;font-weight:600;white-space:nowrap}
.offline-bar form{flex:1 1 150px;min-width:0;display:flex;gap:7px;margin:0}
.offline-bar input{flex:1;min-width:0;padding:8px 11px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.10);color:#fff;font-family:'SansA',sans-serif;font-size:13.5px}
.offline-bar input::placeholder{color:rgba(255,255,255,.6)}
.offline-bar button{padding:8px 13px;border-radius:9px;border:0;background:#d9b25f;color:#1c1a16;font-family:'SansA',sans-serif;font-weight:600;font-size:13px;cursor:pointer;white-space:nowrap}
.offline-date{font-family:'SansA',sans-serif;font-size:11.5px;color:rgba(246,241,227,.72);white-space:nowrap}
@media (max-width:560px){
  .offline-bar__brand{font-size:13px}
  .offline-date{font-size:10.5px}
  .doc-meta{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media print{
  .offline-bar{display:none!important}
  .print-foot{position:fixed;bottom:6mm;left:0;right:0;text-align:center;font-family:'SansA',sans-serif;font-size:9pt;color:#6b6357}
  .doc-head{border:0;padding-bottom:4mm}
  .doc-meta{font-size:9pt}
  .article__verified{font-size:9pt}
}
`;


/* ---------- أقسام القائمة الجانبية: مولّدة من الصفحات نفسها ---------- */
try {
  execFileSync('python3', [path.join(ROOT, 'build', 'make_nav_sections.py')], { stdio: 'inherit' });
} catch (e) {
  console.warn('nav sections: تعذّر التوليد، هستخدم الملف الموجود');
}

/* ---------- manifest + service worker ---------- */
/* صفحة الإدارة خاصة: مش بتتنزّل مع التطبيق ومش بتتخزن أوفلاين */
const PRIVATE_FILES = ['admin.html', 'admin.js', 'admin.css', 'admin-core.js', 'guide.html', '_frame.html', 'jard.html', 'audit.html'];
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const rel = path.relative(ROOT, path.join(dir, e.name)).split(path.sep).join('/');
    if (e.isDirectory()) {
      if (['build', 'offline', 'content'].includes(e.name)) continue;
      walk(path.join(dir, e.name));
    } else if (/\.(html|css|js|woff|png|webmanifest)$/.test(e.name) && e.name !== 'sw.js' && e.name[0] !== '_' && !PRIVATE_FILES.includes(e.name) && e.name !== 'principles-data.js') {
      files.push(rel);
    }
  }
})(ROOT);
files.sort();

wr('manifest.webmanifest', JSON.stringify({
  name: 'المكتبة القانونية المصرية',
  short_name: 'المكتبة القانونية',
  description: 'مكتبة قانونية مصرية — النصوص الكاملة مع البحث والشرح',
  lang: 'ar',
  dir: 'rtl',
  start_url: './index.html',
  scope: './',
  display: 'standalone',
  orientation: 'portrait-primary',
  background_color: '#fbf8f1',
  theme_color: '#0d4a41',
  icons: [
    { src: 'assets/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'assets/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'assets/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}, null, 2));

const hash = crypto.createHash('sha1');
files.concat(['manifest.webmanifest']).forEach((f) => {
  try { hash.update(f + ':' + fs.readFileSync(path.join(ROOT, f))); } catch (e) {}
});
const VERSION = hash.digest('hex').slice(0, 10);
const precache = ['manifest.webmanifest'].concat(files).map((f) => './' + f);

wr('sw.js', `/* كاش أوفلاين للمكتبة */
const CACHE = 'legal-library-${VERSION}';
const ASSETS = ${JSON.stringify(precache, null, 2)};

function grab(cache, url, tries) {
  var attempt = cache.add(url);
  var timeout = new Promise((res, rej) => setTimeout(() => rej(new Error('timeout')), 25000));
  return Promise.race([attempt, timeout]).catch(() => {
    if (tries <= 1) { console.warn('precache: ' + url + ' لم يُخزَّن'); return null; }
    return new Promise((res) => setTimeout(res, 1200)).then(() => grab(cache, url, tries - 1));
  });
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => grab(c, u, 3))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

/* الشبكة أولًا دائمًا: الصفحات والملفات بتتطلب من غير كاش HTTP،
   والكاش بيبقى للاحتياطي وقت انقطاع الشبكة بس. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  /* ملفات الصيغ (Word/PDF): المخزّن على الجهاز الأول قبل الشبكة، عشان تشتغل أوفلاين. */
  if (/[/]files[/][^/]+[.](docx|pdf)$/i.test(req.url)) {
    e.respondWith(
      caches.open('ll-forms').then((c) => c.match(req, { ignoreSearch: true })).then((hit) => {
        if (hit) return hit;
        return fetch(req, { cache: 'no-store' }).then((res) => {
          const copy = res.clone();
          caches.open('ll-forms').then((c) => c.put(req, copy)).catch(() => {});
          return res;
        }).catch(() => new Response('الملف ده مش متخزن على جهازك، محتاج نت مرة واحدة.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        }));
      })
    );
    return;
  }

  const fresh = { cache: req.mode === 'navigate' ? 'no-store' : 'no-cache' };
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, fresh).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    fetch(req, fresh).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
`);

/* ---------- نسخ أرقام على ملفات التصميم والسكربتات ---------- */
/* عشان أي تعديل جديد يتحمّل فورًا، ومفيش كاش قديم يفضل شغال */
const PUBLIC_HTML = fs.readdirSync(ROOT)
  .filter((f) => f.endsWith('.html') && !f.startsWith('_') && !PRIVATE_FILES.includes(f) && fs.statSync(path.join(ROOT, f)).isFile());
PUBLIC_HTML.forEach((f) => {
  const full = path.join(ROOT, f);
  let before = fs.readFileSync(full, 'utf8');
  if (!/assets\/js\/docs\.js/.test(before) && /<script src="assets\/js\/app\.js/.test(before)) {
    before = before.replace(/(\s*)(<script src="assets\/js\/app\.js)/, '$1<script src="assets/js/docs.js"></script>$1$2');
    fs.writeFileSync(full, before);
  }
  if (!/assets\/js\/nav-sections\.js/.test(before) && /<script src="assets\/js\/app\.js/.test(before)) {
    before = before.replace(/(\s*)(<script src="assets\/js\/app\.js)/, '$1<script src="assets/js/nav-sections.js"></script>$1$2');
    fs.writeFileSync(full, before);
  }
  const after = before.replace(/(assets\/(?:css|js)\/[\w.-]+\.(?:css|js))(?:\?v=[0-9a-z]+)?/g,
    (m, asset) => asset + '?v=' + VERSION);
  if (after !== before) fs.writeFileSync(full, after);
});

wr('assets/js/pwa.js', `/* تسجيل العمل أوفلاين والتثبيت على الشاشة الرئيسية
   وكمان تحديث الصفحة المفتوحة أول ما تتنصب نسخة جديدة من الـservice worker. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;

  var reloading = false;
  var hadController = !!navigator.serviceWorker.controller;

  function showBanner(worker) {
    if (document.getElementById('sw-update-banner')) return;
    var bar = document.createElement('div');
    bar.id = 'sw-update-banner';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;inset-inline:0;bottom:0;z-index:9999;background:#0f3d2e;color:#fff;' +
      'font:600 15px/1.5 system-ui,sans-serif;padding:12px 16px;text-align:center;box-shadow:0 -2px 12px rgba(0,0,0,.25)';
    bar.textContent = 'فيه تحديث جديد للمكتبة — اضغط للتحديث';
    bar.addEventListener('click', function () {
      if (worker) { try { worker.postMessage('SKIP_WAITING'); } catch (err) {} }
      reloading = false;
      location.reload();
    });
    document.body.appendChild(bar);
  }

  /* أول ما ياخد الـservice worker الجديد السيطرة على صفحة كانت مفتوحة بنسخة قديمة،
     الصفحة بتتحدث لوحدها مرة واحدة. أول تثبيت (صفحة ملهاش controller) مش محتاج تحديث. */
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController) { hadController = true; return; }
    if (reloading) return;
    reloading = true;
    location.reload();
  });

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      if (reg.waiting && navigator.serviceWorker.controller) showBanner(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) showBanner(nw);
        });
      });
      try { reg.update(); } catch (err) {}
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') { try { reg.update(); } catch (err) {} }
      });
    }).catch(function () {});
  });
})();
`);

/* مصدر واحد لتسميات مستويات التحقق: الموقع والأوفلاين بياخدوا منها */
const LEVEL_NAMES = { both: 'مقابَل على نسخ منشورة — لا فروق في المتن', current: 'نسخة واحدة', check: 'تحتاج مراجعة', auto: 'مطابقة نصية — تحتاج مراجعة' };
if (!process.argv.includes('--skip-offline')) {
/* ---------- الملف الواحد ---------- */
const offlineLaws = laws.map((c) => {
  const m = c.meta, src = m.sources || [];
  return {
    id: c.id,
    title: m.title || c.doc.title,
    subtitle: c.doc.subtitle || '',
    catName: catName[c.doc.cat] || 'تشريع',
    version: m.version || '',
    status: m.status || '',
    retrieved: m.retrieved || '',
    sources: src.map((s) => s.label),
    method: m.method || '',
    levels: m.levels || {},
    repRanges: (m.repealed || []).map((r) => ({ f: r.from, t: r.to, n: r.note || '' })),
    arts: c.articles.map((a) => ({
      n: a.n, t: a.text, nt: a.note || '', lv: a.level || 'current', id: a.aid || 'a' + a.n, dup: a.dup ? 1 : 0, lb: a.label || '',
      ex: (c.summaries || {})[String(a.aid || '')] || (c.summaries || {})[String(a.n)] || '', fl: (c.flags || {})[String(a.aid || '')] || (c.flags || {})[String(a.n)] || ''
    })),
    exCount: Object.keys(c.summaries || {}).length,
    flCount: Object.keys(c.flags || {}).length,
    rep: (c.repealed || []).map((r) => ({ n: r.n, t: r.text || '', nt: r.note || '', id: r.aid || ('r' + r.n), lb: r.label || '' }))
  };
});
offlineLaws.sort((a, b) => a.title.localeCompare(b.title, 'ar'));

const shell = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>المكتبة القانونية المصرية — نسخة أوفلاين</title>
<meta name="theme-color" content="#0d4a41">
<meta name="description" content="نسخة أوفلاين من المكتبة القانونية المصرية — المحتوى بتاريخ ${buildDateAr}">
<style>
__CSS__
</style>
</head>
<body>
<div class="offline-bar">
  <div class="wrap">
    <span class="offline-bar__brand">المكتبة القانونية المصرية</span>
    <form id="q-form" role="search">
      <input id="q" type="text" inputmode="search" placeholder="ابحث باسم قانون أو رقم مادة أو كلمة…" aria-label="بحث">
      <button type="submit">ابحث</button>
    </form>
    <span class="offline-date">المحتوى بتاريخ ${buildDateAr} · نسخة أوفلاين</span>
  </div>
</div>
<div id="app"></div>
<div class="print-foot" id="print-foot"></div>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-bottom" style="margin-top:0;border-top:0;padding-top:0">
      <span>نسخة أوفلاين — المحتوى بتاريخ ${buildDateAr} — كل النصوص جوه الملف ده، والبحث شغال من غير إنترنت.</span>
      <span>مبادئ النقض الرسمية على موقع محكمة النقض (cc.gov.eg) — الوصول ليها باشتراك، ومش محفوظة في الملف ده.</span>
      <span>تصميم وتطوير: عبد الرحيم البدري · <span dir="ltr">Abdalrhym Albadry</span></span>
    </div>
  </div>
</footer>
<script>window.__LIB__ = {"laws": __DATA__, "forms": __FORMS__, "intl": __INTL__, "bank": __BANK__, "dir": __DIR__, "glossary": __GLOSSARY__, "updated": ${JSON.stringify(buildDateAr)}};</script>
<script>
__ENGINE__
__MORATH_FIELDS__
__GLOSSARY_UI__
</script>
<script>
__READER__
</script>
</body>
</html>
`;

// بيانات الصيغ والصكوك وبنك الأسئلة للملف الأوفلاين
let offForms = [];
try {
  /* المصدر الكامل للصيغ: forms-data.js (٢٨ صيغة)، لا القائمة المختصرة في library.js */
  const fsrc = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'forms-data.js'), 'utf8')
    .replace('window.FORMS = ', '').replace(/;\s*$/, '');
  offForms = JSON.parse(fsrc);
} catch (e) {
  try {
    const lib = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'library.js'), 'utf8');
    const m = lib.match(/L\.forms\s*=\s*(\[[\s\S]*?\n  \];)/);
    if (m) offForms = JSON.parse(JSON.stringify(new Function('return ' + m[1].replace(/;\s*$/, ''))()));
  } catch (e2) { console.warn('offline forms: skipped', e2.message); }
}
let offIntl = { instruments: [], egyptian_rules: [] };
try { offIntl = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'international.json'), 'utf8')); } catch (e) {}
let offBank = {};
try {
  const raw = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'questions-bank.js'), 'utf8')
    .replace('window.QBANK = ', '').replace(/;\s*$/, '');
  const q = JSON.parse(raw);
  Object.keys(q.laws).forEach((id) => {
    offBank[id] = {
      title: q.laws[id].law_title,
      qs: q.laws[id].questions.map((x) => [x.article, x.article_label || '', x.kind, x.q, x.answer])
    };
  });
} catch (e) { console.warn('offline bank: skipped', e.message); }

const out = shell.replace('__CSS__', css)
  .replace('__DATA__', JSON.stringify(offlineLaws))
  .replace('__FORMS__', JSON.stringify(offForms))
  .replace('__INTL__', JSON.stringify(offIntl))
  .replace('__BANK__', JSON.stringify(offBank))
  .replace('__GLOSSARY__', () => JSON.stringify(glossary).replace(/</g, '\\u003c'))
  .replace('__GLOSSARY_UI__', () => rd('assets/js/glossary.js'))
  .replace('__DIR__', () => JSON.stringify(dirObj || {}).replace(/</g, '\\u003c'))
  .replace('__READER__', () => rd('build/reader.js').replace('__LEVEL_LABELS__', JSON.stringify(LEVEL_NAMES)))
  .replace('__ENGINE__', () => rd('assets/js/morath-engine.js'))
  .replace('__MORATH_FIELDS__', () => rd('assets/js/morath-fields.js'));
const outName = 'library-offline.html';
/* النسخة الأوفلاين مش بتتنشر: بتتولّد برة مجلد النشر وبس لما الفلاج يتشغّل. */
const OFFLINE_DIR = process.env.OFFLINE_OUT || path.join(ROOT, '..', 'build-out');
if (process.env.BUILD_OFFLINE === '1') {
  fs.mkdirSync(OFFLINE_DIR, { recursive: true });
  fs.writeFileSync(path.join(OFFLINE_DIR, outName), out);
  console.log('offline bundle (خارج مجلد النشر):', path.join(OFFLINE_DIR, outName), Math.round(Buffer.byteLength(out) / 1024) + ' KB');
} else {
  console.log('offline bundle: متولّدش — النسخة الأوفلاين بتنزل لما المكتبة تخلص (لو محتاجها للاختبار: BUILD_OFFLINE=1)');
}
/* حارس: كل شارة مادة في الأوفلاين لازم تطابق شارة الموقع — بنشغّل الدالتين الحقيقيتين من الملفين */
{
  const bad = [];
  const appSrc = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'app.js'), 'utf8');
  const rdSrc = fs.readFileSync(path.join(ROOT, 'build', 'reader.js'), 'utf8');
  const mApp = appSrc.match(/function levelLabel\(d, lv\) \{([\s\S]*?)\n  \}/);
  const mRd = rdSrc.match(/function levelLabel\(l, lv\) \{([\s\S]*?)\n  \}/);
  if (!mApp) bad.push('app.js: levelLabel() not found (guard cannot run)');
  if (!mRd) bad.push('reader.js: levelLabel() not found (guard cannot run)');
  if (bad.length) { console.error('LEVEL LABEL GUARD FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
  const siteFn = new Function('d', 'lv', mApp[1]);
  const offFn = new Function('LV', 'l', 'lv', mRd[1]);
  const LV = LEVEL_NAMES;
  let same = 0; const diff = {};
  laws.forEach((c) => {
    const doc = { meta: { levels: (c.meta && c.meta.levels) || {} } };
    const law = { levels: (c.meta && c.meta.levels) || {} };
    const seen = new Set();
    (c.articles || []).forEach((a) => { seen.add(a.level || 'current'); });
    (c.repealed || []).forEach(() => { seen.add('repealed'); });
    ['both', 'current', 'auto', 'check', 'repealed'].forEach((lv) => seen.add(lv));
    seen.forEach((lv) => {
      const a = siteFn(doc, lv), b = offFn(LV, law, lv);
      if (a === b) same++;
      else { diff[c.id + ':' + lv] = a + ' ≠ ' + b; }
    });
  });
  Object.keys(diff).forEach((k) => bad.push(k + ' → ' + diff[k]));
  ['مصدران', 'تشابه آلي — يحتاج مراجعة'].forEach((legacy) => { if (out.includes(legacy)) bad.push('legacy label in offline: ' + legacy); });
  const order = rdSrc.indexOf("levelLabel(l, 'both')") < rdSrc.indexOf("levelLabel(l, 'current')")
    && rdSrc.indexOf("levelLabel(l, 'current')") < rdSrc.indexOf("levelLabel(l, 'auto')")
    && rdSrc.indexOf("levelLabel(l, 'auto')") < rdSrc.indexOf("levelLabel(l, 'check')");
  if (!order) bad.push('offline summary order != site cards order (both, current, auto, check)');
  if (bad.length) { console.error('LEVEL LABEL GUARD FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('level-label guard: ok (' + same + ' label cases match site, 0 differ, ' + Object.keys(diff).length + ' laws-keys differing)');
}
}

console.log('laws:', laws.length,
  '| articles:', laws.reduce((t, l) => t + l.articles.length, 0),
  '| repealed (بنصها):', laws.reduce((t, l) => t + (l.repealed || []).length, 0),
  '| repealed (إلغاء جماعي بنطاق):', laws.reduce((t, l) => {
    const saved = new Set((l.repealed || []).map((r) => String(r.n)));
    let extra = 0;
    (l.meta && l.meta.repealedRanges || []).forEach((rg) => {
      const f = Number(rg.from), t2 = Number(rg.to);
      if (!Number.isFinite(f) || !Number.isFinite(t2)) return;
      for (let i = f; i <= t2; i++) if (!saved.has(String(i))) extra++;
    });
    return t + extra;
  }, 0),
  '| content date:', updated);
if (editStats.laws) console.log('edits:', editStats.laws, 'laws |', editStats.rows, 'rows |', editStats.added, 'added |', editStats.summaries, 'summaries');





/* ---------- بنك الأسئلة: من مجلد دفعات، ويُجمع لكل قانون ---------- */
const qdir = path.join(ROOT, 'content', 'questions');
if (fs.existsSync(qdir)) {
  const files = [];
  const walk = (dir) => {
    fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (e.name.endsWith('.json') && e.name !== '_index.json') files.push(full);
    });
  };
  walk(qdir);
  const byLaw = {};
  const seenIds = new Set();
  let dupes = 0;
  files.forEach((f) => {
    let pack;
    try { pack = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.warn('questions: bad file', f); return; }
    const lawId = pack.law || (pack.questions && pack.questions[0] && pack.questions[0].doc);
    if (!lawId || !Array.isArray(pack.questions)) return;
    const entry = byLaw[lawId] || (byLaw[lawId] = {
      law: lawId,
      law_title: pack.law_title || lawId,
      law_status: pack.law_status || '',
      law_version: pack.law_version || '',
      law_source: pack.law_source || null,
      branch: pack.branch || '',
      kind_labels: pack.kind_labels || {},
      questions: [],
    });
    pack.questions.forEach((q) => {
      const id = q.id || (lawId + '-a' + q.article + '-' + q.kind + '-' + entry.questions.length);
      if (seenIds.has(id)) { dupes++; return; }
      seenIds.add(id);
      entry.questions.push(Object.assign({}, q, { id }));
    });
  });
  // قاعدة الدمج: حيث توجد أسئلة أساسية لمادة، تُسقط أسئلة التغطية لتلك المادة نفسها
  let pruned = 0;
  Object.keys(byLaw).forEach((id) => {
    const e = byLaw[id];
    const coreArts = new Set();
    e.questions.forEach((q) => { if ((q.tier || 'core') !== 'coverage' && q.article != null) coreArts.add(q.article); });
    const before = e.questions.length;
    e.questions = e.questions.filter((q) => (q.tier || 'core') !== 'coverage' || q.article == null || !coreArts.has(q.article));
    pruned += before - e.questions.length;
  });
  if (pruned) console.log('questions: coverage entries dropped where a core set exists:', pruned);
  const lawIds = Object.keys(byLaw).sort();
  const lawsQ = {};
  let totalQ = 0;
  const indexLaws = lawIds.map((id) => {
    const e = byLaw[id];
    const counts = { total: e.questions.length, direct: 0, application: 0, breakdown: 0, articles: 0 };
    const arts = new Set();
    e.questions.forEach((q) => {
      if (counts[q.kind] != null) counts[q.kind]++;
      if (q.article != null) arts.add(q.article);
    });
    counts.articles = arts.size;
    totalQ += counts.total;
    lawsQ[id] = { law: id, law_title: e.law_title, law_status: e.law_status, law_version: e.law_version,
                  law_source: e.law_source, branch: e.branch, kind_labels: e.kind_labels, questions: e.questions, counts };
    return { law: id, title: e.law_title, branch: e.branch, counts };
  });
  /* مفيش مستوى تحقق مخزّن في بنك الأسئلة: المستوى بيتقرأ من laws-data.js وقت العرض */
  Object.keys(lawsQ).forEach((id) => (lawsQ[id].questions || []).forEach((q) => { if (q && 'article_level' in q) delete q.article_level; }));
  const qindex = { schema_version: 3, generated: new Date().toISOString().slice(0, 10), total_questions: totalQ, laws: indexLaws, files: files.length, duplicates_skipped: dupes };
  wr('assets/js/questions-bank.js', 'window.QBANK = ' + JSON.stringify({ index: qindex, laws: lawsQ }) + ';\n');
  console.log('questions:', totalQ, 'in', lawIds.length, 'laws from', files.length, 'files | dupes skipped:', dupes);
}
/* ---------- توحيد أسماء مستويات التحقق ---------- */
laws.forEach((c) => {
  const lv = (c.meta && c.meta.levels) || {};
  Object.keys(lv).forEach((k) => {
    if (typeof lv[k] === 'string' && /مصدر|تشابه آلي|آلي/.test(lv[k])) lv[k] = LEVEL_NAMES[k] || 'تحتاج مراجعة';
  });
});

/* ---------- خريطة معرّفات المواد (خفيفة لكل الصفحات) ---------- */
(function aids() {
  const map = {};
  laws.forEach((c) => {
    const m = {};
    (c.articles || []).forEach((a) => { if (a.n != null) m[String(a.n)] = a.aid || ('a' + a.n); });
    (c.repealed || []).forEach((r) => { if (r.n != null && !m[String(r.n)]) m[String(r.n)] = r.aid || ('r' + r.n); });
    map[c.id] = m;
  });
  wr('assets/js/aids.js', 'window.AIDS=' + JSON.stringify(map) + ';\n');
  console.log('aids:', Object.keys(map).length, 'laws');
})();

/* ---------- فهرس عناوين المستندات وإحصاءات الصفحة الرئيسية ---------- */
(function docs() {
  const stub = {
    getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
    addEventListener: () => {}, readyState: 'complete',
    createElement: () => ({ style: {}, setAttribute() {}, appendChild() {}, classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {} }),
    body: { appendChild() {}, classList: { add() {} } }, documentElement: { classList: { add() {}, remove() {} } }
  };
  const win = {};
  ['library.js', 'references.js'].forEach((f) => {
    try { new Function('window', 'document', fs.readFileSync(path.join(ROOT, 'assets', 'js', f), 'utf8'))(win, stub); } catch (e) { console.warn('docs: ' + f + ' — ' + e.message); }
  });
  const L = win.LIBRARY || {};
  const titles = {};
  laws.forEach((c) => { titles[c.id] = { title: c.meta.title || (c.doc && c.doc.title) || c.id, cat: (c.doc && c.doc.cat) || 'laws', short: catName[(c.doc && c.doc.cat)] || 'تشريع' }; });
  const sums = (pack) => Object.keys(pack.summaries || {}).filter((k) => String(pack.summaries[k] || '').trim()).length;
  const con = laws.find((l) => l.id === 'constitution-2014');
  const questions = (() => {
    try {
      const raw = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'questions-bank.js'), 'utf8').replace('window.QBANK = ', '').replace(/;\s*$/, '');
      return JSON.parse(raw).index.total_questions || 0;
    } catch (e) { return 0; }
  })();
  const instruments = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'international.json'), 'utf8')).instruments.length; } catch (e) { return 0; } })();
  {
    const ins = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'international.json'), 'utf8')).instruments;
    const bad = ins.filter((x) => {
      const s = x.egypt_status || '';
      if (!s) return true;
      const mixed = /تصديق/.test(s) && /انضمام/.test(s);
      return mixed;
    });
    if (bad.length) { console.error('international guard: FAIL — حالة مصر لازم تكون تصديق أو انضمام بس: ' + bad.map((x) => x.id + '=' + (x.egypt_status || '∅')).join(', ')); process.exit(1); }
    console.log('international guard: ok (مفيش حالة مختلطة تصديق+انضمام، وكل أداة لها حالة)');
  }
  const calculators = (() => { try { return (fs.readFileSync(path.join(ROOT, 'calculators.html'), 'utf8').match(/<h2 class="about-h2"/g) || []).length; } catch (e) { return 0; } })();
  /* الصيغ تُحصى من مصدرها (content/forms.json) لا من قائمة library.js المختصرة */
  const formsCount = (() => {
    try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'forms.json'), 'utf8')).length; }
    catch (e) { return (L.forms || []).length; }
  })();
  const stats = {
    laws: laws.length,
    lawsActive: laws.filter((l) => /^\s*ساري/.test((l.meta && l.meta.status) || '')).length,
    lawsHistorical: laws.filter((l) => /ملغى/.test((l.meta && l.meta.status) || '')).length,
    articlesActive: laws.filter((l) => /^\s*ساري/.test((l.meta && l.meta.status) || ''))
      .reduce((t, l) => t + (l.articles || []).length, 0),
    articles: laws.reduce((t, l) => t + (l.articles || []).length, 0),
    summaries: laws.reduce((t, l) => t + sums(l), 0),
    questions: questions,
    forms: formsCount,
    caseTypes: (L.caseTypes || []).length,
    procedures: (L.procedures || []).length + procExtra.length,
    memos: (L.memos || []).length,
    books: (L.books || []).length,
    references: (win.REF_GROUPS || []).reduce((t, g) => t + (g.items || []).length, 0),
    instruments: instruments,
    calculators: calculators,
    constitution: con ? { articles: (con.articles || []).length, summaries: sums(con) } : null
  };
  wr('assets/js/docs.js', 'window.DOC_TITLES = ' + JSON.stringify(titles) + ';\nwindow.SITE_STATS = ' + JSON.stringify(stats) + ';\n');

  /* الأعداد المطبوعة في الصفحات تُكتب من البيانات، لا بالأيد، حتى لا تنحرف */
  const arDigits = (v) => String(v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
  const pageFix = (html) => html
    .replace(/(<span class="chip[^"]*">)([٠-٩]+)( صيغة<\/span>)/g, (m, a, _n, c) => a + arDigits(stats.forms) + c)
    .replace(/([٠-٩]+)( قانوناً · )([٠-٩]+)( مادة)/g, () => arDigits(stats.laws) + ' قانوناً · ' + arDigits(stats.articles) + ' مادة');
  let fixedPages = 0;
  fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).forEach((f) => {
    const p = path.join(ROOT, f);
    const before = fs.readFileSync(p, 'utf8');
    const after = pageFix(before);
    if (after !== before) { fs.writeFileSync(p, after); fixedPages++; }
  });
  if (fixedPages) console.log('page counts synced:', fixedPages);
  console.log('docs:', Object.keys(titles).length, 'titles | stats:', JSON.stringify(stats).slice(0, 120));
})();

/* ---------- موسوعة المبادئ المصنفة (تُحمّل من صفحتها وحدها، ولا تدخل كاش الأوفلاين) ---------- */
if (fs.existsSync(path.join(ROOT, 'content', 'principles.json'))) {
  const pr = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'principles.json'), 'utf8'));
  wr('assets/js/principles-data.js', 'window.PRINCIPLES = ' + JSON.stringify(pr) + ';\n');
  console.log('principles:', pr.entries.length, 'entries |', JSON.stringify(pr.counts.byCourt));
}

/* ---------- الصكوك الدولية ---------- */
if (fs.existsSync(path.join(ROOT, 'content', 'international.json'))) {
  const intl = fs.readFileSync(path.join(ROOT, 'content', 'international.json'), 'utf8');
  wr('assets/js/international-data.js', 'window.INTL = ' + intl.trim() + ';\n');
  const n = JSON.parse(intl).instruments.length;
  console.log('international:', n, 'instruments');
}

/* ---------- القضايا التطبيقية ---------- */
if (fs.existsSync(path.join(ROOT, 'content', 'studycases.json'))) {
  const sc = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'studycases.json'), 'utf8'));
  /* حارس: كل قضية تدريب مسندة لمواد موجودة ومقابَلة، ومفيش إسناد لقانون ملغى، والمعرّفات فريدة */
  {
    const bad = [], ids = new Set();
    (sc.cases || []).forEach((c) => {
      if (!c.id || ids.has(c.id)) bad.push((c.id || '?') + ': معرّف ناقص أو مكرر');
      ids.add(c.id);
      ['title', 'takyif', 'branch', 'law'].forEach((k) => { if (!c[k]) bad.push(c.id + ': ناقص ' + k); });
      if (!(c.facts || []).length) bad.push(c.id + ': مفيش وقائع');
      if (!(c.refs || []).length) bad.push(c.id + ': مفيش مواد مسندة');
      (c.refs || []).forEach((r) => {
        const law = laws.find((l) => l.id === r.doc);
        if (!law) { bad.push(c.id + ': قانون غير موجود ' + r.doc); return; }
        if (/ملغى/.test(law.meta.status || '')) bad.push(c.id + ': إسناد لقانون ملغى ' + r.doc);
        const art = (law.articles || []).find((a) => a.n === r.art);
        if (!art) { bad.push(c.id + ': مادة غير موجودة ' + r.doc + ' م ' + r.art); return; }
        if (!['both', 'current'].includes(art.level)) bad.push(c.id + ': مادة غير مقابَلة ' + r.doc + ' م ' + r.art + ' (' + art.level + ')');
      });
    });
    if (bad.length) { console.error('STUDYCASES GUARD FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
  }
  wr('assets/js/studycases-data.js', 'window.STUDY_CASES = ' + JSON.stringify(sc) + ';\n');
  const byBranch = {};
  (sc.cases || []).forEach((c) => { byBranch[c.branch] = (byBranch[c.branch] || 0) + 1; });
  console.log('studycases:', (sc.cases || []).length, '|', Object.keys(byBranch).map((b) => b + ':' + byBranch[b]).join(' '));
}

/* ---------- مترادفات البحث بالمعنى ---------- */
if (fs.existsSync(path.join(ROOT, 'content', 'synonyms.json'))) {
  const syn = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'synonyms.json'), 'utf8'));
  wr('assets/js/synonyms-data.js', 'window.SYNONYMS = ' + JSON.stringify(syn) + ';\n');
  console.log('synonyms:', Object.keys(syn.concepts || {}).length, 'concept groups');
}

/* ---------- دليل المحاكم والجهات ---------- */
/* يُبنى مرة واحدة قبل الملف الواحد، فيُكتب للصفحات ويُضمن في الملف الواحد من نفس المصدر */


if (dirObj) {
  const dir = dirObj;
  wr('assets/js/directory-data.js', 'window.DIRECTORY = ' + JSON.stringify(dir) + ';\n');
  console.log('directory:', dir.sections.reduce((t, s) => t + s.items.length, 0), 'entries in', dir.sections.length, 'sections',
    dir.notary ? ('| notary outlets: ' + dir.notary.total) : '',
    dir.notary2021 ? ('| guide 2021: ' + dir.notary2021.total) : '',
    dir.notaryPost ? ('| postal 2021: ' + dir.notaryPost.total) : '');
}

/* ---------- بنك الصيغ (ملف بيانات مستقل) ---------- */
if (fs.existsSync(path.join(ROOT, 'content', 'forms.json'))) {
  const forms = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'forms.json'), 'utf8'));
  /* حارس الصيغ: كل صيغة إما مسندة لمواد موجودة ومقابَلة، أو معلَّمة «قيد التجميع» بوضوح */
  {
    const bad = [], ids = new Set();
    forms.forEach((f) => {
      if (!f.id || ids.has(f.id)) bad.push((f.id || '?') + ': معرّف ناقص أو مكرر');
      ids.add(f.id);
      ['title', 'kind', 'branch'].forEach((k) => { if (!f[k]) bad.push(f.id + ': ناقص ' + k); });
      const refs = f.refs || [];
      if (!refs.length) {
        if (!f.pending) bad.push(f.id + ': مفيش مواد مسندة ومش معلَّمة «قيد التجميع»');
        if (!f.pendingReason) bad.push(f.id + ': ناقص سبب الانتظار');
        return;
      }
      refs.forEach((r) => {
        const law = laws.find((l) => l.id === r.doc);
        if (!law) { bad.push(f.id + ': قانون غير موجود ' + r.doc); return; }
        if (/ملغى/.test(law.meta.status || '')) bad.push(f.id + ': إسناد لقانون ملغى ' + r.doc);
        const art = (law.articles || []).find((a) => a.n === r.art);
        if (!art) { bad.push(f.id + ': مادة غير موجودة ' + r.doc + ' م ' + r.art); return; }
        if (!['both', 'current'].includes(art.level) && !f.pending) bad.push(f.id + ': مادة غير مقابَلة ' + r.doc + ' م ' + r.art + ' ومش معلَّمة «قيد التجميع»');
      });
    });
    if (bad.length) { console.error('FORMS GUARD FAILED:\n  ' + bad.join('\n  ')); process.exit(1); }
    const pend = forms.filter((f) => f.pending).length;
    console.log('forms guard: ok (' + forms.length + ' صيغة | ' + (forms.length - pend) + ' مسندة | ' + pend + ' قيد التجميع)');
  }
  wr('assets/js/forms-data.js', 'window.FORMS = ' + JSON.stringify(forms) + ';\n');
  const kinds = {};
  forms.forEach((f) => { kinds[f.kind] = (kinds[f.kind] || 0) + 1; });
  console.log('forms:', forms.length, '|', Object.keys(kinds).map((k) => k + ':' + kinds[k]).join(' '));
}

/* ---------- جدول العطلات الرسمية (ملف بيانات مستقل) ---------- */
if (fs.existsSync(path.join(ROOT, 'content', 'holidays.json'))) {
  const hol = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'holidays.json'), 'utf8'));
  wr('assets/js/holidays-data.js', 'window.HOLIDAYS = ' + JSON.stringify(hol) + ';\n');
  const yrs = Object.keys(hol.years || {});
  console.log('holidays:', yrs.map((y) => y + ':' + (hol.years[y].days || []).length).join(' '), 'days | years', yrs.join(','));
}

/* ---------- سجل القوانين ---------- */
if (fs.existsSync(path.join(ROOT, 'content', 'catalogue.json'))) {
  /* العدّادات في الكتالوج بتتحسب من العناصر نفسها، ومقارنة بعدد النصوص الكاملة في LAW_DATA */
  const cat = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'catalogue.json'), 'utf8'));
  const items = cat.items || [];
  const held = items.filter((x) => x.holds).length;
  const missing = laws.filter((l) => !items.some((x) => x.id === l.id && x.holds)).map((l) => l.id);
  if (missing.length) throw new Error('catalogue: نصوص كاملة في LAW_DATA ومش في الكتالوج: ' + missing.join(', '));
  const declared = { total: cat.total, held: cat.held };
  cat.total = items.length;
  cat.held = held;
  if (declared.total !== cat.total || declared.held !== cat.held) {
    fs.writeFileSync(path.join(ROOT, 'content', 'catalogue.json'), JSON.stringify(cat, null, 1));
    console.log('catalogue: عدّادات مصحّحة من العناصر — total', cat.total, '| held', cat.held);
  }
  wr('assets/js/catalogue-data.js', 'window.CATALOGUE = ' + JSON.stringify(cat) + ';\n');
  console.log('catalogue:', cat.total, 'entries |', cat.held, 'held | LAW_DATA:', laws.length);
}

/* ---------- تحقّق: كل رابط مادة في HTML يقابل معرّفًا موجودًا فعلًا ---------- */
(function checkAnchors() {
  const map = {};
  const vals = {};
  laws.forEach((c) => {
    const s = new Set();
    (c.articles || []).forEach((a) => { if (a.n != null) s.add(a.aid || ('a' + a.n)); });
    (c.repealed || []).forEach((r) => { if (r.n != null) s.add(r.aid || ('r' + r.n)); });
    vals[c.id] = s;
  });
  const bad = [];
  fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && f[0] !== '_').forEach((f) => {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    const re = /document\.html\?id=([^#"']+)#([^"']+)/g;
    let m;
    while ((m = re.exec(t))) {
      const law = decodeURIComponent(m[1]), frag = decodeURIComponent(m[2]);
      if (!vals[law] || !vals[law].has(frag)) bad.push(f + ' -> ' + law + '#' + frag);
    }
  });
  if (bad.length) throw new Error('article anchors that do not exist: ' + bad.slice(0, 6).join(' | '));
  console.log('anchors: all static article links resolve');
})();

/* ---------- sitemap.xml + robots.txt ---------- */
const BASE = 'https://abdalrahem22222-lang.github.io/legal-library/';
const EXCLUDE_SITEMAP = ['admin.html', 'guide.html', 'offline', '404.html'];

/* حارس المذكرات والقضايا: معرّفات فريدة، وحقول كاملة، وهيكل مش فاضي */
{
  const lib = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'library.js'), 'utf8');
  const m = lib.match(/memos:\s*\[([\s\S]*?)\n    \],/);
  if (!m) { console.error('MEMOS GUARD FAILED: مش لاقي مصفوفة المذكرات'); process.exit(1); }
  const ids = [...m[1].matchAll(/id:\s*'([^']+)'/g)].map((x) => x[1]);
  const titles = [...m[1].matchAll(/title:\s*'([^']*)'/g)].map((x) => x[1]);
  const summaries = [...m[1].matchAll(/summary:\s*'([^']*)'/g)].map((x) => x[1]);
  const blocks = [...m[1].matchAll(/blocks:\s*\[/g)].length;
  const questions = [...m[1].matchAll(/questions:\s*\[/g)].length;
  const kinds = [...m[1].matchAll(/kind:\s*'([^']+)'/g)].map((x) => x[1]);
  const bad = [];
  if (ids.length !== new Set(ids).size) bad.push('معرّفات مكررة');
  if (!ids.length) bad.push('مفيش مذكرات');
  if (titles.length !== ids.length) bad.push('عنوان ناقص');
  if (summaries.length !== ids.length) bad.push('ملخص ناقص');
  if (blocks !== ids.length) bad.push('بلوكات ناقصة');
  if (questions !== ids.length) bad.push('أسئلة ناقصة');
  if (kinds.some((k) => k !== 'memo' && k !== 'case')) bad.push('نوع غير معروف');
  if (bad.length) { console.error('MEMOS GUARD FAILED: ' + bad.join(' | ')); process.exit(1); }
  const byKind = kinds.reduce((a, k) => (a[k] = (a[k] || 0) + 1, a), {});
  console.log('memos guard: ok (' + ids.length + ' إجمالًا | مذكرات ' + (byKind.memo || 0) + ' | قضايا ' + (byKind.case || 0) + ')');
}

/* حارس صفحة الخدمات: الصفحة منشورة، ومفيش رقم تواصل ولا لينك طلب قبل ما الأرقام تتحدد */
{
  const page = path.join(ROOT, 'services.html');
  if (!fs.existsSync(page)) { console.error('SERVICES GUARD FAILED: services.html مش موجود في الشجرة'); process.exit(1); }
  const banned = [/201115858182/, /01115858182/, /\+20\s*111\s*585\s*8182/, /instapay\.me/i];
  const scan = [];
  const walk = (dir, depth) => {
    if (depth > 3) return;
    fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
      if (['node_modules', '.git', 'build', 'parked', 'offline', 'content'].includes(e.name)) return;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) return walk(full, depth + 1);
      if (!/\.(html|js|json|css|xml|txt|webmanifest)$/.test(e.name)) return;
      scan.push(full);
    });
  };
  walk(ROOT, 0);
  const hits = [];
  scan.forEach((f) => {
    const t = fs.readFileSync(f, 'utf8');
    banned.forEach((re) => { if (re.test(t)) hits.push(path.relative(ROOT, f) + ' :: ' + String(re)); });
  });
  if (hits.length) {
    console.error('CONTACT LEAK GUARD FAILED: رقم تواصل ظهر في الشجرة المنشورة:\n  ' + hits.join('\n  '));
    process.exit(1);
  }
  console.log('contact leak guard: ok (' + scan.length + ' ملف منشور مفيهوش رقم تواصل)');
}
/* حارس المبادئ: مفيش أعداد مكتوبة بالإيد في صفحات المبادئ، والعدد لازم يطلع من البيانات */
{
  const bad = [];
  ['principles.html', 'principles-archive.html'].forEach((f) => {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (/(?<![٠-٩])٤٩٥(?![٠-٩])/.test(t) || /(?<![٠-٩])٩٧(?![٠-٩])/.test(t)) bad.push(f + ': عدد مكتوب بالإيد');
  });
  if (bad.length) { console.error('PRINCIPLES GUARD FAILED: ' + bad.join(' | ')); process.exit(1); }
  console.log('principles guard: ok (الأعداد من البيانات)');
}
/* حارس حاسبة الرسوم: كل رقم في الحاسبة لازم يطابق نص المادة المنشورة (١ و٣ و٤ و٩ من ٩٠/١٩٤٤) */
{
  const out = execFileSync('python3', [path.join(ROOT, 'build', 'check_fee_constants.py')], { encoding: 'utf8' });
  process.stdout.write(out);
}
const sitemapPages = PUBLIC_HTML.filter((f) => !EXCLUDE_SITEMAP.includes(f) && f !== 'document.html' && fs.existsSync(path.join(ROOT, f)));
const lawIds = laws.map((l) => l.id);
const urls = [];
sitemapPages.forEach((f) => urls.push({ loc: BASE + f, pri: f === 'index.html' ? '1.0' : '0.8' }));
lawIds.forEach((id) => {
  urls.push({ loc: BASE + 'document.html?id=' + encodeURIComponent(id), pri: '0.9' });
  urls.push({ loc: BASE + 'summaries.html?law=' + encodeURIComponent(id), pri: '0.7' });
});
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => '  <url>\n    <loc>' + u.loc.replace(/&/g, '&amp;') + '</loc>\n' +
    '    <lastmod>' + updatedIso + '</lastmod>\n    <priority>' + u.pri + '</priority>\n  </url>').join('\n') +
  '\n</urlset>\n';
const sitemapMissing = urls
  .map((u) => u.loc.replace(BASE, '').split('?')[0])
  .filter((rel) => rel && !fs.existsSync(path.join(ROOT, rel)));
if (sitemapMissing.length) throw new Error('sitemap: missing files -> ' + sitemapMissing.join(', '));
wr('sitemap.xml', sitemap);
wr('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /guide.html\n\nSitemap: ' + BASE + 'sitemap.xml\n');
console.log('sitemap:', urls.length, 'urls | robots.txt written');


/* ---------- توحيد كل أعداد الموقع من البيانات ---------- */
(function syncCounts() {
  const AR = '٠١٢٣٤٥٦٧٨٩';
  const ar = (n) => String(n).replace(/[0-9]/g, (d) => AR[+d]);
  /* عدّاد مش معرّف مايتكتبش في صفحة أبدًا: كان بيطلع «undefined» في العنوان والشريط */
  const num = (n, what) => {
    if (typeof n !== 'number' || !Number.isFinite(n)) throw new Error('عدّاد غير معرّف («' + what + '») — وقف البناء');
    return ar(n);
  };
  const WORDS = ['صفر','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة',
                 'أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر',
                 'ثمانية عشر','تسعة عشر','عشرون'];
  const spelled = (n) => WORDS[n] || ar(n);
  const counts = {
    laws: laws.length,
    lawsActive: laws.filter((l) => /^\s*ساري/.test((l.meta && l.meta.status) || '')).length,
    articlesActive: laws.filter((l) => /^\s*ساري/.test((l.meta && l.meta.status) || ''))
      .reduce((t, l) => t + (l.articles || []).length, 0),
    summariesActive: laws.filter((l) => /^\s*ساري/.test((l.meta && l.meta.status) || ''))
      .reduce((t, l) => t + Object.keys(l.summaries || {}).length, 0),
    lawsHistorical: laws.filter((l) => /ملغى/.test((l.meta && l.meta.status) || '')).length,
    articles: laws.reduce((t, l) => t + (l.articles || []).length, 0),
    summaries: laws.reduce((t, l) => t + Object.keys(l.summaries || {}).length, 0),
    questions: (() => {
      const f = path.join(ROOT, 'assets', 'js', 'questions-bank.js');
      try {
        const raw = fs.readFileSync(f, 'utf8').replace('window.QBANK = ', '').replace(/;\s*$/, '');
        return JSON.parse(raw).index.total_questions || 0;
      } catch (e) { return 0; }
    })(),
  };
  const htmls = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && !f.startsWith('_'));
  let changed = 0;
  htmls.forEach((f) => {
    const full = path.join(ROOT, f);
    let t = fs.readFileSync(full, 'utf8');
    const before = t;
    t = t.replace(/(?:[٠-٩]+|undefined)(?= قانون[اً]{1,2})/g, num(counts.lawsActive, 'القوانين السارية'));
    t = t.replace(/(?:[٠-٩]+|undefined)(?= قانون[اً]{1,2} وشروحها)/g, num(counts.lawsActive, 'القوانين السارية'));
    t = t.replace(/(?:[٠-٩]+|undefined)(?= قانون[اً]{1,2} · نصوص وشروح)/g, num(counts.lawsActive, 'القوانين السارية'));
    t = t.replace(/(?:[٠-٩]+|undefined)(?= قانون[اً]{1,2} بنصوصها)/g, num(counts.lawsActive, 'القوانين السارية'));
    t = t.replace(/(?:[٠-٩]+|undefined)(?= قانون[اً]{1,2} · [٠-٩]+ مادة)/g, num(counts.lawsActive, 'القوانين السارية'));
    t = t.replace(/([٠-٩]+)( قانون[اً]{1,2} · )[٠-٩]+(?= مادة)/g, '$1$2' + num(counts.articlesActive, 'المواد السارية'));
    t = t.replace(/(?:[٠-٩]+|undefined)(?= شرح[اً]{1,2})/g, num(counts.summariesActive, 'الشروح السارية'));
    t = t.replace(/[٠-٩٬]+(?= سؤالاً)/g, num(counts.questions, 'الأسئلة').replace(/(\d)(?=(\d{3})+$)/g, '$1٬'));
    t = t.replace(/(?:[٠-٩]+|undefined)(?= مستندًا)/g, num(counts.lawsActive, 'القوانين السارية'));
    t = t.replace(/<b>(?:[٠-٩]+|undefined)<\/b>(?= قانون · <b id="stat-articles">)/g, '<b>' + num(counts.lawsActive, 'القوانين السارية') + '</b>');
    t = t.replace(/(<b id="stat-articles">)[٠-٩]+(?=<\/b>)/g, '$1' + num(counts.articlesActive, 'المواد السارية'));
    t = t.replace(/(<b id="stat-explain">)[٠-٩]+(?=<\/b>)/g, '$1' + num(counts.summariesActive, 'الشروح السارية'));
    t = t.replace(/(?:ثلاثة عشر|أربعة عشر|خمسة عشر|ستة عشر|سبعة عشر|ثمانية عشر|تسعة عشر|عشرون)(?= قانون[اً]{1,2})/g, spelled(counts.laws));
    t = t.replace(/(<ul class="welcome-stats">[\s\S]*?<\/ul>)/, (blk) => blk
      .replace(/<b>[٠-٩]+<\/b>(?=<span>قانون<\/span>)/, '<b>' + ar(counts.lawsActive) + '</b>')
      .replace(/<b>[٠-٩]+<\/b>(?=<span>مادة<\/span>)/, '<b>' + num(counts.articlesActive, 'المواد السارية') + '</b>')
      .replace(/<b>[٠-٩]+<\/b>(?=<span>شرح<\/span>)/, '<b>' + num(counts.summariesActive, 'الشروح السارية') + '</b>'));
    if (t !== before) { fs.writeFileSync(full, t); changed++; }
  });
  // أوصاف الصفحات لمحركات البحث تُبنى من البيانات كذلك
  const SITE = 'المكتبة القانونية المصرية';
  htmls.forEach((f) => {
    const full = path.join(ROOT, f);
    let t = fs.readFileSync(full, 'utf8');
    const before = t;
    const m = t.match(/<title>([^<]*)<\/title>/);
    let head = m ? m[1].split('—')[0].trim() : '';
    if (!head || head === SITE) head = 'نصوص القوانين المصرية';
    const desc = head + ' — ' + SITE + ': نصوص ' + cntAr(counts.lawsActive, 'قانون واحد ساري', 'قانونان ساريان', 'قوانين سارية', 'قانوناً سارياً') +
      '، و' + cntAr(counts.articlesActive, 'مادة واحدة', 'مادتان', 'مواد', 'مادة') + '، و' +
      cntAr(counts.summariesActive, 'شرح واحد', 'شرحان', 'شروح', 'شرحاً') + '، ومصدر كل نص ومستوى تحققه.';
    t = t.replace(/<meta name="description" content="[^"]*">/g, '<meta name="description" content="' + desc + '">');
    t = t.replace(/<meta property="og:description" content="[^"]*">/g, '<meta property="og:description" content="' + desc + '">');
    t = t.replace(/<meta name="twitter:description" content="[^"]*">/g, '<meta name="twitter:description" content="' + desc + '">');
    if (t !== before) fs.writeFileSync(full, t);
  });
  /* حرس: الأرقام اللي المستخدم بيشوفها سارية بس — الإجمالي في صفحة المراجعة لوحده */
  htmls.forEach((f) => {
    if (f === 'audit.html') return;
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (t.includes(ar(counts.articles)) || t.includes(ar(counts.summaries))) {
      throw new Error('صفحة عامة فيها إجمالي المكتبة بدل الساري: ' + f);
    }
  });
  console.log('meta descriptions rebuilt for', htmls.length, 'pages');

  /* حرس: ممنوع أي «undefined» في أي صفحة مولّدة */
  htmls.forEach((f) => {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (/undefined/.test(t)) {
      const line = t.split('\n').find((l) => /undefined/.test(l)) || '';
      throw new Error('صفحة فيها «undefined»: ' + f + ' -> ' + line.trim().slice(0, 120));
    }
  });

  console.log('counts:', counts.laws, 'laws |', counts.articles, 'articles |', counts.summaries, 'summaries |', counts.questions, 'questions | pages synced:', changed);
})();


/* ---------- قائمة ملفات الصيغ للاستخدام أوفلاين ---------- */
{
  const filesDir = path.join(ROOT, 'files');
  const list = [];
  try {
    fs.readdirSync(filesDir)
      .filter((f) => /\.(docx|pdf)$/i.test(f))
      .sort()
      .forEach((f) => {
        const st = fs.statSync(path.join(filesDir, f));
        list.push(['files/' + f, st.size]);
      });
  } catch (e) {}
  const total = list.reduce((t, x) => t + x[1], 0);
  wr('assets/js/offline-manifest.js',
    '/* قائمة ملفات الصيغ المتاحة للاستخدام أوفلاين — مولّدة مع كل بناء */\n' +
    'window.OFFLINE_FILES = ' + JSON.stringify({ version: VERSION, count: list.length, bytes: total, files: list }) + ';\n');
  console.log('offline manifest:', list.length, 'files |', (total / 1048576).toFixed(1), 'MB');
}

/* ---------- صفحة «النسخة الأوفلاين» + رابطها في الفوتر ---------- */
{
  {
    /* الصفحة بتتولد دايمًا، لكن مفيش فيها زرار تنزيل ولا لينك للنسخة — لأنها مش بتتنشر. */
    const page = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>النسخة الأوفلاين — المكتبة القانونية المصرية</title>
<meta name="description" content="النسخة الأوفلاين من المكتبة القانونية المصرية بتنزل لما المكتبة تخلص.">
<link rel="manifest" href="manifest.webmanifest">
<link rel="stylesheet" href="assets/css/style.css?v=${VERSION}">
</head>
<body>
<main class="wrap" style="max-width:760px;margin:0 auto;padding:28px 18px 60px">
  <p style="font-size:13px;color:var(--ink-3)"><a href="index.html">الرئيسية</a> ← النسخة الأوفلاين</p>
  <h1 style="font-size:26px;line-height:1.5;margin:14px 0 6px">النسخة الأوفلاين</h1>
  <p style="font-size:16px;line-height:2;color:var(--ink-2)">
    <b>النسخة الأوفلاين بتنزل لما المكتبة تخلص. مش بننشر نسخة ناقصة.</b>
  </p>


  <p style="font-size:12.5px;color:var(--ink-3);line-height:1.9;margin-top:26px">
    النصوص الرسمية تُنشر في الجريدة الرسمية، والنص المعمول به هو النص الرسمي المنشور فيها. إعداد: عبد الرحيم البدري.
  </p>
</main>
<script src="assets/js/offline-manifest.js?v=${VERSION}"></script>
<script src="assets/js/offline-prep.js?v=${VERSION}"></script>
<script src="assets/js/pwa.js?v=${VERSION}" defer></script>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-bottom" style="margin-top:0;border-top:0;padding-top:0">
      <span>© ٢٠٢٦ المكتبة القانونية المصرية — إعداد عبد الرحيم البدري.</span>
      <span><a href="index.html">الرئيسية</a> · <a href="search.html">البحث</a> · <a href="about.html">عن المكتبة</a></span>
    </div>
  </div>
</footer>
</body>
</html>
`;
    fs.writeFileSync(path.join(ROOT, 'offline.html'), page);

    const link = '';
    fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && f !== 'offline.html' && !f.startsWith('_'))
      .forEach((f) => {
        const full = path.join(ROOT, f);
        let t = fs.readFileSync(full, 'utf8');
        if (t.indexOf('href="offline.html"') >= 0) return;
        if (t.indexOf('<div class="footer-bottom">') >= 0) {
          t = t.replace('<div class="footer-bottom">', '<div class="footer-bottom">\n      ' + link);
          if (t.indexOf('offline-prep.js') < 0 && t.indexOf('</body>') >= 0) {
            t = t.replace('</body>', '<script src="assets/js/offline-manifest.js?v=' + VERSION + '"></script>\n<script src="assets/js/offline-prep.js?v=' + VERSION + '"></script>\n</body>');
          }
        } else if (t.indexOf('<div class="footer-bottom"') >= 0) {
          t = t.replace(/<div class="footer-bottom"[^>]*>/, (m) => m + '\n      ' + link);
          if (t.indexOf('offline-prep.js') < 0 && t.indexOf('</body>') >= 0) {
            t = t.replace('</body>', '<script src="assets/js/offline-manifest.js?v=' + VERSION + '"></script>\n<script src="assets/js/offline-prep.js?v=' + VERSION + '"></script>\n</body>');
          }
        } else {
          return;
        }
        fs.writeFileSync(full, t);
      });
    console.log('offline page: offline.html (الصفحة بس — مفيش نسخة منشورة)');
  }
}

/* depth.html: صفحة عامة (نموذج العمق) — لازم تفضل مفهرسة ومن غير noindex */
{
  const f = path.join(ROOT, 'depth.html');
  if (fs.existsSync(f)) {
    let t = fs.readFileSync(f, 'utf8');
    const stripped = t.replace(/\s*<meta[^>]+name="robots"[^>]*noindex[^>]*>/gi, '');
    if (stripped !== t) { fs.writeFileSync(f, stripped); console.log('depth.html: اتشال منه noindex'); }
  }
}

/* أرقام صفحة الأوديت بتتولد من البيانات في كل بناء — مش بتتحدث بإيد */
{
  const out = execFileSync('python3', [path.join(ROOT, 'build', 'make_audit.py')], { encoding: 'utf8' });
  const line = (out || '').split('\n')[0];
  if (line) console.log('audit:', line);
}

/* فحص الملفات المولّدة: أي ادعاء توثيق في ملف مولّد لازم يكون مسنود بالبيانات */
{
  const out = execFileSync('node', [path.join(ROOT, 'build', 'check_generated.mjs')], { encoding: 'utf8' });
  if (out) process.stdout.write(out);
}

/* فحص البناء: لو depth.html رجع للخريطة أو من غير noindex، أو كارت الملغاة/أرقامه اختلفت، البناء يفشل */
{
  const out = execFileSync('python3', [path.join(ROOT, 'build', 'check_files.py'), '--checks'], { encoding: 'utf8' });
  if (out) process.stdout.write(out);
}

/* حارس الموبايل: أي صفحة مولّدة لازم تقعد في ٣٩٠px من غير سكرول أفقي — وإلا البناء يفشل */
if (!process.argv.includes('--skip-mobile')) {
  try {
    const out = execFileSync('python3', [path.join(ROOT, 'build', 'check_mobile.py')], { encoding: 'utf8' });
    if (out) process.stdout.write(out.split('\n').filter((l) => /mobile guard|FAIL/.test(l)).join('\n') + '\n');
  } catch (e) {
    process.stderr.write((e.stdout || '') + (e.stderr || ''));
    console.error('MOBILE GUARD FAILED: صفحة مولّدة بتخرج بره ٣٩٠px');
    process.exit(1);
  }
}

console.log('precache:', precache.length, 'files | sw version:', VERSION);

