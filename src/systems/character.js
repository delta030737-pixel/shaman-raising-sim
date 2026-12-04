/* CharacterManager: mood, condition, personality, dialogue selection and idle behaviour. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;
  const U = SRS.U;

  function CharacterManager(g) { this.g = g; }
  const P = CharacterManager.prototype;

  P.tier = function (k) { return SRS.Stats.tier(this.g.run.stats[k]); };
  P.mood = function (d) {
    const r = this.g.run;
    r.mood = U.clamp(Math.round(r.mood + d), 0, 100);
    return r.mood;
  };

  // Current condition shown in the HUD
  P.condition = function () {
    const r = this.g.run;
    if (r.energy < 12) return { id: 'exhausted', label: 'Exhausted', pose: 'act_collapse', face: 'face_sigh' };
    if (r.energy < C().energy.lowThreshold + 10) return { id: 'tired', label: 'Tired', pose: 'pose_sit', face: 'face_sigh' };
    if (r.mood < 30) return { id: 'sulking', label: 'Sulking', pose: 'pose_arms', face: 'face_pout' };
    if (r.streak.count >= 3 && r.lastAction === r.streak.action) return { id: 'bored', label: 'Bored', pose: 'pose_pocket', face: 'face_huff' };
    if (r.mood >= 78) return { id: 'cheerful', label: 'Cheerful', pose: 'body_front', face: 'face_happy' };
    return { id: 'content', label: 'Content', pose: 'body_front', face: 'face_neutral' };
  };

  // Personality summary for the Status screen — derived from all four stats.
  P.personality = function () {
    const s = this.g.run.stats, t = (k) => SRS.Stats.tier(s[k]);
    const traits = [];
    traits.push(['str', ['Frail and easily winded', 'Getting sturdier', 'Strong — activities cost less Energy', 'Tireless powerhouse'][t('str')]]);
    traits.push(['emp', ['Aloof; rarely greets you', 'Says good morning now', 'Notices how you feel', 'Everyone’s confidant'][t('emp')]]);
    traits.push(['wit', ['Clumsy and easily confused', 'Thinks before acting', 'Mannerisms of the Master', 'A perfect echo of the Master'][t('wit')]]);
    traits.push(['aff', ['Keeps its distance', 'Warming up to you', 'Brings a decoration every morning', 'Calls this place home'][t('aff')]]);
    const dom = SRS.Stats.dominant(s);
    const titles = { str: ['Scrappy Copy', 'Sporty Shaman', 'Little Ox', 'Iron Apprentice'], emp: ['Quiet Copy', 'Kind Helper', 'Village Sweetheart', 'Gentle Medium-to-be'],
      wit: ['Confused Copy', 'Bookworm', 'Mini-Master', 'The Master’s Echo'], aff: ['Shy Copy', 'Friendly Shadow', 'Devoted Companion', 'Family'] };
    const title = dom ? titles[dom][t(dom)] : 'Fresh Copy';
    return { title, traits, dominant: dom };
  };

  // Pick a dialogue line for a trigger, preferring specific matches and avoiding repeats.
  P.line = function (trig, extra) {
    const g = this.g, r = g.run;
    const ctx = Object.assign({ reportSoon: this.reportSoon() }, extra || {});
    const pool = SRS.DIALOGUE.filter((l) => l.trig === trig && SRS.Cond.check(r, l.when, ctx));
    if (!pool.length) return null;
    const mem = r.memory;
    let cands = pool.filter((l) => !mem.includes(l.id));
    if (!cands.length) cands = pool;
    const rng = g.rng();
    const pick = rng.weighted(cands, (l) => 1 + SRS.Cond.specificity(l.when) * 2.5);
    g.saveRng(rng);
    mem.push(pick.id);
    if (mem.length > 40) mem.shift();
    return { id: pick.id, face: pick.face, text: U.fill(pick.text, { name: r.name, player: r.player }) };
  };
  P.reportSoon = function () {
    const d = this.g.time.nextReportDay();
    return d != null && d - this.g.run.day <= 1;
  };
  P.onNewPeriod = function () {
    const r = this.g.run;
    r.periodEvent = null;
    if (r.ended) return;
    const line = this.line('greet');
    this.g.bus.emit('greet', { line });
  };

  // Idle behaviour chosen from stats/mood/energy. Returned to the scene renderer.
  P.idle = function () {
    const g = this.g, r = g.run, t = (k) => this.tier(k);
    const rng = g.rng();
    const opts = [
      { k: 'walk', w: 4 },
      { k: 'turn', w: 1.5 },
      { k: 'look', w: 2 },
      { k: 'sit', w: r.energy < 45 ? 3 : 1 },
      { k: 'collapse', w: r.energy < 15 ? 4 : t('str') === 0 && r.energy < 30 ? 1 : 0 },
      { k: 'read', w: t('wit') >= 1 ? 1 + t('wit') : 0 },
      { k: 'arms', w: t('emp') === 0 ? 2 : 0.4 },
      { k: 'back', w: t('emp') === 0 && t('aff') === 0 ? 1 : 0 },
      { k: 'pocket', w: t('wit') >= 2 ? 1.5 : 0.3 },
      { k: 'pray', w: t('emp') >= 1 ? t('emp') : 0 },
      { k: 'confused', w: t('wit') === 0 ? 2 : 0 },
      { k: 'flex', w: t('str') >= 1 ? t('str') : 0 },
      { k: 'heart', w: t('aff') >= 1 ? t('aff') * 1.2 : 0 },
    ];
    const pick = rng.weighted(opts, (o) => o.w);
    const talk = rng.chance(t('emp') >= 1 || t('aff') >= 1 ? 0.5 : 0.28);
    g.saveRng(rng);
    return { kind: pick.k, line: talk ? this.line('idle') : null };
  };

  // Free interactions on the Character screen.
  P.talk = function () {
    const g = this.g, r = g.run, key = g.time.periodKey();
    if (r.talked === key) return { line: this.line('talk_repeat'), gained: 0 };
    r.talked = key;
    const d = g.stats.add('aff', C().interaction.talkAff).d;
    this.mood(C().mood.talkGain);
    g.autosave();
    return { line: this.line('talk'), gained: d };
  };
  P.pat = function () {
    const g = this.g, r = g.run, key = g.time.periodKey();
    if (r.patted === key) return { line: this.line('pat_repeat'), gained: 0 };
    r.patted = key;
    let d = 0;
    if (r.stats.aff >= C().interaction.patAffMin) { d = g.stats.add('aff', C().interaction.patAff).d; this.mood(C().mood.patGainHighAff); }
    else this.mood(-1);
    g.autosave();
    return { line: this.line('pat'), gained: d };
  };

  SRS.CharacterManager = CharacterManager;
})(typeof window !== 'undefined' ? window : globalThis);
