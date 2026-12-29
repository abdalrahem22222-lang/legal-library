import sys, os, json, time, subprocess, urllib.request, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp_shot import WS

url = "file:///downloads/ll/document.html?id=constitution-2014"
proc = subprocess.Popen(["google-chrome","--headless=new","--disable-gpu","--no-sandbox",
    "--remote-debugging-port=9224","--user-data-dir=/tmp/cdpprof3","about:blank"],
    stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    ws_url=None
    for _ in range(40):
        try:
            data=json.load(urllib.request.urlopen("http://127.0.0.1:9224/json/list",timeout=2))
            p=[d for d in data if d.get("type")=="page"]
            if p: ws_url=p[0]["webSocketDebuggerUrl"]; break
        except Exception: pass
        time.sleep(0.25)
    ws=WS(ws_url); ws.call("Page.enable"); ws.call("Runtime.enable")
    ws.call("Emulation.setDeviceMetricsOverride",{"width":390,"height":844,"deviceScaleFactor":2,"mobile":True})
    ws.call("Page.navigate",{"url":url})
    time.sleep(9)
    expr = """JSON.stringify((function(){
      var arts=[].slice.call(document.querySelectorAll('article.article'));
      var rep=document.querySelectorAll('.rep-block article.article').length;
      var act=arts.filter(function(a){return !a.closest('.rep-block');});
      var exp=act.filter(function(a){return a.querySelector('.explain');});
      var withTxt=exp.filter(function(a){var b=a.querySelector('.explain__body');return b&&b.textContent.trim().length>20;});
      var first=act[0]?{n:act[0].querySelector('.article__num')&&act[0].querySelector('.article__num').textContent, ex:(act[0].querySelector('.explain__body')||{}).textContent.slice(0,60)}:null;
      return {vw:innerWidth, sw:document.documentElement.scrollWidth, active:act.length, repealed:rep,
        explainBlocks:exp.length, explainFilled:withTxt.length,
        stat:(document.getElementById('stat-explain')||{}).textContent||'',
        first:first};
    })())"""
    r=ws.call("Runtime.evaluate",{"expression":expr,"returnByValue":True})
    print(json.dumps(json.loads(r["result"]["value"]),ensure_ascii=False,indent=1))
    # screenshots: top of page and article 1 region
    ws.call("Emulation.setDeviceMetricsOverride",{"width":390,"height":2400,"deviceScaleFactor":1,"mobile":True})
    time.sleep(0.6)
    s=ws.call("Page.captureScreenshot",{"format":"png","captureBeyondViewport":True})
    open("/downloads/const-390-top.png","wb").write(base64.b64decode(s["data"]))
    ws.call("Emulation.setDeviceMetricsOverride",{"width":390,"height":844,"deviceScaleFactor":2,"mobile":True})
    time.sleep(0.4)
    ws.call("Runtime.evaluate",{"expression":"window.scrollTo(0,1200)"})
    time.sleep(0.6)
    s=ws.call("Page.captureScreenshot",{"format":"png"})
    open("/downloads/const-390-arts.png","wb").write(base64.b64decode(s["data"]))
finally:
    proc.terminate()
