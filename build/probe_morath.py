import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
                         "--allow-file-access-from-files", "--remote-debugging-port=9245", "--user-data-dir=/tmp/cdpprof19", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(40):
        try:
            d = json.load(urllib.request.urlopen("http://127.0.0.1:9245/json/list", timeout=2))
            p = [x for x in d if x.get("type") == "page"]
            if p:
                ws_url = p[0]["webSocketDebuggerUrl"]; break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url)
    ws.call("Page.enable"); ws.call("Runtime.enable")
    ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
    ws.call("Page.navigate", {"url": "file:///downloads/ll/morath-calc.html"})
    time.sleep(3)
    js = """(function(){
      var has = ['wife','maternalSibling','fullUncle','sonOfFullUncle','fullUncleFather'].map(function(k){return k+':'+!!document.getElementById('h-'+k);});
      function set(k,v){var el=document.getElementById('h-'+k); if(el){el.value=v; el.dispatchEvent(new Event('input',{bubbles:true}));}}
      set('wife',1); set('maternalSibling',4); set('fullUncle',1);
      document.getElementById('m-run').click();
      return JSON.stringify({fields:has, out:(document.getElementById('m-out')||document.body).innerText.slice(0,700)});
    })()"""
    r = ws.call("Runtime.evaluate", {"expression": js, "returnByValue": True})
    print('PROBE', r.get("result", {}).get("value"))
    time.sleep(0.5)
    ws.call("Runtime.evaluate", {"expression": "window.scrollTo(0, document.getElementById('m-out').getBoundingClientRect().top + window.scrollY - 60); 1", "returnByValue": True})
    time.sleep(0.4)
    img = ws.call("Page.captureScreenshot", {"format": "png"})
    open('/downloads/h212-390-morath.png', 'wb').write(base64.b64decode(img["data"]))
    print('shot', os.path.getsize('/downloads/h212-390-morath.png'))
finally:
    proc.terminate()
