/* Offline support. Built 202612271046. */
var CACHE = 'mcg-202612271046';
var CORE = ["index.html", "offline.html", "assets/site.css", "assets/fields.css", "assets/icons/icon.svg", "assets/js/app.js", "assets/js/compare.js", "assets/js/map.js", "assets/js/options.js", "assets/js/plan.js", "assets/js/quiz.js", "assets/js/start.js", "assets/data/en.js", "assets/data/ur.js", "en/index.html", "en/careers/index.html", "en/options/index.html", "en/quiz/index.html", "en/compare/index.html", "en/plan/index.html", "ur/index.html", "ur/careers/index.html", "ur/options/index.html", "ur/quiz/index.html", "ur/compare/index.html", "ur/plan/index.html"];
/* Fonts are large and never change, so they have their own cache that survives site updates.
   If a font file is ever replaced, give it a new file name. */
var FONTS = 'fonts-v1';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('mcg-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || /\.pdf$/i.test(url.pathname)) return;
  if (req.mode === 'navigate') {
    /* pages: try the network first so updates show, fall back to the saved copy, then to the offline page */
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match('offline.html'); });
    }));
    return;
  }
  /* fonts: download once, then always use the saved copy */
  if (/\.woff2$/.test(url.pathname)) {
    e.respondWith(caches.open(FONTS).then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { if (res.ok && res.type === 'basic') c.put(req, res.clone()); return res; });
      });
    }));
    return;
  }
  /* styles, scripts, icons: saved copy first, refreshed in the background */
  e.respondWith(caches.match(req).then(function (hit) {
    var net = fetch(req).then(function (res) {
      if (res.ok && res.type === 'basic') { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
