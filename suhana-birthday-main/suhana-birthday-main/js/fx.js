// Full-screen effects drawn on one overlay canvas: the flower wave,
// the fire burst and confetti. The loop only runs while an effect is alive.

import { rnd, TAU, reduceMotion } from './core.js';

const cv = document.getElementById('fx');
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(H * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
resize();
addEventListener('resize', resize);

const effects = [];
let raf = 0;
function frame(t) {
  ctx.clearRect(0, 0, W, H);
  for (let i = 0; i < effects.length; i++) {
    if (effects[i](t) === false) effects.splice(i--, 1);
  }
  if (effects.length) raf = requestAnimationFrame(frame);
  else {
    raf = 0;
    ctx.clearRect(0, 0, W, H);
  }
}
function add(fn) {
  effects.push(fn);
  if (!raf) raf = requestAnimationFrame(frame);
}
const busy = (on) => document.body.classList.toggle('busy', on);

const backOut = (k) => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
const inCubic = (k) => k * k * k;

/* ---------- painted flower sprites ---------- */

const PALETTES = [
  { type: 'anemone', petal: ['#a80f2a', '#de3a4b', '#f6a1a6'], center: '#1d1a2e' },
  { type: 'anemone', petal: ['#244f9e', '#5b8fe0', '#c3dbff'], center: '#141a3a' },
  { type: 'anemone', petal: ['#cfd0de', '#f1f1f8', '#ffffff'], center: '#26324c' },
  { type: 'anemone', petal: ['#4e2585', '#8a5cc7', '#d4c0f3'], center: '#1c1230' },
  { type: 'anemone', petal: ['#b23a0c', '#ea6a2a', '#fbbb94'], center: '#2a1a12' },
  { type: 'rose', petal: ['#c99600', '#f1cb4a', '#fff3b8'] },
  { type: 'rose', petal: ['#c7c0b4', '#ebe5db', '#ffffff'] },
  { type: 'rose', petal: ['#d46a52', '#f2a48c', '#ffdcd0'] },
  { type: 'rose', petal: ['#cf3f74', '#f07fa6', '#ffd3e3'] },
  { type: 'succ', petal: ['#41705a', '#7fa88e', '#d3e6da'] },
  { type: 'succ', petal: ['#2f9a83', '#78cdb8', '#d8f5ec'] },
  { type: 'succ', petal: ['#7f7a8c', '#b9b5c4', '#efeef4'] },
  { type: 'sakura', petal: ['#db5689', '#f4a1bf', '#ffe6ef'] },
  { type: 'sakura', petal: ['#e77fa5', '#f8c2d5', '#fff3f7'] },
];

function shade(cols, f) {
  return cols.map((hex) => {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
    return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
  });
}

function petal(g, len, wid, ang, cols, shape) {
  g.save();
  g.rotate(ang);
  const gr = g.createLinearGradient(0, 0, 0, -len);
  gr.addColorStop(0, cols[0]);
  gr.addColorStop(0.5, cols[1]);
  gr.addColorStop(1, cols[2]);
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(0, 0);
  if (shape === 'point') {
    g.quadraticCurveTo(wid, -len * 0.55, 0, -len);
    g.quadraticCurveTo(-wid, -len * 0.55, 0, 0);
  } else if (shape === 'notch') {
    g.bezierCurveTo(wid * 0.95, -len * 0.3, wid * 0.95, -len * 0.95, wid * 0.28, -len);
    g.lineTo(0, -len * 0.86);
    g.lineTo(-wid * 0.28, -len);
    g.bezierCurveTo(-wid * 0.95, -len * 0.95, -wid * 0.95, -len * 0.3, 0, 0);
  } else if (shape === 'cup') {
    g.bezierCurveTo(wid, -len * 0.2, wid * 1.1, -len, 0, -len);
    g.bezierCurveTo(-wid * 1.1, -len, -wid, -len * 0.2, 0, 0);
  } else {
    g.bezierCurveTo(wid, -len * 0.25, wid * 1.05, -len * 0.95, 0, -len);
    g.bezierCurveTo(-wid * 1.05, -len * 0.95, -wid, -len * 0.25, 0, 0);
  }
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(255,255,255,.2)';
  g.lineWidth = Math.max(1, len * 0.012);
  for (const k of [-0.38, 0, 0.38]) {
    g.beginPath();
    g.moveTo(0, -len * 0.12);
    g.quadraticCurveTo(wid * k * 0.6, -len * 0.55, wid * k, -len * 0.88);
    g.stroke();
  }
  g.restore();
}

function ring(g, n, len, wid, rot, cols, shape) {
  for (let i = 0; i < n; i++) petal(g, len * rnd(0.92, 1.05), wid * rnd(0.9, 1.08), rot + (i * TAU) / n + rnd(-0.08, 0.08), cols, shape);
}

function makeFlower(p, size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.translate(size / 2, size / 2);
  const R = size * 0.42, rot = rnd(0, TAU);
  g.shadowColor = 'rgba(80,30,50,.22)';
  g.shadowBlur = size * 0.04;
  g.shadowOffsetY = size * 0.015;
  if (p.type === 'anemone') {
    ring(g, 7, R, R * 0.6, rot, p.petal, 'round');
    ring(g, 6, R * 0.76, R * 0.52, rot + 0.45, shade(p.petal, 0.93), 'round');
    g.shadowColor = 'transparent';
    const cg = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.22);
    cg.addColorStop(0, p.center);
    cg.addColorStop(1, '#4a4466');
    g.fillStyle = cg;
    g.beginPath();
    g.arc(0, 0, R * 0.2, 0, TAU);
    g.fill();
    g.fillStyle = p.center;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      g.beginPath();
      g.arc(Math.cos(a) * R * 0.26, Math.sin(a) * R * 0.26, R * 0.026, 0, TAU);
      g.fill();
    }
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.2;
      g.beginPath();
      g.arc(Math.cos(a) * R * 0.12, Math.sin(a) * R * 0.12, R * 0.018, 0, TAU);
      g.fill();
    }
  } else if (p.type === 'rose') {
    for (let k = 0; k < 6; k++) {
      const len = R * (1 - k * 0.145);
      ring(g, 10 - k, len, len * 0.68, rot + k * 0.5, shade(p.petal, 1 - k * 0.06), 'cup');
    }
    g.shadowColor = 'transparent';
    g.strokeStyle = shade(p.petal, 0.78)[0];
    g.lineWidth = R * 0.025;
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.arc(0, 0, R * (0.05 + k * 0.05), rot + k, rot + k + 4);
      g.stroke();
    }
  } else if (p.type === 'succ') {
    for (let k = 0; k < 5; k++) {
      const len = R * (1 - k * 0.17);
      ring(g, 12 - k, len, len * 0.36, rot + k * 0.3, shade(p.petal, 1 - k * 0.05), 'point');
    }
  } else {
    ring(g, 5, R, R * 0.62, rot, p.petal, 'notch');
    g.shadowColor = 'transparent';
    g.strokeStyle = '#c93a72';
    g.lineWidth = R * 0.02;
    g.fillStyle = '#ffd36e';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + rot, r = R * rnd(0.26, 0.34);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      g.stroke();
      g.beginPath();
      g.arc(Math.cos(a) * r, Math.sin(a) * r, R * 0.03, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#e05a8e';
    g.beginPath();
    g.arc(0, 0, R * 0.07, 0, TAU);
    g.fill();
  }
  return c;
}

let SPR = null;
export function warmFlowers() {
  if (!SPR) SPR = PALETTES.map((p) => makeFlower(p, DPR > 1.4 ? 300 : 220));
  return SPR;
}

/* A wave of painted flowers spreads from (x, y), covers the screen,
   calls onCovered (switch the scene underneath), then melts away. */
export function flowerBurst(x, y, onCovered, wash = '#f7dbe5') {
  if (reduceMotion) { onCovered?.(); return Promise.resolve(); }
  return new Promise((resolve) => {
    busy(true);
    const spr = warmFlowers();
    const s = Math.max(70, Math.min(160, Math.min(W, H) * 0.2));
    const size = s * 1.8, rowH = s * 0.86, fl = [];
    let row = 0;
    for (let yy = -s * 0.4; yy < H + s * 0.6; yy += rowH, row++) {
      for (let xx = row % 2 ? -s / 2 : 0; xx < W + s * 0.6; xx += s) {
        const px = xx + rnd(-0.2, 0.2) * s, py = yy + rnd(-0.2, 0.2) * s;
        fl.push({ x: px, y: py, d: Math.hypot(px - x, py - y), img: spr[(Math.random() * spr.length) | 0], r: rnd(0, TAU), sc: rnd(0.85, 1.15), sp: rnd(-0.5, 0.5) });
      }
    }
    const maxD = Math.max(...fl.map((f) => f.d)) || 1;
    const IN = 420, OUT = 420, SPREAD = 560;
    fl.forEach((f) => (f.t0 = (f.d / maxD) * SPREAD + rnd(0, 90)));
    fl.sort((a, b) => a.t0 - b.t0);
    const cover = SPREAD + 90 + IN, outStart = cover + 240;
    fl.forEach((f) => (f.t1 = outStart + (f.d / maxD) * 380 + rnd(0, 80)));
    const end = outStart + 380 + 80 + OUT;
    let start = null, covered = false;
    add((t) => {
      if (start === null) start = t;
      const e = t - start;
      const wa = e < cover ? Math.max(0, (e - cover * 0.5) / (cover * 0.5)) : e < outStart ? 1 : Math.max(0, 1 - (e - outStart) / 520);
      if (wa > 0) {
        ctx.globalAlpha = wa;
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
      for (const f of fl) {
        if (e < f.t0) continue;
        let k;
        if (e < f.t0 + IN) k = backOut((e - f.t0) / IN);
        else if (e < f.t1) k = 1;
        else if (e < f.t1 + OUT) k = 1 - inCubic((e - f.t1) / OUT);
        else continue;
        const sz = size * f.sc * k;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.r + (f.sp * e) / 1000);
        ctx.drawImage(f.img, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }
      if (!covered && e >= cover) {
        covered = true;
        onCovered?.();
      }
      if (e >= end) {
        busy(false);
        resolve();
        return false;
      }
    });
  });
}

/* ---------- fire burst ---------- */

let FIRE = null;
function fireSprites() {
  if (FIRE) return FIRE;
  const mk = (stops) => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([o, col]) => gr.addColorStop(o, col));
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return c;
  };
  FIRE = [
    mk([[0, 'rgba(255,236,160,1)'], [0.3, 'rgba(255,180,60,.95)'], [0.7, 'rgba(240,100,30,.5)'], [1, 'rgba(220,70,20,0)']]),
    mk([[0, 'rgba(255,140,40,1)'], [0.45, 'rgba(230,80,25,.8)'], [1, 'rgba(190,40,20,0)']]),
    mk([[0, 'rgba(190,70,25,.85)'], [0.5, 'rgba(130,45,20,.5)'], [1, 'rgba(90,30,15,0)']]),
    mk([[0, 'rgba(110,60,45,.45)'], [1, 'rgba(110,60,45,0)']]),
  ];
  return FIRE;
}

export function fireBurst(x, y, onCovered, wash = '#fcefee') {
  if (reduceMotion) { onCovered?.(); return Promise.resolve(); }
  return new Promise((resolve) => {
    busy(true);
    const sp = fireSprites();
    const parts = [], scale = Math.max(W, H) / 700;
    let start = null, last = 0, covered = false;
    add((t) => {
      if (start === null) start = last = t;
      const e = t - start, dt = Math.min(40, t - last) / 16.7;
      last = t;
      if (e < 650) {
        for (let i = 0; i < 12; i++) {
          const a = rnd(0, TAU), v = rnd(1.5, 9) * scale;
          parts.push({ x: x + rnd(-8, 8), y: y + rnd(-8, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v - rnd(0, 1.5), s: rnd(26, 60) * scale, life: rnd(650, 1150), born: e });
        }
      }
      for (const p of parts) {
        const drag = 0.965 ** dt;
        p.vx *= drag;
        p.vy = p.vy * drag - 0.05 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      for (const pass of [0, 1]) {
        ctx.globalCompositeOperation = 'source-over';
        for (const p of parts) {
          const a = (e - p.born) / p.life;
          if (a >= 1) continue;
          const hot = a < 0.6;
          if ((pass === 1) !== hot) continue;
          const img = a < 0.3 ? sp[0] : a < 0.6 ? sp[1] : a < 0.85 ? sp[2] : sp[3];
          ctx.globalAlpha = a < 0.85 ? 1 - a * 0.4 : ((1 - a) / 0.15) * 0.6;
          const sz = p.s * (1 + a * 2.2);
          ctx.drawImage(img, p.x - sz / 2, p.y - sz / 2, sz, sz);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      const wa = e < 480 ? 0 : e < 800 ? (e - 480) / 320 : e < 900 ? 1 : Math.max(0, 1 - (e - 900) / 500);
      if (wa > 0) {
        ctx.globalAlpha = wa;
        ctx.fillStyle = wash;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.globalAlpha = 1;
      if (!covered && e >= 820) {
        covered = true;
        onCovered?.();
      }
      if (e > 1900) {
        busy(false);
        resolve();
        return false;
      }
    });
  });
}

/* ---------- confetti ---------- */

const COLORS = ['#f7a8c4', '#ffd56b', '#a8d8ff', '#c7b3ff', '#9be3c2', '#ff8fa3', '#ffffff', '#ffb38a'];
function piece(x, y, vx, vy) {
  return { x, y, vx, vy, r: rnd(0, TAU), vr: rnd(-0.2, 0.2), w: rnd(5, 9), h: rnd(8, 14), c: COLORS[(Math.random() * COLORS.length) | 0], dot: Math.random() < 0.35, wob: rnd(0, TAU), ws: rnd(0.05, 0.12) };
}
function stepPieces(ps, dt) {
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    p.vy += 0.16 * dt;
    p.vx *= 0.985 ** dt;
    p.vy *= 0.985 ** dt;
    p.wob += p.ws * dt;
    p.r += p.vr * dt;
    p.x += (p.vx + Math.sin(p.wob) * 0.6) * dt;
    p.y += p.vy * dt;
    if (p.y > H + 30) ps.splice(i--, 1);
  }
  for (const p of ps) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.fillStyle = p.c;
    if (p.dot) {
      ctx.beginPath();
      ctx.arc(0, 0, p.w * 0.45, 0, TAU);
      ctx.fill();
    } else {
      ctx.scale(1, Math.cos(p.wob));
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    ctx.restore();
  }
}

export function confetti(x = W / 2, y = H / 2, n = 150) {
  if (reduceMotion) return;
  const ps = [];
  for (let i = 0; i < n; i++) {
    const a = rnd(0, TAU), v = rnd(3, 12);
    ps.push(piece(x, y, Math.cos(a) * v, Math.sin(a) * v - rnd(3, 7)));
  }
  let last = null;
  add((t) => {
    const dt = last === null ? 1 : Math.min(40, t - last) / 16.7;
    last = t;
    stepPieces(ps, dt);
    return ps.length > 0;
  });
}

// Gentle confetti falling from the top until the returned stop() is called.
export function confettiRain(rate = 0.35) {
  if (reduceMotion) return () => {};
  let on = true, last = null;
  const ps = [];
  add((t) => {
    const dt = last === null ? 1 : Math.min(40, t - last) / 16.7;
    last = t;
    if (on && Math.random() < rate * dt) ps.push(piece(rnd(0, W), -14, rnd(-0.5, 0.5), rnd(1, 2.5)));
    stepPieces(ps, dt);
    return on || ps.length > 0;
  });
  return () => {
    on = false;
    ps.length = 0;
  };
}
