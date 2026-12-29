import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
                         "--allow-file-access-from-files", "--remote-debugging-port=9249", "--user-data-dir=/tmp/cdpprof23", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(40):
        try:
            d = json.load(urllib.request.urlopen("http://127.0.0.1:9249/json/list", timeout=2))
            p = [x for x in d if x.get("type") == "page"]
            if p:
                ws_url = p[0]["webSocketDebuggerUrl"]; break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url)
    ws.call("Page.enable"); ws.call("Runtime.enable")
    ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
    ws.call("Page.navigate", {"url": "file:///downloads/ll/references.html"})
    time.sleep(2.5)
    probe = """(function(){var t=document.body.innerText;
      return JSON.stringify({groups:document.querySelectorAll('.sum-law').length,
        scc:t.indexOf('المحكمة الدستورية')>=0, bar:t.indexOf('نقابة المحامين')>=0,
        tax:t.indexOf('مصلحة الضرائب')>=0, ifta:t.indexOf('دار الإفتاء')>=0,
        links:document.querySelectorAll('a[href^="http"]').length,
        overflowX:document.documentElement.scrollWidth>window.innerWidth});})()"""
    r = ws.call("Runtime.evaluate", {"expression": probe, "returnByValue": True})
    print('PROBE', r.get("result", {}).get("value"))
    ws.call("Runtime.evaluate", {"expression": "var e=[].slice.call(document.querySelectorAll('h2,h3')).filter(function(x){return x.innerText.indexOf('جهات رسمية')>=0;})[0]; if(e){e.scrollIntoView({block:'start'});} 1", "returnByValue": True})
    time.sleep(0.4)
    img = ws.call("Page.captureScreenshot", {"format": "png"})
    open('/downloads/h218-390-refs.png', 'wb').write(base64.b64decode(img["data"]))
    print('shot', os.path.getsize('/downloads/h218-390-refs.png'))
finally:
    proc.terminate()
