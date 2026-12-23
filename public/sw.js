// Pirma bandomas tinklas; be interneto rodoma paskutinė išsaugota svetainės kopija.
const C = 'vln-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add('/'))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return; // GPS ir tvarkaraščiai nekešuojami
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(C).then(c => c.put('/', copy)); }
    return r;
  }).catch(() => caches.match('/')));
});
