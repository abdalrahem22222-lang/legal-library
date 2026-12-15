/* تسجيل العمل أوفلاين والتثبيت على الشاشة الرئيسية
   وكمان تحديث الصفحة المفتوحة أول ما تتنصب نسخة جديدة من الـservice worker. */
(function () {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;

  var reloading = false;
  var hadController = !!navigator.serviceWorker.controller;

  function showBanner(worker) {
    if (document.getElementById('sw-update-banner')) return;
    var bar = document.createElement('div');
    bar.id = 'sw-update-banner';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;inset-inline:0;bottom:0;z-index:9999;background:#0f3d2e;color:#fff;' +
      'font:600 15px/1.5 system-ui,sans-serif;padding:12px 16px;text-align:center;box-shadow:0 -2px 12px rgba(0,0,0,.25)';
    bar.textContent = 'فيه تحديث جديد للمكتبة — اضغط للتحديث';
    bar.addEventListener('click', function () {
      if (worker) { try { worker.postMessage('SKIP_WAITING'); } catch (err) {} }
      reloading = false;
      location.reload();
    });
    document.body.appendChild(bar);
  }

  /* أول ما ياخد الـservice worker الجديد السيطرة على صفحة كانت مفتوحة بنسخة قديمة،
     الصفحة بتتحدث لوحدها مرة واحدة. أول تثبيت (صفحة ملهاش controller) مش محتاج تحديث. */
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!hadController) { hadController = true; return; }
    if (reloading) return;
    reloading = true;
    location.reload();
  });

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      if (reg.waiting && navigator.serviceWorker.controller) showBanner(reg.waiting);
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) showBanner(nw);
        });
      });
      try { reg.update(); } catch (err) {}
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') { try { reg.update(); } catch (err) {} }
      });
    }).catch(function () {});
  });
})();
