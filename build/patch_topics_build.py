import io

p = 'build/build.mjs'
s = io.open(p, encoding='utf-8').read()

if 'topics.js' not in s:
    block = r'''
/* ---------- فهرس الموضوعات: مواد حقيقية تذكر موضوع كل مدخل ---------- */
const topicTermsPath = path.join(ROOT, 'content', 'topics.json');
let TOPICS = {};
if (fs.existsSync(topicTermsPath)) {
  const terms = JSON.parse(fs.readFileSync(topicTermsPath, 'utf8'));
  Object.keys(terms).forEach((id) => {
    const phrase = terms[id];
    const hits = [];
    const seenDoc = {};
    Object.keys(laws).forEach((lawId) => {
      const arts = laws[lawId].articles || [];
      for (let i = 0; i < arts.length; i++) {
        const row = arts[i];
        const txt = row[1] || '';
        if (!txt || txt.indexOf(phrase) === -1) continue;
        if (seenDoc[lawId]) continue;
        seenDoc[lawId] = 1;
        hits.push({ d: lawId, n: row[0] });
        break;
      }
    });
    TOPICS[id] = { t: phrase, h: hits.slice(0, 4) };
  });
  wr('assets/js/topics.js', 'window.TOPICS = ' + JSON.stringify(TOPICS) + ';\n');
  console.log('topics:', Object.keys(TOPICS).length, 'entries');
}
'''
    marker = "/* ---------- sitemap.xml + robots.txt ---------- */"
    assert marker in s
    s = s.replace(marker, block + '\n' + marker, 1)
    io.open(p, 'w', encoding='utf-8').write(s)
    print('build.mjs patched for topics')
else:
    print('already patched')
