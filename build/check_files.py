# -*- coding: utf-8 -*-
"""حراسة الملفات في البناء:
١) بايتات ملفات المستخدم: أي ملف في build/reference لازم يطابق نسخته في files/ بايت ببايت.
٢) فحص البناء (بس لما يتنادى بـ--checks في آخر البناء): depth.html لازم يفضل noindex ومش في
   sitemap.xml، وكارت الملغاة في audit.html لازم يعرض ٤٧١ = ٣٨٧ + ٨٤ مع جدول النطاقات الأربعة،
   وأرقام عيّنة الشرح في الأوديت لازم تطابق خريطة البيانات. أي اختلاف يفشل البناء."""
import hashlib, os, shutil, sys, glob, json, re
ROOT = '/downloads/ll'
REF = os.path.join(ROOT, 'build', 'reference')
FILES = os.path.join(ROOT, 'files')

def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
def ar(x):
    return str(x).translate(AR)


def repealed_numbers():
    """الملغاة من نفس مصدر البيانات المنشور: صفوف محفوظة + نطاقات مش مغطاة بصفوف."""
    saved = 0
    ranges_only = []
    for f in sorted(glob.glob(os.path.join(ROOT, 'content', 'laws', '*.json'))):
        if f.endswith('.summaries.json'):
            continue
        d = json.load(open(f, encoding='utf-8'))
        reps = d.get('repealed') or []
        saved += len(reps)
        nums = set()
        for r in reps:
            n = re.sub(r'\D', '', str(r.get('n')))
            if n:
                nums.add(int(n))
        for rg in (d.get('meta') or {}).get('repealedRanges') or []:
            try:
                f0, t0 = int(rg['from']), int(rg['to'])
            except Exception:
                continue
            only = [i for i in range(f0, t0 + 1) if i not in nums]
            if only:
                ranges_only.append(((d.get('meta') or {}).get('title', ''), f0, t0, len(only)))
    total = saved + sum(x[3] for x in ranges_only)
    return saved, total, ranges_only


def glossary_links():
    """عدد المواد النشطة اللي ليها مدخل في القاموس — بنفس حساب صفحة القاموس."""
    def aid_num(aid):
        t = str(aid).translate(str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789'))
        m = re.match(r'[a-zA-Z]*([0-9]+)', t)
        return int(m.group(1)) if m else None
    gl = json.loads(open(os.path.join(ROOT, 'assets', 'js', 'glossary-data.js'), encoding='utf-8')
                    .read().split('=', 1)[1].strip().rstrip(';'))
    links = {}
    for g in gl:
        for a in g.get('articles', []):
            n = aid_num(a.get('aid') if isinstance(a, dict) else a)
            if n:
                links.setdefault(g.get('law'), set()).add(n)
    active = {}
    for f in glob.glob(os.path.join(ROOT, 'content', 'laws', '*.json')):
        if f.endswith('.summaries.json'):
            continue
        d = json.load(open(f, encoding='utf-8'))
        lid = os.path.basename(f)[:-5]
        s = set()
        for a in d.get('articles') or []:
            if (a.get('level') or 'current') == 'repealed':
                continue
            n = aid_num(a.get('aid'))
            if n:
                s.add(n)
        active[lid] = s
    return sum(len(v & active.get(k, set())) for k, v in links.items())


def build_checks():
    bad = []

    # ١) depth.html: صفحة عامة — من غير noindex ولازم تكون في sitemap
    depth = os.path.join(ROOT, 'depth.html')
    if not os.path.exists(depth):
        bad.append('depth.html مش موجود')
    else:
        t = open(depth, encoding='utf-8').read()
        if re.search(r'name="robots"[^>]*noindex', t, re.I):
            bad.append('depth.html لسه فيه noindex')
    sm = os.path.join(ROOT, 'sitemap.xml')
    if os.path.exists(sm) and 'depth.html' not in open(sm, encoding='utf-8').read():
        bad.append('depth.html مش في sitemap.xml')

    # ٢) كارت الملغاة وجدول النطاقات في audit.html
    saved, total, ranges_only = repealed_numbers()
    au = os.path.join(ROOT, 'audit.html')
    if not os.path.exists(au):
        bad.append('audit.html مش موجود')
    else:
        a = open(au, encoding='utf-8').read()
        card = ('>%s</b>مادة ملغاة = %s صف محفوظ بنصه + %s مادة جوه %s نطاقات ملغاة'
                % (ar(total), ar(saved), ar(total - saved), ar(len(ranges_only))))
        if card not in a:
            bad.append('كارت الملغاة مش مطابق للبيانات (المطلوب: %s)' % card)
        for title, f0, t0, n in ranges_only:
            if ('من %s إلى %s' % (ar(f0), ar(t0))) not in a:
                bad.append('نطاق %s–%s مش في جدول النطاقات' % (f0, t0))
            elif ('>%s<' % ar(n)) not in a:
                bad.append('عدد مواد النطاق %s–%s مش مطابق (%s)' % (f0, t0, n))

        # ٢ب) عمود المصطلحات: عدد المواد النشطة المربوطة بمدخل في القاموس
        term_n = glossary_links()
        if ('>%s</b>مادة مربوطة بمصطلح' % ar(term_n)) not in a:
            bad.append('كارت المصطلحات مش مطابق لروابط القاموس (%s)' % term_n)

        # ٢ج) عدّادات الكتالوج وبيانات الموقع: مولّدة من البيانات، مفيش رقم بإيد
        laws_ids = json.load(open(os.path.join(ROOT, 'content', 'content.json'), encoding='utf-8'))['laws']
        n_arts = n_sums = 0
        for lid in laws_ids:
            f = os.path.join(ROOT, 'content', 'laws', lid + '.json')
            if os.path.exists(f):
                n_arts += len(json.load(open(f, encoding='utf-8')).get('articles') or [])
            sf = os.path.join(ROOT, 'content', 'laws', lid + '.summaries.json')
            if os.path.exists(sf):
                n_sums += len(json.load(open(sf, encoding='utf-8')).get('summaries') or {})
        catf = os.path.join(ROOT, 'assets', 'js', 'catalogue-data.js')
        if os.path.exists(catf):
            cat = json.loads(open(catf, encoding='utf-8').read().split('=', 1)[1].strip().rstrip(';'))
            if cat.get('total') != len(cat.get('items') or []):
                bad.append('الكتالوج: total (%s) مش عدد العناصر (%s)' % (cat.get('total'), len(cat.get('items') or [])))
            if cat.get('held') != len(laws_ids):
                bad.append('الكتالوج: «نص كامل» (%s) مش عدد النصوص في LAW_DATA (%s)' % (cat.get('held'), len(laws_ids)))
        docf = os.path.join(ROOT, 'assets', 'js', 'docs.js')
        if os.path.exists(docf):
            t2 = open(docf, encoding='utf-8').read()
            m = re.search(r'window\.SITE_STATS = (\{.*?\});', t2, re.S)
            if m:
                st = json.loads(m.group(1))
                if st.get('laws') != len(laws_ids):
                    bad.append('SITE_STATS.laws (%s) مش عدد القوانين (%s)' % (st.get('laws'), len(laws_ids)))
                if st.get('articles') != n_arts:
                    bad.append('SITE_STATS.articles (%s) مش عدد المواد (%s)' % (st.get('articles'), n_arts))
                if st.get('summaries') != n_sums:
                    bad.append('SITE_STATS.summaries (%s) مش عدد الشروح (%s)' % (st.get('summaries'), n_sums))

        # ٣) عيّنة الشرح: أرقام الأوديت لازم تطابق خريطة البيانات
        lj = os.path.join(ROOT, 'build', 'laws_data.json')
        if os.path.exists(lj):
            data = json.load(open(lj, encoding='utf-8'))
            for lid, label in (('penal-code', 'العقوبات'), ('civil-service-2016', 'الخدمة المدنية'),
                               ('judicial-fees-1944', 'الرسوم'), ('civil-code', 'المدني')):
                n = len((data.get(lid) or {}).get('explain') or {})
                if ('%s %s' % (label, ar(n))) not in a:
                    bad.append('عيّنة الشرح: %s مش مطابق (%s)' % (label, n))

    if bad:
        for b in bad:
            print('BUILD-CHECK-FAIL: ' + b, file=sys.stderr)
        return 1
    print('build check: depth منشور ومفهرس + كارت الملغاة + عيّنة الشرح — تمام')
    return 0


def main():
    if not os.path.isdir(REF):
        return 0
    restored = 0
    for name in sorted(os.listdir(REF)):
        ref = os.path.join(REF, name)
        if not os.path.isfile(ref):
            continue
        dst = os.path.join(FILES, name)
        want = sha(ref)
        have = sha(dst) if os.path.exists(dst) else None
        if have == want:
            continue
        shutil.copyfile(ref, dst)
        restored += 1
        print('FILES-GUARD: %s اختلف (%s) ورجعناه للنسخة المرجعية (%s)' % (
            name, (have or 'missing')[:12], want[:12]), file=sys.stderr)
    rc = 0
    if restored:
        print('files guard: %d ملف اترجع' % restored, file=sys.stderr)
        rc = 1
    if '--checks' in sys.argv:
        rc = build_checks() or rc
    return rc

if __name__ == '__main__':
    sys.exit(main())
