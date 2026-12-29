# -*- coding: utf-8 -*-
"""يبني deep.html من نفس هيكل صفحات المكتبة (هيدر/فوتر) + رندر من DEEP_DATA"""
import os, re
os.chdir('/downloads/ll')

base = open('faculty-subjects.html', encoding='utf-8').read()
head_end = base.index('<main>')
tail_start = base.index('</main>') + len('</main>')

head = base[:head_end]
tail = base[tail_start:]
# نشيل سكربت صفحة الكليات من الذيل
tail = re.sub(r'<script>\s*\(function \(\) \{\s*var D = \(window\.FACULTY_DATA.*?</script>', '', tail, flags=re.S)
tail = re.sub(r'<script src="assets/js/faculty-data\.js[^"]*"></script>',
              '<script src="assets/js/deep-data.js"></script>', tail)

# نضبط العنوان والوصف
head = head.replace('<title>مواد كل كلية وفرقة — المكتبة القانونية المصرية</title>',
                    '<title>نموذج العمق — مادة كاملة وقسم كامل — المكتبة القانونية المصرية</title>')
head = head.replace('content="مواد كل كلية وفرقة — المكتبة القانونية المصرية: نصوص ١٩ قانوناً، و٥٣٤٢ مادة، و٥٠٩٠ شرحاً، ومصدر كل نص ومستوى تحققه."',
                    'content="نموذج العمق في المكتبة القانونية المصرية: مادة كاملة بمعناها واستخدامها والمواد المرتبطة والغلطات الشائعة والمثال، وقسم كامل بنفس المعيار."')
head = head.replace('<body data-page="students">', '<body data-page="deep">')
# نضيف ملف بيانات العمق قبل سكربت الصفحة
head = re.sub(r'<script src="assets/js/faculty-data\.js[^"]*"></script>',
              '<script src="assets/js/deep-data.js"></script>', head)

main = """
<main>
  <section class="doc-head"><div class="wrap">
    <div class="crumbs"><a href="index.html">الرئيسية</a> <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg> <a href="students.html">ركن الطلاب</a> <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg> <span>نموذج العمق</span></div>
    <h1 class="doc-title">نموذج العمق</h1>
    <p class="doc-sub">مادة كاملة وقسم كامل بالمعيار اللي بنقيس بيه المكتبة: معنى النص، امتى تستخدمه، اللي بيحصل عمليًا في المحكمة، المواد المرتبطة، الغلطات الشائعة، ومثال. كل جزء قانوني جنبه مادته، والعملي متسمّى «إرشاد عملي».</p>
  </div></section>
  <div class="wrap" style="padding-block:18px 42px">
    <div class="card" style="margin-bottom:16px">
      <label class="gl-field"><span>اختار النموذج</span>
        <select id="dp-pick"></select>
      </label>
      <p class="cat-note" id="dp-meta" role="status" aria-live="polite"></p>
    </div>
    <div id="dp-out"></div>
  </div>
</main>
"""

renderer = """
<script>
(function () {
  var D = (window.DEEP_DATA || {}).entries || [];
  var pick = document.getElementById('dp-pick'), out = document.getElementById('dp-out'), meta = document.getElementById('dp-meta');
  if (!pick || !out) return;
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function link(a) {
    return '<a class="xref" href="document.html?id=' + encodeURIComponent(a.law) + '#' + encodeURIComponent(a.aid) + '">م ' + esc(ar(a.num)) + ' ' + esc(a.lawName) + '</a>';
  }
  pick.innerHTML = D.map(function (e) {
    return '<option value="' + esc(e.id) + '">' + esc(e.kind + ' — ' + e.title) + '</option>';
  }).join('');

  function block(b) {
    var html = '<div style="border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:12px">';
    html += '<h3 style="margin:0 0 6px;font-size:16px">' + esc(b.h) +
      (b.practice ? ' <span class="chip chip--ghost" style="font-size:11px">إرشاد عملي</span>' : '') + '</h3>';
    html += (b.t || []).map(function (p) { return '<p style="font-size:14.5px;line-height:1.95;color:var(--ink-2);margin:0 0 8px">' + esc(p) + '</p>'; }).join('');
    if ((b.artsResolved || []).length) {
      html += '<div class="gl-source" style="margin-top:6px"><span class="cat-note">المواد</span><span>' +
        b.artsResolved.map(link).join('، ') + '</span></div>';
    }
    return html + '</div>';
  }

  function render() {
    var e = D.filter(function (x) { return x.id === pick.value; })[0] || D[0];
    if (!e) { out.innerHTML = ''; return; }
    meta.textContent = e.kind + ' · ' + (e.blocks || []).length + ' أقسام';
    var html = '<div class="card" style="margin-bottom:14px">';
    html += '<span class="chip chip--ghost">' + esc(e.kind) + '</span>';
    html += '<h2 style="margin:8px 0 4px;font-size:20px">' + esc(e.title) + '</h2>';
    if (e.subtitle) html += '<p class="doc-sub" style="margin:0 0 8px">' + esc(e.subtitle) + '</p>';
    if (e.text) {
      html += '<div class="notice" style="margin-top:8px"><div><b>النص:</b> ' + esc(e.text) + '</div></div>';
      html += '<p class="cat-note" style="margin-top:8px">' + esc(e.lawName) + ' — م ' + esc(ar(e.num)) + ' · ' +
        '<a class="xref" href="document.html?id=' + encodeURIComponent(e.law) + '#' + encodeURIComponent(e.aid) + '">افتح المادة في المكتبة ←</a></p>';
    }
    html += '</div>';
    html += (e.blocks || []).map(block).join('');
    out.innerHTML = html;
    var u = new URL(location.href);
    if (u.searchParams.get('id') !== e.id) { u.searchParams.set('id', e.id); history.replaceState(null, '', u.toString()); }
  }
  pick.addEventListener('change', render);
  var want = new URL(location.href).searchParams.get('id');
  if (want && D.some(function (x) { return x.id === want; })) pick.value = want;
  render();
})();
</script>
"""

html = head + main + tail
# نحط سكربت الرندر قبل قفل body
html = html.replace('</body>', renderer + '\n</body>', 1)
open('deep.html', 'w', encoding='utf-8').write(html)
print('deep.html written', len(html), '| has data script:', 'deep-data.js' in html)
