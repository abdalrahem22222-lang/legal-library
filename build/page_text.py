import json, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

W, H = 390, 844
pages = sys.argv[1:] or ['search.html?cat=decrees']
frame = '/downloads/ll/_frame.html'


def make_frame(src):
    open(frame, 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}'
        'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
        '<iframe id="f" src="%s"></iframe></body></html>' % (W, H, src))


proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--allow-file-access-from-files", "--hide-scrollbars",
                         "--window-size=520,900", "--remote-debugging-port=9260",
                         "--user-data-dir=/tmp/cdpprof40", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(40):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9260/json/list", timeout=2))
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
    for src in pages:
        make_frame(src)
        ws.call("Page.navigate", {"url": "file://" + frame})
        time.sleep(2.5)
        expr = "(function(){var w=document.getElementById('f').contentWindow,d=w.document;var mn=d.querySelector('main');return mn?mn.innerText.replace(/\\s+/g,' ').slice(0,600):'';})()"
        res = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        print('==', src)
        print(res["result"].get("value"))
finally:
    proc.terminate()
