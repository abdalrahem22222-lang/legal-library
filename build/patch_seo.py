import io, re

# students notice: be accurate about what is real and what is training material
p = 'students.html'
s = io.open(p, encoding='utf-8').read()
old = '<div><b>كل ما هنا مادة تدريبية.</b> الملخصات والأسئلة مكتوبة لمساعدتك على المذاكرة والمراجعة، والإجابات مختصرة ومرتبة على نقاط.</div>'
new = '<div><b>الشروح من المكتبة نفسها، والتدريبات مكتوبة للمذاكرة.</b> تبويب الملخصات يعرض شروح مواد القوانين كما هي في صفحاتها، أما بنك الأسئلة والتفكيك والقضايا التطبيقية فمادة تدريبية مختصرة ومرتبة على نقاط.</div>'
assert old in s
s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('students notice updated')

# ---- sitemap + robots generation appended to build ----
p = 'build/build.mjs'
s = io.open(p, encoding='utf-8').read()
if 'sitemap.xml' not in s:
    block = r'''
/* ---------- sitemap.xml + robots.txt ---------- */
const BASE = 'https://abdalrahem22222-lang.github.io/legal-library/';
const EXCLUDE_SITEMAP = ['admin.html', 'guide.html', '_frame.html', 'offline'];
const sitemapPages = PUBLIC_HTML.filter((f) => !EXCLUDE_SITEMAP.includes(f));
const lawIds = Object.keys(laws);
const urls = [];
sitemapPages.forEach((f) => urls.push({ loc: BASE + f, pri: f === 'index.html' ? '1.0' : '0.8' }));
lawIds.forEach((id) => {
  urls.push({ loc: BASE + 'document.html?id=' + encodeURIComponent(id), pri: '0.9' });
  urls.push({ loc: BASE + 'summaries.html?law=' + encodeURIComponent(id), pri: '0.7' });
});
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => '  <url>\n    <loc>' + u.loc.replace(/&/g, '&amp;') + '</loc>\n' +
    '    <lastmod>' + updatedIso + '</lastmod>\n    <priority>' + u.pri + '</priority>\n  </url>').join('\n') +
  '\n</urlset>\n';
wr('sitemap.xml', sitemap);
wr('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /guide.html\n\nSitemap: ' + BASE + 'sitemap.xml\n');
console.log('sitemap:', urls.length, 'urls | robots.txt written');
'''
    marker = "console.log('precache:', precache.length, 'files | sw version:', VERSION);"
    assert marker in s
    s = s.replace(marker, block + '\n' + marker)
    io.open(p, 'w', encoding='utf-8').write(s)
    print('build.mjs patched')
else:
    print('build.mjs already has sitemap')
