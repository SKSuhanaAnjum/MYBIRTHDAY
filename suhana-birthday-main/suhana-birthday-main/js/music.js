// A soft music-box "Happy Birthday" played with the Web Audio API (no audio files),
// plus a few tiny sound effects. Starts on the first tap, as browsers require.

const KEY = 'suhana-music';
let enabled = (() => { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } })();
let ac = null, bus = null, fxBus = null, timer = null, nextT = 0, idx = 0;
const btn = document.querySelector('.music-btn');

const midi = (n) => 440 * 2 ** ((n - 69) / 12);
const N = { F2: 41, G2: 43, C3: 48, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76, F5: 77, G5: 79 };

// [melody note, beats, optional bass note]
const SONG = [
  ['G4', 0.75], ['G4', 0.25], ['A4', 1, 'C3'], ['G4', 1], ['C5', 1], ['B4', 2, 'G2'],
  ['G4', 0.75], ['G4', 0.25], ['A4', 1, 'G2'], ['G4', 1], ['D5', 1], ['C5', 2, 'C3'],
  ['G4', 0.75], ['G4', 0.25], ['G5', 1, 'C3'], ['E5', 1], ['C5', 1], ['B4', 1, 'F2'], ['A4', 2],
  ['F5', 0.75], ['F5', 0.25], ['E5', 1, 'C3'], ['C5', 1], ['D5', 1, 'G2'], ['C5', 2.5, 'C3'],
  [null, 3.5],
];
const BEAT = 60 / 96;

function init() {
  if (ac) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ac = new AC();
  bus = ac.createGain();
  bus.gain.value = 0;
  fxBus = ac.createGain();
  fxBus.gain.value = enabled ? 0.8 : 0;
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 4200;
  const dly = ac.createDelay(1);
  dly.delayTime.value = 0.34;
  const fb = ac.createGain();
  fb.gain.value = 0.27;
  const wet = ac.createGain();
  wet.gain.value = 0.2;
  bus.connect(lp);
  fxBus.connect(lp);
  lp.connect(ac.destination);
  lp.connect(dly);
  dly.connect(fb);
  fb.connect(dly);
  dly.connect(wet);
  wet.connect(ac.destination);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ac.suspend();
    else ac.resume();
  });
  return true;
}

function tone(f, t, vel = 1, dur = 1.6, dest = bus) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.24 * vel, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(dest);
  for (const [m, type, a] of [[1, 'sine', 1], [2, 'sine', 0.28], [3, 'triangle', 0.06], [4.2, 'sine', 0.035]]) {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.value = f * m;
    const og = ac.createGain();
    og.gain.value = a;
    o.connect(og);
    og.connect(g);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
}

function schedule() {
  while (nextT < ac.currentTime + 0.3) {
    const [n, beats, bass] = SONG[idx];
    if (n) tone(midi(N[n]), nextT, 1, 1.7);
    if (bass) tone(midi(N[bass]), nextT, 0.5, 2.4);
    nextT += beats * BEAT;
    idx = (idx + 1) % SONG.length;
  }
}

function paint() {
  if (!btn) return;
  btn.classList.toggle('off', !enabled);
  btn.setAttribute('aria-pressed', String(enabled));
}
paint();

export function startMusic() {
  if (!init()) return;
  ac.resume();
  if (!timer) {
    nextT = ac.currentTime + 0.2;
    idx = 0;
    timer = setInterval(schedule, 80);
  }
  bus.gain.setTargetAtTime(enabled ? 0.75 : 0, ac.currentTime, 0.4);
}

export function toggleMusic() {
  enabled = !enabled;
  try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch {}
  paint();
  if (!ac) return startMusic();
  ac.resume();
  bus.gain.setTargetAtTime(enabled ? 0.75 : 0, ac.currentTime, 0.25);
  fxBus.gain.setTargetAtTime(enabled ? 0.8 : 0, ac.currentTime, 0.05);
}

function blip(f0, f1, dur, vol, type = 'sine') {
  if (!ac || !enabled) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(fxBus);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  tick: () => blip(1400, 1100, 0.06, 0.08),
  pop: () => blip(700, 140, 0.18, 0.2),
  click: () => blip(260, 90, 0.12, 0.25, 'triangle'),
  page: () => blip(500, 260, 0.22, 0.05, 'triangle'),
  wrong: () => blip(240, 160, 0.25, 0.12, 'triangle'),
  chime() {
    if (!ac || !enabled) return;
    [84, 88, 91, 96].forEach((n, i) => tone(midi(n), ac.currentTime + i * 0.08, 0.5, 1.4, fxBus));
  },
};
