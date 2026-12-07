/* ======================================================================
   GAMES STORE KATALOGI (Play Market uslubida)
   ----------------------------------------------------------------------
   Yangi O'YIN, ILOVA yoki KITOB qo'shish:
   1) GAMES: games/<id>/ papkasini yarating va obyekt qo'shing.
   2) APPS:  apps/<id>/ papkasi yoki tashqi `url` qo'shing.
   3) BOOKS: `pdfUrl` yoki `chapters` bilan kitob qo'shing.
   ====================================================================== */

var IS_LOCAL_HOST = typeof location !== 'undefined' &&
  (location.hostname === 'localhost' || location.hostname === '127.0.0.1');

var HUB = {
  name: 'Games',
  tagline: 'Qishki Neon Play Market'
};

var GAMES = [
  {
    id: 'tether',
    repo: 'neon-tether',
    type: 'game',
    featured: true,
    title: 'Neon Tether',
    url: IS_LOCAL_HOST ? './games/tether/index.html' : 'https://bayturganovvv.github.io/neon-tether/',
    descKey: 'g.tether.desc',
    categoryKey: 'cat.swing',
    rating: '4.9',
    size: '45 KB',
    hue: 192,
    bestKey: 'nt_best',
    tags: ['Swing', 'Physics', 'Daily'],
    files: ['', 'index.html', 'manifest.webmanifest', 'sw.js'],
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="6" width="52" height="52" rx="14" fill="#07070D" stroke="rgba(25,242,255,.35)" stroke-width="2"/><line x1="22" y1="44" x2="45" y2="18" stroke="#FF2E93" stroke-width="4" stroke-linecap="round"/><line x1="22" y1="44" x2="45" y2="18" stroke="#19F2FF" stroke-width="1.6" stroke-linecap="round"/><circle cx="45" cy="18" r="7" fill="none" stroke="#8CFF3B" stroke-width="2.5"/><circle cx="45" cy="18" r="3.5" fill="#8CFF3B"/><circle cx="22" cy="44" r="9" fill="#19F2FF"/><circle cx="19" cy="41" r="3" fill="#fff"/></svg>'
  },
  {
    id: 'orbs',
    repo: 'neon-orbs',
    type: 'game',
    featured: false,
    title: 'Neon Orbs',
    url: IS_LOCAL_HOST ? './games/orbs/index.html' : 'https://bayturganovvv.github.io/neon-orbs/',
    descKey: 'g.orbs.desc',
    categoryKey: 'cat.puzzle',
    rating: '4.9',
    size: '42 KB',
    hue: 320,
    bestKey: 'orbs_best',
    tags: ['Merge', 'ASMR', 'Offline'],
    files: ['', 'index.html', 'style.css', 'app.js', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png'],
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="o1" cx="35%" cy="30%"><stop offset="0" stop-color="#fff6c2"/><stop offset=".5" stop-color="#ffd23b"/><stop offset="1" stop-color="#b87400"/></radialGradient><radialGradient id="o2" cx="35%" cy="30%"><stop offset="0" stop-color="#ffd0ea"/><stop offset=".5" stop-color="#ff2e93"/><stop offset="1" stop-color="#7a0b4c"/></radialGradient><radialGradient id="o3" cx="35%" cy="30%"><stop offset="0" stop-color="#d4fffd"/><stop offset=".5" stop-color="#19f2ff"/><stop offset="1" stop-color="#067a82"/></radialGradient></defs><circle cx="20" cy="42" r="13" fill="url(#o1)"/><circle cx="43" cy="43" r="16" fill="url(#o2)"/><circle cx="32" cy="20" r="14" fill="url(#o3)"/></svg>'
  },
  {
    id: 'slice',
    repo: 'neon-slice',
    type: 'game',
    featured: false,
    title: 'Neon Slice 50/50',
    url: IS_LOCAL_HOST ? './games/slice/index.html' : 'https://bayturganovvv.github.io/neon-slice/',
    descKey: 'g.slice.desc',
    categoryKey: 'cat.precision',
    rating: '4.9',
    size: '48 KB',
    hue: 185,
    bestKey: 'ns_best',
    tags: ['50/50', 'Laser', 'Arcade'],
    files: ['', 'index.html', 'style.css', 'app.js', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png'],
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-width="3"><path d="M32 6 L54 19 L54 45 L43 52 L22 14 Z" transform="translate(2 -1.5)" fill="rgba(255,46,147,.18)" stroke="#FF2E93"/><path d="M32 6 L22 14 L43 52 L32 58 L10 45 L10 19 Z" transform="translate(-2 1.5)" fill="rgba(25,242,255,.18)" stroke="#19F2FF"/></g><line x1="15" y1="4" x2="46" y2="60" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>'
  },
  {
    id: 'pulse',
    repo: 'neon-pulse',
    type: 'game',
    featured: false,
    title: 'Neon Pulse',
    url: IS_LOCAL_HOST ? './games/pulse/index.html' : 'https://bayturganovvv.github.io/neon-pulse/',
    descKey: 'g.pulse.desc',
    categoryKey: 'cat.reflex',
    rating: '4.8',
    size: '34 KB',
    hue: 320,
    bestKey: 'np_best',
    tags: ['1-Tap', 'Reflex', 'Combo'],
    files: ['', 'index.html', 'style.css', 'app.js', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png'],
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="none" stroke="rgba(25,242,255,.45)" stroke-width="5"/><path d="M48 16 A22 22 0 0 1 54 32" fill="none" stroke="#FF2E93" stroke-width="7" stroke-linecap="round"/><circle cx="14" cy="20" r="5" fill="#fff"/></svg>'
  }
];

var APPS = [
  {
    id: 'acoustic-airgap-pwa',
    repo: 'acoustic-airgap-pwa',
    type: 'app',
    title: 'Acoustic Air-Gap',
    url: 'https://bayturganovvv.github.io/acoustic-airgap-pwa/',
    descKey: 'a.airgap.desc',
    categoryKey: 'cat.tools',
    rating: '4.9',
    size: '64 KB',
    hue: 198,
    tags: ['FSK Audio', 'Offline', 'PWA'],
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="48" height="48" rx="14" fill="#0b1020" stroke="#38bdf8" stroke-width="2.5"/><path d="M22 39 A13 13 0 0 1 22 25 M28 44 A20 20 0 0 1 28 20 M36 20 A20 20 0 0 1 36 44 M42 25 A13 13 0 0 1 42 39" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="32" r="4.5" fill="#34d399"/></svg>'
  }
];

var BOOKS = [];
