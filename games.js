/* ======================================================================
   GAMES — o'yinlar ro'yxati
   Yangi o'yin qo'shish:
     1) o'yinni games/<id>/ papkasiga joylang (ichida index.html bo'lsin)
     2) pastdagi GAMES ro'yxatiga bitta yozuv qo'shing
   Qolgani (kartochka, oflayn kesh, to'g'ridan-to'g'ri havola) o'zi ishlaydi.
   To'g'ridan-to'g'ri havola: ./?game=<id>   yoki   ./games/<id>/
   Bu fayl ham sahifada, ham service worker'da o'qiladi.
   ====================================================================== */
var HUB = {
  name: 'Games',
  tagline: 'Tez, aniq, neon o\'yinlar'
};

var GAMES = [
  {
    id: 'slice',
    title: 'Neon Slice 50/50',
    desc: 'Shaklni aynan ikkiga bo\'l. 49–51% bo\'lsa PERFECT.',
    hue: 185,                       // karta rangi (0–360)
    bestKey: 'ns_best',             // rekord saqlanadigan localStorage kaliti
    bestLabel: 'Rekord',
    files: ['', 'index.html', 'style.css', 'app.js'],   // games/<id>/ ichidagi fayllar (oflayn uchun)
    icon: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-width="3"><path d="M32 6 L54 19 L54 45 L43 52 L22 14 Z" transform="translate(2 -1.5)" fill="rgba(255,46,147,.18)" stroke="#FF2E93"/><path d="M32 6 L22 14 L43 52 L32 58 L10 45 L10 19 Z" transform="translate(-2 1.5)" fill="rgba(25,242,255,.18)" stroke="#19F2FF"/></g><line x1="15" y1="4" x2="46" y2="60" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>'
  }
];
