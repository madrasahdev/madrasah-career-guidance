/* GitHub Pages cannot send the header that blocks framing, so hide the page if another site frames it. */
if (window.top !== window.self) document.documentElement.style.display = 'none';
/* Shared behaviour: menu groups, phone menu panel, remembered language, back to top. No personal data is stored. */
(function () {
  var root = document.documentElement;

    /* language links remember the choice for the next visit to the start page */
  document.querySelectorAll('a[data-setlang]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('mcg-lang', a.getAttribute('data-setlang')); } catch (e) {} });
  });
  try { localStorage.setItem('mcg-lang', root.lang); } catch (e) {}

  /* top menu groups: open on hover (CSS) or on click/tap; Esc, a click outside or moving focus away closes them */
  /* Education submenu: the arrow opens and closes it (computers also open it on hover) */
  document.querySelectorAll('.subbtn').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.parentNode.classList.toggle('open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  var groups = document.querySelectorAll('.nav .grp');
  function closeGroups(except) {
    groups.forEach(function (g) {
      if (g === except) return;
      g.classList.remove('open'); g.querySelector('button').setAttribute('aria-expanded', 'false');
    });
  }
  groups.forEach(function (g) {
    var b = g.querySelector('button');
    b.addEventListener('click', function () {
      var open = !g.classList.contains('open');
      closeGroups(g);
      g.classList.toggle('open', open); b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    g.addEventListener('focusout', function (e) { if (!g.contains(e.relatedTarget)) { g.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('.nav .grp'))) closeGroups(null); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var g = document.querySelector('.nav .grp.open');
    if (g) { closeGroups(null); g.querySelector('button').focus(); }
  });

  /* phone menu: side panel with the same groups */
  var sheet = document.getElementById('more'), opener = null;
  function openSheet(btn) {
    opener = btn; sheet.classList.add('open'); sheet.removeAttribute('hidden');
    document.querySelectorAll('[data-more]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    var f = sheet.querySelector('.close'); if (f) f.focus();
  }
  function closeSheet() {
    sheet.classList.remove('open'); sheet.setAttribute('hidden', '');
    document.querySelectorAll('[data-more]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (opener) opener.focus();
  }
  if (sheet) {
    document.querySelectorAll('[data-more]').forEach(function (b) { b.addEventListener('click', function () { openSheet(b); }); });
    sheet.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeSheet); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) closeSheet(); });
  }

  /* back to top: shows once the reader is well down a long page */
  var top = document.querySelector('.totop');
  if (top) {
    /* cheap on scroll: the page length is measured only on load and resize, and the button changes only when it must */
    var longPage = false, ticking = false;
    var measure = function () { longPage = document.documentElement.scrollHeight >= window.innerHeight * 2.2; };
    var showTop = function () {
      ticking = false;
      var hide = !longPage || window.scrollY < 900;
      if (top.hidden !== hide) top.hidden = hide;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(showTop); } }, { passive: true });
    window.addEventListener('resize', function () { measure(); showTop(); });
    window.addEventListener('load', function () { measure(); showTop(); });
    measure(); showTop();
    top.addEventListener('click', function (e) {
      e.preventDefault();
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      var m = document.getElementById('main'); if (m) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); }
    });
  }

  /* detail pages: one "Open all / Close all steps" toggle, and open everything before printing */
  function setAll(open) { document.querySelectorAll('details.tcard, details.opt').forEach(function (d) { d.open = open; }); }
  var tg = document.getElementById('toggleAll'), pr = document.getElementById('printBtn');
  function paintAll() {
    if (!tg) return;
    var anyShut = Array.prototype.some.call(document.querySelectorAll('details.tcard'), function (d) { return !d.open; });
    tg.querySelector('span').textContent = tg.getAttribute(anyShut ? 'data-open' : 'data-close');
    tg.setAttribute('aria-pressed', anyShut ? 'false' : 'true');
  }
  if (tg) {
    tg.addEventListener('click', function () { setAll(tg.getAttribute('aria-pressed') !== 'true'); paintAll(); });
    document.querySelectorAll('details.tcard').forEach(function (d) { d.addEventListener('toggle', paintAll); });
    paintAll();
  }
  if (pr) pr.addEventListener('click', function () { window.print(); });
  window.addEventListener('beforeprint', function () { setAll(true); });
  document.querySelectorAll('[data-jump]').forEach(function (a) {
    a.addEventListener('click', function () { var d = document.getElementById(a.getAttribute('data-jump')); if (d) d.open = true; });
  });

  /* "On this page" bar: highlight the section being read, and keep its chip in view on phones */
  var toc = document.querySelector('.toc');
  if (toc && 'IntersectionObserver' in window) {
    var chips = toc.querySelectorAll('a[href^="#"]'), byId = {};
    chips.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || !byId[e.target.id]) return;
        chips.forEach(function (a) { a.removeAttribute('aria-current'); });
        var on = byId[e.target.id];
        on.setAttribute('aria-current', 'true');
        /* move only the bar itself: scrollIntoView would also touch the page and can stop a swipe mid-scroll */
        if (toc.scrollWidth > toc.clientWidth + 4) {
          var tb = toc.getBoundingClientRect(), ab = on.getBoundingClientRect();
          if (ab.left < tb.left + 8 || ab.right > tb.right - 8) toc.scrollBy({ left: ab.left - tb.left - (tb.width - ab.width) / 2, behavior: 'auto' });
        }
      });
    }, { rootMargin: '-120px 0px -60% 0px' });
    Object.keys(byId).forEach(function (id) { var h = document.getElementById(id); if (h) spy.observe(h); });
  }

  /* "Save to my plan" buttons (map panels, detail pages, Compare). The plan lives in localStorage only. */
  function readPlan() {
    try { var p = JSON.parse(localStorage.getItem('mcg-plan') || 'null'); if (p && Array.isArray(p.items)) { p.items = p.items.filter(function (i) { return i && typeof i.k === 'string'; }); return p; } } catch (e) {}
    return { items: [] };
  }
  function syncSave() {
    var p = readPlan();
    document.querySelectorAll('[data-save]').forEach(function (b) {
      var k = b.getAttribute('data-save');
      var on = p.items.some(function (i) { return i.k === k; });
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var s = b.querySelector('span'); if (s) s.textContent = b.getAttribute(on ? 'data-on' : 'data-off');
      var l = b.parentNode.querySelector('.planlink'); if (l) l.hidden = !on;
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-save]') : null;
    if (!b) return;
    var k = b.getAttribute('data-save'), p = readPlan(), at = -1;
    p.items.forEach(function (i, n) { if (i.k === k) at = n; });
    if (at < 0) p.items.push({ k: k, d: [] }); else p.items.splice(at, 1);
    try { localStorage.setItem('mcg-plan', JSON.stringify(p)); } catch (err) {}
    syncSave();
  });
  window.mcgSyncSave = syncSave;
  syncSave();

  /* offline support: only when served over http(s), never from a file on disk */
  var me = document.currentScript && document.currentScript.src;
  if (me && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(me.replace(/assets\/js\/app\.js.*$/, 'sw.js')).catch(function () {});
    });
  }
})();
