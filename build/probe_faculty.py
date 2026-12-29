import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

CASES = [
    ('tanta-law', 1, '/downloads/h221-tanta1.png'),
    ('tanta-law', 4, '/downloads/h221-tanta4.png'),
]

JS = """(function(){
  var f=document.getElementById('fs-faculty'), y=document.getElementById('fs-year');
  f.value='%s'; f.dispatchEvent(new Event('change'));
  y.value='%s'; y.dispatchEvent(new Event('change'));
  var out=document.getElementById('fs-out');
  var links=[].map.call(out.querySelectorAll('a'), function(a){return a.getAttribute('href');});
  return JSON.stringify({count: document.getElementById('fs-count').textContent,
    text: out.innerText.slice(0, 1400), links: links,
    tables: out.querySelectorAll('table').length,
    rows: out.querySelectorAll('tbody tr').length});
})()"""


def main():
    proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                             "--hide-scrollbars", "--allow-file-access-from-files",
                             "--remote-debugging-port=9231", "--user-data-dir=/tmp/cdpprof10", "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        ws_url = None
        for _ in range(40):
            try:
                data = json.load(urllib.request.urlopen("http://127.0.0.1:9231/json/list", timeout=2))
                pages = [d for d in data if d.get("type") == "page"]
                if pages:
                    ws_url = pages[0]["webSocketDebuggerUrl"]; break
            except Exception:
                pass
            time.sleep(0.25)
        ws = WS(ws_url)
        ws.call("Page.enable"); ws.call("Runtime.enable")
        ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
        ws.call("Page.navigate", {"url": "file:///downloads/ll/faculty-subjects.html"})
        time.sleep(2.5)
        for fac, yr, shot in CASES:
            r = ws.call("Runtime.evaluate", {"expression": JS % (fac, yr), "returnByValue": True})
            val = r.get("result", {}).get("value")
            print('=== %s y%s' % (fac, yr))
            print(val)
            sc = ws.call("Runtime.evaluate", {"expression": "window.scrollTo(0,0); 1", "returnByValue": True})
            time.sleep(0.3)
            img = ws.call("Page.captureScreenshot", {"format": "png"})
            open(shot, 'wb').write(base64.b64decode(img["data"]))
            print('shot', shot, os.path.getsize(shot))
            ws.call("Runtime.evaluate", {"expression": "document.getElementById('fs-out').scrollIntoView({block:'start'}); 1", "returnByValue": True})
            time.sleep(0.4)
            img2 = ws.call("Page.captureScreenshot", {"format": "png"})
            shot2 = shot.replace('.png', '-tbl.png')
            open(shot2, 'wb').write(base64.b64decode(img2["data"]))
            print('shot', shot2, os.path.getsize(shot2))
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except Exception:
            proc.kill()


main()
