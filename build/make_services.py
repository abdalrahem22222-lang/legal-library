import io

s = io.open('/downloads/ll/books.html', encoding='utf-8').read()
s = s.replace('<title>الكتب والمراجع — المكتبة القانونية المصرية</title>',
              '<title>خدمات المكتبة ومصادرها الرسمية — المكتبة القانونية المصرية</title>')
s = s.replace('<meta name="description" content="بيانات الكتب والمراجع القانونية، من غير نشر نصوص محمية.">',
              '<meta name="description" content="خدمات المكتبة: صيغ الدعاوى ونماذج العقود والمكتبة القانونية والمراجع، وبوابات موثقة إلى المصادر الرسمية.">')
s = s.replace('<body data-page="books">', '<body data-page="services">')
s = s.replace('<span>الكتب والمراجع</span>', '<span>الخدمات والمصادر</span>')
s = s.replace('<h1 class="doc-title">الكتب والمراجع</h1>', '<h1 class="doc-title">خدمات المكتبة ومصادرها الرسمية</h1>')
import re
_s=re.findall(r'<p class="doc-sub">.*?</p>', s)
if _s: s=s.replace(_s[0], '<p class="doc-sub">ما تقدمه المكتبة من صيغ ومراجع، وبوابات موثقة إلى الجهات الرسمية لما لا تحتفظ المكتبة بنصه.</p>',1)

start = s.index('<main>')
end = s.index('</main>') + len('</main>')
main = '''<main>
  <div class="wrap" style="padding-block:18px 42px">

    <div class="notice" style="margin-bottom:16px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 9v4"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg>
      <div><b>ما تحتفظ المكتبة به، وما تدل عليه.</b> الصيغ والقوانين والمراجع متاحة هنا بنصوصها. أما الأحكام والفتاوى والتشريعات العربية فالمكتبة لا تحتفظ بنصوصها، وهذه الصفحة تدلك على الجهة الرسمية التي تنشرها.</div>
    </div>

    <h2 class="about-h2">خدمات من المكتبة</h2>
    <div class="sum-grid">
      <a class="sum-law" href="forms.html">
        <div class="sum-law__top"><span class="chip chip--ok">١٢ صيغة</span></div>
        <h3>صيغ الدعاوى والمذكرات</h3>
        <p>صحيفة دعوى، مذكرة دفاع، إنذار على يد محضر، تظلم، مذكرة دفع بعدم الدستورية، وغيرها.</p>
      </a>
      <a class="sum-law" href="forms.html">
        <div class="sum-law__top"><span class="chip chip--ok">نماذج قابلة للتعديل</span></div>
        <h3>نماذج العقود بالعربية</h3>
        <p>عقد بيع، عقد إيجار سكني، عقد عمل، عقد شراكة، توكيل خاص، بمساحات تُملأ وتُعدل.</p>
      </a>
      <a class="sum-law" href="laws.html">
        <div class="sum-law__top"><span class="chip chip--ok">١٤ قانوناً · ٤٩٤٦ مادة</span></div>
        <h3>المكتبة القانونية</h3>
        <p>نصوص القوانين كاملة، مع شرح تحت كل مادة ومستوى التحقق ومصدر كل نص.</p>
      </a>
      <a class="sum-law" href="summaries.html">
        <div class="sum-law__top"><span class="chip chip--ok">فهرس الشروح</span></div>
        <h3>شروح المواد</h3>
        <p>شروح مرتبة على أرقام المواد في كل قانون، وكل شرح يفتح على مادته.</p>
      </a>
      <a class="sum-law" href="references.html">
        <div class="sum-law__top"><span class="chip chip--ok">٨ مراجع</span></div>
        <h3>المؤلفات القانونية</h3>
        <p>شروح ومراجع كبرى وأدلة عملية، ببياناتها وروابط الحصول عليها.</p>
      </a>
      <a class="sum-law" href="books.html">
        <div class="sum-law__top"><span class="chip chip--ok">٦ كتب</span></div>
        <h3>الكتب والدوريات</h3>
        <p>بيانات الكتب وفهارسها، دون نشر نص محمي بحقوق النشر.</p>
      </a>
      <a class="sum-law" href="students.html?tab=bank">
        <div class="sum-law__top"><span class="chip chip--ok">٥٬٧٣٥ سؤالاً</span></div>
        <h3>بنك الأسئلة</h3>
        <p>أسئلة مباشرة وتطبيقية وتفكيك للمواد، كل سؤال بنص مادته ومستوى تحققها.</p>
      </a>
      <a class="sum-law" href="laws-index.html">
        <div class="sum-law__top"><span class="chip chip--ok">سجل القوانين</span></div>
        <h3>سجل القوانين المصرية</h3>
        <p>ما تحتفظ المكتبة بنصه كاملاً، وما يجري إعداد نصه، مرتباً بالمادة القانونية وسنة الصدور.</p>
      </a>
    </div>

    <h2 class="about-h2" style="margin-top:26px">بوابات إلى مصادر رسمية</h2>
    <p class="doc-sub" style="margin-bottom:12px">هذه المواد لا تحتفظ المكتبة بنصوصها، وهذه روابط إلى الجهات التي تنشرها رسمياً.</p>
    <div class="sum-grid">
      <a class="sum-law" href="https://cc.gov.eg/" target="_blank" rel="noopener">
        <div class="sum-law__top"><span class="chip chip--ghost">جهة رسمية</span></div>
        <h3>أحكام محكمة النقض والمبادئ</h3>
        <p>موقع محكمة النقض المصرية. البحث في المبادئ والأحكام يتطلب اشتراكاً من المكتب الفني.</p>
      </a>
      <a class="sum-law" href="https://www.cc.gov.eg/heritage" target="_blank" rel="noopener">
        <div class="sum-law__top"><span class="chip chip--ghost">متاح مجاناً</span></div>
        <h3>المكتبة القانونية التراثية</h3>
        <p>مجلدات القضاء المصري ومجموعات القواعد القانونية لمحكمة النقض والإبرام، على موقع المحكمة.</p>
      </a>
      <a class="sum-law" href="https://elpai.idsc.gov.eg/" target="_blank" rel="noopener">
        <div class="sum-law__top"><span class="chip chip--ghost">جهة رسمية</span></div>
        <h3>التشريعات وقواعد البيانات المصرية</h3>
        <p>البوابة القانونية للتشريعات المصرية التابعة لمركز المعلومات ودعم اتخاذ القرار.</p>
      </a>
      <a class="sum-law" href="https://www.dar-alifta.org/" target="_blank" rel="noopener">
        <div class="sum-law__top"><span class="chip chip--ghost">جهة رسمية</span></div>
        <h3>فتاوى دار الإفتاء المصرية</h3>
        <p>موقع دار الإفتاء المصرية، وفيه الفتاوى المنشورة وأرشيفها.</p>
      </a>
    </div>

  </div>
</main>'''
s = s[:start] + main + s[end:]
io.open('/downloads/ll/services.html', 'w', encoding='utf-8').write(s)
print('services.html written', len(s))
