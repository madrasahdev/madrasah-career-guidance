/* Start page: open the language the student chose last time (English by default). Kept in a file, not inline, so the site's security rules can block all inline scripts. */
(function () {
  var l = 'en';
  try { if (localStorage.getItem('mcg-lang') === 'ur') l = 'ur'; } catch (e) {}
  location.replace(l + '/index.html');
})();
