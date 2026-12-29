"""Screenshot the site at a true 390x844 phone viewport via an iframe, with optional JS run inside it."""
import base64, json, os, subprocess, sys, time, urllib.request
sys.path.insert(0, '/downloads/ll/build')
from cdp_shot import WS
from PIL import Image

W, H = 390, 844
frame = '/downloads/ll/_frame.html'


def make_frame(src, inner_js=''):
    open(frame, 'w', encoding='utf-8').write(
        '<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}'
        'iframe{width:%dpx;height:%dpx;border:0;display:block}</style></head><body>'
        '<iframe id="f" src="%s"></iframe>%s</body></html>' % (W, H, src, inner_js))


def run(src, out_path, inner_js='', clicks=''):
    make_frame(src, inner_js)
    proc = subprocess.Popen(["google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
                             "--allow-file-access-from-files", "--hide-scrollbars",
                             "--window-size=520,900", "--remote-debugging-port=9225",
                             "--user-data-dir=/tmp/cdpprof4", "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        ws_url = None
        for _ in range(40):
            try:
                data = json.load(urllib.request.urlopen("http://127.0.0.1:9225/json/list", timeout=2))
                pages = [d for d in data if d.get("type") == "page"]
                if pages:
                    ws_url = pages[0]["webSocketDebuggerUrl"]
                    break
            except Exception:
                pass
            time.sleep(0.25)
        ws = WS(ws_url)
        ws.call("Page.enable")
        ws.call("Runtime.enable")
        ws.call("Page.navigate", {"url": "file://" + frame})
        time.sleep(2.2)
        if clicks:
            res = ws.call("Runtime.evaluate", {"expression":
                "(function(){var d=document.getElementById('f').contentDocument;%s;return d?1:0;})()" % clicks,
                "returnByValue": True})
            time.sleep(0.5)
        shot = ws.call("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": False})
        raw = base64.b64decode(shot["data"])
        tmp = out_path + '.full.png'
        open(tmp, 'wb').write(raw)
        img = Image.open(tmp)
        # device scale factor 1 -> crop the iframe area
        img.crop((0, 0, min(W, img.width), min(H, img.height))).save(out_path)
        os.remove(tmp)
        return os.path.getsize(out_path), img.size
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except Exception:
            proc.kill()


if __name__ == '__main__':
    print('first screen:', run('index.html', '/downloads/phone-first.png'))
    print('drawer open:', run('index.html', '/downloads/phone-drawer.png',
                              clicks="var b=d.getElementById('menu-btn'); if(b) b.click();"))
    print('document page:', run('document.html?id=constitution-2014', '/downloads/phone-doc.png'))
