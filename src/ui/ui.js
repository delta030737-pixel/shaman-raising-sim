/* UIManager: title, HUD, activity panel, scene dialogs (events/reports), feedback, transitions, keyboard. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const U = SRS.U, esc = U.esc;

  // ---------------------------------------------------------------- helpers
  const STAT = {
    str: { name: 'Strength', short: 'STR', color: 'var(--str)' },
    emp: { name: 'Empathy', short: 'EMP', color: 'var(--emp)' },
    wit: { name: 'Wit', short: 'WIT', color: 'var(--wit)' },
    aff: { name: 'Affection', short: 'AFF', color: 'var(--aff)' },
  };
  const ACTIONS = {
    exercise: { name: 'Exercise', sprite: 'act_run', key: '1', blurb: 'Train the body' },
    read: { name: 'Read Books', sprite: 'pose_book', key: '2', blurb: 'Study the old texts' },
    town: { name: 'Visit Town', sprite: 'walk_2', key: '3', blurb: 'Walk together' },
    help: { name: 'Help Villagers', sprite: 'act_pray2', key: '4', blurb: 'Lend a hand' },
    sleep: { name: 'Sleep', sprite: 'act_collapse', key: '5', blurb: 'Recover energy' },
  };
  const ICONS = {
    character: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9a7 7 0 0 1 14 0"/>',
    status: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    bag: '<path d="M5 8h14l-1 13H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2"/>',
    shop: '<path d="M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M9 20v-6h6v6"/>',
    villagers: '<path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20a6 6 0 0 1 12 0m-2 0a6 6 0 0 1 10 0"/>',
    home: '<path d="M3 11 12 3l9 8M5 9.5V21h14V9.5M10 21v-6h4v6"/>',
    collection: '<path d="M4 4h7v16H4zM13 4h7v16h-7zM7 8h1M16 8h1"/>',
    save: '<path d="M5 3h11l3 3v15H5V3Zm3 0v5h7V3M8 21v-7h8v7"/>',
    settings: '<path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z"/>',
    help: '<path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z"/>',
    sun: '<path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    sunset: '<path d="M4 18h16M7 18a5 5 0 0 1 10 0M12 4v4M5 9l2 2M19 9l-2 2M2 22h20"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    music: '<path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>',
  };
  const H = (SRS.UIH = {
    STAT, ACTIONS,
    icon: (n, cls) => `<svg class="ico ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`,
    art: (a) => {
      if (!a) return '';
      if (a.startsWith('sp:')) return (SRS.SPRITES[a.slice(3)] || SRS.SPRITES.fx_ghosts).src;
      if (a.startsWith('px:')) return SRS.PixelArt.url(a.slice(3), 4);
      return a;
    },
    sprite: (id) => (SRS.SPRITES[id] || SRS.SPRITES.body_front).src,
    change(c) {
      switch (c.kind) {
        case 'stat': return { t: `${c.d > 0 ? '+' : ''}${c.d} ${STAT[c.k].name}`, cls: 'c-' + c.k };
        case 'energy': return { t: `${c.d > 0 ? '+' : ''}${c.d} Energy`, cls: 'c-energy' };
        case 'coins': return { t: `${c.d > 0 ? '+' : ''}${c.d} ฿`, cls: 'c-coins' };
        case 'mood': return { t: `Mood ${c.d > 0 ? '+' : ''}${c.d}`, cls: 'c-mood' };
        case 'item': return { t: `${c.n > 0 ? '+' + c.n : c.n} ${SRS.ITEMS[c.id].name}`, cls: 'c-item' };
        case 'decor': return { t: `Decoration: ${SRS.DECOR[c.id].name}${c.isNew ? ' (new!)' : ''}`, cls: 'c-decor' };
        case 'spirit': return { t: `Spirit recorded: ${SRS.SPIRITS[c.id].name}`, cls: 'c-spirit' };
        case 'note': return { t: `Research note: ${SRS.NOTES[c.id].title}`, cls: 'c-note' };
        case 'buff': return { t: `Effect active: ${({ focus: 'Focus', stamina: 'Stamina', kindness: 'Kindness', explore: 'Explorer', discount: '20% shop discount' })[c.id]}`, cls: 'c-buff' };
      }
      return { t: '', cls: '' };
    },
    chips(changes) {
      return (changes || []).map((c) => { const x = H.change(c); return x.t ? `<span class="chip ${x.cls}">${esc(x.t)}</span>` : ''; }).join('');
    },
    fill: (s, run) => U.fill(s, { name: esc(run.name), player: esc(run.player) }),
    fmt: (n) => Number(n).toLocaleString('en-US'),
    periodLabel: (p) => ({ morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' })[p],
  });

  // ---------------------------------------------------------------- UIManager
  function UI(game) {
    this.g = game;
    this.audio = new SRS.AudioManager(game.sys.settings);
    this.$ = (s) => document.querySelector(s);
    this.dialogOpen = false;
    this.prev = null;       // last rendered numbers, for count-up tweens
    this.tweenDelay = 0;    // delay count-ups until fly-chips land
  }
  const P = UI.prototype;
  P.reduced = function () { return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches; };
  P.modalOpen = function () { return this.$('#sheet').classList.contains('on') || this.dialogOpen; };

  P.init = function () {
    const g = this.g;
    this.juice = new SRS.Juice(this);
    this.scene = new SRS.Scene(this.$('#scene'), g, this);
    this.screens = new SRS.Screens(this);
    this.bind();
    g.bus.on('greet', (e) => { if (e.line && !this.dialogOpen) this.scene.say(e.line.text, e.line.face); });
    g.bus.on('questReady', (e) => { this.toast(`Request ready: ${SRS.QUESTS[e.id].title}`, 'quest', 'Report to the villager in Villagers'); this.audio.sfx('success'); });
    g.bus.on('newQuests', (e) => this.toast(e.ids.length > 1 ? `${e.ids.length} new villager requests` : `New request: ${SRS.QUESTS[e.ids[0]].title}`, 'quest', 'Open Villagers to accept'));
    g.bus.on('unlock', (e) => {
      if (e.cat === 'npcs') this.toast(`Met ${SRS.NPCS[e.id].name}`, 'npc', 'Added to the Encyclopedia');
      if (e.cat === 'decor' && this.g.run) this.scene.renderDecor();
    });
    g.bus.on('decorPlaced', () => this.scene.renderDecor());
    const first = () => { this.audio.ensure(); this.audio.apply(); document.removeEventListener('pointerdown', first); document.removeEventListener('keydown', first); };
    document.addEventListener('pointerdown', first); document.addEventListener('keydown', first);
    if (!g.saves.st.persistent) this.storageWarning = true;
    this.showTitle();
  };

  P.bind = function () {
    // Tab bar feel: press squash on touch-down, a one-shot icon animation + sparkles + soft haptic on tap.
    document.addEventListener('pointerdown', (e) => {
      this._lastPointer = e.pointerType;
      const tb = e.target.closest('.tab');
      if (tb) tb.classList.add('press');
      const ac = e.target.closest('.act');
      if (ac && e.pointerType !== 'mouse') this.energyPreview(ac.dataset.do.split(':')[1]);
      if (!e.target.closest('.nav')) this.closeTray();
    });
    const unpress = (e) => {
      document.querySelectorAll('.tab.press').forEach((x) => x.classList.remove('press'));
      if (e && e.pointerType !== 'mouse' && this.$('.hud-energy.previewing')) setTimeout(() => { this.energyPreview(null); const h = this.$('.hud-energy .e-hint'); if (h && this.g.run) h.textContent = this.energyInfo().hint; }, 450);
    };
    document.addEventListener('pointerup', unpress); document.addEventListener('pointercancel', unpress);
    document.addEventListener('click', (e) => {
      const tb = e.target.closest('.tab');
      if (tb) this.tabFx(tb);
      const t = e.target.closest('[data-do]');
      if (!t || t.disabled) return;
      const [cmd, arg] = t.dataset.do.split(':');
      if (t.getAttribute('aria-disabled') === 'true') { if (cmd === 'act') this.doAction(arg, t); else this.denied(t); return; }
      this.command(cmd, arg, t);
    });
    // energy cost preview while pointing at / focusing an activity
    document.addEventListener('pointerover', (e) => { const a = e.target.closest('.act'); if (a && e.pointerType === 'mouse') this.energyPreview(a.dataset.do.split(':')[1]); });
    document.addEventListener('pointerout', (e) => { const a = e.target.closest('.act'); if (a && !a.contains(e.relatedTarget)) { this.energyPreview(null); const h = this.$('.hud-energy .e-hint'); if (h && this.g.run) h.textContent = this.energyInfo().hint; } });
    document.addEventListener('focusin', (e) => { const a = e.target.closest && e.target.closest('.act'); if (a) this.energyPreview(a.dataset.do.split(':')[1]); });
    document.addEventListener('focusout', (e) => { if (e.target.closest && e.target.closest('.act')) { this.energyPreview(null); const h = this.$('.hud-energy .e-hint'); if (h && this.g.run) h.textContent = this.energyInfo().hint; } });
    // soft hover ticks on interactive controls (mouse only)
    document.addEventListener('pointerover', (e) => {
      if (e.pointerType !== 'mouse') return;
      const t = e.target.closest('.btn, .act, .nav button, .choice, .tabs button, .slot');
      if (t && t !== this._hov && !t.disabled) { this._hov = t; this.audio.sfx('hover'); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select')) return;
      if (e.key === 'Escape') {
        if (this.$('.nav').classList.contains('open')) { this.closeTray(); return; }
        if (this.$('#confirm').classList.contains('on')) this.closeConfirm();
        else if (this.$('#sheet').classList.contains('on')) this.closeScreen();
        return;
      }
      if (!this.g.run || this.$('#game').hidden) return;
      if (this.dialogOpen) {
        if (this._tfx && this._tfx.typing && (e.key === 'Enter' || e.key === ' ' || /^[1-4]$/.test(e.key))) { e.preventDefault(); this.finishType(); return; }
        if (e.key === 'Enter' || e.key === ' ') { const b = this.$('#dialog .primary:not([disabled])'); if (b && document.activeElement === document.body) { e.preventDefault(); b.click(); } }
        if (/^[1-4]$/.test(e.key)) { const b = this.$(`#dialog [data-choice="${Number(e.key) - 1}"]`); if (b) b.click(); }
        return;
      }
      if (this.modalOpen()) return;
      const act = Object.keys(ACTIONS).find((k) => ACTIONS[k].key === e.key);
      if (act) { const b = this.$(`[data-do="act:${act}"]`); if (b) { b.classList.add('pressed'); setTimeout(() => b.classList.remove('pressed'), 140); } this.doAction(act); }
      else if (e.key.toLowerCase() === 'l') this.lounge();
      else if (e.key.toLowerCase() === 'c') this.openScreen('character');
    });
    root.addEventListener('beforeunload', () => { try { this.g.autosave(); } catch (e) { /* ignore */ } });
  };

  P.command = function (cmd, arg, el) {
    if (cmd !== 'act' && cmd !== 'choice') this.audio.sfx('click');
    switch (cmd) {
      case 'act': return this.doAction(arg, el);
      case 'helpTarget': return this.chooseHelp(arg);
      case 'lounge': return this.lounge();
      case 'open': this.closeTray(); return this.openScreen(arg);
      case 'navMore': return this.toggleTray();
      case 'close': return this.closeScreen();
      case 'continueGame': return this.continueGame();
      case 'newGame': return this.openScreen('newgame');
      case 'title': this.closeScreen(); return this.showTitle();
      case 'showEnding': return this.g.run && this.g.run.ended && this.screens.showEnding(this.g.run.endingId, this.g.run.rank, false);
      case 'choice': return this.pickChoice(Number(arg));
      case 'next': return this.dialogNext();
      case 'skipType': return this.finishType();
      case 'confirmYes': { const f = this._confirmYes; this.closeConfirm(); return f && f(); }
      case 'confirmNo': return this.closeConfirm();
      default: return this.screens.command(cmd, arg, el);
    }
  };
  P.toggleTray = function () {
    const n = this.$('.nav'), open = !n.classList.contains('open');
    n.classList.toggle('open', open);
    n.querySelector('.tab-more').setAttribute('aria-expanded', open);
    this.audio.sfx(open ? 'whoosh' : 'close');
  };
  P.closeTray = function () {
    const n = this.$('.nav');
    if (!n || !n.classList.contains('open')) return;
    n.classList.remove('open');
    n.querySelector('.tab-more').setAttribute('aria-expanded', 'false');
  };
  // One-shot tap animation (the same motion the icon loops on mouse hover), sparkles and a tiny vibration on phones.
  P.tabFx = function (tb) {
    tb.classList.remove('tap'); void tb.offsetWidth; tb.classList.add('tap');
    clearTimeout(tb._tapT); tb._tapT = setTimeout(() => tb.classList.remove('tap'), 650);
    const ic = tb.querySelector('.tab-icon');
    if (ic && !this.reduced()) { const r = ic.getBoundingClientRect(); this.juice.burst('sparkle', r.left + r.width / 2, r.top + r.height / 2, 5, { spread: 0.45 }); }
    const order = ['character', 'status', 'bag', 'shop', 'villagers', 'more', 'home', 'collection', 'save', 'settings'];
    const k = (tb.className.match(/tab-(\w+)/) || [])[1];
    this.audio.sfx('boop', 0.9 + Math.max(0, order.indexOf(k)) * 0.04);
    if (this._lastPointer === 'touch' && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) { /* not allowed here */ } }
  };
  P.setActiveTab = function (name) {
    document.querySelectorAll('.nav .tab').forEach((b) => b.classList.toggle('active', !!name && b.dataset.do === 'open:' + name));
    const more = this.$('.nav .tab-more');
    if (more) more.classList.toggle('active', !!name && ['home', 'collection', 'save', 'settings'].includes(name));
  };

  // Refused input still answers: the control shakes, a soft "nope" plays and the reason appears.
  P.denied = function (el, reason) {
    this.juice.shakeEl(el, 5);
    this.audio.sfx('deny');
    const why = reason || el.getAttribute('data-why');
    if (why) this.toast(why, 'bad');
  };

  // ---------------------------------------------------------------- Title
  P.showTitle = function () {
    this.$('#game').hidden = true;
    const t = this.$('#title'); t.hidden = false;
    const g = this.g, info = g.saves.slotInfo('auto'), sys = g.sys;
    const n = Object.keys(sys.endings).length;
    t.querySelector('.title-actions').innerHTML = `
      ${info && !info.broken ? `<button class="btn primary big" data-do="continueGame">Continue <small>${esc(info.name)} · Day ${info.day}${info.ended ? ' · finished' : ''}</small></button>` : ''}
      <button class="btn ${info ? '' : 'primary'} big" data-do="newGame">New journey</button>
      <div class="row">
        <button class="btn" data-do="open:load">Load / import</button>
        <button class="btn" data-do="open:collection">Collection${n ? ` <small>${n}/${SRS.ENDING_ORDER.length} endings</small>` : ''}</button>
        <button class="btn" data-do="open:howto">How to play</button>
        <button class="btn" data-do="open:settings">Settings</button>
      </div>
      ${this.storageWarning ? '<p class="warn">Your browser is blocking local storage, so progress lasts only while this page is open. Use Save → Copy save code to keep it.</p>' : ''}
      ${g.notices.length ? `<p class="warn">${g.notices.map(esc).join(' ')}</p>` : ''}`;
  };
  P.continueGame = function () {
    const res = this.g.loadRun();
    if (!res.run) { this.toast(res.error || 'No saved journey found.', 'bad'); this.showTitle(); return; }
    if (res.warning) this.toast(res.warning, 'warn');
    this.enterGame(true);
  };
  P.startNew = function (opts) { this.g.newRun(opts); this.enterGame(false); };
  P.enterGame = function (loaded) {
    this.closeScreen();
    this.$('#title').hidden = true;
    this.$('#game').hidden = false;
    this.prev = null;
    this.scene.x = 50; this.scene.placeActor();
    this.scene.lastPeriod = null;
    this.scene.draw(true);
    this.scene.rest();
    this.msgIdle();
    this.refresh();
    this.$('#game').classList.remove('enter'); void this.$('#game').offsetWidth; this.$('#game').classList.add('enter');
    this.audio.setMood(SRS.CONFIG.time.periods[this.g.run.period]);
    if (this.g.run.ended && !this.g.run.queue.length) { this.screens.showEnding(this.g.run.endingId, this.g.run.rank, false); return; }
    if (loaded) {
      const away = this.g.awayMs || 0;
      const l = this.g.character.line(away > 20 * 3600 * 1000 && !this.g.run.queue.length ? 'return' : 'greet');
      if (l) setTimeout(() => { this.scene.react(l.face.startsWith('face_') ? 'body_front' : l.face, 2500, 'hop'); this.scene.say(l.text, l.face); }, 600);
    }
    this.processQueue();
  };

  // ---------------------------------------------------------------- HUD + panel
  // Numbers and bars render at their previous value and count up to the new one (see Juice.tweenIn).
  P.num = function (key, v) { const f = this.prev && this.prev[key] != null ? this.prev[key] : v; return `<span class="num" data-tf="${f}" data-tt="${v}">${H.fmt(f)}</span>`; };
  P.bar = function (key, pct, cls) { const f = this.prev && this.prev['w_' + key] != null ? this.prev['w_' + key] : pct; return `<i class="${cls || ''}" style="width:${f}%" data-wf="${f}" data-wt="${pct}"></i>`; };
  // Energy readout: ten blocks of 10 (of max 100), a colour state, and a plain-language hint of what it buys.
  P.energyInfo = function () {
    const g = this.g, r = g.run, max = SRS.CONFIG.energy.max;
    const costs = ['exercise', 'read', 'town', 'help'].map((a) => g.actions.preview(a).cost);
    const cheapest = Math.min(...costs), avg = costs.reduce((a, b) => a + b, 0) / costs.length;
    const pct = (r.energy / max) * 100;
    const state = pct >= 60 ? 'high' : pct >= 30 ? 'mid' : pct > 0 && r.energy >= cheapest ? 'low' : 'empty';
    let hint;
    if (r.energy < cheapest) hint = 'Too tired — sleep to recover';
    else { const n = Math.max(1, Math.floor(r.energy / avg)); hint = `Enough for ${n} activit${n === 1 ? 'y' : 'ies'}`; }
    return { max, pct, state, hint, cheapest };
  };
  P.energyHtml = function () {
    const r = this.g.run, e = this.energyInfo();
    return `<div class="hud-energy e-${e.state}" title="Energy ${r.energy} of ${e.max}. Each block is 10. A new day restores +${SRS.CONFIG.energy.dailyRecovery}.">
        <span class="e-ico">${H.icon('bolt')}</span>
        <div class="e-main">
          <div class="e-top"><span class="e-lbl">Energy</span><b>${this.num('energy', r.energy)}<small>/${e.max}</small></b><span class="e-hint">${e.hint}</span></div>
          <div class="bar seg" role="meter" aria-valuemin="0" aria-valuemax="${e.max}" aria-valuenow="${r.energy}" aria-label="Energy">${this.bar('energy', e.pct, 'fill')}<i class="e-prev"></i></div>
        </div>
      </div>`;
  };
  // Hovering or focusing an activity shows exactly which blocks it would use (or refill, for Sleep).
  P.energyPreview = function (a) {
    const el = this.$('.hud-energy .e-prev'), hud = this.$('.hud-energy');
    if (!el || !this.g.run) return;
    if (!a) { el.style.width = '0'; hud.classList.remove('previewing'); return; }
    const r = this.g.run, max = SRS.CONFIG.energy.max, pv = this.g.actions.preview(a);
    let from, to;
    if (a === 'sleep') { from = r.energy; to = Math.min(max, r.energy + pv.energyGain); el.className = 'e-prev gain'; }
    else { from = Math.max(0, r.energy - pv.cost); to = r.energy; el.className = 'e-prev ' + (pv.cost > r.energy ? 'over' : 'spend'); if (pv.cost > r.energy) from = 0; }
    el.style.left = (from / max) * 100 + '%'; el.style.width = ((to - from) / max) * 100 + '%';
    hud.classList.add('previewing');
    const hint = hud.querySelector('.e-hint');
    if (hint) hint.textContent = a === 'sleep' ? `Sleep: +${to - from} → ${to}` : pv.cost > r.energy ? `Needs ${pv.cost} — sleep first` : `${ACTIONS[a].name}: −${pv.cost} → ${r.energy - pv.cost} left`;
  };
  P.statIcon = function (k) { return `<img class="sti" src="${SRS.PixelArt.url('ico_' + k, 3)}" alt="">`; };
  P.refresh = function () {
    const g = this.g, r = g.run;
    if (!r) return;
    const cfg = SRS.CONFIG, per = cfg.time.periods[r.period];
    const rep = g.reports.status();
    const prevStats = this.prev ? Object.assign({}, this.prev.stats) : null;
    const repPct = rep ? Math.min(100, (rep.total / rep.req) * 100) : 100;
    const hud = this.$('.hud');
    hud.innerHTML = `
      <div class="hud-day" title="Day ${r.day} of ${cfg.time.totalDays}"><div class="cal"><i>DAY</i><b>${r.day}</b></div><div class="hd-txt"><span>of ${cfg.time.totalDays}</span><small>Week ${g.time.week()}</small></div></div>
      <div class="hud-period" aria-label="${H.periodLabel(per)}, ${r.actionsLeft} actions left">
        <div class="arc">${cfg.time.periods.map((p, i) => `<span class="node ${i === r.period ? 'now' : i < r.period ? 'past' : ''}" title="${H.periodLabel(p)}">${H.icon(['sun', 'sunset', 'moon'][i])}</span>`).join('<em></em>')}</div>
        <div class="per-label"><b>${H.periodLabel(per)}</b><span class="pips" title="${r.actionsLeft} action${r.actionsLeft === 1 ? '' : 's'} left">${[0, 1, 2].map((i) => `<i class="${i < r.actionsLeft ? 'on' : ''}"></i>`).join('')}</span></div>
      </div>
      ${this.energyHtml()}
      <div class="hud-coins" title="Coins"><img class="coin-px" src="${SRS.PixelArt.url('ico_coin', 3)}" alt=""><b>${this.num('coins', r.coins)}</b></div>
      ${rep ? `<button class="hud-report ${rep.ok ? 'ok' : ''}" data-do="open:status" title="Weekly research report">
        <span class="rp-t">${rep.ok ? '✓ ' : ''}Week ${rep.week} report · ${rep.daysLeft === 0 ? 'tonight' : `in ${rep.daysLeft} day${rep.daysLeft === 1 ? '' : 's'}`}</span>
        <div class="bar goal">${this.bar('rep', repPct, '')}</div>
        <small>${this.num('repTotal', rep.total)} / ${H.fmt(rep.req)} total stats</small></button>` : `<div class="hud-report ok"><span class="rp-t">Final days</span><small>The Master returns on day 100</small></div>`}`;

    const cond = g.character.condition(), pers = g.character.personality();
    const statsHtml = cfg.stats.keys.map((k) => {
      const v = r.stats[k], tier = SRS.Stats.tier(v), next = cfg.stats.tiers[tier + 1];
      const lo = cfg.stats.tiers[tier], tierPct = next ? ((v - lo) / (next - lo)) * 100 : 100;
      const up = prevStats && v > prevStats[k];
      return `<div class="st st-${k} ${up ? 'grew' : ''}" title="${STAT[k].name}: ${v} (${cfg.stats.tierNames[tier]})">
        ${this.statIcon(k)}<span class="st-n"><span class="long">${STAT[k].name}</span><span class="short">${STAT[k].short}</span></span><b>${this.num('s_' + k, v)}</b>
        <div class="bar">${this.bar('s_' + k, tierPct, '')}</div><small><span class="tier t${tier}">${cfg.stats.tierNames[tier]}</span>${next ? ` · next ${H.fmt(next)}` : ' · max tier'}</small></div>`;
    }).join('');
    const buffs = Object.keys(r.buffs).filter((b) => r.buffs[b]).map((b) => `<span class="chip c-buff">${({ focus: 'Focus: next Read ×2', stamina: 'Stamina: next Exercise', kindness: 'Kindness: next Help ×2', explore: 'Explorer: next Town', discount: 'Shop −20%' })[b] || b}</span>`).join('');
    const targets = g.quests.helpTargets();
    const blocked = g.blocked();
    const actionsHtml = Object.keys(ACTIONS).map((a) => {
      const A = ACTIONS[a], pv = g.actions.preview(a);
      let detail;
      if (a === 'sleep') detail = `<span class="pv-e plus">+${pv.energyGain} ${H.icon('bolt')}</span><span class="pv-s">${r.period === 2 ? 'Night’s sleep' : 'Nap'}</span>`;
      else detail = `<span class="pv-e">−${pv.cost} ${H.icon('bolt')}</span><span class="pv-s c-${pv.stat}">${this.statIcon(pv.stat)}+${pv.gain}</span>${pv.coins ? `<span class="pv-c">+${pv.coins}฿</span>` : ''}`;
      const repB = pv.penalty ? `<span class="pv-rep" title="Repeated action: less gain, more energy">Repeat ×${pv.repeat}</span>` : '';
      const qmark = a === 'help' && targets.length ? `<span class="pv-q">${targets.length} request${targets.length > 1 ? 's' : ''}</span>` : '';
      const can = pv.can && !blocked;
      return `<button class="act act-${a} ${pv.penalty ? 'is-repeat' : ''}" data-do="act:${a}" ${blocked ? 'disabled' : ''} aria-disabled="${!pv.can}" data-why="${esc(pv.reason || '')}" title="${esc(pv.can ? A.blurb : pv.reason)} (key ${A.key})">
        <span class="act-art"><i class="seal"></i><img src="${H.sprite(A.sprite)}" alt=""></span><span class="act-n">${A.name}</span><span class="act-d">${detail}</span>${repB}${qmark}<kbd>${A.key}</kbd>${!can && !blocked ? '<span class="act-lock">Sleep first</span>' : ''}</button>`;
    }).join('');
    const active = g.quests.active().length, ready = g.quests.active().filter((id) => g.quests.ready(id)).length;
    const panel = this.$('.rail-l'), cmds = this.$('.cmds');
    panel.innerHTML = `
      <div class="who" data-do="open:character" role="button" tabindex="0" aria-label="Open character screen">
        <span class="who-art"><img src="${H.sprite(cond.face)}" alt=""></span>
        <div class="who-txt"><b>${esc(r.name)}</b><small>${esc(pers.title)}</small>
          <div class="mood" title="Mood ${r.mood}/100"><span class="cond cond-${cond.id}">${cond.label}</span><div class="bar">${this.bar('mood', r.mood, '')}</div></div></div>
        <span class="who-go" aria-hidden="true">Talk ›</span>
      </div>
      <section class="sec sec-stats"><h2 class="sec-h"><span>Growth</span></h2><div class="stats">${statsHtml}</div></section>
      ${buffs ? `<div class="buffs">${buffs}</div>` : ''}
      <section class="sec sec-req"><h2 class="sec-h"><span>Requests</span></h2>${active ? `<div class="reqs">${g.quests.active().map((id) => {
        const q = SRS.QUESTS[id], ok = g.quests.ready(id);
        const i = q.steps.findIndex((st, n) => !g.quests.stepDone(id, n));
        return `<button class="req ${ok ? 'ready' : ''}" data-do="open:villagers"><img src="${SRS.PixelArt.npc(q.npc)}" alt=""><span><b>${esc(q.title)}</b><small>${ok ? 'Ready — turn it in' : esc(g.quests.stepText(id, i < 0 ? 0 : i))}</small></span></button>`;
      }).join('')}</div>` : `<button class="req empty" data-do="open:villagers"><span><b>No active requests</b><small>${g.quests.available().length ? `${g.quests.available().length} villager${g.quests.available().length > 1 ? 's need' : ' needs'} help — open Villagers` : 'Villagers will ask for help as days pass'}</small></span></button>`}</section>
      ${r.streak.count >= 2 && r.streak.action ? `<div class="objective">Repeated ${ACTIONS[r.streak.action].name} ×${r.streak.count} — try something different.</div>` : ''}`;
    cmds.innerHTML = `
      <div class="cmd-h"><span>Commands</span><small>${r.actionsLeft} left</small></div>
        <div class="acts">${actionsHtml}</div>
        <button class="btn lounge" data-do="lounge" ${blocked ? 'disabled' : ''} title="End the ${H.periodLabel(per).toLowerCase()} early (key L)"><b>Lounge</b><small>+${r.actionsLeft * cfg.energy.restPerUnusedAction} energy</small></button>
        <p class="acts-note">Shopping, gifts and items never use an action.</p>
`;
    if (r.ended) {
      cmds.innerHTML = `<div class="ended-card"><h2>The journey is complete</h2><p>Day ${r.day} has ended and the Master has returned.</p>
        <button class="btn primary" data-do="showEnding">See the ending again</button><button class="btn" data-do="newGame">Start a new journey</button></div>`;
    }
    const nb = this.$('.nav [data-do="open:villagers"]');
    if (nb) nb.classList.toggle('badge', ready > 0 || g.quests.available().length > 0);
    this.scene.el.dataset.period = per;
    // count-ups (delayed while fly-chips are travelling)
    const d = this.tweenDelay; this.tweenDelay = 0;
    const run = () => { this.juice.tweenIn(hud); this.juice.tweenIn(panel); this.juice.tweenIn(cmds); };
    if (d && this.prev) setTimeout(run, d); else run();
    if (prevStats) panel.querySelectorAll('.st.grew').forEach((el) => setTimeout(() => this.juice.pulse(el), d || 0));
    this.prev = { energy: r.energy, coins: r.coins, repTotal: rep ? rep.total : 0, w_energy: r.energy, w_rep: repPct, w_mood: r.mood, stats: Object.assign({}, r.stats) };
    cfg.stats.keys.forEach((k) => { this.prev['s_' + k] = r.stats[k]; const t = SRS.Stats.tier(r.stats[k]), nx = cfg.stats.tiers[t + 1], lo = cfg.stats.tiers[t]; this.prev['w_s_' + k] = nx ? ((r.stats[k] - lo) / (nx - lo)) * 100 : 100; });
  };

  // ---------------------------------------------------------------- Actions
  P.doAction = function (a, el) {
    const g = this.g;
    if (!g.run || g.blocked() || this.scene.busy || this.dialogOpen || this._running) return;
    const pv = g.actions.preview(a);
    if (!pv.can) {
      this.denied(el || this.$(`[data-do="act:${a}"]`), pv.reason);
      if (pv.reason.startsWith('Not enough')) {
        const l = g.character.line('tired');
        if (l) { this.scene.say(l.text, l.face); this.scene.react('act_collapse', 2000, 'shiver'); this.juice.burst('sweat', ...this.scene.pt('head'), 3); }
      }
      return;
    }
    if (a === 'help') {
      const t = g.quests.helpTargets();
      if (t.length) { this.screens.helpChooser(t); return; }
    }
    this.run(a);
  };
  P.chooseHelp = function (target) { this.closeScreen(); this.run('help', target === 'none' ? undefined : target); };
  P.run = async function (a, target) {
    const g = this.g, r = g.run, J = this.juice;
    const before = { day: r.day, period: r.period };
    this._running = true;
    this.lockActions(true);
    this.audio.sfx('click');
    // anticipation: a quick crouch before the action
    if (!this.reduced() && !g.sys.settings.fast) { J.squash(this.scene.sq, 'crouch'); await new Promise((res) => setTimeout(res, 140)); }
    await this.scene.cutscene(a);
    const res = g.actions.perform(a, target);
    this._running = false;
    this.lockActions(false);
    if (!res.ok) { this.toast(res.reason, 'bad'); this.refresh(); return; }
    // reaction: pose + squash + particles sized to the action
    const reactPose = { exercise: 'act_run', read: 'pose_book', town: 'body_front', help: 'act_pray2', sleep: 'act_collapse' }[a];
    const pose = res.line && !res.line.face.startsWith('face_') ? res.line.face : reactPose;
    this.scene.react(pose, 2400, a === 'sleep' ? 'land' : a === 'exercise' ? 'hop' : 'pop');
    const kind = { exercise: 'sweat', read: 'sparkle', town: 'heart', help: 'heart', sleep: 'zzz' }[a];
    J.feedback(a === 'sleep' ? 'small' : 'small', { kind, count: a === 'sleep' ? 3 : 6, shake: a === 'exercise' });
    if (res.line) this.scene.say(res.line.text, res.line.face, true);
    this.showChanges(res.changes);
    if (target && SRS.QUESTS[target]) this.toast(`Helped ${SRS.NPCS[SRS.QUESTS[target].npc].name}`, 'npc', SRS.QUESTS[target].title);
    this.afterTurn(before);
  };
  // Changes leave the character and land on the HUD/panel; numbers count up when they arrive.
  P.showChanges = function (changes, baseDelay) {
    const J = this.juice;
    let i = 0, flew = false;
    (changes || []).forEach((c) => {
      const x = H.change(c); if (!x.t) return;
      const delay = (baseDelay || 0) + i * 160; i++;
      let target = null;
      if (c.kind === 'stat') target = `.rail-l .st-${c.k}`;
      else if (c.kind === 'energy') target = '.hud-energy';
      else if (c.kind === 'coins') target = '.hud-coins';
      if (target) { J.fly(x.t, x.cls, target, delay); flew = true; }
      else if (c.kind === 'mood') this.scene.float(x.t, x.cls);
      if (c.kind === 'coins' && c.d > 0) setTimeout(() => { J.burst('coin', ...this.scene.pt('head'), 4); this.audio.sfx('coin'); }, delay);
    });
    if (flew) this.tweenDelay = (baseDelay || 0) + 900;
  };
  P.lounge = function () {
    const g = this.g;
    if (!g.run || g.blocked() || this.scene.busy || this.dialogOpen) return;
    const before = { day: g.run.day, period: g.run.period };
    const res = g.actions.lounge();
    if (!res.ok) return;
    this.audio.sfx('whoosh');
    if (res.energy) this.showChanges([{ kind: 'energy', d: res.energy }]);
    this.scene.react('pose_sit', 2000, 'land');
    this.afterTurn(before);
  };
  P.lockActions = function (on) { document.querySelectorAll('.act, .lounge').forEach((b) => { if (on) b.disabled = true; }); };
  P.afterTurn = function (before) {
    const r = this.g.run;
    if (r.day !== before.day && !r.ended) {
      this.scene.draw();
      this.scene.dayCurtain(r.day, `${100 - r.day} days until the Master returns`);
      this.audio.setMood('morning');
    } else if (r.period !== before.period) {
      const p = SRS.CONFIG.time.periods[r.period];
      this.scene.draw();
      this.scene.periodCard(H.periodLabel(p), `Day ${r.day}`);
      this.audio.sfx('whoosh');
      this.audio.setMood(p);
    }
    this.refresh();
    this.processQueue();
  };

  // ---------------------------------------------------------------- Scene dialogs (event queue)
  P.processQueue = function () {
    const g = this.g;
    if (!g.run || this.dialogOpen) return;
    const sc = g.events.current();
    if (!sc) { this.refresh(); return; }
    if (sc.type === 'ending') { this.screens.showEnding(sc.id, sc.rank, sc.first, sc.keepsake); return; }
    clearTimeout(this._qT);
    this._qT = setTimeout(() => this.showScene(sc), this.g.sys.settings.fast ? 50 : 700);
  };
  P.showScene = function (sc) {
    const g = this.g, r = g.run;
    if (this.dialogOpen || g.events.current() !== sc) return;
    this.dialogOpen = true;
    this.scene.bubbleEl.classList.remove('on');
    const d = this.$('#dialog');
    let pose = 'body_front', speaker = '', title = '', text = '', choices = null, fx = null, bg = null, kind = sc.type, cat = '', after = '';
    if (sc.type === 'event') {
      const e = SRS.EVENTS[sc.id];
      pose = e.pose; speaker = e.speaker ? H.fill(e.speaker, r) : ''; title = e.title || ''; text = U.fill(e.text, { name: r.name, player: r.player });
      fx = e.fx; bg = e.bg; cat = e.cat;
      if (e.choices) choices = e.choices.map((c, i) => {
        const chk = c.check || c.checkAny;
        const req = chk ? Object.keys(chk).map((k) => `${STAT[k].short} ${chk[k]}`).join(c.checkAny ? ' or ' : ' + ') : '';
        const ok = chk ? g.events.passCheck(c) : true;
        return `<button class="btn choice" data-do="choice:${i}" data-choice="${i}" style="--i:${i}"><kbd>${i + 1}</kbd><span>${esc(c.label)}</span>${req ? `<small class="${ok ? 'ok' : 'no'}">${ok ? 'Likely' : 'Risky'} · ${req}</small>` : ''}</button>`;
      }).join('');
      if (e.cat === 'stat') { this.audio.sfx('fanfare'); setTimeout(() => { const sr = this.juice.sceneRect() || { left: 0, top: 0, width: innerWidth, height: innerHeight }; this.juice.feedback('large', { kind: 'confetti', at: { x: sr.left + sr.width / 2, y: sr.top + sr.height * 0.3 } }); }, 250); }
      else if (e.cat === 'fixed') this.audio.sfx('bell');
      else if (fx) this.audio.sfx('whoosh');
    } else if (sc.type === 'eat') {
      const l = g.character.line('eat');
      pose = l ? l.face : 'face_happy'; title = 'Breakfast'; text = l ? l.text : 'Breakfast time.'; speaker = r.name;
    } else if (sc.type === 'gift') {
      if (sc.decor) {
        const l = g.character.line('decor_gift'), dd = SRS.DECOR[sc.decor];
        pose = l ? l.face : 'face_blush'; title = 'A Morning Gift'; speaker = r.name;
        text = l ? l.text : ''; after = `<span class="gift-show"><img src="${H.art(dd.art)}" alt=""><b>${esc(dd.name)}</b><small>${esc(dd.desc)}</small></span>`;
      } else { pose = 'face_shy'; title = 'A Morning Gift'; speaker = r.name; text = 'It presses some coins and a pressed flower into your hand. “I ran out of things to give. So — this.”'; }
    } else if (sc.type === 'report') {
      this.dialogOpen = false;
      this.screens.showReport(sc);
      return;
    }
    const isBust = pose && pose.startsWith('face_');
    this._voice = speaker && /Master/.test(speaker) ? 0.7 : 1.15;
    d.innerHTML = `<div class="dlg ${kind} cat-${cat} ${bg ? 'bg-' + bg : ''}">
        <div class="dlg-portrait ${isBust ? 'bust' : ''}">${fx ? `<img class="dlg-fx" src="${H.sprite(fx)}" alt="">` : ''}<img class="dlg-pose" data-pose="${pose}" src="${H.sprite(pose)}" alt=""></div>
        <div class="dlg-body">
          ${title ? `<h3>${cat === 'stat' ? '<span class="ribbon">Milestone</span>' : ''}${esc(title)}</h3>` : ''}${speaker ? `<div class="speaker">${speaker}</div>` : ''}
          <p class="dlg-text" data-do="skipType"></p>
          <div class="dlg-choices hold">${choices || `<button class="btn primary" data-do="next">Continue <kbd>Enter</kbd></button>`}</div>
        </div></div>`;
    d.classList.add('on');
    this.$('.msgbox').classList.add('has-dlg');
    if (root.matchMedia('(max-width: 900px)').matches) { const mb = this.$('.msgbox'); const rr = mb.getBoundingClientRect(); if (rr.bottom > innerHeight - 80 || rr.top < 0) mb.scrollIntoView({ block: 'center', behavior: this.reduced() ? 'auto' : 'smooth' }); }
    d.querySelector('.dlg').onclick = (ev) => { if (this._tfx && this._tfx.typing && !ev.target.closest('button')) this.finishType(); };
    this.type(d.querySelector('.dlg-text'), text, { emotion: SRS.TextFX.emotionOf(pose, { speaker }), after });
    this.refresh();
    this.audio.sfx('page');
    if (sc.type === 'gift') setTimeout(() => { const gi = d.querySelector('.gift-show img'); if (gi) { const rr = gi.getBoundingClientRect(); this.juice.burst('sparkle', rr.left + rr.width / 2, rr.top + rr.height / 2, 10); this.audio.sfx('unlock'); } }, 300);
    const first = d.querySelector('.dlg-choices button'); if (first) setTimeout(() => first.focus({ preventScroll: true }), 30);
  };
  // Typewriter driven by the speaker's emotion (see TextFX). The portrait "talks" in the same mood while typing.
  P.type = function (el, text, opts) {
    opts = opts || {};
    this._typeEl = el;
    const portrait = this.$('#dialog .dlg-portrait');
    const emo = opts.emotion || 'neutral';
    if (portrait) { portrait.className = portrait.className.replace(/\bemo-\w+/g, '').trim(); portrait.classList.add('talk', 'emo-' + emo); }
    const box = el.closest('.dlg-body') && el.closest('.dlg-body').querySelector('.dlg-choices');
    if (box) box.classList.add('hold');
    this._tfx = SRS.TextFX.play(el, text, Object.assign({}, opts, { voice: this._voice || 1, onDone: () => {
      if (portrait) portrait.classList.remove('talk');
      if (box) { box.classList.remove('hold'); const f = box.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
    } }));
  };
  P.finishType = function () { if (this._tfx) this._tfx.finish(); };
  // Idle message box: the Mini Shaman's latest words, typed in its current mood.
  P.msgSay = function (text, face, voiced) {
    const box = this.$('.msg-idle');
    if (!box || !this.g.run) return;
    const sp = face && face.startsWith('face_') && SRS.SPRITES[face];
    box.innerHTML = `${sp ? `<img class="msg-face" src="${sp.src}" alt="">` : ''}<div class="msg-main"><div class="msg-name">${esc(this.g.run.name)}</div><p class="msg-text"></p></div>`;
    box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
    const p = box.querySelector('.msg-text');
    SRS.TextFX.play(p, text, { emotion: SRS.TextFX.emotionOf(face || this.scene.pose), mute: !voiced, delay: 60 });
    if (!voiced) this.audio.sfx('blip');
  };
  P.msgIdle = function () {
    const box = this.$('.msg-idle');
    if (!box || !this.g.run) return;
    box.innerHTML = `<div class="msg-main"><div class="msg-name">${esc(this.g.run.name)}</div><p class="msg-text muted"><span class="pc-only">Choose a command on the right, or click ${esc(this.g.run.name)} to talk.</span><span class="ph-only">Choose a command below, or tap ${esc(this.g.run.name)} to talk.</span></p></div>`;
  };
  P.pickChoice = function (i) {
    const g = this.g, r = g.run, J = this.juice;
    this.finishType();
    const d = this.$('#dialog');
    const btn = d.querySelector(`[data-choice="${i}"]`);
    if (btn) { btn.classList.add('picked'); J.squash(btn, 'pop'); }
    const res = g.events.resolve(i);
    const pose = res.pose || null;
    const portrait = d.querySelector('.dlg-portrait'), pimg = d.querySelector('.dlg-pose');
    if (pose && pimg) { pimg.src = H.sprite(pose); portrait.classList.toggle('bust', pose.startsWith('face_')); J.squash(pimg, res.check === 'fail' ? 'shiver' : 'hop'); }
    d.querySelector('.dlg-choices').innerHTML = `<div class="result ${res.check || ''}">${res.check ? `<b class="check">${res.check === 'success' ? 'Success!' : 'Not quite…'}</b>` : ''}${res.choice ? `<i>${esc(res.choice)}</i>` : ''}</div>
      <div class="chips pop-in">${H.chips(res.changes)}</div><button class="btn primary" data-do="next">Continue <kbd>Enter</kbd></button>`;
    this.type(d.querySelector('.dlg-text'), U.fill(res.text || '', { name: r.name, player: r.player }), { emotion: SRS.TextFX.emotionOf(pose || (pimg && pimg.dataset.pose) || 'body_front') });
    if (res.check === 'success') { this.audio.sfx('success'); const rr = portrait.getBoundingClientRect(); J.feedback('medium', { kind: 'sparkle', at: { x: rr.left + rr.width / 2, y: rr.top + rr.height * 0.4 }, shake: false }); }
    else if (res.check === 'fail') { this.audio.sfx('deny'); J.shakeEl(d.querySelector('.dlg'), 7); }
    else this.audio.sfx('good');
    this.feedback(res.changes);
    d.querySelector('[data-do="next"]').focus({ preventScroll: true });
    this.refresh();
  };
  P.dialogNext = function () {
    const g = this.g, sc = g.events.current();
    if (!sc) { this.closeDialog(); return; }
    if (this._typeEl && this._typeEl.classList.contains('typing')) { this.finishType(); return; }
    if (!sc.resolved) {
      const res = g.events.resolve(0);
      this.feedback(res.changes);
      if (res.changes && res.changes.length && !this._showedChips) {
        this._showedChips = true;
        const d = this.$('#dialog .dlg-choices');
        d.innerHTML = `<div class="chips pop-in">${H.chips(res.changes)}</div><button class="btn primary" data-do="next">Continue <kbd>Enter</kbd></button>`;
        d.querySelector('button').focus({ preventScroll: true });
        this.audio.sfx('good');
        this.refresh();
        return;
      }
    }
    this._showedChips = false;
    g.events.dismiss();
    this.closeDialog();
    this.refresh();
    this.processQueue();
  };
  P.closeDialog = function () {
    const d = this.$('#dialog');
    d.classList.remove('on');
    d.innerHTML = '';
    this.$('.msgbox').classList.remove('has-dlg');
    this.dialogOpen = false;
    this.scene.renderDecor();
    if (!this.g.run || !this.g.run.queue.length) this.scene.rest();
  };
  P.feedback = function (changes) {
    (changes || []).forEach((c) => {
      if (c.kind === 'decor' || c.kind === 'spirit' || c.kind === 'note') { this.audio.sfx('unlock'); const x = H.change(c); this.toast(x.t, 'unlock'); }
      if (c.kind === 'item' && c.n > 0) this.toast(H.change(c).t, 'item');
      if (c.kind === 'coins' && c.d > 0) this.audio.sfx('coin');
    });
  };

  // ---------------------------------------------------------------- Sheets / toasts / confirm
  P.openScreen = function (name, arg) { this.screens.open(name, arg); };
  P.closeScreen = function () { this.screens.close(); };
  P.toast = function (msg, kind, sub) {
    const box = this.$('#toasts');
    const t = document.createElement('div');
    t.className = 'toast t-' + (kind || 'info');
    t.innerHTML = `<b>${esc(msg)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`;
    box.appendChild(t);
    while (box.children.length > 3) box.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 3400);
    setTimeout(() => t.remove(), 3900);
  };
  P.confirm = function (msg, yesLabel, onYes) {
    const c = this.$('#confirm');
    this._confirmYes = onYes;
    c.innerHTML = `<div class="confirm-box" role="alertdialog" aria-modal="true"><p>${esc(msg)}</p><div class="row"><button class="btn" data-do="confirmNo">Cancel</button><button class="btn danger" data-do="confirmYes">${esc(yesLabel)}</button></div></div>`;
    c.classList.add('on');
    c.querySelector('[data-do="confirmNo"]').focus();
  };
  P.closeConfirm = function () { const c = this.$('#confirm'); c.classList.remove('on'); c.innerHTML = ''; };

  SRS.UI = UI;
})(typeof window !== 'undefined' ? window : globalThis);
