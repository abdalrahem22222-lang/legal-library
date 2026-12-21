(function () {
  'use strict';
  var D = window.COMPETENCE;
  var root = document.getElementById('cmp-root');
  if (!D || !root) return;
  var path = [];

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function lawLink(b) {
    if (b.url) {
      return '<a class="xref" href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.t || b.url) + '</a>';
    }
    var name = (D.laws && D.laws[b.law]) || b.law;
    return '<a class="xref" href="document.html?id=' + encodeURIComponent(b.law) + '#' + encodeURIComponent(b.aid) + '">' +
      esc(name) + ' — المادة ' + esc(b.n) + '</a>';
  }
  function warnBox(text) {
    var w = el('div', 'notice', '');
    w.style.margin = '0 0 12px';
    w.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg><div>' + esc(text) + '</div>';
    return w;
  }
  function renderPath() {
    if (!path.length) return '';
    var parts = path.map(function (p) { return '<span>' + esc(p.label) + '</span>'; });
    return '<div class="doc-sub" style="margin:0 0 12px">' + parts.join(' ← ') + '</div>';
  }
  function renderResult(res, id) {
    var wrap = el('div', 'sum-law');
    wrap.innerHTML =
      '<p style="margin:0 0 6px"><b>المحكمة المختصة نوعيًا:</b> ' + esc(res.court) + '</p>' +
      (res.kind ? '<p style="margin:0 0 6px"><b>نوع الحكم:</b> ' + esc(res.kind) + '</p>' : '') +
      '<p style="margin:0 0 6px"><b>الاختصاص المكاني:</b> ' + esc(res.place) + '</p>' +
      (res.note ? '<p style="margin:0 0 10px">' + esc(res.note) + '</p>' : '') +
      (res.places && res.places.length ? '<p style="margin:0 0 6px"><b>الاختصاص المكاني بالتفصيل:</b></p><ul style="margin:0 0 10px;padding-inline-start:18px">' + res.places.map(function (x) {
        return '<li style="margin-bottom:6px"><b>' + esc(x.t) + ':</b> ' + esc(x.p) + ' <span style="white-space:nowrap">(' + x.a.map(function (b) { return '<a class="xref" href="document.html?id=' + encodeURIComponent(b.law) + '#' + encodeURIComponent(b.aid) + '">م ' + esc(b.n) + '</a>'; }).join('، ') + ')</span></li>';
      }).join('') + '</ul>' : '') +
      (res.basis && res.basis.length ? '<p style="margin:0 0 6px"><b>الأساس من النصوص:</b></p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px">' + res.basis.map(lawLink).join('') + '</div>' : '');
    if (res.warn) {
      var box = el('div', 'sum-law');
      box.style.marginTop = '12px';
      box.appendChild(warnBox(res.warn));
      wrap.appendChild(box);
    }
    return wrap;
  }
  function render() {
    root.innerHTML = '';
    var node = D.nodes[D.start];
    var i = 0;
    while (node && path[i]) {
      var opt = null;
      for (var k = 0; k < node.options.length; k++) {
        if (node.options[k].t === path[i].label) { opt = node.options[k]; break; }
      }
      if (!opt) break;
      if (D.results[opt.to]) {
        var head = el('div');
        head.innerHTML = renderPath();
        root.appendChild(head);
        root.appendChild(renderResult(D.results[opt.to], opt.to));
        var again = el('button', 'btn', 'ابدأ من جديد');
        again.type = 'button';
        again.style.marginTop = '14px';
        again.addEventListener('click', function () { path = []; render(); });
        root.appendChild(again);
        return;
      }
      node = D.nodes[opt.to];
      i++;
    }
    if (!node) return;
    root.appendChild(el('div', null, renderPath()));
    var box = el('div', 'sum-law');
    if (node.warn) box.appendChild(warnBox(node.warn));
    box.appendChild(el('p', null, '<b>' + esc(node.q) + '</b>'));
    var list = el('div', null, '');
    list.style.display = 'flex';
    list.style.flexDirection = 'column';
    list.style.gap = '8px';
    node.options.forEach(function (o) {
      var b = el('button', 'btn', esc(o.t));
      b.type = 'button';
      b.style.textAlign = 'start';
      b.addEventListener('click', function () {
        path.push({ label: o.t });
        render();
      });
      list.appendChild(b);
    });
    box.appendChild(list);
    root.appendChild(box);
    if (path.length) {
      var back = el('button', 'btn', 'رجوع');
      back.type = 'button';
      back.style.marginTop = '12px';
      back.addEventListener('click', function () { path.pop(); render(); });
      root.appendChild(back);
    }
  }
  render();
})();
