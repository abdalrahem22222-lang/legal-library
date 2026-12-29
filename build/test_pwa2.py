import json, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

ROOT = '/downloads/ll'
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8766', '--bind', '127.0.0.1'],
                       cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--hide-scrollbars", "--window-size=520,900",
                         "--remote-debugging-port=9291", "--user-data-dir=/tmp/cdpprof71",
                         "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(60):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9291/json/list", timeout=2))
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
    ws.call("Network.enable")

    def ev(expr, awaitp=False):
        r = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": awaitp})
        return r["result"].get("value")

    def info():
        return ev("""(function(){var d=document;
          return JSON.stringify({chars: d.body.innerText.replace(/\\s+/g,' ').trim().length,
            welcome: d.querySelectorAll('.welcome-list li').length,
            laws: d.querySelectorAll('.law-card, .doc-card, a[href^="document.html"]').length,
            sums: d.querySelectorAll('.sum-item').length,
            stu: d.querySelectorAll('.stu-card').length,
            sw: d.documentElement.scrollWidth, iw: window.innerWidth,
            ctrl: !!navigator.serviceWorker.controller});})()""")

    ws.call("Page.navigate", {"url": "http://127.0.0.1:8766/index.html"})
    time.sleep(4)
    print('SW registrations:', ev("navigator.serviceWorker.getRegistrations().then(function(r){return r.length})", True))
    time.sleep(3)
    print('online index:', info())
    ws.call("Page.reload", {"ignoreCache": False})
    time.sleep(3)
    print('after reload (controller):', info())
    ws.call("Network.emulateNetworkConditions", {"offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0})
    for url in ['index.html', 'laws.html', 'summaries.html?law=civil-code', 'students.html?tab=summaries',
                'document.html?id=penal-code']:
        ws.call("Page.navigate", {"url": "http://127.0.0.1:8766/" + url})
        time.sleep(3)
        print('OFFLINE', url, info())
finally:
    proc.terminate()
    srv.terminate()
