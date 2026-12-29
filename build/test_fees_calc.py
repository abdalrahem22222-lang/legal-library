# -*- coding: utf-8 -*-
"""اختبار وظيفي لحاسبة رسوم الدعاوى: بيقرأ الناتج من الصفحة نفسها ويقارنه بالحساب من نص المادتين ١ و٩.
بيتأكد بالأساس إن الرسم بيتسوّى على المحكوم به في جميع الأحوال (المادة ٩)، أخفض أو أعلى من قيمة الدعوى."""
import sys, json, subprocess, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS

AR = '٠١٢٣٤٥٦٧٨٩'
def ar2s(t):
    return ''.join(str(AR.index(c)) if c in AR else c for c in t)

def fee(v):
    total = 0.0; prev = 0
    for top, pct in ((250, 2), (2000, 3), (4000, 4), (float('inf'), 5)):
        if v > prev:
            total += (min(v, top) - prev) * pct / 100
            prev = top
    cap = 1000 if v <= 40000 else 2000 if v <= 100000 else 5000 if v <= 1000000 else 10000
    return min(total, cap)

CASES = [
    (10000, None, 437.5, 'دعوى ١٠٠٠٠ من غير حكم'),
    (50000, None, 2000, 'دعوى ٥٠٠٠٠ من غير حكم — السقف ٢٠٠٠'),
    (5000, 400000, 5000, 'دعوى ٥٠٠٠ وحكم ٤٠٠٠٠٠ — الأساس المحكوم به'),
    (50000, 10000, 437.5, 'دعوى ٥٠٠٠٠ وحكم ١٠٠٠٠ — الأساس المحكوم به (أقل من قيمة الدعوى)'),
    (2000000, None, 10000, 'دعوى ٢٠٠٠٠٠٠ — السقف ١٠٠٠٠'),
    (40000, 40000, fee(40000), 'دعوى ٤٠٠٠٠ وحكم بنفس القيمة'),
]

proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                         "--remote-debugging-port=9331", "--user-data-dir=/tmp/cdpprof-fees", "about:blank"],
                        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
fails = []
try:
    ws_url = None
    for _ in range(60):
        try:
            for t in json.load(urllib.request.urlopen("http://127.0.0.1:9331/json")):
                if t.get("type") == "page":
                    ws_url = t["webSocketDebuggerUrl"]; break
            if ws_url: break
        except Exception:
            pass
        time.sleep(0.4)
    ws = WS(ws_url); ws.call("Page.enable"); ws.call("Runtime.enable")
    ws.call("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 900, "deviceScaleFactor": 2, "mobile": True})
    ws.call("Page.navigate", {"url": "file:///downloads/ll/calculators.html"})
    time.sleep(6)
    for v, j, expected, label in CASES:
        js = """(() => {
          const i=document.getElementById('fee-value'), jj=document.getElementById('fee-judgment');
          i.value='%s'; i.dispatchEvent(new Event('input'));
          jj.value=%s; jj.dispatchEvent(new Event('input'));
          return JSON.stringify({out:document.getElementById('fee-out').innerText,
            steps:document.getElementById('fee-steps').innerText});
        })()""" % (v, ("'%s'" % j) if j is not None else "''")
        r = json.loads(ws.call("Runtime.evaluate", {"expression": js, "returnByValue": True})["result"]["value"])
        got = ar2s(r['out'])
        want = ('%.2f' % expected).rstrip('0').rstrip('.')
        ok = want in got.replace(',', '')
        print(('ok   ' if ok else 'FAIL ') + label + ' -> ' + r['out'].strip())
        if not ok:
            fails.append((label, want, got))
    js = """(() => {
      const i=document.getElementById('fee-value'), jj=document.getElementById('fee-judgment');
      i.value='50000'; jj.value=''; i.dispatchEvent(new Event('input')); jj.dispatchEvent(new Event('input'));
      const without=document.getElementById('fee-out').innerText;
      jj.value='10000'; jj.dispatchEvent(new Event('input'));
      const withJ=document.getElementById('fee-out').innerText;
      return JSON.stringify({without:without, withJ:withJ});
    })()"""
    r = json.loads(ws.call("Runtime.evaluate", {"expression": js, "returnByValue": True})["result"]["value"])
    same = ar2s(r['without']) == ar2s(r['withJ'])
    print(('FAIL ' if same else 'ok   ') + 'الحكم الأقل من قيمة الدعوى بيغيّر الرسم (' + r['without'].strip() + ' <- ' + r['withJ'].strip() + ')')
    if same:
        fails.append(('الحكم الأقل ما غيّرش الرسم', r['withJ'], r['without']))
finally:
    proc.terminate()

if fails:
    print('fees calc test: FAIL (%d حالة)' % len(fails))
    for f in fails:
        print('  ', f)
    sys.exit(1)
print('fees calc test: ok (%d حالة، منهم دعوى ٥٠٠٠٠ وحكم ١٠٠٠٠ = ٤٣٧.٥٠)' % (len(CASES) + 1))
