# -*- coding: utf-8 -*-
"""Regenerate jard.html and the audit branch table from published data.
Sources: build/inventory.json (the 145-row جرد) + content/forms.json (what forms.html carries)."""
import json, re, html, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

inv = json.load(open('build/inventory.json', encoding='utf-8'))
forms = json.load(open('content/forms.json', encoding='utf-8'))
by_id = {f['id']: f for f in forms}

# explicit inventory-row -> form mapping, decided by hand against the 66 published forms
M = {
 ('مدني',1):'f-acknowledgment',('مدني',2):'f-notice-rescission',('مدني',3):'f-notice',
 ('مدني',4):'f-notice-performance',('مدني',5):'f-receipt-trust',('مدني',6):'f-claim',
 ('مدني',7):'f-signature-validation',('مدني',8):'f-appeal-brief',('مدني',9):'f-req-court-certificate',
 ('مدني',10):'f-payment-order',('مدني',11):'f-account-settlement',('مدني',12):'f-sale',
 ('مدني',13):'f-sale-final',('مدني',14):'f-mortgage',('مدني',15):'f-settlement',
 ('مدني',16):'f-contract-work',('مدني',17):'f-gift',('مدني',18):'f-memo-procedural',
 ('مدني',19):'f-defense',('مدني',22):'f-notice-rescission',('مدني',23):'f-notice-rent-tender',
 ('مدني',24):'f-notice',('مدني',25):'f-poa-general',('مدني',27):'f-claim-ownership',
 ('مدني',29):'f-appeal-brief',('مدني',32):'f-claim',('مدني',44):'f-defense',
 ('مدني',20):'f-ack-received',('مدني',21):'f-notice-specific-performance',('مدني',26):'f-claim-annul-contract',
 ('مدني',28):'f-claim-eliminate-coownership',('مدني',30):'f-claim-recover-ownership',('مدني',31):'f-claim-tort',
 ('مدني',33):'f-claim-validity-registration',('مدني',34):'f-claim-rescission',('مدني',35):'f-claim-partition',
 ('مدني',36):'f-claim-stop-interference',('مدني',37):'f-memo-forgery',('مدني',38):'f-request-refer-investigation',
 ('مدني',39):'f-request-reannounce',('مدني',40):'f-request-deemed-not-filed',('مدني',41):'f-request-renew-struck',
 ('مدني',42):'f-request-judge-recusal',('مدني',43):'f-request-stay-execution',('مدني',45):'f-memo-cassation-civil',
 ('عقاري',1):'f-notice-eviction',('عقاري',2):'f-notice-rent-tender',('عقاري',3):'f-claim-ownership',
 ('عقاري',4):'f-claim-eviction',('عقاري',5):'f-lease',
 ('أسري',1):'f-family-request',('أسري',2):'f-claim-nafaqa',('أسري',3):'f-notice-dower',
 ('أسري',4):'f-claim-nafaqa',('أسري',5):'f-claim-divorce-absence',('أسري',6):'f-claim-khul',
 ('أسري',7):'f-claim-custody',('أسري',8):'f-claim-divorce-harm',('أسري',9):'f-claim-nafaqa',
 ('أسري',10):'f-claim-child-support',('أسري',11):'f-claim-paternity',('أسري',12):'f-request-inheritance-cert',
 ('أسري',13):'f-request-deposit-family',('أسري',14):'f-request-support-adjust',
 ('أسري',15):'f-request-death-investigation',('أسري',16):'f-memo-family-defense',
 ('جنائي',1):'f-claim-tort-crime',('جنائي',2):'f-criminal-defense',('جنائي',3):'f-memo-embezzlement',
 ('جنائي',4):'f-memo-assault',('جنائي',8):'f-claim-tort-crime',('جنائي',10):'f-request-inspect-file',
 ('جنائي',12):'f-request-witness',('جنائي',5):'f-appeal-misdemeanor',('جنائي',6):'f-poa-criminal',
 ('جنائي',7):'f-complaint-criminal',('جنائي',9):'f-request-provisional-release',
 ('جنائي',11):'f-request-suspend-penalty',('جنائي',13):'f-memo-damage',('جنائي',14):'f-memo-theft',
 ('جنائي',15):'f-memo-cheque',('جنائي',16):'f-opposition-default',
 ('إداري',1):'f-poa',('إداري',2):'f-poa-general',('إداري',3):'f-admin-appeal',('إداري',4):'f-req-doc-permit',
 ('إداري',5):'f-admin-complaint',('إداري',6):'f-admin-appeal',('إداري',7):'f-claim-admin-compensation',
 ('إداري',8):'f-claim-admin-appeal-supreme',('إداري',9):'f-request-suspend-admin-decision',
 ('إداري',10):'f-memo-admin-defense',('إداري',11):'f-memo-state-commissioners',
 ('عمالي',1):'f-claim-labour',('عمالي',2):'f-employment',
 ('عمالي',3):'f-notice-terminate-employment',('عمالي',4):'f-complaint-labour',
 ('عمالي',5):'f-appeal-labour',('عمالي',6):'f-request-prove-employment',
 ('عمالي',7):'f-request-experience-cert',('عمالي',8):'f-memo-labour-defense',
 ('تنفيذ',1):'f-exec-objection',('تنفيذ',2):'f-exec-notice-debt',('تنفيذ',3):'f-exec-notice-third-party',
 ('تنفيذ',4):'f-exec-request-reexecution',('تنفيذ',5):'f-exec-request-auction',('تنفيذ',6):'f-exec-request-execute',
 ('تنفيذ',7):'f-exec-request-attachment',('تنفيذ',8):'f-exec-request-garnishee',
 ('تنفيذ',9):'f-exec-request-fee-refund',('تنفيذ',10):'f-exec-request-execution-copy',
 ('تجاري',1):'f-lease-commercial',('تجاري',2):'f-partnership',
 ('تجاري',3):'f-notice-bounced-cheque',('تجاري',4):'f-poa-commercial',
 ('تجاري',5):'f-claim-annul-ga-resolution',('تجاري',6):'f-claim-bankruptcy',
 ('تجاري',7):'f-claim-cheque-value',('تجاري',8):'f-request-preventive-settlement',
 ('تجاري',9):'f-sale-shares',('تجاري',10):'f-supply-contract',('تجاري',11):'f-agency-commercial',
 ('دستوري',1):'f-unconstitutional',
 ('طعون',1):'f-request-reconsideration',('طعون',2):'f-objection-fee-assessment',
 ('طعون',3):'f-appeal-misdemeanor',('طعون',4):'f-request-fee-exemption',
 ('طعون',5):'f-request-correct-typo',('طعون',6):'f-request-judgment-copy',
 ('طعون',7):'f-request-stay-execution',('طعون',8):'f-memo-cassation-criminal',
 ('طعون',9):'f-memo-cassation-civil',
 ('إجراءات عامة',1):'f-declaration-full-statement',('إجراءات عامة',2):'f-family-request',
 ('إجراءات عامة',3):'f-request-status-proof',('إجراءات عامة',4):'f-request-doc-third-party',
 ('إجراءات عامة',5):'f-request-court-deposit',('إجراءات عامة',6):'f-request-clearance-cert',
 ('إجراءات عامة',7):'f-request-inspect-file',('إجراءات عامة',8):'f-request-join-file',
 ('إجراءات عامة',9):'f-request-receivership',('إجراءات عامة',10):'f-request-inspection-site',
 ('إجراءات عامة',11):'f-request-expert',('إجراءات عامة',12):'f-request-stay-related',
 ('إجراءات عامة',13):'f-memo-explanatory',
}
BRANCH_ORDER = ['مدني','عقاري','أسري','جنائي','إداري','عمالي','تنفيذ','تجاري','دستوري','طعون','إجراءات عامة']

def esc(s): return html.escape(s, quote=False)

rows, stats = [], []
used_forms = set()
for b in inv:
    name = b['branch']
    items = b['items']
    have = 0
    html_rows = []
    for it in items:
        fid = M.get((name, it['n']))
        if fid and fid in by_id:
            used_forms.add(fid); have += 1
            st = 'موجود'; cls = 'inv-have'
            extra = ' · ' + esc(by_id[fid]['title']) if by_id[fid]['title'] != it['name'] else ''
        else:
            st = 'جديد'; cls = 'inv-new'; extra = ''
        html_rows.append(
            '<tr class="%s"><td>%d</td><td class="inv-name">%s</td><td>%s</td><td class="inv-ref">%s</td><td>%s%s</td></tr>'
            % (cls, it['n'], esc(it['name']), esc(it['desc']), esc(it['ref']), st, extra))
    site_n = sum(1 for f in forms if f.get('_jard_branch') == name) if False else None
    rows.append((name, len(items), have, html_rows))
    stats.append({'branch': name, 'need': len(items), 'have': have, 'left': len(items) - have})

total = sum(s['need'] for s in stats); have_t = sum(s['have'] for s in stats)
# forms not named anywhere in the جرد
extra_forms = [f for f in forms if f['id'] not in used_forms]
json.dump({'stats': stats, 'total': total, 'have': have_t,
           'extra_forms': [{'id': f['id'], 'title': f['title'], 'branch': f['branch']} for f in extra_forms]},
          open('build/jard_stats.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---- render jard.html -------------------------------------------------------
src = open('jard.html', encoding='utf-8').read()
head = src.split('<div class="stats">', 1)[0]
tail = src.split('</tbody></table>', 1)[1]
body = []
body.append('<div class="stats"><div class="stat"><b>%d</b>إجمالي البنود</div><div class="stat"><b>%d</b>موجود على الموقع</div><div class="stat"><b>%d</b>جديد</div><div class="stat"><b>%d</b>فرع</div></div>'
            % (total, have_t, total - have_t, len(stats)))
body.append('<p class="doc-sub" style="margin:0 0 12px">الأرقام دي محسوبة من ملف الصيغ المنشور نفسه (<code>assets/js/forms-data.js</code>) مقابل الجرد، فالفرع اللي مكتوب «موجود» فيه هو اللي الصيغة بتاعته ظاهرة على صفحة الصيغ فعلًا. صيغتان على الموقع مش مذكورتين في الجرد (%s)، فالإجمالي على الموقع %d.</p>'
            % ('، '.join(esc(f['title']) for f in extra_forms), len(forms)))
body.append('<table><thead><tr><th>#</th><th>الاسم</th><th>يُستخدم في إيه</th><th>المرجع</th><th>الحالة</th></tr></thead><tbody>')
for (name, n, have, hr) in rows:
    body.append('<tr class="inv-branch"><td colspan="5">%s — %d في الجرد (%d موجود)</td></tr>' % (esc(name), n, have))
    body.extend(hr)
body.append('</tbody></table>')
out = head + '\n'.join(body) + '</tbody></table>' + tail
open('jard.html', 'w', encoding='utf-8').write(out)
print('jard.html written:', total, 'items,', have_t, 'موجود,', total - have_t, 'جديد')
for s in stats: print(' ', s['branch'], s['need'], 'need /', s['have'], 'have /', s['left'], 'left')
print('forms not named in جرد:', len(extra_forms))
for f in extra_forms: print('   ', f['branch'], f['id'], f['title'])

def _arabize_nodes(s):
    import re as _re
    parts = _re.split(r'(<[^>]*>)', s)
    out = []
    skip = False
    tr = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
    for p in parts:
        if p.startswith('<'):
            low = p.lower()
            if low.startswith('<style') or low.startswith('<script'):
                skip = True
            elif low.startswith('</style') or low.startswith('</script'):
                skip = False
            out.append(p)
        else:
            out.append(p if skip else p.translate(tr))
    return ''.join(out)


for _f in ['jard.html']:
    _s = open(_f, encoding='utf-8').read()
    open(_f, 'w', encoding='utf-8').write(_arabize_nodes(_s))
print('digits arabized in jard.html')
