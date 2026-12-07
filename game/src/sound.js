// Tiny synthesized WebAudio: UI clicks, pickups, chimes, a cat, and optional sea wash.
// Everything is generated — no audio files, no network.
let ctx = null, master = null, seaGain = null;
export let muted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  // Sea ambience: looped filtered noise, slowly breathing.
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0); let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420;
  seaGain = ctx.createGain(); seaGain.gain.value = 0.05;
  const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
  lfo.frequency.value = 0.09; lfoG.gain.value = 0.025;
  lfo.connect(lfoG); lfoG.connect(seaGain.gain);
  src.connect(filt); filt.connect(seaGain); seaGain.connect(master);
  src.start(); lfo.start();
  return true;
}
export function pokeAudio() { ensure(); }
export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
function tone(freq, t0, dur, type = 'sine', vol = 0.22, slideTo = null) {
  if (!ensure()) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
export const sfx = {
  click() { tone(660, 0, 0.07, 'triangle', 0.12); },
  step() { tone(140 + Math.random() * 40, 0, 0.05, 'sine', 0.03); },
  pickup() { tone(523, 0, 0.12, 'triangle', 0.18); tone(784, 0.09, 0.16, 'triangle', 0.18); },
  unlock() { tone(392, 0, 0.1, 'square', 0.07); tone(587, 0.1, 0.18, 'triangle', 0.16); },
  meow() { tone(720, 0, 0.32, 'sawtooth', 0.05, 980); tone(980, 0.3, 0.25, 'sawtooth', 0.04, 620); },
  crank() { tone(98, 0, 0.2, 'square', 0.08, 73); tone(196, 0.12, 0.15, 'triangle', 0.1); },
  deny() { tone(220, 0, 0.14, 'triangle', 0.12, 185); },
  chime() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.5, 'sine', 0.16)); },
  whoosh() { tone(300, 0, 0.4, 'sine', 0.05, 520); },
};
