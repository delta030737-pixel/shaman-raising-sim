/* Villagers and their quests. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  // lines[friendTier] — tier 0: stranger, 1: friendly (5+), 2: close (12+)
  SRS.NPCS = {
    yai_boon: {
      name: 'Grandma Boon', role: 'Dessert seller at the morning market',
      bio: 'Has sold coconut khanom from the same corner for forty years. Knows everyone’s business and feeds everyone anyway.',
      lines: [
        ['Oh! You’re the little one who looks like that serious shaman. Have a sweet, dear.', 'Too thin, too thin. Here, take two.'],
        ['My favourite helper! Your hands are steadier than my nephew’s.', 'You remind me of my late husband. He also frowned when he was happy.'],
        ['Come here, let Grandma fix your hair. There. Perfect.', 'When you grow up, don’t forget the old woman who fed you, ah?'],
      ],
    },
    somchai: {
      name: 'Uncle Somchai', role: 'Fisherman, believes every rumour',
      bio: 'Brave on the water, terrified on land. Swears the pier is haunted, the market is haunted and probably his boat too.',
      lines: [
        ['A shaman? A small one? Well… small ghosts, maybe.', 'Don’t walk on the pier after dark. Trust me.'],
        ['You again! Good. The fish have been whispering. Can you hear them? No? Me neither.', 'With you around, I sleep better.'],
        ['Little master! I saved you the best fish. The one that didn’t look at me funny.', 'If you ever need a boat, it’s yours. Mostly.'],
      ],
    },
    nok: {
      name: 'Nok', role: 'Village kid, wants to be a shaman',
      bio: 'Nine years old, fearless, carries a stick she calls “the ghost-whacker”. Follows the Mini Shaman everywhere.',
      lines: [
        ['Are you a real shaman? Can you see ghosts? Can you teach me? Can you—', 'My stick is called the ghost-whacker. Do you have a ghost-whacker?'],
        ['Teacher! Teacher! I practised the hand signs all night!', 'When I grow up I’m going to be exactly like you. But taller.'],
        ['I made you something but it’s a secret until it’s finished!', 'You’re my best friend. Don’t tell the cat.'],
      ],
    },
    ploy: {
      name: 'Teacher Ploy', role: 'Schoolteacher and village librarian',
      bio: 'Runs the one-room library. Patient, precise and quietly delighted to have a student who actually reads.',
      lines: [
        ['Ah, a new reader. Please return books on time. Please.', 'Curiosity is the beginning of wisdom. Overdue fines are the end of it.'],
        ['I set aside a book on old wards for you. Don’t tell the other borrowers.', 'Your handwriting improved. Your master would be proud.'],
        ['You’ve read more of this library than I have. I need to order new books just for you.', 'Whatever you become, keep asking questions.'],
      ],
    },
    mali: {
      name: 'Mali', role: 'Runs the general store and delivery',
      bio: 'Sharp with money, soft with children. Delivers to your door so the Mini Shaman never wastes training time.',
      lines: [
        ['Need something? I deliver. No walking required.', 'Cash only. Shaman discounts not available. Yet.'],
        ['My best customer! I put aside the good incense for you.', 'You buy so many comics. Is this research?'],
        ['For you, I’d deliver through a storm. Just don’t make me deliver to the cemetery.', 'Here, a little extra in the bag. Shh.'],
      ],
    },
    chan: {
      name: 'Uncle Chan', role: 'Caretaker of the old temple',
      bio: 'Sweeps the temple grounds at dawn and talks to the spirits as if they were neighbours. He says they are.',
      lines: [
        ['The spirits noticed you before I did, little one.', 'Sweep the path, light the incense, respect what you cannot see.'],
        ['Your presence calms the grounds. The old tree stopped creaking.', 'Every spirit was once someone. Remember that.'],
        ['When I am gone, someone must look after this place. I wonder…', 'You listen. That is the rarest gift a shaman can have.'],
      ],
    },
    headman: {
      name: 'Headman Prasert', role: 'Village headman',
      bio: 'Practical, loud and permanently busy. Measures people by how much work they get done.',
      lines: [
        ['Hm. The shaman’s copy. Can you lift things? We always need people who lift things.', 'I don’t believe in ghosts. I believe in deadlines.'],
        ['Good work. The village is talking about you. Mostly good things.', 'You work harder than my whole council.'],
        ['If you ever want a seat on the council, it’s yours. Kidding. Mostly.', 'The village is safer with you here. I mean that.'],
      ],
    },
  };
  SRS.NPC_FRIEND_TIERS = [0, 5, 12];

  // Quest steps: help (n, period?), action (action, n), deliver (item, n),
  //              stat (stat, min), statAny ({stat:min}), total (min) — stat checks are checked at turn-in.
  SRS.QUESTS = {
    boon_rice: { npc: 'yai_boon', title: 'Heavy Rice Sacks', day: 3, desc: 'Grandma Boon’s rice delivery arrived, and the sacks are heavier than she is.',
      steps: [{ type: 'help', n: 2 }], reward: { coins: 30, stats: { str: 10, emp: 10 } },
      done: 'Thank you, dear! Your back will remember this. So will my khanom stall.' },
    nok_letters: { npc: 'nok', title: 'Nok Wants to Learn', day: 4, desc: 'Nok wants to learn to write talisman characters. She can’t write her own name yet.',
      steps: [{ type: 'help', n: 3 }], reward: { coins: 20, stats: { wit: 10, emp: 15 } },
      done: 'Look! N-O-K! And this one means “ghost, go away”! I think.' },
    ploy_books: { npc: 'ploy', title: 'Overdue Books', day: 5, desc: 'Teacher Ploy needs help sorting returns. Reading them first is allowed.',
      steps: [{ type: 'action', action: 'read', n: 3 }, { type: 'help', n: 1 }], reward: { stats: { wit: 25 }, items: { focus_incense: 2 } },
      done: 'Every book in its place. You even fixed the torn pages. Take these, for focus.' },
    somchai_pier: { npc: 'somchai', title: 'Lights on the Pier', day: 6, desc: 'Strange lights dance on the pier at night. Uncle Somchai won’t go near it.',
      steps: [{ type: 'help', n: 2, period: 'evening' }], reward: { coins: 40, stats: { emp: 20 }, spirit: 'pier_wisp' },
      done: 'A lost little wisp looking for the lighthouse? And you just… showed it the way? Unbelievable.' },
    boon_cat: { npc: 'yai_boon', title: 'Where Is Mochi?', day: 9, prereq: 'boon_rice', desc: 'Grandma Boon’s cat Mochi has vanished. Following the clues will take some brains.',
      steps: [{ type: 'help', n: 2 }, { type: 'stat', stat: 'wit', min: 300 }], reward: { coins: 30, stats: { aff: 15 }, decor: 'cat_plush', flag: 'mochi_found' },
      done: 'Mochi! In the rice barrel the whole time! Here, I sewed you a little Mochi of your own.' },
    chan_bell: { npc: 'chan', title: 'The Temple Bell', day: 10, desc: 'The temple’s offering incense has run out. Uncle Chan’s knees can’t manage the walk to the store.',
      steps: [{ type: 'deliver', item: 'incense', n: 1 }, { type: 'help', n: 1 }], reward: { stats: { emp: 20, wit: 10 }, decor: 'temple_bell' },
      done: 'The spirits thank you, and so do I. Take this bell; let it ring in your home.' },
    headman_fence: { npc: 'headman', title: 'The Village Fence', day: 12, desc: 'Buffalo broke the fence again. The headman needs muscle, not excuses.',
      steps: [{ type: 'action', action: 'exercise', n: 3 }, { type: 'help', n: 2 }], reward: { coins: 60, stats: { str: 25 } },
      done: 'Solid work. That fence will outlive us all. Here’s your pay.' },
    somchai_net: { npc: 'somchai', title: 'Tangled Nets', day: 15, prereq: 'somchai_pier', desc: 'Somchai’s nets are a disaster after a storm. He swears a ghost did it.',
      steps: [{ type: 'help', n: 3 }], reward: { coins: 50, items: { grilled_fish: 2 } },
      done: 'It was crabs. Just crabs. I’m almost disappointed. Have some fish!' },
    nok_brave: { npc: 'nok', title: 'Nok’s Courage Test', day: 18, prereq: 'nok_letters', desc: 'Nok wants to visit the old banyan tree at night “to prove she’s brave”. Someone kind should go with her.',
      steps: [{ type: 'help', n: 2, period: 'evening' }, { type: 'stat', stat: 'emp', min: 450 }], reward: { stats: { emp: 30, aff: 10 }, spirit: 'shy_shadow' },
      done: 'The shadow was just shy! You talked to it so gently… I wasn’t scared. Okay, a little.' },
    ploy_translate: { npc: 'ploy', title: 'The Ancient Script', day: 22, prereq: 'ploy_books', desc: 'A palm-leaf manuscript surfaced in the library archive. Nobody can read it.',
      steps: [{ type: 'help', n: 1 }, { type: 'stat', stat: 'wit', min: 750 }], reward: { coins: 80, stats: { wit: 40 }, note: 'palm_leaf' },
      done: 'A ward against floods… written by your master’s teacher’s teacher. Remarkable.' },
    boon_festival: { npc: 'yai_boon', title: 'Dessert Stall Rush', day: 28, prereq: 'boon_rice', desc: 'The temple fair is coming. Grandma Boon needs extra hands for the busiest day of her year.',
      steps: [{ type: 'help', n: 4 }], reward: { coins: 100, stats: { aff: 20, emp: 10 } },
      done: 'Sold out! First time in years! Half of this is yours, little partner.' },
    chan_spirits: { npc: 'chan', title: 'Restless Grounds', day: 32, prereq: 'chan_bell', desc: 'Something stirs on the temple grounds at night. It needs either strength or a gentle heart.',
      steps: [{ type: 'help', n: 3, period: 'evening' }, { type: 'statAny', stats: { str: 600, emp: 600 } }], reward: { stats: { str: 15, emp: 15 }, decor: 'fx_flame', spirit: 'temple_guardian' },
      done: 'The guardian spirit was only testing you. It left this flame as a sign of trust.' },
    headman_flood: { npc: 'headman', title: 'Before the Rains', day: 40, prereq: 'headman_fence', desc: 'The monsoon is coming. Sandbags, drainage, roof repairs — the whole village needs to prepare.',
      steps: [{ type: 'action', action: 'exercise', n: 4 }, { type: 'help', n: 3 }], reward: { coins: 120, stats: { str: 40, emp: 20 } },
      done: 'The rain came and the village stayed dry. People are calling you “the little dam”. I think it’s a compliment.' },
    somchai_storm: { npc: 'somchai', title: 'The Drowned Voice', day: 50, prereq: 'somchai_net', desc: 'A voice calls from the river during storms. Somchai thinks it’s his old friend who was lost at sea.',
      steps: [{ type: 'help', n: 2, period: 'evening' }, { type: 'stat', stat: 'emp', min: 1050 }], reward: { stats: { emp: 60, aff: 20 }, spirit: 'drowned_sailor' },
      done: 'He just wanted to say goodbye… Thank you, little master. I can finally let him go.' },
    nok_apprentice: { npc: 'nok', title: 'Nok’s Own Talisman', day: 55, prereq: 'nok_brave', desc: 'Nok wants to make her first real talisman. She needs proper paper and a teacher who knows the forms.',
      steps: [{ type: 'deliver', item: 'talisman_paper', n: 1 }, { type: 'stat', stat: 'wit', min: 1050 }], reward: { stats: { wit: 50, emp: 30 }, decor: 'nok_drawing' },
      done: 'It glowed! Just a little! I drew you a picture. It’s you. That’s your frown.' },
    boon_recipe: { npc: 'yai_boon', title: 'Grandma’s Lost Recipe', day: 60, prereq: 'boon_festival', desc: 'Grandma Boon forgot her mother’s recipe for jasmine khanom. Old cookbooks might help.',
      steps: [{ type: 'action', action: 'read', n: 3 }, { type: 'help', n: 2 }], reward: { stats: { aff: 40 }, items: { mango_rice: 3 }, decor: 'garland' },
      done: 'That smell… that’s exactly it. You gave an old woman her mother back for a moment.' },
    headman_ceremony: { npc: 'headman', title: 'The Village Ceremony', day: 75, desc: 'The village’s blessing ceremony needs a shaman. The real one is busy. You’ll do — if you’re ready.',
      steps: [{ type: 'help', n: 3 }, { type: 'total', min: 4500 }], reward: { coins: 200, stats: { str: 20, emp: 20, wit: 20, aff: 20 } },
      done: 'The whole village watched. You didn’t look like a copy up there. You looked like a shaman.' },
    chan_final: { npc: 'chan', title: 'The Old Shrine’s Secret', day: 85, prereq: 'chan_spirits', desc: 'Beneath the temple sleeps a shrine spirit older than the village. It has asked for the Mini Shaman by name.',
      steps: [{ type: 'help', n: 2, period: 'evening' }, { type: 'statAny', stats: { wit: 1500, emp: 1500 } }], reward: { stats: { top: 60 }, spirit: 'shrine_spirit', note: 'shrine' },
      done: 'It said you are not a copy. It said you are “the next one”. I don’t know what that means. I think you do.' },
  };
})(typeof window !== 'undefined' ? window : globalThis);
