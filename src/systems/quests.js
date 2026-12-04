/* NPCManager and QuestManager. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;

  // ---------------------------------------------------------------- NPCs
  function NPCManager(g) { this.g = g; }
  NPCManager.prototype.meet = function (id) {
    const r = this.g.run;
    if (!(id in r.npc)) { r.npc[id] = 0; this.g.collection.add('npcs', id); this.g.bus.emit('npcMet', { id }); }
  };
  NPCManager.prototype.friend = function (id, n) { this.meet(id); this.g.run.npc[id] += n; };
  NPCManager.prototype.tier = function (id) {
    const f = this.g.run.npc[id] || 0, t = SRS.NPC_FRIEND_TIERS;
    return f >= t[2] ? 2 : f >= t[1] ? 1 : 0;
  };
  NPCManager.prototype.line = function (id) {
    const n = SRS.NPCS[id], r = this.g.run;
    const lines = n.lines[this.tier(id)];
    return lines[(r.day + r.period) % lines.length];
  };
  NPCManager.prototype.known = function () { return Object.keys(SRS.NPCS).filter((id) => id in this.g.run.npc); };

  // ---------------------------------------------------------------- Quests
  function QuestManager(g) { this.g = g; }
  const P = QuestManager.prototype;
  P.state = function (id) { const q = this.g.run.quests[id]; return q ? q.state : 'none'; };
  P.available = function () {
    const r = this.g.run;
    return Object.keys(SRS.QUESTS).filter((id) => {
      const q = SRS.QUESTS[id];
      if (r.quests[id]) return false;
      if (q.day > r.day) return false;
      if (q.prereq && this.state(q.prereq) !== 'claimed') return false;
      return true;
    });
  };
  P.active = function () { return Object.keys(this.g.run.quests).filter((id) => this.g.run.quests[id].state === 'active'); };
  P.claimed = function () { return Object.keys(this.g.run.quests).filter((id) => this.g.run.quests[id].state === 'claimed'); };
  P.accept = function (id) {
    const g = this.g, r = g.run, q = SRS.QUESTS[id];
    if (!q || !this.available().includes(id)) return { ok: false, reason: 'Not available.' };
    if (this.active().length >= C().quests.maxActive) return { ok: false, reason: `You can take at most ${C().quests.maxActive} requests at once.` };
    r.quests[id] = { state: 'active', prog: q.steps.map(() => 0), at: r.day };
    g.npcs.meet(q.npc);
    g.bus.emit('quest', { id, state: 'active' });
    g.autosave();
    return { ok: true };
  };
  P.abandon = function (id) {
    const r = this.g.run;
    if (this.state(id) !== 'active') return { ok: false };
    delete r.quests[id];
    this.g.autosave();
    return { ok: true };
  };
  // Is a step complete? Counted steps use progress; check steps look at current state.
  P.stepDone = function (id, i) {
    const r = this.g.run, q = SRS.QUESTS[id], st = q.steps[i], rq = r.quests[id];
    switch (st.type) {
      case 'help': case 'action': return rq && rq.prog[i] >= st.n;
      case 'deliver': return (r.inv[st.item] || 0) >= st.n;
      case 'stat': return r.stats[st.stat] >= st.min;
      case 'statAny': return Object.keys(st.stats).some((k) => r.stats[k] >= st.stats[k]);
      case 'total': return SRS.Stats.total(r.stats) >= st.min;
    }
    return false;
  };
  P.stepText = function (id, i) {
    const r = this.g.run, q = SRS.QUESTS[id], st = q.steps[i], rq = r.quests[id];
    const N = { str: 'Strength', emp: 'Empathy', wit: 'Wit', aff: 'Affection' };
    const prog = rq ? rq.prog[i] : 0;
    switch (st.type) {
      case 'help': return `Help ${SRS.NPCS[q.npc].name.split(' ').pop()}${st.period ? ' in the ' + st.period : ''} (${Math.min(prog, st.n)}/${st.n})`;
      case 'action': return `${{ read: 'Read Books', exercise: 'Exercise', town: 'Visit Town' }[st.action]} while this request is active (${Math.min(prog, st.n)}/${st.n})`;
      case 'deliver': return `Bring ${st.n} × ${SRS.ITEMS[st.item].name} (have ${r.inv[st.item] || 0})`;
      case 'stat': return `${N[st.stat]} ${st.min}+ (now ${r.stats[st.stat]})`;
      case 'statAny': return Object.keys(st.stats).map((k) => `${N[k]} ${st.stats[k]}+`).join(' or ') + ` (now ${Object.keys(st.stats).map((k) => r.stats[k]).join(' / ')})`;
      case 'total': return `Total stats ${st.min}+ (now ${SRS.Stats.total(r.stats)})`;
    }
    return '';
  };
  P.ready = function (id) {
    if (this.state(id) !== 'active') return false;
    return SRS.QUESTS[id].steps.every((s, i) => this.stepDone(id, i));
  };
  // Quests that can use a Help action right now.
  P.helpTargets = function () {
    const r = this.g.run, per = C().time.periods[r.period];
    return this.active().filter((id) => SRS.QUESTS[id].steps.some((st, i) => st.type === 'help' && (!st.period || st.period === per) && r.quests[id].prog[i] < st.n));
  };
  P.onAction = function (action, target) {
    const g = this.g, r = g.run, per = C().time.periods[r.period], msgs = [];
    this.active().forEach((id) => {
      const q = SRS.QUESTS[id], rq = r.quests[id];
      q.steps.forEach((st, i) => {
        if (st.type === 'action' && st.action === action && rq.prog[i] < st.n) rq.prog[i]++;
        if (st.type === 'help' && action === 'help' && target === id && (!st.period || st.period === per) && rq.prog[i] < st.n) {
          rq.prog[i]++;
          g.npcs.friend(q.npc, C().quests.helpFriendship);
        }
      });
      if (this.ready(id) && !rq.notified) { rq.notified = true; msgs.push(id); g.bus.emit('questReady', { id }); }
    });
    return msgs;
  };
  P.turnIn = function (id) {
    const g = this.g, r = g.run, q = SRS.QUESTS[id];
    if (!this.ready(id)) return { ok: false, reason: 'Not finished yet.' };
    q.steps.forEach((st) => { if (st.type === 'deliver') g.inventory.remove(st.item, st.n); });
    const rw = q.reward, changes = [];
    if (rw.coins) { r.coins += rw.coins; changes.push({ kind: 'coins', d: rw.coins }); }
    changes.push(...g.events.apply({ stats: rw.stats, items: rw.items, decor: rw.decor, spirit: rw.spirit, note: rw.note, flag: rw.flag }));
    r.quests[id].state = 'claimed';
    r.quests[id].doneAt = r.day;
    g.npcs.friend(q.npc, 3);
    const line = g.character.line('quest_done');
    g.bus.emit('quest', { id, state: 'claimed', changes });
    g.autosave();
    return { ok: true, changes, text: q.done, line };
  };

  SRS.NPCManager = NPCManager;
  SRS.QuestManager = QuestManager;
})(typeof window !== 'undefined' ? window : globalThis);
