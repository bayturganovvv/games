/* Games — bosh sahifa (hub). O'yinlar ro'yxati games.js da. */
(() => {
'use strict';

const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TAU = Math.PI * 2;

/* To'g'ridan-to'g'ri havola: ./?game=slice  ->  o'yinning o'ziga */
try {
  const gid = new URLSearchParams(location.search).get('game');
  if (gid && typeof GAMES !== 'undefined' && GAMES.some((g) => g.id === gid)) {
    location.replace('./games/' + gid + '/index.html');
    return;
  }
} catch (e) { /* ignore */ }

const isStandalone = () =>
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
  window.navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- O'yin kartochkalari ---------- */
function readBest(key) {
  try { return parseInt(localStorage.getItem(key) || '0', 10) || 0; } catch (e) { return 0; }
}
function renderGames() {
  const wrap = $('games');
  wrap.textContent = '';
  const list = typeof GAMES !== 'undefined' ? GAMES : [];
  list.forEach((g) => {
    const a = document.createElement('a');
    a.className = 'game';
    a.href = './games/' + g.id + '/index.html';
    a.style.setProperty('--h', String(g.hue != null ? g.hue : 185));

    const ic = document.createElement('div');
    ic.className = 'g-icon';
    ic.innerHTML = g.icon || '';

    const tx = document.createElement('div');
    tx.className = 'g-text';
    const t = document.createElement('h2'); t.className = 'g-title'; t.textContent = g.title;
    const d = document.createElement('p'); d.className = 'g-desc'; d.textContent = g.descKey ? I18N.t(g.descKey) : (g.desc || '');
    tx.appendChild(t); tx.appendChild(d);
    const best = g.bestKey ? readBest(g.bestKey) : 0;
    if (best > 0) {
      const b = document.createElement('span');
      b.className = 'g-best';
      b.textContent = I18N.t('best') + ': ' + best;
      tx.appendChild(b);
    }

    const pl = document.createElement('div');
    pl.className = 'g-play';
    pl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4l14 8-14 8z"/></svg>';

    a.appendChild(ic); a.appendChild(tx); a.appendChild(pl);
    wrap.appendChild(a);
  });

  const soon = document.createElement('div');
  soon.className = 'game soon';
  soon.innerHTML = '<div><h2 class="g-title"></h2><p class="g-desc"></p></div>';
  soon.querySelector('.g-title').textContent = I18N.t('hub.soonTitle');
  soon.querySelector('.g-desc').textContent = I18N.t('hub.soonDesc');
  wrap.appendChild(soon);
}
function renderBrand() {
  const name = typeof HUB !== 'undefined' ? HUB.name : 'Games';
  const tag = typeof HUB !== 'undefined' ? HUB.tagline : '';
  $('wordmark').textContent = name;
}
I18N.apply();
renderBrand();
renderGames();
I18N.onChange(renderGames);
window.addEventListener('pageshow', renderGames);     // o'yindan orqaga qaytganda rekordlar yangilansin

/* ---------- Gameslar (bitta esda qoladigan harakat) ---------- */
const cv = $('sparks');
const cx = cv.getContext('2d');
const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let W = 360, H = 640, DPR = 1;
const sparks = [];

function resize() {
  const r = $('app').getBoundingClientRect();
  W = Math.max(1, r.width); H = Math.max(1, r.height);
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
function addSpark(x, y, vx, vy, life, size, hue) {
  if (sparks.length > 320) sparks.shift();
  sparks.push({ x, y, vx, vy, t: 0, life, size, hue });
}
function ambient(dt) {
  const wm = $('wordmark').getBoundingClientRect();
  const c = cv.getBoundingClientRect();
  ambient.acc = (ambient.acc || 0) + dt * 26;
  while (ambient.acc >= 1) {
    ambient.acc -= 1;
    const x = wm.left - c.left + rand(0, wm.width);
    const y = wm.top - c.top + wm.height * rand(0.35, 0.95);
    addSpark(x, y, rand(-14, 14), -rand(26, 80), rand(1.4, 3), rand(1, 2.8), rand(-25, 45));
  }
}
function burst(x, y) {
  for (let i = 0; i < 16; i++) {
    const a = rand(0, TAU), s = rand(40, 220);
    addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s - 30, rand(0.5, 1.2), rand(1.5, 3.4), rand(-30, 50));
  }
}
$('app').addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || reduce) return;
  const c = cv.getBoundingClientRect();
  burst(e.clientX - c.left, e.clientY - c.top);
});

let last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = clamp((t - last) / 1000, 0, 0.05);
  last = t;
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  cx.globalCompositeOperation = 'source-over';
  cx.clearRect(0, 0, W, H);
  if (reduce) return;
  ambient(dt);
  cx.globalCompositeOperation = 'lighter';
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.t += dt;
    if (p.t >= p.life) { sparks.splice(i, 1); continue; }
    const drag = Math.pow(0.35, dt);
    p.vx *= drag; p.vy = p.vy * drag - 6 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    const a = 1 - p.t / p.life;
    cx.fillStyle = 'hsla(' + ((p.hue + 360) % 360) + ',100%,62%,' + (a * 0.9).toFixed(3) + ')';
    cx.beginPath(); cx.arc(p.x, p.y, p.size * (0.5 + a * 0.5), 0, TAU); cx.fill();
  }
}

/* ---------- O'rnatish (PWA) ---------- */
const btnInstall = $('btnInstall');
let deferredPrompt = null;
let lastUi = 0;
let toastTimer = 0;
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}
function showOnly(name) {
  ['installProg', 'iosGuide', 'installed'].forEach((k) => { if (k !== name) $(k).classList.remove('show'); });
  if (name) $(name).classList.add('show');
}
function refreshInstallBtn() { btnInstall.hidden = isStandalone(); }
function onTap(node, fn) {
  let down = null, doneAt = -1e9;
  const fire = () => {
    const now = performance.now();
    if (now - lastUi < 250) return;
    lastUi = now;
    fn();
  };
  node.addEventListener('pointerdown', (e) => { if (e.isPrimary) down = { x: e.clientX, y: e.clientY }; });
  node.addEventListener('pointercancel', () => { down = null; });
  node.addEventListener('pointerup', (e) => {
    if (!down || !e.isPrimary) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > 28) return;
    doneAt = performance.now();
    fire();
  });
  node.addEventListener('click', () => { if (performance.now() - doneAt < 700) return; fire(); });
}
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; refreshInstallBtn(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; showOnly('installed'); });
try {
  const mq = window.matchMedia('(display-mode: standalone)');
  if (mq.addEventListener) mq.addEventListener('change', refreshInstallBtn);
  else if (mq.addListener) mq.addListener(refreshInstallBtn);
} catch (e) { /* ignore */ }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function animateBar(ms) {
  const t0 = performance.now();
  $('barFill').style.width = '0%';
  $('barTitle').textContent = I18N.t('bar.load');
  for (;;) {
    const k = clamp((performance.now() - t0) / ms, 0, 1);
    $('barFill').style.width = (k * 100).toFixed(0) + '%';
    if (k > 0.5) $('barTitle').textContent = I18N.t('bar.install');
    if (k >= 1) break;
    await sleep(40);
  }
}
async function runInstall() {
  const dp = deferredPrompt;
  showOnly('installProg');
  await animateBar(1000);
  showOnly(null);
  try {
    await dp.prompt();
    await dp.userChoice;
  } catch (e) {
    toast(I18N.t('toast.installFail'));
  }
  deferredPrompt = null;
}
onTap(btnInstall, () => {
  if (isStandalone()) return;
  if (deferredPrompt) runInstall();
  else if (isIOS) showOnly('iosGuide');
  else toast(I18N.t('toast.installManual'));
});
onTap($('btnIosOk'), () => showOnly(null));
onTap($('btnInstalledOk'), () => showOnly(null));

/* Brauzer standart harakatlari */
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('dblclick', (e) => e.preventDefault());
['gesturestart', 'gesturechange', 'gestureend'].forEach((n) =>
  document.addEventListener(n, (e) => e.preventDefault(), { passive: false }));
/* touchmove'ni bloklamaymiz: aks holda barmoq biroz siljisa kartochka/tugma bosilmay qoladi.
   Aylanishni CSS (touch-action) boshqaradi. */
document.querySelectorAll('[data-lang]').forEach((b) => onTap(b, () => I18N.set(b.getAttribute('data-lang'))));

/* ---------- Ishga tushirish ---------- */
resize();
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 120));
refreshInstallBtn();
if (isStandalone()) document.body.classList.add('standalone');
requestAnimationFrame(frame);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => {}); });
}
})();
