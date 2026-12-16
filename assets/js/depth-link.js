/* لينك «الشرح الكامل» في صفحة المادة ٢٤٨ مرافعات */
(function () {
  var DEEP = { 'civil-procedure': { 'a248': 'depth.html' } };
  function go() {
    var p = new URLSearchParams(location.search);
    var law = p.get('id'), map = DEEP[law];
    if (!map) return;
    var host = document.getElementById('doc-body') || document.body;
    Object.keys(map).forEach(function (aid) {
      var el = document.getElementById(aid);
      if (!el || el.querySelector('.deep-link')) return;
      var card = document.createElement('div');
      card.className = 'notice deep-link';
      card.style.margin = '14px 0';
      card.innerHTML = '<div><b>الشرح الكامل للمادة:</b> معنى النص، امتى تستخدمه، اللي بيحصل عمليًا في المحكمة، المواد المرتبطة، الغلطات الشائعة، ومثال. ' +
        '<a class="xref" href="' + map[aid] + '">افتح نموذج العمق للمادة ←</a></div>';
      el.appendChild(card);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 400); });
  else setTimeout(go, 400);
})();
