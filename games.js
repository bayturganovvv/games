/* ======================================================================
   GAMES STORE KATALOGI (Play Market / App Store uslubida)
   ----------------------------------------------------------------------
   Yangi O'YIN, ILOVA yoki KITOB qo'shish juda oson:
   1) O'yin: games/<id>/ papkasini yarating va GAMES ga obyekt qo'shing.
      Yoki tashqi PWA bo'lsa `url: 'https://...'` bering.
   2) Ilova: apps/<id>/ papkasini yarating va APPS ga obyekt qo'shing
      (yoki tashqi PWA link: `url: 'https://...'`).
   3) Kitob: BOOKS ro'yxatiga matnli boblar (`chapters`) yoki
      yuklab olinadigan PDF/fayl havolasi (`downloadUrl`) qo'shing.
   Bu fayl ham sahifada, ham Service Worker (oflayn kesh) da o'qiladi.
   ====================================================================== */

var HUB = {
  name: 'Games',
  tagline: 'Tez, aniq, neon Play Market'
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
    files: ['', 'index.html', 'style.css', 'app.js'],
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
    files: ['', 'index.html', 'style.css', 'app.js'],
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="none" stroke="rgba(25,242,255,.45)" stroke-width="5"/><path d="M48 16 A22 22 0 0 1 54 32" fill="none" stroke="#FF2E93" stroke-width="7" stroke-linecap="round"/><circle cx="14" cy="20" r="5" fill="#fff"/></svg>'
  }
];

var APPS = [
  {
    id: 'focus',
    type: 'app',
    title: 'Neon Focus',
    descKey: 'a.focus.desc',
    categoryKey: 'cat.productivity',
    rating: '4.9',
    size: '22 KB',
    hue: 160,
    url: './apps/focus/index.html',
    tags: ['Pomodoro', 'Offline', 'PWA'],
    files: ['', 'index.html'],
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="34" r="20" fill="rgba(25,242,255,.12)" stroke="#19F2FF" stroke-width="3.5"/><path d="M32 22v12l8 5" fill="none" stroke="#8CFF3B" stroke-width="3.5" stroke-linecap="round"/><line x1="25" y1="9" x2="39" y2="9" stroke="#19F2FF" stroke-width="3.5" stroke-linecap="round"/></svg>'
  }
];

var BOOKS = [
  {
    id: 'book-flow',
    type: 'book',
    titleKey: 'b.flow.title',
    authorKey: 'b.flow.author',
    descKey: 'b.flow.desc',
    categoryKey: 'cat.selfdev',
    rating: '4.9',
    pages: '4 bob · 5 min',
    hue: 265,
    chaptersKey: 'b.flow.chapters'
  },
  {
    id: 'book-reflex',
    type: 'book',
    titleKey: 'b.reflex.title',
    authorKey: 'b.reflex.author',
    descKey: 'b.reflex.desc',
    categoryKey: 'cat.guide',
    rating: '4.8',
    pages: '3 bob · 4 min',
    hue: 45,
    chaptersKey: 'b.reflex.chapters'
  }
];
