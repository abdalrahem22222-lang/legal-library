import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS


def shoot(ws, w, h, fac, yr, out, scroll=False):
    ws.call("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 2, "mobile": w < 500})
    ws.call("Page.navigate", {"url": "file:///downloads/ll/faculty-subjects.html"})
    time.sleep(2.5)
    js = """(function(){var f=document.getElementById('fs-faculty'),y=document.getElementById('fs-year');
      f.value='%s';f.dispatchEvent(new Event('change'));y.value='%s';y.dispatchEvent(new Event('change'));
      %s
      var o=document.getElementById('fs-out');
      return JSON.stringify({title:(document.querySelector('h1')||{}).innerText,
        heads:document.querySelectorAll('.doc-head').length,
        outTop: Math.round(o.getBoundingClientRect().top), vh: window.innerHeight,
        overflowX: document.documentElement.scrollWidth > window.innerWidth});})()""" % (
        fac, yr, "document.getElementById('fs-out').scrollIntoView({block:'start'});" if scroll else "")
    r = ws.call("Runtime.evaluate", {"expression": js, "returnByValue": True})
    print(w, out, r.get("result", {}).get("value"))
    time.sleep(0.4)
    img = ws.call("Page.captureScreenshot", {"format": "png"})
    open(out, 'wb').write(base64.b64decode(img["data"]))


def main():
    proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                             "--hide-scrollbars", "--allow-file-access-from-files",
                             "--remote-debugging-port=9233", "--user-data-dir=/tmp/cdpprof11", "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        ws_url = None
        for _ in range(40):
            try:
                data = json.load(urllib.request.urlopen("http://127.0.0.1:9233/json/list", timeout=2))
                pages = [d for d in data if d.get("type") == "page"]
                if pages:
                    ws_url = pages[0]["webSocketDebuggerUrl"]; break
            except Exception:
                pass
            time.sleep(0.25)
        ws = WS(ws_url)
        ws.call("Page.enable"); ws.call("Runtime.enable")
        shoot(ws, 390, 844, 'mansoura-law', 3, '/downloads/h205-390-top.png')
        shoot(ws, 390, 844, 'mansoura-law', 3, '/downloads/h205-390-table.png', scroll=True)
        shoot(ws, 1278, 900, 'mansoura-law', 3, '/downloads/h205-1278-top.png')
        shoot(ws, 390, 844, 'sohag-law', 3, '/downloads/h205-390-sohag.png', scroll=True)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except Exception:
            proc.kill()


main()
