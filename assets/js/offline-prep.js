/* تجهيز المكتبة للاستخدام أوفلاين: تنزيل ملفات الصيغ (Word/PDF) وتخزينها في Cache Storage
   بضغطة من المستخدم، مع شريط تقدم حقيقي، وإمكانية الإيقاف والاستكمال. */
(function () {
  var CACHE = 'll-forms';
  var STATE_KEY = 'll-forms-state';
  var running = false;
  var paused = false;

  function fmtBytes(b) {
    if (!b && b !== 0) return '';
    var mb = b / 1048576;
    if (mb >= 1) return mb.toFixed(1).replace('.', '٫') + ' ميجا';
    return Math.max(1, Math.round(b / 1024)) + ' كيلو';
  }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function $(id) { return document.getElementById(id); }

  function setText(id, t) { var e = $(id); if (e) e.textContent = t; }
  function setWidth(id, pct) { var e = $(id); if (e) e.style.width = Math.max(0, Math.min(100, pct)) + '%'; }

  function readState() {
    try { return JSON.parse(localStorage.getItem(STATE_KEY) || '{}'); } catch (e) { return {}; }
  }
  function writeState(s) {
    try { localStorage.setItem(STATE_KEY, JSON.stringify(s)); } catch (e) {}
  }

  function manifest() { return window.OFFLINE_FILES || null; }

  function scan(cache) {
    var m = manifest();
    if (!m) return Promise.resolve({ done: 0, bytes: 0, missing: [] });
    var done = 0, bytes = 0, missing = [];
    return m.files.reduce(function (chain, item) {
      return chain.then(function () {
        return cache.match('./' + item[0]).then(function (hit) {
          if (hit) { done++; bytes += item[1]; } else { missing.push(item); }
        });
      });
    }, Promise.resolve()).then(function () { return { done: done, bytes: bytes, missing: missing }; });
  }

  function render(total, done, bytes, totalBytes, extra) {
    var pct = totalBytes ? (bytes / totalBytes) * 100 : 0;
    setWidth('off-prep-bar', pct);
    setText('off-prep-pct', arNum(Math.round(pct)) + '٪');
    setText('off-prep-count', arNum(done) + ' من ' + arNum(total) + ' ملف');
    setText('off-prep-size', fmtBytes(bytes) + ' من ' + fmtBytes(totalBytes));
    if (extra) setText('off-prep-state', extra);
  }

  function showMsg(t) {
    var el = $('off-prep-msg');
    if (!el) return;
    el.textContent = t;
    el.hidden = false;
    clearTimeout(showMsg._t);
    showMsg._t = setTimeout(function () { el.hidden = true; }, 9000);
  }

  function start() {
    var m = manifest();
    if (!m) { showMsg('قائمة الملفات مش محمّلة، جرّب تحديث الصفحة.'); return; }
    if (running) { paused = true; setText('off-prep-state', 'اتوقف — تكمل من نفس المكان وقت ما تحب'); return; }
    running = true; paused = false;
    var btn = $('off-prep-btn');
    if (btn) btn.textContent = 'إيقاف مؤقت';
    setText('off-prep-state', 'بيتم التنزيل…');

    caches.open(CACHE).then(function (cache) {
      return scan(cache).then(function (s) {
        var done = s.done, bytes = s.bytes;
        var totalBytes = m.files.reduce(function (t, x) { return t + x[1]; }, 0);
        render(m.files.length, done, bytes, totalBytes, 'بيتم التنزيل…');
        var queue = s.missing.slice();
        var inflight = 0, failed = 0;

        return new Promise(function (resolve) {
          function pump() {
            if (paused || queue.length === 0) {
              if (inflight === 0) {
                running = false;
                if (btn) btn.textContent = 'جهّز المكتبة للاستخدام أوفلاين';
                if (!paused) {
                  if (failed) {
                    setText('off-prep-state', 'خلص ' + arNum(done) + ' ملف، وفشل ' + arNum(failed) + ' — اضغط تاني للمحاولة');
                  } else {
                    writeState({ version: m.version, at: new Date().toISOString(), count: done, bytes: bytes });
                    setText('off-prep-state', 'جاهزة أوفلاين · آخر تحديث ' + new Date().toLocaleDateString('ar-EG'));
                    if (btn) btn.textContent = 'حدّث الملفات';
                  }
                }
                resolve();
              }
              return;
            }
            while (inflight < 3 && queue.length) {
              (function (item) {
                inflight++;
                fetch('./' + item[0], { cache: 'no-store' }).then(function (res) {
                  if (!res.ok) throw new Error('http ' + res.status);
                  return cache.put('./' + item[0], res);
                }).then(function () {
                  done++; bytes += item[1];
                  render(m.files.length, done, bytes, totalBytes, 'بيتم التنزيل…');
                }).catch(function () { failed++; })
                  .then(function () { inflight--; pump(); });
              })(queue.shift());
            }
          }
          pump();
        });
      });
    }).catch(function (e) {
      running = false;
      setText('off-prep-state', 'حصلت مشكلة في التنزيل، جرّب تاني.');
    });
  }

  function init() {
    var m = manifest();
    if (!m) return;
    var totalBytes = m.files.reduce(function (t, x) { return t + x[1]; }, 0);
    setText('off-prep-total', arNum(m.files.length) + ' ملف (' + fmtBytes(totalBytes) + ')');
    caches.open(CACHE).then(function (cache) {
      return scan(cache).then(function (s) {
        var st = readState();
        render(m.files.length, s.done, s.bytes, totalBytes, '');
        if (s.done === m.files.length) {
          setText('off-prep-state', 'جاهزة أوفلاين · آخر تحديث ' + new Date(st.at || Date.now()).toLocaleDateString('ar-EG'));
          var btn = $('off-prep-btn');
          if (btn) btn.textContent = 'حدّث الملفات';
        } else if (s.done > 0) {
          setText('off-prep-state', 'مخزّن جزء — تقدر تكمل من نفس المكان');
          var b2 = $('off-prep-btn');
          if (b2) b2.textContent = 'كمّل التنزيل';
        }
        if (st.version && st.version !== m.version && s.done > 0) {
          var b3 = $('off-prep-btn');
          if (b3) b3.textContent = 'حدّث الملفات';
          setText('off-prep-state', 'فيه نسخة أحدث من الملفات');
        }
      });
    }).catch(function () {});
  }

  /* أوفلاين: الملف المخزّن يفتح عادي، واللي مش مخزّن بس هو اللي بيقول «محتاج نت مرة واحدة».
     الأونلاين بيسيب سلوك المتصفح الطبيعي زي ما هو. */
  function cacheCandidates(href) {
    var out = [];
    try { out.push(new URL(href, location.href).href); } catch (e) {}
    out.push('./' + href.replace(/^\.?\//, ''));
    out.push('/legal-library/' + href.replace(/^\.?\//, ''));
    return out;
  }
  function lookupCached(href) {
    var cands = cacheCandidates(href);
    return caches.open(CACHE).then(function (c) {
      return cands.reduce(function (chain, u) {
        return chain.then(function (hit) { return hit || c.match(u, { ignoreSearch: true }); });
      }, Promise.resolve(null)).then(function (hit) { return hit || c.match(href, { ignoreSearch: true }); });
    }).catch(function () { return null; });
  }
  function offlineMessage() {
    var msg = 'الملف ده مش متخزن على جهازك، محتاج نت مرة واحدة. تقدر تجهّز المكتبة كلها من صفحة النسخة الأوفلاين.';
    if (window.confirm) window.confirm(msg); else alert(msg);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/^\.?\/?files\//.test(href) || !/\.(docx|pdf)$/i.test(href)) return;
    if (navigator.onLine) return;             /* أونلاين: سلوك المتصفح الطبيعي */
    ev.preventDefault();
    lookupCached(href).then(function (hit) {
      if (hit) {
        /* مخزّن: نفتحه من الكاش (الـservice worker بيرجّعه من ll-forms) */
        if (a.hasAttribute('download')) { a.removeAttribute('download'); }
        location.href = a.href;
      } else {
        offlineMessage();
      }
    });
  }, true);

  window.OfflinePrep = { start: start, init: init, fmtBytes: fmtBytes };
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
