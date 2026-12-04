/* EventManager: scene queue, event selection, choices and effect application. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;
  const U = SRS.U;

  function EventManager(g) { this.g = g; }
  const P = EventManager.prototype;

  // Scenes are queued in run.queue and shown by the UI one at a time.
  P.enqueue = function (scene, front) {
    const q = this.g.run.queue;
    if (front && q.length) q.splice(1, 0, scene); else q.push(scene);
    this.g.bus.emit('queue', { size: q.length });
  };
  P.current = function () { return this.g.run.queue[0] || null; };

  P.eligible = function (e) {
    const r = this.g.run;
    if (e.once && r.seen[e.id]) return false;
    if (e.cooldown && r.seen[e.id] && r.day - r.seen[e.id] < e.cooldown) return false;
    return SRS.Cond.check(r, e.when);
  };
  P.pickFrom = function (cat, filter) {
    const g = this.g;
    const list = Object.values(SRS.EVENTS).filter((e) => e.cat === cat && (!filter || filter(e)) && this.eligible(e));
    if (!list.length) return null;
    const rng = g.rng();
    const e = rng.weighted(list, (x) => x.w || 1);
    g.saveRng(rng);
    return e;
  };
  P.roll = function (p) { const rng = this.g.rng(); const v = rng.chance(p); this.g.saveRng(rng); return v; };

  P.afterAction = function (action) {
    const g = this.g, r = g.run, cfg = C().events;
    if (r.day < cfg.noRandomBeforeDay) return;
    const key = g.time.periodKey();
    if (action === 'town') {
      const force = !!r._explore;
      if (force || this.roll(cfg.townChance)) {
        const e = this.pickFrom('town');
        if (e) { this.enqueue({ type: 'event', id: e.id }); return; }
      }
    }
    if (r.periodEvent === key) return;
    if (r.period === 2 && this.roll(cfg.eveningSpiritChance)) {
      const e = this.pickFrom('evening');
      if (e) { r.periodEvent = key; this.enqueue({ type: 'event', id: e.id }); return; }
    }
    if (this.roll(cfg.afterActionChance)) {
      const e = this.pickFrom('random', (x) => !x.action || x.action === action);
      if (e) { r.periodEvent = key; this.enqueue({ type: 'event', id: e.id }); }
    }
  };

  P.morningRandom = function () {
    const g = this.g, r = g.run, cfg = C().events;
    if (r.day < cfg.noRandomBeforeDay) return;
    if (this.roll(cfg.morningChance)) {
      const e = this.pickFrom('morning');
      if (e) this.enqueue({ type: 'event', id: e.id });
    }
  };

  // Resolve the current scene. For events with choices, pass the choice index.
  // Returns { text, pose, changes } describing the outcome (for the UI's result panel).
  P.resolve = function (choice) {
    const g = this.g, r = g.run, sc = this.current();
    if (!sc || sc.resolved) return sc && sc.result;
    let res = { text: null, pose: null, changes: [] };
    if (sc.type === 'event') {
      const e = SRS.EVENTS[sc.id];
      r.seen[sc.id] = r.day;
      if (e && e.choices && e.choices.length) {
        const c = e.choices[U.clamp(choice | 0, 0, e.choices.length - 1)];
        let branch = c;
        if (c.check || c.checkAny) {
          const ok = this.passCheck(c);
          branch = ok ? c.ok : c.fail;
          res.check = ok ? 'success' : 'fail';
          if (!ok && r.inv.talisman_paper > 0) {
            // Talisman paper turns a failed check into a soft success (only the gentle effects of the fail branch, no losses)
            r.inv.talisman_paper--; if (!r.inv.talisman_paper) delete r.inv.talisman_paper;
            res.talisman = true;
            branch = { effects: this.positiveOnly(branch.effects), text: branch.text + ' (Your Talisman Paper flares and absorbs the bad luck.)', pose: branch.pose };
          }
        }
        res.changes = this.apply(branch.effects);
        res.text = branch.text; res.pose = branch.pose;
        res.choice = c.label;
      } else if (e) {
        let eff = e.effects;
        res.changes = this.apply(eff);
      }
    } else if (sc.type === 'eat') {
      res.changes = this.apply({ energy: C().energy.breakfast, mood: 2 });
    } else if (sc.type === 'gift') {
      if (sc.decor) res.changes = g.decor.acquire(sc.decor, 'gift');
      else res.changes = this.apply({ coins: C().affection.giftCoinsFallback, mood: 3 });
    } else if (sc.type === 'report') {
      res.changes = g.reports.apply(sc);
    }
    sc.resolved = true;
    sc.result = res;
    g.autosave();
    return res;
  };
  P.dismiss = function () {
    const g = this.g, r = g.run;
    const sc = r.queue[0];
    if (sc && !sc.resolved) this.resolve(0);
    r.queue.shift();
    g.bus.emit('queue', { size: r.queue.length });
    g.autosave();
  };

  P.passCheck = function (c) {
    const s = this.g.run.stats;
    if (c.check) return Object.keys(c.check).every((k) => s[k] >= c.check[k]);
    if (c.checkAny) return Object.keys(c.checkAny).some((k) => s[k] >= c.checkAny[k]);
    return true;
  };
  P.positiveOnly = function (eff) {
    const o = {};
    Object.keys(eff || {}).forEach((k) => {
      const v = eff[k];
      if (k === 'stats') { o.stats = {}; Object.keys(v).forEach((s) => { if (v[s] > 0) o.stats[s] = v[s]; }); }
      else if (typeof v === 'number') { if (v > 0) o[k] = v; }
      else if (k !== 'loseFood') o[k] = v;
    });
    return o;
  };

  // Apply an effects object. Returns a list of change descriptors for feedback.
  P.apply = function (eff) {
    const g = this.g, r = g.run, out = [];
    if (!eff) return out;
    if (eff.stats) for (const k in eff.stats) { const s = g.stats.add(k, eff.stats[k]); if (s.d) out.push({ kind: 'stat', k: s.k, d: s.d }); }
    if (eff.energy) { const d = g.energy.add(eff.energy); if (d) out.push({ kind: 'energy', d }); }
    if (eff.coins) {
      let n = eff.coins;
      if (typeof n === 'string' && n.startsWith('rand:')) { const [a, b] = n.slice(5).split('-').map(Number); const rng = g.rng(); n = rng.int(a, b); g.saveRng(rng); }
      const before = r.coins; r.coins = Math.max(0, r.coins + n);
      out.push({ kind: 'coins', d: r.coins - before });
    }
    if (eff.mood) { g.character.mood(eff.mood); out.push({ kind: 'mood', d: eff.mood }); }
    if (eff.items) for (const id in eff.items) { g.inventory.add(id, eff.items[id]); out.push({ kind: 'item', id, n: eff.items[id] }); }
    if (eff.decor) out.push(...g.decor.acquire(eff.decor, 'event'));
    if (eff.spirit) { if (g.collection.add('spirits', eff.spirit)) out.push({ kind: 'spirit', id: eff.spirit }); }
    if (eff.note) { if (g.collection.add('notes', eff.note)) out.push({ kind: 'note', id: eff.note }); }
    if (eff.npcMeet) g.npcs.meet(eff.npcMeet);
    if (eff.flag) r.flags[eff.flag] = true;
    if (eff.buff) { r.buffs[eff.buff] = true; out.push({ kind: 'buff', id: eff.buff }); }
    if (eff.loseFood) {
      const food = Object.keys(r.inv).find((id) => SRS.ITEMS[id] && SRS.ITEMS[id].cat === 'food');
      if (food) { g.inventory.remove(food, 1); out.push({ kind: 'item', id: food, n: -1 }); }
    }
    return out.filter((c) => c.kind !== 'stat' || c.d);
  };

  SRS.EventManager = EventManager;
})(typeof window !== 'undefined' ? window : globalThis);
