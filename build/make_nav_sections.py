# -*- coding: utf-8 -*-
"""يولّد assets/js/nav-sections.js: قائمة أقسام كل صفحة في الدرج، مستخرجة من الصفحة نفسها بعد رسمها.
الأولوية: روابط تصنيفات الصفحة (شرائح الفلترة) لأنها لينكات حقيقية بالفعل، وإلا العناوين اللي ليها أنكور فريد.
مفيش قوائم مكتوبة بإيد، ومفيش تسلسل مُختلق: الصفحة اللي ملهاش تصنيفات تفضل لينك عادي."""
import sys, json, subprocess, time, urllib.request, os, re, io

ROOT = '/downloads/ll'
OUT = os.path.join(ROOT, 'assets/js/nav-sections.js')
PAGES = ['laws.html', 'summaries.html', 'laws-index.html', 'books.html', 'memos.html', 'cases.html',
         'forms.html', 'procedures.html', 'students.html', 'glossary.html',
         'references.html', 'principles.html', 'services.html', 'international.html',
         'calculators.html', 'courts.html', 'morath-calc.html']

JS = r"""(function(){
  function txt(el){ return (el.textContent||'').trim().replace(/\s+/g,' '); }
  var out = { filters: [], heads: [] };
  var seen = {};
  var fl = document.querySelectorAll('.filters a, [class*="filter"] a, [role="tablist"] a');
  for (var i=0;i<fl.length;i++){
    var a = fl[i];
    if (a.closest('.drawer')) continue;
    var t = txt(a).replace(/\s*[٠-٩0-9]+\s*$/, '').trim();
    if (!t || t.length > 28 || t === 'الكل') continue;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') continue;
    if (seen['f:'+t]) continue;
    seen['f:'+t] = 1;
    out.filters.push({ title: t, href: href });
  }
  var main = document.querySelector('main') || document.body;
  var hs = main.querySelectorAll('h1, h2, h3');
  for (var j=0;j<hs.length;j++){
    var h = hs[j], el = h, id = h.id || '';
    while (!id && el && el !== document.body) { el = el.parentElement; if (el) id = el.id || ''; }
    if (!id || seen['h:'+id]) continue;
    var n = 0;
    try { n = document.querySelectorAll('[id="'+id+'"]').length; } catch(e){ n = 1; }
    if (n > 2) continue;
    var t2 = txt(h);
    if (!t2 || t2.length > 40) continue;
    seen['h:'+id] = 1;
    out.heads.push({ id: id, title: t2 });
  }
  return JSON.stringify(out);
})()"""

sys.path.insert(0, os.path.join(ROOT, 'build'))
from cdp_shot import WS

proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--allow-file-access-from-files", "--window-size=390,844",
                         "--remote-debugging-port=9235", "--user-data-dir=/tmp/cdpprof-nav3", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
data = {}
try:
    ws_url = None
    for _ in range(60):
        try:
            lst = json.load(urllib.request.urlopen("http://127.0.0.1:9235/json/list", timeout=2))
            pages = [d for d in lst if d.get("type") == "page"]
            if pages:
                ws_url = pages[0]["webSocketDebuggerUrl"]; break
        except Exception:
            pass
        time.sleep(0.25)
    if not ws_url:
        raise SystemExit('nav-sections: Chrome لم يفتح')
    ws = WS(ws_url); ws.call("Page.enable"); ws.call("Runtime.enable")
    for fname in PAGES:
        ws.call("Page.navigate", {"url": "file://" + os.path.join(ROOT, fname)})
        time.sleep(1.9)
        r = ws.call("Runtime.evaluate", {"expression": JS, "returnByValue": True})
        try:
            got = json.loads(r.get("result", {}).get("value") or '{}')
        except Exception:
            got = {}
        filters = got.get('filters') or []
        heads = got.get('heads') or []
        if 2 <= len(filters) <= 16:
            data[fname] = {'kind': 'filters', 'items': [{'title': f['title'], 'href': f['href']} for f in filters]}
        elif 2 <= len(heads) <= 16:
            data[fname] = {'kind': 'heads', 'items': [{'title': h['title'], 'href': fname + '#' + h['id']} for h in heads]}
        print('  %-20s filters=%d heads=%d' % (fname, len(filters), len(heads)))
finally:
    proc.terminate()
    try:
        proc.wait(timeout=10)
    except Exception:
        proc.kill()

src = io.open(os.path.join(ROOT, 'beginner.html'), encoding='utf-8').read()
marks = []
for m in re.finditer(r'<h2 class="about-h2"[^>]*id="([^"]+)"[^>]*>(.*?)</h2>', src, re.S):
    marks.append((m.start(), 'part', m.group(1), re.sub(r'<[^>]+>', '', m.group(2)).strip()))
for m in re.finditer(r'<h3 class="bg-sub"[^>]*id="([^"]+)"[^>]*>(.*?)</h3>', src, re.S):
    marks.append((m.start(), 'sub', m.group(1), re.sub(r'<[^>]+>', '', m.group(2)).strip()))
marks.sort()
parts = []
for pos, kind, pid, title in marks:
    if kind == 'part':
        parts.append({'title': title, 'href': 'beginner.html#' + pid, 'items': []})
    elif parts:
        parts[-1]['items'].append({'title': title, 'href': 'beginner.html#' + pid})
data['beginner.html'] = {'kind': 'parts', 'items': parts}

io.open(OUT, 'w', encoding='utf-8').write(
    '/* أقسام الدرج — مولّدة من صفحات الموقع وقت البناء بـ build/make_nav_sections.py، متعدّلهاش بإيدك */\n'
    'window.NAV_SECTIONS = ' + json.dumps(data, ensure_ascii=False) + ';\n')
print('nav sections:', ', '.join('%s(%s)=%d' % (k, v['kind'], len(v['items'])) for k, v in data.items()))
