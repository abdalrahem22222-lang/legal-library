import base64, json, os, subprocess, sys, time, urllib.request, glob
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

ROOT = '/downloads/ll'
OFF = glob.glob(ROOT + '/offline/*.html')[0]
W, H = 390, 844

srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8765', '--bind', '127.0.0.1'],
                       cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--hide-scrollbars", "--window-size=520,900",
                         "--remote-debugging-port=9290", "--user-data-dir=/tmp/cdpprof70",
                         "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(60):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9290/json/list", timeout=2))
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

    def ev(expr):
        r = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        return r["result"].get("value")

    def info():
        return ev("""(function(){var d=document;var a=d.getElementById('app');
          return JSON.stringify({title:d.title, chars:(a?a.innerText:'').replace(/\\s+/g,' ').trim().length,
            articles:d.querySelectorAll('article').length, results:d.querySelectorAll('.result').length,
            sw: d.documentElement.scrollWidth, iw: window.innerWidth});})()""")

    print('=== OFFLINE FILE (file://) ===')
    for frag in ['', '#/sums', '#/sums/civil-code', '#/law/civil-code', '#/search?q=نفقة']:
        ws.call("Page.navigate", {"url": "file://" + OFF + frag})
        time.sleep(2.2)
        print(frag or '#/', info())

    print('=== PWA (http://127.0.0.1:8765) ===')
    ws.call("Page.navigate", {"url": "http://127.0.0.1:8765/index.html"})
    time.sleep(3.0)
    print('sw state:', ev("navigator.serviceWorker.getRegistrations().then(function(r){return r.length})"))
    time.sleep(3.0)
    print('online index:', info())
    # go offline
    ws.call("Network.emulateNetworkConditions", {"offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0})
    for url in ['http://127.0.0.1:8765/index.html', 'http://127.0.0.1:8765/summaries.html?law=civil-code',
                'http://127.0.0.1:8765/students.html?tab=summaries', 'http://127.0.0.1:8765/laws.html']:
        ws.call("Page.navigate", {"url": url})
        time.sleep(2.5)
        print('offline', url.split('/')[-1], info())
    ws.call("Network.emulateNetworkConditions", {"offline": False, "latency": 0, "downloadThroughput": -1, "uploadThroughput": -1})
finally:
    proc.terminate()
    srv.terminate()
