/* Event definitions. Effects: {stats:{}, energy, coins, mood, items:{id:n}, decor, spirit, flag, buff, loseFood}
   Choices may carry a stat check: {check:{wit:300}} (all) or {checkAny:{str:400,emp:400}}; then ok/fail branches. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  const E = [];

  // ---------------- Intro & tutorial (scripted) ----------------
  E.push(
    { id: 'intro_1', cat: 'script', bg: 'room', pose: 'pose_arms', speaker: 'The Master',
      text: 'You must be the caretaker. Good. I have business in the north that cannot wait, and a village that cannot be left unguarded.' },
    { id: 'intro_2', cat: 'script', bg: 'room', pose: 'fx_circle', speaker: 'The Master',
      text: 'So I made a copy of myself. A small one. It has my face and, I hope, some fraction of my talent.' },
    { id: 'intro_3', cat: 'script', bg: 'room', pose: 'face_confused', speaker: '{name}',
      text: '…Uwah? Where am I? Why is everything so big? Who is the tall grumpy one?' },
    { id: 'intro_4', cat: 'script', bg: 'room', pose: 'pose_arms', speaker: 'The Master',
      text: 'One hundred days. Raise it, train it, feed it. Every seventh day it will send me a research report. I expect its total progress to grow each week.' },
    { id: 'intro_5', cat: 'script', bg: 'room', pose: 'body_back', speaker: 'The Master',
      text: 'When I return, we will see what kind of shaman it has become. That part, caretaker, is up to you.' },
    { id: 'intro_6', cat: 'script', bg: 'room', pose: 'face_puzzled', speaker: '{name}',
      text: 'He left. …So. You’re my caretaker? I’m {name}. I’m hungry. Also, what is a “shaman”?' },
    { id: 'tut_day2', cat: 'script', bg: 'room', pose: 'face_think', speaker: '{name}',
      text: 'I learned something yesterday! If I do the same thing again and again, I get tired faster and learn less. Mixing it up is better. Sleeping doesn’t count — sleeping is always good.' },
    { id: 'tut_day2b', cat: 'script', bg: 'room', pose: 'face_glasses', speaker: '{name}',
      text: 'Also: in five days I have to send my first report. It counts ALL my stats added together, so I can focus on what I like best. Let’s not disappoint the grumpy one.' },
  );

  // ---------------- Morning events ----------------
  E.push(
    { id: 'm_rain', cat: 'morning', w: 3, cooldown: 8, pose: 'face_calm', title: 'Rainy Morning',
      text: 'Rain drums on the roof. {name} presses its face against the window.',
      choices: [
        { label: 'Read together until it stops', effects: { stats: { wit: 8 }, mood: 3 }, text: 'You read three chapters. {name} insists on doing all the voices.', pose: 'pose_book' },
        { label: 'Go puddle-jumping', effects: { stats: { str: 6 }, mood: 6, energy: -4 }, text: 'Soaked to the bone and grinning. The Master would be appalled.', pose: 'act_run' },
      ] },
    { id: 'm_bad_dream', cat: 'morning', w: 2, cooldown: 10, when: { moodMax: 55 }, pose: 'act_cry', title: 'A Bad Dream',
      text: '{name} is already awake, hugging its knees. “I dreamed the Master came back and didn’t know who I was.”',
      choices: [
        { label: 'Give it a hug', effects: { stats: { aff: 10, emp: 4 }, mood: 8 }, text: 'It stiffens… then relaxes. “…Thanks.”', pose: 'face_blush' },
        { label: '“Then you’ll introduce yourself.”', effects: { stats: { wit: 6 }, mood: 5 }, text: '“…Huh. That’s actually a good plan.”', pose: 'face_think' },
      ] },
    { id: 'm_early_bird', cat: 'morning', w: 2, cooldown: 6, when: { tier: { str: 1 } }, pose: 'act_run', title: 'Early Bird',
      text: 'You wake to the sound of {name} counting push-ups. It is on number 47. It started at 6.', effects: { stats: { str: 8 }, energy: -4, mood: 2 } },
    { id: 'm_hair', cat: 'morning', w: 3, cooldown: 7, pose: 'face_huff', title: 'Bed Hair',
      text: '{name}’s famous ponytail has become a bird’s nest overnight.',
      choices: [
        { label: 'Brush and tie it neatly', effects: { stats: { aff: 10 }, mood: 4 }, text: 'It sits very still and pretends not to enjoy it.', pose: 'face_shy' },
        { label: 'Let it do it itself', effects: { stats: { str: 3, wit: 3 } }, text: 'After a twelve-minute battle, the ponytail is… present.', pose: 'face_pout' },
      ] },
    { id: 'm_newspaper', cat: 'morning', w: 2, cooldown: 9, when: { tier: { wit: 1 } }, pose: 'face_glasses', title: 'Morning Paper',
      text: '{name} reads the village paper with a borrowed pair of glasses. “Hmph. Another haunting at the rice mill. Amateurs.”', effects: { stats: { wit: 7 } } },
    { id: 'm_cook', cat: 'morning', w: 2, cooldown: 9, when: { tier: { aff: 1 } }, pose: 'face_sparkle', title: 'Breakfast Surprise',
      text: '{name} has made you breakfast. It is… mostly eggs.',
      choices: [
        { label: 'Eat every bite', effects: { energy: 10, stats: { aff: 8 }, mood: 6 }, text: '“It’s good? Really? I mean — of course it’s good.”', pose: 'face_happy' },
        { label: 'Teach it to crack eggs properly', effects: { stats: { wit: 5, aff: 4 }, energy: 6 }, text: 'Round two goes better. Fewer shells.', pose: 'face_think' },
      ] },
    { id: 'm_sleepy', cat: 'morning', w: 3, cooldown: 5, when: { energyMax: 35 }, pose: 'act_collapse', title: 'Floor Nap',
      text: '{name} fell asleep on the floor halfway to bed. You cover it with a blanket.', effects: { energy: 6, stats: { aff: 3 } } },
    { id: 'm_phi_ruean', cat: 'morning', w: 2, once: true, when: { minDay: 5 }, pose: 'fx_ghosts', title: 'The House Spirit',
      text: 'A small shimmer hovers by the doorframe. {name} freezes. “That’s… the house spirit. It’s checking if we’re polite.”',
      choices: [
        { label: 'Offer it a glass of water', effects: { stats: { emp: 10 }, spirit: 'phi_ruean', mood: 4 }, text: 'The shimmer brightens, then sinks into the wall. The house feels warmer.', pose: 'act_pray' },
        { label: 'Bow and introduce yourselves', effects: { stats: { wit: 5, aff: 5 }, spirit: 'phi_ruean' }, text: 'It bobs once, approvingly. {name} looks very proud.', pose: 'act_pray2' },
      ] },
    { id: 'm_mirror', cat: 'morning', w: 2, cooldown: 10, when: { tier: { wit: 2 } }, pose: 'face_cool', title: 'Mirror Practice',
      text: 'You catch {name} practising the Master’s cold stare in the mirror. It is disturbingly good.', effects: { stats: { wit: 10 }, mood: 3 } },
    { id: 'm_mochi', cat: 'morning', w: 2, cooldown: 7, when: { flag: 'mochi_found' }, pose: 'face_happy', title: 'Mochi Visits',
      text: 'Mochi the cat strolls in, sits on {name}’s lap and refuses to leave.', effects: { stats: { aff: 5, emp: 5 }, mood: 8 } },
    { id: 'm_stretch', cat: 'morning', w: 2, cooldown: 6, when: { tierMax: { str: 0 } }, pose: 'face_sigh', title: 'Morning Stretches',
      text: '{name} tries to touch its toes. It reaches its knees and declares victory.', effects: { stats: { str: 4 }, mood: 2 } },
    { id: 'm_greet_neighbors', cat: 'morning', w: 2, cooldown: 6, when: { tier: { emp: 2 } }, pose: 'act_pray2', title: 'Good Morning, Everyone',
      text: '{name} waves to every neighbour passing by the window. Several wave back. One brings mangoes.', effects: { stats: { emp: 6 }, items: { mango_rice: 1 } } },
  );

  // ---------------- Fixed-day events (letters, festivals) ----------------
  E.push(
    { id: 'letter_10', cat: 'fixed', day: 10, pose: 'pose_book', speaker: 'Letter from the Master', title: 'A Letter Arrives',
      text: '“Caretaker. The first report was legible. Barely. Continue. Enclosed: expenses.” — There are 50 coins in the envelope.', effects: { coins: 50 } },
    { id: 'fest_fair', cat: 'fixed', day: 30, bg: 'town', pose: 'face_sparkle', title: 'Temple Fair',
      text: 'The temple fair fills the village with lights, music and grilled skewers. {name} has never seen anything like it.',
      choices: [
        { label: 'Try the strength-test bell', check: { str: 450 }, ok: { effects: { stats: { str: 15 }, coins: 40 }, text: 'DING! The whole crowd cheers. {name} wins a prize and pretends it isn’t thrilled.', pose: 'act_surprise' },
          fail: { effects: { stats: { str: 8 } }, text: 'The puck barely moves. “The machine is rigged,” {name} declares.', pose: 'face_pout' } },
        { label: 'Play the riddle booth', check: { wit: 450 }, ok: { effects: { stats: { wit: 15 }, coins: 40 }, text: 'Seven riddles, seven answers. The booth owner closes early.', pose: 'face_smug' },
          fail: { effects: { stats: { wit: 8 } }, text: '“What has keys but can’t open locks?” “…A thief?”', pose: 'face_confused' } },
        { label: 'Just enjoy it together', effects: { stats: { aff: 15, emp: 5 }, mood: 10 }, text: 'Cotton candy, a paper fan and a long walk home under the lanterns.', pose: 'face_happy' },
      ] },
    { id: 'letter_25', cat: 'fixed', day: 25, pose: 'pose_book', speaker: 'Letter from the Master', title: 'A Letter Arrives',
      text: '“I have heard rumours from the village. Some are flattering. Most are about cats. Keep going.” — 60 coins enclosed.', effects: { coins: 60 } },
    { id: 'fest_krathong', cat: 'fixed', day: 45, bg: 'night', pose: 'act_pray', title: 'Floating Lanterns',
      text: 'The night of the full moon. The whole village floats little banana-leaf boats down the river, each carrying a candle and a wish.',
      choices: [
        { label: 'Wish to be strong', effects: { stats: { str: 25 } }, text: '“So I can protect everyone.”', pose: 'act_pray2' },
        { label: 'Wish to be kind', effects: { stats: { emp: 25 } }, text: '“So nobody has to be lonely. Not even ghosts.”', pose: 'act_pray2' },
        { label: 'Wish to be wise', effects: { stats: { wit: 25 } }, text: '“So I understand… everything. Or at least the Master.”', pose: 'act_pray2' },
        { label: 'Wish to stay together', effects: { stats: { aff: 25 } }, text: 'It doesn’t say its wish out loud. It just holds your sleeve.', pose: 'face_blush' },
      ] },
    { id: 'letter_50', cat: 'fixed', day: 50, pose: 'pose_book', speaker: 'Letter from the Master', title: 'Halfway',
      text: '“Fifty days. I find myself… curious. Do not tell it I said so.” — 80 coins enclosed.', effects: { coins: 80 } },
    { id: 'fest_water', cat: 'fixed', day: 70, bg: 'town', pose: 'act_run', title: 'Water Festival',
      text: 'The water festival! Every villager is armed with a bucket. Grandma Boon has a water pistol and no mercy.',
      effects: { stats: { str: 10, aff: 10, emp: 5 }, mood: 12, energy: -6 } },
    { id: 'letter_75', cat: 'fixed', day: 75, pose: 'pose_book', speaker: 'Letter from the Master', title: 'A Letter Arrives',
      text: '“Twenty-five days remain. I have cleared my schedule for the return. Have it… presentable.” — 80 coins enclosed.', effects: { coins: 80 } },
    { id: 'call_95', cat: 'fixed', day: 95, pose: 'pose_sit', title: 'Five Days Left',
      text: '{name} sits by the window longer than usual tonight. “Five days. Do you think he’ll like what I’ve become?”',
      choices: [
        { label: '“I like what you’ve become.”', effects: { stats: { aff: 15 }, mood: 10 }, text: 'It turns away quickly. Its ears are very red.', pose: 'face_flustered' },
        { label: '“It doesn’t matter what he thinks.”', effects: { stats: { wit: 8, emp: 8 }, mood: 6 }, text: '“…Yeah. Yeah, you’re right. Hmph.”', pose: 'face_smug' },
      ] },
  );

  // ---------------- After-action random events ----------------
  E.push(
    { id: 'r_dog', cat: 'random', action: 'exercise', w: 3, cooldown: 8, bg: 'town', pose: 'act_run', title: 'Chased!',
      text: 'Halfway through the morning jog, a large dog decides {name} looks like a fun toy.',
      choices: [
        { label: 'Sprint!', effects: { stats: { str: 8 }, energy: -5 }, text: 'Fastest lap ever recorded.', pose: 'act_run' },
        { label: 'Try to befriend it', check: { emp: 300 }, ok: { effects: { stats: { emp: 10 }, mood: 5 }, text: 'The dog rolls over. They are best friends now.', pose: 'face_happy' },
          fail: { effects: { mood: -4, stats: { emp: 3 } }, text: 'The dog steals one shoe and leaves. {name} limps home, betrayed.', pose: 'face_pout' } },
      ] },
    { id: 'r_old_note', cat: 'random', action: 'read', w: 3, cooldown: 10, pose: 'face_think', title: 'A Note in the Margin',
      text: 'Tucked inside a borrowed book: a note in the Master’s handwriting, from when he was young. “Do not give up. — Me.”', effects: { stats: { wit: 10 }, mood: 4 } },
    { id: 'r_book_nap', cat: 'random', action: 'read', w: 3, cooldown: 6, when: { energyMax: 30 }, pose: 'face_sigh', title: 'Face in a Book',
      text: '{name} falls asleep on the page. You let it.', effects: { energy: 10, stats: { wit: 2 } } },
    { id: 'r_thanks', cat: 'random', action: 'help', w: 3, cooldown: 5, pose: 'face_happy', title: 'A Grateful Villager',
      text: 'A villager presses a little wrapped sweet into {name}’s hands. “For the small shaman!”', effects: { items: { khanom: 1 }, mood: 4 } },
    { id: 'r_basket', cat: 'random', action: 'help', w: 2, cooldown: 8, when: { tierMax: { wit: 0 } }, pose: 'face_shock', title: 'Oops',
      text: '{name} trips and sends a basket of limes rolling down the street.', effects: { stats: { emp: 4, str: 2 }, coins: -5, mood: -2 } },
    { id: 'r_coins', cat: 'random', w: 3, cooldown: 6, pose: 'face_sparkle', title: 'Lucky Find',
      text: '{name} spots something shiny in the grass. Coins!', effects: { coins: 'rand:10-25' } },
    { id: 'r_trip', cat: 'random', w: 2, cooldown: 7, when: { tierMax: { str: 0 } }, pose: 'act_cry', title: 'Trip and Fall',
      text: '{name} trips over nothing and scrapes its knee. Its lip wobbles.',
      choices: [
        { label: 'Put on a bandage', effects: { stats: { aff: 6 }, mood: 2 }, text: '“It doesn’t even hurt.” It is still sniffling.', pose: 'face_pout' },
        { label: '“Shamans get up again.”', effects: { stats: { str: 4, wit: 2 } }, text: 'It stands up and dusts itself off very dramatically.', pose: 'face_huff' },
      ] },
    { id: 'r_imitate', cat: 'random', w: 2, cooldown: 8, when: { tier: { aff: 1 } }, pose: 'face_smug', title: 'Copycat',
      text: 'You notice {name} copying the way you drink tea. Pinky out and everything.', effects: { stats: { aff: 6 }, mood: 4 } },
    { id: 'r_kitchen_imp', cat: 'random', w: 2, cooldown: 12, when: { minDay: 8 }, pose: 'face_shock', fx: 'fx_ghosts', title: 'Missing Snacks',
      text: 'The snack cupboard is empty again. Tiny crumbs lead under the stove. {name}: “A kitchen imp!”',
      choices: [
        { label: 'Set a clever trap', check: { wit: 450 }, ok: { effects: { stats: { wit: 12 }, spirit: 'kitchen_imp' }, text: 'A tiny imp is caught in a teacup. It apologises and leaves a lucky charm-shaped crumb.', pose: 'face_smug' },
          fail: { effects: { mood: -3, stats: { wit: 4 }, spirit: 'kitchen_imp' }, text: 'The imp steals the bait AND the trap.', pose: 'face_pout' } },
        { label: 'Leave it a snack', effects: { stats: { emp: 10 }, spirit: 'kitchen_imp', loseFood: 1 }, text: '“Everyone gets hungry.” The imp bows and the cupboard stays full from then on. Mostly.', pose: 'act_pray' },
      ] },
    { id: 'r_sneeze', cat: 'random', w: 2, cooldown: 8, pose: 'face_shock', title: 'Achoo!',
      text: 'Dust. A sneeze. A talisman flies off the wall and sticks to {name}’s forehead. It refuses to take it off.', effects: { mood: 5 } },
    { id: 'r_worry', cat: 'random', w: 3, cooldown: 7, when: { tier: { emp: 2 }, energyMax: 30 }, pose: 'face_puzzled', title: 'Are You Okay?',
      text: '“You look tired too, you know. Sit. I’ll make tea.” {name} brings you a slightly-too-strong cup.', effects: { stats: { emp: 5, aff: 5 }, energy: 4 } },
  );

  // ---------------- Town encounters ----------------
  E.push(
    { id: 't_fortune', cat: 'town', w: 3, cooldown: 7, bg: 'town', pose: 'fx_circle', title: 'Fortune Teller',
      text: 'An old fortune teller grabs {name}’s hand. “You will become… exactly what you choose.” “That’s not a fortune, that’s advice.”', effects: { stats: { top: 10 } } },
    { id: 't_tag', cat: 'town', w: 3, cooldown: 6, bg: 'town', pose: 'act_run', title: 'Tag!',
      text: 'The village kids drag {name} into a game of tag. It is “it” for forty minutes.', effects: { stats: { str: 7, aff: 3 }, energy: -3, mood: 6 } },
    { id: 't_boon_snack', cat: 'town', w: 3, cooldown: 6, bg: 'town', pose: 'face_happy', npc: 'yai_boon', title: 'Grandma Boon’s Stall',
      text: '“Too thin! Take this!” Grandma Boon fills {name}’s pockets with khanom.', effects: { items: { khanom: 1 }, npcMeet: 'yai_boon' } },
    { id: 't_performer', cat: 'town', w: 2, cooldown: 7, bg: 'town', pose: 'face_sparkle', title: 'Street Performer',
      text: 'A juggler in the square. {name} claps so hard it forgets to look cool.', effects: { stats: { aff: 4 }, mood: 8 } },
    { id: 't_tourist', cat: 'town', w: 2, cooldown: 8, bg: 'town', pose: 'face_puzzled', title: 'Lost Traveller',
      text: 'A traveller with an upside-down map asks for directions to the temple.',
      choices: [
        { label: 'Give clear directions', check: { wit: 300 }, ok: { effects: { stats: { emp: 6 }, coins: 20 }, text: 'Left at the banyan, right at the fish stall. The traveller tips generously.', pose: 'face_smug' },
          fail: { effects: { stats: { emp: 3, wit: 3 } }, text: 'You both end up at the fish stall. Twice.', pose: 'face_confused' } },
        { label: 'Walk them there', effects: { stats: { emp: 8, str: 3 }, energy: -4 }, text: 'A long walk, a grateful bow.', pose: 'act_pray2' },
      ] },
    { id: 't_temple', cat: 'town', w: 2, cooldown: 7, bg: 'town', pose: 'act_pray', npc: 'chan', title: 'The Old Temple',
      text: 'Uncle Chan is sweeping the temple steps. He hands {name} the broom without a word. It is strangely peaceful.', effects: { stats: { emp: 7, wit: 3 }, npcMeet: 'chan' } },
    { id: 't_armwrestle', cat: 'town', w: 2, cooldown: 9, bg: 'town', when: { minDay: 12 }, pose: 'act_angry', title: 'Arm-Wrestling Challenge',
      text: 'A fisherman at the market challenges anyone to arm-wrestle. He looks at {name} and laughs.',
      choices: [
        { label: 'Accept the challenge', check: { str: 600 }, ok: { effects: { stats: { str: 8 }, coins: 40 }, text: 'He stops laughing. Then he stops winning.', pose: 'act_surprise' },
          fail: { effects: { stats: { str: 5 }, mood: -2 }, text: 'Lost in two seconds. “I let him win,” {name} mutters.', pose: 'act_angry' } },
        { label: 'Walk away with dignity', effects: { stats: { wit: 4 } }, text: '“The Master says only fools fight for coins.” Then it sticks its tongue out.', pose: 'face_stern' },
      ] },
    { id: 't_nang_tani', cat: 'town', w: 2, once: true, when: { minDay: 14 }, bg: 'town', pose: 'fx_flame', title: 'The Banana Grove',
      text: 'At the edge of town, a woman in green silk watches from the banana grove. Her feet do not touch the ground.',
      choices: [
        { label: 'Greet her gently', check: { emp: 450 }, ok: { effects: { stats: { emp: 15 }, spirit: 'nang_tani' }, text: 'She smiles and leaves a single ripe banana on the path.', pose: 'act_pray2' },
          fail: { effects: { stats: { emp: 5 }, spirit: 'nang_tani' }, text: 'She fades before {name} finishes saying hello.', pose: 'face_puzzled' } },
        { label: 'Back away carefully', effects: { stats: { wit: 6 }, spirit: 'nang_tani' }, text: '“Rule one: never turn your back. Rule two: run.”', pose: 'act_run' },
      ] },
    { id: 't_meet_nok', cat: 'town', w: 4, once: true, bg: 'town', pose: 'face_shock', npc: 'nok', title: 'A Small Fan',
      text: 'A girl with a stick blocks the road. “Are you a SHAMAN? I’m Nok! Teach me everything!”', effects: { npcMeet: 'nok', stats: { aff: 3, emp: 3 } } },
    { id: 't_mali', cat: 'town', w: 2, cooldown: 10, bg: 'town', pose: 'face_sparkle', npc: 'mali', title: 'Mali’s Sale',
      text: 'Mali waves from the store. “Bulk order day! Next purchase is 20% off.”', effects: { buff: 'discount', npcMeet: 'mali' } },
    { id: 't_library', cat: 'town', w: 2, cooldown: 8, bg: 'town', pose: 'pose_book', npc: 'ploy', title: 'The Library Window',
      text: 'Teacher Ploy is reading aloud to the village kids. {name} sits in the back and listens.', effects: { stats: { wit: 6, emp: 3 }, npcMeet: 'ploy' } },
  );

  // ---------------- Evening spirits ----------------
  E.push(
    { id: 'e_lantern', cat: 'evening', w: 3, cooldown: 9, bg: 'night', pose: 'face_shock', fx: 'fx_flame', title: 'A Light at the Window',
      text: 'A pale lantern floats past the window. No one is holding it.',
      choices: [
        { label: 'Seal it with a ward (Wit)', check: { wit: 600 }, ok: { effects: { stats: { wit: 14 }, spirit: 'lantern_ghost' }, text: 'Three precise strokes. The light settles and dims, at peace.', pose: 'face_cool' },
          fail: { effects: { stats: { wit: 5 }, spirit: 'lantern_ghost', mood: -2 }, text: 'The ward is upside down. The lantern seems amused.', pose: 'face_confused' } },
        { label: 'Ask what it’s looking for (Empathy)', check: { emp: 600 }, ok: { effects: { stats: { emp: 14 }, spirit: 'lantern_ghost' }, text: '“Home,” it whispers. {name} points the way. The lantern bows.', pose: 'act_pray' },
          fail: { effects: { stats: { emp: 5 }, spirit: 'lantern_ghost' }, text: 'It doesn’t answer. It just drifts away, lonely.', pose: 'face_puzzled' } },
        { label: 'Chase it! (Strength)', effects: { stats: { str: 10 }, energy: -8, spirit: 'lantern_ghost' }, text: 'Three laps around the house later, the lantern gives up and floats off.', pose: 'act_run' },
      ] },
    { id: 'e_stars', cat: 'evening', w: 3, cooldown: 6, bg: 'night', pose: 'pose_sit', title: 'Clear Sky',
      text: 'The sky is full of stars. {name} sits on the step. “Do you think the Master is looking at the same sky?”', effects: { stats: { aff: 6 }, mood: 5 } },
    { id: 'e_crow', cat: 'evening', w: 2, cooldown: 12, when: { minDay: 10 }, bg: 'night', pose: 'face_shock', fx: 'fx_ghosts', title: 'Tap, Tap',
      text: 'A crow taps at the window. Three times. Then it stares.',
      choices: [
        { label: 'Read the omen', check: { wit: 900 }, ok: { effects: { stats: { wit: 15 }, coins: 25, spirit: 'crow_omen' }, text: '“It means change is coming. Good change.” The crow nods and leaves a coin.', pose: 'face_glasses' },
          fail: { effects: { stats: { aff: 5 }, spirit: 'crow_omen', mood: -3 }, text: '{name} hides behind you until it leaves. You don’t mention it again.', pose: 'act_cry' } },
        { label: 'Open the window and say hi', effects: { stats: { emp: 8 }, spirit: 'crow_omen' }, text: 'The crow hops in, eats a crumb and leaves. Rude, but harmless.', pose: 'face_puzzled' },
      ] },
    { id: 'e_homework', cat: 'evening', w: 2, cooldown: 6, pose: 'pose_book', title: 'Report Drafts',
      text: '{name} drafts its weekly report by candlelight, crossing out half of it.', effects: { stats: { wit: 5 } } },
  );

  // ---------------- Stat milestone scenes (first time reaching a tier) ----------------
  const ST = {
    str: [null,
      ['act_run', 'Getting Stronger', '{name} carries the water bucket all the way from the well without stopping. It looks at its arms in disbelief.'],
      ['pose_arms', 'Shaman Muscles', '{name} opens a jar you couldn’t. It doesn’t say anything. It doesn’t have to.'],
      ['act_surprise', 'Unstoppable', '{name} lifted a fallen tree off the road this morning. The village has started calling it “the little ox”.']],
    emp: [null,
      ['act_pray2', 'A Kind Word', 'For the first time, {name} says “good morning” to you before you say it.'],
      ['act_pray', 'It Notices', '“You didn’t sleep well, did you?” {name} asks. It noticed before you did.'],
      ['face_happy', 'Heart of the Village', 'Villagers now stop by just to talk to {name}. Even the grumpy ones. Especially the grumpy ones.']],
    wit: [null,
      ['face_think', 'Thinking Cap', '{name} beats you at checkers. Then explains why you lost.'],
      ['face_glasses', 'Familiar Gestures', '{name} pushes up glasses it isn’t wearing — exactly like the Master does.'],
      ['face_cool', 'The Master’s Echo', '“Hmph. Adequate.” {name} says it in the Master’s exact voice. It isn’t joking anymore.']],
    aff: [null,
      ['face_blush', 'Warming Up', '{name} sits next to you instead of across from you. It pretends this was an accident.'],
      ['face_flustered', 'A Morning Gift', '{name} leaves something by your pillow. “I found it. It’s nothing. Don’t make it weird.” From now on, it brings you a decoration every morning.'],
      ['face_sparkle', 'Family', '{name} calls the house “home” for the first time. You both pretend not to notice.']],
  };
  Object.keys(ST).forEach((stat) => {
    [1, 2, 3].forEach((tier) => {
      const [pose, title, text] = ST[stat][tier];
      E.push({ id: `tier_${stat}_${tier}`, cat: 'stat', stat, tier, pose, title, text, effects: { coins: 15 * tier, mood: 5 } });
    });
  });

  SRS.EVENTS = {};
  E.forEach((e) => (SRS.EVENTS[e.id] = e));
})(typeof window !== 'undefined' ? window : globalThis);
