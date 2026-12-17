// Way 01: The Blossom Path
// blossom -> secret code -> blossom -> hello -> light the flame -> cut the cake
// -> photo cards -> pull the lamp -> letter

import { $, $$, register, go, sleep, rnd, clamp, typewriter, markSeen, setDark } from './core.js';
import { flowerBurst, fireBurst, confetti, confettiRain } from './fx.js';
import { sfx } from './music.js';
import { CODES, PHOTOS, HELLO, LETTER, FULL_NAME, lateLabel } from './content.js';

const STEPS = ['w1-touch', 'w1-lock', 'w1-touch2', 'w1-hello', 'w1-flame', 'w1-cake', 'w1-memories', 'w1-lamp'];
const prevStep = (id) => () => go(STEPS[STEPS.indexOf(id) - 1] || 'landing');

$$('#app .next[data-next]').forEach((b) => b.addEventListener('click', () => go(b.dataset.next)));

/* ---------- 1. touch the (moving) blossom ---------- */
{
  const scene = $('#w1-touch');
  const bl = $('.roam', scene);
  let timer = 0;
  const place = (x, y) => (bl.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`);
  function roam() {
    const W = innerWidth, H = innerHeight;
    let x, y;
    do {
      x = rnd(0.12, 0.88) * W;
      y = rnd(0.12, 0.88) * H;
    } while (Math.abs(y - H / 2) < 50 && Math.abs(x - W / 2) < 150);
    place(x, y);
  }
  register('w1-touch', {
    enter() {
      bl.style.transition = 'none';
      place(innerWidth * 0.82, innerHeight * 0.14);
      bl.offsetWidth;
      bl.style.transition = '';
      clearInterval(timer);
      timer = setInterval(roam, 1900);
    },
    leave() { clearInterval(timer); },
    back: () => go('landing'),
  });
  bl.addEventListener('click', () => {
    clearInterval(timer);
    const r = bl.getBoundingClientRect();
    sfx.pop();
    flowerBurst(r.left + r.width / 2, r.top + r.height / 2, () => go('w1-lock', { instant: true }));
  });
}

/* ---------- 2. secret code ---------- */
{
  const scene = $('#w1-lock');
  const dots = $$('.lock__dots i', scene);
  const msg = $('.lock__msg', scene);
  let code = '', locked = false, tries = 0;
  const render = () => dots.forEach((d, i) => d.classList.toggle('on', i < code.length));
  const NOPE = ['Nope 😄 try again', 'Hmm, not quite…', 'Think: your special day 🎂', 'Day first, then month 😉'];

  async function check() {
    locked = true;
    await sleep(260);
    if (CODES.includes(code)) {
      scene.classList.add('ok');
      msg.textContent = 'Welcome, Sis ✨';
      sfx.chime();
      await sleep(750);
      go('w1-touch2');
    } else {
      scene.classList.add('wrong');
      sfx.wrong();
      msg.textContent = NOPE[Math.min(tries++, NOPE.length - 1)];
      await sleep(650);
      scene.classList.remove('wrong');
      code = '';
      render();
      locked = false;
    }
  }
  function press(k) {
    if (locked) return;
    sfx.tick();
    if (k === 'del') code = code.slice(0, -1);
    else if (code.length < 4) code += k;
    render();
    if (code.length === 4) check();
  }
  $$('.keypad button', scene).forEach((b) => b.addEventListener('click', () => press(b.dataset.k)));
  const onKey = (e) => {
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
  };
  register('w1-lock', {
    enter() {
      code = '';
      locked = false;
      tries = 0;
      msg.textContent = '';
      scene.classList.remove('ok', 'wrong');
      render();
      addEventListener('keydown', onKey);
    },
    leave() { removeEventListener('keydown', onKey); },
    back: prevStep('w1-lock'),
  });
}

/* ---------- 3. touch the blossom again ---------- */
{
  const scene = $('#w1-touch2');
  const bl = $('.big-blossom', scene);
  register('w1-touch2', { back: prevStep('w1-touch2') });
  bl.addEventListener('click', () => {
    const r = bl.getBoundingClientRect();
    sfx.pop();
    flowerBurst(r.left + r.width / 2, r.top + r.height / 2, () => go('w1-hello', { instant: true }), '#fbe6ea');
  });
}

/* ---------- pixel cake (shared by hello + cake scenes) ---------- */
const DRIPS = [2, 3, 1, 4, 2, 1, 3, 5, 2, 1, 2, 4, 3, 1, 2, 3, 5, 2, 1, 3, 2, 4, 1, 2, 3, 2, 1, 2];
const FLAMES = [
  ['.y', 'yy', 'yw', 'ow', 'oo'],
  ['y.', 'yy', 'wy', 'wo', 'oo'],
  ['..', 'yy', 'yw', 'ww', 'oo'],
];
const FC = { y: '#ffe27a', o: '#ff9a3c', w: '#fffbe0' };

export function drawCake(g, frame = 0, lit = true) {
  const R = (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  g.clearRect(0, 0, 46, 44);
  // lace doily
  for (let y = 32; y < 44; y++)
    for (let x = 0; x < 46; x++) {
      const dx = (x + 0.5 - 23) / 21, dy = (y + 0.5 - 38.5) / 4.8;
      const r = Math.hypot(dx, dy), edge = 1 + 0.09 * Math.cos(Math.atan2(dy, dx) * 18);
      if (r > edge) continue;
      R(x, y, 1, 1, r > edge - 0.16 ? '#f4bfd2' : r > 0.5 && (x + y) % 3 === 0 ? '#f7cfdd' : '#fde3ec');
    }
  const L = 9, Rt = 36, top = 21, bot = 36, w = Rt - L + 1;
  // sponge
  R(L, top, w, bot - top + 1, '#f7a1c0');
  R(L + 1, top, 2, bot - top, '#fbbfd5');
  R(Rt - 3, top, 3, bot - top + 1, '#ec89ab');
  R(L, 29, w, 2, '#fff1f6');
  R(L, 31, w, 1, '#f3c3d4');
  R(L - 1, top, 1, bot - top + 1, '#c05f86');
  R(Rt + 1, top, 1, bot - top + 1, '#c05f86');
  R(L, bot + 1, w, 1, '#c05f86');
  for (const [x, y, c] of [[13, 24, '#fff'], [19, 33, '#ffe066'], [25, 25, '#8fd3ff'], [31, 34, '#fff'], [28, 23, '#ffe066'], [15, 33, '#c3a6ff'], [22, 27, '#fff'], [34, 26, '#8fd3ff'], [11, 27, '#ffe066'], [27, 33, '#c3a6ff']]) R(x, y, 1, 1, c);
  // frosting + drips
  R(L, 17, w, 5, '#fff7fa');
  R(L + 1, 16, w - 2, 1, '#fff7fa');
  R(L + 1, 15, w - 2, 1, '#f0c9d8');
  R(L - 1, 17, 1, 5, '#e7b9cb');
  R(Rt + 1, 17, 1, 5, '#e7b9cb');
  R(L, 16, 1, 1, '#e7b9cb');
  R(Rt, 16, 1, 1, '#e7b9cb');
  R(L, 20, w, 1, '#fdeef3');
  DRIPS.forEach((d, i) => {
    R(L + i, 22, 1, d, '#fff7fa');
    R(L + i, 22 + d, 1, 1, '#f3d3df');
  });
  // berries + leaves
  for (const bx of [11, 18, 25, 32]) {
    R(bx - 1, 16, 1, 1, '#5fb46d');
    R(bx + 2, 15, 1, 1, '#7cc98a');
    R(bx, 15, 2, 2, '#e8455d');
    R(bx, 15, 1, 1, '#ff8d9c');
  }
  // candles
  for (const cx of [14, 21, 28]) {
    for (let y = 7; y <= 15; y++) for (let x = cx; x < cx + 2; x++) R(x, y, 1, 1, (x + y) % 3 === 0 ? '#f6f0ff' : '#b9a0f2');
    R(cx, 6, 1, 1, '#5b3a2e');
    if (lit) {
      g.fillStyle = 'rgba(255,200,90,.22)';
      g.fillRect(cx - 1, 0, 4, 7);
      const f = FLAMES[(frame + cx) % FLAMES.length];
      f.forEach((row, ry) => [...row].forEach((ch, rx) => ch !== '.' && R(cx + rx, 1 + ry, 1, 1, FC[ch])));
    }
  }
}

/* ---------- 4. hello ---------- */
{
  const scene = $('#w1-hello');
  const lines = $$('.hello__line', scene);
  const mini = $('.mini-cake', scene).getContext('2d');
  const next = $('.next', scene);
  let timers = [], flick = 0;
  register('w1-hello', {
    enter() {
      HELLO(lateLabel()).forEach((t, i) => (lines[i].textContent = t));
      lines.forEach((l) => l.classList.remove('show'));
      next.classList.remove('show');
      timers = lines.map((l, i) => setTimeout(() => l.classList.add('show'), 500 + i * 1100));
      timers.push(setTimeout(() => next.classList.add('show'), 500 + lines.length * 1100));
      let f = 0;
      drawCake(mini, 0);
      flick = setInterval(() => drawCake(mini, ++f), 170);
    },
    leave() {
      timers.forEach(clearTimeout);
      clearInterval(flick);
    },
    back: prevStep('w1-hello'),
  });
}

/* ---------- 5. light the flame ---------- */
{
  const scene = $('#w1-flame');
  const btn = $('.flame-btn', scene);
  register('w1-flame', { back: prevStep('w1-flame') });
  btn.addEventListener('click', () => {
    const r = btn.getBoundingClientRect();
    sfx.pop();
    fireBurst(r.left + r.width / 2, r.top + r.height / 2, () => go('w1-cake', { instant: true }));
  });
}

/* ---------- 6. swipe to cut the cake ---------- */
{
  const scene = $('#w1-cake');
  const wrap = $('.cake-wrap', scene);
  const [ca, cb] = $$('.cake-half', scene);
  const ga = ca.getContext('2d'), gb = cb.getContext('2d');
  const knife = $('.knife polyline', scene);
  const next = $('.next', scene);
  $('.hb-sub', scene).textContent = `${FULL_NAME} · 13 December`;
  let flick = 0, frame = 0, cut = false, pts = null, taps = 0, stopRain = null;

  const paint = () => {
    drawCake(ga, frame);
    drawCake(gb, frame);
  };

  function clipPoly(poly, p0, n) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const da = (a[0] - p0[0]) * n[0] + (a[1] - p0[1]) * n[1];
      const db = (b[0] - p0[0]) * n[0] + (b[1] - p0[1]) * n[1];
      if (da >= 0) out.push(a);
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    return out;
  }

  function segHitsRect(x0, y0, x1, y1, r) {
    let t0 = 0, t1 = 1;
    const dx = x1 - x0, dy = y1 - y0;
    const p = [-dx, dx, -dy, dy], q = [x0 - r.left, r.right - x0, y0 - r.top, r.bottom - y0];
    for (let i = 0; i < 4; i++) {
      if (p[i] === 0) {
        if (q[i] < 0) return false;
        continue;
      }
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        t0 = Math.max(t0, t);
      } else {
        if (t < t0) return false;
        t1 = Math.min(t1, t);
      }
    }
    return true;
  }

  function doCut(ax, ay, bx, by) {
    if (cut) return;
    cut = true;
    const r = wrap.getBoundingClientRect();
    const p0 = [ax - r.left, ay - r.top];
    let dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const n = [-dy / len, dx / len];
    const box = [[0, 0], [r.width, 0], [r.width, r.height], [0, r.height]];
    const toCss = (poly) => `polygon(${poly.map(([x, y]) => `${((x / r.width) * 100).toFixed(2)}% ${((y / r.height) * 100).toFixed(2)}%`).join(',')})`;
    ca.style.clipPath = toCss(clipPoly(box, p0, n));
    cb.style.clipPath = toCss(clipPoly(box, p0, [-n[0], -n[1]]));
    const m = 16;
    requestAnimationFrame(() => {
      ca.style.transform = `translate(${n[0] * m}px, ${n[1] * m}px) rotate(${n[0] >= 0 ? 6 : -6}deg)`;
      cb.style.transform = `translate(${-n[0] * m}px, ${-n[1] * m}px) rotate(${n[0] >= 0 ? -6 : 6}deg)`;
    });
    sfx.pop();
    sfx.chime();
    scene.classList.add('cut');
    confetti(r.left + r.width / 2, r.top + r.height * 0.4, 170);
    setTimeout(() => {
      if (scene.classList.contains('is-active')) stopRain = confettiRain(0.3);
    }, 900);
    setTimeout(() => next.classList.add('show'), 1600);
  }

  function reset() {
    cut = false;
    taps = 0;
    scene.classList.remove('cut', 'nudge');
    next.classList.remove('show');
    for (const c of [ca, cb]) {
      c.style.clipPath = '';
      c.style.transform = '';
    }
    knife.setAttribute('points', '');
  }

  scene.addEventListener('pointerdown', (e) => {
    if (cut || e.target.closest('button')) return;
    pts = [[e.clientX, e.clientY]];
    scene.setPointerCapture(e.pointerId);
    knife.parentNode.classList.remove('fade');
  });
  scene.addEventListener('pointermove', (e) => {
    if (!pts) return;
    pts.push([e.clientX, e.clientY]);
    if (pts.length > 40) pts.splice(1, 1);
    knife.setAttribute('points', pts.map((p) => p.join(',')).join(' '));
  });
  const end = (e) => {
    if (!pts) return;
    const [a, b] = [pts[0], pts[pts.length - 1]];
    pts = null;
    knife.parentNode.classList.add('fade');
    const r = wrap.getBoundingClientRect();
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (len > r.width * 0.35 && segHitsRect(a[0], a[1], b[0], b[1], r)) return doCut(a[0], a[1], b[0], b[1]);
    const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    if (len < 12 && inside && ++taps >= 2) return doCut(e.clientX, r.top, e.clientX + 1, r.bottom);
    scene.classList.remove('nudge');
    void scene.offsetWidth;
    scene.classList.add('nudge');
  };
  scene.addEventListener('pointerup', end);
  scene.addEventListener('pointercancel', () => (pts = null));

  register('w1-cake', {
    enter() {
      reset();
      paint();
      clearInterval(flick);
      flick = setInterval(() => {
        frame++;
        paint();
      }, 170);
    },
    leave() {
      clearInterval(flick);
      stopRain?.();
      stopRain = null;
    },
    back: prevStep('w1-cake'),
  });
}

/* ---------- 7. beautiful memories (swipe cards) ---------- */
{
  const scene = $('#w1-memories');
  const stack = $('.stack', scene);
  const cap = $('.mem-cap', scene);
  const next = $('.next', scene);
  const ROT = [-3, 5, -6, 4];
  const cards = PHOTOS.map((p, i) => {
    const c = document.createElement('div');
    c.className = 'card';
    c.innerHTML = `<img src="${p.src}" alt="Photo ${i + 1} of Suhana" draggable="false" style="object-position:${p.pos}">`;
    stack.append(c);
    return c;
  });
  let order = cards.map((_, i) => i), drag = null, swipes = 0, showTimer = 0;

  function layout() {
    order.forEach((ci, k) => {
      const c = cards[ci];
      c.style.zIndex = 10 - k;
      c.style.transform = `translateY(${k * 7}px) rotate(${ROT[k]}deg) scale(${1 - k * 0.035})`;
      c.style.opacity = k > 2 ? 0 : 1;
    });
    cap.textContent = PHOTOS[order[0]].caption;
    cap.classList.remove('pop');
    void cap.offsetWidth;
    cap.classList.add('pop');
  }

  function fling(dir, dy = 0) {
    const c = cards[order[0]];
    c.style.transition = 'transform .42s cubic-bezier(.4,0,.8,.6), opacity .42s';
    c.style.transform = `translate(${dir * innerWidth * 0.75}px, ${dy}px) rotate(${dir * 28}deg)`;
    sfx.page();
    setTimeout(() => {
      order.push(order.shift());
      c.style.transition = '';
      layout();
    }, 400);
    if (++swipes >= 1) next.classList.add('show');
  }

  stack.addEventListener('pointerdown', (e) => {
    const c = cards[order[0]];
    if (!c.contains(e.target)) return;
    drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now(), c };
    c.style.transition = 'none';
    stack.setPointerCapture(e.pointerId);
  });
  stack.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.dx = e.clientX - drag.x;
    drag.dy = e.clientY - drag.y;
    drag.c.style.transform = `translate(${drag.dx}px, ${drag.dy}px) rotate(${drag.dx * 0.06 + ROT[0]}deg)`;
  });
  stack.addEventListener('pointerup', () => {
    if (!drag) return;
    const { dx, dy, c, t } = drag;
    drag = null;
    const v = Math.abs(dx) / Math.max(1, performance.now() - t);
    c.style.transition = '';
    if (Math.abs(dx) > stack.clientWidth * 0.3 || v > 0.6) fling(Math.sign(dx), dy);
    else if (Math.abs(dx) < 6 && Math.abs(dy) < 6) fling(-1);
    else layout();
  });
  stack.addEventListener('pointercancel', () => {
    if (!drag) return;
    drag.c.style.transition = '';
    drag = null;
    layout();
  });

  register('w1-memories', {
    enter() {
      swipes = 0;
      next.classList.remove('show');
      layout();
      clearTimeout(showTimer);
      showTimer = setTimeout(() => next.classList.add('show'), 4000);
    },
    leave() { clearTimeout(showTimer); },
    back: prevStep('w1-memories'),
  });
}

/* ---------- 8. pull the lamp, read the letter ---------- */
{
  const scene = $('#w1-lamp');
  const pull = $('.lamp__pull', scene);
  const knob = $('.lamp__knob', scene);
  const body = $('.letter__body', scene);
  const card = $('.letter__card', scene);
  const actions = $('.end-actions', scene);
  let startY = null, pulled = 0, typer = null, timer = 0, lit = false;

  function lightOn() {
    if (lit) return;
    lit = true;
    sfx.click();
    scene.classList.add('lit');
    setDark(false);
    timer = setTimeout(async () => {
      scene.classList.add('reading');
      await sleep(900);
      typer = typewriter(body, LETTER(lateLabel()), { speed: 30 });
      await typer.done;
      if (!scene.classList.contains('reading')) return;
      actions.classList.add('show');
      markSeen(1);
    }, 1300);
  }

  knob.addEventListener('pointerdown', (e) => {
    startY = e.clientY;
    pulled = 0;
    knob.setPointerCapture(e.pointerId);
    pull.classList.remove('spring');
  });
  knob.addEventListener('pointermove', (e) => {
    if (startY === null) return;
    pulled = clamp(e.clientY - startY, 0, 90);
    pull.style.setProperty('--pull', pulled + 'px');
  });
  const release = () => {
    if (startY === null) return;
    startY = null;
    pull.classList.add('spring');
    pull.style.setProperty('--pull', '0px');
    if (pulled > 22 || pulled < 5) lightOn();
  };
  knob.addEventListener('pointerup', release);
  knob.addEventListener('pointercancel', release);
  knob.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && lightOn());
  card.addEventListener('click', () => typer?.skip());

  $$('[data-act]', scene).forEach((b) =>
    b.addEventListener('click', () => {
      const a = b.dataset.act;
      if (a === 'again') go('w1-touch');
      else if (a === 'way2') go('w2-count');
      else go('landing');
    })
  );

  register('w1-lamp', {
    enter() {
      lit = false;
      scene.classList.remove('lit', 'reading');
      actions.classList.remove('show');
      body.innerHTML = '';
      setDark(true);
    },
    leave() {
      clearTimeout(timer);
      typer?.cancel();
      typer = null;
      scene.classList.remove('reading');
    },
    back: prevStep('w1-lamp'),
  });
}
