import base64, json, os, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS
from PIL import Image

W, H = 390, 844
frame = '/downloads/ll/_frame.html'
jobs = [('qb-list', 'students.html?tab=bank', None),
        ('qb-open', 'students.html?tab=bank&ql=civil-code', 'open')]


def make_frame(src):
    open(frame, 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}'
        'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
        '<iframe id="f" src="%s"></iframe></body></html>' % (W, H, src))


proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--allow-file-access-from-files", "--hide-scrollbars",
                         "--window-size=520,900", "--remote-debugging-port=9310",
                         "--user-data-dir=/tmp/cdpprof90", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(40):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9310/json/list", timeout=2))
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
        time.sleep(3.0)
        expr = """(function(){var w=document.getElementById('f').contentWindow,d=w.document,out={};
          out.iw=w.innerWidth; out.sw=d.documentElement.scrollWidth;
          out.details=d.querySelectorAll('details.qa').length;
          out.arts=d.querySelectorAll('.qb-art').length;
          out.chips=d.querySelectorAll('.filters .filter').length;
          if(%s){ var f=d.querySelector('details.qa'); if(f){ f.open=true; f.scrollIntoView({block:'start'}); } }
          out.openCount=d.querySelectorAll('details.qa[open]').length;
          return JSON.stringify(out);})()""" % ('true' if mode == 'open' else 'false')
        res = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        print(name, res["result"].get("value"))
        time.sleep(0.5)
        shot = ws.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
        open('/tmp/%s.png' % name, 'wb').write(base64.b64decode(shot["data"]))
        Image.open('/tmp/%s.png' % name).crop((0, 0, W, H)).save('/downloads/%s.png' % name)
finally:
    proc.terminate()
