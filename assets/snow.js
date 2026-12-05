/* Interactive Winter Snowfall + Snow Accumulation + Touch Sweep + Tilt/Shake Physics
   - Snowflakes fall smoothly across Store & Games.
   - Snow settles gently on top of visible [data-snow-ledge] bars/buttons.
   - Swiping/touching the snow pile OR tilting/shaking the phone knocks the snow off! */
(() => {
  'use strict';
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cv = document.createElement('canvas');
  cv.id = 'snowLayer';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:45;';
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  if (!ctx) return;

  const TAU = Math.PI * 2;
  let W = 360, H = 640, DPR = 1;
  const flakes = [];
  const bursts = []; // dislodged snow puffs falling off ledges
  const FLAKE_COUNT = 68;

  // Snow pile heightmap along the active ledge width (cols of 6px)
  const STEP = 6;
  let pile = [];
  let ledgeRect = null;

  // Motion sensors state
  let windTilt = 0; // from deviceorientation gamma (-1..1)
  let shakeEnergy = 0;
  let lastAcc = { x: 0, y: 0, z: 0, init: false };
  let motionRequested = false;

  function resize() {
    W = Math.max(1, window.innerWidth);
    H = Math.max(1, window.innerHeight);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  function spawnFlake(randomY) {
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -10 - Math.random() * 40,
      r: 1.4 + Math.random() * 2.6,
      vy: 28 + Math.random() * 42,
      vx: (Math.random() - 0.5) * 14,
      phase: Math.random() * TAU,
      alpha: 0.45 + Math.random() * 0.5
    };
  }
  for (let i = 0; i < FLAKE_COUNT; i++) flakes.push(spawnFlake(true));

  function findActiveLedge() {
    const nodes = document.querySelectorAll('[data-snow-ledge]');
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.offsetParent === null) continue;
      // If inside a .screen, ensure that screen is currently visible
      const scr = n.closest('.screen');
      if (scr && !scr.classList.contains('show')) continue;
      const r = n.getBoundingClientRect();
      if (r.width > 40 && r.height > 20 && r.top > 80 && r.top < H - 10) {
        return r;
      }
    }
    return null;
  }

  function syncPileCols(r) {
    if (!r) { pile = []; return; }
    const need = Math.max(4, Math.ceil(r.width / STEP));
    if (pile.length !== need) {
      const next = new Array(need).fill(0);
      for (let i = 0; i < Math.min(need, pile.length); i++) next[i] = pile[i];
      pile = next;
    }
  }

  function knockSnowAt(clientX, clientY, radiusPx) {
    if (!ledgeRect || !pile.length) return;
    // Check if finger is near the top edge of the ledge (within vertical band)
    if (clientY < ledgeRect.top - 34 || clientY > ledgeRect.bottom + 14) return;
    if (clientX < ledgeRect.left - radiusPx || clientX > ledgeRect.right + radiusPx) return;

    const cCenter = (clientX - ledgeRect.left) / STEP;
    const cRad = Math.ceil(radiusPx / STEP);
    for (let i = Math.max(0, Math.floor(cCenter - cRad)); i <= Math.min(pile.length - 1, Math.ceil(cCenter + cRad)); i++) {
      const dist = Math.abs(i - cCenter);
      if (dist <= cRad && pile[i] > 0.3) {
        const drop = pile[i] * (1 - dist / (cRad + 0.5));
        pile[i] = Math.max(0, pile[i] - drop * 1.15);
        if (bursts.length < 180) {
          bursts.push({
            x: ledgeRect.left + i * STEP + Math.random() * STEP,
            y: ledgeRect.top - drop * 0.5,
            vx: (Math.random() - 0.5) * 90 + (i - cCenter) * 14,
            vy: -25 - Math.random() * 55,
            r: 1.8 + Math.random() * 2.2,
            life: 1
          });
        }
      }
    }
  }

  function shakeOffAllSnow(power) {
    // Scatter falling flakes
    for (let i = 0; i < flakes.length; i++) {
      flakes[i].vx += (Math.random() - 0.5) * 180 * power;
      flakes[i].vy += (Math.random() - 0.3) * 40 * power;
    }
    // Knock snow off the ledge
    if (ledgeRect && pile.length) {
      for (let i = 0; i < pile.length; i++) {
        if (pile[i] > 0.6 && Math.random() < 0.75) {
          const drop = pile[i] * (0.5 + Math.random() * 0.5);
          pile[i] = Math.max(0, pile[i] - drop);
          if (bursts.length < 220 && i % 2 === 0) {
            bursts.push({
              x: ledgeRect.left + i * STEP,
              y: ledgeRect.top - drop,
              vx: (Math.random() - 0.5) * 140,
              vy: -30 - Math.random() * 70,
              r: 1.8 + Math.random() * 2.5,
              life: 1
            });
          }
        }
      }
    }
  }

  // Touch / Pointer interaction to sweep snow off buttons/tabs
  document.addEventListener('pointerdown', (e) => {
    knockSnowAt(e.clientX, e.clientY, 34);
    if (!motionRequested) {
      motionRequested = true;
      try {
        if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
          DeviceMotionEvent.requestPermission().catch(() => {});
        }
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          DeviceOrientationEvent.requestPermission().catch(() => {});
        }
      } catch (err) { /* ignore */ }
    }
  }, { passive: true });

  document.addEventListener('pointermove', (e) => {
    if (e.buttons > 0 || e.pointerType === 'touch') {
      knockSnowAt(e.clientX, e.clientY, 30);
    }
  }, { passive: true });

  window.addEventListener('deviceorientation', (e) => {
    if (typeof e.gamma === 'number') {
      windTilt = Math.max(-1, Math.min(1, e.gamma / 35));
    }
  }, { passive: true });

  window.addEventListener('devicemotion', (e) => {
    const a = e.accelerationIncludingGravity || e.acceleration;
    if (!a || a.x == null) return;
    if (!lastAcc.init) {
      lastAcc = { x: a.x, y: a.y || 0, z: a.z || 0, init: true };
      return;
    }
    const dx = a.x - lastAcc.x;
    const dy = (a.y || 0) - lastAcc.y;
    const dz = (a.z || 0) - lastAcc.z;
    lastAcc = { x: a.x, y: a.y || 0, z: a.z || 0, init: true };
    const mag = Math.hypot(dx, dy, dz);
    if (mag > 4.2) {
      shakeEnergy = Math.min(2, shakeEnergy + (mag - 4.2) * 0.14);
      if (mag > 8.5) shakeOffAllSnow(Math.min(1.5, mag / 12));
    }
  }, { passive: true });

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = reduce ? 0 : Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (reduce) return;

    ledgeRect = findActiveLedge();
    syncPileCols(ledgeRect);
    shakeEnergy = Math.max(0, shakeEnergy - dt * 1.8);

    // Gentle snow smoothing across neighboring columns
    if (pile.length > 2) {
      for (let i = 1; i < pile.length - 1; i++) {
        const avg = (pile[i - 1] + pile[i] * 4 + pile[i + 1]) / 6;
        pile[i] = avg;
      }
      // Subtle melt/gravity slide if tilted steeply
      if (Math.abs(windTilt) > 0.45) {
        const slideRate = Math.abs(windTilt) * 1.6 * dt;
        for (let i = 0; i < pile.length; i++) pile[i] = Math.max(0, pile[i] - slideRate);
      }
    }

    // Update & draw falling snowflakes
    ctx.fillStyle = '#E0F2FE';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      f.phase += dt * 1.8;
      const wind = windTilt * 95 + Math.sin(f.phase) * 18 + shakeEnergy * (Math.random() - 0.5) * 40;
      f.vx += (wind - f.vx) * Math.min(1, dt * 2.5);
      f.x += f.vx * dt;
      f.y += f.vy * dt;

      if (f.x < -12) f.x = W + 10;
      if (f.x > W + 12) f.x = -10;

      // Check landing on active bottom ledge
      if (ledgeRect && f.x >= ledgeRect.left && f.x <= ledgeRect.right && f.y >= ledgeRect.top - 2 && f.y <= ledgeRect.top + 10) {
        const idx = Math.floor((f.x - ledgeRect.left) / STEP);
        if (idx >= 0 && idx < pile.length && pile[idx] < 12) {
          pile[idx] = Math.min(12, pile[idx] + 1.35);
          if (idx > 0) pile[idx - 1] = Math.min(12, pile[idx - 1] + 0.65);
          if (idx < pile.length - 1) pile[idx + 1] = Math.min(12, pile[idx + 1] + 0.65);
        }
        flakes[i] = spawnFlake(false);
        continue;
      }

      if (f.y > H + 12) {
        flakes[i] = spawnFlake(false);
        continue;
      }

      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, TAU);
      ctx.fill();
    }

    // Draw accumulated snow cap on top of bottom tabs / buttons
    if (ledgeRect && pile.length > 2) {
      let hasSnow = false;
      for (let i = 0; i < pile.length; i++) { if (pile[i] > 0.2) { hasSnow = true; break; } }
      if (hasSnow) {
        ctx.save();
        ctx.globalAlpha = 0.94;
        ctx.beginPath();
        const x0 = ledgeRect.left + 8;
        const xEnd = ledgeRect.right - 8;
        const yBase = ledgeRect.top + 2;
        ctx.moveTo(x0, yBase);
        for (let i = 0; i < pile.length; i++) {
          const px = Math.min(xEnd, Math.max(x0, ledgeRect.left + i * STEP + STEP * 0.5));
          const edgeFade = Math.min(1, i / 2.5, (pile.length - 1 - i) / 2.5);
          const h = pile[i] * edgeFade;
          ctx.lineTo(px, yBase - h);
        }
        ctx.lineTo(xEnd, yBase);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, yBase - 12, 0, yBase + 2);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.6, '#E0F2FE');
        grad.addColorStop(1, 'rgba(125, 211, 252, 0.55)');
        ctx.fillStyle = grad;
        ctx.shadowColor = 'rgba(186, 230, 253, 0.75)';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw dislodged falling snow puffs
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.vy += 260 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt * 1.4;
      if (b.life <= 0 || b.y > H + 10) { bursts.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  requestAnimationFrame(frame);
})();
