import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
                         "--allow-file-access-from-files", "--remote-debugging-port=9241", "--user-data-dir=/tmp/cdpprof15", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(40):
        try:
            d = json.load(urllib.request.urlopen("http://127.0.0.1:9241/json/list", timeout=2))
            p = [x for x in d if x.get("type") == "page"]
            if p:
                ws_url = p[0]["webSocketDebuggerUrl"]; break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url)
    ws.call("Page.enable"); ws.call("Runtime.enable")
    ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
    ws.call("Page.navigate", {"url": "file:///downloads/ll/depth.html"})
    time.sleep(3)
    probe = """(function(){var t=document.body.innerText;
      return JSON.stringify({h2:document.querySelectorAll('h2').length,
        practice:(t.match(/إرشاد عملي/g)||[]).length,
        links:document.querySelectorAll('a[href*="document.html"]').length,
        overflowX:document.documentElement.scrollWidth>window.innerWidth,
        chars:t.length});})()"""
    r = ws.call("Runtime.evaluate", {"expression": probe, "returnByValue": True})
    print('PROBE', r.get("result", {}).get("value"))
    for y, name in [(0, 'top'), (600, 'menu'), (1500, 'mid')]:
        ws.call("Runtime.evaluate", {"expression": "window.scrollTo(0,%d);1" % y, "returnByValue": True})
        time.sleep(0.35)
        img = ws.call("Page.captureScreenshot", {"format": "png"})
        out = '/downloads/h210-depth-%s.png' % name
        open(out, 'wb').write(base64.b64decode(img["data"]))
        print('shot', out, os.path.getsize(out))
finally:
    proc.terminate()
