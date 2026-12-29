import io

p = 'build/build.mjs'
s = io.open(p, encoding='utf-8').read()
old = "const sitemapPages = PUBLIC_HTML.filter((f) => !EXCLUDE_SITEMAP.includes(f));"
new = "const sitemapPages = PUBLIC_HTML.filter((f) => !EXCLUDE_SITEMAP.includes(f) && f !== 'document.html');"
assert old in s
s = s.replace(old, new)
io.open(p, 'w', encoding='utf-8').write(s)
print('sitemap page list fixed')
