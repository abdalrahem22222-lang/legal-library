import base64, json, os, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS
from PIL import Image

W, H = 390, 844
frame = '/downloads/ll/_frame.html'
jobs = [('sc-law', 'document.html?id=state-council', 0)]

def make_frame(src):
    open(frame, 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}'
        'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
        '<iframe id="f" src="%s"></iframe></body></html>' % (W, H, src))

proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--allow-file-access-from-files", "--hide-scrollbars",
                         "--window-size=520,900", "--remote-debugging-port=9311",
                         "--user-data-dir=/tmp/cdpprof91", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(40):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9311/json/list", timeout=2))
            pgs = [d for d in data if d.get("type") == "page"]
            if pgs:
                ws_url = pgs[0]["webSocketDebuggerUrl"]; break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url)
    ws.call("Page.enable"); ws.call("Runtime.enable")
    for name, src, y in jobs:
        make_frame(src)
        ws.call("Page.navigate", {"url": "file://" + frame})
        time.sleep(3.2)
        expr = """(function(){var w=document.getElementById('f').contentWindow,d=w.document;
          w.scrollTo(0,%d);
          var out={iw:w.innerWidth, sw:d.documentElement.scrollWidth,
                   h1:(d.querySelector('h1')||{}).textContent||'',
                   cards:d.querySelectorAll('.sum-law').length,
                   arts:d.querySelectorAll('article, .law-article, .acc').length,
                   links:d.querySelectorAll('a[href^="https"]').length};
          return JSON.stringify(out);})()""" % y
        res = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        print(name, res["result"].get("value"))
        time.sleep(0.8)
        shot = ws.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
        open('/tmp/%s.png' % name, 'wb').write(base64.b64decode(shot["data"]))
        Image.open('/tmp/%s.png' % name).crop((0, 0, W, H)).save('/downloads/%s.png' % name)
finally:
    proc.terminate()
