// Taman Musim — tiny synthesized sounds (WebAudio, no audio files).
// Each effect is a short oscillator blip; nothing is loaded over the network.

function tone(ctx, freq, dur, type, vol, when = 0) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, ctx.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + when);
  osc.stop(ctx.currentTime + when + dur + 0.02);
}

export function createSound(state) {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function play(fn) {
    if (state.muted) return;
    const c = ensure();
    if (c) fn(c);
  }
  return {
    click() { play((c) => tone(c, 660, 0.06, 'triangle', 0.12)); },
    dig() { play((c) => { tone(c, 180, 0.09, 'square', 0.1); tone(c, 120, 0.1, 'square', 0.08, 0.05); }); },
    plant() { play((c) => { tone(c, 520, 0.08, 'sine', 0.14); tone(c, 780, 0.1, 'sine', 0.12, 0.07); }); },
    water() { play((c) => { tone(c, 900, 0.12, 'sine', 0.08); tone(c, 700, 0.14, 'sine', 0.07, 0.06); tone(c, 1100, 0.1, 'sine', 0.05, 0.12); }); },
    harvest() { play((c) => { tone(c, 880, 0.09, 'triangle', 0.14); tone(c, 1174, 0.09, 'triangle', 0.14, 0.08); tone(c, 1568, 0.14, 'triangle', 0.12, 0.16); }); },
    buy() { play((c) => { tone(c, 740, 0.07, 'triangle', 0.12); tone(c, 988, 0.1, 'triangle', 0.12, 0.06); }); },
    day() { play((c) => { tone(c, 523, 0.1, 'sine', 0.12); tone(c, 659, 0.1, 'sine', 0.12, 0.09); tone(c, 784, 0.16, 'sine', 0.12, 0.18); }); },
    win() { play((c) => { [523, 659, 784, 1046].forEach((f, i) => tone(c, f, 0.16, 'triangle', 0.13, i * 0.12)); }); },
  };
}
