/* Loads the DOM-free game modules into a Node context for automated tests. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const FILES = [
  'src/core/util.js', 'src/config.js',
  'src/data/items.js', 'src/data/npcs.js', 'src/data/lore.js', 'src/data/events.js', 'src/data/dialogue.js',
  'src/systems/state.js', 'src/systems/core.js', 'src/systems/character.js', 'src/systems/events.js',
  'src/systems/quests.js', 'src/systems/items.js', 'src/systems/endings.js', 'src/systems/save.js', 'src/systems/game.js',
];

function load() {
  const ctx = { console, Buffer, Date, Math, JSON, setTimeout };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  const root = path.join(__dirname, '..');
  FILES.forEach((f) => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f }));
  return ctx.SRS;
}
function memStorage() {
  const m = {};
  return { persistent: true, get: (k) => (k in m ? m[k] : null), set: (k, v) => { m[k] = v; return true; }, remove: (k) => { delete m[k]; }, _m: m };
}
module.exports = { load, memStorage, FILES };
