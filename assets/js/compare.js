/* Compare careers: two careers side by side. Data from assets/data/{lang}.js (window.MCG).
   The choice is kept in the address (#a=field.career&b=field.career) so it can be shared. */
(function () {
  var M = window.MCG; if (!M) return;
  var ui = M.ui, I = M.icons, by = Object.create(null);
  M.careers.forEach(function (c) { by[c.key] = c; });
  var a = document.getElementById('cmpA'), b = document.getElementById('cmpB'), out = document.getElementById('cmpOut'), swap = document.getElementById('cmpSwap');
  var form = document.getElementById('cmpForm');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });
  if (!a || !b || !out) return;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return k in o ? o[k] : m; }); }

  function head(c) {
    return '<div class="chead" style="--c:' + c.c + ';--cd:' + c.cd + '"><span class="badge" aria-hidden="true">' + c.icon + '</span><div><b>' + esc(c.name) + '</b><small>' + esc(c.fieldName) + '</small></div></div>';
  }
  function steps(c) {
    return '<details class="csteps"><summary>' + esc(fmt(ui['{n} steps'], { n: c.steps.length })) + '</summary><ol>' +
      c.steps.map(function (s) { return '<li>' + esc(s[0]) + (s[1] ? '<small>' + esc(s[1]) + '</small>' : '') + '</li>'; }).join('') + '</ol></details>';
  }
  function acts(c) {
    var h = '<a class="btn ghost small" href="' + c.url + '">' + esc(ui['See the steps']) + '</a>';
    if (c.detail) h += '<a class="btn gold more" href="' + c.detail + '">' + esc(ui['See full details']) + '</a>';
    h += '<span class="saveset"><button type="button" class="btn ghost small savebtn" data-save="' + c.key + '" aria-pressed="false" data-on="' + esc(ui['Saved to my plan']) +
      '" data-off="' + esc(ui['Save to my plan']) + '">' + I.star + '<span>' + esc(ui['Save to my plan']) + '</span></button><a class="planlink" href="../plan/index.html" hidden>' + esc(ui['Open my plan']) + '</a></span>';
    return '<div class="cacts">' + h + '</div>';
  }
  function row(label, fa, fb) {
    return '<div class="crow"><div class="clabel">' + esc(label) + '</div><div class="cval">' + fa + '</div><div class="cval">' + fb + '</div></div>';
  }

  function render() {
    var A = by[a.value], B = by[b.value];
    try { history.replaceState(null, '', (a.value || b.value) ? '#a=' + a.value + '&b=' + b.value : location.pathname); } catch (e) {}
    if (!A || !B) { out.innerHTML = '<p class="empty">' + esc(ui['Pick two careers above to compare them.']) + '</p>'; return; }
    var rows = [
      row(ui['Steps to the goal'], steps(A), steps(B)),
      row(ui['Time to study'], esc(A.study), esc(B.study)),
      row(ui['Class 10'], esc(A.c10), esc(B.c10)),
      row(ui['Class 12'], esc(A.c12), esc(B.c12)),
      row(ui['Entrance exams'], esc(A.exams.join(ui.listSep)), esc(B.exams.join(ui.listSep)))
    ];
    if (A.income || B.income) rows.push(row(ui['Income'], esc(A.income || '–'), esc(B.income || '–')));
    out.innerHTML = '<div class="cmp"><div class="crow chrow"><div class="clabel"></div><div class="cval" style="--c:' + A.c + '">' + head(A) + '</div><div class="cval" style="--c:' + B.c + '">' + head(B) + '</div></div>' +
      rows.join('') + '<div class="crow"><div class="clabel"></div><div class="cval">' + acts(A) + '</div><div class="cval">' + acts(B) + '</div></div></div>';
    if (window.mcgSyncSave) window.mcgSyncSave();
  }

  a.addEventListener('change', render);
  b.addEventListener('change', render);
  if (swap) swap.addEventListener('click', function () { var v = a.value; a.value = b.value; b.value = v; render(); });

  /* start: from the address, else the first two careers saved in My plan */
  var h = {};
  (location.hash || '').slice(1).split('&').forEach(function (kv) { var x = kv.split('='); if (x[1]) h[x[0]] = x[1]; });
  if (!h.a) {
    try { var p = JSON.parse(localStorage.getItem('mcg-plan') || 'null'); if (p && p.items) { if (p.items[0]) h.a = p.items[0].k; if (p.items[1]) h.b = p.items[1].k; } } catch (e) {}
  }
  if (by[h.a]) a.value = h.a;
  if (by[h.b]) b.value = h.b;
  if (a.value || b.value) render();
})();
