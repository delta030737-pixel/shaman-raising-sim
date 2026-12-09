/* Entry point: create the game, the UI, and paint the title screen. */
(function () {
  const SRS = window.SRS;
  let storage;
  try { storage = SRS.makeStorage(window.localStorage); } catch (e) { storage = SRS.makeStorage(null); }
  const game = new SRS.Game(storage);
  const ui = new SRS.UI(game);
  SRS.game = game; SRS.ui = ui; // handy for debugging in the console

  // Title art: night village painted with the same pixel painter + sprites from the sheet
  const t = document.getElementById('title');
  const bg = t.querySelector('.title-bg');
  const paint = () => {
    const r = t.getBoundingClientRect();
    bg.width = 200; bg.height = Math.max(100, Math.round(200 * r.height / Math.max(1, r.width)));
    const ctx = bg.getContext('2d'); ctx.imageSmoothingEnabled = false;
    SRS.Painter.night(ctx, bg.width, bg.height);
  };
  new ResizeObserver(paint).observe(t);
  t.querySelector('.hero').src = SRS.SPRITES.body_front.src;
  t.querySelector('.circle').src = SRS.SPRITES.fx_circle.src;
  t.querySelector('.flame').src = SRS.SPRITES.fx_flame.src;
  t.querySelector('.ghosts').src = SRS.SPRITES.fx_ghosts.src;
  // Tab bar: wooden tokens with pixel icons. On phones the last four move into a "More" tray.
  const TABS = [['character', 'Character'], ['status', 'Status'], ['bag', 'Bag'], ['shop', 'Shop'], ['villagers', 'Villagers']];
  const MORE = [['home', 'Home'], ['collection', 'Collection'], ['save', 'Save'], ['settings', 'Settings']];
  const tabIcon = (k) => k === 'character' ? `<img class="face" src="${SRS.SPRITES.face_neutral.src}" alt="">` : `<img src="${SRS.PixelArt.url('ni_' + k, 3)}" alt="">`;
  const tab = ([k, label]) => `<button class="tab tab-${k}" data-do="open:${k}" aria-label="${label}"><span class="tab-icon">${tabIcon(k)}</span><span class="tab-label">${label}</span></button>`;
  document.querySelector('.nav').innerHTML = TABS.map(tab).join('') +
    `<button class="tab tab-more" data-do="navMore" aria-label="More menus" aria-expanded="false"><span class="tab-icon"><img src="${SRS.PixelArt.url('ni_more', 3)}" alt=""></span><span class="tab-label">More</span></button>` +
    `<div class="nav-tray" role="menu">${MORE.map(tab).join('')}</div>`;

  // Decode every sprite up front so pose swaps never flicker
  Object.values(SRS.SPRITES).forEach((sp) => { const im = new Image(); im.src = sp.src; if (im.decode) im.decode().catch(() => {}); });
  ui.init();
  // Offline support (installable app). Skipped when the game runs as a single inlined file.
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.SRS_SINGLE_FILE) {
    window.addEventListener('load', () => navigator.serviceWorker.register('service-worker.js').then((r) => r.update()).catch(() => {}));
    // a new version took over: reload once so the page uses the fresh files (not on first install)
    let hadController = !!navigator.serviceWorker.controller, reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } hadController = true; });
  }
  document.documentElement.classList.add('ready');
})();
