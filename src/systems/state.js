/* State factories and the shared condition evaluator. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;

  SRS.State = {
    newRun(opts) {
      const cfg = C();
      const seed = (opts && opts.seed) || ((Date.now() ^ (Math.random() * 1e9)) >>> 0);
      const run = {
        v: cfg.SAVE_VERSION,
        id: 'run_' + seed.toString(36),
        seed, rng: seed,
        name: (opts && opts.name) || 'Kapingkapor',
        player: (opts && opts.player) || 'Caretaker',
        keepsake: (opts && opts.keepsake) || null,
        startedAt: Date.now(), lastPlayed: Date.now(),
        day: 1, period: 0, actionsLeft: cfg.time.actionsPerPeriod,
        energy: cfg.energy.start, mood: cfg.mood.start,
        stats: Object.assign({}, cfg.stats.start),
        coins: cfg.economy.startCoins,
        streak: { action: null, count: 0 },
        lastAction: null,
        history: [], counts: { exercise: 0, read: 0, town: 0, help: 0, sleep: 0, lounge: 0 },
        inv: {}, gear: [], buffs: {},
        quests: {}, npc: {},
        decorOwned: [], placed: {},
        flags: {}, seen: {},
        tiersSeen: { str: 0, emp: 0, wit: 0, aff: 0 },
        reports: [],
        talked: null, patted: null, periodEvent: null,
        memory: [],
        daily: [],
        queue: [],
        log: [],
        ended: false, endingId: null, rank: null,
      };
      return run;
    },
    newSystem() {
      return {
        v: C().SAVE_VERSION,
        endings: {},           // id -> { count, firstAt, bestRank, name }
        decor: [],             // permanently unlocked decorations
        spirits: [], npcs: [], items: [], notes: [],
        keepsakes: [],
        runsStarted: 0, runsCompleted: 0,
        best: { str: 0, emp: 0, wit: 0, aff: 0 },
        settings: { sfx: true, music: true, fast: false, shake: true, reduceFlash: false },
      };
    },
  };

  SRS.Stats = {
    tier(v) {
      const t = C().stats.tiers;
      let r = 0;
      for (let i = 0; i < t.length; i++) if (v >= t[i]) r = i;
      return r;
    },
    total(stats) { return C().stats.keys.reduce((s, k) => s + (stats[k] || 0), 0); },
    dominant(stats) {
      const ks = C().stats.keys.slice().sort((a, b) => stats[b] - stats[a]);
      return stats[ks[0]] >= 40 ? ks[0] : null;
    },
    sorted(stats) { return C().stats.keys.map((k) => ({ k, v: stats[k] })).sort((a, b) => b.v - a.v); },
  };

  const PERIODS = () => C().time.periods;

  // Shared condition checker for dialogue, events and quests.
  SRS.Cond = {
    check(run, w, extra) {
      if (!w) return true;
      const S = SRS.Stats;
      const per = PERIODS()[run.period];
      if (w.p) { const ps = Array.isArray(w.p) ? w.p : [w.p]; if (!ps.includes(per)) return false; }
      if (w.d && (run.day < w.d[0] || run.day > w.d[1])) return false;
      if (w.minDay && run.day < w.minDay) return false;
      if (w.maxDay && run.day > w.maxDay) return false;
      if (w.tier) for (const k in w.tier) if (S.tier(run.stats[k]) < w.tier[k]) return false;
      if (w.tierMax) for (const k in w.tierMax) if (S.tier(run.stats[k]) > w.tierMax[k]) return false;
      if (w.stat) for (const k in w.stat) if (run.stats[k] < w.stat[k]) return false;
      if (w.last && run.lastAction !== w.last) return false;
      if (w.moodMin != null && run.mood < w.moodMin) return false;
      if (w.moodMax != null && run.mood > w.moodMax) return false;
      if (w.enMin != null && run.energy < w.enMin) return false;
      if (w.enMax != null && run.energy > w.enMax) return false;
      if (w.energyMax != null && run.energy > w.energyMax) return false;
      if (w.flag && !(run.flags[w.flag] || (extra && extra[w.flag]))) return false;
      if (w.notFlag && run.flags[w.notFlag]) return false;
      if (w.top && S.dominant(run.stats) !== w.top) return false;
      if (w.streakMin && !(run.streak.action && run.streak.count >= w.streakMin && run.lastAction === run.streak.action)) return false;
      return true;
    },
    specificity(w) { return Object.keys(w || {}).length; },
  };
})(typeof window !== 'undefined' ? window : globalThis);
