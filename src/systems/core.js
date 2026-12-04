/* TimeManager, EnergyManager, StatManager, ActionManager. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;
  const U = SRS.U;

  // ---------------------------------------------------------------- Energy
  function EnergyManager(g) { this.g = g; }
  EnergyManager.prototype.add = function (n) {
    const r = this.g.run, before = r.energy;
    r.energy = U.clamp(Math.round(r.energy + n), 0, C().energy.max);
    const d = r.energy - before;
    if (d) this.g.bus.emit('energy', { delta: d, value: r.energy });
    return d;
  };
  EnergyManager.prototype.strengthReduction = function () {
    const c = C();
    return c.energy.strengthReductionMax * U.clamp(this.g.run.stats.str / c.stats.cap, 0, 1);
  };

  // ---------------------------------------------------------------- Stats
  function StatManager(g) { this.g = g; }
  StatManager.prototype.add = function (k, n) {
    const r = this.g.run, cap = C().stats.cap;
    if (k === 'top') k = SRS.Stats.sorted(r.stats)[0].k;
    const before = r.stats[k];
    r.stats[k] = U.clamp(Math.round(before + n), 0, cap);
    const d = r.stats[k] - before;
    if (d) {
      this.g.bus.emit('stat', { stat: k, delta: d, value: r.stats[k] });
      this.checkTier(k);
      const best = this.g.sys.best;
      if (r.stats[k] > (best[k] || 0)) best[k] = r.stats[k];
    }
    return { k, d };
  };
  StatManager.prototype.checkTier = function (k) {
    const r = this.g.run;
    const t = SRS.Stats.tier(r.stats[k]);
    while (r.tiersSeen[k] < t) {
      r.tiersSeen[k]++;
      this.g.events.enqueue({ type: 'event', id: `tier_${k}_${r.tiersSeen[k]}` }, true);
    }
  };
  StatManager.prototype.mastery = function (k) {
    const s = C().stats;
    return Math.min(s.masteryMax, Math.floor(this.g.run.stats[k] / s.masteryStep));
  };

  // ---------------------------------------------------------------- Time
  function TimeManager(g) { this.g = g; }
  TimeManager.prototype.periodName = function (p) { return C().time.periods[p == null ? this.g.run.period : p]; };
  TimeManager.prototype.periodKey = function () { const r = this.g.run; return r.day + ':' + r.period; };
  TimeManager.prototype.week = function () { return Math.ceil(this.g.run.day / C().time.reportEvery); };
  TimeManager.prototype.nextReportDay = function () {
    const e = C().time.reportEvery, d = this.g.run.day;
    const n = Math.ceil(d / e) * e;
    return n > 98 ? null : n;
  };
  TimeManager.prototype.isTutorial = function () { return this.g.run.day <= C().time.tutorialDays; };
  // Called when the current period is finished (no actions left, or lounged).
  TimeManager.prototype.endPeriod = function () {
    const g = this.g, r = g.run, cfg = C();
    if (r.period < cfg.time.periods.length - 1) {
      r.period++;
      r.actionsLeft = cfg.time.actionsPerPeriod;
      g.bus.emit('period', { day: r.day, period: r.period });
      g.character.onNewPeriod();
      return;
    }
    // End of day
    r.daily.push({ d: r.day, str: r.stats.str, emp: r.stats.emp, wit: r.stats.wit, aff: r.stats.aff });
    if (r.day % cfg.time.reportEvery === 0 && r.day <= 98) g.reports.submit();
    if (r.day >= cfg.time.totalDays) { g.endings.finish(); return; }
    this.newDay();
  };
  TimeManager.prototype.newDay = function () {
    const g = this.g, r = g.run, cfg = C();
    r.day++;
    r.period = 0;
    r.actionsLeft = cfg.time.actionsPerPeriod;
    r.streak = { action: null, count: 0 };
    g.energy.add(cfg.energy.dailyRecovery);
    g.bus.emit('day', { day: r.day });
    g.morning();
    g.character.onNewPeriod();
  };

  // ---------------------------------------------------------------- Actions
  function ActionManager(g) { this.g = g; }
  ActionManager.prototype.perk = function (action, field) {
    const g = this.g, r = g.run;
    let v = 0;
    r.gear.forEach((id) => { const p = SRS.ITEMS[id] && SRS.ITEMS[id].perk; if (p && p.action === action && p[field]) v += p[field]; });
    const ks = r.keepsake && SRS.KEEPSAKES[r.keepsake];
    if (ks && ks.perk && ks.perk.action === action && ks.perk[field]) v += ks.perk[field];
    return v;
  };
  ActionManager.prototype.streakIndex = function (action) {
    const r = this.g.run;
    if (action === 'sleep') return 0;
    const n = r.streak.action === action ? r.streak.count + 1 : 1;
    return Math.min(n, C().consecutive.gainMult.length) - 1;
  };
  ActionManager.prototype.moodMult = function () {
    const m = C().mood;
    return m.gainMultMin + (m.gainMultMax - m.gainMultMin) * (this.g.run.mood / 100);
  };
  // Pure preview, used by the UI and by perform().
  ActionManager.prototype.preview = function (action) {
    const g = this.g, r = g.run, cfg = C(), a = cfg.actions[action];
    const out = { action, stat: a.stat, cost: 0, gain: 0, energyGain: 0, repeat: 0, penalty: false, can: true, reason: '' };
    if (r.ended) { out.can = false; out.reason = 'The journey is over.'; return out; }
    if (r.actionsLeft <= 0) { out.can = false; out.reason = 'No actions left this period.'; }
    if (action === 'sleep') {
      const base = r.period === 2 ? cfg.energy.nightGain : cfg.energy.napGain;
      out.energyGain = base + this.perk('sleep', 'energy');
      if (r.energy >= cfg.energy.max) out.note = 'Already full of energy.';
      return out;
    }
    const idx = this.streakIndex(action);
    out.repeat = idx + 1;
    const buffs = r.buffs;
    const stamina = action === 'exercise' && buffs.stamina;
    const gm = stamina ? 1 : cfg.consecutive.gainMult[idx];
    const cm = stamina ? 0.5 : cfg.consecutive.costMult[idx];
    out.penalty = !stamina && idx > 0;
    let cost = (a.cost + this.perk(action, 'cost')) * (1 - g.energy.strengthReduction()) * cm;
    out.cost = Math.max(1, Math.round(cost));
    let base = a.gain + (a.fixedGain ? 0 : g.stats.mastery(a.stat)) + this.perk(action, 'gain');
    let mult = gm * this.moodMult();
    if ((action === 'read' && buffs.focus) || (action === 'help' && buffs.kindness)) mult *= 2;
    out.gain = Math.max(1, Math.round(base * mult));
    if (r.stats[a.stat] >= cfg.stats.cap) { out.gain = 0; out.note = 'Stat is at its cap.'; }
    out.coins = a.coins * (action === 'town' && buffs.explore ? 2 : 1);
    if (out.can && r.energy < out.cost) { out.can = false; out.reason = 'Not enough energy. Sleep first.'; }
    return out;
  };
  // target: quest id for Help Villagers
  ActionManager.prototype.perform = function (action, target) {
    const g = this.g, r = g.run, cfg = C();
    if (!cfg.actions[action]) return { ok: false, reason: 'Unknown action.' };
    if (g.blocked()) return { ok: false, reason: 'Finish the current scene first.' };
    const pv = this.preview(action);
    if (!pv.can) return { ok: false, reason: pv.reason };
    const changes = [];
    const prevAction = r.lastAction;

    if (action === 'sleep') {
      const d = g.energy.add(pv.energyGain);
      changes.push({ kind: 'energy', d });
      g.character.mood(1);
    } else {
      g.energy.add(-pv.cost);
      changes.push({ kind: 'energy', d: -pv.cost });
      const s = g.stats.add(pv.stat, pv.gain);
      if (s.d) changes.push({ kind: 'stat', k: s.k, d: s.d });
      if (pv.coins) { r.coins += pv.coins; changes.push({ kind: 'coins', d: pv.coins }); }
      // streak
      if (r.streak.action === action) r.streak.count++; else r.streak = { action, count: 1 };
      // buffs consumed
      if (action === 'read' && r.buffs.focus) delete r.buffs.focus;
      if (action === 'help' && r.buffs.kindness) delete r.buffs.kindness;
      if (action === 'exercise' && r.buffs.stamina) delete r.buffs.stamina;
      const explore = action === 'town' && r.buffs.explore;
      if (explore) delete r.buffs.explore;
      // mood
      if (prevAction && prevAction !== action) g.character.mood(cfg.mood.varietyBonus);
      if (r.streak.count >= 3) g.character.mood(-cfg.mood.repeatPenalty);
      r._explore = explore;
    }
    if (r.energy < 12) g.character.mood(-2);
    r.lastAction = action;
    r.counts[action] = (r.counts[action] || 0) + 1;
    r.history.push({ d: r.day, p: r.period, a: action, g: pv.gain || pv.energyGain || 0 });
    if (r.history.length > 300) r.history.shift();
    r.actionsLeft--;

    // Quests, reactions, events
    const qmsgs = g.quests.onAction(action, target);
    const line = g.character.line('act_' + action);
    g.bus.emit('action', { action, preview: pv, changes, line, target, quest: qmsgs });
    if (action !== 'sleep') g.events.afterAction(action);
    else if (r.period === 2 && r.history.length) { /* sleeping in the evening is restful: no spirit event */ }
    delete r._explore;
    if (r.actionsLeft <= 0) g.time.endPeriod();
    g.autosave();
    return { ok: true, changes, line, preview: pv };
  };
  // End the current period early ("Lounge"). Each unused action gives a little Energy.
  ActionManager.prototype.lounge = function () {
    const g = this.g, r = g.run, cfg = C();
    if (r.ended || g.blocked()) return { ok: false };
    const n = r.actionsLeft;
    const d = g.energy.add(n * cfg.energy.restPerUnusedAction);
    r.counts.lounge = (r.counts.lounge || 0) + 1;
    r.actionsLeft = 0;
    const line = g.character.line('lounge');
    g.bus.emit('lounge', { skipped: n, energy: d, line });
    g.time.endPeriod();
    g.autosave();
    return { ok: true, energy: d };
  };

  SRS.EnergyManager = EnergyManager;
  SRS.StatManager = StatManager;
  SRS.TimeManager = TimeManager;
  SRS.ActionManager = ActionManager;
})(typeof window !== 'undefined' ? window : globalThis);
