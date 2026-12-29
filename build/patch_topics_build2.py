import io

p = 'build/build.mjs'
s = io.open(p, encoding='utf-8').read()

old_start = "  Object.keys(terms).forEach((id) => {"
old_block_start = s.index(old_start)
old_block_end = s.index("  wr('assets/js/topics.js'", old_block_start)
new_block = """  Object.keys(terms).forEach((id) => {
    const phrase = terms[id];
    const hits = [];
    laws.forEach((c) => {
      const lawId = c.id || (c.doc && c.doc.id);
      if (!lawId) return;
      const arts = c.articles || [];
      for (let i = 0; i < arts.length; i++) {
        const txt = arts[i].text || '';
        if (txt.indexOf(phrase) === -1) continue;
        hits.push({ d: lawId, n: arts[i].n });
        break;
      }
    });
    TOPICS[id] = { t: phrase, h: hits.slice(0, 4) };
  });
"""
s = s[:old_block_start] + new_block + s[old_block_end:]
io.open(p, 'w', encoding='utf-8').write(s)
print('patched topics computation')
