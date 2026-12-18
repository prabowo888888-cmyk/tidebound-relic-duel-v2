// Tiny WebAudio blips generated in code: no audio files, nothing fetched.

let ctx = null;
function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.12) {
  const a = ensureAudio(); if (!a) return;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + at + dur);
  osc.connect(g).connect(a.destination);
  osc.start(a.currentTime + at); osc.stop(a.currentTime + at + dur + 0.02);
}

export const playCardSound = () => { tone(520, 0, 0.12, "triangle"); tone(780, 0.07, 0.14, "triangle"); };
export const clashSound = () => { tone(140, 0, 0.22, "sawtooth", 0.08); tone(90, 0.05, 0.28, "square", 0.06); };
export const hurtSound = () => tone(220, 0, 0.25, "sawtooth", 0.09);
export const winFanfare = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.3, "triangle", 0.14));
export const loseDirge = () => [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.18, 0.34, "sine", 0.12));
export const selectSound = () => tone(660, 0, 0.07, "sine", 0.06);
