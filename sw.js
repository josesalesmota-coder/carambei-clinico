/* Carambeí Clínico — service worker.
   Rede primeiro: o programa instalado sempre abre a versão mais nova do site.
   A cópia guardada só é usada quando o computador está sem internet. */
const CACHE = 'carambei-clinico-v1';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith((async () => {
    try {
      const res = await fetch(new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }));
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req.url, copy)).catch(() => {});
      }
      return res;
    } catch (err) {
      const hit = await caches.match(req.url, { ignoreSearch: req.mode === 'navigate' });
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const home = await caches.match(new URL('./', self.location).href) ||
                     await caches.match(new URL('./index.html', self.location).href);
        if (home) return home;
      }
      throw err;
    }
  })());
});
