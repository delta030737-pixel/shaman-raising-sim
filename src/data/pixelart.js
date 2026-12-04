/* Original pixel-art for items, decorations and villager portraits, drawn as
   character maps so they match the chunky style of the supplied sheet.
   Rendered to canvas at runtime (browser only) and cached as data URLs. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  const PAL = {
    k: '#1f1a24', w: '#f4efe6', g: '#9a96a0', G: '#5d5866', r: '#c8423a', R: '#8a2a2a',
    o: '#e88a3a', y: '#f2c84b', Y: '#c99a2e', b: '#8a5a36', B: '#5a3a24', n: '#d2a56c',
    p: '#8a63c9', P: '#5b3f8f', l: '#c4a8ee', e: '#5fa055', E: '#3c6e3a', c: '#3f8f8a',
    C: '#23504f', s: '#f2c6a0', S: '#d79f7a', m: '#f7b538', u: '#4a78c9', U: '#2c4a86',
    i: '#f08fa8', I: '#c25a78', h: '#2a2430', j: '#a8d68a', x: '#efe0b8', X: '#cdb88a', t: '#7ad0c8',
  };

  const MAPS = {



    // ---------- tab-bar icons (14-16px) ----------
    ni_status: ['................', '.kkkkkkkkkkkkkk.', '.kxxxxxxxxxxxxk.', '.kxxxxxxxxxrrxk.', '.kxxxxxxxxxrrxk.', '.kxxxxxxccxrrxk.', '.kxxxeexccxrrxk.', '.kxxxeexccxrrxk.', '.kxyyeexccxrrxk.', '.kxyyeexccxrrxk.', '.kxyyeexccxrrxk.', '.kxxxxxxxxxxxxk.', '.kkkkkkkkkkkkkk.', '................'],
    ni_bag: ['......kkkk......', '.....k....k.....', '.....k....k.....', '....kkkkkkkk....', '...kbbbbbbbbk...', '..kbbbbbbbbbbk..', '..kbbnnnnnnbbk..', '..kbbnYYYYnbbk..', '..kbbnnnnnnbbk..', '..kbbbbbbbbbbk..', '..kbbbbbbbbbbk..', '...kbbbbbbbbk...', '....kkkkkkkk....', '................'],
    ni_shop: ['................', '..kkkkkkkkkkkk..', '.krrwwrrwwrrwwk.', '.krrwwrrwwrrwwk.', '.kkkkkkkkkkkkkk.', '..kbkBBBBBBkbk..', '..kbkBmBeBrkbk..', '..kbkkkkkkkkbk..', '..kbknnnnnnkbk..', '..kbknnnnnnkbk..', '..kbknnnnnnkbk..', '..kkkkkkkkkkkk..', '................', '................'],
    ni_home: ['.......kk.......', '......krrk......', '.....krrrrk.....', '....krrrrrrk....', '...krrrrrrrrk...', '..kkkkkkkkkkkk..', '...kxxxxxxxxk...', '...kxbbxxccxk...', '...kxbbxxccxk...', '...kxbbxxxxxk...', '...kxbbxxxxxk...', '..kkkkkkkkkkkk..', '................', '................'],
    ni_collection: ['................', '..kkkkkkkkkkk...', '..kPPPPPPPPPkk..', '..kPlllllllPkk..', '..kPlyyyyylPkk..', '..kPlllllllPkk..', '..kPPPPPPPPPkk..', '..kPPPyyPPPPkk..', '..kPPPPPPPPPkk..', '..kPPPPPPPPPkk..', '..kkkkkkkkkkkk..', '...kxxxxxxxxxk..', '...kkkkkkkkkkk..', '................'],
    ni_save: ['................', '....kkkkkkk.....', '...kYYYYYYYk....', '....kxxxxxk.....', '....kxrrrxk.....', '....kxxrxxk.....', '....kxrrrxk.....', '....kxxrxxk.....', '....kxrxrxk.....', '....kxxxxxk.....', '...kYYYYYYYk....', '....kkkkkkk.....', '................', '................'],
    ni_settings: ['.......kk.......', '...kk.kYYk.kk...', '..kYYkkYYkkYYk..', '..kYYYYYYYYYYk..', '...kYYYkkYYYk...', '.kkYYYk..kYYYkk.', '.kYYYk....kYYYk.', '.kYYYk....kYYYk.', '.kkYYYk..kYYYkk.', '...kYYYkkYYYk...', '..kYYYYYYYYYYk..', '..kYYkkYYkkYYk..', '...kk.kYYk.kk...', '.......kk.......'],
    ni_villagers: ['................', '..kkkk....kkkk..', '.kggggk..khhhhk.', '.kggggk..khhhhk.', '.ksssskk.kssssk.', '.kskksk..kskksk.', '.kssssk..kssssk.', '..kkkk....kkkk..', '.kppppk..kyyyyk.', 'kppppppkkyyyyyyk', 'kppppppkkyyyyyyk', 'kkkkkkkkkkkkkkkk', '................', '................'],
    ni_more: ['................', '................', '................', '................', '................', '.kkk..kkk..kkk..', 'kYYYkkYYYkkYYYk.', 'kYyYkkYyYkkYyYk.', 'kYYYkkYYYkkYYYk.', '.kkk..kkk..kkk..', '................', '................', '................', '................'],
    // ---------- emote glyphs (7x7), drawn instead of font characters so they always render ----------
    emo_heart: ['.......', '.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    emo_q: ['..kkk..', '.k...k.', '.....k.', '....k..', '...k...', '.......', '...k...'],
    emo_ex: ['...r...', '...r...', '...r...', '...r...', '...r...', '.......', '...r...'],
    emo_dots: ['.......', '.......', '.......', '.......', '.......', '.......', 'k..k..k'],
    emo_z: ['.......', 'uuuu...', '..u....', '.u.....', 'uuuuuuu', '....u..', '...uuuu'],
    // ---------- stat & HUD icons (9x9) ----------
    ico_str: ['.........', 'kk.....kk', 'krk...krk', 'krkkkkkrk', 'krrrrrrrk', 'krkkkkkrk', 'krk...krk', 'kk.....kk', '.........'],
    ico_emp: ['....k....', '...kek...', '.k.kek.k.', 'kek.k.kek', 'keekkkeek', '.keeeeek.', '..kEEEk..', '.kkkkkkk.', '.........'],
    ico_wit: ['.........', 'kkkk.kkkk', 'kxxxkxxxk', 'kxuuxuuxk', 'kxxxkxxxk', 'kxuuxuuxk', 'kxxxkxxxk', 'kkkkkkkkk', '....k....'],
    ico_aff: ['.........', '.kk...kk.', 'kiik.kiik', 'kiwiiiiik', 'kiiiiiiIk', '.kiiiiIk.', '..kiiIk..', '...kIk...', '....k....'],
    ico_coin: ['..kkkkk..', '.kyyyyyk.', 'kyywyyyYk', 'kywyyyyYk', 'kyyyYyyYk', 'kyyyyyyYk', 'kYyyyyYYk', '.kYYYYYk.', '..kkkkk..'],
    // ---------- items (12x12) ----------
    mango_rice: [
      '............', '.....mmmy...', '...mmmmmmy..', '..mmmmmmmmy.', '..kmmmmmmyk.',
      '.kwwwwwwwwwk', 'kwwxwwwxwwwk', 'kwwwwwxwwwwk', '.kgwwwwwwgk.', '..kkkkkkkk..', '............', '............'],
    herbal_tea: [
      '....g...g...', '.....g...g..', '....g...g...', '............', '.kkkkkkkkk..',
      '.kwjjjjjjwkk', '.kwwjjjjwwkk', '.kwwwwwwwwk.', '..kwwwwwwk..', '.kkkkkkkkkk.', '.kGGGGGGGGk.', '............'],
    grilled_fish: [
      '............', '............', '..kkkkkk..k.', '.knnnnnnk.kk', 'kwknbnbnnkok',
      'knnnnnnnnkok', '.knbnbnnnk.k', '..kkkkkkk...', '..b......b..', '.kbbbbbbbbk.', '............', '............'],
    khanom: [
      '............', '............', '...kkkkkk...', '..kwwwwwwk..', '.kwwiwwiwwk.',
      '.kxxxxxxxxk.', '.keeeeeeeek.', '.kEEEEEEEEk.', '..kkkkkkkk..', '............', '............', '............'],
    ghost_plush: [
      '....kkkk....', '...kwwwwk...', '..kwwwwwwk..', '..kwkwwkwk..', '..kwwwwwwk..',
      '..kwiwwiwk..', '..kwwwwwwk..', '..kwwwwwwk..', '..kwkwwkwk..', '..kk.kk.kk..', '............', '............'],
    hair_ribbon: [
      '............', '............', '.kkk....kkk.', 'krrrk..krrrk', 'krrrrkkrrrrk',
      'kRrrrkkrrrRk', 'krrrkrrkrrrk', '.kkk.kk.kkk.', '....krrk....', '...krk.krk..', '...kk...kk..', '............'],
    comic: [
      '............', '.kkkkkkkkk..', '.kuuuuuuuukk', '.kuyyyyyuukk', '.kuyrryyuukk',
      '.kuyyyyyuukk', '.kuuwwwuuukk', '.kuuwkwuuukk', '.kuuuuuuuukk', '.kkkkkkkkkk.', '............', '............'],
    focus_incense: [
      '.....l......', '....l.l.....', '.....l......', '....l.......', '.....r......',
      '.....b......', '.....b......', '..kkkbkkk...', '.kYYYYYYYk..', '.kYyyyyyYk..', '..kkkkkkk...', '............'],
    protein_ball: [
      '............', '............', '....kkkk....', '...kwwwwk...', '..kwwwxwwk..',
      '..kwxwwwwk..', '..kkhhhhkk..', '..khhhhhhk..', '...kkkkkk...', '............', '............', '............'],
    sharing_basket: [
      '............', '...kkkkkk...', '..kb....bk..', '.kb......bk.', 'kmmrryeemmrk',
      'kbnbnbnbnbnk', 'knbnbnbnbnbk', '.kbnbnbnbnk.', '..kkkkkkkk..', '............', '............', '............'],
    town_map: [
      '............', '.kkkkkkkkkk.', '.kxxxxxxxxk.', '.kxeexxuuxk.', '.kxeerxuuxk.',
      '.kxxxrrrxxk.', '.kxuuxxrxxk.', '.kxuuxxreek.', '.kxxxxxxxxk.', '.kkkkkkkkkk.', '............', '............'],
    wooden_sword: [
      '..........kk', '.........knk', '........knk.', '.......knk..', '......knk...',
      '.....knk....', '..k.knk.....', '..kkkk......', '...kbk......', '..kbkkk.....', '.kbk........', '.kk.........'],
    grimoire: [
      '............', '.kkkkkkkkk..', '.kPPPPPPPkk.', '.kPllllPPkk.', '.kPlyylPPkk.',
      '.kPllllPPkk.', '.kPPPPPPPkk.', '.kPPyyPPPkk.', '.kPPPPPPPkk.', '.kkkkkkkkkk.', '..kxxxxxxxk.', '............'],
    armband: [
      '............', '............', '..kkkkkkkk..', '.kyyyyyyyyk.', 'kyyrryyyyyyk',
      'kyrwwryyyyyk', 'kyyrryyyyyyk', '.kyyyyyyyyk.', '..kkkkkkkk..', '............', '............', '............'],
    lucky_charm: [
      '.....kk.....', '....k..k....', '.....kk.....', '....kyyk....', '...kyrryk...',
      '..kyrrrryk..', '..kyrrrryk..', '...kyrryk...', '....kyyk....', '.....kk.....', '.....kk.....', '....k..k....'],
    comfy_pillow: [
      '............', '............', '.k........k.', 'kikkkkkkkkik', 'kiiiiiiiiiik',
      'kiiwiiiiwiik', 'kiiiiiiiiiik', 'kIiiiiiiiiIk', 'kIkkkkkkkkIk', '.k........k.', '............', '............'],
    running_shoes: [
      '............', '............', '...kkk......', '..kuuuk.....', '..kuwuuk....',
      '..kuuwuukk..', '.kuuuuuuuuk.', 'kuuuuuuuuuuk', 'kwwwwwwwwwwk', '.kkkkkkkkkk.', '............', '............'],
    reading_lamp: [
      '....kkkk....', '...kyyyyk...', '..kyyyyyyk..', '.kkkkkkkkkk.', '.....kk.....',
      '....y..y....', '.....kk.....', '.....kk.....', '.....kk.....', '...kkkkkk...', '..kGGGGGGk..', '............'],

    // ---------- decorations (16x16) ----------
    potted_plant: [
      '................', '......e..e......', '....e.eeee.e....', '...eeEeeeeEee...', '..eeeeEeEeeeee..',
      '...eEeeeeeeEe...', '....eeeEEeee....', '......eEEe......', '.......EE.......', '....kkkkkkkk....',
      '....krrrrrrk....', '....kRrrrrRk....', '.....krrrrk.....', '.....kRRRRk.....', '......kkkk......', '................'],
    paper_lantern: [
      '.......kk.......', '.......kk.......', '.....kkkkkk.....', '....krrrrrrk....', '...krrrrrrrrk...',
      '..krrryyyyrrrk..', '..krryrrrryrrk..', '..krrrryyrrrrk..', '..krryrrrryrrk..', '..krrryyyyrrrk..',
      '...krrrrrrrrk...', '....krrrrrrk....', '.....kkkkkk.....', '.......yy.......', '......y..y......', '.......yy.......'],
    bookshelf: [
      'kkkkkkkkkkkkkkkk', 'kbbbbbbbbbbbbbbk', 'kbruPyeRuurpyebk', 'kbruPyeRuurpyebk', 'kbruPyeRuurpyebk',
      'kbbbbbbbbbbbbbbk', 'kbeyuurPrreuPybk', 'kbeyuurPrreuPybk', 'kbeyuurPrreuPybk', 'kbbbbbbbbbbbbbbk',
      'kbPrrxxyuuePrrbk', 'kbPrrxxyuuePrrbk', 'kbPrrxxyuuePrrbk', 'kbbbbbbbbbbbbbbk', 'kBk..........kBk', 'kkk..........kkk'],
    wind_chime: [
      '.......kk.......', '.....kkkkkk.....', '....kYYYYYYk....', '.....kkkkkk.....', '.....k.k.k.k....',
      '.....k.k.k.k....', '.....t.k.t.k....', '.....t.t.t.t....', '.....t.t.t.t....', '.......t...t....',
      '.......t........', '........k.......', '........k.......', '.......kxk......', '.......kxk......', '........k.......'],
    cat_plush: [
      '................', '................', '..kk.......kk...', '..kok.....kok...', '..koookkkooook..',
      '..kooooooooook..', '..kokkoooookko..', '..kooooiooooook.', '...kowwwwwwok...', '..koooooooooook.',
      '.kooowwwwwwoook.', '.koooowwwwoooook', '.kooooooooooook.', '..kokkokkokkok..', '..kk..kk..kk.kk.', '................'],
    tea_set: [
      '................', '................', '................', '.....kkkkk......', '....kwwwwwk.....',
      '...kkkkkkkkkk...', '..kwwcwwwcwwkkk.', '..kwwwwwwwwwk.k.', '..kwwcwwwcwwkkk.', '...kwwwwwwwk....',
      '....kkkkkkk.....', '.kkk.......kkk..', 'kwwwk.....kwwwk.', '.kkk.......kkk..', 'kkkkkkkkkkkkkkkk', 'kBBBBBBBBBBBBBBk'],
    scroll_art: [
      '.kkkkkkkkkkkkkk.', 'kBBBBBBBBBBBBBBk', '.kxxxxxxxxxxxxk.', '.kxxxxxxxxrrxxk.', '.kxxxxxxxxrrxxk.',
      '.kxxxxGxxxxxxxk.', '.kxxxGGGxxxxxxk.', '.kxxGGGGGxxGxxk.', '.kxGGGgGGGGGGxk.', '.kGGGgggGGGgGGk.',
      '.kxxxxxxxxxxxxk.', '.kxxcxxxcxxxcxk.', '.kxxxxxxxxxxxxk.', '.kxxxxxxxxxxrxk.', 'kBBBBBBBBBBBBBBk', '.kkkkkkkkkkkkkk.'],
    crystal_ball: [
      '................', '................', '.....kkkkkk.....', '....kllllllk....', '...kllwwllllk...',
      '..kllwwlllpllk..', '..kllwllllpplk..', '..klllllllpplk..', '..kllllllpppllk.', '...kllllpppk....',
      '....kkkkkkkk....', '...kYYYYYYYYk...', '..kYyyyyyyyyYk..', '..kkkkkkkkkkkk..', '................', '................'],
    temple_bell: [
      '.......kk.......', '.......kk.......', '......kYYk......', '.....kYyyYk.....', '....kYyyyyYk....',
      '....kYyyyyYk....', '...kYyyyyyyYk...', '...kYyyyyyyYk...', '..kYyyyyyyyyYk..', '..kYYYYYYYYYYk..',
      '.kYyYyYyYyYyYyk.', '.kkkkkkkkkkkkkk.', '.......kk.......', '......kYYk......', '.......kk.......', '................'],
    nok_drawing: [
      'kkkkkkkkkkkkkkkk', 'kwwwwwwwwwwwwwwk', 'kwwwwwccccwwwwwk', 'kwwwwccccccwwwwk', 'kwwwcckwwkccwwwk',
      'kwwwccrwwrccwwwk', 'kwwwccwwwwccwwwk', 'kwwwcchhhhccwwwk', 'kwwwwchhhhcwwwwk', 'kwwwwwhwwhwwwwwk',
      'kwywwwhwwhwwiwwk', 'kyyywwhwwhwwiiwk', 'kwywwwkwwkwwwwwk', 'kweeeeeeeeeeeeek', 'kwwwwwwwwwwwwwwk', 'kkkkkkkkkkkkkkkk'],
    garland: [
      '.......kk.......', '.......kk.......', '......kwwk......', '......kwwk......', '.....kwwwwk.....',
      '......kwwk......', '......kwwk......', '.....kwwwwk.....', '......kwwk......', '......krrk......',
      '.....krrrrk.....', '......kyyk......', '......k..k......', '.....kr..rk.....', '.....kr..rk.....', '......k..k......'],
    mirror: [
      '.....kkkkkk.....', '...kkYYYYYYkk...', '..kYYttttttYYk..', '..kYttwwtttttYk.', '.kYttwwttttttYk.',
      '.kYtwwtttttttYk.', '.kYtwttttttttYk.', '.kYttttttttttYk.', '.kYttttttttttYk.', '.kYttttttttwtYk.',
      '..kYttttttwwYk..', '..kYYttttttYYk..', '...kkYYYYYYkk...', '.....kkkkkk.....', '................', '................'],
    clock: [
      '......kkkk......', '....kkbbbbkk....', '...kbbwwwwbbk...', '..kbwwwkwwwwbk..', '..kbwwwkwwwwbk..',
      '.kbwwwwkwwwwwbk.', '.kbwwwwkkkkwwbk.', '.kbwwwwwwwwwwbk.', '..kbwwwwwwwwbk..', '..kbwwwwwwwwbk..',
      '...kbbwwwwbbk...', '....kkbbbbkk....', '......kbbk......', '......kYYk......', '.....kYyyYk.....', '......kkkk......'],
    cushion: [
      '................', '................', '................', '........k.......', '.......kok......',
      '......kooRk.....', '.....kooyoRk....', '....koyooooRk...', '...koooyooyoRk..', '..kooyoooooooRk.',
      '.koooooyooyoooRk', 'kRRRRRRRRRRRRRRk', 'koyoyoyoyoyoyoyk', 'kRRRRRRRRRRRRRRk', '.kkkkkkkkkkkkkk.', '................'],
    origami_cranes: [
      '.......kk.......', '.......k........', '.......k........', '......kik.......', '....kiiiiik.....',
      '.....kiik.......', '.......k........', '.......k........', '......kuk.......', '....kuuuuuk.....',
      '.....kuuk.......', '.......k........', '.......k........', '......kyk.......', '....kyyyyyk.....', '.....kyyk.......'],
    flower_vase: [
      '................', '.....i..y.......', '....iii.yyy.....', '.....i..yr..i...', '....e.e..e.iii..',
      '.....e.e.e..i...', '......eee.e.....', '......keeek.....', '.....kuuuuk.....', '....kuuwuuuk....',
      '....kuwuuuuk....', '....kuuuuuuk....', '.....kuuuuk.....', '......kkkk......', '................', '................'],
    photo_frame: [
      '................', '.kkkkkkkkkkkkkk.', '.kYYYYYYYYYYYYk.', '.kYttttttttttYk.', '.kYtCCttttCCtYk.',
      '.kYCCCCttCCCCYk.', '.kYCsCCttCsCCYk.', '.kYCssCttCssCYk.', '.kYhhhhtthhhhYk.', '.kYhhhhtthhhhYk.',
      '.kYhhhhtthhhhYk.', '.kYYYYYYYYYYYYk.', '.kkkkkkkkkkkkkk.', '......kkkk......', '.....kkkkkk.....', '................'],
    pressed_flowers: [
      'kkkkkkkkkkkkkkkk', 'kxxxxxxxxxxxxxxk', 'kxxixxxxxxxyxxxk', 'kxiiixxxxxyyyxxk', 'kxxixxxxxxxyxxxk',
      'kxxexxxxxxxexxxk', 'kxxexxxpxxxexxxk', 'kxxxexpppxexxxxk', 'kxxxxexpxexxxxxk', 'kxxxxxeeexxxxxxk',
      'kxxxxxxexxxxxxxk', 'kxxxxxxexxxxxxxk', 'kxxxxxxxxxxxxxxk', 'kxxxxxxxxxxxxxxk', 'kxxxxxxxxxxxxxxk', 'kkkkkkkkkkkkkkkk'],
  };

  // Procedural 12x12 villager portraits: { skin, hair, style, acc }
  const FACE_BASE = [
    '............', '............', '...kkkkkk...', '..kssssssk..', '..kssssssk..', '..ksksskskk.',
    '..kssssssk..', '..kssSSssk..', '...kssssk...', '..kkkkkkkk..', '.kccccccccK.', '.kccccccccK.'];
  const HAIR = {
    bun:     ['....kkkk....', '...kggggk...', '..kggggggk..', '..kgg..ggk..'],
    hat:     ['....kkkk....', '..kxxxxxxk..', '.kXXXXXXXXk.', '............'],
    bangs:   ['............', '...khhhhk...', '..khhhhhhk..', '..khhhhhhk..'],
    bob:     ['............', '...kbbbbk...', '..kbbbbbbk..', '..kbb..bbk..'],
    scarf:   ['....kkkk....', '...krrrrk...', '..krrrrrrk..', '..krr..rrk..'],
    bald:    ['............', '............', '...kkkkkk...', '..kssssssk..'],
    short:   ['............', '...kGGGGk...', '..kGGGGGGk..', '..kGsssGGk..'],
  };
  const NPC_LOOK = {
    yai_boon: { hair: 'bun', shirt: 'p' },
    somchai: { hair: 'hat', shirt: 'u' },
    nok: { hair: 'bangs', shirt: 'y' },
    ploy: { hair: 'bob', shirt: 'e', glasses: true },
    mali: { hair: 'scarf', shirt: 'o' },
    chan: { hair: 'bald', shirt: 'n' },
    headman: { hair: 'short', shirt: 'w', mustache: true },
  };
  function npcMap(id) {
    const L = NPC_LOOK[id] || { hair: 'short', shirt: 'c' };
    const m = FACE_BASE.map((r) => r.replace(/c/g, L.shirt).replace(/K/g, 'k'));
    const h = HAIR[L.hair];
    for (let i = 0; i < 4; i++) {
      m[i] = m[i].split('').map((ch, x) => (h[i][x] !== '.' ? h[i][x] : ch)).join('');
    }
    if (L.glasses) m[5] = '..kGkGGkGkk.';
    if (L.mustache) m[7] = '..ksGGGGsk..';
    return m;
  }

  const cache = {};
  function render(map, scale) {
    if (typeof document === 'undefined') return '';
    const h = map.length, w = Math.max(...map.map((r) => r.length));
    const c = document.createElement('canvas');
    c.width = w * scale; c.height = h * scale;
    const x = c.getContext('2d');
    map.forEach((row, yy) => {
      for (let xx = 0; xx < row.length; xx++) {
        const col = PAL[row[xx]];
        if (!col) continue;
        x.fillStyle = col;
        x.fillRect(xx * scale, yy * scale, scale, scale);
      }
    });
    return c.toDataURL('image/png');
  }

  SRS.PixelArt = {
    has: (id) => !!MAPS[id],
    url(id, scale) {
      const key = id + '@' + (scale || 4);
      if (!cache[key]) cache[key] = render(MAPS[id] || MAPS.ghost_plush, scale || 4);
      return cache[key];
    },
    npc(id) {
      const key = 'npc:' + id;
      if (!cache[key]) cache[key] = render(npcMap(id), 4);
      return cache[key];
    },
    PAL,
  };
})(typeof window !== 'undefined' ? window : globalThis);
