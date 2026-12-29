import base64, json, os, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS
from PIL import Image

W, H = 390, 844
frame = '/downloads/ll/_frame.html'
jobs = [
    ('a-index-top', 'index.html', 0),
    ('a-index-contents', 'index.html', 620),
    ('a-cases', 'cases.html', 700),
    ('a-references', 'references.html', 300),
    ('a-books', 'books.html', 260),
    ('a-fees-head', 'document.html?id=judicial-fees-1944', 0),
    ('a-search', 'search.html', 240),
    ('a-404', '404.html', 120),
    ('a-about', 'about.html', 700),
]


def make_frame(src):
    open(frame, 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}'
        'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
        '<iframe id="f" src="%s"></iframe></body></html>' % (W, H, src))


proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--allow-file-access-from-files", "--hide-scrollbars",
                         "--window-size=520,900", "--remote-debugging-port=9284",
                         "--user-data-dir=/tmp/cdpprof-audit", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(60):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9284/json/list", timeout=2))
            pgs = [d for d in data if d.get("type") == "page"]
            if pgs:
                ws_url = pgs[0]["webSocketDebuggerUrl"]
                break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url)
    ws.call("Page.enable"); ws.call("Runtime.enable")
    for name, src, y in jobs:
        make_frame(src)
        ws.call("Page.navigate", {"url": "file://" + frame})
        time.sleep(2.8)
        expr = """(function(){
          var w=document.getElementById('f').contentWindow, d=w.document;
          w.scrollTo(0, %d);
          return JSON.stringify({iw:w.innerWidth, sw:d.documentElement.scrollWidth,
            cards:d.querySelectorAll('.case-card,.ref-card,.book-card,.doc-card').length,
            xrefs:d.querySelectorAll('.case-card .xref').length});
        })()""" % y
        res = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        print(name, res["result"].get("value"))
        time.sleep(0.5)
        shot = ws.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
        raw = base64.b64decode(shot["data"])
        tmp = '/tmp/%s.full.png' % name
        open(tmp, 'wb').write(raw)
        Image.open(tmp).crop((0, 0, W, H)).save('/downloads/%s.png' % name)
        os.remove(tmp)
finally:
    proc.terminate()
