/* InventoryManager, ShopManager, DecorManager. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});
  const C = () => SRS.CONFIG;

  // ---------------------------------------------------------------- Inventory
  function InventoryManager(g) { this.g = g; }
  const I = InventoryManager.prototype;
  I.add = function (id, n) {
    const r = this.g.run, it = SRS.ITEMS[id];
    if (!it) return;
    if (it.cat === 'gear') { if (!r.gear.includes(id)) r.gear.push(id); }
    else r.inv[id] = (r.inv[id] || 0) + (n || 1);
    this.g.collection.add('items', id);
    this.g.bus.emit('item', { id, n: n || 1 });
  };
  I.remove = function (id, n) {
    const r = this.g.run;
    r.inv[id] = (r.inv[id] || 0) - (n || 1);
    if (r.inv[id] <= 0) delete r.inv[id];
  };
  I.count = function (id) { return this.g.run.inv[id] || 0; };
  I.list = function () {
    const r = this.g.run;
    return Object.keys(r.inv).map((id) => ({ id, n: r.inv[id], it: SRS.ITEMS[id] })).filter((x) => x.it)
      .concat(r.gear.map((id) => ({ id, n: 1, it: SRS.ITEMS[id], gear: true })));
  };
  // Use: food / candles / boosters. Never costs an action.
  I.use = function (id) {
    const g = this.g, r = g.run, it = SRS.ITEMS[id];
    if (!it || !this.count(id)) return { ok: false, reason: 'You don’t have that.' };
    if (it.buff) {
      if (r.buffs[it.buff]) return { ok: false, reason: 'That effect is already active.' };
      this.remove(id, 1); r.buffs[it.buff] = true;
      g.autosave();
      return { ok: true, changes: [{ kind: 'buff', id: it.buff }] };
    }
    if (it.use) {
      if (it.use.energy && r.energy >= C().energy.max) return { ok: false, reason: 'Energy is already full.' };
      this.remove(id, 1);
      const changes = g.events.apply({ energy: it.use.energy, mood: it.use.mood, stats: it.use.emp ? { emp: it.use.emp } : null });
      const line = it.cat === 'food' ? g.character.line('food') : null;
      g.autosave();
      return { ok: true, changes, line };
    }
    return { ok: false, reason: it.cat === 'gift' ? 'Give gifts from the Character screen.' : 'This item is used automatically.' };
  };
  // Give a gift to the Mini Shaman (Character screen). Never costs an action.
  I.give = function (id) {
    const g = this.g, it = SRS.ITEMS[id];
    if (!it || !it.gift || !this.count(id)) return { ok: false, reason: 'You can’t give that.' };
    this.remove(id, 1);
    const eff = { stats: {}, mood: it.gift.mood };
    ['aff', 'wit', 'emp', 'str'].forEach((k) => { if (it.gift[k]) eff.stats[k] = it.gift[k]; });
    const changes = g.events.apply(eff);
    const line = g.character.line('gift_good');
    g.autosave();
    return { ok: true, changes, line };
  };

  // ---------------------------------------------------------------- Shop
  function ShopManager(g) { this.g = g; }
  ShopManager.prototype.entry = function (key) {
    if (key.startsWith('deco:')) { const id = key.slice(5), d = SRS.DECOR[id]; return { key, id, deco: true, name: d.name, price: d.price, desc: d.desc, art: d.art, cat: 'deco' }; }
    const it = SRS.ITEMS[key]; return { key, id: key, name: it.name, price: it.price, desc: it.desc, art: it.art, cat: it.cat };
  };
  ShopManager.prototype.price = function (key) {
    const p = this.entry(key).price;
    return this.g.run.buffs.discount ? Math.round(p * 0.8) : p;
  };
  ShopManager.prototype.status = function (key) {
    const g = this.g, r = g.run, e = this.entry(key);
    if (e.deco && g.decor.owned(e.id)) return 'owned';
    if (e.cat === 'gear' && r.gear.includes(e.id)) return 'owned';
    if (r.coins < this.price(key)) return 'poor';
    return 'ok';
  };
  // Buying never consumes an action. [GDD]
  ShopManager.prototype.buy = function (key) {
    const g = this.g, r = g.run, e = this.entry(key), st = this.status(key);
    if (st === 'owned') return { ok: false, reason: 'Already owned.' };
    if (st === 'poor') return { ok: false, reason: 'Not enough coins.' };
    const price = this.price(key);
    r.coins -= price;
    if (r.buffs.discount) delete r.buffs.discount;
    let changes = [{ kind: 'coins', d: -price }];
    if (e.deco) changes = changes.concat(g.decor.acquire(e.id, 'shop'));
    else { g.inventory.add(e.id, 1); changes.push({ kind: 'item', id: e.id, n: 1 }); }
    g.bus.emit('buy', { key, price });
    g.autosave();
    return { ok: true, changes, price };
  };

  // ---------------------------------------------------------------- Decor
  function DecorManager(g) { this.g = g; }
  const D = DecorManager.prototype;
  D.owned = function (id) { return this.g.run.decorOwned.includes(id) || this.g.sys.decor.includes(id); };
  D.available = function () { return Object.keys(SRS.DECOR).filter((id) => this.owned(id)); };
  D.acquire = function (id, how) {
    const g = this.g, r = g.run;
    if (!SRS.DECOR[id]) return [];
    const isNewRun = !r.decorOwned.includes(id);
    if (isNewRun) r.decorOwned.push(id);
    const isNew = g.collection.add('decor', id);
    // Auto-place in the first empty slot of the right type
    const type = SRS.DECOR[id].type;
    const placedAlready = Object.values(r.placed).includes(id);
    if (!placedAlready) {
      const slot = SRS.DECOR_SLOTS.find((s) => s.type === type && !r.placed[s.id]);
      if (slot) r.placed[slot.id] = id;
    }
    g.bus.emit('decor', { id, how, isNew });
    return [{ kind: 'decor', id, isNew }];
  };
  D.place = function (slotId, id) {
    const r = this.g.run, slot = SRS.DECOR_SLOTS.find((s) => s.id === slotId);
    if (!slot) return { ok: false };
    if (id == null) { delete r.placed[slotId]; this.g.autosave(); return { ok: true }; }
    const d = SRS.DECOR[id];
    if (!d || !this.owned(id) || d.type !== slot.type) return { ok: false, reason: 'Doesn’t fit there.' };
    Object.keys(r.placed).forEach((k) => { if (r.placed[k] === id) delete r.placed[k]; });
    r.placed[slotId] = id;
    this.g.bus.emit('decorPlaced', { slotId, id });
    this.g.autosave();
    return { ok: true };
  };
  // [GDD] High Affection: a decoration every morning.
  D.morningGift = function () {
    const g = this.g, r = g.run;
    if (SRS.Stats.tier(r.stats.aff) < C().affection.giftTier) return null;
    const tier3 = SRS.Stats.tier(r.stats.aff) >= 3;
    const pool = Object.keys(SRS.DECOR).filter((id) => {
      const s = SRS.DECOR[id].source;
      return (s === 'gift' || (tier3 && s === 'tier3')) && !r.decorOwned.includes(id);
    });
    if (tier3 && pool.includes('photo_frame')) return 'photo_frame';
    if (!pool.length) return false; // everything given: fallback gift
    const rng = g.rng(); const id = rng.pick(pool); g.saveRng(rng);
    return id;
  };

  SRS.InventoryManager = InventoryManager;
  SRS.ShopManager = ShopManager;
  SRS.DecorManager = DecorManager;
})(typeof window !== 'undefined' ? window : globalThis);
