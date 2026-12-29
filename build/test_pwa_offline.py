"""Load the site, let the service worker install, then reload every page with the network off."""
import json, os, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

ROOT = '/downloads/ll'
PORT = 8766
BASE = 'http://127.0.0.1:%d/' % PORT

srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'],
                       cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
prof = '/tmp/cdpprof-pwa'
subprocess.run(['rm', '-rf', prof])
proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--hide-scrollbars", "--window-size=520,900",
                         "--remote-debugging-port=9292", "--user-data-dir=" + prof,
                         "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
errors = []
try:
    ws_url = None
    for _ in range(80):
        try:
            data = json.load(urllib.request.urlopen("http://127.0.0.1:9292/json/list", timeout=2))
            pgs = [d for d in data if d.get("type") == "page"]
            if pgs:
                ws_url = pgs[0]["webSocketDebuggerUrl"]
                break
        except Exception:
            pass
        time.sleep(0.25)
    ws = WS(ws_url)
    ws.call("Page.enable"); ws.call("Runtime.enable"); ws.call("Network.enable"); ws.call("Log.enable")

    def ev(expr):
        r = ws.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
        return r["result"].get("value")

    def go(url, wait=2.2):
        ws.call("Page.navigate", {"url": url})
        time.sleep(wait)

    # 1) online visit so the worker can install
    go(BASE + 'index.html', 3.0)
    ready = ev("""navigator.serviceWorker.ready.then(function(r){return r.active ? r.active.state : 'none'}).catch(function(e){return 'err:'+e.message})""")
    print('sw ready:', ready)
    for _ in range(40):
        caches_info = ev("""caches.keys().then(function(ks){
            if(!ks.length) return '0';
            return caches.open(ks[0]).then(function(c){return c.keys().then(function(r){
              var u=r.map(function(x){return x.url}); 
              return JSON.stringify({cache:ks[0], count:u.length, hasLaws:u.some(function(x){return /laws-data/.test(x)}), hasQbank:u.some(function(x){return /questions-bank/.test(x)}), hasForms:u.some(function(x){return /library\\.js/.test(x)}), hasCalc:u.some(function(x){return /calculators\\.html/.test(x)})});
            })});
          })""")
        print('cache:', caches_info)
        try:
            info = json.loads(caches_info)
            if info['count'] >= 45:
                break
        except Exception:
            pass
        time.sleep(1.5)

    # 2) network off
    ws.call("Network.emulateNetworkConditions", {"offline": True, "latency": 0, "downloadThroughput": 0, "uploadThroughput": 0})
    pages = ['index.html', 'laws.html', 'document.html?id=civil-code', 'document.html?id=judicial-fees-1944',
             'summaries.html?law=civil-code', 'summaries.html', 'search.html?q=نفقة', 'students.html?tab=bank',
             'cases.html', 'forms.html', 'procedures.html', 'memos.html', 'books.html', 'references.html',
             'principles.html', 'calculators.html', 'international.html', 'services.html', 'about.html',
             'laws-index.html', '404.html', 'search.html?cat=constitution']
    bad = []
    for p in pages:
        go(BASE + p, 2.6)
        out = ev("""(function(){
          var t=(document.body.innerText||'').replace(/\\s+/g,' ').trim();
          var arts=document.querySelectorAll('article.article').length;
          var res=document.querySelectorAll('.result').length;
          var cards=document.querySelectorAll('.case-card,.form-card,.proc-card,.ref-card,.sum-law,.sum-item,.tool,.doc-card,.book-card').length;
          var err=(document.querySelector('.empty h2')||{}).textContent||'';
          return JSON.stringify({title:document.title.slice(0,40), chars:t.length, arts:arts, res:res, cards:cards, empty:err.slice(0,40)});
        })()""")
        o = json.loads(out)
        flag = '' if o['chars'] > 400 else '  <-- THIN'
        if flag:
            bad.append(p)
        print('%-42s %s%s' % (p, out, flag))

    # 3) does a calculator still compute offline?
    go(BASE + 'calculators.html', 2.6)
    calc = ev("""(function(){var i=document.getElementById('fee-value'); if(!i) return 'no-input';
      i.value='5000'; i.dispatchEvent(new Event('input',{bubbles:true}));
      var o=document.getElementById('fee-out'); return o?o.innerText.slice(0,80):'no-out';})()""")
    print('fee calc offline:', calc)
    print('thin pages:', bad or 'none')
finally:
    proc.terminate(); srv.terminate()
