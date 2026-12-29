# -*- coding: utf-8 -*-
"""يبني زيب النشر: ll/ + الموقع بس، من غير أي ملفات داخلية.

مستبعد دايمًا:
  • أي ملف .md (README, HANDOFF, ROADMAP, DELIVERY-READINESS, content/README …) — دي مستندات شغل مش محتوى موقع
  • مجلد build/ و node_modules/ و .git/ و parked/ (ملفات موقوفة عن النشر مؤقتًا)
  • نسخ الأوفلاين المؤرخة القديمة، ويفضل offline/library-offline.html الحالي بس
وبيتحقق بعد الكتابة إن مفيش حاجة مستبعدة دخلت الزيب، ولو دخلت بيفشل.
الاستخدام: python3 build/make_zip.py 146
"""
import os, sys, zipfile, shutil

ROOT = '/downloads/ll'
OUT = '/downloads'
SKIP_DIRS = {'build', 'node_modules', '.git', 'parked'}
EXT = {'.html', '.css', '.js', '.woff', '.woff2', '.png', '.webmanifest', '.xml',
       '.txt', '.pdf', '.docx', '.svg', '.ico'}
# أسماء ممنوعة في الزيب مهما كان امتدادها
FORBIDDEN = {'README.md', 'HANDOFF.md', 'ROADMAP.md', 'DELIVERY-READINESS.md'}


def build(n):
    tmp = '/tmp/handoff%s.zip' % n
    names = []
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for dp, dn, fn in os.walk(ROOT):
            dn[:] = [d for d in dn if d not in SKIP_DIRS]
            for f in fn:
                full = os.path.join(dp, f)
                rel = os.path.relpath(full, ROOT)
                ext = os.path.splitext(f)[1].lower()
                if ext == '.md':            # مستندات داخلية — مش للنشر
                    continue
                if ext not in EXT and f != '.nojekyll':
                    continue
                if rel.startswith('offline' + os.sep):
                    continue
                arc = os.path.join('ll', rel)
                z.write(full, arc)
                names.append(arc)

    bad = [a for a in names if a.endswith('.md') or os.path.basename(a) in FORBIDDEN or a.startswith('ll' + os.sep + 'parked')]
    if bad:
        print('ZIP-FAIL: ملفات داخلية دخلت الزيب: ' + ', '.join(bad[:6]), file=sys.stderr)
        os.remove(tmp)
        return 1
    dst = os.path.join(OUT, 'handoff%s.zip' % n)
    shutil.copyfile(tmp, dst)
    print('handoff%s.zip: %d ملف | %.1f ميجا | مفيش ملفات داخلية'
          % (n, len(names), os.path.getsize(dst) / 1048576))
    return 0


if __name__ == '__main__':
    sys.exit(build(sys.argv[1] if len(sys.argv) > 1 else 'next'))
