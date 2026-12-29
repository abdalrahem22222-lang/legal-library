# -*- coding: utf-8 -*-
"""الـQBank مايخزّنش مستوى تحقق المادة — المستوى مصدره laws-data.js بس."""
p = 'build/build.mjs'
s = open(p, encoding='utf-8').read()

old = """  const qindex = { schema_version: 2, generated: new Date().toISOString().slice(0, 10), total_questions: totalQ, laws: indexLaws, files: files.length, duplicates_skipped: dupes };"""
new = """  /* مفيش مستوى تحقق مخزّن في بنك الأسئلة: المستوى بيتقرأ من laws-data.js وقت العرض */
  Object.keys(lawsQ).forEach((id) => (lawsQ[id].questions || []).forEach((q) => { if (q && 'article_level' in q) delete q.article_level; }));
  const qindex = { schema_version: 3, generated: new Date().toISOString().slice(0, 10), total_questions: totalQ, laws: indexLaws, files: files.length, duplicates_skipped: dupes };"""
assert old in s
s = s.replace(old, new, 1)

old2 = """      qs: q.laws[id].questions.map((x) => [x.article, x.article_label || '', x.kind, x.q, x.answer, x.article_level || ''])"""
new2 = """      qs: q.laws[id].questions.map((x) => [x.article, x.article_label || '', x.kind, x.q, x.answer])"""
assert old2 in s
s = s.replace(old2, new2, 1)
open(p, 'w', encoding='utf-8').write(s)
print('qbank level storage removed')
