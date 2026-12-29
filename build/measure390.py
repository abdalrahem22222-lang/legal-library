import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp_shot import WS

def run(pages, width=390, height=844):
    proc = subprocess.Popen(["google-chrome","--headless=new","--disable-gpu","--no-sandbox",
        "--remote-debugging-port=9223","--user-data-dir=/tmp/cdpprof2","about:blank"],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out = {}
    try:
        ws_url=None
        for _ in range(40):
            try:
                data=json.load(urllib.request.urlopen("http://127.0.0.1:9223/json/list",timeout=2))
                pages_=[d for d in data if d.get("type")=="page"]
                if pages_: ws_url=pages_[0]["webSocketDebuggerUrl"]; break
            except Exception: pass
            time.sleep(0.25)
        ws=WS(ws_url); ws.call("Page.enable"); ws.call("Runtime.enable")
        ws.call("Emulation.setDeviceMetricsOverride",{"width":width,"height":height,"deviceScaleFactor":2,"mobile":True})
        for url,shot in pages:
            ws.call("Page.navigate",{"url":url}); time.sleep(2.2)
            r=ws.call("Runtime.evaluate",{"expression":
              "JSON.stringify({vw:innerWidth,sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth,"
              "wide:[...document.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1)"
              ".slice(0,4).map(e=>e.tagName+'.'+(e.className||'')+' r='+Math.round(e.getBoundingClientRect().right))})",
              "returnByValue":True})
            out[url]=json.loads(r["result"]["value"])
            if shot:
                ws.call("Emulation.setDeviceMetricsOverride",{"width":width,"height":2600,"deviceScaleFactor":1,"mobile":True})
                time.sleep(0.4)
                s=ws.call("Page.captureScreenshot",{"format":"png","captureBeyondViewport":True})
                open(shot,"wb").write(base64.b64decode(s["data"]))
                ws.call("Emulation.setDeviceMetricsOverride",{"width":width,"height":height,"deviceScaleFactor":2,"mobile":True})
        return out
    finally:
        proc.terminate()

if __name__=="__main__":
    base="file:///downloads/ll/"
    res=run([(base+"audit.html","/downloads/audit-390-fixed.png"),
             (base+"jard.html","/downloads/jard-390-fixed.png"),
             (base+"forms.html?branch=family","/downloads/forms-family-390.png")])
    print(json.dumps(res,ensure_ascii=False,indent=1))
