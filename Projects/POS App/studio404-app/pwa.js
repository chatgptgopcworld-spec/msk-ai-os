/* Studio 404 POS: install as an app on PC or mobile (PWA) + dashboard banner. */
'use strict';
(function () {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e));
  let ev = null;
  const installed = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), mobile = /android|iphone|ipad|mobile/i.test(navigator.userAgent);
  function banner() {
    document.getElementById('instb')?.remove();
    if (installed() || localStorage.getItem('s404.installLater') > Date.now()) return;
    if (!ev && !ios) return;
    const q = document.querySelector('#dash .quick'); if (!q) return;
    q.insertAdjacentHTML('beforebegin', `<div id="instb" class="instb"><span class="ii"><img src="icons/logo.png" alt=""></span><div class="it"><b>Install Studio 404 POS on this ${mobile ? 'phone' : 'computer'}</b><small>Opens straight on the POS screen in its own window, works offline, and all other pages stay one click away.</small></div><button class="b ibtn" id="inst-go">⬇ Install app</button><span class="ilater" id="inst-later">Later</span></div>`);
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; banner(); });
  addEventListener('appinstalled', () => { ev = null; banner(); L.toast('Studio 404 POS installed'); });
  document.addEventListener('click', async e => {
    if (e.target.id === 'inst-go') {
      if (ev) { ev.prompt(); const r = await ev.userChoice; if (r.outcome === 'accepted') ev = null; banner(); }
      else if (ios) L.show('Install on iPhone / iPad', '<p style="font-size:15px;line-height:1.7">1. Tap the <b>Share</b> button (⬆) in Safari.<br>2. Tap <b>Add to Home Screen</b>.<br>3. Tap <b>Add</b>. Studio 404 POS opens from its own icon.</p>');
    }
    if (e.target.id === 'inst-later') { localStorage.setItem('s404.installLater', Date.now() + 7 * 864e5); banner(); }
  });
  addEventListener('hashchange', () => setTimeout(banner, 0));
  banner();
})();
