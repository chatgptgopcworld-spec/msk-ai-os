/* Service worker: caches the whole app so it opens and works with no internet. */
const VERSION = 'fix8-20261203';
const CACHE = `fareed-app-${VERSION}`;
const PRECACHE = ["./","./index.html","./app-fix8.css","./app-fix8.js","./assets/apple-touch-icon.png","./assets/ceo.jpg","./assets/favicon.png","./assets/icon-192.png","./assets/icon-512.png","./assets/icon-maskable-192.png","./assets/icon-maskable-512.png","./assets/logo-blue.png","./assets/logo-round.png","./assets/logo-white.png","./assets/mark-blue.png","./assets/mark-white.png","./chunks/auth-P7FBWSL4-fix8.js","./chunks/chunk-7BJCSJ2Y-fix8.js","./chunks/chunk-EMBIDUMY-fix8.js","./chunks/chunk-XCH4GH4D-fix8.js","./chunks/es-CZBGBODW-fix8.js","./chunks/jszip.min-ZQYLIWR4-fix8.js","./chunks/repo-766I42NB-fix8.js","./fonts/Poppins-Bold.ttf","./fonts/Poppins-Medium.ttf","./fonts/Poppins-Regular.ttf","./manifest.webmanifest","./static/Poppins-Bold-4M5SIIEF.ttf","./static/Poppins-Medium-5T3SSB34.ttf","./static/Poppins-Regular-245TSDOC.ttf","./static/logo-white-AWEJJTSW.png"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE.map((f) => new Request(f, { cache: 'reload' })))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('fareed-app-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never cache cloud sync traffic; the app handles it offline by itself.
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html', { ignoreSearch: true })),
    );
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
