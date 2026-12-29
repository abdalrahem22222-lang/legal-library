import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

TARGETS = [
    ('bg-bar-list', '/downloads/h209-390-fees.png'),
    ('bg-services', '/downloads/h206-390-services.png'),
    ('bg-p2-1', '/downloads/h206-390-offices.png'),
    ('bg-session-terms', '/downloads/h206-390-session.png'),
    ('bg-exec-terms', '/downloads/h206-390-exec.png'),
]


def main():
    proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                             "--hide-scrollbars", "--allow-file-access-from-files",
                             "--remote-debugging-port=9235", "--user-data-dir=/tmp/cdpprof13", "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        ws_url = None
        for _ in range(40):
            try:
                data = json.load(urllib.request.urlopen("http://127.0.0.1:9235/json/list", timeout=2))
                pages = [d for d in data if d.get("type") == "page"]
                if pages:
                    ws_url = pages[0]["webSocketDebuggerUrl"]; break
            except Exception:
                pass
            time.sleep(0.25)
        ws = WS(ws_url)
        ws.call("Page.enable"); ws.call("Runtime.enable")
        ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
        ws.call("Page.navigate", {"url": "file:///downloads/ll/beginner.html"})
        time.sleep(3.0)
        r = ws.call("Runtime.evaluate", {"expression": """(function(){
            var t=document.body.innerText;
            return JSON.stringify({stale: (t.match(/مستني مصدر/g)||[]).length,
              trainee: (document.getElementById('bg-trainee')||{}).innerText ? document.getElementById('bg-trainee').innerText.slice(0,80) : 'EMPTY',
              services: (document.getElementById('bg-services')||{}).innerText ? document.getElementById('bg-services').innerText.slice(0,60) : 'EMPTY',
              session: document.querySelectorAll('#bg-session-terms .gl-entry').length,
              exec: document.querySelectorAll('#bg-exec-terms .gl-entry').length,
              offices: document.querySelectorAll('#bg-offices .chip').length,
              overflowX: document.documentElement.scrollWidth > window.innerWidth});})()""",
            "returnByValue": True})
        print('PROBE', r.get("result", {}).get("value"))
        for anchor, out in TARGETS:
            ws.call("Runtime.evaluate", {"expression": "var el=document.getElementById('%s'); var h=el? el.querySelector('h3'):null; (h||el||document.body).scrollIntoView({block:'start'}); 1" % anchor, "returnByValue": True})
            time.sleep(0.4)
            img = ws.call("Page.captureScreenshot", {"format": "png"})
            open(out, 'wb').write(base64.b64decode(img["data"]))
            print('shot', out, os.path.getsize(out))
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except Exception:
            proc.kill()


main()
