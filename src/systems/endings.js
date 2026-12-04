/* ReportManager (weekly milestones), EndingManager, CollectionManager (System Save unlocks). */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;

  // ---------------------------------------------------------------- Collection (permanent)
  function CollectionManager(g) { this.g = g; }
  CollectionManager.prototype.add = function (cat, id) {
    const list = this.g.sys[cat];
    if (!list || list.includes(id)) return false;
    list.push(id);
    this.g.bus.emit('unlock', { cat, id });
    this.g.saveSystem();
    return true;
  };
  CollectionManager.prototype.has = function (cat, id) { return (this.g.sys[cat] || []).includes(id); };
  CollectionManager.prototype.progress = function () {
    const s = this.g.sys;
    return {
      endings: [Object.keys(s.endings).length, SRS.ENDING_ORDER.length],
      decor: [s.decor.length, Object.keys(SRS.DECOR).length],
      spirits: [s.spirits.length, Object.keys(SRS.SPIRITS).length],
      npcs: [s.npcs.length, Object.keys(SRS.NPCS).length],
      items: [s.items.length, Object.keys(SRS.ITEMS).length],
      notes: [s.notes.length, Object.keys(SRS.NOTES).length],
    };
  };

  // ---------------------------------------------------------------- Weekly reports [GDD]
  function ReportManager(g) { this.g = g; }
  ReportManager.prototype.requirement = function (week) { return SRS.reportRequirement(week); };
  ReportManager.prototype.status = function () {
    const g = this.g, r = g.run, day = g.time.nextReportDay();
    if (day == null) return null;
    const week = day / C().time.reportEvery;
    const total = SRS.Stats.total(r.stats), req = this.requirement(week);
    return { day, week, total, req, daysLeft: day - r.day, ok: total >= req };
  };
  ReportManager.prototype.submit = function () {
    const g = this.g, r = g.run, cfg = C().report;
    const week = r.day / C().time.reportEvery;
    const total = SRS.Stats.total(r.stats), req = this.requirement(week);
    const sorted = SRS.Stats.sorted(r.stats);
    const passed = total >= req;
    const focused = passed && total > 0 && sorted[0].v / total >= cfg.focusedShare;
    const coins = passed ? cfg.passCoins + cfg.passCoinsPerWeek * week + (focused ? cfg.focusedBonusCoins : 0) : 0;
    const rep = { week, total, req, passed, focused, coins, top: sorted[0].k, stats: Object.assign({}, r.stats), day: r.day };
    r.reports.push(rep);
    g.events.enqueue(Object.assign({ type: 'report' }, rep));
    return rep;
  };
  ReportManager.prototype.apply = function (sc) {
    const g = this.g, r = g.run, changes = [];
    if (sc.passed) {
      r.coins += sc.coins; changes.push({ kind: 'coins', d: sc.coins });
      if (g.collection.add('notes', 'w' + sc.week)) changes.push({ kind: 'note', id: 'w' + sc.week });
      g.character.mood(4);
    } else {
      g.character.mood(C().report.failMood);
      changes.push({ kind: 'mood', d: C().report.failMood });
    }
    return changes;
  };
  ReportManager.prototype.passedCount = function () { return this.g.run.reports.filter((x) => x.passed).length; };

  // ---------------------------------------------------------------- Endings [GDD]
  function EndingManager(g) { this.g = g; }
  EndingManager.prototype.determine = function (stats) {
    const cfg = C().endings;
    const s = SRS.Stats.sorted(stats);
    const top = s[0], sec = s[1];
    if (cfg.trueSuccessorEnabled && top.v >= cfg.trueSuccessorMin && s.every((x) => x.v >= top.v * (1 - cfg.hybridWithin))) return 'true';
    if (top.v > 0 && sec.v >= top.v * (1 - cfg.hybridWithin)) return [top.k, sec.k].sort().join('+');
    return top.k;
  };
  EndingManager.prototype.rank = function (passed) {
    return C().endings.ranks.find((x) => passed >= x.min).r;
  };
  // Path currently in the lead (shown on the Status screen as a hint).
  EndingManager.prototype.leaning = function () {
    const id = this.determine(this.g.run.stats);
    const unlocked = !!this.g.sys.endings[id];
    return { id, unlocked, title: unlocked ? SRS.ENDINGS[id].title : '???', kind: SRS.ENDINGS[id].kind };
  };
  EndingManager.prototype.finish = function () {
    const g = this.g, r = g.run, sys = g.sys;
    const id = this.determine(r.stats);
    const rank = this.rank(g.reports.passedCount());
    r.ended = true; r.endingId = id; r.rank = rank;
    const first = !sys.endings[id];
    const rec = sys.endings[id] || { count: 0, firstAt: Date.now(), bestRank: rank, name: r.name };
    rec.count++;
    if ('SABC'.indexOf(rank) < 'SABC'.indexOf(rec.bestRank)) rec.bestRank = rank;
    sys.endings[id] = rec;
    sys.runsCompleted++;
    const ks = SRS.ENDINGS[id].keepsake;
    let newKeepsake = null;
    if (ks && !sys.keepsakes.includes(ks)) { sys.keepsakes.push(ks); newKeepsake = ks; }
    g.events.enqueue({ type: 'ending', id, rank, first, keepsake: newKeepsake });
    g.bus.emit('ending', { id, rank, first });
    g.saveSystem();
  };

  SRS.CollectionManager = CollectionManager;
  SRS.ReportManager = ReportManager;
  SRS.EndingManager = EndingManager;
})(typeof window !== 'undefined' ? window : globalThis);
