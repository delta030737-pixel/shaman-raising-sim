/* Balance simulator: plays full 100-day runs with different strategies. Usage: node tests/sim.js [runsPerStrategy] */
const { load, memStorage } = require('./load');
const SRS = load();
const ACT = { str: 'exercise', emp: 'help', wit: 'read', aff: 'town' };

function drain(g, rnd) {
  let guard = 0;
  while (g.run.queue.length && guard++ < 50) {
    const sc = g.run.queue[0];
    if (sc.type === 'ending') { g.events.dismiss(); break; }
    let choice = 0;
    if (sc.type === 'event') { const e = SRS.EVENTS[sc.id]; if (e.choices) choice = Math.floor(rnd() * e.choices.length); }
    g.events.resolve(choice);
    g.events.dismiss();
  }
}

function play(strategy, seed, opts) {
  opts = opts || {};
  const g = new SRS.Game(memStorage());
  g.newRun({ seed, name: 'Sim' });
  let s = seed; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  let rot = 0;
  const firstTier2 = {};
  while (!g.run.ended) {
    drain(g, rnd);
    if (g.run.ended) break;
    const r = g.run;
    // quests
    if (opts.quests !== false) {
      g.quests.available().forEach((id) => g.quests.accept(id));
      g.quests.active().forEach((id) => { if (g.quests.ready(id)) g.quests.turnIn(id); });
      // buy deliver items
      g.quests.active().forEach((id) => SRS.QUESTS[id].steps.forEach((st) => { if (st.type === 'deliver' && !r.inv[st.item]) g.shop.buy(st.item); }));
    }
    if (opts.shop) {
      const want = { str: 'wooden_sword', wit: 'grimoire', emp: 'armband', aff: 'lucky_charm' }[strategy.split(':')[1]];
      if (want && !r.gear.includes(want)) g.shop.buy(want);
      if (r.coins > 220 && !r.gear.includes('comfy_pillow')) g.shop.buy('comfy_pillow');
    }
    let want;
    const [kind, arg] = strategy.split(':');
    if (kind === 'focus') { want = rot % 2 === 0 ? ACT[arg] : ACT[['str', 'emp', 'wit', 'aff'].filter((k) => k !== arg)[Math.floor(rot / 2) % 3]]; }
    else if (kind === 'hybrid') { const [a, b] = arg.split(','); want = ACT[rot % 2 ? b : a]; }
    else if (kind === 'balanced') want = ['exercise', 'read', 'help', 'town'][rot % 4];
    else if (kind === 'spam') want = ACT[arg];
    else want = ['exercise', 'read', 'help', 'town'][Math.floor(rnd() * 4)];
    // sensible energy management: sleep in the evening if low, or when we can't afford
    const pv = g.actions.preview(want);
    let act = want;
    if (!pv.can || (r.period === 2 && r.energy < 45 && r.actionsLeft <= 2) || (kind !== 'random' && r.energy < pv.cost + 4)) act = 'sleep';
    if (kind === 'random' && rnd() < 0.08) act = 'sleep';
    let target;
    if (act === 'help') { const t = g.quests.helpTargets(); target = t[0]; }
    const res = g.actions.perform(act, target);
    if (!res.ok) { g.actions.perform('sleep'); }
    if (act === want) rot++;
    ['str', 'emp', 'wit', 'aff'].forEach((k) => { if (!firstTier2[k] && r.stats[k] >= 900) firstTier2[k] = r.day; });
  }
  const r = g.run;
  return { ending: r.endingId, rank: r.rank, stats: r.stats, passed: r.reports.filter((x) => x.passed).length,
    failWeeks: r.reports.filter((x) => !x.passed).map((x) => x.week), quests: g.quests.claimed().length, coins: r.coins, firstTier2,
    decor: r.decorOwned.length, margin: r.reports.map((x) => x.total - x.req) };
}

const N = Number(process.argv[2] || 5);
if (require.main !== module) return;
const strategies = ['focus:str', 'focus:emp', 'focus:wit', 'focus:aff', 'hybrid:str,emp', 'hybrid:wit,aff', 'balanced', 'random', 'spam:wit'];
const summary = [];
strategies.forEach((st) => {
  const res = [];
  for (let i = 0; i < N; i++) res.push(play(st, 1000 + i * 7919, { shop: true }));
  const endings = {}; res.forEach((x) => (endings[x.ending] = (endings[x.ending] || 0) + 1));
  const avg = (f) => Math.round(res.reduce((s, x) => s + f(x), 0) / res.length);
  summary.push({ st, endings: JSON.stringify(endings), passed: avg((x) => x.passed) + '/14', str: avg((x) => x.stats.str), emp: avg((x) => x.stats.emp), wit: avg((x) => x.stats.wit), aff: avg((x) => x.stats.aff),
    quests: avg((x) => x.quests), dayAffHigh: avg((x) => x.firstTier2.aff || 101), minMargin: Math.min(...res.map((x) => Math.min(...x.margin))), decor: avg((x) => x.decor) });
});
console.table(summary);
module.exports = { play };
