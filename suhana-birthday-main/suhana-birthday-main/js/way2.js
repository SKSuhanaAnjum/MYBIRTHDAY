// Way 02: The Starry Night
// matrix rain countdown -> dancing cat with candle letters -> card that opens
// into a photo book -> photos fly into a star

import { $, $$, register, go, sleep, rnd, clamp, TAU, markSeen, reduceMotion } from './core.js';
import { confetti } from './fx.js';
import { sfx } from './music.js';
import { NAME, FULL_NAME, PHOTOS, COUNTDOWN, BOOK_NOTES, LAST_PAGE } from './content.js';

function starPath(g, cx, cy, R, ratio = 0.46) {
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? R * ratio : R;
    g[k ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.closePath();
}

/* ---------- 1. matrix countdown ---------- */
{
  const scene = $('#w2-count');
  const mcv = $('.matrix', scene), pcv = $('.ptext', scene);
  const mg = mcv.getContext('2d'), pg = pcv.getContext('2d');
  const GLYPHS = Array.from('SUHANA1312HAPPYBIRTHDAY✦♪ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789');
  let CW = 0, CH = 0, fs = 14, cols = 0, drops = [], parts = [], step = 3, raf = 0, runId = 0;

  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    CW = innerWidth;
    CH = innerHeight;
    for (const [c, g] of [[mcv, mg], [pcv, pg]]) {
      c.width = Math.round(CW * d);
      c.height = Math.round(CH * d);
      g.setTransform(d, 0, 0, d, 0, 0);
    }
    fs = CW < 600 ? 11 : 14;
    cols = Math.ceil(CW / fs);
    // three streams per column, so the rain is dense
    drops = Array.from({ length: cols * 3 }, (_, k) => ({ col: k % cols, y: rnd(-CH / fs, CH / fs) }));
    mg.fillStyle = '#0a0610';
    mg.fillRect(0, 0, CW, CH);
    step = Math.max(3, Math.round(Math.min(CW, CH) / 170));
  }

  function matrix() {
    mg.fillStyle = 'rgba(10,6,16,.07)';
    mg.fillRect(0, 0, CW, CH);
    mg.font = `600 ${fs}px ui-monospace, monospace`;
    for (const d of drops) {
      const y = d.y * fs;
      mg.fillStyle = Math.random() < 0.06 ? '#ffd6ec' : '#ff4f9e';
      mg.fillText(GLYPHS[(Math.random() * GLYPHS.length) | 0], d.col * fs, y);
      if (y > CH && Math.random() > 0.95) d.y = rnd(-8, 0);
      d.y += 1;
    }
  }

  function targets(word) {
    const off = document.createElement('canvas');
    off.width = CW;
    off.height = CH;
    const g = off.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (word === '*') {
      starPath(g, CW / 2, CH / 2 + Math.min(CW, CH) * 0.03, Math.min(CW, CH) * 0.3);
      g.fill();
    } else {
      let f = word.length <= 2 ? Math.min(CH * 0.45, CW * 0.62) : Math.min(CH * 0.28, 210);
      g.font = `800 ${f}px Poppins, system-ui, sans-serif`;
      const w = g.measureText(word).width;
      if (w > CW * 0.86) {
        f *= (CW * 0.86) / w;
        g.font = `800 ${f}px Poppins, system-ui, sans-serif`;
      }
      g.fillText(word, CW / 2, CH / 2);
    }
    const d = g.getImageData(0, 0, CW, CH).data, pts = [];
    for (let y = 0; y < CH; y += step) for (let x = 0; x < CW; x += step) if (d[(y * CW + x) * 4 + 3] > 140) pts.push([x, y]);
    for (let i = pts.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
    return pts;
  }

  function setWord(word) {
    const pts = targets(word);
    while (parts.length < pts.length) parts.push({ x: rnd(0, CW), y: rnd(-CH * 0.1, CH * 0.3), vx: 0, vy: 0, tx: 0, ty: 0, a: 0, ta: 1 });
    parts.forEach((p, i) => {
      p.vx += rnd(-7, 7);
      p.vy += rnd(-7, 7);
      if (i < pts.length) {
        p.tx = pts[i][0];
        p.ty = pts[i][1];
        p.ta = 1;
      } else {
        const a = rnd(0, TAU), r = rnd(0.3, 0.7) * Math.max(CW, CH);
        p.tx = CW / 2 + Math.cos(a) * r;
        p.ty = CH / 2 + Math.sin(a) * r;
        p.ta = 0;
      }
    });
  }

  function particles(steps) {
    pg.clearRect(0, 0, CW, CH);
    for (let s = 0; s < steps; s++)
      for (const p of parts) {
        p.vx = (p.vx + (p.tx - p.x) * 0.05) * 0.83;
        p.vy = (p.vy + (p.ty - p.y) * 0.05) * 0.83;
        p.x += p.vx;
        p.y += p.vy;
        p.a += (p.ta - p.a) * 0.08;
      }
    const sz = Math.max(1.8, step * 0.72), gz = sz * 3;
    pg.globalCompositeOperation = 'lighter';
    pg.fillStyle = 'rgba(255,70,150,.16)';
    for (const p of parts) if (p.a > 0.5) pg.fillRect(p.x - gz / 2, p.y - gz / 2, gz, gz);
    pg.fillStyle = '#ffc4e1';
    for (const p of parts) {
      if (p.a < 0.02) continue;
      pg.globalAlpha = p.a;
      pg.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
    }
    pg.globalAlpha = 1;
    pg.globalCompositeOperation = 'source-over';
  }

  async function run() {
    const id = ++runId;
    await Promise.race([document.fonts.load('800 100px Poppins'), sleep(2500)]).catch(() => {});
    if (id !== runId) return;
    size();
    parts = [];
    let last = performance.now(), lastM = 0;
    const loop = (t) => {
      if (id !== runId) return;
      const steps = clamp(Math.round((t - last) / 16.7), 1, 3);
      last = t;
      if (t - lastM > 42) {
        matrix();
        lastM = t;
      }
      particles(steps);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    await sleep(800);
    for (const w of COUNTDOWN) {
      if (id !== runId) return;
      setWord(w);
      sfx.tick();
      await sleep(w.length <= 1 ? 1250 : 1550);
    }
    await sleep(500);
    if (id !== runId) return;
    parts.forEach((p) => {
      const a = rnd(0, TAU);
      p.tx = CW / 2 + Math.cos(a) * CW;
      p.ty = CH / 2 + Math.sin(a) * CH;
      p.ta = 0;
    });
    await sleep(800);
    if (id === runId) go('w2-stars');
  }

  const stop = () => {
    runId++;
    cancelAnimationFrame(raf);
  };
  register('w2-count', { enter: run, leave: stop, back: () => go('landing') });
  $('.skip', scene).addEventListener('click', () => {
    stop();
    go('w2-stars');
  });
  addEventListener('resize', () => {
    if (!scene.classList.contains('is-active')) return;
    stop();
    run();
  });
}

/* ---------- 2-4. starry night: cat, book, star of photos ---------- */
{
  const scene = $('#w2-stars');
  const cv = $('.starfield', scene), g = cv.getContext('2d');
  const stages = { cat: $('.w2-cat', scene), book: $('.w2-book', scene), finale: $('.w2-finale', scene) };
  let SW = 0, SH = 0, stars = [], shoot = null, raf = 0, lastDraw = 0, active = false;
  let sparkTimer = 0, finaleTimer = 0, timers = [];

  /* starfield */
  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    SW = innerWidth;
    SH = innerHeight;
    cv.width = Math.round(SW * d);
    cv.height = Math.round(SH * d);
    g.setTransform(d, 0, 0, d, 0, 0);
    const n = Math.min(380, Math.round((SW * SH) / 2600));
    stars = Array.from({ length: n }, () => ({ x: rnd(0, SW), y: rnd(0, SH), r: Math.random() < 0.85 ? rnd(0.5, 1.2) : rnd(1.2, 2), b: rnd(0.35, 0.9), ph: rnd(0, TAU), sp: rnd(0.6, 2.2), pink: Math.random() < 0.12 }));
  }
  function draw(t) {
    if (!active) return;
    raf = requestAnimationFrame(draw);
    if (t - lastDraw < 33) return;
    lastDraw = t;
    g.clearRect(0, 0, SW, SH);
    const s = t / 1000;
    for (const st of stars) {
      g.globalAlpha = clamp(st.b + Math.sin(s * st.sp + st.ph) * 0.35, 0.05, 1);
      g.fillStyle = st.pink ? '#ffc2df' : '#ffffff';
      if (st.r < 1.2) g.fillRect(st.x, st.y, st.r * 1.6, st.r * 1.6);
      else {
        g.beginPath();
        g.arc(st.x, st.y, st.r, 0, TAU);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    if (!shoot && Math.random() < 0.006) shoot = { x: rnd(SW * 0.2, SW), y: rnd(0, SH * 0.4), l: 0, v: rnd(9, 14) };
    if (shoot) {
      shoot.l += 1;
      const x = shoot.x - shoot.l * shoot.v, y = shoot.y + shoot.l * shoot.v * 0.45;
      const gr = g.createLinearGradient(x, y, x + 90, y - 40);
      gr.addColorStop(0, 'rgba(255,255,255,.9)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = gr;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 90, y - 40);
      g.stroke();
      if (shoot.l > 45) shoot = null;
    }
  }

  function stage(name) {
    for (const [k, el] of Object.entries(stages)) el.classList.toggle('on', k === name);
    clearInterval(sparkTimer);
    if (name !== 'book') sparkTimer = setInterval(spark, name === 'finale' ? 380 : 700);
  }

  function spark() {
    const s = document.createElement('span');
    s.className = 'spark';
    s.textContent = Math.random() < 0.5 ? '✦' : '✧';
    s.style.left = rnd(4, 96) + '%';
    s.style.setProperty('--c', ['#ffd56b', '#ff9ccc', '#c7b3ff', '#ffffff'][(Math.random() * 4) | 0]);
    s.style.setProperty('--s', rnd(0.7, 1.4).toFixed(2));
    s.style.animationDuration = rnd(4, 7).toFixed(1) + 's';
    scene.append(s);
    setTimeout(() => s.remove(), 7200);
  }

  /* candle letters */
  const candles = $('.candles', scene);
  const CC = ['#ffd84d', '#ff8fc0', '#7fe0ff', '#ffb067', '#a8f07a', '#c9a6ff', '#ff7a8a', '#ffe680'];
  candles.innerHTML = Array.from(NAME.toUpperCase())
    .map((ch, i) => `<span class="cl" style="--c:${CC[i % CC.length]};--d:${(-i * 0.18).toFixed(2)}s"><i class="wick"><b class="fl"></b></i>${ch}</span>`)
    .join('');
  stages.cat.addEventListener('click', () => {
    sfx.chime();
    openBookStage();
  });

  /* the book */
  const book = $('.book', scene);
  const leaves = $$('.leaf', book);
  // pages: cover|photo1, photo2|photo3, photo4|cat, last page|back cover
  [[0, '.back'], [1, '.front'], [1, '.back'], [2, '.front']].forEach(([li, side], pi) => {
    const img = $(`${side} img`, leaves[li]);
    img.src = PHOTOS[pi].src;
    img.style.objectPosition = PHOTOS[pi].pos;
  });
  $('.cover h4', book).textContent = `for ${NAME}`;
  $('.page-text', book).innerHTML = LAST_PAGE.map((t, i) => `<p${i === LAST_PAGE.length - 1 ? ' class="sign"' : ''}></p>`).join('');
  $$('.page-text p', book).forEach((p, i) => (p.textContent = LAST_PAGE[i]));
  $('.finale-cap p', scene).textContent = `${FULL_NAME} · 13 December`;
  const note = $('.note__text', scene);
  const hint = $('.book-hint', scene);
  const N = leaves.length;
  let flips = 0, animEnd = new Array(N).fill(0), lockUntil = 0, noteRun = 0;

  function renderBook() {
    const now = performance.now();
    leaves.forEach((l, i) => {
      l.classList.toggle('flipped', i < flips);
      l.style.zIndex = now < animEnd[i] ? 30 : i < flips ? i + 1 : 2 * N - i;
    });
    book.classList.toggle('closed', flips === 0);
    book.classList.toggle('done', flips === N);
    stages.book.classList.toggle('book-closed', flips === 0 || flips === N);
    hint.textContent = flips === 0 ? 'tap the card to open it ✉' : flips === N ? '' : 'tap the right page to turn ›';
  }

  async function typeNote(text) {
    const id = ++noteRun;
    note.textContent = '';
    for (const ch of Array.from(text)) {
      if (id !== noteRun) return;
      note.textContent += ch;
      await sleep(42);
    }
  }

  function turn(dir) {
    const now = performance.now();
    if (now < lockUntil) return;
    const nf = flips + dir;
    if (nf < 0 || nf > N) return;
    const leaf = dir > 0 ? flips : flips - 1;
    flips = nf;
    animEnd[leaf] = now + 1000;
    lockUntil = now + 700;
    renderBook();
    setTimeout(renderBook, 1020);
    sfx.page();
    if (flips > 0) typeNote(BOOK_NOTES[flips - 1]);
    if (flips === N) {
      clearTimeout(finaleTimer);
      finaleTimer = setTimeout(finale, 2600);
    }
  }

  book.addEventListener('click', (e) => {
    if (flips === N) return;
    if (flips === 0) return turn(1);
    const r = book.getBoundingClientRect();
    turn(e.clientX >= r.left + r.width / 2 ? 1 : -1);
  });
  const onKey = (e) => {
    if (!stages.book.classList.contains('on')) return;
    if (e.key === 'ArrowRight' || e.key === ' ') turn(1);
    if (e.key === 'ArrowLeft') turn(-1);
  };
  addEventListener('keydown', onKey);

  function openBookStage() {
    flips = 0;
    animEnd.fill(0);
    noteRun++;
    note.textContent = '';
    renderBook();
    stage('book');
  }

  /* the star of photos */
  const con = $('.constellation', scene);
  const cap = $('.finale-cap', scene);
  function starPerimeter(n, R, r) {
    const v = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5, rad = k % 2 ? r : R;
      v.push([Math.cos(a) * rad, Math.sin(a) * rad]);
    }
    const segs = v.map((p, i) => {
      const q = v[(i + 1) % 10];
      return [p, q, Math.hypot(q[0] - p[0], q[1] - p[1])];
    });
    const total = segs.reduce((s, x) => s + x[2], 0), out = [];
    for (let i = 0; i < n; i++) {
      let d = (i * total) / n;
      for (const [p, q, L] of segs) {
        if (d <= L) {
          const k = d / L;
          out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]);
          break;
        }
        d -= L;
      }
    }
    return out;
  }

  function finale() {
    stage('finale');
    cap.classList.remove('show');
    con.innerHTML = '';
    const S = con.clientWidth;
    const t = Math.round(S * 0.15), R = S / 2 - t * 0.55, r = R * 0.5;
    const cx = S / 2, cy = S / 2 + R * 0.09;
    const pts = starPerimeter(30, R, r);
    pts.forEach(([x, y], i) => {
      const p = PHOTOS[i % PHOTOS.length];
      const b = document.createElement('button');
      b.className = 'tile';
      b.type = 'button';
      b.setAttribute('aria-label', 'Open photo');
      b.style.width = b.style.height = t + 'px';
      b.style.transform = `translate(${cx - t / 2}px, ${cy - t / 2}px) scale(.2)`;
      b.innerHTML = `<div style="--d:${(-i * 0.21).toFixed(2)}s"><img src="${p.src}" alt="" style="object-position:${p.sq}"></div>`;
      b.addEventListener('click', () => openLightbox(p.src));
      con.append(b);
      timers.push(
        setTimeout(() => {
          b.style.opacity = 1;
          b.style.transform = `translate(${cx + x - t / 2}px, ${cy + y - t / 2}px) rotate(${rnd(-10, 10).toFixed(1)}deg)`;
        }, 450 + (reduceMotion ? 0 : i * 60))
      );
    });
    timers.push(
      setTimeout(() => {
        cap.classList.add('show');
        const rc = con.getBoundingClientRect();
        confetti(rc.left + rc.width / 2, rc.top + rc.height / 2, 120);
        sfx.chime();
        markSeen(2);
      }, 450 + 30 * 60 + 500)
    );
  }

  /* lightbox */
  const lb = $('.lightbox');
  const lbImg = $('img', lb);
  function openLightbox(src) {
    lbImg.src = src;
    lb.hidden = false;
    requestAnimationFrame(() => lb.classList.add('open'));
  }
  function closeLightbox() {
    lb.classList.remove('open');
    setTimeout(() => (lb.hidden = true), 300);
  }
  lb.addEventListener('click', closeLightbox);

  $$('[data-act]', scene).forEach((b) =>
    b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a === 'again') go('w2-count');
      else if (a === 'way1') go('w1-touch');
      else go('landing');
    })
  );

  register('w2-stars', {
    enter() {
      active = true;
      size();
      raf = requestAnimationFrame(draw);
      stage('cat');
    },
    leave() {
      active = false;
      cancelAnimationFrame(raf);
      clearInterval(sparkTimer);
      clearTimeout(finaleTimer);
      timers.forEach(clearTimeout);
      timers = [];
      noteRun++;
      if (!lb.hidden) closeLightbox();
      setTimeout(() => $$('.spark', scene).forEach((s) => s.remove()), 800);
    },
    back: () => go('landing'),
  });
  addEventListener('resize', () => {
    if (!active) return;
    size();
  });
}
