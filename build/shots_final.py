import base64, json, os, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS
from PIL import Image

W, H = 390, 844
frame = '/downloads/ll/_frame.html'
jobs = [('welcome', 'index.html', None),
        ('students-sum', 'students.html?tab=summaries', None),
        ('sum-index', 'summaries.html?law=civil-code', None),
        ('sum-index2', 'summaries.html?law=civil-code', 900),
        ('cases', 'cases.html', None),
        ('drawer', 'laws.html', 'drawer')]


def make_frame(src):
    open(frame, 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}'
        'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
        '<iframe id="f" src="%s"></iframe></body></html>' % (W, H, src))


proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--allow-file-access-from-files", "--hide-scrollbars",
                         "--window-size=520,900", "--remote-debugging-port=9280",
                         "--user-data-dir=/tmp/cdpprof60", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(60):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9280/json/list", timeout=2))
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
    for name, src, mode in jobs:
        make_frame(src)
        ws.call("Page.navigate", {"url": "file://" + frame})
        time.sleep(2.6)
        expr = """(function(){
          var w=document.getElementById('f').contentWindow, d=w.document, out={};
          out.iw=w.innerWidth; out.sw=d.documentElement.scrollWidth;
          if (%s === 'drawer') { var b=d.getElementById('menu-btn'); if(b) b.click(); }
          if (%s) { w.scrollTo(0, %s); }
          var dr=d.getElementById('drawer');
          out.drawerOpen = dr ? (!dr.hidden && dr.classList.contains('is-open')) : null;
          out.drawerLinks = dr ? dr.querySelectorAll('a').length : 0;
          out.sums = d.querySelectorAll('.sum-item').length;
          out.stuCards = d.querySelectorAll('.stu-card').length;
          out.topics = d.querySelectorAll('.xrefs--topic').length;
          return JSON.stringify(out);
        })()""" % (json.dumps(mode), json.dumps(mode if isinstance(mode, int) else None),
                   mode if isinstance(mode, int) else '0')
        res = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        print(name, res["result"].get("value"))
        time.sleep(0.4)
        shot = ws.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
        raw = base64.b64decode(shot["data"])
        tmp = '/tmp/%s.full.png' % name
        open(tmp, 'wb').write(raw)
        Image.open(tmp).crop((0, 0, W, H)).save('/downloads/%s.png' % name)
        os.remove(tmp)
finally:
    proc.terminate()
