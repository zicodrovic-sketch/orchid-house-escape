// Synthesized WebAudio for The Orchid House: clicks, dial ticks, keypad beeps,
// unlock clunks, a wrong-code buzz, rain on glass, and the dawn win chime.
// No audio files, no network. Everything is oscillators + filtered noise.
let ctx = null;
let rainNodes = null;
export let muted = false;

export function setMuted(value) {
  muted = value;
  if (rainNodes) rainNodes.gain.gain.value = muted ? 0 : 0.045;
  return muted;
}

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startRain();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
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

function noiseBurst(dur, filterFreq, gain = 0.15, type = 'lowpass', delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

function startRain() {
  // Looping filtered noise = rain drumming softly on the glasshouse panes.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.03 * white) / 1.03; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 1400; filter.Q.value = 0.4;
  const gain = ctx.createGain(); gain.gain.value = muted ? 0 : 0.045;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
  rainNodes = { src, gain };
}

export const sfx = {
  click() { tone(880, 0.05, 'triangle', 0.06); },
  softClick() { tone(520, 0.06, 'sine', 0.05); },
  pickup() { tone(660, 0.09, 'triangle', 0.1); tone(990, 0.12, 'triangle', 0.1, null, 0.07); },
  dialTick() { noiseBurst(0.03, 3200, 0.08, 'highpass'); tone(1500, 0.03, 'square', 0.02); },
  keypadBeep(digit = 5) { tone(620 + digit * 45, 0.09, 'sine', 0.09); },
  buzz() { tone(140, 0.32, 'sawtooth', 0.1, 110); tone(147, 0.32, 'square', 0.05, 116); },
  clunk() { noiseBurst(0.14, 420, 0.28); tone(95, 0.22, 'sine', 0.22, 55); tone(240, 0.08, 'triangle', 0.08, null, 0.03); },
  chainRattle() { for (let i = 0; i < 5; i++) noiseBurst(0.04, 5200, 0.07, 'highpass', i * 0.055); },
  drawerSlide() { noiseBurst(0.35, 700, 0.1, 'bandpass'); },
  potScrape() { noiseBurst(0.3, 500, 0.12, 'bandpass'); },
  uvHum() { tone(1180, 0.18, 'sine', 0.035, 1560); },
  catPurr() { for (let i = 0; i < 6; i++) tone(72, 0.09, 'sine', 0.05, 64, i * 0.11); },
  doorCreak() { tone(180, 0.9, 'sawtooth', 0.045, 320); noiseBurst(0.8, 900, 0.04, 'bandpass'); },
  winChime() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.55, 'triangle', 0.11, null, i * 0.14)); },
};
