# -*- coding: utf-8 -*-
"""H210: نشر depth.html (نموذج العمق) كصفحة عامة + شيل النسخة المكررة deep.html"""
import os, re
os.chdir('/downloads/ll')

# 1) depth.html: شيل noindex
d = 'depth.html'
t = open(d, encoding='utf-8').read()
t = re.sub(r'\s*<meta name="robots" content="noindex,follow">', '', t)
open(d, 'w', encoding='utf-8').write(t)

# 2) build.mjs: البلوك القديم بتاع «depth لازم يفضل noindex» يتحول لتأكيد إنه منشور
b = 'build/build.mjs'
m = open(b, encoding='utf-8').read()
old = """/* depth.html: صفحة داخلية — لازم تفضل noindex ومش في الخريطة */
{
  const f = path.join(ROOT, 'depth.html');
  if (fs.existsSync(f)) {
    let t = fs.readFileSync(f, 'utf8');
    if (!/<meta[^>]+name="robots"[^>]*noindex/i.test(t)) {
      t = t.replace(/<head>/i, '<head>\\n<meta name="robots" content="noindex,follow">');
      fs.writeFileSync(f, t);
      console.log('depth.html: اتضاف meta robots noindex,follow');
    }
  }
}"""
new = """/* depth.html: صفحة عامة (نموذج العمق) — لازم تفضل مفهرسة ومن غير noindex */
{
  const f = path.join(ROOT, 'depth.html');
  if (fs.existsSync(f)) {
    let t = fs.readFileSync(f, 'utf8');
    const stripped = t.replace(/\\s*<meta[^>]+name="robots"[^>]*noindex[^>]*>/gi, '');
    if (stripped !== t) { fs.writeFileSync(f, stripped); console.log('depth.html: اتشال منه noindex'); }
  }
}"""
assert old in m
m = m.replace(old, new, 1)
m = m.replace("const EXCLUDE_SITEMAP = ['admin.html', 'guide.html', 'offline', '404.html', 'depth.html'];",
              "const EXCLUDE_SITEMAP = ['admin.html', 'guide.html', 'offline', '404.html'];")
open(b, 'w', encoding='utf-8').write(m)

# 3) check_files.py: الشرط يتحول لإن الصفحة منشورة ومفهرسة
c = 'build/check_files.py'
s = open(c, encoding='utf-8').read()
s = s.replace("""    # ١) depth.html: noindex دايماً ومش في sitemap""",
              """    # ١) depth.html: صفحة عامة — من غير noindex ولازم تكون في sitemap""")
s = s.replace("""        if 'noindex' in t.lower() or re.search(r'name="robots"', t, re.I):
            bad.append('depth.html من غير meta robots noindex')""",
              """        if re.search(r'name="robots"[^>]*noindex', t, re.I):
            bad.append('depth.html لسه فيه noindex')""")
s = s.replace("""    if os.path.exists(sm) and 'depth.html' in open(sm, encoding='utf-8').read():
        bad.append('depth.html ظهر في sitemap.xml')""",
              """    if os.path.exists(sm) and 'depth.html' not in open(sm, encoding='utf-8').read():
        bad.append('depth.html مش في sitemap.xml')""")
s = s.replace("""    print('build check: depth noindex + sitemap + كارت الملغاة + عيّنة الشرح — تمام')""",
              """    print('build check: depth منشور ومفهرس + كارت الملغاة + عيّنة الشرح — تمام')""")
open(c, 'w', encoding='utf-8').write(s)

# 4) شيل النسخة المكررة deep.html وهوكها من build.mjs
if os.path.exists('deep.html'):
    os.remove('deep.html')
mm = open(b, encoding='utf-8').read()
start = mm.find("/* صفحة نموذج العمق: بيانات + صفحة")
if start != -1:
    end = mm.index("}\n\n", start) + 3
    mm = mm[:start] + mm[end:]
    open(b, 'w', encoding='utf-8').write(mm)

# 5) كارت صفحة الطلبة يشاور على depth.html
st = 'students.html'
h = open(st, encoding='utf-8').read()
h = h.replace('<a href="deep.html">افتح صفحة نموذج العمق</a>', '<a href="depth.html">افتح صفحة نموذج العمق</a>')
open(st, 'w', encoding='utf-8').write(h)

# 6) جارد الموبايل: depth.html بدل deep.html
c2 = 'build/check_mobile.py'
s2 = open(c2, encoding='utf-8').read()
s2 = s2.replace("'deep.html', 'deep.html?id=tort-claim', 'faculty-subjects.html',", "'faculty-subjects.html',")
open(c2, 'w', encoding='utf-8').write(s2)
print('published depth.html; deep.html removed:', not os.path.exists('deep.html'))
