/* SaveManager: Run Save + System Save, slots, autosave, export/import, validation, versioning. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;
  const U = SRS.U;
  const APP = 'shaman-raising-sim';
  const KEYS = { system: 'srs.system', auto: 'srs.run.auto', slot: (n) => 'srs.run.slot' + n };

  // Storage adapter: localStorage when it works, memory otherwise.
  function makeStorage(ls) {
    const mem = {};
    let ok = false;
    try { if (ls) { ls.setItem('srs.__t', '1'); ls.removeItem('srs.__t'); ok = true; } } catch (e) { ok = false; }
    return {
      persistent: ok,
      get(k) { try { return ok ? ls.getItem(k) : (k in mem ? mem[k] : null); } catch (e) { return mem[k] || null; } },
      set(k, v) { try { if (ok) ls.setItem(k, v); else mem[k] = v; return true; } catch (e) { mem[k] = v; return false; } },
      remove(k) { try { if (ok) ls.removeItem(k); else delete mem[k]; } catch (e) { delete mem[k]; } },
    };
  }

  // Migrations: from version n to n+1. (Version 1 is current; add entries here when the format changes.)
  const MIGRATE = {
    // 1: (data) => { ...; return data; },
  };

  function num(v, d, a, b) { v = Number(v); if (!isFinite(v)) v = d; return U.clamp(v, a, b); }
  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }

  const Validate = {
    run(d) {
      if (!d || typeof d !== 'object') throw new Error('Not a save object.');
      if (!d.stats || typeof d.stats !== 'object') throw new Error('Missing stats.');
      if (!isFinite(Number(d.day))) throw new Error('Missing day.');
      const cfg = C(), base = SRS.State.newRun({ seed: Number(d.seed) || 1 });
      const r = Object.assign(base, d);
      r.v = cfg.SAVE_VERSION;
      r.day = num(d.day, 1, 1, cfg.time.totalDays) | 0;
      r.period = num(d.period, 0, 0, 2) | 0;
      r.actionsLeft = num(d.actionsLeft, 3, 0, cfg.time.actionsPerPeriod) | 0;
      r.energy = num(d.energy, 50, 0, cfg.energy.max);
      r.mood = num(d.mood, 60, 0, 100);
      r.coins = num(d.coins, 0, 0, 1e7) | 0;
      r.stats = {}; cfg.stats.keys.forEach((k) => (r.stats[k] = num(d.stats[k], 0, 0, cfg.stats.cap) | 0));
      r.name = String(d.name || 'Kapingkapor').slice(0, 16); r.player = String(d.player || 'Caretaker').slice(0, 16);
      r.rng = (Number(d.rng) >>> 0) || 1;
      r.streak = obj(d.streak); if (!cfg.actions[r.streak.action]) r.streak = { action: null, count: 0 };
      r.streak.count = num(r.streak.count, 0, 0, 99) | 0;
      r.history = arr(d.history).slice(-300); r.counts = Object.assign(base.counts, obj(d.counts));
      r.inv = {}; Object.keys(obj(d.inv)).forEach((k) => { if (SRS.ITEMS[k]) r.inv[k] = num(d.inv[k], 0, 0, 999) | 0; if (!r.inv[k]) delete r.inv[k]; });
      r.gear = arr(d.gear).filter((k) => SRS.ITEMS[k] && SRS.ITEMS[k].cat === 'gear');
      r.buffs = obj(d.buffs);
      r.quests = {}; Object.keys(obj(d.quests)).forEach((k) => {
        const q = d.quests[k]; if (!SRS.QUESTS[k] || !q) return;
        r.quests[k] = { state: ['active', 'claimed'].includes(q.state) ? q.state : 'active', prog: SRS.QUESTS[k].steps.map((s, i) => num(arr(q.prog)[i], 0, 0, 99) | 0), at: q.at, doneAt: q.doneAt, notified: q.notified };
      });
      r.npc = {}; Object.keys(obj(d.npc)).forEach((k) => { if (SRS.NPCS[k]) r.npc[k] = num(d.npc[k], 0, 0, 999) | 0; });
      r.decorOwned = arr(d.decorOwned).filter((k) => SRS.DECOR[k]);
      r.placed = {}; Object.keys(obj(d.placed)).forEach((s) => { const slot = SRS.DECOR_SLOTS.find((x) => x.id === s), id = d.placed[s]; if (slot && SRS.DECOR[id] && SRS.DECOR[id].type === slot.type) r.placed[s] = id; });
      r.flags = obj(d.flags); r.seen = obj(d.seen);
      r.tiersSeen = Object.assign({ str: 0, emp: 0, wit: 0, aff: 0 }, obj(d.tiersSeen));
      r.reports = arr(d.reports); r.memory = arr(d.memory).slice(-40); r.daily = arr(d.daily).slice(-100); r.log = arr(d.log).slice(-60);
      r.queue = arr(d.queue).filter((s) => s && s.type && (s.type !== 'event' || SRS.EVENTS[s.id]) && (s.type !== 'ending' || SRS.ENDINGS[s.id]));
      if (r.keepsake && !SRS.KEEPSAKES[r.keepsake]) r.keepsake = null;
      r.ended = !!d.ended; if (r.ended && !SRS.ENDINGS[r.endingId]) r.ended = false;
      return r;
    },
    system(d) {
      if (!d || typeof d !== 'object') throw new Error('Not a system save.');
      const s = Object.assign(SRS.State.newSystem(), d);
      s.v = C().SAVE_VERSION;
      s.endings = {}; Object.keys(obj(d.endings)).forEach((k) => { if (SRS.ENDINGS[k]) s.endings[k] = Object.assign({ count: 1, bestRank: 'C' }, obj(d.endings[k])); });
      s.decor = [...new Set(arr(d.decor).filter((k) => SRS.DECOR[k]))];
      s.spirits = [...new Set(arr(d.spirits).filter((k) => SRS.SPIRITS[k]))];
      s.npcs = [...new Set(arr(d.npcs).filter((k) => SRS.NPCS[k]))];
      s.items = [...new Set(arr(d.items).filter((k) => SRS.ITEMS[k]))];
      s.notes = [...new Set(arr(d.notes).filter((k) => SRS.NOTES[k]))];
      s.keepsakes = [...new Set(arr(d.keepsakes).filter((k) => SRS.KEEPSAKES[k]))];
      s.runsStarted = num(d.runsStarted, 0, 0, 1e6) | 0; s.runsCompleted = num(d.runsCompleted, 0, 0, 1e6) | 0;
      s.best = Object.assign({ str: 0, emp: 0, wit: 0, aff: 0 }, obj(d.best));
      s.settings = Object.assign(SRS.State.newSystem().settings, obj(d.settings));
      return s;
    },
  };

  function wrap(kind, data) {
    const json = JSON.stringify(data);
    return JSON.stringify({ app: APP, kind, v: C().SAVE_VERSION, savedAt: Date.now(), sum: U.hash(json), data });
  }
  function unwrap(text, kind) {
    const env = JSON.parse(text);
    if (!env || env.app !== APP) throw new Error('This is not a Shaman Raising Sim save.');
    if (kind && env.kind !== kind) throw new Error('Wrong save type.');
    let data = env.data, v = env.v | 0;
    if (v > C().SAVE_VERSION) throw new Error('This save is from a newer version of the game.');
    while (v < C().SAVE_VERSION) { if (MIGRATE[v]) data = MIGRATE[v](data); v++; }
    const sumOk = env.sum === U.hash(JSON.stringify(env.data));
    return { data, sumOk, savedAt: env.savedAt };
  }

  // Unicode-safe base64 for save codes.
  function b64e(s) { return typeof btoa !== 'undefined' ? btoa(unescape(encodeURIComponent(s))) : Buffer.from(s, 'utf8').toString('base64'); }
  function b64d(s) { return typeof atob !== 'undefined' ? decodeURIComponent(escape(atob(s))) : Buffer.from(s, 'base64').toString('utf8'); }

  function SaveManager(storage) { this.st = storage; this.warnings = []; }
  const P = SaveManager.prototype;
  P.saveRun = function (run, key) { run.lastPlayed = Date.now(); return this.st.set(key || KEYS.auto, wrap('run', run)); };
  P.saveSystem = function (sys) { return this.st.set(KEYS.system, wrap('system', sys)); };
  P.backup = function (key, raw) { this.st.set('srs.corrupt.' + key + '.' + Date.now(), raw); };
  P.loadRun = function (key) {
    key = key || KEYS.auto;
    const raw = this.st.get(key);
    if (!raw) return { run: null };
    try {
      const u = unwrap(raw, 'run');
      const run = Validate.run(u.data);
      return { run, warning: u.sumOk ? null : 'The save file was edited or partly damaged; it was repaired as well as possible.', savedAt: u.savedAt };
    } catch (e) {
      this.backup(key, raw);
      this.st.remove(key);
      return { run: null, error: 'A damaged save was found and moved aside (' + e.message + ').' };
    }
  };
  P.loadSystem = function () {
    const raw = this.st.get(KEYS.system);
    if (!raw) return { sys: SRS.State.newSystem() };
    try {
      const u = unwrap(raw, 'system');
      return { sys: Validate.system(u.data), warning: u.sumOk ? null : 'Collection data was repaired.' };
    } catch (e) {
      this.backup('system', raw);
      return { sys: SRS.State.newSystem(), error: 'Collection data was damaged and has been reset (a backup was kept).' };
    }
  };
  P.slotKey = function (n) { return n === 'auto' ? KEYS.auto : KEYS.slot(n); };
  P.slotInfo = function (n) {
    const raw = this.st.get(this.slotKey(n));
    if (!raw) return null;
    try {
      const env = JSON.parse(raw), d = env.data;
      return { name: d.name, day: d.day, period: d.period, stats: d.stats, ended: d.ended, savedAt: env.savedAt };
    } catch (e) { return { broken: true }; }
  };
  P.deleteSlot = function (n) { this.st.remove(this.slotKey(n)); };
  P.exportCode = function (run, sys) {
    return 'SRS1:' + b64e(JSON.stringify({ app: APP, kind: 'bundle', v: C().SAVE_VERSION, at: Date.now(), run, sys }));
  };
  P.exportJSON = function (run, sys) {
    return JSON.stringify({ app: APP, kind: 'bundle', v: C().SAVE_VERSION, at: Date.now(), run, sys }, null, 1);
  };
  P.importAny = function (text) {
    text = String(text || '').trim();
    let env;
    try { env = JSON.parse(text.startsWith('SRS1:') ? b64d(text.slice(5)) : text); }
    catch (e) { throw new Error('That doesn’t look like a save code or save file.'); }
    if (!env || env.app !== APP) throw new Error('This is not a Shaman Raising Sim save.');
    if ((env.v | 0) > C().SAVE_VERSION) throw new Error('This save is from a newer version.');
    let run = env.run || null, sys = env.sys || null;
    if (env.kind === 'run') run = env.data;
    if (env.kind === 'system') sys = env.data;
    return { run: run ? Validate.run(run) : null, sys: sys ? Validate.system(sys) : null };
  };

  SRS.makeStorage = makeStorage;
  SRS.SaveManager = SaveManager;
  SRS.Validate = Validate;
  SRS.SAVE_KEYS = KEYS;
})(typeof window !== 'undefined' ? window : globalThis);
