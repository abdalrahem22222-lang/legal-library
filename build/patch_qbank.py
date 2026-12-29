# -*- coding: utf-8 -*-
"""مستوى التحقق في صفحة الأسئلة يتقرأ من LAW_DATA وقت العرض، مش من نسخة مخزّنة في الـQBank."""
p = 'assets/js/app.js'
s = open(p, encoding='utf-8').read()

old = """                      '<span class="chip chip--ghost">' + escapeHtml(lvName[q.article_level] || q.article_level || '') + '</span></div>' +"""
new = """                      (function () {
                        var D = (window.LAW_DATA || {})[q.law_id || q.law];
                        if (!D) return '';
                        var lv = null, A = D.articles || [];
                        for (var i = 0; i < A.length; i++) { if (String(A[i][0]) === String(q.article)) { lv = A[i][3]; break; } }
                        if (!lv) return '';
                        return '<span class="chip chip--ghost">' + escapeHtml(levelLabel(D, lv)) + '</span>';
                      })() + '</div>' +"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('qbank level now derived from LAW_DATA')
