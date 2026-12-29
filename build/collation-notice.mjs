/* ==========================================================
   تنبيه المقابلة على صورة الجريدة الرسمية
   بيتبني من عدّ فعلي في ملف القانون — مفيش رقم مكتوب بالإيد.
   بيشتغل على أي قانون عنده meta.collation.
   ========================================================== */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ar = (v) => String(v == null ? '' : v).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);

export function applyCollationNotices() {
  const dir = path.join(ROOT, 'content', 'laws');
  let touched = 0;
  fs.readdirSync(dir).filter((f) => f.endsWith('.json') && !f.endsWith('.summaries.json')).forEach((f) => {
    const p = path.join(dir, f);
    let d;
    try { d = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return; }
    const c = d && d.meta && d.meta.collation;
    /* بيشتغل بس على القوانين اللي المقابلة اتقفلت وعندها وصف للصورة المتاحة */
    if (!c || !d.articles || !c.scanLabel) return;

    const total = d.articles.length;
    const matched = (c.matched || []).length;
    const diffs = (c.differences || []).length;
    const label = c.scanLabel || 'صورة الجريدة الرسمية';
    const why = c.scanQuality || '';

    d.meta.notice = 'تنبيه: أصل النص منقول من نسخة رقمية غير رسمية. والمقابلة على ' + label +
      ' اتعملت على ' + ar(matched) + ' مادة من ' + ar(total) +
      (why ? '، لأن ' + why : '') +
      '. المواد اللي اتطابقت معلَّمة «مقابَل على نسخ منشورة»' +
      (diffs ? '، والمواد اللي ظهر فيها فرق — ' + ar(diffs) + ' مواد — عليها تنبيه ظاهر في صفحتها' : '') +
      '. والباقي نصه منقول من نسخة غير رسمية ومحتاج مراجعة على الأصل. ودي حالة المقابلة النهائية لحد ما تتاح نسخة أوضح.';

    const lvlText = 'نسخة واحدة — المقابلة على ' + label + ' وقفت عند ' + ar(matched) + ' مادة من ' + ar(total);
    d.meta.levels = Object.assign({}, d.meta.levels, { current: lvlText });

    /* كارت «التحقق» في صدر صفحة المستند بيتولد من نفس العدّ، مش من نص مكتوب بالإيد */
    if (d.doc && Array.isArray(d.doc.fields)) {
      d.doc.fields = d.doc.fields.map((f) => (f && f.k === 'التحقق' ? { k: 'التحقق', v: lvlText } : f));
      d.doc.preamble = 'نص المواد هنا منقول من نسخة رقمية غير رسمية. والمقابلة على ' + label + ' اتعملت على ' +
        ar(matched) + ' مادة من ' + ar(total) +
        (diffs ? '، والمواد اللي ظهر فيها فرق — ' + ar(diffs) + ' مواد — عليها تنبيه ظاهر في صفحتها' : '') +
        '. والباقي محتاج مراجعة على الأصل. تفاصيل المصادر والنسخة في صندوق «ملخص التحقق» تحت.';
    }

    fs.writeFileSync(p, JSON.stringify(d, null, 1) + '\n', 'utf8');
    touched++;
  });
  return touched;
}
