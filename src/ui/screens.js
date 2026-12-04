/* Screens: every sheet/modal interface (character, status, bag, shop, villagers, home, collection, save/load,
   settings, how-to, new game, help chooser, weekly report, ending). */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const U = SRS.U, esc = U.esc;

  function Screens(ui) { this.ui = ui; this.g = ui.g; this.state = { bag: 'all', shop: 'all', vil: 'requests', col: 'endings', slot: null }; }
  const P = Screens.prototype;
  const H = () => SRS.UIH;

  P.$ = function (s) { return document.querySelector(s); };
  P.open = function (name, arg) {
    const g = this.g;
    const needsRun = ['character', 'status', 'bag', 'shop', 'villagers', 'home', 'help'].includes(name);
    if (needsRun && (!g.run || g.run.ended)) return;
    if (needsRun && this.ui.dialogOpen) return;
    this.current = name; this.arg = arg;
    this.ui.setActiveTab(name);
    const wrap = this.$('#sheet');
    document.querySelectorAll('.fly-chip').forEach((c) => c.remove());
    wrap.className = 'sheet-wrap on s-' + name;
    this.render();
    this.ui.audio.sfx('whoosh');
    const f = wrap.querySelector('.sheet-body button, .sheet-body input');
    const closeBtn = wrap.querySelector('.sheet-close');
    setTimeout(() => (closeBtn || f) && (closeBtn || f).focus({ preventScroll: true }), 20);
  };
  P.close = function () {
    const wrap = this.$('#sheet');
    if (!wrap.classList.contains('on')) return;
    const wasReport = this.current === 'report';
    this.ui.setActiveTab(null);
    this.ui.audio.sfx('close');
    wrap.className = 'sheet-wrap';
    wrap.querySelector('.sheet').innerHTML = '';
    this.current = null;
    if (this.g.run && !this.$('#game').hidden) this.ui.refresh();
    if (wasReport) this.ui.processQueue();
  };
  P.frame = function (title, body, opts) {
    opts = opts || {};
    return `<header class="sheet-head"><h2>${title}</h2>${opts.sub ? `<span class="sub">${opts.sub}</span>` : ''}
      ${opts.noClose ? '' : `<button class="sheet-close" data-do="close" aria-label="Close">${H().icon('close')}</button>`}</header>
      ${opts.tabs || ''}<div class="sheet-body">${body}</div>${opts.foot ? `<footer class="sheet-foot">${opts.foot}</footer>` : ''}`;
  };
  P.render = function () {
    const fn = this['r_' + this.current];
    if (!fn) return;
    this.$('#sheet .sheet').innerHTML = fn.call(this, this.arg);
    const after = this['after_' + this.current];
    if (after) after.call(this);
  };
  P.tabs = function (key, list, cmd) {
    return `<div class="tabs" role="tablist">${list.map(([id, label]) => `<button role="tab" aria-selected="${this.state[key] === id}" class="${this.state[key] === id ? 'on' : ''}" data-do="${cmd}:${id}">${label}</button>`).join('')}</div>`;
  };

  P.command = function (cmd, arg, el) {
    const g = this.g, ui = this.ui, h = H();
    const done = (res, okMsg) => {
      if (!res.ok) { ui.toast(res.reason || 'Can’t do that.', 'bad'); ui.audio.sfx('bad'); return false; }
      if (okMsg) ui.toast(okMsg, 'good');
      return true;
    };
    switch (cmd) {
      // character
      case 'talk': { const r = g.character.talk(); this.charSay(r.line, r.gained ? `+${r.gained} Affection` : '', false, r.gained ? 'heart' : null); if (r.gained) ui.audio.sfx('good'); else ui.audio.sfx('blip'); break; }
      case 'pat': { const r = g.character.pat(); this.charSay(r.line, r.gained ? `+${r.gained} Affection` : '', false, r.gained ? 'heart' : 'shiver'); ui.audio.sfx(r.gained ? 'boop' : 'deny'); break; }
      case 'give': { const r = g.inventory.give(arg); if (done(r)) { ui.audio.sfx('fanfare'); this.render(); this.charSay(r.line, h.chips(r.changes), true, 'gift'); } break; }
      // bag
      case 'bagTab': this.state.bag = arg; this.render(); break;
      case 'use': { const r = g.inventory.use(arg); if (done(r)) { ui.audio.sfx('good'); ui.toast(`Used ${SRS.ITEMS[arg].name}`, 'item', r.changes.map((c) => h.change(c).t).join(' · ')); if (r.line) ui.scene.say(r.line.text); this.render(); ui.refresh(); } break; }
      // shop
      case 'shopTab': this.state.shop = arg; this.render(); break;
      case 'buy': { const r = g.shop.buy(arg); if (done(r)) { ui.audio.sfx('coin'); if (el) { const rr = el.getBoundingClientRect(); ui.juice.burst('coin', rr.left + rr.width / 2, rr.top, 5); ui.juice.burst('sparkle', rr.left + rr.width / 2, rr.top, 4); } ui.toast(`Bought ${g.shop.entry(arg).name}`, 'item', `−${r.price} ฿ · delivered by Mali`); ui.feedback(r.changes.filter((c) => c.kind === 'decor')); this.render(); ui.refresh(); } break; }
      // villagers
      case 'vTab': this.state.vil = arg; this.render(); break;
      case 'accept': { const r = g.quests.accept(arg); if (done(r, `Accepted: ${SRS.QUESTS[arg].title}`)) { ui.audio.sfx('success'); this.render(); } break; }
      case 'turnin': { const r = g.quests.turnIn(arg); if (done(r)) { ui.audio.sfx('fanfare'); ui.juice.feedback('medium', { kind: 'confetti', at: { x: innerWidth / 2, y: innerHeight * 0.35 }, count: 26, shake: false }); ui.toast(`Request complete: ${SRS.QUESTS[arg].title}`, 'quest', r.changes.map((c) => h.change(c).t).join(' · ')); ui.feedback(r.changes); this.state.vil = 'requests'; this.render(); this.flash(`<b>${esc(SRS.NPCS[SRS.QUESTS[arg].npc].name)}:</b> “${esc(r.text)}”<div class="chips">${h.chips(r.changes)}</div>`); if (r.line) ui.scene.say(r.line.text); } break; }
      case 'abandon': ui.confirm(`Give up “${SRS.QUESTS[arg].title}”? Progress on it will be lost.`, 'Give up', () => { g.quests.abandon(arg); this.render(); }); break;
      // home
      case 'slot': this.state.slot = arg; this.render(); break;
      case 'place': { const r = g.decor.place(this.state.slot, arg === 'none' ? null : arg); if (done(r)) { ui.audio.sfx('good'); ui.scene.renderDecor(); this.render(); } break; }
      // collection
      case 'colTab': this.state.col = arg; this.render(); break;
      // save / load
      case 'saveSlot': { if (g.saveSlot(arg)) { ui.toast(`Saved to slot ${arg}`, 'good'); ui.audio.sfx('good'); } else ui.toast('Could not write to storage. Use Copy save code instead.', 'bad'); this.render(); break; }
      case 'loadSlot': { const go = () => { const r = arg === 'auto' ? g.loadRun() : g.loadSlot(arg); if (r.run) { ui.toast('Journey loaded', 'good'); if (r.warning) ui.toast(r.warning, 'warn'); ui.enterGame(true); } else ui.toast(r.error || 'Nothing to load.', 'bad'); };
        if (g.run && !g.run.ended && arg !== 'auto') ui.confirm('Load this slot? Unsaved progress since your last autosave is kept in the autosave, but the current journey will be replaced.', 'Load', go); else go(); break; }
      case 'delSlot': ui.confirm(`Delete save slot ${arg}? This can’t be undone.`, 'Delete', () => { g.saves.deleteSlot(arg); this.render(); }); break;
      case 'copyCode': {
        const ta = this.$('#exportBox');
        ta.value = g.saves.exportCode(g.run, g.sys); ta.hidden = false; ta.select();
        const ok = () => ui.toast('Save code copied', 'good', 'Paste it into Import on any device');
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(ok, () => ui.toast('Select the code below and copy it manually', 'warn'));
        else ui.toast('Select the code below and copy it manually', 'warn');
        break;
      }
      case 'downloadJson': {
        try {
          const blob = new Blob([g.saves.exportJSON(g.run, g.sys)], { type: 'application/json' });
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
          a.download = `shaman-raising-sim-${g.run ? 'day' + g.run.day : 'collection'}.json`;
          document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
        } catch (e) { ui.toast('Download is not available here. Use Copy save code.', 'bad'); }
        break;
      }
      case 'importCode': this.doImport(this.$('#importBox').value); break;
      case 'pickFile': this.$('#importFile').click(); break;
      // settings
      case 'toggle': { const s = g.sys.settings; s[arg] = !s[arg]; g.saveSystem(); if (arg === 'music') ui.audio.apply(); this.render(); break; }
      case 'resetSys': ui.confirm('Erase all endings, collection and encyclopedia progress? Your current journey is kept.', 'Erase collection', () => { g.resetSystem(); ui.audio.settings = g.sys.settings; ui.toast('Collection erased', 'warn'); this.render(); }); break;
      case 'quitTitle': this.g.autosave(); this.close(); ui.showTitle(); break;
      // new game
      case 'keepsake': this.state.keepsake = arg === 'none' ? null : arg; this.$('#sheet').querySelectorAll('.ks').forEach((b) => b.classList.toggle('on', b.dataset.do === 'keepsake:' + arg)); break;
      case 'start': {
        const name = (this.$('#ngName').value || 'Kapingkapor').trim().slice(0, 16) || 'Kapingkapor';
        const player = (this.$('#ngPlayer').value || 'Caretaker').trim().slice(0, 16) || 'Caretaker';
        const begin = () => ui.startNew({ name, player, keepsake: this.state.keepsake || null });
        if (g.hasRun() && g.saves.slotInfo('auto') && !g.saves.slotInfo('auto').ended) ui.confirm('Start a new journey? Your current journey’s autosave will be replaced (endings and collection are kept forever).', 'Start new journey', begin);
        else begin();
        break;
      }
      // report & ending
      case 'reportDone': { this.g.events.dismiss(); this.close(); break; }
      case 'endingNew': this.close(); this.open('newgame'); break;
      case 'endingCol': this.state.col = 'endings'; this.open('collection'); break;
    }
  };

  P.flash = function (html) {
    const b = this.$('#sheet .sheet-body');
    if (!b) return;
    const d = document.createElement('div'); d.className = 'flash'; d.innerHTML = html;
    b.prepend(d);
  };
  P.charSay = function (line, extra, isHtml, fx) {
    const box = this.$('#charSay'); if (!box || !line) return;
    const img = this.$('#charBust'), J = this.ui.juice;
    if (img) {
      img.src = H().sprite(line.face);
      J.squash(img, fx === 'shiver' ? 'shiver' : 'hop');
      const rr = img.getBoundingClientRect();
      if (fx === 'heart' || fx === 'gift') J.burst('heart', rr.left + rr.width / 2, rr.top + rr.height * 0.25, fx === 'gift' ? 9 : 4);
      if (fx === 'gift') J.burst('sparkle', rr.left + rr.width / 2, rr.top + rr.height * 0.3, 8);
    }
    box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
    box.innerHTML = `<p></p>${extra ? `<div class="chips">${isHtml ? extra : `<span class="chip c-aff">${esc(extra)}</span>`}</div>` : ''}`;
    SRS.TextFX.play(box.querySelector('p'), line.text, { emotion: SRS.TextFX.emotionOf(line.face) });
    this.ui.refresh();
    const t = this.$('#charTalkState'); if (t) t.innerHTML = this.talkState();
  };
  P.talkState = function () {
    const r = this.g.run, k = this.g.time.periodKey();
    return `Talk: ${r.talked === k ? 'done this period' : '+2 Affection'} · Pat: ${r.patted === k ? 'done this period' : r.stats.aff >= SRS.CONFIG.interaction.patAffMin ? '+3 Affection' : 'it might not like that yet'}`;
  };

  // ---------------------------------------------------------------- Character
  P.r_character = function () {
    const g = this.g, r = g.run, h = H(), cond = g.character.condition(), pers = g.character.personality();
    const gifts = g.inventory.list().filter((x) => x.it.cat === 'gift');
    const greet = g.character.line(r.stats.emp >= 300 || r.stats.aff >= 300 ? 'talk' : 'idle') || { text: '…', face: cond.face };
    r.memory.pop(); // previewing a line shouldn't count as "used"
    this._greet = greet;
    return this.frame(esc(r.name), `
      <div class="char">
        <div class="char-portrait"><img id="charBust" src="${h.sprite(greet.face || cond.face)}" alt="${esc(r.name)}"></div>
        <div class="char-side">
          <div class="char-say" id="charSay"><p>${esc(greet.text)}</p></div>
          <div class="row wrap">
            <button class="btn primary" data-do="talk">Talk</button>
            <button class="btn" data-do="pat">Pat head</button>
          </div>
          <small class="muted" id="charTalkState">${this.talkState()}</small>
          <h3>Give a gift <small class="muted">free · no action used</small></h3>
          ${gifts.length ? `<div class="gift-row">${gifts.map((x) => `<button class="item-mini" data-do="give:${x.id}" title="${esc(x.it.desc)}"><img src="${h.art(x.it.art)}" alt=""><span>${esc(x.it.name)}</span><b>×${x.n}</b></button>`).join('')}</div>` : `<p class="muted">No gifts in your bag. Mali’s shop sells khanom, comics, ribbons and plushies.</p>`}
          <dl class="char-facts"><dt>Condition</dt><dd class="cond cond-${cond.id}">${cond.label}</dd><dt>Mood</dt><dd>${r.mood}/100</dd><dt>Personality</dt><dd>${esc(pers.title)}</dd></dl>
        </div>
      </div>`, { sub: 'Character' });
  };

  P.after_character = function () {
    const p = this.$('#charSay p'), gr = this._greet;
    if (p && gr) SRS.TextFX.play(p, gr.text, { emotion: SRS.TextFX.emotionOf(gr.face || 'face_neutral'), delay: 200 });
  };

  // ---------------------------------------------------------------- Status
  P.r_status = function () {
    const g = this.g, r = g.run, h = H(), cfg = SRS.CONFIG, pers = g.character.personality();
    const lean = g.endings.leaning();
    const tierFx = {
      str: ['Frail; tires easily', 'Sturdier', `Activities cost ${Math.round(g.energy.strengthReduction() * 100)}% less Energy`, 'Tireless'],
      emp: ['Rarely greets you', 'Greets you', 'Shows concern for you', 'Village confidant'],
      wit: ['Clumsy and confused', 'Thoughtful', 'Acts like the Master', 'The Master’s echo'],
      aff: ['Distant', 'Warming up', 'Gives a decoration every morning', 'Family'],
    };
    const stats = cfg.stats.keys.map((k) => {
      const v = r.stats[k], t = SRS.Stats.tier(v), next = cfg.stats.tiers[t + 1];
      return `<div class="stat-row st-${k}"><div class="stat-top"><b>${h.STAT[k].name}</b><span>${h.fmt(v)} <small>/ ${h.fmt(cfg.stats.cap)}</small></span></div>
        <div class="bar big"><i style="width:${(v / cfg.stats.cap) * 100}%"></i>${cfg.stats.tiers.slice(1).map((x) => `<em style="left:${(x / cfg.stats.cap) * 100}%"></em>`).join('')}</div>
        <small><b>${cfg.stats.tierNames[t]}</b> — ${tierFx[k][t]}${next ? ` · next tier at ${h.fmt(next)}` : ''} · mastery +${g.stats.mastery(k)}</small></div>`;
    }).join('');
    const reps = r.reports.map((x) => `<li class="${x.passed ? 'pass' : 'fail'}"><b>Week ${x.week}</b><span>${h.fmt(x.total)} / ${h.fmt(x.req)}</span><em>${x.passed ? (x.focused ? 'Passed · focused' : 'Passed') : 'Missed'}</em></li>`).join('');
    const rep = g.reports.status();
    const daily = r.daily.concat([{ d: r.day, str: r.stats.str, emp: r.stats.emp, wit: r.stats.wit, aff: r.stats.aff }]);
    const max = Math.max(100, ...daily.map((d) => Math.max(d.str, d.emp, d.wit, d.aff)));
    const line = (k) => daily.map((d, i) => `${i ? 'L' : 'M'}${((d.d - 1) / 99) * 300},${120 - (d[k] / max) * 115}`).join(' ');
    const chart = daily.length > 1 ? `<svg class="chart" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="Stat growth by day">${cfg.stats.keys.map((k) => `<path d="${line(k)}" class="ln-${k}" vector-effect="non-scaling-stroke"/>`).join('')}</svg><div class="legend">${cfg.stats.keys.map((k) => `<span class="lg-${k}">${h.STAT[k].name}</span>`).join('')}<span class="muted">Day 1 → 100</span></div>` : '<p class="muted">The growth chart appears after the first day.</p>';
    return this.frame('Status', `
      <div class="status-grid">
        <section><h3>Stats</h3>${stats}
          <p class="muted small">Total ${h.fmt(SRS.Stats.total(r.stats))}. Mastery adds +1 to an activity’s gain for every ${cfg.stats.masteryStep} points (max +${cfg.stats.masteryMax}).</p></section>
        <section><h3>${esc(pers.title)}</h3><ul class="traits">${pers.traits.map(([k, t]) => `<li class="tr-${k}"><b>${h.STAT[k].short}</b> ${esc(t)}</li>`).join('')}</ul>
          <h3>Growth</h3>${chart}
          <h3>Path ahead</h3><p>Leaning toward: <b>${esc(lean.title)}</b> <small class="muted">(${esc(lean.kind)})</small></p>
          <p class="muted small">The ending follows the highest stat. If the second-highest is within 15% of it, the ending blends both.</p></section>
        <section><h3>Weekly research reports</h3>
          ${rep ? `<p>Next report: <b>day ${rep.day}</b> (week ${rep.week}). Needs <b>${h.fmt(rep.req)}</b> total stats — you have ${h.fmt(rep.total)}. Specialising is fine: only the total counts.</p>` : '<p>All reports are done. The Master returns on day 100.</p>'}
          ${reps ? `<ul class="reports">${reps}</ul>` : '<p class="muted">No reports sent yet.</p>'}
          <h3>Record</h3><dl class="facts"><dt>Exercise</dt><dd>${r.counts.exercise}</dd><dt>Read</dt><dd>${r.counts.read}</dd><dt>Town visits</dt><dd>${r.counts.town}</dd><dt>Helped</dt><dd>${r.counts.help}</dd><dt>Slept</dt><dd>${r.counts.sleep}</dd><dt>Requests done</dt><dd>${g.quests.claimed().length}</dd></dl></section>
      </div>`, { sub: `Day ${r.day} · ${esc(r.name)}` });
  };

  // ---------------------------------------------------------------- Inventory
  P.r_bag = function () {
    const g = this.g, h = H(), cat = this.state.bag;
    const list = g.inventory.list().filter((x) => cat === 'all' || x.it.cat === cat);
    const tabs = this.tabs('bag', [['all', 'All'], ['food', 'Food'], ['gift', 'Gifts'], ['boost', 'Boosters'], ['tool', 'Tools'], ['gear', 'Gear']], 'bagTab');
    const body = list.length ? `<div class="items">${list.map((x) => {
      let btn = '';
      if (x.gear) btn = '<span class="tag">Equipped</span>';
      else if (x.it.cat === 'gift') btn = `<button class="btn small" data-do="give:${x.id}">Give</button>`;
      else if (x.it.use || x.it.buff) btn = `<button class="btn small primary" data-do="use:${x.id}">Use</button>`;
      else btn = '<span class="tag">Auto</span>';
      return `<div class="item"><img src="${h.art(x.it.art)}" alt=""><div><b>${esc(x.it.name)}</b>${x.gear ? '' : ` <span class="qty">×${x.n}</span>`}<small>${esc(x.it.desc)}</small></div>${btn}</div>`;
    }).join('')}</div>` : `<p class="empty">Nothing here yet. <button class="btn small" data-do="open:shop">Visit Mali’s shop</button></p>`;
    return this.frame('Bag', body, { tabs, sub: 'Using items never costs an action' });
  };
  P.after_bag = function () {
    // "Give" from the bag goes through the character screen so you can see the reaction
    this.$('#sheet').querySelectorAll('[data-do^="give:"]').forEach((b) => (b.dataset.do = 'open:character'));
  };

  // ---------------------------------------------------------------- Shop
  P.r_shop = function () {
    const g = this.g, r = g.run, h = H(), cat = this.state.shop;
    const list = SRS.SHOP_STOCK.map((k) => g.shop.entry(k)).filter((e) => cat === 'all' || e.cat === cat);
    const tabs = this.tabs('shop', [['all', 'All'], ['food', 'Food'], ['gift', 'Gifts'], ['boost', 'Boosters'], ['tool', 'Tools'], ['gear', 'Gear'], ['deco', 'Decor']], 'shopTab');
    const body = `${r.buffs.discount ? '<p class="flash">Mali’s sale: 20% off your next purchase.</p>' : ''}<div class="items shop">${list.map((e) => {
      const st = g.shop.status(e.key), price = g.shop.price(e.key);
      const have = e.deco ? '' : r.inv[e.id] ? `<span class="qty">have ${r.inv[e.id]}</span>` : '';
      return `<div class="item ${st}"><img src="${h.art(e.art)}" alt=""><div><b>${esc(e.name)}</b> ${have}<small>${esc(e.desc)}</small></div>
        ${st === 'owned' ? '<span class="tag">Owned</span>' : `<button class="btn small ${st === 'ok' ? 'primary' : ''}" data-do="buy:${e.key}" ${st === 'poor' ? 'disabled' : ''}>${h.icon('coin')} ${price}</button>`}</div>`;
    }).join('')}</div>`;
    return this.frame('Mali’s Store', body, { tabs, sub: `You have ${h.icon('coin')} <b>${h.fmt(r.coins)}</b> · Delivered to your door — buying never uses an action` });
  };

  // ---------------------------------------------------------------- Villagers & Requests
  P.r_villagers = function () {
    const g = this.g, r = g.run, h = H(), tab = this.state.vil, Q = g.quests;
    const tabs = this.tabs('vil', [['requests', `Requests${Q.available().length ? ` (${Q.available().length} new)` : ''}`], ['people', 'Villagers'], ['done', 'Completed']], 'vTab');
    const qcard = (id, mode) => {
      const q = SRS.QUESTS[id], n = SRS.NPCS[q.npc];
      const steps = q.steps.map((s, i) => `<li class="${Q.stepDone(id, i) ? 'ok' : ''}">${esc(Q.stepText(id, i))}</li>`).join('');
      const rw = q.reward;
      const rewards = [rw.coins ? `${rw.coins} ฿` : '', ...Object.keys(rw.stats || {}).map((k) => k === 'top' ? `+${rw.stats[k]} to your highest stat` : `+${rw.stats[k]} ${h.STAT[k].name}`),
        ...Object.keys(rw.items || {}).map((k) => `${rw.items[k]}× ${SRS.ITEMS[k].name}`), rw.decor ? `Decoration: ${SRS.DECOR[rw.decor].name}` : '', rw.spirit ? 'A spirit encounter' : '', rw.note ? 'A research note' : ''].filter(Boolean).join(' · ');
      let btns = '';
      if (mode === 'avail') btns = `<button class="btn small primary" data-do="accept:${id}">Accept</button>`;
      if (mode === 'active') btns = Q.ready(id) ? `<button class="btn small primary glow" data-do="turnin:${id}">Turn in</button>` : `<button class="btn small ghost" data-do="abandon:${id}">Give up</button>`;
      return `<article class="quest ${mode} ${mode === 'active' && Q.ready(id) ? 'ready' : ''}"><img class="npc-face" src="${SRS.PixelArt.npc(q.npc)}" alt=""><div>
        <h4>${esc(q.title)} <small>${esc(n.name)}</small></h4><p>${esc(q.desc)}</p>${mode !== 'done' ? `<ul class="steps">${steps}</ul>` : `<p class="muted">“${esc(q.done)}”</p>`}
        <small class="reward">Reward: ${esc(rewards)}</small></div>${btns}</article>`;
    };
    let body = '';
    if (tab === 'requests') {
      const act = Q.active(), av = Q.available();
      body = `<p class="muted small">Help progress comes from the <b>Help Villagers</b> activity — you’ll be asked whom to help. Up to ${SRS.CONFIG.quests.maxActive} requests at once.</p>
        <h3>Active (${act.length}/${SRS.CONFIG.quests.maxActive})</h3>${act.length ? act.map((id) => qcard(id, 'active')).join('') : '<p class="muted">None. Accept a request below.</p>'}
        <h3>Available</h3>${av.length ? av.map((id) => qcard(id, 'avail')).join('') : '<p class="muted">No new requests right now. More appear as the days pass and as you finish earlier ones.</p>'}`;
    } else if (tab === 'people') {
      const known = g.npcs.known();
      body = known.length ? `<div class="people">${known.map((id) => { const n = SRS.NPCS[id], t = g.npcs.tier(id); return `<article class="npc"><img class="npc-face big" src="${SRS.PixelArt.npc(id)}" alt=""><div><h4>${esc(n.name)}</h4><small>${esc(n.role)}</small>
        <div class="hearts" aria-label="Friendship ${t + 1} of 3">${[0, 1, 2].map((i) => `<i class="${i <= t ? 'on' : ''}"></i>`).join('')}<span>${['Acquaintance', 'Friendly', 'Close'][t]}</span></div><p>“${esc(g.npcs.line(id))}”</p></div></article>`; }).join('')}</div>` : '<p class="muted">You haven’t met anyone yet. Visit town or accept a request.</p>';
    } else {
      const done = Q.claimed();
      body = done.length ? done.map((id) => qcard(id, 'done')).join('') : '<p class="muted">No completed requests yet.</p>';
    }
    return this.frame('Villagers', body, { tabs });
  };
  P.helpChooser = function (targets) {
    this.open('help', targets);
  };
  P.r_help = function (targets) {
    const g = this.g;
    return this.frame('Help whom?', `<div class="help-list">${targets.map((id) => { const q = SRS.QUESTS[id]; const i = q.steps.findIndex((s) => s.type === 'help'); return `<button class="btn help-pick" data-do="helpTarget:${id}"><img class="npc-face" src="${SRS.PixelArt.npc(q.npc)}" alt=""><span><b>${esc(SRS.NPCS[q.npc].name)}</b><small>${esc(q.title)} · ${esc(g.quests.stepText(id, i))}</small></span></button>`; }).join('')}
      <button class="btn help-pick" data-do="helpTarget:none"><span><b>General chores</b><small>Help around the village without a specific request</small></span></button></div>`, { sub: 'Help Villagers · same Empathy either way' });
  };

  // ---------------------------------------------------------------- Home decoration
  P.r_home = function () {
    const g = this.g, r = g.run, h = H();
    const slot = this.state.slot && SRS.DECOR_SLOTS.find((s) => s.id === this.state.slot);
    const avail = g.decor.available();
    const slots = SRS.DECOR_SLOTS.map((s) => {
      const id = r.placed[s.id];
      return `<button class="slot slot-${s.type} ${this.state.slot === s.id ? 'on' : ''}" data-do="slot:${s.id}" style="left:${s.x}%;top:${s.y}%">${id ? `<img src="${h.art(SRS.DECOR[id].art)}" alt="${esc(SRS.DECOR[id].name)}">` : '<span>+</span>'}<em>${s.label}</em></button>`;
    }).join('');
    let picker = '<p class="muted">Pick a spot in the room to decorate it.</p>';
    if (slot) {
      const fits = avail.filter((id) => SRS.DECOR[id].type === slot.type);
      picker = `<h3>${slot.label}</h3>${fits.length ? `<div class="items">${fits.map((id) => { const d = SRS.DECOR[id]; const here = r.placed[slot.id] === id; return `<div class="item ${here ? 'here' : ''}"><img src="${h.art(d.art)}" alt=""><div><b>${esc(d.name)}</b><small>${esc(d.desc)}</small></div>${here ? '<span class="tag">Placed</span>' : `<button class="btn small primary" data-do="place:${id}">Place</button>`}</div>`; }).join('')}</div>` : `<p class="muted">You don’t own any ${slot.type} decorations yet.</p>`}
        ${r.placed[slot.id] ? '<button class="btn small ghost" data-do="place:none">Clear this spot</button>' : ''}`;
    }
    const tierOk = SRS.Stats.tier(r.stats.aff) >= SRS.CONFIG.affection.giftTier;
    return this.frame('Home', `<div class="home"><div class="home-room"><canvas id="homeCanvas"></canvas>${slots}</div><div class="home-pick">${picker}
      <p class="muted small">${avail.length} of ${Object.keys(SRS.DECOR).length} decorations unlocked. ${tierOk ? `${esc(r.name)} brings a decoration every morning.` : `When Affection reaches ${SRS.CONFIG.stats.tiers[2]} (High), ${esc(r.name)} will bring a decoration every morning.`} Others come from requests and Mali’s store. Unlocked decorations stay in your collection for future journeys.</p></div></div>`, { sub: 'Decorate the room' });
  };
  P.after_home = function () {
    const c = this.$('#homeCanvas'); if (!c) return;
    c.width = 200; c.height = 125;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    SRS.Painter.room(ctx, 200, 125, SRS.CONFIG.time.periods[this.g.run.period]);
  };

  // ---------------------------------------------------------------- Collection / Encyclopedia
  P.r_collection = function () {
    const g = this.g, s = g.sys, h = H(), tab = this.state.col, pr = g.collection.progress();
    const tabs = this.tabs('col', [['endings', `Endings ${pr.endings.join('/')}`], ['decor', `Decor ${pr.decor.join('/')}`], ['spirits', `Spirits ${pr.spirits.join('/')}`], ['npcs', `Villagers ${pr.npcs.join('/')}`], ['items', `Items ${pr.items.join('/')}`], ['notes', `Notes ${pr.notes.join('/')}`], ['keepsakes', 'Keepsakes']], 'colTab');
    const lock = (t) => `<article class="entry locked"><div class="ph">?</div><div><b>???</b><small>${t || 'Not discovered yet'}</small></div></article>`;
    let body = '';
    if (tab === 'endings') body = `<div class="entries">${SRS.ENDING_ORDER.map((id) => { const e = SRS.ENDINGS[id], rec = s.endings[id]; return rec ? `<article class="entry"><img src="${h.sprite(e.pose)}" alt=""><div><b>${esc(e.title)}</b><small>${esc(e.kind)} · seen ${rec.count}× · best rank ${rec.bestRank}</small></div></article>` : lock(e.kind); }).join('')}</div>`;
    if (tab === 'decor') body = `<div class="entries grid">${Object.keys(SRS.DECOR).map((id) => { const d = SRS.DECOR[id]; return s.decor.includes(id) ? `<article class="entry"><img src="${h.art(d.art)}" alt=""><div><b>${esc(d.name)}</b><small>${esc(d.desc)}</small></div></article>` : lock({ gift: 'A morning gift at High Affection', shop: 'Sold at Mali’s store', tier3: 'A gift at Exceptional Affection' }[d.source] || 'A villager’s thanks'); }).join('')}</div>`;
    if (tab === 'spirits') body = `<div class="entries">${Object.keys(SRS.SPIRITS).map((id) => { const d = SRS.SPIRITS[id]; return s.spirits.includes(id) ? `<article class="entry"><img src="${h.art(d.art)}" alt=""><div><b>${esc(d.name)}</b><small>${esc(d.desc)}</small></div></article>` : lock('An unrecorded spirit'); }).join('')}</div>`;
    if (tab === 'npcs') body = `<div class="entries">${Object.keys(SRS.NPCS).map((id) => { const n = SRS.NPCS[id]; return s.npcs.includes(id) ? `<article class="entry"><img class="npc-face" src="${SRS.PixelArt.npc(id)}" alt=""><div><b>${esc(n.name)}</b><small>${esc(n.role)} — ${esc(n.bio)}</small></div></article>` : lock('Someone in the village'); }).join('')}</div>`;
    if (tab === 'items') body = `<div class="entries grid">${Object.keys(SRS.ITEMS).map((id) => { const d = SRS.ITEMS[id]; return s.items.includes(id) ? `<article class="entry"><img src="${h.art(d.art)}" alt=""><div><b>${esc(d.name)}</b><small>${esc(d.desc)}</small></div></article>` : lock(); }).join('')}</div>`;
    if (tab === 'notes') body = `<div class="entries">${Object.keys(SRS.NOTES).map((id) => { const n = SRS.NOTES[id]; return s.notes.includes(id) ? `<article class="entry note"><div><b>${esc(n.title)}</b><small>${esc(n.text)}</small></div></article>` : lock(id.startsWith('w') ? `Pass the week ${id.slice(1)} report` : 'Found through a villager'); }).join('')}</div>`;
    if (tab === 'keepsakes') body = `<p class="muted small">Keepsakes are permanent unlocks earned from endings. Choose one when you start a new journey.</p><div class="entries">${Object.keys(SRS.KEEPSAKES).map((id) => { const k = SRS.KEEPSAKES[id]; return s.keepsakes.includes(id) ? `<article class="entry"><div class="ph ok">✦</div><div><b>${esc(k.name)}</b><small>${esc(k.desc)}</small></div></article>` : lock({ k_str: 'Reach the Strength ending', k_emp: 'Reach the Empathy ending', k_wit: 'Reach the Wit ending', k_aff: 'Reach the Affection ending', k_hybrid: 'Reach any hybrid ending', k_true: 'Reach the secret balanced ending' }[id]); }).join('')}</div>`;
    return this.frame('Collection', body, { tabs, sub: `Journeys started ${s.runsStarted} · completed ${s.runsCompleted}` });
  };

  // ---------------------------------------------------------------- Save / Load
  P.r_save = function () { return this.saveLoad(true); };
  P.r_load = function () { return this.saveLoad(!!(this.g.run && !this.$('#game').hidden)); };
  P.saveLoad = function (canSave) {
    const g = this.g, h = H();
    const slot = (n) => {
      const i = g.saves.slotInfo(n);
      const label = n === 'auto' ? 'Autosave' : 'Slot ' + n;
      const info = i ? (i.broken ? '<small class="bad">Damaged</small>' : `<small>${esc(i.name)} · Day ${i.day} ${h.periodLabel(SRS.CONFIG.time.periods[i.period] || 'morning')}${i.ended ? ' · finished' : ''} · ${new Date(i.savedAt).toLocaleString()}</small>`) : '<small class="muted">Empty</small>';
      return `<div class="slot-row"><div><b>${label}</b>${info}</div><div class="row">
        ${canSave && n !== 'auto' ? `<button class="btn small" data-do="saveSlot:${n}">Save here</button>` : ''}
        ${i && !i.broken ? `<button class="btn small primary" data-do="loadSlot:${n}">Load</button>` : ''}
        ${i && n !== 'auto' ? `<button class="btn small ghost" data-do="delSlot:${n}">Delete</button>` : ''}</div></div>`;
    };
    const inFrame = (() => { try { return root.self !== root.top; } catch (e) { return true; } })();
    return this.frame(canSave ? 'Save & Load' : 'Load', `
      <p class="muted small">The game autosaves after every action. Your endings, collection and encyclopedia are stored separately and are never erased by starting a new journey.</p>
      ${['auto', 1, 2, 3].map(slot).join('')}
      <h3>Export</h3><p class="muted small">Move your journey and collection to another browser or device.</p>
      <div class="row wrap"><button class="btn" data-do="copyCode">Copy save code</button>${inFrame ? '' : '<button class="btn" data-do="downloadJson">Download save file</button>'}</div>
      <textarea id="exportBox" class="code" rows="3" readonly hidden aria-label="Save code"></textarea>
      <h3>Import</h3><textarea id="importBox" class="code" rows="3" placeholder="Paste a save code (starts with SRS1:) or the contents of a save file" aria-label="Paste save code"></textarea>
      <div class="row wrap"><button class="btn primary" data-do="importCode">Import code</button><button class="btn" data-do="pickFile">Import from file…</button><input type="file" id="importFile" accept=".json,application/json,text/plain" hidden></div>`);
  };
  P.after_save = P.after_load = function () {
    const f = this.$('#importFile');
    if (f) f.addEventListener('change', () => { const file = f.files[0]; if (!file) return; file.text().then((t) => this.doImport(t)); });
  };
  P.doImport = function (text) {
    const g = this.g, ui = this.ui;
    try {
      const res = g.importSave(text);
      ui.toast(res.run ? 'Journey imported' : 'Collection imported', 'good', res.sys ? 'Collection progress merged' : '');
      if (res.run) ui.enterGame(true); else this.render();
    } catch (e) { ui.toast(e.message, 'bad'); ui.audio.sfx('bad'); }
  };

  // ---------------------------------------------------------------- Settings / How to play
  P.r_settings = function () {
    const s = this.g.sys.settings;
    const tog = (k, label, desc) => `<div class="toggle-row"><div><b>${label}</b><small>${desc}</small></div><button class="switch ${s[k] ? 'on' : ''}" role="switch" aria-checked="${!!s[k]}" data-do="toggle:${k}"><i></i></button></div>`;
    return this.frame('Settings', `${tog('sfx', 'Sound effects', 'Clicks, chimes and coins')}${tog('music', 'Music', 'A soft pentatonic loop')}${tog('fast', 'Fast mode', 'Skip activity animations and typing effects')}${tog('shake', 'Screen shake', 'Gentle shakes on big moments')}${tog('reduceFlash', 'Reduce flashing', 'Replace bright flashes with a soft tint')}
      <h3>Data</h3><div class="row wrap">${this.g.run && !this.$('#game').hidden ? '<button class="btn" data-do="quitTitle">Save and return to title</button>' : ''}<button class="btn danger" data-do="resetSys">Erase collection…</button></div>
      <p class="muted small">Storage: ${this.g.saves.st.persistent ? 'saved in this browser' : 'temporary (this browser blocks storage — export your save code)'}.</p>`);
  };
  P.r_howto = function () {
    const c = SRS.CONFIG;
    return this.frame('How to play', `<div class="howto">
      <p>The Master has left a small copy of himself in your care for <b>${c.time.totalDays} days</b>. What kind of shaman it becomes depends on you.</p>
      <h3>Each day</h3><ul><li>Three periods: Morning, Afternoon, Evening. Up to <b>${c.time.actionsPerPeriod} activities</b> per period.</li><li>Breakfast happens automatically every morning (+${c.energy.breakfast} Energy).</li><li>A new day restores <b>+${c.energy.dailyRecovery} Energy</b> (max ${c.energy.max}).</li><li><b>Lounge</b> ends a period early and gives a little Energy for each unused action.</li></ul>
      <h3>Activities</h3><ul><li><b>Exercise</b> → Strength. High Strength makes every activity cheaper.</li><li><b>Read Books</b> → Wit. High Wit makes it act like the Master.</li><li><b>Visit Town</b> → +10 Affection, and chance encounters. High Affection brings a decoration every morning.</li><li><b>Help Villagers</b> → Empathy and coins; progresses villager requests.</li><li><b>Sleep</b> restores Energy: a nap in the day, more at night.</li></ul>
      <h3>Repetition</h3><p>Doing the same activity back-to-back costs more Energy and teaches less each time. Sleep is exempt and doesn’t break a chain. Chains reset each morning.</p>
      <h3>Weekly reports</h3><p>Every 7th day the Mini Shaman sends a report. It counts <b>all four stats added together</b>, so you can specialise freely. Passing earns coins and a research note.</p>
      <h3>Endings</h3><p>On day ${c.time.totalDays}, the highest stat decides the ending. If the second-highest is within 15% of it, you get a hybrid ending. There are ${SRS.ENDING_ORDER.length} endings to collect.</p>
      <h3>Free actions</h3><p>Shopping, using items, giving gifts, talking and patting never use an action.</p>
      <h3>Controls</h3><ul><li>Keys <kbd>1</kbd>–<kbd>5</kbd>: activities · <kbd>L</kbd>: lounge · <kbd>C</kbd>: character · <kbd>Esc</kbd>: close</li><li>In events, <kbd>1</kbd>–<kbd>4</kbd> pick a choice, <kbd>Enter</kbd> continues.</li><li>Click or tap the Mini Shaman to talk to it.</li></ul></div>`);
  };

  // ---------------------------------------------------------------- New game
  P.r_newgame = function () {
    const s = this.g.sys, ks = s.keepsakes;
    this.state.keepsake = null;
    return this.frame('A new journey', `
      <div class="newgame"><img src="${H().sprite('face_puzzled')}" alt="">
      <div><label>Name the Mini Shaman<input id="ngName" maxlength="16" value="Kapingkapor" autocomplete="off"></label>
      <label>Your name<input id="ngPlayer" maxlength="16" value="Caretaker" autocomplete="off"></label>
      ${ks.length ? `<h3>Keepsake</h3><div class="ks-list"><button class="ks on" data-do="keepsake:none"><b>None</b><small>A fresh start</small></button>${ks.map((id) => `<button class="ks" data-do="keepsake:${id}"><b>${esc(SRS.KEEPSAKES[id].name)}</b><small>${esc(SRS.KEEPSAKES[id].desc)}</small></button>`).join('')}</div>` : '<p class="muted small">Reach endings to unlock keepsakes for future journeys.</p>'}
      </div></div>`, { foot: '<button class="btn primary big" data-do="start">Begin day 1</button>' });
  };

  // ---------------------------------------------------------------- Weekly report
  P.showReport = function (sc) {
    this.current = 'report'; this.arg = sc;
    document.querySelectorAll('.fly-chip').forEach((c) => c.remove());
    const wrap = this.$('#sheet'); wrap.className = 'sheet-wrap on s-report';
    this.render();
    this.ui.audio.sfx('page');
    setTimeout(() => {
      const paper = wrap.querySelector('.paper'), stamp = wrap.querySelector('.stamp');
      if (!paper) return;
      this.ui.audio.sfx('stamp');
      this.ui.juice.shakeEl(paper, 8);
      if (sc.passed && stamp) { const rr = paper.getBoundingClientRect(); this.ui.juice.feedback('large', { kind: 'confetti', at: { x: rr.left + rr.width * 0.75, y: rr.top + 30 }, shake: false, flash: false }); setTimeout(() => this.ui.audio.sfx('fanfare'), 200); }
    }, 520);
    setTimeout(() => { const b = wrap.querySelector('[data-do="reportDone"]'); if (b) b.focus({ preventScroll: true }); }, 30);
  };
  P.r_report = function (sc) {
    const g = this.g, r = g.run, h = H(), cfg = SRS.CONFIG;
    const res = sc.resolved ? sc.result : g.events.resolve();
    if (!sc.resolved) { /* resolve() marks the scene resolved */ }
    const max = Math.max(...cfg.stats.keys.map((k) => sc.stats[k]), 1);
    const note = SRS.NOTES['w' + sc.week];
    const l = g.character.line(sc.passed ? 'report_pass' : 'report_fail');
    return this.frame(`Research Report — Week ${sc.week}`, `
      <div class="report ${sc.passed ? 'pass' : 'fail'}">
        <div class="paper">
          <div class="stamp">${sc.passed ? 'Approved' : 'Insufficient'}</div>
          <p class="addr">To: The Master · From: ${esc(r.name)} · Day ${sc.day}</p>
          ${cfg.stats.keys.map((k) => `<div class="rp-row st-${k}"><span>${h.STAT[k].name}</span><div class="bar"><i style="width:${(sc.stats[k] / max) * 100}%"></i></div><b>${h.fmt(sc.stats[k])}</b></div>`).join('')}
          <div class="rp-total"><span>Total</span><b>${h.fmt(sc.total)}</b><span>Required</span><b>${h.fmt(sc.req)}</b></div>
          ${sc.focused ? '<p class="focus">Focused research bonus: one subject made up half the work.</p>' : ''}
          ${sc.passed && note ? `<blockquote><b>${esc(note.title)}</b>${esc(note.text)}</blockquote>` : ''}
        </div>
        <div class="report-side"><img src="${h.sprite(l ? l.face : sc.passed ? 'face_smug' : 'act_cry')}" alt=""><p>${l ? esc(l.text) : ''}</p><div class="chips">${h.chips(res && res.changes)}</div>
        ${!sc.passed ? '<p class="muted small">Missing a report isn’t the end — every report counts toward your final rank, and next week is a fresh start.</p>' : ''}</div>
      </div>`, { noClose: true, foot: '<button class="btn primary big" data-do="reportDone">Continue</button>' });
  };

  // ---------------------------------------------------------------- Ending
  P.showEnding = function (id, rank, first, keepsake) {
    this.current = 'ending'; this.arg = { id, rank, first, keepsake };
    const wrap = this.$('#sheet'); wrap.className = 'sheet-wrap on s-ending';
    this.render();
    this.ui.audio.sfx('fanfare');
    const J = this.ui.juice;
    const rain = J.emit(() => J.burst('sparkle', Math.random() * innerWidth, -10, 1, { spread: 0.3 }), 0.12, 4);
    setTimeout(() => { const pose = wrap.querySelector('.ending-art .pose'); if (pose) { const rr = pose.getBoundingClientRect(); J.burst(first ? 'confetti' : 'spirit', rr.left + rr.width / 2, rr.top + rr.height * 0.3, first ? 40 : 12); } }, 400);
    this._rain = rain;
    const q = this.g.run && this.g.run.queue;
    if (q && q.length && q[0].type === 'ending') { this.g.events.resolve(); this.g.events.dismiss(); }
  };
  P.r_ending = function (a) {
    const g = this.g, r = g.run, h = H(), e = SRS.ENDINGS[a.id], cfg = SRS.CONFIG;
    const passed = r ? g.reports.passedCount() : 0;
    return `<div class="ending">
      <div class="ending-art"><img class="fx" src="${h.sprite('fx_circle')}" alt=""><img class="pose" src="${h.sprite(e.pose)}" alt=""></div>
      <div class="ending-text">
        <small class="kind">${esc(e.kind)}${a.first ? ' · <b>New ending!</b>' : ''}</small>
        <h2>${esc(e.title)}</h2>
        ${e.text.map((p) => `<p>${h.fill(p, r)}</p>`).join('')}
        <div class="ending-stats">${cfg.stats.keys.map((k) => `<span class="chip c-${k}">${h.STAT[k].name} ${h.fmt(r.stats[k])}</span>`).join('')}</div>
        <p class="rank">Report record ${passed}/14 · Rank <b class="r-${a.rank}">${a.rank}</b></p>
        ${a.keepsake ? `<p class="flash">Keepsake unlocked: <b>${esc(SRS.KEEPSAKES[a.keepsake].name)}</b> — ${esc(SRS.KEEPSAKES[a.keepsake].desc)}</p>` : ''}
        <p class="muted small">Endings found: ${Object.keys(g.sys.endings).length} / ${SRS.ENDING_ORDER.length}</p>
        <div class="row wrap"><button class="btn primary big" data-do="endingNew">Start a new journey</button><button class="btn" data-do="endingCol">Collection</button><button class="btn ghost" data-do="title">Title screen</button></div>
      </div></div>`;
  };

  SRS.Screens = Screens;
})(typeof window !== 'undefined' ? window : globalThis);
