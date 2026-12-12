/* s4w-portal-routes.js — make the saved AFTER-PAID Candidate Portal part of the
 * local copy, at the site's real routes (/admission-result, /profile, /payments,
 * /progress, /complaints). The backend is disabled, so React can't render these
 * live; serve.py serves the exact captured snapshots instead. On the React pages
 * these routes are client-side links, so we force a full page load to let the
 * server hand over the snapshot.
 *
 * Skipped when demo mode is on (?demo=1 or localStorage 's4w_demo'==='1'): there
 * s4w-demo.js renders the portal with /dev-admin dummy data instead. Remove this
 * file and its <script> tag in index.html to restore the untouched copy. */
(function () {
  try {
    var demo = (localStorage.getItem('s4w_demo') === '1') || /[?&]demo=1/.test(location.search);
    if (demo) return;
    var ROUTES = {
      '/admission-result': 1, '/profile': 1, '/payments': 1, '/progress': 1, '/complaints': 1
    };
    var ENTRY = '/admission-result';
    var onLogin = function () { return location.pathname.replace(/\/$/, '') === '/login'; };

    document.addEventListener('click', function (e) {
      // Portal nav links -> full page load so the server serves the saved snapshot.
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (a) {
        var href = a.getAttribute('href') || '';
        var path = href.split('?')[0].split('#')[0].replace(/\/$/, '');
        if (ROUTES[path]) {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.location.assign(href);
          return;
        }
      }
      // Local demo: the backend is off, so "Login" can't authenticate. Send the
      // Login button straight into the saved after-paid portal instead.
      if (onLogin()) {
        var btn = e.target && e.target.closest ? e.target.closest('button,[type=submit],a') : null;
        if (btn && /^\s*log\s*in\s*$/i.test((btn.textContent || '').trim())) {
          e.preventDefault();
          e.stopImmediatePropagation();
          window.location.assign(ENTRY);
        }
      }
    }, true);

    // Catch an Enter-key form submit on the login page too.
    document.addEventListener('submit', function (e) {
      if (onLogin()) {
        e.preventDefault();
        e.stopImmediatePropagation();
        window.location.assign(ENTRY);
      }
    }, true);
  } catch (_) {}
})();
