/* GameManager: owns run + system state and wires every manager together. DOM-free (testable in Node). */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;

  function Game(storage) {
    this.bus = new SRS.Bus();
    this.saves = new SRS.SaveManager(storage || SRS.makeStorage(null));
    const ls = this.saves.loadSystem();
    this.sys = ls.sys;
    this.notices = [ls.error, ls.warning].filter(Boolean);
    this.run = null;
    this.autosaveEnabled = true;

    this.energy = new SRS.EnergyManager(this);
    this.stats = new SRS.StatManager(this);
    this.time = new SRS.TimeManager(this);
    this.actions = new SRS.ActionManager(this);
    this.character = new SRS.CharacterManager(this);
    this.events = new SRS.EventManager(this);
    this.npcs = new SRS.NPCManager(this);
    this.quests = new SRS.QuestManager(this);
    this.inventory = new SRS.InventoryManager(this);
    this.shop = new SRS.ShopManager(this);
    this.decor = new SRS.DecorManager(this);
    this.collection = new SRS.CollectionManager(this);
    this.reports = new SRS.ReportManager(this);
    this.endings = new SRS.EndingManager(this);
  }
  const P = Game.prototype;

  P.rng = function () { return new SRS.RNG(this.run ? this.run.rng : 1); };
  P.saveRng = function (rng) { if (this.run) this.run.rng = rng.state; };
  P.blocked = function () { return !!(this.run && this.run.queue.length); };

  P.newRun = function (opts) {
    opts = opts || {};
    const run = SRS.State.newRun(opts);
    this.run = run;
    const ks = run.keepsake && SRS.KEEPSAKES[run.keepsake];
    if (ks && ks.startCoins) run.coins += ks.startCoins;
    if (ks && ks.startStats) C().stats.keys.forEach((k) => (run.stats[k] = ks.startStats));
    this.sys.runsStarted++;
    // Day 1: narrative introduction
    ['intro_1', 'intro_2', 'intro_3', 'intro_4', 'intro_5', 'intro_6'].forEach((id) => this.events.enqueue({ type: 'event', id }));
    this.events.enqueue({ type: 'eat' });
    this.npcs.meet('mali');
    this.saveSystem();
    this.autosave();
    this.bus.emit('run', { run });
    return run;
  };
  P.loadRun = function (key) {
    const res = this.saves.loadRun(key);
    if (res.run) {
      this.run = res.run;
      // Inactivity: noticed by the character (high Empathy reacts with concern)
      const away = Date.now() - (res.run.lastPlayed || Date.now());
      this.awayMs = away;
      this.bus.emit('run', { run: this.run, loaded: true });
    }
    return res;
  };
  P.hasRun = function () { return !!this.saves.slotInfo('auto'); };

  // Morning sequence at the start of each day (after day 1).
  P.morning = function () {
    const r = this.run, ev = this.events;
    ev.enqueue({ type: 'eat' });
    if (r.day === 2) { ev.enqueue({ type: 'event', id: 'tut_day2' }); ev.enqueue({ type: 'event', id: 'tut_day2b' }); }
    const fixed = Object.values(SRS.EVENTS).find((e) => e.cat === 'fixed' && e.day === r.day);
    if (fixed) ev.enqueue({ type: 'event', id: fixed.id });
    const gift = this.decor.morningGift();
    if (gift !== null) ev.enqueue({ type: 'gift', decor: gift || null });
    ev.morningRandom();
    const fresh = this.quests.available().filter((id) => !r.flags['seenq_' + id]);
    fresh.forEach((id) => { r.flags['seenq_' + id] = true; this.npcs.meet(SRS.QUESTS[id].npc); });
    if (fresh.length) this.bus.emit('newQuests', { ids: fresh });
  };

  P.autosave = function () {
    if (!this.run || !this.autosaveEnabled) return;
    this.saves.saveRun(this.run);
    this.saveSystem();
  };
  P.saveSystem = function () { if (this.autosaveEnabled) this.saves.saveSystem(this.sys); };
  P.saveSlot = function (n) { if (!this.run) return false; return this.saves.saveRun(this.run, this.saves.slotKey(n)); };
  P.loadSlot = function (n) {
    const res = this.loadRun(this.saves.slotKey(n));
    if (res.run) this.autosave();
    return res;
  };
  P.importSave = function (text) {
    const res = this.saves.importAny(text);
    if (res.sys) {
      // Merge permanent unlocks so importing never loses collection progress.
      const s = this.sys, n = res.sys;
      ['decor', 'spirits', 'npcs', 'items', 'notes', 'keepsakes'].forEach((k) => (s[k] = [...new Set(s[k].concat(n[k]))]));
      Object.keys(n.endings).forEach((k) => { if (!s.endings[k]) s.endings[k] = n.endings[k]; });
      ['str', 'emp', 'wit', 'aff'].forEach((k) => (s.best[k] = Math.max(s.best[k] || 0, n.best[k] || 0)));
      s.runsStarted = Math.max(s.runsStarted, n.runsStarted); s.runsCompleted = Math.max(s.runsCompleted, n.runsCompleted);
      this.saveSystem();
    }
    if (res.run) { this.run = res.run; this.autosave(); this.bus.emit('run', { run: this.run, loaded: true }); }
    return res;
  };
  P.resetSystem = function () {
    const settings = this.sys.settings;
    this.sys = SRS.State.newSystem();
    this.sys.settings = settings;
    this.saveSystem();
  };

  SRS.Game = Game;
})(typeof window !== 'undefined' ? window : globalThis);
