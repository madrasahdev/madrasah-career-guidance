/* Field page: tap a career (planet) to show its path. Planets, positions and panels are built by build.py. */
(function () {
  var stage = document.querySelector('.stagebox'), panel = document.getElementById('cpanel'), beam = document.querySelector('.beamg');
  if (!stage || !panel) return;
  var planets = stage.querySelectorAll('.planet');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function select(id, quiet) {
    /* only known careers: a made-up #address is ignored instead of breaking the page */
    /* an old address such as #imam opens the circle that holds that career */
    planets.forEach(function (b) { if (id && b.getAttribute('data-alias') === id) id = b.getAttribute('data-career'); });
    var tpl = document.getElementById('tpl-' + id), btn = null;
    if (!tpl) return false;
    planets.forEach(function (b) { if (b.getAttribute('data-career') === id) btn = b; });
    if (!btn) return false;
    planets.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    var p = btn.getAttribute('data-beam').split(',');
    beam.innerHTML = '<line class="beam" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + p[2] + '" y2="' + p[3] + '" style="--b:' + btn.style.getPropertyValue('--c') + ';--bd:' + btn.style.getPropertyValue('--cd') + '"/>';
    panel.innerHTML = tpl.innerHTML;
    if (window.mcgSyncSave) window.mcgSyncSave();
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    if (!quiet && window.matchMedia && matchMedia('(max-width: 940px)').matches) panel.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    return true;
  }
  planets.forEach(function (b) { b.addEventListener('click', function () { select(b.getAttribute('data-career')); }); });
  window.addEventListener('hashchange', function () { select((location.hash || '').slice(1)); });
  var want = (location.hash || '').slice(1);
  if (!(want && select(want, false))) select(stage.getAttribute('data-main'), true);
})();

/* Phones: the field list scrolls sideways, so start it at the current field. Moves only the list, never the page. */
(function () {
  var bar = document.querySelector('.ftabs'), on = bar && bar.querySelector('[aria-current="page"]');
  if (!on) return;
  function centre() {
    if (bar.scrollWidth <= bar.clientWidth + 4) return;
    var b = bar.getBoundingClientRect(), a = on.getBoundingClientRect();
    bar.scrollBy({ left: a.left - b.left - (b.width - a.width) / 2, behavior: 'auto' });
  }
  centre();
  /* again once the fonts are in, as they change the chip widths */
  window.addEventListener('load', centre);
})();
