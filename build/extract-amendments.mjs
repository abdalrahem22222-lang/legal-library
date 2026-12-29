// Extracts article-level amendment links from the source footnotes we already store
// in each article's `note`. Conservative on purpose: a note is only used when the
// wording attaches the amendment to THIS article; notes that list other article
// numbers or ranges are skipped, because they describe amendments to other articles.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('.', import.meta.url).pathname, '..');
const lawsDir = path.join(root, 'content/laws');

const AR = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9 };
function toAsciiDigits(s) {
  return String(s).replace(/[٠-٩]/g, (d) => String(AR[d]));
}
const NUM = '[٠-٩0-9]+';
const LAW_RE = new RegExp(`(?:بالقانون|القانون)\\s*(?:رقم\\s*)?(${NUM})\\s*لسنة\\s*(${NUM})`, 'g');
const GAZ_ISSUE_RE = new RegExp(`العدد\\s*(${NUM}(?:\\s*مكرر)?(?:\\s*\\([^)]*\\))?(?:\\s*«[^»]*»)?)`);
const GAZ_DATE_RE = new RegExp(`(?:في|بتاريخ)\\s*(${NUM})\\s*[/\\s]\\s*(${NUM})\\s*[/\\s]\\s*(${NUM})`);
const MONTHS = { 'يناير': 1, 'فبراير': 2, 'مارس': 3, 'أبريل': 4, 'ابريل': 4, 'مايو': 5, 'يونيو': 6, 'يوليو': 7, 'يوليه': 7, 'أغسطس': 8, 'اغسطس': 8, 'سبتمبر': 9, 'أكتوبر': 10, 'اكتوبر': 10, 'نوفمبر': 11, 'ديسمبر': 12 };
const GAZ_DATE_AR_RE = new RegExp(`(${NUM})\\s+(${Object.keys(MONTHS).join('|')})\\s+(${NUM})`);

// Wording that attaches an amendment to the article itself.
const SELF_PATTERNS = [
  /* حاشية على المادة نفسها: «معدلة/مستبدلة/مضافة/ملغاة بالقانون ...» في أول الحاشية */
  /^\s*(?:الفقرة\s+[^.]{0,25}?)?(?:معدلة|معدَّلة|مستبدلة|مستبدَلة|مضافة|مضافة|ملغاة|ملغاة)\s+بالقانون/,
  /^\s*(?:الفقرة\s+[^.]{0,25}?)?(?:معدلة|مستبدلة|مضافة|ملغاة)\s+بدستور\s+سنة/,
  /استُبدل\s+نص\s+المادة/,
  /استبدل\s+نص\s+المادة/,
  /عُدلت\s+هذه\s+المادة/,
  /عدلت\s+هذه\s+المادة/,
  /أُضيف\s+إلى\s+هذه\s+المادة/,
  /اضيف\s+إلى\s+هذه\s+المادة/,
  /^\s*\(١\)\s*(?:مستبدلة|استبدلت|عدلت|أضيفت|اضيفت)\s+بالقانون/,
  /^\s*(?:مستبدلة|استبدلت|عدلت|عُدلت|أضيفت|اضيفت)\s+(?:هذه\s+)?(?:المادة\s+)?بالقانون/,
  /أُلغيت\s+الفقرة[^.]{0,400}بالقانون/,
];
// Wording that means the note talks about other articles too.
const OTHER_ARTICLES = /المواد\s|المادتان|المادة\s*[٠-٩0-9]+\s*(?:و|،|,|إلى|الى)/;

function gazette(note) {
  const issue = note.match(GAZ_ISSUE_RE);
  let date = '';
  const d = note.match(GAZ_DATE_RE);
  if (d) {
    const [a, b, c] = [toAsciiDigits(d[1]), toAsciiDigits(d[2]), toAsciiDigits(d[3])];
    // dd/mm/yyyy or yyyy/mm/dd
    if (Number(a) > 31) date = `${c}-${b.padStart(2, '0')}-${a.padStart(2, '0')}`;
    else date = `${c}-${b.padStart(2, '0')}-${a.padStart(2, '0')}`;
  } else {
    const t = note.match(GAZ_DATE_AR_RE);
    if (t) {
      const day = toAsciiDigits(t[1]).padStart(2, '0');
      const mon = String(MONTHS[t[2]]).padStart(2, '0');
      date = `${toAsciiDigits(t[3])}-${mon}-${day}`;
    }
  }
  return { issue: issue ? toAsciiDigits(issue[1]).replace(/\s+/g, ' ').trim() : '', date };
}

let out = [];
const skipped = [];
for (const file of fs.readdirSync(lawsDir)) {
  if (!file.endsWith('.json') || file.endsWith('.summaries.json')) continue;
  const law = JSON.parse(fs.readFileSync(path.join(lawsDir, file), 'utf8'));
  for (const a of law.articles || []) {
    const note = (a.note || '').trim();
    if (!note) continue;
    if (!/بالقانون|بدستور|استُبدل|استبدل|عُدل|عدلت|أُضيف|اضيف|أُلغيت|الغيت/.test(note)) continue;
    // Split into footnotes; a footnote is only used when its own wording attaches
    // the amendment to this article and it does not talk about other articles.
    const segs = note.split(/\(\s*[٠-٩0-9]+\s*\)/).map((x) => x.trim()).filter(Boolean);
    const usable = segs.filter((seg) => SELF_PATTERNS.some((r) => r.test(seg)) && !OTHER_ARTICLES.test(seg));
    if (!usable.length) {
      skipped.push({ law: law.id, n: a.n, why: 'footnote wording does not attach the amendment to this article' });
      continue;
    }
    // Reject any note that also names other articles: the footnote may belong to
    // a different article's amendment and we cannot tell which.
    if (/الماد(?:ة|تان)\s*\(?\s*[٠-٩0-9]+|المواد\s/.test(note)) { skipped.push({ law: law.id, n: a.n, why: 'note names other articles' }); continue; }
    const seg = usable.join(' — ');
    const seen = new Set();
    const laws = [];
    for (const m of seg.matchAll(LAW_RE)) {
      const rec = { number: toAsciiDigits(m[1]), year: toAsciiDigits(m[2]) };
      const key = rec.number + '/' + rec.year;
      if (!seen.has(key)) { seen.add(key); laws.push(rec); }
    }
    if (!laws.length) {
      const cons = seg.match(/بدستور\s+سنة\s*([٠-٩0-9]+)/);
      if (cons) laws.push({ number: '', year: toAsciiDigits(cons[1]), kind: 'دستور' });
    }
    if (!laws.length) { skipped.push({ law: law.id, n: a.n, why: 'no amending law number' }); continue; }
    const g = gazette(seg);
    out.push({
      law: law.id,
      n: a.n,
      aid: a.aid || '',
      label: a.label || '',
      amendingLaws: laws,
      gazetteIssue: g.issue,
      gazetteDate: g.date,
      effectFrom: '',
      previousText: '',
      previousFrom: '',
      previousTo: '',
      basis: 'حاشية المصدر في نص القانون المنقول',
      note: seg.slice(0, 300),
    });
  }
}

// Curated records: only where the previous text itself is in hand.
const curated = JSON.parse(fs.readFileSync(path.join(root, 'content/amendment-pairs.json'), 'utf8')).pairs;
for (const c of curated) {
  const i = out.findIndex((r) => r.law === c.law && r.n === c.n);
  const rec = i >= 0 ? out[i] : { law: c.law, n: c.n, aid: '', amendingLaws: c.amendingLaws, gazetteIssue: '', gazetteDate: '', basis: '' };
  Object.assign(rec, c, { basis: c.basis, verifiedPair: true });
  if (i >= 0) out[i] = rec; else out.push(rec);
}

const laws = {};
for (const file of fs.readdirSync(lawsDir)) {
  if (!file.endsWith('.json') || file.endsWith('.summaries.json')) continue;
  const law = JSON.parse(fs.readFileSync(path.join(lawsDir, file), 'utf8'));
  laws[law.id] = { title: law.meta.title, articles: (law.articles || []).length };
}

const seenRec = new Map();
for (const r of out) {
  /* المفتاح بالـ aid مش برقم المادة: فيه مواد متكررة الرقم بنصوص متعددة (٩٨، ٩٨ مكرر...) */
  const key = r.law + '#' + (r.aid || r.n);
  const prev = seenRec.get(key);
  if (!prev) { seenRec.set(key, r); continue; }
  const merged = prev.amendingLaws.slice();
  for (const l of r.amendingLaws) if (!merged.some((m) => m.number === l.number && m.year === l.year)) merged.push(l);
  prev.amendingLaws = merged;
  if (!prev.gazetteDate && r.gazetteDate) prev.gazetteDate = r.gazetteDate;
  if (!prev.gazetteIssue && r.gazetteIssue) prev.gazetteIssue = r.gazetteIssue;
}
out = [...seenRec.values()];

const payload = {
  generated: new Date().toISOString().slice(0, 10),
  records: out.sort((a, b) => a.law.localeCompare(b.law) || Number(a.n) - Number(b.n)),
  skipped,
  laws,
};
fs.writeFileSync(path.join(root, 'content/amendments.json'), JSON.stringify(payload, null, 1));
const byLaw = {};
for (const r of out) byLaw[r.law] = (byLaw[r.law] || 0) + 1;
console.log('amendment records:', out.length, 'pairs:', out.filter((r) => r.verifiedPair).length, 'skipped:', skipped.length);
console.log(byLaw);
