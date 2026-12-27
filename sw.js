/* Internetsiz ishlash: dastur fayllari telefonda saqlanadi.
   Internet bo'lsa — har doim eng yangi versiya ochiladi; internet bo'lmasa — saqlangan nusxa. */
const CACHE = 'parfumeriya-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './20-ta-atir.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, {ignoreSearch: true});
    // Avval internetdan (4 soniya kutadi), bo'lmasa — saqlangan nusxa
    const net = fetch(req, {cache: 'no-cache'}).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
    if (!hit) return net;
    const timeout = new Promise(res => setTimeout(() => res(hit), 4000));
    return Promise.race([net.catch(() => hit), timeout]);
  }));
});
