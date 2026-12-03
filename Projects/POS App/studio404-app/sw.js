/* Studio 404 POS service worker: app shell cached, works offline. */
const V='s404-v4',SHELL=['./','index.html','app.css','db.js','ui.js','settings.js','chev.js','i18n.js','live.js','pos.js','print.js','pwa.js','docs.js','lib/jspdf.umd.min.js','lib/jspdf.plugin.autotable.min.js','lib/xlsx.mini.min.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/logo.png','icons/icon-180.png','icons/icon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.hostname==='127.0.0.1')return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&(u.origin===location.origin||/fonts\.(googleapis|gstatic)/.test(u.host))){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));});
