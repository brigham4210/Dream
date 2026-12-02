/* Sound for the den, made in the browser with Web Audio: nothing is recorded and no files are loaded (the record player
   plays your own music; see turntable.js). makeDenSound() returns { click(), thump(), slide(), blip(on), context() }.
   The audio context is only created on the first sound, after a click. */
window.makeDenSound = function () {
  let ctx = null, out = null, noiseBuf = null;
  function start() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(comp); comp.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const noise = c => { if (!noiseBuf) { const n = c.sampleRate * 2; noiseBuf = c.createBuffer(1, n, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; };
  const env = (c, t, gain, decay, attack = 0.001) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + decay); g.connect(out); return g; };
  function burst(c, t, { type = 'highpass', f = 1000, q = 0.7, gain = 0.5, decay = 0.2, attack = 0.001 }) {
    const s = c.createBufferSource(), fl = c.createBiquadFilter(); s.buffer = noise(c); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    s.connect(fl); fl.connect(env(c, t, gain, decay, attack)); s.start(t, Math.random() * 1.5); s.stop(t + decay + 0.05);
  }
  function tone(c, t, { f0, f1 = f0, gain, decay, sweep = 0.1, type = 'sine' }) {
    const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + sweep);
    o.connect(env(c, t, gain, decay, 0.002)); o.start(t); o.stop(t + decay + 0.05);
  }
  return {
    // the audio context and the bus everything plays into, for the record player
    context() { const c = start(); return { ctx: c, out }; },
    // a switch or a latch
    click() { const c = start(), t = c.currentTime; burst(c, t, { f: 3500, gain: 0.25, decay: 0.025 }); tone(c, t, { f0: 1900, gain: 0.05, decay: 0.03 }); },
    // a hand pressing into a cushion
    thump() { const c = start(), t = c.currentTime; burst(c, t, { type: 'lowpass', f: 380, gain: 0.5, decay: 0.22, attack: 0.03 }); tone(c, t, { f0: 95, f1: 55, gain: 0.18, decay: 0.18 }); },
    // a book sliding along a shelf
    slide() { const c = start(), t = c.currentTime; burst(c, t, { type: 'bandpass', f: 1300, q: 1.2, gain: 0.35, decay: 0.24, attack: 0.06 }); },
    // the TV waking up or going to sleep
    blip(on) { const c = start(), t = c.currentTime; tone(c, t, { f0: on ? 660 : 990, f1: on ? 990 : 660, gain: 0.07, decay: 0.22, sweep: 0.16 }); },
  };
};
