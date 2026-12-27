/* "Which field suits me?" quiz: one question per screen, segmented progress, top 3 fields.
   Pattern from 21st.dev "Segmented Progress Questionnaire", rebuilt without React.
   Part 1 asks what the student has studied, Part 2 asks directly about each field, Part 3 asks how soon they need to earn.
   Only stage, Class 10, Class 12 and earning answers are kept on this device, to fill in Find my options. */
(function () {
  var D = window.MCG, box = document.getElementById('quiz');
  if (!D || !box) return;
  var U = D.ui, Q = D.quiz;
  function fmt(s, o) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function opts(list) { return list.map(function (e) { return [e.id, e.text]; }); }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }

  var S1 = U['Your studies'], S2 = U['Fields after Madrasa'], S3 = U['Your situation'];
  var QS = [
    { id: 'stage', sec: S1, title: U['Which Madrasa stage have you finished?'], hint: U['Choose the highest one.'], choices: opts(Q.stage) },
    { id: 'c10', sec: S1, title: U['Do you have a Class 10 certificate?'], choices: opts(Q.c10) },
    { id: 'c12', sec: S1, title: U['Which Class 12 stream have you taken, or plan to take?'], choices: opts(Q.c12) },
    { id: 'subj', sec: S1, title: U['Which subjects are you strongest in?'], hint: U['Choose all that apply.'], multi: true, choices: opts(Q.subjects) }
  ].concat(D.fields.map(function (f) {
    return { id: 'f-' + f.id, sec: S2, field: f, title: f.name, hint: U['How interested are you in working in this field?'],
             list: fmt(U['Careers here: {list}'], { list: f.careers.join(U.listSep) }), choices: opts(Q.levels) };
  })).concat([{ id: 'earn', sec: S3, title: U['How soon do you need to earn?'], choices: opts(Q.earn) }]);

  var ans = {}, cur = 0, tried = false;
  function answered(q) { var a = ans[q.id]; return q.multi ? !!(a && a.length) : !!a; }
  function isOn(q, v) { var a = ans[q.id]; return q.multi ? !!(a && a.indexOf(v) !== -1) : a === v; }

  function render(focus) {
    var q = QS[cur], n = cur + 1, total = QS.length, label = fmt(U['Question {n} of {total}'], { n: n, total: total });
    var type = q.multi ? 'checkbox' : 'radio';
    box.innerHTML =
      '<div class="qprog" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + n + '" aria-valuetext="' + esc(label) + '">' +
        '<div class="segs" aria-hidden="true">' + QS.map(function (x, i) { return '<span' + (i < n ? ' class="on"' : '') + '></span>'; }).join('') + '</div>' +
        '<span class="lbl">' + esc(label) + '</span></div>' +
      '<form id="qform" novalidate' + (q.field ? ' data-field="' + q.field.id + '"' : '') + '>' +
        '<p class="qsec">' + esc(q.sec) + '</p><fieldset>' +
        '<legend tabindex="-1" id="qtitle">' + (q.field ? '<span class="qic" aria-hidden="true">' + q.field.icon + '</span>' : '') + '<span>' + esc(q.title) + '</span></legend>' +
        (q.hint ? '<p class="hint">' + esc(q.hint) + '</p>' : '') +
        (q.list ? '<p class="qlist">' + esc(q.list) + '</p>' : '') +
        '<div class="choices">' + q.choices.map(function (c) {
          return '<label class="choice' + (q.multi ? ' multi' : '') + '"><input type="' + type + '" name="a" value="' + c[0] + '"' + (isOn(q, c[0]) ? ' checked' : '') + '><span class="dot" aria-hidden="true"></span><span>' + esc(c[1]) + '</span></label>';
        }).join('') + '</div>' +
        (tried && !answered(q) ? '<p class="qerr" role="alert">' + esc(U['Please choose an answer to continue.']) + '</p>' : '') +
      '</fieldset><div class="qnav">' +
        (cur > 0 ? '<button type="button" class="btn ghost flip" id="qback">' + D.icons.back + '<span>' + esc(U['Back']) + '</span></button>' : '<span class="spacer"></span>') +
        '<button type="submit" class="btn primary flip">' + (cur === total - 1 ? '<span>' + esc(U['See my fields']) + '</span>' : '<span>' + esc(U['Next']) + '</span>' + D.icons.next) + '</button>' +
      '</div></form>';
    var f = document.getElementById('qform');
    f.addEventListener('change', function (e) {
      if (q.multi) {
        /* "None of these" cannot be ticked together with a subject */
        if (e.target.checked) f.querySelectorAll('input').forEach(function (i) { if ((e.target.value === 'none') !== (i.value === 'none')) i.checked = false; });
        ans[q.id] = Array.prototype.map.call(f.querySelectorAll('input:checked'), function (i) { return i.value; });
      } else ans[q.id] = e.target.value;
      if (answered(q)) { tried = false; var er = f.querySelector('.qerr'); if (er) er.remove(); }
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!answered(q)) { tried = true; render(false); var r = box.querySelector('input'); if (r) r.focus(); return; }
      tried = false;
      if (cur < total - 1) { cur++; render(true); } else result();
    });
    var b = document.getElementById('qback');
    if (b) b.addEventListener('click', function () { tried = false; cur--; render(true); });
    if (focus) document.getElementById('qtitle').focus();
  }

  function result() {
    var score = {}, interest = {}, why = {}, anyVery = false;
    D.fields.forEach(function (f) { score[f.id] = 0; interest[f.id] = 0; why[f.id] = []; });
    function add(pts, reason, min) {
      Object.keys(pts).forEach(function (k) { score[k] += pts[k]; if (reason && pts[k] >= (min || 1)) why[k].push(reason); });
    }
    /* Part 2: direct interest in each field carries most of the score */
    D.fields.forEach(function (f) {
      var lv = find(Q.levels, ans['f-' + f.id]);
      score[f.id] += lv.pts; interest[f.id] = lv.pts;
      if (lv.id === 'very') { anyVery = true; why[f.id].push(U['You said you are very interested in this field.']); }
      if (lv.id === 'some') why[f.id].push(U['You said you are somewhat interested in this field.']);
    });
    /* Part 1: what you have studied */
    add(find(Q.stage, ans.stage).pts, U['Your Madrasa studies count in this field.']);
    add(find(Q.c12, ans.c12).pts, U['Your Class 12 stream fits this field.'], 2);
    (ans.subj || []).forEach(function (id) { var s = find(Q.subjects, id); add(s.pts, s.reason); });
    /* Part 3: how soon you need to earn */
    var e = find(Q.earn, ans.earn);
    add(e.pts, e.id === 'soon' ? U['You want to earn soon, and this field has short routes.'] : e.id === 'later' ? U['You can study for longer, which this field needs.'] : '', 2);

    /* the student's own answer comes first: "very" fields before "somewhat" before the rest;
       studies and situation decide the order within each group */
    var order = D.fields.map(function (f, i) { return [f, i]; }).sort(function (a, b) {
      return interest[b[0].id] - interest[a[0].id] || score[b[0].id] - score[a[0].id] || a[1] - b[1];
    }).slice(0, 3).map(function (x) { return x[0]; });

    try { localStorage.setItem('mcg-quiz', JSON.stringify({ stage: ans.stage, c10: ans.c10, c12: ans.c12, earn: ans.earn })); } catch (err) {}

    function note(s) { return '<p class="note">' + D.icons.info + '<span>' + esc(s) + '</span></p>'; }
    box.innerHTML = '<h2 tabindex="-1" id="rtitle">' + esc(U['Your top 3 fields']) + '</h2>' +
      note(U['This is a suggestion, not a decision. Talk it over with your teachers and family.']) +
      (anyVery ? '' : note(U['You did not mark any field as very interesting, so these suggestions rely more on your studies and situation.'])) +
      (ans.c10 === 'none' ? note(U['Most careers start with Class 10. With NIOS you can take it alongside your Madrasa studies.']) : '') +
      '<div class="top3">' + order.map(function (f, i) {
        var warn = '';
        if (f.id === 'medical' && ans.c12 !== 'pcb') warn = U['Needs Class 12 Science with Biology.'];
        if ((f.id === 'engineering' || f.id === 'arch') && ans.c12 !== 'pcm') warn = U['Needs Class 12 Science with Mathematics.'];
        var w = why[f.id].filter(function (x, k, a) { return a.indexOf(x) === k; }).slice(0, 3);
        return '<div data-field="' + f.id + '"><span class="ic" aria-hidden="true">' + f.icon + '</span>' +
          '<h3><span class="rk">' + (i + 1) + '.</span>' + esc(f.name) + '</h3>' +
          (w.length || warn ? '<ul>' + w.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + (warn ? '<li class="warn">' + esc(warn) + '</li>' : '') + '</ul>' : '') +
          '<a class="btn gold more flip" href="' + esc(f.url) + '"><span>' + esc(U['Explore this field']) + '</span>' + D.icons.next + '</a></div>';
      }).join('') + '</div>' +
      '<div class="formactions" style="margin-top:20px"><a class="btn primary" href="../options/index.html">' + esc(U['See careers open to me']) + '</a>' +
      '<button type="button" class="btn ghost" id="again">' + esc(U['Take the quiz again']) + '</button></div>';
    /* keep the answers in this page's history entry, so Back from a field page returns to these results */
    try { history.replaceState({ mcgQuiz: ans }, ''); } catch (err) {}
    document.getElementById('again').addEventListener('click', function () { ans = {}; cur = 0; try { history.replaceState(null, ''); } catch (err) {} render(true); });
    document.getElementById('rtitle').focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* coming back (Back button) to a finished quiz: show the results again, not question 1 */
  var back = null;
  try { back = history.state && history.state.mcgQuiz; } catch (err) {}
  var okBack = back && typeof back === 'object' && QS.every(function (q) { var a = back[q.id]; return q.multi ? Array.isArray(a) && a.length : typeof a === 'string' && !!a; });
  if (okBack) { ans = back; result(); } else render(false);
})();
