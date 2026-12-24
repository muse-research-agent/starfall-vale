// Tiny WebAudio synth: chimes, swings and shrine bells. No audio files.

let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  shard() { tone(880, 0.18, 'sine', 0.14); tone(1320, 0.28, 'sine', 0.12, null, 0.08); },
  swing() { tone(420, 0.12, 'triangle', 0.08, 140); },
  hit() { tone(180, 0.14, 'square', 0.07, 90); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.08, 110); },
  shrine() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'sine', 0.13, null, i * 0.13)); },
  level() { [392, 523, 659].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, null, i * 0.1)); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.7, 'sine', 0.14, null, i * 0.16)); },
  talk() { tone(660, 0.08, 'sine', 0.06); },
  mount() { tone(330, 0.16, 'triangle', 0.1, 440); },
};
