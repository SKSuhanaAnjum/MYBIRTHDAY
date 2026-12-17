import { $, $$, go, back, register, rnd, seen } from './core.js';
import { startMusic, toggleMusic } from './music.js';
import { warmFlowers } from './fx.js';
import { lateLabel, PHOTOS, CAT_GIF } from './content.js';
import './way1.js';
import './way2.js';

const late = lateLabel();
$$('.js-late').forEach((el) => (el.textContent = late));

// falling petals on the landing page
const petals = $('.petals');
for (let i = 0; i < 16; i++) {
  const p = document.createElement('i');
  p.className = 'petal';
  p.style.left = rnd(-5, 100) + '%';
  p.style.setProperty('--s', rnd(10, 22).toFixed(0) + 'px');
  p.style.setProperty('--x', rnd(-80, 80).toFixed(0) + 'px');
  p.style.setProperty('--d', rnd(9, 17).toFixed(1) + 's');
  p.style.setProperty('--dl', (-rnd(0, 17)).toFixed(1) + 's');
  petals.append(p);
}

function paintSeen() {
  $$('.way').forEach((w) => w.classList.toggle('seen', seen(w.dataset.way)));
}
register('landing', { enter: paintSeen });
paintSeen();

const START = { 1: 'w1-touch', 2: 'w2-count' };
$$('.way').forEach((b) =>
  b.addEventListener('click', () => {
    startMusic();
    go(START[b.dataset.way]);
  })
);

$('.back-btn').addEventListener('click', back);
$('.music-btn').addEventListener('click', toggleMusic);

// Direct links: …/#blossom opens Way 01, …/#stars opens Way 02.
// A tap is still needed first so the music is allowed to play.
const direct = { blossom: 'w1-touch', stars: 'w2-count' }[location.hash.slice(1)];
if (direct) {
  const gate = $('.gate');
  gate.hidden = false;
  gate.addEventListener('click', () => {
    gate.hidden = true;
    startMusic();
    go(direct);
  }, { once: true });
}

// Warm things up while she reads the landing page.
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 600));
idle(() => {
  [...PHOTOS.map((p) => p.src), CAT_GIF].forEach((src) => (new Image().src = src));
  warmFlowers();
});
