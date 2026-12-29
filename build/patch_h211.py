# -*- coding: utf-8 -*-
"""H211: depth.html بالهيدر والقائمة الجانبية الكاملة + لينك من صفحة المادة ٢٤٨"""
import os, re
os.chdir('/downloads/ll')

base = open('faculty-subjects.html', encoding='utf-8').read()
body_start = base.index('<body')
main_start = base.index('<main>')
chrome = base[body_start:main_start]                      # topbar + header + nav
foot_start = base.index('<footer class="site-footer">')
foot_end = base.index('</footer>', foot_start) + len('</footer>')
site_footer = base[foot_start:foot_end]
scripts = re.findall(r'<script src="assets/js/[^"]+"[^>]*></script>', base)
nav_scripts = [s for s in scripts if re.search(r'(nav-sections|app|pwa)\.js', s)]

d = open('depth.html', encoding='utf-8').read()
# 1) الهيدر
d = re.sub(r'<body[^>]*>', chrome.replace('<body data-page="students">', '<body data-page="students">'), d, count=1)
# 2) الفوتر: نستبدل الفوتر المبسّط بفوتر الموقع
d = re.sub(r'<footer class="site-footer">.*?</footer>', site_footer, d, flags=re.S)
# 3) سكربتات القائمة الجانبية
if 'nav-sections.js' not in d:
    add = '\n'.join(nav_scripts)
    d = d.replace('</body>', add + '\n</body>', 1)
# 4) اللف wrapper: نحطه جوه main عشان ياخد نفس هوامش الموقع
d = d.replace('<div class="dp-wrap">', '<main>\n<div class="dp-wrap">', 1)
d = d.replace('</div>\n</body>', '</div>\n</main>\n</body>', 1)
d = d.replace('.dp-wrap{max-width:820px;margin:0 auto;padding:22px 18px 60px}',
              '.dp-wrap{max-width:820px;margin:0 auto;padding:22px 18px 60px}\n@media(min-width:900px){.dp-wrap{max-width:860px}}')
open('depth.html', 'w', encoding='utf-8').write(d)

# 5) لينك من صفحة المادة ٢٤٨ نفسها
js = """/* لينك «الشرح الكامل» في صفحة المادة ٢٤٨ مرافعات */
(function () {
  var DEEP = { 'civil-procedure': { 'a248': 'depth.html' } };
  function go() {
    var p = new URLSearchParams(location.search);
    var law = p.get('id'), map = DEEP[law];
    if (!map) return;
    var host = document.getElementById('doc-body') || document.body;
    Object.keys(map).forEach(function (aid) {
      var el = document.getElementById(aid);
      if (!el || el.querySelector('.deep-link')) return;
      var card = document.createElement('div');
      card.className = 'notice deep-link';
      card.style.margin = '14px 0';
      card.innerHTML = '<div><b>الشرح الكامل للمادة:</b> معنى النص، امتى تستخدمه، اللي بيحصل عمليًا في المحكمة، المواد المرتبطة، الغلطات الشائعة، ومثال. ' +
        '<a class="xref" href="' + map[aid] + '">افتح نموذج العمق للمادة ←</a></div>';
      el.appendChild(card);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 400); });
  else setTimeout(go, 400);
})();
"""
open('assets/js/depth-link.js', 'w', encoding='utf-8').write(js)

doc = open('document.html', encoding='utf-8').read()
if 'depth-link.js' not in doc:
    doc = doc.replace('<script src="assets/js/docs.js', '<script src="assets/js/depth-link.js"></script>\n  <script src="assets/js/docs.js', 1)
    open('document.html', 'w', encoding='utf-8').write(doc)
print('depth chrome added | nav scripts:', len(nav_scripts), '| doc hook:', 'depth-link.js' in open('document.html', encoding='utf-8').read())
