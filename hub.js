/* Games — Play Market / App Store Hub (O'yinlar, Ilovalar, Kitoblar) */
(() => {
'use strict';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const T = (k, v) => I18N.t(k, v);

/* Direct deep-link: ./?game=slice or ./?game=pulse */
try {
  const gid = new URLSearchParams(location.search).get('game');
  if (gid && typeof GAMES !== 'undefined' && GAMES.some((g) => g.id === gid)) {
    location.replace('./games/' + gid + '/index.html');
    return;
  }
} catch (e) { /* ignore */ }

const isStandalone = () => window.DemoGate ? window.DemoGate.isStandalone() : (
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
  window.navigator.standalone === true
);
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

if (window.BG3D) window.BG3D.setTheme(205, 325);

let activeTab = 'games';
let searchQ = '';
let presenceSnap = { online: navigator.onLine, total: navigator.onLine ? 1 : 0, byRoom: {} };
let currentBook = null;
let bookFontSize = 15;

function readBest(key) {
  try { return parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) { return 0; }
}

function itemUrl(item) {
  if (item.url) return item.url;
  return './games/' + item.id + '/index.html';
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

/* ---------- Render Store Lists ---------- */
function filterList(arr, getTitle, getDesc) {
  if (!searchQ) return arr;
  const q = searchQ.toLowerCase();
  return arr.filter((it) => (getTitle(it) + ' ' + getDesc(it) + ' ' + (it.tags || []).join(' ')).toLowerCase().includes(q));
}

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
      <div class="featured-card rounded-3xl p-4 cursor-pointer" style="--h:${feat.hue || 185}" data-open-item="game:${feat.id}">
        <div class="flex items-center justify-between gap-2 mb-2.5">
          <span class="px-2.5 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/40 text-cyan-200 text-[10px] font-black uppercase tracking-wider">${T('store.featured')}</span>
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
          <button type="button" data-action-item="game:${feat.id}" class="flex-1 min-h-[44px] rounded-2xl font-black text-sm text-[#05060A] bg-gradient-to-r from-[#19F2FF] to-[#8CFF3B] shadow-[0_0_20px_rgba(25,242,255,0.4)]">${ctaText}</button>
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
        ? 'bg-gradient-to-r from-[#FFB02E] to-[#FF2E93] text-[#05060A]'
        : 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-200';
      const btnLbl = st === 'locked' ? T('btn.installShort') : T('btn.play');
      return `
        <article class="store-card rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer" style="--h:${g.hue || 185}" data-open-item="game:${g.id}">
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
              ${best > 0 ? `<span class="text-cyan-300">• ${T('best')}: ${best}</span>` : ''}
              ${demoBadgeHtml(g)}
            </div>
          </div>
          <button type="button" data-action-item="game:${g.id}" class="shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-black ${btnCls}">${btnLbl}</button>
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
  const cards = filtered.map((a) => `
    <article class="store-card rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer" style="--h:${a.hue || 160}" data-open-item="app:${a.id}">
      <div class="w-16 h-16 rounded-2xl bg-[#07070D]/75 border border-white/10 grid place-items-center shrink-0">${a.icon || ''}</div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-1.5 flex-wrap">
          <h3 class="text-base font-black leading-tight">${a.title}</h3>
          ${roomLiveBadgeHtml(a.id)}
        </div>
        <p class="text-xs text-[#8E92B8] mt-0.5 line-clamp-2">${T(a.descKey)}</p>
        <div class="flex items-center gap-2 mt-1.5 text-[11px] font-bold text-slate-300">
          <span>★ ${a.rating}</span>
          <span class="text-[#8E92B8]">• ${a.size}</span>
          <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[10px]">PWA</span>
        </div>
      </div>
      <button type="button" data-action-item="app:${a.id}" class="shrink-0 px-3.5 py-2.5 rounded-xl text-xs font-black bg-emerald-400/20 border border-emerald-400/50 text-emerald-200">${T('store.open')}</button>
    </article>
  `).join('');

  const addTip = `
    <div class="rounded-2xl border border-dashed border-indigo-400/30 bg-white/[0.02] p-4 text-center">
      <p class="text-sm font-bold text-slate-300">${T('store.appsAddTitle')}</p>
      <p class="text-xs text-[#8E92B8] mt-1">${T('store.appsAddDesc')}</p>
    </div>
  `;
  wrap.innerHTML = (cards || `<div class="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-[#8E92B8]">${T('store.empty')}</div>`) + addTip;
}

function renderBooksTab() {
  const list = typeof BOOKS !== 'undefined' ? BOOKS : [];
  const filtered = filterList(list, (b) => T(b.titleKey), (b) => T(b.descKey) + ' ' + T(b.authorKey));
  $('booksCount').textContent = filtered.length + ' ' + T('store.items');

  const wrap = $('booksList');
  if (!filtered.length) {
    wrap.innerHTML = `<div class="rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-[#8E92B8]">${T('store.empty')}</div>`;
    return;
  }
  wrap.innerHTML = filtered.map((b) => `
    <article class="store-card rounded-2xl p-3.5 flex items-center gap-3.5" style="--h:${b.hue || 265}">
      <div class="w-14 h-20 rounded-xl bg-gradient-to-br from-purple-500/40 via-indigo-600/40 to-pink-500/35 border border-white/20 shadow-[0_6px_18px_rgba(168,85,247,0.3)] flex flex-col justify-between p-2 shrink-0">
        <span class="w-4 h-0.5 bg-white/60 rounded"></span>
        <span class="text-[9px] font-black uppercase tracking-wider text-white/90 leading-tight">${T('tab.books')}</span>
      </div>
      <div class="min-w-0 flex-1">
        <h3 class="text-base font-black leading-tight">${T(b.titleKey)}</h3>
        <p class="text-[11px] font-bold text-purple-300 mt-0.5">${T(b.authorKey)}</p>
        <p class="text-xs text-[#8E92B8] mt-1 line-clamp-2">${T(b.descKey)}</p>
        <div class="flex items-center gap-2 mt-1.5 text-[11px] font-bold text-slate-300">
          <span>★ ${b.rating}</span>
          <span class="text-[#8E92B8]">• ${b.pages}</span>
        </div>
      </div>
      <div class="flex flex-col gap-1.5 shrink-0">
        <button type="button" data-read-book="${b.id}" class="px-3.5 py-2 rounded-xl text-xs font-black bg-purple-400/25 border border-purple-400/50 text-purple-100">${T('book.read')}</button>
        <button type="button" data-dl-book="${b.id}" class="px-3.5 py-1.5 rounded-xl text-[11px] font-bold bg-white/10 text-slate-200">${T('book.dlShort')}</button>
      </div>
    </article>
  `).join('');
}

/* ---------- Detail Modal & Actions ---------- */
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
  if (item.type === 'game') {
    const st = gameDemoStatus(item.id);
    if (st === 'locked') {
      if (detailDlg.open) detailDlg.close();
      triggerInstallFlow();
      return;
    }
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
      dlgPrimary.className = 'w-full min-h-[54px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#FFB02E] to-[#FF2E93]';
      dlgInstall.hidden = true;
    } else if (st === 'demo') {
      demoNote.hidden = false;
      demoNote.textContent = T('demo.oneTimeInfo');
      dlgPrimary.textContent = T('btn.play') + ' (' + T('demo.badgeShort') + ')';
      dlgPrimary.className = 'w-full min-h-[54px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#19F2FF] to-[#8CFF3B]';
      dlgInstall.hidden = false;
    } else {
      demoNote.hidden = true;
      dlgPrimary.textContent = T('btn.play');
      dlgPrimary.className = 'w-full min-h-[54px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#19F2FF] to-[#8CFF3B]';
      dlgInstall.hidden = true;
    }
  } else {
    demoNote.hidden = true;
    dlgPrimary.textContent = T('store.open');
    dlgPrimary.className = 'w-full min-h-[54px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#19F2FF] to-[#8CFF3B]';
    dlgInstall.hidden = isStandalone();
  }

  detailDlg.showModal();
}

$('dlgClose').onclick = () => detailDlg.close();
$('dlgPrimary').onclick = () => handlePrimaryAction(activeItem);
$('dlgInstall').onclick = () => { detailDlg.close(); triggerInstallFlow(); };

/* ---------- Book Reader & Download ---------- */
const bookDlg = $('bookDialog');

function openBook(bookId) {
  const b = (typeof BOOKS !== 'undefined' ? BOOKS : []).find((x) => x.id === bookId);
  if (!b) return;
  currentBook = b;
  $('bookDlgTitle').textContent = T(b.titleKey);
  $('bookDlgAuthor').textContent = T(b.authorKey);
  const raw = T(b.chaptersKey);
  const parts = Array.isArray(raw) ? raw : String(raw).split('\n\n');
  $('bookContent').innerHTML = parts.map((para) => `<p class="bg-white/[0.03] border border-white/10 rounded-2xl p-3.5">${para}</p>`).join('');
  $('bookContent').style.fontSize = bookFontSize + 'px';
  bookDlg.showModal();
}

function downloadBook(bookId) {
  const b = (typeof BOOKS !== 'undefined' ? BOOKS : []).find((x) => x.id === bookId);
  if (!b) return;
  if (b.downloadUrl) {
    window.open(b.downloadUrl, '_blank', 'noopener');
    return;
  }
  const title = T(b.titleKey);
  const author = T(b.authorKey);
  const raw = T(b.chaptersKey);
  const bodyText = Array.isArray(raw) ? raw.join('\n\n') : String(raw);
  const content = title + '\n' + author + '\n\n' + bodyText + '\n';
  try {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = b.id + '.txt';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    toast(T('book.downloaded'));
  } catch (e) {
    toast(T('toast.copyFail'));
  }
}

$('bookClose').onclick = () => bookDlg.close();
$('bookDone').onclick = () => bookDlg.close();
$('bookDownload').onclick = () => { if (currentBook) downloadBook(currentBook.id); };
$('bookFontUp').onclick = () => { bookFontSize = clamp(bookFontSize + 2, 13, 22); $('bookContent').style.fontSize = bookFontSize + 'px'; };
$('bookFontDown').onclick = () => { bookFontSize = clamp(bookFontSize - 2, 13, 22); $('bookContent').style.fontSize = bookFontSize + 'px'; };

/* ---------- Delegated Clicks on Store Cards ---------- */
$('storeScroll').addEventListener('click', (e) => {
  const actBtn = e.target.closest('[data-action-item]');
  if (actBtn) {
    e.stopPropagation();
    handlePrimaryAction(findItem(actBtn.getAttribute('data-action-item')));
    return;
  }
  const readBtn = e.target.closest('[data-read-book]');
  if (readBtn) {
    openBook(readBtn.getAttribute('data-read-book'));
    return;
  }
  const dlBtn = e.target.closest('[data-dl-book]');
  if (dlBtn) {
    downloadBook(dlBtn.getAttribute('data-dl-book'));
    return;
  }
  const card = e.target.closest('[data-open-item]');
  if (card) {
    openDetail(findItem(card.getAttribute('data-open-item')));
  }
});

/* ---------- Accessible Tab Switching (Games | Apps | Books) ---------- */
const tabBtns = Array.from(document.querySelectorAll('#storeTabs [role="tab"]'));
const tabPanels = {
  games: $('panel-games'),
  apps: $('panel-apps'),
  books: $('panel-books')
};

function selectTab(name, focusTab) {
  if (!tabPanels[name]) return;
  activeTab = name;
  tabBtns.forEach((btn) => {
    const on = btn.getAttribute('data-tab') === name;
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on && focusTab) btn.focus();
  });
  Object.keys(tabPanels).forEach((k) => {
    tabPanels[k].hidden = (k !== name);
  });
  $('storeScroll').scrollTop = 0;
  if (window.BG3D) {
    if (name === 'games') window.BG3D.setTheme(185, 320);
    else if (name === 'apps') window.BG3D.setTheme(160, 210);
    else window.BG3D.setTheme(265, 45);
  }
}

tabBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => selectTab(btn.getAttribute('data-tab'), false));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectTab(tabBtns[(idx + 1) % tabBtns.length].getAttribute('data-tab'), true);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectTab(tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length].getAttribute('data-tab'), true);
    }
  });
});

/* ---------- Search ---------- */
$('searchInput').addEventListener('input', (e) => {
  searchQ = e.target.value.trim();
  renderStore();
});

/* ---------- Live Presence (Green Pill) ---------- */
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
  $('installBanner').hidden = isStandalone();
}

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; refreshInstallBanner(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; showOnly('installed'); refreshInstallBanner(); renderStore(); });
try {
  const mq = window.matchMedia('(display-mode: standalone)');
  if (mq.addEventListener) mq.addEventListener('change', () => { refreshInstallBanner(); renderStore(); });
} catch (e) {}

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
function triggerInstallFlow() {
  if (isStandalone()) return;
  if (deferredPrompt) runInstall();
  else if (isIOS && $('iosGuide').showModal) $('iosGuide').showModal();
  else if ($('manualGuide').showModal) $('manualGuide').showModal();
  else toast(T('toast.installManual'));
}

$('btnInstall').onclick = triggerInstallFlow;
$('btnIosOk').onclick = () => $('iosGuide').close();
$('btnManualOk').onclick = () => $('manualGuide').close();
$('btnInstalledOk').onclick = () => showOnly(null);

// Safari fallback for light-dismiss <dialog closedby="any">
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
I18N.onChange(() => {
  renderStore();
  renderPresence(presenceSnap);
});
window.addEventListener('pageshow', () => {
  if (window.DemoGate) {
    Promise.all(['slice', 'pulse'].map((id) => window.DemoGate.syncDemoUsed(id))).then(renderStore);
  }
  renderStore();
});

if (window.DemoGate) {
  Promise.all(['slice', 'pulse'].map((id) => window.DemoGate.syncDemoUsed(id))).then((res) => {
    if (res.some(Boolean)) renderStore();
  });
}

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
})();
