// Twin Harbor Market — tiny WebAudio sound effects, all synthesized in code.
let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  get muted() { return muted; },
  toggleMute() { muted = !muted; return muted; },
  found() { tone(880, 0, 0.16, "sine", 0.18); tone(1318, 0.09, 0.24, "sine", 0.18); },
  wrong() { tone(196, 0, 0.22, "square", 0.07); tone(147, 0.05, 0.26, "square", 0.07); },
  hint() { tone(1568, 0, 0.14, "triangle", 0.14); tone(2093, 0.1, 0.2, "triangle", 0.12); },
  click() { tone(660, 0, 0.07, "triangle", 0.1); },
  win() {
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3, "triangle", 0.16));
  },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.32, "triangle", 0.14)); },
};
