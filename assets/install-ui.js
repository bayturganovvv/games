/* Unified Play Market Install Experience (Circular Ring Progress + Native PWA Prompt + Smart Browser Fallback) */
(() => {
  'use strict';

  const T = (k, v) => (window.I18N ? window.I18N.t(k, v) : k);
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = () => /android/i.test(navigator.userAgent || '');
  const isInApp = () => window.DemoGate && window.DemoGate.isInAppWebView ? window.DemoGate.isInAppWebView() : false;

  let dlg = null;

  function ensureDialog() {
    if (dlg) return dlg;
    dlg = document.createElement('dialog');
    dlg.id = 'playInstallDlg';
    dlg.setAttribute('closedby', 'any');
    dlg.setAttribute('aria-labelledby', 'piTitle');
    dlg.className = 'neon-dialog';
    dlg.innerHTML = `
      <div class="rounded-3xl border border-sky-400/35 bg-[#0D1326]/96 p-5 shadow-[0_0_50px_rgba(56,189,248,0.24)] backdrop-blur-xl flex flex-col gap-4 text-center">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-3 text-left min-w-0">
            <div class="relative w-16 h-16 shrink-0 grid place-items-center">
              <svg class="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="4"/>
                <circle id="piRing" cx="32" cy="32" r="28" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" stroke-dasharray="175.93" stroke-dashoffset="175.93"/>
              </svg>
              <div id="piIconBox" class="w-11 h-11 rounded-xl overflow-hidden grid place-items-center bg-[#070B18]"></div>
            </div>
            <div class="min-w-0">
              <h2 id="piTitle" class="text-lg font-black leading-tight truncate">Games</h2>
              <p id="piStatus" class="text-xs font-bold text-sky-300 mt-0.5"></p>
            </div>
          </div>
          <button type="button" id="piClose" class="w-9 h-9 rounded-xl bg-white/10 text-slate-200 font-black grid place-items-center shrink-0" aria-label="Close">✕</button>
        </div>

        <div id="piBarWrap" class="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
          <div id="piBar" class="h-full w-0 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#8CFF3B] to-[#FDE047] transition-[width] duration-75"></div>
        </div>

        <div id="piBody" class="text-left space-y-2.5"></div>

        <div id="piActions" class="flex flex-col gap-2"></div>
      </div>
    `;
    document.body.appendChild(dlg);

    dlg.querySelector('#piClose').addEventListener('click', () => dlg.close());

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOut = false;
      dlg.addEventListener('pointerdown', (e) => { pressedOut = outside(e); });
      dlg.addEventListener('pointerup', (e) => { if (pressedOut && outside(e)) dlg.close(); });
    }
    return dlg;
  }

  function setProgress(pct, label) {
    const C = 175.93;
    const ring = dlg.querySelector('#piRing');
    const bar = dlg.querySelector('#piBar');
    const st = dlg.querySelector('#piStatus');
    ring.style.strokeDashoffset = String(C * (1 - pct / 100));
    bar.style.width = pct + '%';
    st.textContent = label;
  }

  function defaultGiftIconHtml() {
    return `<svg viewBox="0 0 44 44" class="w-10 h-10" aria-hidden="true"><rect x="4" y="13" width="36" height="27" rx="8" fill="#E11D48"/><rect x="2" y="10" width="40" height="8" rx="4" fill="#FB7185"/><rect x="19" y="10" width="6" height="30" fill="#FBBF24"/><rect x="4" y="22" width="36" height="5" fill="#FBBF24" opacity="0.85"/><circle cx="22" cy="26" r="7" fill="#070B18" stroke="#38BDF8" stroke-width="1.5"/><path d="M20 22.8 L26 26 L20 29.2 Z" fill="#38BDF8"/></svg>`;
  }

  function copyLinkBtn(container) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'w-full min-h-[46px] rounded-2xl font-extrabold text-sm bg-white/10 border border-white/15 text-slate-100';
    btn.textContent = T('install.copyLink');
    btn.onclick = async () => {
      const url = location.origin + '/?source=pwa';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(location.origin + '/');
          btn.textContent = T('install.copiedLink');
          return;
        }
      } catch (e) {}
      btn.textContent = location.origin;
    };
    container.appendChild(btn);
  }

  async function start(opts) {
    if (window.DemoGate && window.DemoGate.isStandalone()) return;
    const d = ensureDialog();
    const title = (opts && opts.title) || 'Games';
    const iconHtml = (opts && opts.iconHtml) || defaultGiftIconHtml();

    d.querySelector('#piTitle').textContent = title;
    d.querySelector('#piIconBox').innerHTML = iconHtml;
    d.querySelector('#piBarWrap').hidden = false;
    d.querySelector('#piBody').innerHTML = '';
    d.querySelector('#piActions').innerHTML = '';
    d.querySelector('#piRing').style.stroke = '#38BDF8';
    setProgress(5, T('install.preparing'));

    if (!d.open) d.showModal();

    // Animate Play Market download ring (0 -> 100%)
    const steps = [
      [18, T('install.downloading') + ' 18%'],
      [46, T('install.downloading') + ' 46%'],
      [79, T('install.downloading') + ' 79%'],
      [100, T('install.verifying')]
    ];
    for (let i = 0; i < steps.length; i++) {
      await new Promise((r) => setTimeout(r, 240));
      if (!d.open) return;
      setProgress(steps[i][0], steps[i][1]);
    }

    const dp = window.DemoGate ? window.DemoGate.getInstallPrompt() : null;
    if (dp) {
      d.querySelector('#piStatus').textContent = T('install.tapConfirm');
      try {
        await dp.prompt();
        const choice = await dp.userChoice;
        window.DemoGate.clearInstallPrompt();
        if (choice && choice.outcome === 'accepted') {
          d.querySelector('#piRing').style.stroke = '#4ADE80';
          setProgress(100, T('inst.title'));
          d.querySelector('#piBody').innerHTML = `<p class="text-sm text-emerald-200 text-center bg-emerald-500/12 border border-emerald-400/35 rounded-2xl p-3.5">${T('inst.textHub')}</p>`;
          const ok = document.createElement('button');
          ok.type = 'button';
          ok.className = 'w-full min-h-[50px] rounded-2xl font-black text-base text-[#05060A] bg-gradient-to-r from-[#4ADE80] to-[#38BDF8]';
          ok.textContent = T('btn.ok');
          ok.onclick = () => d.close();
          d.querySelector('#piActions').appendChild(ok);
          return;
        }
      } catch (e) {
        if (window.DemoGate) window.DemoGate.clearInstallPrompt();
      }
    }

    // Fallback when native prompt isn't available (e.g., Telegram in-app browser, iOS Safari, or Chrome cooldown)
    d.querySelector('#piBarWrap').hidden = true;
    const body = d.querySelector('#piBody');
    const acts = d.querySelector('#piActions');
    acts.innerHTML = '';

    if (isIOS()) {
      d.querySelector('#piStatus').textContent = T('ios.title');
      body.innerHTML = `
        <ol class="text-xs text-slate-300 space-y-2 bg-white/5 border border-white/10 rounded-2xl p-3.5 list-decimal pl-7">
          <li>${T('ios.s1')}</li>
          <li>${T('ios.s2')}</li>
          <li>${T('ios.s3')}</li>
        </ol>
      `;
    } else if (isInApp() && isAndroid()) {
      d.querySelector('#piStatus').textContent = T('install.inAppStatus');
      body.innerHTML = `
        <div class="text-xs text-amber-200 bg-amber-500/12 border border-amber-400/35 rounded-2xl p-3.5 space-y-1.5">
          <p class="font-bold">${T('install.inAppTitle')}</p>
          <p class="text-slate-200">${T('install.inAppDesc')}</p>
        </div>
      `;
      const u = location.href.replace(/^https?:\/\//, '');
      const a = document.createElement('a');
      a.href = 'intent://' + u + '#Intent;scheme=https;package=com.android.chrome;end';
      a.className = 'w-full min-h-[52px] rounded-2xl font-black text-sm text-[#05060A] bg-gradient-to-r from-[#38BDF8] to-[#8CFF3B] flex items-center justify-center no-underline';
      a.textContent = T('install.openChrome');
      acts.appendChild(a);
      copyLinkBtn(acts);
    } else {
      d.querySelector('#piStatus').textContent = T('install.readyStep');
      body.innerHTML = `
        <ol class="text-xs text-slate-200 space-y-2 bg-white/5 border border-white/10 rounded-2xl p-3.5 list-decimal pl-7">
          <li>${T('install.menuStep1')}</li>
          <li>${T('install.menuStep2')}</li>
        </ol>
      `;
      copyLinkBtn(acts);
    }

    const ok = document.createElement('button');
    ok.type = 'button';
    ok.className = 'w-full min-h-[46px] rounded-2xl font-extrabold text-sm bg-white/10 text-slate-200';
    ok.textContent = T('btn.ios');
    ok.onclick = () => d.close();
    acts.appendChild(ok);
  }

  window.InstallUI = { start };
})();
