"""يفحص إن كل صفحة مولّدة بتقعد في ٣٩٠px: scrollWidth = ٣٩٠ ومفيش عنصر خارج الشاشة."""
import json, os, subprocess, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'build'))
from cdp_shot import WS

PAGES = sys.argv[1:] or [
    'audit.html', 'depth.html', 'jard.html', 'problem.html',
    'index.html', 'laws-index.html', 'glossary.html', 'laws.html',
    'forms.html', 'procedures.html', 'students.html', 'services.html', 'document.html?id=crim-procedure-2025',
    'faculty-subjects.html',
]

PORT = 9231
proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--remote-debugging-port=%d" % PORT, "--user-data-dir=/tmp/cdpmobile", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
fails = []
try:
    ws_url = None
    for _ in range(40):
        try:
            d = json.load(urllib.request.urlopen("http://127.0.0.1:%d/json/list" % PORT, timeout=2))
            p = [x for x in d if x.get("type") == "page"]
            if p:
                ws_url = p[0]["webSocketDebuggerUrl"]; break
        except Exception:
            pass
        time.sleep(0.25)
    if not ws_url:
        sys.exit('check_mobile: no devtools target')
    ws = WS(ws_url)
    ws.call("Page.enable")
    ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 2, "mobile": True})
    for page in PAGES:
        url = 'file://' + os.path.join(ROOT, page)
        ws.call("Page.navigate", {"url": url})
        time.sleep(2.0 if 'document' not in page else 7.0)
        js = """(function(){
        function clipped(e){var p=e.parentElement;while(p&&p!==document.documentElement){var o=getComputedStyle(p).overflowX;
          if(o==='auto'||o==='scroll'||o==='hidden')return true;p=p.parentElement;}return false;}
        var bad=[];document.querySelectorAll('*').forEach(function(e){var r=e.getBoundingClientRect();
        if(r.width>0&&(r.right>391||r.left<-1)&&!clipped(e)){bad.push(e.tagName+'.'+(e.className||'')+' x='+Math.round(r.left)+' w='+Math.round(r.width));}});
        return JSON.stringify({sw:document.documentElement.scrollWidth,iw:innerWidth,n:bad.length,bad:bad.slice(0,4)});})()"""
        r = ws.call("Runtime.evaluate", {"expression": js, "returnByValue": True})
        v = json.loads(r["result"]["value"])
        ok = v['sw'] <= 390 and v['n'] == 0
        print('%-42s scrollWidth=%s offenders=%d %s' % (page, v['sw'], v['n'], 'ok' if ok else 'FAIL'))
        if not ok:
            fails.append((page, v))
finally:
    proc.terminate()
    try:
        proc.wait(timeout=10)
    except Exception:
        proc.kill()
if fails:
    print('MOBILE GUARD FAILED:')
    for page, v in fails:
        print('  ', page, 'scrollWidth', v['sw'], 'offenders', v['n'], v['bad'])
    sys.exit(1)
print('mobile guard: ok (%d pages fit 390px)' % len(PAGES))
