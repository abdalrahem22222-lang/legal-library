import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(new URL('.', import.meta.url).pathname, '..');
const src = fs.readFileSync(path.join(root, 'assets/js/competence-data.js'), 'utf8');
const win = {};
new Function('window', src)(win);
const D = win.COMPETENCE;

const fails = [];
function ok(cond, msg) { if (!cond) fails.push(msg); }

// 1. structure: every option target exists, every result referenced exists
for (const [id, node] of Object.entries(D.nodes)) {
  ok(Array.isArray(node.options) && node.options.length, `node ${id} has no options`);
  for (const o of node.options) {
    ok(D.nodes[o.to] || D.results[o.to], `node ${id} option "${o.t}" points to missing ${o.to}`);
  }
}
for (const [id, r] of Object.entries(D.results)) {
  ok(r.court, `result ${id} missing court`);
  for (const b of r.basis || []) {
    if (b.url) continue;
    ok(D.laws[b.law], `result ${id} cites unknown law ${b.law}`);
  }
}

// 2. walk helper: follows option labels like the page does
function walk(labels) {
  let node = D.nodes[D.start];
  for (const label of labels) {
    const opt = node && node.options.find((o) => o.t === label);
    if (!opt) return { error: `no option "${label}" under "${node && node.q}"` };
    if (D.results[opt.to]) return { id: opt.to, res: D.results[opt.to] };
    node = D.nodes[opt.to];
  }
  return { error: 'path ended on a question, not a result' };
}

const ORDINARY = 'مدني أو تجاري عادي بمبلغ (المحاكم العادية)';
const SPECIAL = 'أيوه: ملكية فكرية أو اتصالات أو توقيع إلكتروني أو منافسة أو سوق مال أو بنوك أو شركات أو تمويل عقاري أو استثمار أو حماية مستهلك أو ضمانات منقولة أو طيران أو تجارة بحرية أو جرائم تقنية معلومات';
const NO_SPECIAL = 'لأ: نزاع مدني أو تجاري عادي بين أفراد أو شركات';

// 3. regression: same amount, two different disputes
const invoice = walk([ORDINARY, NO_SPECIAL, 'أكتر من ٢٠٠ ألف جنيه']);
const ip = walk([ORDINARY, SPECIAL, 'حتى ٧٥٠ ألف جنيه']);
ok(invoice.id === 'res-civil-big', `invoice 250k should hit res-civil-big, got ${invoice.id || invoice.error}`);
ok(ip.id === 'res-econ-final', `IP 250k should hit res-econ-final, got ${ip.id || ip.error}`);
ok(invoice.res && ip.res && invoice.res.court !== ip.res.court, 'invoice and IP at the same amount must not get the same court');

// 4. economic value tiers
const econ15 = walk([ORDINARY, SPECIAL, 'أكتر من ٧٥٠ ألف وحتى ١٥ مليون جنيه']);
const econ20m = walk([ORDINARY, SPECIAL, 'أكتر من ١٥ مليون جنيه']);
ok(econ15.id === 'res-econ-first', `econ 5m should hit res-econ-first, got ${econ15.id || econ15.error}`);
ok(econ20m.id === 'res-econ-appeal', `econ 20m should hit res-econ-appeal, got ${econ20m.id || econ20m.error}`);

// 5. specialized routes never fall through to value
ok(walk([ORDINARY, 'قرار إداري أو نزاع مع جهة إدارية أو عقد إداري']).id === 'res-admin', 'administrative route broken');
ok(walk([ORDINARY, 'أسرة أو أحوال شخصية']).id === 'res-family-out', 'family route broken');
ok(walk([ORDINARY, 'عمالي: فصل أو مستحقات']).id === 'res-labor', 'labor route broken');

// 6. no path reaches an ordinary-court result without passing the "no specialized jurisdiction" answer
function reachesCivilWithoutGate() {
  const bad = [];
  const seen = new Set();
  (function dfs(id, gated, trail) {
    if (seen.has(id + ':' + gated)) return;
    seen.add(id + ':' + gated);
    const node = D.nodes[id];
    if (!node) return;
    for (const o of node.options) {
      if (D.results[o.to]) {
        if (/^res-civil-/.test(o.to) && !gated) bad.push(trail.concat(o.t).join(' / '));
        continue;
      }
      dfs(o.to, gated || o.to === 'value', trail.concat(o.t));
    }
  })(D.start, false, []);
  return bad;
}
ok(reachesCivilWithoutGate().length === 0, 'ordinary-court result reachable without the specialized-jurisdiction stop: ' + reachesCivilWithoutGate().join(' | '));

// 7. warnings present where the value question and ordinary results are
ok(D.nodes.value.warn, 'value question has no warning');
for (const id of ['res-civil-small', 'res-civil-mid', 'res-civil-big']) {
  ok(D.results[id].warn, `${id} has no warning`);
}

if (fails.length) {
  console.error('competence test FAILED:');
  for (const f of fails) console.error(' - ' + f);
  process.exit(1);
}
console.log('competence test ok: ' + Object.keys(D.results).length + ' results, ' + Object.keys(D.nodes).length + ' questions');
