global.window = {};
global.document = { getElementById: function () { return null }, addEventListener: function () {} };
require('/downloads/ll/assets/js/library.js');
const L = window.LIBRARY;
const STOP = new Set(['المادة','القانون','في','من','على','إلى','عن','أن','أو','التي','الذي','هذا','هذه','وإذا','كما','بين','بعد','قبل','كل','غير','مع','ولا','وما','وذلك','عليه','فيه','لها','له','إذا','لم','لا']);
function term(e) {
  if (e && e.keywords && e.keywords.length) {
    for (const k of e.keywords) if (k && k.length >= 4) return k;
  }
  const txt = (e && (e.title || e.name || e.desc || e.summary)) || '';
  const words = txt.split(/[^\u0621-\u064A]+/).filter(w => w.length >= 5 && !STOP.has(w));
  words.sort((a, b) => b.length - a.length);
  return words[0] || '';
}
const terms = new Set();
(L.caseTypes || []).forEach(e => { const t = term(e); if (t) terms.add(t); });
(L.forms || []).forEach(e => { const t = term(e); if (t) terms.add(t); });
(L.procedures || []).forEach(e => { const t = term(e); if (t) terms.add(t); });
(L.memos || []).forEach(e => { const t = term(e); if (t) terms.add(t); });
require('fs').writeFileSync('/downloads/ll/content/topics.json', JSON.stringify([...terms], null, 1));
console.log('terms', terms.size, [...terms].slice(0, 40).join(' | '));
