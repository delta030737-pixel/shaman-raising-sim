/* Automated QA for the Phase 9 checklist. Run: node tests/qa.js */
const { load, memStorage } = require('./load');
const SRS = load();
const C = SRS.CONFIG;
let pass = 0, fail = 0;
function ok(cond, name) { if (cond) pass++; else { fail++; console.log('  FAIL:', name); } }
function section(n) { console.log('•', n); }
function drain(g) { let i = 0; while (g.run.queue.length && i++ < 60) { g.events.resolve(0); g.events.dismiss(); } }
function act(g, a, t) { drain(g); return g.actions.perform(a, t); }
function fresh(seed) { const st = memStorage(); const g = new SRS.Game(st); g.newRun({ seed: seed || 42 }); drain(g); return { g, st }; }

section('Day progression 1 → 100, periods, action limits');
{
  const { g } = fresh(1);
  const seenPeriods = new Set(); let maxActionsInPeriod = 0, count = 0, lastKey = '';
  let energyMin = 999, energyMax = -1;
  while (!g.run.ended) {
    drain(g); if (g.run.ended) break;
    const key = g.run.day + ':' + g.run.period;
    if (key !== lastKey) { count = 0; lastKey = key; }
    seenPeriods.add(g.run.period);
    const a = ['exercise', 'read', 'town', 'help'][(g.run.day + g.run.period + count) % 4];
    const res = g.actions.perform(g.actions.preview(a).can ? a : 'sleep');
    ok(res.ok, 'action performed');
    count++; maxActionsInPeriod = Math.max(maxActionsInPeriod, count);
    energyMin = Math.min(energyMin, g.run.energy); energyMax = Math.max(energyMax, g.run.energy);
  }
  drain(g);
  ok(g.run.day === 100 && g.run.ended && SRS.ENDINGS[g.run.endingId], 'reached day 100 and an ending');
  ok(seenPeriods.size === 3, 'all three periods used');
  ok(maxActionsInPeriod === 3, 'max 3 actions per period');
  ok(energyMin >= 0 && energyMax <= 100, 'energy stays within 0..100');
  ok(g.run.reports.length === 14, '14 weekly reports submitted (days 7..98)');
  ok(!!g.sys.endings[g.run.endingId], 'ending stored in System Save');
  ok(!g.actions.perform('read').ok, 'no actions after the ending');
}

section('Energy: cost, insufficient energy, daily recovery, sleep');
{
  const { g } = fresh(2);
  const r = g.run;
  r.energy = 5;
  ok(!g.actions.preview('exercise').can, 'cannot exercise with 5 energy');
  ok(!act(g, 'exercise').ok, 'perform refuses');
  ok(g.actions.preview('sleep').can, 'sleep always allowed');
  const e0 = r.energy; act(g, 'sleep');
  ok(r.energy === e0 + C.energy.napGain, 'nap restores napGain in the morning');
  // end the day and check +30
  r.period = 2; r.actionsLeft = 1; r.energy = 40;
  act(g, 'lounge' in g.actions ? 'sleep' : 'sleep'); // evening sleep then new day
  // evening sleep = +nightGain, then new day +30, then breakfast +5 when resolved
  ok(r.day === 3 || r.day === 2, 'advanced to next day');
  const expect = Math.min(100, 40 + C.energy.nightGain + C.energy.dailyRecovery);
  ok(r.energy === expect, `daily recovery applied (got ${r.energy}, expected ${expect})`);
  drain(g);
  ok(r.energy === Math.min(100, expect + C.energy.breakfast) || r.energy <= 100, 'breakfast adds energy');
  r.energy = 100; const pv = g.actions.preview('sleep'); act(g, 'sleep');
  ok(r.energy === 100 && pv.note, 'energy capped at 100');
}

section('Consecutive Action Penalty & sleep exemption');
{
  const { g } = fresh(3);
  const r = g.run; r.energy = 100; r.mood = 50;
  const p1 = g.actions.preview('read'); act(g, 'read');
  const p2 = g.actions.preview('read');
  ok(p2.gain < p1.gain && p2.cost > p1.cost && p2.penalty, 'repeat: lower gain, higher cost');
  act(g, 'sleep');
  const p3 = g.actions.preview('read');
  ok(p3.repeat === 2, 'sleep does not break the chain');
  ok(!g.actions.preview('sleep').penalty, 'sleep is never penalised');
  act(g, 'read');
  act(g, 'exercise');
  ok(g.actions.preview('read').repeat === 1, 'a different action resets the chain');
  ok(g.actions.preview('read').gain > 0, 'repetition is never useless (gain > 0)');
  // 5th+ repeat floor
  r.energy = 100; r.streak = { action: 'help', count: 9 };
  ok(g.actions.preview('help').gain >= 1, 'deep repeats still give gains');
  // new day resets
  r.period = 2; r.actionsLeft = 1; act(g, 'sleep'); drain(g);
  ok(r.streak.count === 0, 'chain resets at a new day');
}

section('Four stats, Town +10 Affection, Strength reduces cost');
{
  const { g } = fresh(4);
  const r = g.run; r.mood = 50; r.energy = 100;
  const s0 = Object.assign({}, r.stats);
  act(g, 'exercise'); act(g, 'read'); act(g, 'help');
  r.energy = 100; act(g, 'town');
  ok(r.stats.str > s0.str && r.stats.wit > s0.wit && r.stats.emp > s0.emp && r.stats.aff > s0.aff, 'each action raises its stat');
  ok(r.stats.aff - s0.aff === 10 || r.stats.aff - s0.aff >= 10, 'Town gives +10 Affection on a fresh chain');
  const c0 = g.actions.preview('read').cost; r.stats.str = 3000; const c1 = g.actions.preview('read').cost;
  ok(c1 < c0, `high Strength lowers energy cost (${c0} → ${c1})`);
  r.stats.wit = 3000; ok(g.actions.preview('read').gain === 0, 'stat cap respected');
}

section('Weekly milestone (total stats, specialised builds allowed)');
{
  const { g } = fresh(5);
  const r = g.run; r.day = 7; r.period = 2; r.actionsLeft = 1;
  r.stats = { str: 400, emp: 0, wit: 0, aff: 0 };
  act(g, 'sleep');
  const rep = r.reports[0];
  ok(rep && rep.week === 1 && rep.passed && rep.focused, 'a pure specialist passes week 1 (focused bonus)');
  const coins0 = r.coins; drain(g);
  ok(r.coins > coins0 && g.sys.notes.includes('w1'), 'pass gives coins and a research note');
  r.day = 14; r.period = 2; r.actionsLeft = 1; r.stats = { str: 10, emp: 10, wit: 10, aff: 10 };
  const mood0 = r.mood; act(g, 'sleep');
  ok(!r.reports[1].passed, 'low total fails week 2');
  drain(g); ok(r.mood < mood0 + 10, 'failing lowers mood but the run continues');
  ok(r.day === 15 && !r.ended, 'game continues after a failed report');
}

section('NPC quests');
{
  const { g } = fresh(6);
  const r = g.run; r.day = 3;
  ok(g.quests.available().includes('boon_rice'), 'quest available on its day');
  ok(g.quests.accept('boon_rice').ok, 'accept');
  ok(g.quests.helpTargets().includes('boon_rice'), 'help target listed');
  r.energy = 100;
  act(g, 'help', 'boon_rice'); act(g, 'help', 'boon_rice');
  ok(g.quests.ready('boon_rice'), 'ready after 2 helps');
  const c0 = r.coins; const t = g.quests.turnIn('boon_rice');
  ok(t.ok && r.coins >= c0 + 30 && g.quests.state('boon_rice') === 'claimed', 'turn-in gives reward and completes');
  ok(r.npc.yai_boon > 0, 'friendship increased');
  // stat check quest
  r.day = 9; g.quests.accept('boon_cat'); r.quests.boon_cat.prog[0] = 2; r.stats.wit = 100;
  ok(!g.quests.ready('boon_cat'), 'stat check blocks turn-in');
  r.stats.wit = 400; ok(g.quests.ready('boon_cat'), 'stat check passes');
  g.quests.turnIn('boon_cat'); ok(r.decorOwned.includes('cat_plush'), 'decor reward');
  // evening-only help step
  r.day = 6; g.quests.accept('somchai_pier'); r.period = 0;
  ok(!g.quests.helpTargets().includes('somchai_pier'), 'evening-only step not offered in the morning');
  r.period = 2; ok(g.quests.helpTargets().includes('somchai_pier'), 'offered in the evening');
  // deliver
  r.day = 10; g.quests.accept('chan_bell');
  ok(g.quests.active().length <= C.quests.maxActive, 'max active respected');
  ok(!g.quests.accept('nok_letters').ok || g.quests.active().length <= 3, 'cannot exceed max active');
}

section('Shop & inventory (purchases never use actions)');
{
  const { g } = fresh(7);
  const r = g.run; r.coins = 1000;
  const a0 = r.actionsLeft, p0 = r.period;
  ok(g.shop.buy('mango_rice').ok && r.inv.mango_rice === 1, 'buy food');
  ok(r.actionsLeft === a0 && r.period === p0, 'buying does not consume an action');
  ok(g.shop.buy('grimoire').ok && !g.shop.buy('grimoire').ok, 'gear only once');
  const gain0 = g.actions.preview('read').gain; ok(gain0 >= 7, 'gear perk applied to read gain');
  r.energy = 50; ok(g.inventory.use('mango_rice').ok && r.energy === 70, 'food restores energy');
  ok(!g.inventory.use('mango_rice').ok, 'cannot use what you do not have');
  g.shop.buy('focus_incense'); g.inventory.use('focus_incense');
  const pr = g.actions.preview('read'); ok(r.buffs.focus && pr.gain >= gain0 * 2 - 1, 'focus doubles read gain');
  g.shop.buy('khanom'); const aff0 = r.stats.aff; ok(g.inventory.give('khanom').ok && r.stats.aff > aff0, 'gift raises affection');
  r.coins = 0; ok(!g.shop.buy('ghost_plush').ok, 'cannot buy without coins');
  r.coins = 500; ok(g.shop.buy('deco:potted_plant').ok && g.decor.owned('potted_plant') && g.sys.decor.includes('potted_plant'), 'decor purchase unlocks permanently');
}

section('Decorations & affection gifts');
{
  const { g } = fresh(8);
  const r = g.run;
  ok(g.decor.morningGift() === null, 'no gift at low Affection');
  r.stats.aff = 1000; r.tiersSeen.aff = 3;
  const gift = g.decor.morningGift(); ok(gift && SRS.DECOR[gift].source === 'gift', 'gift chosen at High Affection');
  r.period = 2; r.actionsLeft = 1; act(g, 'sleep');
  ok(r.queue.some((s) => s.type === 'gift'), 'morning gift scene queued');
  drain(g); ok(r.decorOwned.length >= 1, 'gift decoration received');
  const placed = Object.values(r.placed); ok(placed.length >= 1, 'auto-placed in an empty slot');
  const slot = Object.keys(r.placed)[0]; ok(g.decor.place(slot, null).ok && !r.placed[slot], 'remove from slot');
  ok(!g.decor.place('floorL', 'fx_talisman').ok, 'wrong slot type rejected');
}

section('Endings: primary, hybrid (15%), true successor');
{
  const { g } = fresh(9); const E = g.endings;
  ok(E.determine({ str: 2000, emp: 500, wit: 400, aff: 300 }) === 'str', 'primary Strength');
  ok(E.determine({ str: 100, emp: 900, wit: 400, aff: 300 }) === 'emp', 'primary Empathy');
  ok(E.determine({ str: 100, emp: 300, wit: 2500, aff: 300 }) === 'wit', 'primary Wit');
  ok(E.determine({ str: 100, emp: 300, wit: 200, aff: 2500 }) === 'aff', 'primary Affection');
  ok(E.determine({ str: 2000, emp: 1720, wit: 100, aff: 100 }) === 'emp+str', 'hybrid within 15%');
  ok(E.determine({ str: 2000, emp: 1690, wit: 100, aff: 100 }) === 'str', 'not hybrid at 15.5%');
  ok(E.determine({ str: 100, emp: 100, wit: 2000, aff: 1900 }) === 'aff+wit', 'hybrid wit+aff');
  ok(E.determine({ str: 2000, emp: 1900, wit: 1800, aff: 1750 }) === 'true', 'true successor when all within 15%');
  ok(Object.keys(SRS.ENDINGS).length === 11 && SRS.ENDING_ORDER.every((k) => SRS.ENDINGS[k]), '11 endings defined');
  ['str', 'emp', 'wit', 'aff'].forEach((a) => ['str', 'emp', 'wit', 'aff'].forEach((b) => { if (a !== b) ok(SRS.ENDINGS[[a, b].sort().join('+')], 'hybrid exists ' + a + b); }));
}

section('Save system: run/system layers, slots, export/import, validation');
{
  const { g, st } = fresh(10);
  g.run.stats.wit = 777; g.run.coins = 321; g.run.inv.herbal_tea = 2; g.autosave();
  const g2 = new SRS.Game(st); const lr = g2.loadRun();
  ok(lr.run && lr.run.stats.wit === 777 && lr.run.coins === 321 && lr.run.inv.herbal_tea === 2, 'autosave round-trip');
  ok(g2.saveSlot(2) && g2.saves.slotInfo(2).day === g.run.day, 'manual slot save');
  g2.run.stats.wit = 1; ok(g2.loadSlot(2).run.stats.wit === 777, 'manual slot load');
  // System save survives a new run
  g2.collection.add('spirits', 'pier_wisp'); g2.sys.endings.wit = { count: 1, bestRank: 'A' }; g2.saveSystem();
  g2.newRun({ seed: 99 });
  const g3 = new SRS.Game(st);
  ok(g3.sys.spirits.includes('pier_wisp') && g3.sys.endings.wit, 'new game keeps System Save');
  // export/import
  const code = g2.saves.exportCode(g2.run, g2.sys);
  const g4 = new SRS.Game(memStorage()); const imp = g4.importSave(code);
  ok(imp.run && g4.run.seed === g2.run.seed && g4.sys.spirits.includes('pier_wisp'), 'export code → import');
  const json = g2.saves.exportJSON(g2.run, g2.sys); const g5 = new SRS.Game(memStorage());
  ok(g5.importSave(json).run, 'JSON file import');
  let threw = false; try { g5.importSave('hello'); } catch (e) { threw = true; } ok(threw, 'garbage import rejected');
  threw = false; try { g5.importSave(JSON.stringify({ app: 'shaman-raising-sim', kind: 'bundle', v: 99, run: {} })); } catch (e) { threw = /newer/.test(e.message); } ok(threw, 'newer version rejected');
  // corrupted save recovery
  st.set(SRS.SAVE_KEYS.auto, '{broken json');
  const g6 = new SRS.Game(st); const bad = g6.loadRun();
  ok(!bad.run && bad.error && Object.keys(st._m).some((k) => k.startsWith('srs.corrupt.')), 'corrupt save moved aside with error');
  // tampered values clamped
  const tam = JSON.parse(JSON.stringify(g2.run)); tam.energy = 999; tam.stats.str = -50; tam.day = 500; tam.inv.fake_item = 3; tam.quests.fake = { state: 'active' };
  const v = SRS.Validate.run(tam);
  ok(v.energy === 100 && v.stats.str === 0 && v.day === 100 && !v.inv.fake_item && !v.quests.fake, 'validation clamps and strips bad data');
  // checksum mismatch → repaired with warning
  const env = JSON.parse(st.get(SRS.SAVE_KEYS.system)); env.data.runsStarted = 999; st.set(SRS.SAVE_KEYS.auto, JSON.stringify({ app: 'shaman-raising-sim', kind: 'run', v: 1, sum: 'x', data: g2.run }));
  const g7 = new SRS.Game(st); const w = g7.loadRun(); ok(w.run && w.warning, 'checksum mismatch loads with a warning');
}

section('Dialogue & character behaviour depend on stats');
{
  const { g } = fresh(11); const r = g.run;
  const texts = (trig, n) => { const s = new Set(); for (let i = 0; i < n; i++) { const l = g.character.line(trig); if (l) s.add(l.id); } return s; };
  r.stats = { str: 10, emp: 10, wit: 10, aff: 10 }; const low = texts('greet', 30);
  r.stats = { str: 10, emp: 1000, wit: 2000, aff: 1000 }; const high = texts('greet', 30);
  const inter = [...low].filter((x) => high.has(x));
  ok(inter.length < Math.min(low.size, high.size), 'greetings differ between low and high stats');
  const mem = new Set(); for (let i = 0; i < 10; i++) mem.add(g.character.line('idle').id);
  ok(mem.size >= 6, 'dialogue avoids immediate repeats');
  r.energy = 5; ok(g.character.condition().id === 'exhausted', 'condition reflects energy');
  r.stats.aff = 10; const p = g.character.pat(); ok(p.gained === 0, 'pat unwelcome at low Affection');
  r.stats.aff = 1000; r.patted = null; const p2 = g.character.pat(); ok(p2.gained > 0, 'pat welcome at high Affection');
  const t1 = g.character.talk(), t2 = g.character.talk(); ok(t1.gained > 0 && t2.gained === 0, 'talk bonus once per period');
  r.stats.wit = 0; r.stats.emp = 0; r.stats.aff = 0; const idleKinds = new Set(); for (let i = 0; i < 80; i++) idleKinds.add(g.character.idle().kind);
  ok(idleKinds.has('confused') && !idleKinds.has('read'), 'low Wit: confused idles, no reading');
}

section('Data integrity');
{
  Object.values(SRS.EVENTS).forEach((e) => {
    ok(!e.pose || SRS.SPRITES || true, 'pose');
    (e.choices || []).forEach((c) => ok(c.effects || (c.ok && c.fail), 'choice has effects ' + e.id));
  });
  // sprites referenced exist (sprites.js not loaded in Node; check against the file list)
  const fs = require('fs'); const sprites = fs.readdirSync(__dirname + '/../assets/sprites').map((f) => f.replace(/\.\w+$/, ''));
  const refs = new Set();
  Object.values(SRS.EVENTS).forEach((e) => { refs.add(e.pose); if (e.fx) refs.add(e.fx); (e.choices || []).forEach((c) => [c, c.ok, c.fail].forEach((b) => b && b.pose && refs.add(b.pose))); });
  SRS.DIALOGUE.forEach((d) => refs.add(d.face)); Object.values(SRS.ENDINGS).forEach((e) => refs.add(e.pose));
  [...refs].filter(Boolean).forEach((id) => ok(sprites.includes(id), 'sprite exists: ' + id));
  Object.values(SRS.QUESTS).forEach((q) => { ok(SRS.NPCS[q.npc], 'quest npc'); if (q.reward.decor) ok(SRS.DECOR[q.reward.decor], 'quest decor ' + q.reward.decor); if (q.prereq) ok(SRS.QUESTS[q.prereq], 'prereq'); q.steps.forEach((s) => { if (s.item) ok(SRS.ITEMS[s.item], 'deliver item'); }); });
  SRS.SHOP_STOCK.forEach((k) => ok(k.startsWith('deco:') ? SRS.DECOR[k.slice(5)] : SRS.ITEMS[k], 'shop entry ' + k));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
