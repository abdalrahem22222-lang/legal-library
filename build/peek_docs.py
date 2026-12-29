import json, re, html

def hdr(path):
    s = open(path, encoding='utf-8', errors='replace').read()
    t = re.sub(r'<script[\s\S]*?</script>', '', s)
    t = re.sub(r'<[^>]+>', '\n', t)
    t = html.unescape(t)
    lines = [l.strip() for l in t.split('\n') if l.strip()]
    return [l for l in lines if 'النص الرسمي الكامل' in l or 'آخر تعديل' in l or 'وفقاً' in l][:6]

print('ps-proc-2000 header:', hdr('/tmp/src/law-1-2000.html') if False else 'n/a')

for law in ['companies-law', 'ps-1920', 'ps-1929', 'ps-proc-2000', 'crim-procedure-2025']:
    c = json.load(open('content/laws/%s.json' % law))
    print('=' * 18, law)
    print('subtitle:', c['doc'].get('subtitle'))
    print('summary:', c['doc'].get('summary'))
    print('points:', c['doc'].get('summaryPoints'))
    print('gaps:', c['meta'].get('gaps'))
    print('counts:', c['meta'].get('counts'), '| total key:', c['meta'].get('total'))
