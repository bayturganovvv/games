/* Games — Qishki Neon Play Market (O'yinlar, Ilovalar, Kitoblar) */
(() => {
'use strict';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const T = (k, v) => I18N.t(k, v);

/* True visible viewport height sync (fixes Samsung / Telegram in-app browser clipping) */
function syncViewportH() {
  const vh = window.visualViewport ? Math.min(window.innerHeight, window.visualViewport.height) : window.innerHeight;
  document.documentElement.style.setProperty('--app-h', Math.round(vh) + 'px');
}
syncViewportH();
window.addEventListener('resize', syncViewportH);
window.addEventListener('orientationchange', () => setTimeout(syncViewportH, 120));
if (window.visualViewport) window.visualViewport.addEventListener('resize', syncViewportH);

/* Direct deep-link: ./?game=slice or ./?game=pulse */
try {
  const gid = new URLSearchParams(location.search).get('game');
  if (gid && typeof GAMES !== 'undefined' && GAMES.some((g) => g.id === gid)) {
    location.replace('./games/' + gid + '/index.html');
    return;
  }
} catch (e) { /* ignore */ }

const isStandalone = () => window.DemoGate ? window.DemoGate.isStandalone() : false;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

if (window.BG3D) window.BG3D.setTheme(195, 335);

const TAB_ORDER = ['games', 'apps', 'books'];
let activeTab = 'games';
let searchQ = '';
let presenceSnap = { online: navigator.onLine, total: navigator.onLine ? 1 : 0, byRoom: {} };
let currentBook = null;
let currentBookUrl = null;
let bookFontSize = 15;

/* ---------- IndexedDB Shaxsiy Kutubxona (PDF / TXT) ---------- */
const LIB_DB = 'ng_books_library';
const LIB_STORE = 'files';

function openLibDb() {
  return new Promise((resolve) => {
    if (!('indexedDB' in window)) { resolve(null); return; }
    try {
      const req = indexedDB.open(LIB_DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(LIB_STORE)) {
          req.result.createObjectStore(LIB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (e) { resolve(null); }
  });
}

async function getSavedBooks() {
  const db = await openLibDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(LIB_STORE, 'readonly');
      const req = tx.objectStore(LIB_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    } catch (e) { resolve([]); }
  });
}

async function saveLocalBook(rec) {
  const db = await openLibDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(LIB_STORE, 'readwrite');
      tx.objectStore(LIB_STORE).put(rec);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch (e) { resolve(); }
  });
}

async function deleteLocalBook(id) {
  const db = await openLibDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(LIB_STORE, 'readwrite');
      tx.objectStore(LIB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch (e) { resolve(); }
  });
}

let localBooks = [];
async function refreshLocalBooks() {
  localBooks = await getSavedBooks();
  renderBooksTab();
}

/* ---------- Helpers ---------- */
function readBest(key) {
  try { return parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) { return 0; }
}
function itemUrl(item) {
  return item.url || ('./games/' + item.id + '/index.html');
}
function gameDemoStatus(gameId) {
  return window.DemoGate ? window.DemoGate.getStatus(gameId) : 'unlocked';
}
function roomLiveBadgeHtml(roomId) {
  if (!presenceSnap.online) return '';
  const n = presenceSnap.byRoom && presenceSnap.byRoom[roomId] ? presenceSnap.byRoom[roomId] : 0;
  if (n <= 0) return '';
  return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold"><span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>${n} ${T('presence.liveWord')}</span>`;
}
function demoBadgeHtml(g) {
  const st = gameDemoStatus(g.id);
  if (st === 'unlocked') {
    return `<span class="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[10px] font-extrabold">${T('store.unlocked')}</span>`;
  }
  if (st === 'demo') {
    return `<span class="px-2 py-0.5 rounded-full bg-lime-500/15 border border-lime-400/40 text-lime-300 text-[10px] font-extrabold">${T('demo.badgeShort')}</span>`;
  }
  return `<span class="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[10px] font-extrabold">${T('demo.needInstallShort')}</span>`;
}
function filterList(arr, getTitle, getDesc) {
  if (!searchQ) return arr;
  const q = searchQ.toLowerCase();
  return arr.filter((it) => (getTitle(it) + ' ' + getDesc(it) + ' ' + (it.tags || []).join(' ')).toLowerCase().includes(q));
}

/* ---------- Render Store Lists ---------- */
function renderStore() {
  renderGamesTab();
  renderAppsTab();
  renderBooksTab();
  refreshInstallBanner();
}

function renderGamesTab() {
  const list = typeof GAMES !== 'undefined' ? GAMES : [];
  const filtered = filterList(list, (g) => g.title, (g) => T(g.descKey));
  $('gamesCount').textContent = filtered.length + ' ' + T('store.items');

  const featSlot = $('featuredSlot');
  const feat = !searchQ ? list.find((g) => g.featured) || list[0] : null;
  if (feat) {
    const st = gameDemoStatus(feat.id);
    const ctaText = st === 'locked' ? T('btn.installShort') : T('btn.play');
    featSlot.innerHTML = `
      <div class="featured-card rounded-3xl p-4 cursor-pointer" style="--h:${feat.hue || 195}" data-open-item="game:${feat.id}">
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <span class="px-2.5 py-0.5 rounded-full bg-sky-400/20 border border-sky-300/40 text-sky-200 text-[10px] font-black uppercase tracking-wider">❄️ ${T('store.featured')}</span>
          <div class="flex items-center gap-1.5">${roomLiveBadgeHtml(feat.id)}${demoBadgeHtml(feat)}</div>
        </div>
        <div class="flex items-center gap-3.5">
          <div class="w-16 h-16 rounded-2xl bg-[#07070D]/75 border border-white/10 grid place-items-center shrink-0">${feat.icon || ''}</div>
          <div class="min-w-0 flex-1">
            <h3 class="text-lg font-black leading-tight truncate">${feat.title}</h3>
            <p class="text-xs text-[#8E92B8] mt-1 line-clamp-2">${T(feat.descKey)}</p>
            <div class="flex items-center gap-2.5 mt-2 text-[11px] font-bold text-slate-300">
              <span>★ ${feat.rating}</span>
              <span>•</span>
              <span>${feat.size}</span>
              <span>•</span>
              <span>${T(feat.categoryKey)}</span>
            </div>
          </div>
        </div>
        <div class="mt-3.5 flex items-center gap-2">
          <button type="button" data-snow-ledge data-action-item="game:${feat.id}" class="flex-1 min-h-[44px] rounded-2xl font-black text-sm text-[#05060A] bg-gradient-to-r from-[#38BDF8] to-[#8CFF3B] shadow-[0_0_20px_rgba(56,189,248,0.4)]">${ctaText}</button>
        </div>
      </div>
    `;
  } else {
    featSlot.innerHTML = '';
  }

  const wrap = $('gamesList');
  if (!filtered.length) {
    wrap.innerHTML = `<div class="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-[#8E92B8]">${T('store.empty')}</div>`;
  } else {
    wrap.innerHTML = filtered.map((g) => {
      const best = g.bestKey ? readBest(g.bestKey) : 0;
      const st = gameDemoStatus(g.id);
      const btnCls = st === 'locked'
        ? 'bg-gradient-to-r from-[#FDE047] to-[#FB7185] text-[#05060A]'
        : 'bg-sky-400/20 border border-sky-400/50 text-sky-200';
      const btnLbl = st === 'locked' ? T('btn.installShort') : T('btn.play');
      return `
        <article class="store-card rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer" style="--h:${g.hue || 195}" data-open-item="game:${g.id}">
          <div class="w-16 h-16 rounded-2xl bg-[#07070D]/75 border border-white/10 grid place-items-center shrink-0">${g.icon || ''}</div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-1.5 flex-wrap">
              <h3 class="text-base font-black leading-tight">${g.title}</h3>
              ${roomLiveBadgeHtml(g.id)}
            </div>
            <p class="text-xs text-[#8E92B8] mt-0.5 line-clamp-2">${T(g.descKey)}</p>
            <div class="flex items-center gap-2 mt-1.5 flex-wrap text-[11px] font-bold text-slate-300">
              <span>★ ${g.rating}</span>
              <span class="text-[#8E92B8]">• ${g.size}</span>
              ${best > 0 ? `<span class="text-sky-300">• ${T('best')}: ${best}</span>` : ''}
              ${demoBadgeHtml(g)}
            </div>
          </div>
          <button type="button" data-snow-ledge data-action-item="game:${g.id}" class="shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-black ${btnCls}">${btnLbl}</button>
        </article>
      `;
    }).join('');
  }
}

function renderAppsTab() {
  const list = typeof APPS !== 'undefined' ? APPS : [];
  const filtered = filterList(list, (a) => a.title, (a) => T(a.descKey));
  $('appsCount').textContent = filtered.length + ' ' + T('store.items');

  const wrap = $('appsList');
  if (!filtered.length) {
    wrap.innerHTML = `
      <div class="rounded-3xl border border-dashed border-sky-300/25 bg-[#0D1326]/65 p-8 text-center backdrop-blur-md">
        <div class="text-3xl mb-2">❄️</div>
        <h3 class="text-base font-black text-sky-100">${T('store.appsSoonTitle')}</h3>
        <p class="text-xs text-[#8E92B8] mt-1">${T('store.appsSoonDesc')}</p>
      </div>
    `;
    return;
  }

  wrap.innerHTML = filtered.map((a) => {
    const installed = window.DemoGate && window.DemoGate.isGameInstalled(a.id);
    const badge = installed
      ? `<span class="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-[10px] font-extrabold">${T('store.unlocked')}</span>`
      : `<span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px] font-extrabold">PWA</span>`;
    return `
    <article class="store-card rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer" style="--h:${a.hue || 160}" data-open-item="app:${a.id}">
      <div class="w-16 h-16 rounded-2xl bg-[#07070D]/75 border border-white/10 grid place-items-center shrink-0 overflow-hidden">${a.icon || ''}</div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5 flex-wrap">
          <h3 class="text-base font-black leading-tight">${a.title}</h3>
          ${roomLiveBadgeHtml(a.id)}
        </div>
        <p class="text-xs text-[#8E92B8] mt-0.5 line-clamp-2">${T(a.descKey)}</p>
        <div class="flex items-center gap-2 mt-1.5 flex-wrap text-[11px] font-bold text-slate-300">
          <span>★ ${a.rating}</span>
          <span class="text-[#8E92B8]">• ${a.size}</span>
          ${badge}
        </div>
      </div>
      <div class="flex flex-col gap-1.5 shrink-0">
        <button type="button" data-snow-ledge data-action-item="app:${a.id}" class="px-3.5 py-2 rounded-xl text-xs font-black bg-emerald-400/20 border border-emerald-400/50 text-emerald-200">${T('store.open')}</button>
        ${installed ? '' : `<button type="button" data-install-item="app:${a.id}" class="px-3.5 py-1.5 rounded-xl text-[11px] font-black text-[#05060A] bg-gradient-to-r from-[#FDE047] to-[#FB7185]">${T('btn.installShort')}</button>`}
      </div>
    </article>
  `;
  }).join('');
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderBooksTab() {
  const staticBooks = (typeof BOOKS !== 'undefined' ? BOOKS : []).map((b) => ({
    id: b.id,
    title: b.titleKey ? T(b.titleKey) : b.title,
    author: b.authorKey ? T(b.authorKey) : (b.author || ''),
    desc: b.descKey ? T(b.descKey) : (b.desc || ''),
    pdfUrl: b.pdfUrl || '',
    chapters: b.chaptersKey ? T(b.chaptersKey) : b.chapters,
    sizeLabel: b.pages || '',
    isLocal: false
  }));
  const userBooks = localBooks.map((b) => ({
    id: b.id,
    title: b.name.replace(/\.(pdf|txt)$/i, ''),
    author: b.ext.toUpperCase() + ' · ' + T('book.localTag'),
    desc: (b.size / 1024).toFixed(0) + ' KB',
    blob: b.blob,
    ext: b.ext,
    isLocal: true
  }));

  const all = [...userBooks, ...staticBooks];
  const filtered = filterList(all, (b) => b.title, (b) => b.desc + ' ' + b.author);
  $('booksCount').textContent = filtered.length + ' ' + T('store.items');

  const wrap = $('booksList');
  if (!filtered.length) {
    wrap.innerHTML = `
      <div class="rounded-3xl border border-dashed border-purple-300/30 bg-[#0D1326]/65 p-7 text-center backdrop-blur-md">
        <div class="text-3xl mb-2">📚</div>
        <h3 class="text-base font-black text-purple-100">${T('book.emptyTitle')}</h3>
        <p class="text-xs text-[#8E92B8] mt-1">${T('book.emptyDesc')}</p>
      </div>
    `;
    return;
  }

  wrap.innerHTML = filtered.map((b) => `
    <article class="store-card rounded-2xl p-3.5 flex items-center gap-3.5" style="--h:270">
      <div class="w-13 h-18 rounded-xl bg-gradient-to-br from-purple-500/45 via-indigo-600/40 to-pink-500/35 border border-white/20 shadow-[0_6px_18px_rgba(168,85,247,0.3)] flex flex-col justify-between p-2 shrink-0">
        <span class="w-4 h-0.5 bg-white/60 rounded"></span>
        <span class="text-[9px] font-black uppercase tracking-wider text-white/90">${b.ext ? b.ext.toUpperCase() : 'BOOK'}</span>
      </div>
      <div class="min-w-0 flex-1">
        <h3 class="text-sm font-black leading-tight truncate">${escapeHtml(b.title)}</h3>
        <p class="text-[11px] font-bold text-purple-300 mt-0.5">${escapeHtml(b.author)}</p>
        <p class="text-xs text-[#8E92B8] mt-1 line-clamp-1">${escapeHtml(b.desc)}</p>
      </div>
      <div class="flex flex-col gap-1.5 shrink-0">
        <button type="button" data-read-book="${escapeHtml(b.id)}" class="px-3.5 py-2 rounded-xl text-xs font-black bg-purple-400/25 border border-purple-400/50 text-purple-100">${T('book.read')}</button>
        ${b.isLocal
          ? `<button type="button" data-del-book="${escapeHtml(b.id)}" class="px-3.5 py-1.5 rounded-xl text-[11px] font-bold bg-rose-500/15 text-rose-300">${T('book.delete')}</button>`
          : `<button type="button" data-dl-book="${escapeHtml(b.id)}" class="px-3.5 py-1.5 rounded-xl text-[11px] font-bold bg-white/10 text-slate-200">${T('book.dlShort')}</button>`
        }
      </div>
    </article>
  `).join('');
}

/* ---------- Detail Modal ---------- */
const detailDlg = $('detailDialog');
let activeItem = null;

function findItem(key) {
  const [kind, id] = key.split(':');
  if (kind === 'game') return (typeof GAMES !== 'undefined' ? GAMES : []).find((x) => x.id === id);
  if (kind === 'app') return (typeof APPS !== 'undefined' ? APPS : []).find((x) => x.id === id);
  return null;
}

function handlePrimaryAction(item) {
  if (!item) return;
  if (item.type === 'game' && gameDemoStatus(item.id) === 'locked') {
    if (detailDlg.open) detailDlg.close();
    triggerInstallFlow(item);
    return;
  }
  location.href = itemUrl(item);
}

function openDetail(item) {
  if (!item) return;
  activeItem = item;
  $('dlgIcon').innerHTML = item.icon || '';
  $('dlgTitle').textContent = item.title;
  $('dlgMeta').textContent = T(item.categoryKey) + ' · ' + item.size;
  $('dlgOnline').innerHTML = roomLiveBadgeHtml(item.id);
  $('dlgDesc').textContent = T(item.descKey);

  const best = item.bestKey ? readBest(item.bestKey) : 0;
  $('dlgStats').innerHTML = `
    <div class="rounded-2xl bg-white/5 border border-white/10 p-2.5"><b class="text-base font-black">★ ${item.rating}</b><div class="text-[11px] text-[#8E92B8]">${T('store.rating')}</div></div>
    <div class="rounded-2xl bg-white/5 border border-white/10 p-2.5"><b class="text-base font-black">${item.size}</b><div class="text-[11px] text-[#8E92B8]">${T('store.size')}</div></div>
    <div class="rounded-2xl bg-white/5 border border-white/10 p-2.5"><b class="text-base font-black">${best > 0 ? best : 'PWA'}</b><div class="text-[11px] text-[#8E92B8]">${best > 0 ? T('best') : T('store.offline')}</div></div>
  `;
  $('dlgTags').innerHTML = (item.tags || []).map((tag) => `<span class="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] font-bold text-slate-300">${tag}</span>`).join('');

  const demoNote = $('dlgDemoNote');
  const dlgPrimary = $('dlgPrimary');
  const dlgInstall = $('dlgInstall');

  if (item.type === 'game') {
    const st = gameDemoStatus(item.id);
    if (st === 'locked') {
      demoNote.hidden = false;
      demoNote.textContent = T('demo.endedDesc');
      dlgPrimary.textContent = T('demo.btnInstallNow');
      dlgPrimary.className = 'w-full min-h-[54px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#FDE047] to-[#FB7185]';
      dlgInstall.hidden = true;
    } else if (st === 'demo') {
      demoNote.hidden = false;
      demoNote.textContent = T('demo.oneTimeInfo');
      dlgPrimary.textContent = T('btn.play') + ' (' + T('demo.badgeShort') + ')';
      dlgPrimary.className = 'w-full min-h-[54px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#38BDF8] to-[#8CFF3B]';
      dlgInstall.hidden = false;
    } else {
      demoNote.hidden = true;
      dlgPrimary.textContent = T('btn.play');
      dlgPrimary.className = 'w-full min-h-[54px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#38BDF8] to-[#8CFF3B]';
      dlgInstall.hidden = true;
    }
  } else {
    demoNote.hidden = true;
    dlgPrimary.textContent = T('store.open');
    dlgPrimary.className = 'w-full min-h-[54px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#38BDF8] to-[#8CFF3B]';
    dlgInstall.hidden = !!(window.DemoGate && window.DemoGate.isGameInstalled(item.id));
  }
  detailDlg.showModal();
}

$('dlgClose').onclick = () => detailDlg.close();
$('dlgPrimary').onclick = () => handlePrimaryAction(activeItem);
$('dlgInstall').onclick = () => { detailDlg.close(); triggerInstallFlow(activeItem); };

/* ---------- Book Reader & Local File Picker ---------- */
const bookDlg = $('bookDialog');

function closeBookReader() {
  if (currentBookUrl) {
    URL.revokeObjectURL(currentBookUrl);
    currentBookUrl = null;
  }
  $('bookPdfFrame').src = 'about:blank';
  bookDlg.close();
}

async function openBook(bookId) {
  const local = localBooks.find((x) => x.id === bookId);
  if (local) {
    currentBook = local;
    $('bookDlgTitle').textContent = local.name.replace(/\.(pdf|txt)$/i, '');
    $('bookDlgAuthor').textContent = local.ext.toUpperCase() + ' · ' + (local.size / 1024).toFixed(0) + ' KB';

    if (local.ext === 'pdf') {
      if (currentBookUrl) URL.revokeObjectURL(currentBookUrl);
      currentBookUrl = URL.createObjectURL(local.blob);
      $('bookContent').hidden = true;
      $('bookPdfWrap').hidden = false;
      $('bookPdfFrame').src = currentBookUrl;
      $('bookPdfOpen').href = currentBookUrl;
      $('bookFontUp').hidden = true;
      $('bookFontDown').hidden = true;
    } else {
      const txt = await local.blob.text();
      const paras = txt.split(/\r?\n\r?\n+/).filter((p) => p.trim());
      $('bookPdfWrap').hidden = true;
      $('bookContent').hidden = false;
      $('bookFontUp').hidden = false;
      $('bookFontDown').hidden = false;
      $('bookContent').innerHTML = paras.slice(0, 600).map((p) => `<p class="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5 whitespace-pre-wrap">${escapeHtml(p)}</p>`).join('');
      $('bookContent').style.fontSize = bookFontSize + 'px';
    }
    bookDlg.showModal();
    return;
  }

  const b = (typeof BOOKS !== 'undefined' ? BOOKS : []).find((x) => x.id === bookId);
  if (!b) return;
  currentBook = b;
  $('bookDlgTitle').textContent = b.titleKey ? T(b.titleKey) : b.title;
  $('bookDlgAuthor').textContent = b.authorKey ? T(b.authorKey) : (b.author || '');
  if (b.pdfUrl) {
    $('bookContent').hidden = true;
    $('bookPdfWrap').hidden = false;
    $('bookPdfFrame').src = b.pdfUrl;
    $('bookPdfOpen').href = b.pdfUrl;
  } else {
    $('bookPdfWrap').hidden = true;
    $('bookContent').hidden = false;
    const raw = b.chaptersKey ? T(b.chaptersKey) : b.chapters;
    const parts = Array.isArray(raw) ? raw : String(raw || '').split('\n\n');
    $('bookContent').innerHTML = parts.map((para) => `<p class="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">${escapeHtml(para)}</p>`).join('');
    $('bookContent').style.fontSize = bookFontSize + 'px';
  }
  bookDlg.showModal();
}

$('bookFileInput').addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const ext = /\.pdf$/i.test(file.name) ? 'pdf' : 'txt';
  const rec = {
    id: 'local_' + Date.now(),
    name: file.name,
    ext,
    size: file.size,
    blob: file,
    addedAt: Date.now()
  };
  await saveLocalBook(rec);
  await refreshLocalBooks();
  openBook(rec.id);
});

$('bookClose').onclick = closeBookReader;
$('bookDone').onclick = closeBookReader;
$('bookDownload').onclick = () => {
  if (!currentBook) return;
  if (currentBook.blob) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(currentBook.blob);
    a.href = url;
    a.download = currentBook.name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 400);
  } else if (currentBook.pdfUrl) {
    window.open(currentBook.pdfUrl, '_blank', 'noopener');
  }
};
$('bookFontUp').onclick = () => { bookFontSize = clamp(bookFontSize + 2, 13, 22); $('bookContent').style.fontSize = bookFontSize + 'px'; };
$('bookFontDown').onclick = () => { bookFontSize = clamp(bookFontSize - 2, 13, 22); $('bookContent').style.fontSize = bookFontSize + 'px'; };

/* ---------- Delegated Clicks on Store Cards ---------- */
$('storeScroll').addEventListener('click', (e) => {
  const instBtn = e.target.closest('[data-install-item]');
  if (instBtn) { e.stopPropagation(); triggerInstallFlow(findItem(instBtn.getAttribute('data-install-item'))); return; }
  const actBtn = e.target.closest('[data-action-item]');
  if (actBtn) { e.stopPropagation(); handlePrimaryAction(findItem(actBtn.getAttribute('data-action-item'))); return; }
  const readBtn = e.target.closest('[data-read-book]');
  if (readBtn) { openBook(readBtn.getAttribute('data-read-book')); return; }
  const delBtn = e.target.closest('[data-del-book]');
  if (delBtn) { deleteLocalBook(delBtn.getAttribute('data-del-book')).then(refreshLocalBooks); return; }
  const dlBtn = e.target.closest('[data-dl-book]');
  if (dlBtn) { openBook(dlBtn.getAttribute('data-dl-book')); return; }
  const card = e.target.closest('[data-open-item]');
  if (card) openDetail(findItem(card.getAttribute('data-open-item')));
});

/* ---------- Tab Switching + Horizontal Finger Swipe ---------- */
const tabBtns = Array.from(document.querySelectorAll('#storeTabs [role="tab"]'));
const tabPanels = { games: $('panel-games'), apps: $('panel-apps'), books: $('panel-books') };

function selectTab(name, focusTab, dirAnim) {
  if (!tabPanels[name] || name === activeTab) return;
  activeTab = name;
  tabBtns.forEach((btn) => {
    const on = btn.getAttribute('data-tab') === name;
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on && focusTab) btn.focus();
  });
  Object.keys(tabPanels).forEach((k) => {
    const p = tabPanels[k];
    p.classList.remove('slide-l', 'slide-r');
    p.hidden = (k !== name);
    if (k === name && dirAnim) {
      void p.offsetWidth;
      p.classList.add(dirAnim);
    }
  });
  $('storeScroll').scrollTop = 0;
  if (window.BG3D) {
    if (name === 'games') window.BG3D.setTheme(195, 335);
    else if (name === 'apps') window.BG3D.setTheme(160, 210);
    else window.BG3D.setTheme(265, 45);
  }
}

tabBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-tab');
    const curIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(target);
    selectTab(target, false, nextIdx > curIdx ? 'slide-l' : 'slide-r');
  });
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTab(TAB_ORDER[(idx + 1) % TAB_ORDER.length], true, 'slide-l');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTab(TAB_ORDER[(idx - 1 + TAB_ORDER.length) % TAB_ORDER.length], true, 'slide-r');
    }
  });
});

// Horizontal Swipe Gesture on #storeScroll
let swStart = null;
$('storeScroll').addEventListener('touchstart', (e) => {
  if (e.touches.length !== 1) { swStart = null; return; }
  swStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
}, { passive: true });
$('storeScroll').addEventListener('touchend', (e) => {
  if (!swStart || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - swStart.x;
  const dy = e.changedTouches[0].clientY - swStart.y;
  const dt = Date.now() - swStart.t;
  swStart = null;
  if (dt > 600 || Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.35) return;
  const curIdx = TAB_ORDER.indexOf(activeTab);
  if (dx < 0 && curIdx < TAB_ORDER.length - 1) {
    selectTab(TAB_ORDER[curIdx + 1], false, 'slide-l');
  } else if (dx > 0 && curIdx > 0) {
    selectTab(TAB_ORDER[curIdx - 1], false, 'slide-r');
  }
}, { passive: true });

/* ---------- Gift Icon: App Update & Reload ---------- */
$('btnRefreshApp').addEventListener('click', async () => {
  $('refreshOverlay').classList.add('show');
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map((r) => r.update().catch(() => {})));
    }
    if ('caches' in window && navigator.onLine) {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('games-') || k === 'neon-store-v1').map((k) => caches.delete(k)));
    }
  } catch (e) { /* ignore */ }
  setTimeout(() => { location.reload(); }, 650);
});

/* ---------- Search ---------- */
$('searchInput').addEventListener('input', (e) => {
  searchQ = e.target.value.trim();
  renderStore();
});

/* ---------- Live Presence ---------- */
function renderPresence(snap) {
  presenceSnap = snap;
  document.querySelectorAll('[data-online-pill]').forEach((pill) => {
    const txt = pill.querySelector('[data-online-text]');
    pill.classList.toggle('is-offline', !snap.online);
    if (txt) {
      txt.textContent = snap.online
        ? T('presence.total', { n: snap.total })
        : T('presence.offline');
    }
  });
  renderGamesTab();
  renderAppsTab();
}
if (window.Presence) {
  const p = window.Presence.create({ room: 'hub' });
  p.subscribe(renderPresence);
}

/* ---------- PWA Install ---------- */
let deferredPrompt = null;
let toastTimer = 0;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}
function showOnly(name) {
  ['installProg', 'installed'].forEach((k) => { if (k !== name) $(k).classList.remove('show'); });
  if (name) $(name).classList.add('show');
}
function refreshInstallBanner() {
  const storeInst = window.DemoGate && window.DemoGate.isGameInstalled('store');
  $('installBanner').hidden = isStandalone() || storeInst;
}

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; refreshInstallBanner(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; showOnly('installed'); refreshInstallBanner(); renderStore(); });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function animateBar(ms) {
  const t0 = performance.now();
  $('barFill').style.width = '0%';
  $('barTitle').textContent = T('bar.load');
  for (;;) {
    const k = clamp((performance.now() - t0) / ms, 0, 1);
    $('barFill').style.width = (k * 100).toFixed(0) + '%';
    if (k > 0.5) $('barTitle').textContent = T('bar.install');
    if (k >= 1) break;
    await sleep(40);
  }
}
async function runInstall() {
  const dp = deferredPrompt;
  showOnly('installProg');
  await animateBar(900);
  showOnly(null);
  try { await dp.prompt(); await dp.userChoice; } catch (e) { toast(T('toast.installFail')); }
  deferredPrompt = null;
}
function triggerInstallFlow(item) {
  if (item && item.id) {
    if (window.InstallUI) {
      window.InstallUI.start({
        appId: item.id,
        title: item.title,
        targetUrl: itemUrl(item),
        iconHtml: item.icon,
        onInstalled: renderStore
      });
      return;
    }
  }
  if (isStandalone()) return;
  if (window.InstallUI) {
    window.InstallUI.start({ appId: 'store', title: 'Games', onInstalled: renderStore });
    return;
  }
  if (deferredPrompt) runInstall();
  else if (isIOS && $('iosGuide').showModal) $('iosGuide').showModal();
  else if ($('manualGuide').showModal) $('manualGuide').showModal();
  else toast(T('toast.installManual'));
}

$('btnInstall').onclick = () => triggerInstallFlow(null);
$('btnIosOk').onclick = () => $('iosGuide').close();
$('btnManualOk').onclick = () => $('manualGuide').close();
$('btnInstalledOk').onclick = () => showOnly(null);

// Safari light-dismiss fallback
if (!('closedBy' in HTMLDialogElement.prototype)) {
  [detailDlg, bookDlg, $('iosGuide'), $('manualGuide')].forEach((dlg) => {
    if (!dlg) return;
    const outside = (e) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOut = false;
    dlg.addEventListener('pointerdown', (e) => { pressedOut = outside(e); });
    dlg.addEventListener('pointerup', (e) => { if (pressedOut && outside(e)) dlg.close(); });
  });
}

/* ---------- Language & Lifecycle ---------- */
document.querySelectorAll('[data-lang]').forEach((b) => {
  b.addEventListener('click', () => I18N.set(b.getAttribute('data-lang')));
});

I18N.apply();
renderStore();
refreshLocalBooks();
I18N.onChange(() => {
  renderStore();
  renderPresence(presenceSnap);
});
window.addEventListener('pageshow', () => {
  syncViewportH();
  if (window.DemoGate) {
    Promise.all(['slice', 'pulse'].map((id) => window.DemoGate.syncDemoUsed(id))).then(renderStore);
  }
  renderStore();
});

if (window.DemoGate) {
  Promise.all(['slice', 'pulse'].map((id) => window.DemoGate.syncDemoUsed(id))).then((res) => {
    if (res.some(Boolean)) renderStore();
  });
  window.DemoGate.syncRelatedApps().then(renderStore);
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
}
})();
