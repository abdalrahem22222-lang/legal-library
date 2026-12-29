import base64, json, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS
from PIL import Image
W, H = 390, 844
frame = '/downloads/ll/_frame2.html'
jobs = [('anchor-calc', 'calculators.html', ''),
        ('anchor-cases', 'cases.html', '')]

def make_frame(src):
    open(frame, 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0}'
        'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
        '<iframe id="f" src="%s"></iframe></body></html>' % (W, H, src))

proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--allow-file-access-from-files", "--hide-scrollbars",
                         "--window-size=520,900", "--remote-debugging-port=9312",
                         "--user-data-dir=/tmp/cdpprof92", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url = None
    for _ in range(40):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9312/json/list", timeout=2))
            pgs = [d for d in data if d.get("type") == "page"]
            if pgs:
                ws_url = pgs[0]["webSocketDebuggerUrl"]; break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url); ws.call("Page.enable"); ws.call("Runtime.enable")
    for name, src, js in jobs:
        make_frame(src)
        ws.call("Page.navigate", {"url": "file://" + frame})
        time.sleep(3.2)
        expr = """(function(){var w=document.getElementById('f').contentWindow,d=w.document;%s
          var out={iw:w.innerWidth, sw:d.documentElement.scrollWidth,
            h1:(d.querySelector('h1')||{}).textContent||'',
            dupNotice: d.getElementById('dupnotice') ? d.getElementById('dupnotice').textContent.trim().slice(0,120) : null,
            arts: d.querySelectorAll('article.article').length,
            seqChips: d.querySelectorAll('article.article .chip--gold').length,
            cards: d.querySelectorAll('.sum-law').length,
            chips: d.querySelectorAll('.sum-law .chip').length,
            arts: d.querySelectorAll('article.article').length,
            explains: d.querySelectorAll('.explain__chip').length,
            note64: d.querySelector('#a64 .article__note') ? d.querySelector('#a64 .article__note').textContent.slice(0,80) : null,
            hrefs: [].slice.call(d.querySelectorAll('a[href*="#a"]')).slice(0,6).map(function(a){return a.getAttribute('href')}),
            eosSteps: (d.getElementById('eos-steps')||{}).textContent || null,
            menuIcons: d.querySelectorAll('.drawer__panel nav .icon--menu').length,
            menuItems: d.querySelectorAll('.drawer__panel nav a').length,
            dlLinks: d.querySelectorAll('a[href^="files/"][download]').length,
            feeSteps: (d.getElementById('fee-steps')||{}).textContent || null,
            appOut: (d.getElementById('app-out')||{}).textContent || null,
            statArts: (d.getElementById('stat-articles')||{}).textContent || null,
            statExpl: (d.getElementById('stat-explain')||{}).textContent || null,
            lede: (d.querySelector('.lede')||{}).textContent || null,
            formCards: d.querySelectorAll('.form-card').length,
            procCards: d.querySelectorAll('.proc-card, .procedure-card, article').length,
            demoChips: d.querySelectorAll('.chip--demo').length,
            links: d.querySelectorAll('.xref').length,
            statusChips: d.querySelectorAll('.cat-chips .chip').length,
            srcLinks: d.querySelectorAll('.cat-src').length};
          return JSON.stringify(out);})()""" % js
        res = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True})
        print(name, res["result"].get("value"))
        time.sleep(0.6)
        shot = ws.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
        open('/tmp/%s.png' % name, 'wb').write(base64.b64decode(shot["data"]))
        Image.open('/tmp/%s.png' % name).crop((0, 0, W, H)).save('/downloads/%s.png' % name)
finally:
    proc.terminate()
