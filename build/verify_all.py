"""Full verification of every page at 390px: errors, render, overflow, links."""
import json, os, re, subprocess, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp_shot import WS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 390, 844
frame = ROOT + '/_frame.html'

LAWS = ['civil-code', 'constitution-2014', 'civil-procedure', 'companies-law', 'penal-code',
        'labor-law', 'commerce-law', 'crim-procedure', 'labor-law-2025', 'crim-procedure-2025',
        'ps-1920', 'ps-1929', 'ps-proc-2000']

pages = ['index.html', 'laws.html', 'summaries.html', 'search.html', 'about.html', 'cases.html',
         'forms.html', 'procedures.html', 'books.html', 'memos.html', 'principles.html',
         'references.html', 'students.html?tab=summaries', 'students.html?tab=breakdown',
         'students.html?tab=bank', 'students.html?tab=applied', 'search.html?q=نفقة',
         'search.html?cat=constitution', 'search.html?cat=laws',
         'laws-index.html', 'services.html', 'international.html', 'calculators.html',
         'morath-calc.html', 'principles-archive.html', 'glossary.html']
pages += ['document.html?id=' + x for x in LAWS]
pages += ['summaries.html?law=' + x for x in LAWS]


def make_frame(src):
    open(frame, 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}'
        'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
        '<iframe id="f" src="%s"></iframe></body></html>' % (W, H, src))


proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--allow-file-access-from-files", "--hide-scrollbars",
                         "--window-size=520,900", "--remote-debugging-port=9270",
                         "--user-data-dir=/tmp/cdpprof50", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
rows = []
links = set()
try:
    ws_url = None
    for _ in range(60):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9270/json/list", timeout=2))
            pgs = [d for d in data if d.get("type") == "page"]
            if pgs:
                ws_url = pgs[0]["webSocketDebuggerUrl"]
                break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url)
    ws.call("Page.enable")
    ws.call("Runtime.enable")
    ws.call("Log.enable")

    for src in pages:
        make_frame(src)
        ws.call("Page.navigate", {"url": "file://" + frame})
        time.sleep(1.6)
        expr = """(function(){
          var w=document.getElementById('f').contentWindow, d=w.document, out={};
          out.iw=w.innerWidth; out.sw=d.documentElement.scrollWidth;
          var mn=d.querySelector('main');
          out.chars= mn? mn.innerText.replace(/\\s+/g,' ').trim().length : 0;
          out.items= mn? mn.querySelectorAll('article,li,.card,.doc-row,.ref-card,.form-card,.case-card,.sum-item,.stu-card').length : 0;
          out.h1= (d.querySelector('h1')||{}).innerText || '';
          out.links= Array.prototype.map.call(d.querySelectorAll('a[href]'), function(a){return a.getAttribute('href');})
                    .filter(function(h){return h && !/^(https?:|mailto:|#|tel:)/.test(h);});
          var b=d.getElementById('menu-btn');
          out.btn= !!b;
          if(b){ b.click(); }
          var dr=d.getElementById('drawer');
          out.drawer= dr ? {open: !dr.hidden, links: dr.querySelectorAll('a').length} : null;
          if(dr){ Array.prototype.forEach.call(dr.querySelectorAll('a[href]'), function(a){ out.links.push(a.getAttribute('href')); }); }
          if(b){ b.click(); }
          return JSON.stringify(out);
        })()"""
        res = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        val = res["result"].get("value")
        rows.append((src, json.loads(val) if val else None))
        if val:
            for h in json.loads(val)["links"]:
                links.add(h.split('#')[0])
finally:
    proc.terminate()

ok = 0
problems = []
for src, d in rows:
    if not d:
        problems.append((src, 'no data'))
        continue
    issues = []
    if d['sw'] > d['iw']:
        issues.append('overflow %d>%d' % (d['sw'], d['iw']))
    if d['chars'] < 120:
        issues.append('thin text %d chars' % d['chars'])
    if not d['btn']:
        issues.append('no menu button')
    if not d['drawer'] or not d['drawer']['open']:
        issues.append('drawer did not open')
    if issues:
        problems.append((src, '; '.join(issues)))
    else:
        ok += 1

print('PAGES OPENED:', len(rows), 'PASSED:', ok, 'FAILED:', len(problems))
for p in problems:
    print('  FAIL', p[0], '->', p[1])

# link targets
missing = []
for h in sorted(links):
    path = h.split('?')[0]
    if not path:
        continue
    if not os.path.exists(os.path.join(ROOT, path)):
        missing.append(h)
print('UNIQUE INTERNAL LINKS:', len(links), 'MISSING FILES:', len(missing))
for m in missing:
    print('  MISSING', m)
