/** Procedural Web Audio SFX. No external assets. */
let ctx = null;
let muted = false;

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone({ freq = 440, endFreq = freq, dur = 0.15, type = 'sine', gain = 0.08, attack = 0.01, release = 0.08, pan = 0 }) {
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  const p = c.createStereoPanner ? c.createStereoPanner() : null;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  if (p) { p.pan.value = pan; g.connect(p); p.connect(c.destination); }
  else { g.connect(c.destination); }
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise({ dur = 0.2, gain = 0.06, highpass = 400, lowpass = 6000 }) {
  const c = ensure();
  if (!c) return;
  const t0 = c.currentTime;
  const bufferSize = Math.floor(c.sampleRate * dur);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  const g = c.createGain();
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = highpass;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = lowpass;
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(c.destination);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

export const SFX = {
  play() { tone({ freq: 520, endFreq: 780, dur: 0.12, type: 'triangle', gain: 0.07 }); tone({ freq: 260, endFreq: 520, dur: 0.08, type: 'sine', gain: 0.04 }); },
  kindle() { tone({ freq: 660, endFreq: 1320, dur: 0.18, type: 'triangle', gain: 0.08 }); noise({ dur: 0.15, gain: 0.04, highpass: 1200, lowpass: 8000 }); },
  hit() { noise({ dur: 0.12, gain: 0.09, highpass: 200, lowpass: 2500 }); tone({ freq: 120, endFreq: 60, dur: 0.12, type: 'sawtooth', gain: 0.05 }); },
  ward() { tone({ freq: 420, endFreq: 620, dur: 0.2, type: 'sine', gain: 0.06 }); tone({ freq: 840, endFreq: 1040, dur: 0.12, type: 'triangle', gain: 0.03 }); },
  heal() { tone({ freq: 440, endFreq: 880, dur: 0.16, type: 'sine', gain: 0.06 }); tone({ freq: 660, endFreq: 990, dur: 0.2, type: 'sine', gain: 0.04 }); },
  draw() { tone({ freq: 300, endFreq: 500, dur: 0.08, type: 'triangle', gain: 0.04 }); },
  crown() { [440, 554, 659, 880].forEach((f, i) => setTimeout(() => tone({ freq: f, endFreq: f * 1.5, dur: 0.25, type: 'triangle', gain: 0.06 }), i * 70)); noise({ dur: 0.3, gain: 0.05, highpass: 800 }); },
  turn() { tone({ freq: 280, endFreq: 360, dur: 0.09, type: 'sine', gain: 0.04 }); },
  error() { tone({ freq: 180, endFreq: 120, dur: 0.12, type: 'square', gain: 0.04 }); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone({ freq: f, endFreq: f * 1.02, dur: 0.35, type: 'triangle', gain: 0.07 }), i * 120)); },
  defeat() { [330, 262, 196, 131].forEach((f, i) => setTimeout(() => tone({ freq: f, endFreq: f * 0.8, dur: 0.35, type: 'sawtooth', gain: 0.05 }), i * 140)); },
};

export function toggleMute() {
  muted = !muted;
  if (ctx && muted) { ctx.suspend().catch(() => {}); }
  if (ctx && !muted) { ctx.resume().catch(() => {}); }
  return muted;
}

export function isMuted() { return muted; }
export function unlockAudio() { ensure(); }
