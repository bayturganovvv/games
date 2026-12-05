/* 1-Martalik Demo Himoyasi + Haqiqiy PWA O'rnatilganlik Tekshiruvi + Erta Install Prompt Tutish */
(() => {
  'use strict';

  const COOKIE_PREFIX = 'ng_demo_v1_';
  const LS_PREFIX = 'ng_demo_used_';
  const DB_NAME = 'ng_store_meta';
  const STORE_NAME = 'flags';
  const PWA_SESS_KEY = 'ng_pwa_session';

  // Capture beforeinstallprompt immediately so it's never missed
  let deferredPrompt = null;
  const promptListeners = [];
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    for (let i = 0; i < promptListeners.length; i++) {
      try { promptListeners[i](e); } catch (err) { /* ignore */ }
    }
  });

  // Detect ?source=pwa from manifest start_url when launched from Home Screen
  try {
    const sp = new URLSearchParams(location.search);
    if (sp.get('source') === 'pwa') {
      sessionStorage.setItem(PWA_SESS_KEY, '1');
    }
  } catch (e) { /* ignore */ }

  const isInAppWebView = () => /Telegram|FBAN|FBAV|Instagram|WhatsApp|Line\/|wv\)/i.test(navigator.userAgent || '');

  const isStandalone = () => {
    try {
      if (sessionStorage.getItem(PWA_SESS_KEY) === '1') return true;
      if (window.navigator.standalone === true && !isInAppWebView()) return true;
      if (localStorage.getItem('ng_pwa_installed') === '1' &&
          !isInAppWebView() &&
          window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
        return true;
      }
    } catch (e) { /* ignore */ }
    return false;
  };

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    try {
      localStorage.setItem('ng_pwa_installed', '1');
      sessionStorage.setItem(PWA_SESS_KEY, '1');
    } catch (e) { /* ignore */ }
  });

  const isDevBypass = () => {
    try {
      return new URLSearchParams(location.search).get('dev') === '1' &&
        (location.hostname === 'localhost' || location.hostname === '127.0.0.1');
    } catch (e) { return false; }
  };

  function getCookie(name) {
    try {
      const m = document.cookie.match(new RegExp('(?:^|; )' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '=([^;]*)'));
      return m ? decodeURIComponent(m[1]) : null;
    } catch (e) { return null; }
  }

  function setCookie(name, val) {
    try {
      document.cookie = encodeURIComponent(name) + '=' + encodeURIComponent(val) + '; path=/; max-age=31536000; SameSite=Lax';
    } catch (e) { /* ignore */ }
  }

  function openDb() {
    return new Promise((resolve) => {
      if (!('indexedDB' in window)) { resolve(null); return; }
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }

  async function idbGet(key) {
    const db = await openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (e) { resolve(null); }
    });
  }

  async function idbSet(key, val) {
    const db = await openDb();
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(val, key);
    } catch (e) { /* ignore */ }
  }

  function isDemoUsed(gameId) {
    if (!gameId) return false;
    let used = false;
    try {
      if (localStorage.getItem(LS_PREFIX + gameId) === '1') used = true;
    } catch (e) { /* ignore */ }
    if (getCookie(COOKIE_PREFIX + gameId) === '1') used = true;
    return used;
  }

  async function syncDemoUsed(gameId) {
    if (isDemoUsed(gameId)) return true;
    const val = await idbGet(LS_PREFIX + gameId);
    if (val === '1') {
      try { localStorage.setItem(LS_PREFIX + gameId, '1'); } catch (e) {}
      setCookie(COOKIE_PREFIX + gameId, '1');
      return true;
    }
    return false;
  }

  function consumeDemo(gameId) {
    if (!gameId || isStandalone() || isDevBypass()) return;
    try { localStorage.setItem(LS_PREFIX + gameId, '1'); } catch (e) { /* ignore */ }
    setCookie(COOKIE_PREFIX + gameId, '1');
    idbSet(LS_PREFIX + gameId, '1');
  }

  function canPlay(gameId) {
    if (isStandalone() || isDevBypass()) return true;
    return !isDemoUsed(gameId);
  }

  function getStatus(gameId) {
    if (isStandalone() || isDevBypass()) return 'unlocked';
    return isDemoUsed(gameId) ? 'locked' : 'demo';
  }

  window.DemoGate = {
    isStandalone,
    isInAppWebView,
    isDevBypass,
    isDemoUsed,
    syncDemoUsed,
    consumeDemo,
    canPlay,
    getStatus,
    getInstallPrompt: () => deferredPrompt,
    clearInstallPrompt: () => { deferredPrompt = null; },
    onInstallPrompt: (fn) => {
      promptListeners.push(fn);
      if (deferredPrompt) { try { fn(deferredPrompt); } catch (e) {} }
    }
  };
})();
