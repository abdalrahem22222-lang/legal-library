/* كاش أوفلاين للمكتبة */
const CACHE = 'legal-library-665aebd3b3';
const ASSETS = [
  "./manifest.webmanifest",
  "./_frame2.html",
  "./about.html",
  "./assets/css/style.css",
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
  "./assets/js/app.js",
  "./assets/js/catalogue-data.js",
  "./assets/js/catalogue.js",
  "./assets/js/edits.js",
  "./assets/js/international-data.js",
  "./assets/js/international.js",
  "./assets/js/laws-data.js",
  "./assets/js/library.js",
  "./assets/js/pwa.js",
  "./assets/js/questions-bank.js",
  "./assets/js/references.js",
  "./assets/js/summaries.js",
  "./assets/js/topics.js",
  "./books.html",
  "./calculators.html",
  "./cases.html",
  "./document.html",
  "./forms.html",
  "./index.html",
  "./international.html",
  "./laws-index.html",
  "./laws.html",
  "./manifest.webmanifest",
  "./memos.html",
  "./principles.html",
  "./procedures.html",
  "./references.html",
  "./search.html",
  "./services.html",
  "./students.html",
  "./summaries.html"
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => Promise.race([
        c.add(u).catch(() => null),
        new Promise((res) => setTimeout(res, 15000))
      ]))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
