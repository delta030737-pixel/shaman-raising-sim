/* Core utilities: namespace, seeded RNG, event bus, helpers. No DOM access. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  // Mulberry32 — small, fast, seedable. State is a single uint32 so it can be saved.
  function RNG(seed) {
    this.state = (seed >>> 0) || 1;
  }
  RNG.prototype.next = function () {
    let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  RNG.prototype.chance = function (p) { return this.next() < p; };
  RNG.prototype.int = function (a, b) { return a + Math.floor(this.next() * (b - a + 1)); };
  RNG.prototype.pick = function (arr) { return arr[Math.floor(this.next() * arr.length)]; };
  RNG.prototype.weighted = function (items, wf) {
    const ws = items.map(wf);
    const total = ws.reduce((s, w) => s + w, 0);
    if (total <= 0) return null;
    let r = this.next() * total;
    for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  };

  function Bus() { this.h = {}; }
  Bus.prototype.on = function (ev, fn) { (this.h[ev] = this.h[ev] || []).push(fn); return () => this.off(ev, fn); };
  Bus.prototype.off = function (ev, fn) { this.h[ev] = (this.h[ev] || []).filter((f) => f !== fn); };
  Bus.prototype.emit = function (ev, data) {
    (this.h[ev] || []).slice().forEach((f) => { try { f(data); } catch (e) { console.error('[bus]', ev, e); } });
    (this.h['*'] || []).slice().forEach((f) => { try { f(ev, data); } catch (e) { console.error(e); } });
  };

  const U = {
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    deepClone: (o) => JSON.parse(JSON.stringify(o)),
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    // Template fill: "{name}" -> vars.name
    fill: (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m)),
    sum: (o) => Object.values(o).reduce((s, v) => s + v, 0),
    // Simple string hash (FNV-1a) used for save checksums.
    hash: (str) => {
      let h = 0x811c9dc5;
      for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193); }
      return (h >>> 0).toString(16);
    },
    now: () => Date.now(),
  };

  SRS.RNG = RNG;
  SRS.Bus = Bus;
  SRS.U = U;
})(typeof window !== 'undefined' ? window : globalThis);
