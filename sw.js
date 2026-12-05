/* Games — service worker
   Strategiya: keshdan darrov beradi (oflayn ishlaydi), orqada yangilab qo'yadi.
   O'yin fayllari games.js dan o'qiladi: yangi o'yin qo'shsangiz bu faylga tegmaysiz. */
importScripts('./games.js');

const CACHE = 'games-v2';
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
  './apple-touch-icon.png'
];
const GAME_FILES = [];
(typeof GAMES !== 'undefined' ? GAMES : []).forEach((g) => {
  (g.files || []).forEach((f) => GAME_FILES.push('./games/' + g.id + '/' + f));
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE.concat(GAME_FILES)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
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
