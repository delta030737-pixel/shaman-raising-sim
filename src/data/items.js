/* Items, shop catalogue and home decorations. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  // art: 'px:<map>' = pixel-art map, 'sp:<sprite>' = sprite from the character sheet
  // cat: food (use: restores energy), gift (give to Mini Shaman), boost (next action buff),
  //      tool (quest items / protection), gear (permanent this run, one each)
  SRS.ITEMS = {
    mango_rice:    { name: 'Mango Sticky Rice', cat: 'food', price: 30, art: 'px:mango_rice', use: { energy: 20, mood: 5 }, desc: 'Sweet, sticky and very filling. Restores 20 Energy.' },
    herbal_tea:    { name: 'Lemongrass Tea', cat: 'food', price: 18, art: 'px:herbal_tea', use: { energy: 12, mood: 3 }, desc: 'A warm cup that settles the mind. Restores 12 Energy.' },
    grilled_fish:  { name: 'Grilled Fish', cat: 'food', price: 36, art: 'px:grilled_fish', use: { energy: 26 }, desc: 'Uncle Somchai’s catch of the day. Restores 26 Energy.' },
    khanom:        { name: 'Coconut Khanom', cat: 'gift', price: 35, art: 'px:khanom', gift: { aff: 14, mood: 6 }, desc: 'Grandma Boon’s layered dessert. A gift: +14 Affection.' },
    comic:         { name: 'Ghost Hunter Comic', cat: 'gift', price: 32, art: 'px:comic', gift: { aff: 8, wit: 6, mood: 6 }, desc: 'Issue #47: “The Exorcist Strikes Back”. A gift: +8 Affection, +6 Wit.' },
    hair_ribbon:   { name: 'Red Hair Ribbon', cat: 'gift', price: 60, art: 'px:hair_ribbon', gift: { aff: 24, mood: 8 }, desc: 'For that famous ponytail. A gift: +24 Affection.' },
    ghost_plush:   { name: 'Ghost Plushie', cat: 'gift', price: 95, art: 'px:ghost_plush', gift: { aff: 40, mood: 12 }, desc: 'Soft, round and not scary at all. A gift: +40 Affection.' },
    focus_incense: { name: 'Focus Incense', cat: 'boost', price: 45, art: 'px:focus_incense', buff: 'focus', desc: 'Your next Read Books gives double Wit.' },
    protein_ball:  { name: 'Black Rice Ball', cat: 'boost', price: 40, art: 'px:protein_ball', buff: 'stamina', desc: 'Your next Exercise ignores the repeat penalty and costs half Energy.' },
    sharing_basket:{ name: 'Sharing Basket', cat: 'boost', price: 45, art: 'px:sharing_basket', buff: 'kindness', desc: 'Your next Help Villagers gives double Empathy.' },
    town_map:      { name: 'Hand-drawn Town Map', cat: 'boost', price: 30, art: 'px:town_map', buff: 'explore', desc: 'Your next Visit Town always finds an encounter and earns double coins.' },
    talisman_paper:{ name: 'Talisman Paper', cat: 'tool', price: 50, art: 'sp:fx_talisman', desc: 'Wards off one bad outcome from an event (used automatically). Some villagers need these.' },
    incense:       { name: 'Incense Sticks', cat: 'tool', price: 15, art: 'sp:fx_incense', desc: 'For temple offerings. A villager may ask for some.' },
    candles:       { name: 'Prayer Candles', cat: 'tool', price: 20, art: 'sp:fx_candles', use: { mood: 6, emp: 4 }, desc: 'Light them for a calm evening: +6 Mood, +4 Empathy.' },
    wooden_sword:  { name: 'Practice Sword', cat: 'gear', price: 180, art: 'px:wooden_sword', perk: { action: 'exercise', gain: 1 }, desc: 'Permanent this run: +1 Strength per Exercise.' },
    grimoire:      { name: 'Old Grimoire', cat: 'gear', price: 180, art: 'px:grimoire', perk: { action: 'read', gain: 1 }, desc: 'Permanent this run: +1 Wit per Read Books.' },
    armband:       { name: 'Volunteer Armband', cat: 'gear', price: 180, art: 'px:armband', perk: { action: 'help', gain: 1 }, desc: 'Permanent this run: +1 Empathy per Help Villagers.' },
    lucky_charm:   { name: 'Lucky Charm', cat: 'gear', price: 180, art: 'px:lucky_charm', perk: { action: 'town', gain: 2 }, desc: 'Permanent this run: +2 Affection per Visit Town.' },
    comfy_pillow:  { name: 'Comfy Pillow', cat: 'gear', price: 150, art: 'px:comfy_pillow', perk: { action: 'sleep', energy: 8 }, desc: 'Permanent this run: Sleep restores 8 more Energy.' },
    running_shoes: { name: 'Running Shoes', cat: 'gear', price: 140, art: 'px:running_shoes', perk: { action: 'exercise', cost: -2 }, desc: 'Permanent this run: Exercise costs 2 less Energy.' },
    reading_lamp:  { name: 'Reading Lamp', cat: 'gear', price: 140, art: 'px:reading_lamp', perk: { action: 'read', cost: -2 }, desc: 'Permanent this run: Read Books costs 2 less Energy.' },
  };

  SRS.SHOP_STOCK = [
    'mango_rice', 'herbal_tea', 'grilled_fish', 'khanom', 'comic', 'hair_ribbon', 'ghost_plush',
    'focus_incense', 'protein_ball', 'sharing_basket', 'town_map', 'talisman_paper', 'incense', 'candles',
    'wooden_sword', 'grimoire', 'armband', 'lucky_charm', 'comfy_pillow', 'running_shoes', 'reading_lamp',
    'deco:potted_plant', 'deco:paper_lantern', 'deco:scroll_art', 'deco:cushion', 'deco:fx_circle',
  ];

  SRS.ITEM_CATS = { food: 'Food', gift: 'Gifts', boost: 'Boosters', tool: 'Tools', gear: 'Gear', deco: 'Decor' };

  // Home slots: where decorations can go in the room scene (percent positions of the room).
  SRS.DECOR_SLOTS = [
    { id: 'ceiling', type: 'ceiling', label: 'Ceiling', x: 30, y: 4, w: 8 },
    { id: 'wallL', type: 'wall', label: 'Above the dresser', x: 10, y: 30, w: 10 },
    { id: 'wallR', type: 'wall', label: 'Above the futon', x: 87, y: 30, w: 10 },
    { id: 'window', type: 'window', label: 'Window sill', x: 60, y: 40, w: 6 },
    { id: 'shelfL', type: 'shelf', label: 'Shelf (left)', x: 25, y: 44, w: 7 },
    { id: 'shelfR', type: 'shelf', label: 'Shelf (right)', x: 40.5, y: 44, w: 7 },
    { id: 'floorL', type: 'floor', label: 'Floor (left)', x: 27, y: 71, w: 12 },
    { id: 'floorR', type: 'floor', label: 'Floor (right)', x: 66, y: 71, w: 11 },
  ];

  // source: gift = Mini Shaman may give it in the morning when Affection is High;
  //         shop = buyable; quest:<id> = quest reward; tier3 = gift at Exceptional Affection
  SRS.DECOR = {
    fx_candles:     { name: 'Prayer Candle Trio', type: 'shelf', art: 'sp:fx_candles', source: 'gift', desc: 'Three little flames. The Mini Shaman lights them “for protection” and then forgets to blow them out.' },
    fx_incense:     { name: 'Incense Holder', type: 'shelf', art: 'sp:fx_incense', source: 'gift', desc: 'Sandalwood smoke curls up in lazy spirals.' },
    fx_talisman:    { name: 'Framed Talisman', type: 'wall', art: 'sp:fx_talisman', source: 'gift', desc: 'Hand-written by the Mini Shaman. One character is upside down.' },
    fx_circle:      { name: 'Summoning-Circle Rug', type: 'floor', art: 'sp:fx_circle', source: 'shop', price: 110, desc: 'Purely decorative. Probably.' },
    fx_ghosts:      { name: 'Friendly Wisps', type: 'ceiling', art: 'sp:fx_ghosts', source: 'gift', desc: 'Two small spirits who decided your ceiling is cosy.' },
    fx_flame:       { name: 'Spirit-Flame Lamp', type: 'floor', art: 'sp:fx_flame', source: 'quest:chan_spirits', desc: 'A guardian’s flame from the temple grounds. Warm, but it never burns.' },
    potted_plant:   { name: 'Potted Monstera', type: 'floor', art: 'px:potted_plant', source: 'shop', price: 60, desc: 'It grows a new leaf whenever the Mini Shaman is happy.' },
    paper_lantern:  { name: 'Red Paper Lantern', type: 'ceiling', art: 'px:paper_lantern', source: 'shop', price: 80, desc: 'Warm red light for long evenings.' },
    scroll_art:     { name: 'Mountain Scroll', type: 'wall', art: 'px:scroll_art', source: 'shop', price: 120, desc: 'An ink painting of misty peaks. The Master owns the same one.' },
    cushion:        { name: 'Triangle Floor Cushion', type: 'floor', art: 'px:cushion', source: 'shop', price: 70, desc: 'A classic axe cushion. Perfect for reading on the floor.' },
    bookshelf:      { name: 'Little Bookshelf', type: 'floor', art: 'px:bookshelf', source: 'gift', desc: 'Arranged by colour, not by subject.' },
    wind_chime:     { name: 'Brass Wind Chime', type: 'window', art: 'px:wind_chime', source: 'gift', desc: 'Rings softly when spirits pass. Also when the wind does.' },
    tea_set:        { name: 'Celadon Tea Set', type: 'shelf', art: 'px:tea_set', source: 'gift', desc: '“A proper shaman serves tea to guests,” it insists.' },
    crystal_ball:   { name: 'Crystal Ball', type: 'shelf', art: 'px:crystal_ball', source: 'gift', desc: 'Shows only reflections. The Mini Shaman stares into it anyway.' },
    mirror:         { name: 'Gilded Mirror', type: 'wall', art: 'px:mirror', source: 'gift', desc: 'Used daily to practise the Master’s cold stare.' },
    clock:          { name: 'Wooden Wall Clock', type: 'wall', art: 'px:clock', source: 'gift', desc: 'Ticks loudly. Counts down to the weekly report.' },
    origami_cranes: { name: 'Origami Crane String', type: 'ceiling', art: 'px:origami_cranes', source: 'gift', desc: 'Folded one by one while you were asleep.' },
    flower_vase:    { name: 'Flower Vase', type: 'shelf', art: 'px:flower_vase', source: 'gift', desc: 'Fresh flowers picked “for the house”. Definitely not for you.' },
    pressed_flowers:{ name: 'Pressed Flowers', type: 'wall', art: 'px:pressed_flowers', source: 'gift', desc: 'Flowers from every walk you took together.' },
    cat_plush:      { name: 'Mochi Plush', type: 'shelf', art: 'px:cat_plush', source: 'quest:boon_cat', desc: 'Grandma Boon sewed it to say thanks for finding Mochi.' },
    temple_bell:    { name: 'Small Temple Bell', type: 'ceiling', art: 'px:temple_bell', source: 'quest:chan_bell', desc: 'A gift from Uncle Chan. Its ring is said to calm restless spirits.' },
    nok_drawing:    { name: 'Nok’s Drawing', type: 'wall', art: 'px:nok_drawing', source: 'quest:nok_apprentice', desc: 'A crayon portrait of the Mini Shaman, signed “my teacher”.' },
    garland:        { name: 'Jasmine Garland', type: 'window', art: 'px:garland', source: 'quest:boon_recipe', desc: 'Strung by Grandma Boon. It smells of mornings at the market.' },
    photo_frame:    { name: 'Photo with the Master', type: 'shelf', art: 'px:photo_frame', source: 'tier3', desc: 'Two identical stern faces. One is trying very hard not to smile.' },
  };
})(typeof window !== 'undefined' ? window : globalThis);
