/* AudioManager: synthesized sound effects and a soft pentatonic music loop (Web Audio, no files). */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  function AudioManager(settings) {
    this.settings = settings;
    this.ctx = null; this.master = null; this.musicGain = null; this.musicTimer = null; this.step = 0; this.mood = 'morning';
  }
  const A = AudioManager.prototype;
  A.ensure = function () {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return true; }
    try {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.16; this.musicGain.connect(this.master);
      return true;
    } catch (e) { return false; }
  };
  A.tone = function (freq, t0, dur, type, vol, dest) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || this.master);
    o.start(t0); o.stop(t0 + dur + 0.02);
  };
  const SFX = {
    click: [[660, 0, 0.05, 'square', 0.08]],
    good: [[523, 0, 0.09, 'square', 0.12], [659, 0.07, 0.09, 'square', 0.12], [784, 0.14, 0.14, 'square', 0.12]],
    coin: [[988, 0, 0.06, 'square', 0.1], [1319, 0.06, 0.12, 'square', 0.1]],
    sleep: [[392, 0, 0.3, 'triangle', 0.15], [330, 0.25, 0.4, 'triangle', 0.15]],
    bad: [[300, 0, 0.12, 'sawtooth', 0.1], [220, 0.1, 0.2, 'sawtooth', 0.1]],
    page: [[880, 0, 0.03, 'triangle', 0.08], [1100, 0.03, 0.04, 'triangle', 0.06]],
    bell: [[1047, 0, 0.6, 'sine', 0.18], [1568, 0, 0.5, 'sine', 0.06]],
    unlock: [[523, 0, 0.1, 'triangle', 0.15], [784, 0.1, 0.1, 'triangle', 0.15], [1047, 0.2, 0.3, 'triangle', 0.15]],
    stamp: [[140, 0, 0.12, 'square', 0.25], [90, 0.03, 0.15, 'triangle', 0.25]],
    boop: [[520, 0, 0.06, 'triangle', 0.14], [780, 0.05, 0.08, 'triangle', 0.12]],
    blip: [[740, 0, 0.03, 'square', 0.035]],
    type: [[600, 0, 0.025, 'square', 0.03]],
    typeSoft: [[520, 0, 0.04, 'triangle', 0.045]],
    typeHard: [[260, 0, 0.03, 'sawtooth', 0.035], [520, 0, 0.02, 'square', 0.015]],
    step: [[120, 0, 0.05, 'triangle', 0.12]],
    chime: [[784, 0, 0.25, 'sine', 0.14], [988, 0.12, 0.3, 'sine', 0.12], [1175, 0.24, 0.45, 'sine', 0.1]],
    fanfare: [[523, 0, 0.12, 'square', 0.12], [659, 0.1, 0.12, 'square', 0.12], [784, 0.2, 0.12, 'square', 0.12], [1047, 0.3, 0.4, 'square', 0.13], [784, 0.3, 0.4, 'triangle', 0.1]],
    whoosh: [[300, 0, 0.12, 'triangle', 0.05], [500, 0.04, 0.1, 'triangle', 0.04]],
    close: [[500, 0, 0.06, 'triangle', 0.05], [330, 0.04, 0.08, 'triangle', 0.04]],
    hover: [[1200, 0, 0.02, 'sine', 0.025]],
    tick: [[1500, 0, 0.015, 'square', 0.02]],
    deny: [[200, 0, 0.08, 'square', 0.09], [160, 0.08, 0.1, 'square', 0.09]],
    success: [[659, 0, 0.1, 'square', 0.12], [988, 0.1, 0.22, 'square', 0.12]],
  };
  // Light-weight rate limit so rapid sounds (typing, hover) never pile up.
  const RATE = { blip: 60, type: 40, typeSoft: 55, typeHard: 40, hover: 70, tick: 40, step: 90 };
  A.sfx = function (name, pitch) {
    if (!this.settings.sfx || !this.ensure()) return;
    const now = performance.now();
    this.lastAt = this.lastAt || {};
    if (RATE[name] && now - (this.lastAt[name] || 0) < RATE[name]) return;
    this.lastAt[name] = now;
    const t = this.ctx.currentTime;
    // small random detune keeps repeated sounds from feeling mechanical
    const k = (pitch || 1) * (1 + (Math.random() - 0.5) * 0.06);
    (SFX[name] || SFX.click).forEach(([f, d, dur, type, v]) => this.tone(f * k, t + d, dur, type, v));
  };
  // Thai-flavoured pentatonic loop; darker scale in the evening.
  const SCALES = { morning: [523, 587, 659, 784, 880], afternoon: [494, 554, 659, 740, 831], evening: [392, 440, 523, 587, 659] };
  const PATTERN = [0, 2, 4, 3, 2, -1, 1, 2, 0, -1, 4, 3, 1, 2, 0, -1];
  A.setMood = function (m) { this.mood = m; };
  A.startMusic = function () {
    if (!this.settings.music || this.musicTimer || !this.ensure()) return;
    const tick = () => {
      const sc = SCALES[this.mood] || SCALES.morning, n = PATTERN[this.step % PATTERN.length];
      const t = this.ctx.currentTime + 0.02;
      if (n >= 0) this.tone(sc[n], t, 0.55, 'triangle', 0.22, this.musicGain);
      if (this.step % 4 === 0) this.tone(sc[0] / 2, t, 1.2, 'sine', 0.2, this.musicGain);
      this.step++;
    };
    this.musicTimer = setInterval(tick, 420);
  };
  A.stopMusic = function () { clearInterval(this.musicTimer); this.musicTimer = null; };
  A.apply = function () { if (this.settings.music) this.startMusic(); else this.stopMusic(); };

  SRS.AudioManager = AudioManager;
})(typeof window !== 'undefined' ? window : globalThis);
