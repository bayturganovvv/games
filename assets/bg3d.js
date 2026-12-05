/* Shared 3D Neon Perspective Background Engine (canvas #bg3d) */
(() => {
  'use strict';
  const canvas = document.getElementById('bg3d');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  let W = 360, H = 640, DPR = 1;
  let hueA = 185, hueB = 320;
  let pulseStr = 0, pulseHue = 185;
  let tiltX = 0, tiltY = 0, targetTiltX = 0, targetTiltY = 0;

  // 3D Starfield / Neon Dust
  const stars = [];
  for (let i = 0; i < 64; i++) {
    stars.push({
      x: (Math.random() - 0.5) * 16,
      y: (Math.random() - 0.5) * 12,
      z: 1 + Math.random() * 16,
      hue: i % 2 === 0 ? 185 : 320,
      size: 1 + Math.random() * 1.8
    });
  }

  // 3D Polyhedra (Octahedron + Cube)
  const OCTA_V = [
    [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]
  ];
  const OCTA_E = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2]
  ];

  const PRISM_V = [
    [-0.7, -0.7, -0.7], [0.7, -0.7, -0.7], [0.7, 0.7, -0.7], [-0.7, 0.7, -0.7],
    [-0.7, -0.7, 0.7], [0.7, -0.7, 0.7], [0.7, 0.7, 0.7], [-0.7, 0.7, 0.7]
  ];
  const PRISM_E = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ];

  function resize() {
    W = Math.max(1, window.innerWidth);
    H = Math.max(1, window.innerHeight);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    targetTiltX = ((e.clientX / W) - 0.5) * 0.45;
    targetTiltY = ((e.clientY / H) - 0.5) * 0.3;
  }, { passive: true });

  function rot3(p, rx, ry, rz) {
    let x = p[0], y = p[1], z = p[2];
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
    const cz = Math.cos(rz), sz = Math.sin(rz);
    return [x1 * cz - y2 * sz, x1 * sz + y2 * cz, z2];
  }

  function project(x, y, z, fov, cx, cy) {
    if (z <= 0.1) return null;
    const s = fov / z;
    return [cx + x * s, cy + y * s, s];
  }

  function drawWire(verts, edges, ox, oy, oz, rx, ry, rz, scale, fov, cx, cy, color, alpha, lw) {
    const pts = verts.map((v) => {
      const r = rot3([v[0] * scale, v[1] * scale, v[2] * scale], rx, ry, rz);
      return project(r[0] + ox, r[1] + oy, r[2] + oz, fov, cx, cy);
    });
    ctx.save();
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i < edges.length; i++) {
      const a = pts[edges[i][0]], b = pts[edges[i][1]];
      if (!a || !b) continue;
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
    ctx.restore();
  }

  let last = performance.now();
  let tAcc = 0;

  function renderFrame(now) {
    const dt = reduce ? 0 : Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    tAcc += dt;
    pulseStr = Math.max(0, pulseStr - dt * 2.2);
    tiltX += (targetTiltX - tiltX) * Math.min(1, dt * 4);
    tiltY += (targetTiltY - tiltY) * Math.min(1, dt * 4);

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = '#07070D';
    ctx.fillRect(0, 0, W, H);

    const fov = Math.min(W, H) * 0.85;
    const horizonY = H * (0.42 + tiltY * 0.14);
    const vanishX = W * (0.5 + tiltX * 0.18);

    // Ambient 3D nebula glow
    const g1 = ctx.createRadialGradient(vanishX, horizonY, 0, vanishX, horizonY, Math.max(W, H) * 0.72);
    const activeHue = pulseStr > 0.1 ? pulseHue : hueA;
    g1.addColorStop(0, `hsla(${activeHue}, 95%, 45%, ${(0.16 + pulseStr * 0.14).toFixed(3)})`);
    g1.addColorStop(0.45, `hsla(${hueB}, 85%, 35%, ${(0.08 + pulseStr * 0.06).toFixed(3)})`);
    g1.addColorStop(1, 'rgba(7, 7, 13, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);

    // 3D Perspective Floor Grid
    ctx.save();
    const floorY = 2.3;
    const zNear = 1.0, zFar = 16.0;
    const speedZ = tAcc * 2.2;

    // Longitudinal perspective rays
    ctx.lineWidth = 1;
    for (let gx = -9; gx <= 9; gx++) {
      const worldX = gx * 0.95 - tiltX * 1.4;
      const p1 = project(worldX, floorY, zNear, fov, vanishX, horizonY);
      const p2 = project(worldX, floorY, zFar, fov, vanishX, horizonY);
      if (!p1 || !p2) continue;
      const fade = 1 - Math.min(1, Math.abs(gx) / 10);
      ctx.strokeStyle = `hsla(${hueA}, 95%, 62%, ${(0.18 * fade + pulseStr * 0.12).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.stroke();
    }

    // Horizontal depth cross-bars moving toward camera
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const z = zNear + ((i - (speedZ % 1) + steps) % steps) * ((zFar - zNear) / steps);
      const left = project(-10, floorY, z, fov, vanishX, horizonY);
      const right = project(10, floorY, z, fov, vanishX, horizonY);
      if (!left || !right) continue;
      const depthAlpha = Math.pow(1 - (z - zNear) / (zFar - zNear), 1.4);
      ctx.strokeStyle = `hsla(${hueB}, 95%, 62%, ${(depthAlpha * 0.24 + pulseStr * 0.12).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(left[0], left[1]);
      ctx.lineTo(right[0], right[1]);
      ctx.stroke();
    }
    ctx.restore();

    // 3D Floating Wireframe Polyhedra
    const bob1 = Math.sin(tAcc * 0.9) * 0.25;
    const bob2 = Math.cos(tAcc * 0.75) * 0.28;
    drawWire(
      OCTA_V, OCTA_E,
      -1.7 - tiltX * 0.8, -0.9 + bob1, 5.2,
      tAcc * 0.45, tAcc * 0.65, tAcc * 0.2,
      0.72 + pulseStr * 0.12, fov, vanishX, horizonY,
      `hsl(${hueA}, 100%, 66%)`, 0.22 + pulseStr * 0.25, 1.4
    );
    drawWire(
      PRISM_V, PRISM_E,
      1.85 - tiltX * 0.6, -0.6 + bob2, 6.4,
      -tAcc * 0.35, tAcc * 0.52, tAcc * 0.28,
      0.66 + pulseStr * 0.1, fov, vanishX, horizonY,
      `hsl(${hueB}, 100%, 65%)`, 0.18 + pulseStr * 0.22, 1.3
    );

    // 3D Starfield flying toward camera
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!reduce) {
        s.z -= dt * (2.4 + pulseStr * 3.5);
        if (s.z < 0.8) {
          s.z = 16;
          s.x = (Math.random() - 0.5) * 16;
          s.y = (Math.random() - 0.5) * 11;
        }
      }
      const p = project(s.x - tiltX * 1.2, s.y - tiltY * 1.2, s.z, fov, vanishX, horizonY);
      if (!p) continue;
      if (p[0] < -20 || p[0] > W + 20 || p[1] < -20 || p[1] > H + 20) continue;
      const depth = 1 - s.z / 16;
      const r = Math.max(0.7, s.size * (p[2] / 180));
      ctx.fillStyle = `hsla(${s.hue === 185 ? hueA : hueB}, 100%, 72%, ${(depth * 0.72).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();

    if (!reduce) requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);

  window.BG3D = {
    setTheme(a, b) {
      if (typeof a === 'number') hueA = a;
      if (typeof b === 'number') hueB = b;
    },
    pulse(hue, strength) {
      if (typeof hue === 'number') pulseHue = hue;
      pulseStr = Math.min(1, Math.max(pulseStr, strength || 0.7));
    }
  };
})();
