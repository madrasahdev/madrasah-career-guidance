/* Find my options: sort every career into "start now", "one step away" and "more steps needed".
   Uses window.MCG (assets/data/<lang>.js). Answers stay in this page; only the quiz's stream is read from this device. */
(function () {
  var D = window.MCG, form = document.getElementById('optForm'), out = document.getElementById('results');
  if (!D || !form) return;
  var U = D.ui;
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function val(name) { var r = form.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : null; }
  function set(name, v) { var r = form.querySelector('input[name="' + name + '"][value="' + v + '"]'); if (r) r.checked = true; }

  /* Class 12 needs Class 10; the stream needs Class 12 */
  function sync() {
    var no10 = val('c10') === 'none';
    form.querySelectorAll('input[name="c12"]').forEach(function (r) { r.disabled = no10 && r.value !== 'none'; });
    if (no10) set('c12', 'none');
    var no12 = val('c12') === 'none' || !val('c12');
    form.querySelectorAll('input[name="stream"]').forEach(function (r) { r.disabled = no12; if (no12) r.checked = false; });
    document.getElementById('streamSet').setAttribute('aria-disabled', no12 ? 'true' : 'false');
  }

  var NEED12 = { any: 'Class 12 (any stream)', pcb: 'Class 12 with Physics, Chemistry and Biology', pcm: 'Class 12 with Physics, Chemistry and Mathematics',
                 pm: 'Class 12 with Physics and Mathematics', maths: 'Class 12 with Mathematics', sci: 'Class 12 Science (Biology or Mathematics)' };
  var OK = { any: null, pcb: ['pcb', 'pcmb'], pcm: ['pcm', 'pcmb'], pm: ['pcm', 'pcmb'], maths: ['pcm', 'pcmb'], sci: ['pcb', 'pcm', 'pcmb'] };

  function judge(c, a) {
    var r = c.req, miss = [], warn = [];
    if (r.stage === 'aalim' && a.stage === 'hifz') miss.push(U['Complete Aalimiyat']);
    if (r.c10 && a.c10 === 'none') miss.push(U['Class 10']);
    if (r.c12) {
      var has12 = a.c12 && a.c12 !== 'none', fits = has12 && (!OK[r.c12] || OK[r.c12].indexOf(a.stream) !== -1);
      if (!fits) miss.push(U[NEED12[r.c12]] || NEED12[r.c12]);
      else if (a.c12 === 'madrasa') {
        if (r.c12 === 'pcb') warn.push(U['Check that your certificate lists Physics, Chemistry and Biology.']);
        else if (r.c12 !== 'any') warn.push(U['Check that your certificate lists Physics, Chemistry and Mathematics.']);
      }
      if (fits && r.pref === 'maths' && ['pcm', 'pcmb'].indexOf(a.stream) === -1) warn.push(U['Mathematics in Class 12 helps.']);
      if (fits && r.pref === 'commerce' && a.stream !== 'commerce') warn.push(U['Commerce in Class 12 helps.']);
    }
    if (a.stage === 'fazil' && c.fazil) warn.push(U['With Fazilat, some universities let you start straight at M.A. or B.Ed.']);
    return { miss: miss, warn: warn };
  }

  function item(c, j, bucket) {
    var need = '';
    if (bucket === 'step') need = '<span class="need">' + esc(fmt(U['First: {what}'], { what: j.miss[0] })) + '</span>';
    if (bucket === 'far') need = '<span class="need">' + esc(fmt(U['Still needed: {what}'], { what: j.miss.join(U.listSep) })) + '</span>';
    return '<li><a href="' + esc(c.url) + '" style="--c:' + c.c + '"><span class="cdot" aria-hidden="true">' + c.icon + '</span><span><b>' + esc(c.name) + '</b><small>' + esc(c.fieldName) + '</small>' +
      need + j.warn.map(function (w) { return '<span class="warn">' + esc(w) + '</span>'; }).join('') + '</span></a></li>';
  }

  var BUCKETS = [
    ['ok', 'You can start now', 'You already have what these careers need to begin.', 'check'],
    ['step', 'One step away', 'Finish one more qualification first. It is shown under each career.', 'stepup'],
    ['far', 'More steps needed', 'These need two or more qualifications you do not have yet. They are still possible.', 'route']
  ];
  var LIMIT = 8;

  function show(scroll) {
    var a = { stage: val('stage'), c10: val('c10'), c12: val('c12'), stream: val('stream') };
    var groups = { ok: [], step: [], far: [] };
    D.careers.forEach(function (c) {
      var j = judge(c, a), b = j.miss.length === 0 ? 'ok' : j.miss.length === 1 ? 'step' : 'far';
      groups[b].push(item(c, j, b));
    });
    var general = a.c12 === 'madrasa' ? '<p class="note">' + D.icons.info + '<span>' + esc(U['Check that the college accepts your Madrasa Board certificate.']) + '</span></p>' : '';
    out.innerHTML = '<h2 class="sr" id="resTitle" tabindex="-1">' + esc(U['Show my options']) + '</h2>' + general + BUCKETS.map(function (b) {
      var list = groups[b[0]];
      if (!list.length) return '';
      var more = list.length > LIMIT;
      return '<section class="bucket ' + b[0] + '" aria-labelledby="h-' + b[0] + '"><header><span class="ic" aria-hidden="true">' + D.icons[b[3]] + '</span>' +
        '<div><h2 id="h-' + b[0] + '">' + esc(U[b[1]]) + '</h2><p>' + esc(U[b[2]]) + '</p></div><span class="count">' + list.length + '</span></header>' +
        '<ul class="clist" id="l-' + b[0] + '">' + list.map(function (h, i) { return i >= LIMIT ? h.replace('<li>', '<li hidden>') : h; }).join('') + '</ul>' +
        (more ? '<button type="button" class="btn gold more showall" data-list="l-' + b[0] + '">' + esc(fmt(U['Show all {n}'], { n: list.length })) + '</button>' : '') +
        '</section>';
    }).join('');
    out.querySelectorAll('.showall').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById(btn.getAttribute('data-list')).querySelectorAll('li[hidden]').forEach(function (li) { li.hidden = false; });
        btn.remove();
      });
    });
    if (scroll) { var h = document.getElementById('resTitle'); out.scrollIntoView({ behavior: 'smooth', block: 'start' }); h.focus({ preventScroll: true }); }
  }

  var shown = false;
  form.addEventListener('change', function () { sync(); if (shown) show(false); });
  form.addEventListener('submit', function (e) { e.preventDefault(); shown = true; show(true); document.getElementById('resetBtn').hidden = false; });
  document.getElementById('resetBtn').addEventListener('click', function () {
    form.reset(); set('stage', 'aalim'); set('c10', 'none'); set('c12', 'none'); sync(); out.innerHTML = ''; shown = false; this.hidden = true;
  });

  /* answers from the quiz, if this device took it */
  try {
    var q = JSON.parse(localStorage.getItem('mcg-quiz') || 'null');
    if (q && (q.stage || q.c10 || q.c12)) {
      if (q.stage && q.stage !== 'none') set('stage', q.stage);
      if (q.c10) set('c10', q.c10);
      /* the quiz asks for the Class 12 stream only; NIOS is assumed as the board, and the student can change it */
      if (q.c12 && q.c12 !== 'none' && q.c10 && q.c10 !== 'none') { set('c12', 'nios'); set('stream', q.c12); }
      document.getElementById('prefill').hidden = false;
    }
  } catch (e) {}
  sync();
})();
