/* كاش أوفلاين للمكتبة */
const CACHE = 'legal-library-3d5af4487a';
const ASSETS = [
  "./manifest.webmanifest",
  "./404.html",
  "./about.html",
  "./amendments.html",
  "./assets/css/style.css",
  "./assets/fonts/Amiri-Bold.woff2",
  "./assets/fonts/NotoKufiArabic-Bold.woff",
  "./assets/fonts/NotoKufiArabic-SemiBold.woff",
  "./assets/fonts/NotoNaskhArabic-Bold.woff",
  "./assets/fonts/NotoNaskhArabic-Regular.woff",
  "./assets/fonts/NotoNaskhArabic-SemiBold.woff",
  "./assets/fonts/NotoSansArabic-Bold.woff",
  "./assets/fonts/NotoSansArabic-Medium.woff",
  "./assets/fonts/NotoSansArabic-Regular.woff",
  "./assets/icons/apple-touch-icon-180.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/js/aids.js",
  "./assets/js/amendments-data.js",
  "./assets/js/amendments.js",
  "./assets/js/app.js",
  "./assets/js/beginner.js",
  "./assets/js/books-data.js",
  "./assets/js/catalogue-data.js",
  "./assets/js/catalogue.js",
  "./assets/js/competence-data.js",
  "./assets/js/competence.js",
  "./assets/js/deadlines.js",
  "./assets/js/deep-data.js",
  "./assets/js/depth-link.js",
  "./assets/js/directory-data.js",
  "./assets/js/docs.js",
  "./assets/js/drafting-data.js",
  "./assets/js/edits.js",
  "./assets/js/faculty-data.js",
  "./assets/js/forms-data.js",
  "./assets/js/glossary-data.js",
  "./assets/js/glossary.js",
  "./assets/js/holidays-data.js",
  "./assets/js/international-data.js",
  "./assets/js/international.js",
  "./assets/js/laws-data.js",
  "./assets/js/library.js",
  "./assets/js/morath-articles.js",
  "./assets/js/morath-engine.js",
  "./assets/js/morath-fields.js",
  "./assets/js/morath-ui.js",
  "./assets/js/morath-wasiya.js",
  "./assets/js/nav-sections.js",
  "./assets/js/offline-manifest.js",
  "./assets/js/offline-prep.js",
  "./assets/js/principles.js",
  "./assets/js/procedures-extra.js",
  "./assets/js/procedures-papers-extra.js",
  "./assets/js/procedures-refs-status.js",
  "./assets/js/pwa.js",
  "./assets/js/questions-bank.js",
  "./assets/js/references.js",
  "./assets/js/services-data.js",
  "./assets/js/services.js",
  "./assets/js/studycases-data.js",
  "./assets/js/summaries.js",
  "./assets/js/synonyms-data.js",
  "./assets/js/wasiya-article.js",
  "./beginner.html",
  "./books.html",
  "./calculators.html",
  "./cases.html",
  "./competence.html",
  "./courts.html",
  "./depth.html",
  "./document.html",
  "./faculty-subjects.html",
  "./forms.html",
  "./glossary.html",
  "./google9209decdbb0d4230.html",
  "./index.html",
  "./international.html",
  "./laws-index.html",
  "./laws.html",
  "./manifest.webmanifest",
  "./memos.html",
  "./morath-calc.html",
  "./morath.html",
  "./offline.html",
  "./parked/services/assets/js/books-data.js",
  "./parked/services/assets/js/services-data.js",
  "./parked/services/assets/js/services.js",
  "./parked/services/services.html",
  "./principles-archive.html",
  "./principles.html",
  "./problem.html",
  "./procedures.html",
  "./references.html",
  "./search.html",
  "./services.html",
  "./students.html",
  "./summaries.html"
];

function grab(cache, url, tries) {
  var attempt = cache.add(url);
  var timeout = new Promise((res, rej) => setTimeout(() => rej(new Error('timeout')), 25000));
  return Promise.race([attempt, timeout]).catch(() => {
    if (tries <= 1) { console.warn('precache: ' + url + ' لم يُخزَّن'); return null; }
    return new Promise((res) => setTimeout(res, 1200)).then(() => grab(cache, url, tries - 1));
  });
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => grab(c, u, 3))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data === 'SKIP_WAITING') self.skipWaiting();
});

/* الشبكة أولًا دائمًا: الصفحات والملفات بتتطلب من غير كاش HTTP،
   والكاش بيبقى للاحتياطي وقت انقطاع الشبكة بس. */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  /* ملفات الصيغ (Word/PDF): المخزّن على الجهاز الأول قبل الشبكة، عشان تشتغل أوفلاين. */
  if (/[/]files[/][^/]+[.](docx|pdf)$/i.test(req.url)) {
    e.respondWith(
      caches.open('ll-forms').then((c) => c.match(req, { ignoreSearch: true })).then((hit) => {
        if (hit) return hit;
        return fetch(req, { cache: 'no-store' }).then((res) => {
          const copy = res.clone();
          caches.open('ll-forms').then((c) => c.put(req, copy)).catch(() => {});
          return res;
        }).catch(() => new Response('الملف ده مش متخزن على جهازك، محتاج نت مرة واحدة.', {
          status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        }));
      })
    );
    return;
  }

  const fresh = { cache: req.mode === 'navigate' ? 'no-store' : 'no-cache' };
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req, fresh).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    fetch(req, fresh).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
