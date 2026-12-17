// Scene switching and small helpers shared by both ways.

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const rnd = (a, b) => a + Math.random() * (b - a);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const TAU = Math.PI * 2;
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const hooks = {};
let current = 'landing';

const DARK = new Set(['w2-count', 'w2-stars']);
const WAY2 = new Set(['w2-count', 'w2-stars']);

export function register(id, h) {
  hooks[id] = h;
}

export function currentScene() {
  return current;
}

export function go(id, { instant = false } = {}) {
  if (id === current) return;
  const prev = current;
  const prevEl = document.getElementById(prev);
  const el = document.getElementById(id);
  hooks[prev]?.leave?.(id);
  if (instant) {
    prevEl.classList.add('instant');
    el.classList.add('instant');
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        prevEl.classList.remove('instant');
        el.classList.remove('instant');
      })
    );
  }
  prevEl.classList.remove('is-active');
  el.classList.add('is-active');
  current = id;
  document.body.dataset.scene = id;
  setDark(DARK.has(id));
  const back = $('.back-btn');
  back.textContent = WAY2.has(id) ? '⌂' : '‹';
  back.setAttribute('aria-label', WAY2.has(id) ? 'Home' : 'Back');
  hooks[id]?.enter?.(prev);
}

export function back() {
  const h = hooks[current];
  if (h?.back) h.back();
  else go('landing');
}

export function setDark(on) {
  document.body.toggleAttribute('data-dark', !!on);
}

export function markSeen(n) {
  try { localStorage.setItem('suhana-seen-' + n, '1'); } catch {}
}
export function seen(n) {
  try { return localStorage.getItem('suhana-seen-' + n) === '1'; } catch { return false; }
}

// Types paragraphs into `box` one character at a time. Returns a controller
// with .skip() (finish instantly) and .cancel(); .done resolves when finished.
export function typewriter(box, paragraphs, { speed = 32, scroll = true } = {}) {
  let skipping = false, cancelled = false;
  const caret = document.createElement('span');
  caret.className = 'caret';
  box.innerHTML = '';
  const done = (async () => {
    for (let i = 0; i < paragraphs.length; i++) {
      if (cancelled) return;
      const p = document.createElement('p');
      box.append(p);
      const chars = Array.from(paragraphs[i]);
      let s = '';
      for (const ch of chars) {
        if (cancelled) return;
        if (skipping) break;
        s += ch;
        p.textContent = s;
        p.append(caret);
        if (scroll) box.scrollTop = box.scrollHeight;
        await sleep(/[.,!?…]/.test(ch) ? speed * 5 : speed + Math.random() * speed * 0.6);
      }
      if (skipping) {
        p.textContent = paragraphs[i];
        for (const rest of paragraphs.slice(i + 1)) {
          const q = document.createElement('p');
          q.textContent = rest;
          box.append(q);
        }
        break;
      }
      p.append(caret);
      await sleep(speed * 8);
    }
    caret.remove();
    if (scroll && skipping) box.scrollTop = 0;
  })();
  return {
    done,
    skip() { skipping = true; },
    cancel() { cancelled = true; caret.remove(); },
  };
}
