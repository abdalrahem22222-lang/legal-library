"""يولّد ملفات Word للصيغ من content/forms.json — كل صيغة ملف مستقل بخط عربي منسق."""
import json, io, os, re
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

ROOT = '/downloads/ll'
forms = json.load(io.open(os.path.join(ROOT, 'content', 'forms.json'), encoding='utf-8'))
OUT = os.path.join(ROOT, 'files')
os.makedirs(OUT, exist_ok=True)

LAW_TITLES = {
    'civil-code': 'القانون المدني',
    'civil-procedure': 'قانون المرافعات المدنية والتجارية',
    'crim-procedure': 'قانون الإجراءات الجنائية',
    'crim-procedure-2025': 'قانون الإجراءات الجنائية ١٧٤/٢٠٢٥',
    'penal-code': 'قانون العقوبات',
    'commerce-law': 'القانون التجاري',
    'companies-law': 'قانون الشركات',
    'labor-law': 'قانون العمل ١٢/٢٠٠٣',
    'labor-law-2025': 'قانون العمل ١٤/٢٠٢٥',
    'morath-1943': 'قانون المواريث',
    'ps-1920': 'قانون الأحوال الشخصية ٢٥/١٩٢٠',
    'ps-1929': 'قانون الأحوال الشخصية ٢٥/١٩٢٩',
    'ps-proc-2000': 'قانون إجراءات الأحوال الشخصية ١/٢٠٠٠',
    'state-council': 'قانون مجلس الدولة',
    'judicial-fees-1944': 'قانون الرسوم القضائية',
    'constitution-2014': 'الدستور',
    'civil-service-2016': 'قانون الخدمة المدنية',
    'civil-service-regs-2017': 'اللائحة التنفيذية لقانون الخدمة المدنية'
}
AR_DIGITS = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')


def ar_num(x):
    return str(x).translate(AR_DIGITS)


DISCLAIMER = ('صيغة من إعداد المكتبة القانونية المصرية، وليست نموذجًا رسميًا صادرًا عن جهة قضائية أو إدارية. '
              'البنود المنقوطة أماكن تُملأ، ويُراجع النص والتواريخ والمبالغ والمرفقات قبل الاستخدام، '
              'ويُتحقق من الإجراء والميعاد أمام الجهة المختصة.')


def set_font(run, size=12, bold=False):
    run.font.size = Pt(size)
    run.font.bold = bold
    run.font.name = 'Traditional Arabic'
    run._element.rPr.rFonts.set(qn('w:cs'), 'Traditional Arabic')
    run._element.rPr.rFonts.set(qn('w:ascii'), 'Traditional Arabic')
    run._element.rPr.rFonts.set(qn('w:hAnsi'), 'Traditional Arabic')
    rpr = run._element.get_or_add_rPr()
    rtl = rpr.makeelement(qn('w:rtl'), {})
    rpr.append(rtl)


def para(doc, text, size=12, bold=False, align='right', space_after=6):
    p = doc.add_paragraph()
    p.alignment = {'right': WD_ALIGN_PARAGRAPH.RIGHT, 'center': WD_ALIGN_PARAGRAPH.CENTER,
                   'justify': WD_ALIGN_PARAGRAPH.JUSTIFY}[align]
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.4
    pPr = p._p.get_or_add_pPr()
    bidi = pPr.makeelement(qn('w:bidi'), {})
    pPr.append(bidi)
    set_font(p.add_run(text), size, bold)
    return p


def build(f):
    doc = Document()
    sec = doc.sections[0]
    sec.top_margin = Cm(2.2); sec.bottom_margin = Cm(2.2)
    sec.left_margin = Cm(2.4); sec.right_margin = Cm(2.4)
    st = doc.styles['Normal']
    st.font.name = 'Traditional Arabic'; st.font.size = Pt(12)

    para(doc, f['title'], 16, True, 'center', 10)
    for line in f.get('lines', []):
        head = bool(re.match(r'^(البند|المادة|أولًا|ثانيًا|ثالثًا|رابعًا|خامسًا|سادسًا|سابعًا|ثامنًا|تاسعًا|عاشرًا|حادي عشر|ثاني عشر|ثالث عشر|رابع عشر|خامس عشر)', line))
        para(doc, line, 12, head, 'justify', 8)
    if f.get('use'):
        para(doc, 'متى تستخدمها', 13, True, 'right', 4)
        para(doc, f['use'], 11, False, 'justify', 6)
    if f.get('wrong'):
        para(doc, 'متى تكون الأداة الغلط', 13, True, 'right', 4)
        para(doc, f['wrong'], 11, False, 'justify', 6)
    if f.get('notes'):
        para(doc, 'ملاحظات على الصيغة', 13, True, 'right', 6)
        for n in f['notes']:
            para(doc, '• ' + n, 11, False, 'justify', 4)
    if f.get('refs'):
        para(doc, 'المواد التي تستند إليها الصيغة', 13, True, 'right', 6)
        for r in f['refs']:
            title = LAW_TITLES.get(r.get('doc'), '')
            label = r.get('label') or ('المادة ' + ar_num(r.get('art', '')) + (' من ' + title if title else ''))
            para(doc, label, 11, False, 'right', 4)
    para(doc, DISCLAIMER, 10, False, 'justify', 4)

    cp = doc.core_properties
    import datetime as _dt
    FIXED = _dt.datetime(2026, 1, 1, 0, 0, 0)
    cp.created = FIXED; cp.modified = FIXED; cp.last_printed = FIXED
    cp.revision = 1; cp.version = '1.0'
    cp.author = 'عبد الرحيم البدري'
    cp.last_modified_by = 'عبد الرحيم البدري'
    cp.title = f['title']
    cp.subject = f.get('kind', '')
    cp.comments = ''
    cp.keywords = ''
    cp.category = ''
    cp.company = ''
    path = os.path.join(OUT, f['id'] + '.docx')
    doc.save(path)
    _normalize_zip(path)
    return path


def _normalize_zip(path):
    """Rewrite the docx as a zip with fixed entry timestamps so identical
    content always produces byte-identical files."""
    import zipfile, shutil, tempfile
    tmp = path + '.tmp'
    with zipfile.ZipFile(path) as zin, zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as zout:
        for item in sorted(zin.infolist(), key=lambda i: i.filename):
            data = zin.read(item.filename)
            zi = zipfile.ZipInfo(item.filename, date_time=(2026, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED
            zi.external_attr = item.external_attr
            zout.writestr(zi, data)
    shutil.move(tmp, path)


n = 0
for f in forms:
    build(f); n += 1
print('docx written:', n)

# ---------- PDF بجانب كل ملف Word ----------
if __name__ == '__main__':
    import subprocess, glob, os as _os
    docxs = sorted(glob.glob(_os.path.join(OUT, '*.docx')))
    pdf_dir = OUT
    env = dict(_os.environ); env['SOURCE_DATE_EPOCH'] = '1767225600'  # 2026-01-01T00:00:00Z
    subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', pdf_dir] + docxs,
                   check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env=env)
    # deterministic PDF: pin the wall-clock date strings LibreOffice writes, then
    # let qpdf derive the /ID from content so identical input gives identical bytes
    import re as _re
    for pdf in glob.glob(_os.path.join(OUT, '*.pdf')):
        # never touch a PDF we did not generate (e.g. the الشهر العقاري guide)
        if not _os.path.exists(pdf[:-4] + '.docx'):
            continue
        raw = open(pdf, 'rb').read()
        fixed = _re.sub(rb"D:\d{14}(?:[+\-]\d{2}'\d{2}'|Z)", b"D:20260101000000+00'00'", raw)
        fixed = _re.sub(rb"/DocChecksum\s*/[0-9A-Fa-f]+\s*", b"", fixed)
        if fixed != raw:
            open(pdf, 'wb').write(fixed)
        tmp = pdf + '.q'
        r = subprocess.run(['qpdf', '--static-id', pdf, tmp],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if r.returncode == 0 and _os.path.exists(tmp):
            body = open(tmp, 'rb').read()
            body = _re.sub(rb"/ID \[<[0-9A-Fa-f]{32}>",
                           b"/ID [<0123456789abcdef0123456789abcdef>", body)
            open(tmp, 'wb').write(body)
            _os.replace(tmp, pdf)
        elif _os.path.exists(tmp):
            _os.remove(tmp)
    print('pdf written:', len(glob.glob(_os.path.join(OUT, '*.pdf'))))
