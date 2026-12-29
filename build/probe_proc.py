import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

FIND = """(function(){
  var h=[].filter.call(document.querySelectorAll('#proc-list h2'), function(e){return e.textContent.indexOf('%s')>-1;})[0];
  if(!h) return 'NOTFOUND';
  var card=h.closest('article')||h.parentElement;
  card.scrollIntoView({block:'start'});
  return card.innerText.slice(0,1200);
})()"""

def main():
    proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                             "--hide-scrollbars", "--allow-file-access-from-files",
                             "--remote-debugging-port=9242", "--user-data-dir=/tmp/cdpprof12", "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        ws_url = None
        for _ in range(40):
            try:
                data = json.load(urllib.request.urlopen("http://127.0.0.1:9242/json/list", timeout=2))
                pages = [d for d in data if d.get("type") == "page"]
                if pages:
                    ws_url = pages[0]["webSocketDebuggerUrl"]; break
            except Exception:
                pass
            time.sleep(0.25)
        ws = WS(ws_url)
        ws.call("Page.enable"); ws.call("Runtime.enable")
        ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
        ws.call("Page.navigate", {"url": "file:///downloads/ll/procedures.html"})
        time.sleep(3.0)
        for name, shot in [('دعوى النفقة', '/downloads/h222-nafaqa.png'), ('شيك مرتجع', '/downloads/h222-cheque.png')]:
            r = ws.call("Runtime.evaluate", {"expression": FIND % name, "returnByValue": True})
            print('==', name, '->', (r.get('result', {}).get('value') or '')[:900])
            time.sleep(0.4)
            img = ws.call("Page.captureScreenshot", {"format": "png"})
            open(shot, 'wb').write(base64.b64decode(img["data"]))
            print('shot', shot, os.path.getsize(shot))
        # عرض أفقي؟
        r = ws.call("Runtime.evaluate", {"expression": "document.documentElement.scrollWidth + 'x' + window.innerWidth", "returnByValue": True})
        print('width:', r.get('result', {}).get('value'))
    finally:
        proc.terminate()

main()
