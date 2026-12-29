import json, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS
W, H = 390, 844
open('/downloads/ll/_frame.html', 'w', encoding='utf-8').write(
    '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}'
    'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
    '<iframe id="f" src="document.html?id=state-council"></iframe></body></html>' % (W, H))
p = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                      "--allow-file-access-from-files", "--hide-scrollbars",
                      "--window-size=520,900", "--remote-debugging-port=9320",
                      "--user-data-dir=/tmp/cdpprof95", "about:blank"],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    u = None
    for _ in range(40):
        try:
            d = json.load(urllib.request.urlopen("http://127.0.0.1:9320/json/list", timeout=2))
            pg = [x for x in d if x.get("type") == "page"]
            if pg:
                u = pg[0]["webSocketDebuggerUrl"]
                break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(u)
    ws.call("Page.enable")
    ws.call("Runtime.enable")
    ws.call("Page.navigate", {"url": "file:///downloads/ll/_frame.html"})
    time.sleep(3.5)
    expr = """(function(){var w=document.getElementById('f').contentWindow,d=w.document,out={};
      out.title=(d.querySelector('.doc-title')||{}).innerText||'';
      out.articles=d.querySelectorAll('article.article').length;
      out.explain=d.querySelectorAll('.explain').length;
      var chips=Array.prototype.map.call(d.querySelectorAll('.article__verified'),function(a){return a.innerText.trim();});
      var c={}; chips.forEach(function(x){c[x]=(c[x]||0)+1});
      out.chips=c;
      out.iw=w.innerWidth; out.sw=d.documentElement.scrollWidth;
      out.sumPoints=(d.querySelector('.vsum, .doc-summary, .summary-points')||{}).innerText||'';
      return JSON.stringify(out);})()"""
    r = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
    print(r["result"].get("value"))
finally:
    p.terminate()
