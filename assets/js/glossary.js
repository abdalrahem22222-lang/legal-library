/* القاموس القانوني: واجهة مشتركة للموقع والنسخة المستقلة. */
(function (root) {
  'use strict';
  function n(x) { return String(x).replace(/\d/g,function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function esc(x) { return String(x || '').replace(/[&<>"']/g,function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function norm(x) { return String(x || '').trim().toLowerCase().replace(/[\u064B-\u065F\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\w\u0600-\u06ff ]+/g,' ').replace(/\s+/g,' '); }
  function mount(box,rows,offline) {
    if (!box || !Array.isArray(rows)) return;
    var entries = rows.map(function (r) { return { row:r, searchable:norm([r.term].concat(r.aliases || []).concat(r.definition).join(' ')), name:norm(r.term) }; });
    entries.sort(function (a,b) { return a.row.term.localeCompare(b.row.term,'ar'); });
    var categories = Array.from(new Set(rows.map(function (r) { return r.category; })));
    var counts = {};
    rows.forEach(function (r) { counts[r.category] = (counts[r.category] || 0) + 1; });
    var initialCat = '';
    try { initialCat = new URLSearchParams(location.search).get('cat') || ''; } catch (e) { initialCat = ''; }
    if (initialCat && categories.indexOf(initialCat) === -1) initialCat = '';
    var filterRow = '<div class="filters" id="glossary-filters" aria-label="تصفية حسب فرع القانون">' +
      '<a class="filter' + (initialCat ? '' : ' is-on') + '" href="glossary.html">الكل <b>' + n(rows.length) + '</b></a>' +
      categories.map(function (c) {
        return '<a class="filter' + (initialCat === c ? ' is-on' : '') + '" href="glossary.html?cat=' + encodeURIComponent(c) + '">' + esc(c) + ' <b>' + n(counts[c]) + '</b></a>';
      }).join('') + '</div>';
    box.innerHTML= filterRow + '<div class="card gl-control"><label class="gl-field"><span>ابحث عن مصطلح</span><input type="search" inputmode="search" data-gl="q" placeholder="مثال: إعلام الوراثة"></label>'+
      '<label class="gl-field"><span>فرع القانون</span><select data-gl="cat"><option value="">كل الفروع</option>'+categories.map(function (c) { return '<option>'+esc(c)+'</option>'; }).join('')+'</select></label>'+
      '<p class="cat-note" data-gl="count" role="status" aria-live="polite"></p></div><div class="gl-list" data-gl="list"></div>';
    var q=box.querySelector('[data-gl="q"]'), cat=box.querySelector('[data-gl="cat"]'), out=box.querySelector('[data-gl="list"]'), count=box.querySelector('[data-gl="count"]');
    function render() {
      var needle=norm(q.value), terms=needle ? needle.split(' ').filter(Boolean) : [];
      var hits=entries.filter(function (entry) { return (!cat.value || entry.row.category===cat.value) && terms.every(function (t) { return entry.searchable.includes(t); }); });
      if (needle) hits.sort(function (a,b) { return Number(b.name.includes(needle))-Number(a.name.includes(needle)); });
      count.textContent = 'عرض ' + n(hits.length) + ' من ' + n(entries.length);
      out.innerHTML = hits.length ? hits.map(function (e) {
        var r = e.row;
        var href = offline ? '#/law/'+encodeURIComponent(r.law)+'#' : 'document.html?id='+encodeURIComponent(r.law)+'#';
        return '<article class="card gl-entry"><span class="chip chip--ghost">'+esc(r.category)+'</span><h2>'+esc(r.term)+'</h2><p>'+esc(r.definition)+'</p>'+
          '<div class="gl-source"><span class="cat-note">'+esc(r.title)+'</span><span>'+r.articles.map(function (a) { return '<a href="'+href+encodeURIComponent(a.aid)+'">'+esc(a.label)+'</a>'; }).join('، ')+'</span></div>'+
          (r.repealed ? '<p class="gl-repealed">قانون ملغى — '+esc(r.lawStatus.replace(/^\s*ملغى\s*[—-]?\s*/,''))+'</p>' : '')+
          (r.notInForce ? '<p class="gl-repealed">حالة القانون المنشور: '+esc(r.lawStatus)+'</p>' : '')+'</article>';
      }).join('') : '<div class="notice"><div>لا توجد نتيجة. جرّب كلمة أقصر أو اختر كل الفروع.</div></div>';
    }
    if (initialCat) cat.value = initialCat;
    q.addEventListener('input',render); cat.addEventListener('change',render); render();
  }
  root.LEGAL_GLOSSARY={mount:mount};
  var el=document.getElementById('gl-app');
  if(el) mount(el,root.GLOSSARY,false);
})(window);
