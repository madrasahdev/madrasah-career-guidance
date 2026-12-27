/* My plan: saved careers with a tick list of steps. Stored on this phone only (localStorage 'mcg-plan').
   Share link: plan/index.html#p=field.career:1,2;field.career:  (careers and ticked step numbers only, never a name). */
(function () {
  var M = window.MCG; if (!M) return;
  var ui = M.ui, I = M.icons, by = Object.create(null);
  M.careers.forEach(function (c) { by[c.key] = c; });
  var box = document.getElementById('plan'), tools = document.getElementById('planTools'), msg = document.getElementById('planMsg'),
      shared = document.getElementById('shared'), wa = document.getElementById('planWa');
  if (!box) return;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return k in o ? o[k] : m; }); }
  function read() {
    try { var p = JSON.parse(localStorage.getItem('mcg-plan') || 'null'); if (p && p.items) return clean(p); } catch (e) {}
    return { items: [] };
  }
  function clean(p) {
    return { items: p.items.filter(function (i) { return by[i.k]; }).map(function (i) {
      var n = by[i.k].steps.length;
      return { k: i.k, d: (i.d || []).map(Number).filter(function (x) { return x >= 1 && x <= n; }) };
    }) };
  }
  function save(p) { try { localStorage.setItem('mcg-plan', JSON.stringify(p)); } catch (e) {} }
  function encode(p) { return p.items.map(function (i) { return i.k + ':' + i.d.join(','); }).join(';'); }
  function decode(s) {
    var items = [];
    s.split(';').forEach(function (part) {
      var x = part.split(':');
      if (by[x[0]] && !items.some(function (i) { return i.k === x[0]; })) items.push({ k: x[0], d: (x[1] || '').split(',').filter(Boolean) });
    });
    return clean({ items: items });
  }
  function link() { return location.href.split('#')[0] + '#p=' + encode(read()); }
  function counts(c, it) { return fmt(ui['{done} of {total} steps done'], { done: it.d.length, total: c.steps.length }); }

  function item(it) {
    var c = by[it.k], pct = Math.round(100 * it.d.length / c.steps.length);
    var steps = c.steps.map(function (s, n) {
      var i = n + 1, on = it.d.indexOf(i) >= 0;
      return '<li><label class="pcheck"><input type="checkbox" data-k="' + it.k + '" data-i="' + i + '"' + (on ? ' checked' : '') + '>' +
        '<span class="box" aria-hidden="true">' + I.check + '</span><span class="txt"><b>' + esc(s[0]) + '</b>' + (s[1] ? '<small>' + esc(s[1]) + '</small>' : '') + '</span></label></li>';
    }).join('');
    var acts = '<a class="btn ghost small" href="' + c.url + '">' + esc(ui['See the steps']) + '</a>' +
      (c.detail ? '<a class="btn gold more" href="' + c.detail + '">' + esc(ui['See full details']) + '</a>' : '') +
      '<a class="btn ghost small" href="../compare/index.html#a=' + c.key + '&b=">' + I.columns + '<span>' + esc(ui['Compare']) + '</span></a>';
    /* progress ring: pattern from 21st.dev "Circular Progress" (SVG, pathLength 100 so the dash equals the percent) */
    return '<article class="pitem' + (pct === 100 ? ' done' : '') + '" style="--c:' + c.c + ';--cd:' + c.cd + '" data-item="' + it.k + '"><header><span class="badge" aria-hidden="true">' + c.icon + '</span>' +
      '<div><h2>' + esc(c.name) + '</h2><small>' + esc(c.fieldName) + '</small></div>' +
      '<div class="pring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="' + esc(counts(c, it)) + '">' +
      '<svg viewBox="0 0 40 40" aria-hidden="true"><circle class="trk" cx="20" cy="20" r="16" pathLength="100"/><circle class="val" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="' + pct + ' 100"/></svg><b>' + pct + '%</b></div>' +
      '<button type="button" class="iconbtn rm" data-rm="' + it.k + '" aria-label="' + esc(ui['Remove'] + ': ' + c.name) + '" title="' + esc(ui['Remove']) + '">' + I.trash + '</button></header>' +
      '<p class="pcount">' + esc(counts(c, it)) + '</p><ol class="pchecks">' + steps + '</ol><div class="pacts">' + acts + '</div></article>';
  }

  function refreshShare() { if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(ui['My career plan'] + ': ' + link()); }

  function render() {
    var p = read();
    if (!p.items.length) {
      tools.hidden = true;
      box.innerHTML = '<div class="pempty">' + I.star + '<p><b>' + esc(ui['Your plan is empty.']) + '</b></p><p>' + esc(ui['Open a career map, choose a career and tap "Save to my plan". Or take the quiz to find a field.']) + '</p></div>';
      return;
    }
    tools.hidden = false;
    box.innerHTML = p.items.map(item).join('');
    refreshShare();
  }

  box.addEventListener('change', function (e) {
    var cb = e.target; if (!cb.matches('input[data-k]')) return;
    var p = read(), k = cb.getAttribute('data-k'), i = +cb.getAttribute('data-i');
    p.items.forEach(function (it) {
      if (it.k !== k) return;
      it.d = it.d.filter(function (x) { return x !== i; });
      if (cb.checked) it.d.push(i);
      it.d.sort(function (x, y) { return x - y; });
      var art = cb.closest('.pitem'), c = by[k], pct = Math.round(100 * it.d.length / c.steps.length);
      var ring = art.querySelector('.pring');
      ring.querySelector('.val').setAttribute('stroke-dasharray', pct + ' 100');
      ring.querySelector('b').textContent = pct + '%';
      ring.setAttribute('aria-valuenow', pct);
      ring.setAttribute('aria-label', counts(c, it));
      art.classList.toggle('done', pct === 100);
      art.querySelector('.pcount').textContent = counts(c, it);
    });
    save(p); refreshShare();
  });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]'); if (!b) return;
    var p = read(), k = b.getAttribute('data-rm');
    p.items = p.items.filter(function (it) { return it.k !== k; });
    save(p); render();
    var first = box.querySelector('input, a'); if (first) first.focus();
  });

  document.getElementById('planPrint').addEventListener('click', function () { window.print(); });
  document.getElementById('planShare').addEventListener('click', function () {
    var url = link();
    if (navigator.share) { navigator.share({ title: ui['My career plan'], url: url }).catch(function () {}); return; }
    function shown() { msg.innerHTML = esc(ui['Copy this link:']) + ' <input type="text" readonly value="' + esc(url) + '" aria-label="' + esc(ui['Share as a link']) + '">'; var f = msg.querySelector('input'); f.focus(); f.select(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { msg.textContent = ui['Link copied.']; }, shown);
    else shown();
  });

  /* a plan opened from a shared link: show it and let the student add it; never overwrite without asking */
  var hash = location.hash || '';
  if (hash.indexOf('#p=') === 0) {
    var raw = hash.slice(3);
    try { raw = decodeURIComponent(raw); } catch (e) {}  /* a damaged link is read as it is; unknown careers are dropped */
    var sp = decode(raw);
    if (sp.items.length) {
      shared.hidden = false;
      shared.innerHTML = I.star + '<div><b>' + esc(ui['A plan was shared with you.']) + '</b><ul class="blist">' +
        sp.items.map(function (it) { return '<li>' + esc(by[it.k].name) + ' · ' + esc(counts(by[it.k], it)) + '</li>'; }).join('') + '</ul>' +
        '<div class="ctas"><button type="button" class="btn primary small" id="spAdd">' + esc(ui['Add to my plan']) + '</button><button type="button" class="btn ghost small" id="spClose">' + esc(ui['Close']) + '</button></div></div>';
      var done = function () { shared.hidden = true; shared.innerHTML = ''; try { history.replaceState(null, '', location.pathname); } catch (e) {} };
      document.getElementById('spAdd').addEventListener('click', function () {
        var p = read();
        sp.items.forEach(function (s) {
          var have = p.items.filter(function (it) { return it.k === s.k; })[0];
          if (!have) p.items.push(s);
          else s.d.forEach(function (x) { if (have.d.indexOf(x) < 0) have.d.push(x); });
        });
        save(p); done(); render();
      });
      document.getElementById('spClose').addEventListener('click', done);
    }
  }
  render();
})();
