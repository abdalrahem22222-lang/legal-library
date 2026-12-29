import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
                         "--allow-file-access-from-files", "--remote-debugging-port=9243", "--user-data-dir=/tmp/cdpprof17", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(40):
        try:
            d = json.load(urllib.request.urlopen("http://127.0.0.1:9243/json/list", timeout=2))
            p = [x for x in d if x.get("type") == "page"]
            if p:
                ws_url = p[0]["webSocketDebuggerUrl"]; break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url)
    ws.call("Page.enable"); ws.call("Runtime.enable")
    ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
    ws.call("Page.navigate", {"url": "file:///downloads/ll/document.html?id=civil-procedure"})
    time.sleep(6)
    probe = """(function(){var c=document.querySelector('.deep-link');
      return JSON.stringify({found: !!c, text: c ? c.innerText.slice(0,120) : '',
        art248: !!document.getElementById('a248'),
        overflowX: document.documentElement.scrollWidth > window.innerWidth});})()"""
    r = ws.call("Runtime.evaluate", {"expression": probe, "returnByValue": True})
    print('PROBE', r.get("result", {}).get("value"))
    ws.call("Runtime.evaluate", {"expression": "var c=document.querySelector('.deep-link'); if(c){c.scrollIntoView({block:'center'});} 1", "returnByValue": True})
    time.sleep(0.5)
    img = ws.call("Page.captureScreenshot", {"format": "png"})
    open('/downloads/h211-390-article-link.png', 'wb').write(base64.b64decode(img["data"]))
    print('shot ok', os.path.getsize('/downloads/h211-390-article-link.png'))
finally:
    proc.terminate()
