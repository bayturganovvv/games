/* ======================================================================
   GAMES STORE KATALOGI (Play Market uslubida)
   ----------------------------------------------------------------------
   Yangi O'YIN, ILOVA yoki KITOB qo'shish:
   1) GAMES: games/<id>/ papkasini yarating va obyekt qo'shing.
   2) APPS:  apps/<id>/ papkasi yoki tashqi `url` qo'shing.
   3) BOOKS: `pdfUrl` yoki `chapters` bilan kitob qo'shing.
   ====================================================================== */

var HUB = {
  name: 'Games',
  tagline: 'Qishki Neon Play Market'
};

var GAMES = [
  {
    id: 'slice',
    type: 'game',
    featured: true,
    title: 'Neon Slice 50/50',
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
    type: 'game',
    featured: false,
    title: 'Neon Pulse',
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

var APPS = [];

var BOOKS = [];
