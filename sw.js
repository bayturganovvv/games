/* Games Store — Service Worker (Oflayn PWA kesh) */
importScripts('./games.js');

const CACHE = 'games-v7';
const CORE = [
  './',
  './index.html',
  './hub.css',
  './hub.js',
  './games.js',
  './i18n.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './assets/tailwind.css',
  './assets/bg3d.js',
  './assets/snow.js',
  './assets/presence.js',
  './assets/demo-gate.js',
  './assets/install-ui.js'
];

const EXTRA_FILES = [];
(typeof GAMES !== 'undefined' ? GAMES : []).forEach((g) => {
  (g.files || []).forEach((f) => EXTRA_FILES.push('./games/' + g.id + '/' + f));
});
(typeof APPS !== 'undefined' ? APPS : []).forEach((a) => {
  (a.files || []).forEach((f) => EXTRA_FILES.push('./apps/' + a.id + '/' + f));
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE.concat(EXTRA_FILES)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => (k.startsWith('games-') || k === 'neon-store-v1') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => null);

      if (cached) return cached;
      return network.then((res) => {
        if (res) return res;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});
