/* Encyclopedia content (spirits, research notes) and the endings. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  SRS.SPIRITS = {
    phi_ruean:      { name: 'Phi Ruean (House Spirit)', art: 'sp:fx_ghosts', desc: 'A guardian spirit that lives in every home. Treat it politely and it keeps bad luck out the door.' },
    kitchen_imp:    { name: 'Kitchen Imp', art: 'sp:fx_ghosts', desc: 'A tiny spirit with a sweet tooth. Responsible for most “missing” snacks in the village.' },
    nang_tani:      { name: 'Nang Tani', art: 'sp:fx_flame', desc: 'The gentle spirit of a wild banana grove. Appears in green silk on full-moon nights.' },
    lantern_ghost:  { name: 'Lantern Ghost', art: 'sp:fx_flame', desc: 'A wandering light that drifts past windows, looking for the house it used to live in.' },
    crow_omen:      { name: 'Omen Crow', art: 'sp:fx_ghosts', desc: 'A crow that taps on windows before change arrives. Not evil — just very dramatic.' },
    pier_wisp:      { name: 'Pier Wisp', art: 'sp:fx_flame', desc: 'A small lost light that mistook the pier lamps for its lighthouse.' },
    shy_shadow:     { name: 'Shy Shadow', art: 'sp:fx_ghosts', desc: 'Lives under the old banyan tree. Hides when looked at directly; likes being talked to.' },
    temple_guardian:{ name: 'Temple Guardian', art: 'sp:fx_flame', desc: 'An ancient protector of the temple grounds. It tests every new shaman who comes near.' },
    drowned_sailor: { name: 'The Drowned Voice', art: 'sp:fx_ghosts', desc: 'A fisherman lost at sea who only wanted to say goodbye to his friend.' },
    shrine_spirit:  { name: 'Shrine Spirit', art: 'sp:fx_circle', desc: 'Older than the village. It remembers every shaman who ever lived here, including the Master.' },
  };

  // One note per weekly report (week 1..14) plus special notes from quests.
  SRS.NOTES = {
    w1: { title: 'Week 1 — On Being a Copy', text: 'I was made on a Tuesday. The Master says I am “him, but small”. I have decided to be more than that. (Spelling corrected by the caretaker.)' },
    w2: { title: 'Week 2 — Energy and Rest', text: 'A shaman who does not sleep becomes a ghost. That is a joke. I think. The Master never laughs, so it is hard to check.' },
    w3: { title: 'Week 3 — The Village', text: 'There are seven important people in the village and one important cat. Each needs something different.' },
    w4: { title: 'Week 4 — Basic Wards', text: 'Salt, thread, a firm voice. Wards work best when you believe in them. I believe in them about 70%.' },
    w5: { title: 'Week 5 — Spirits Are People', text: 'Uncle Chan says every spirit was once someone. I asked the kitchen imp who it used to be. It ate my pen.' },
    w6: { title: 'Week 6 — Training the Body', text: 'Strength is not for fighting ghosts. Strength is for carrying Grandma Boon’s rice. That is also a kind of exorcism.' },
    w7: { title: 'Week 7 — Halfway Thoughts', text: 'Fifty days. I am starting to wonder what I will be when the Master comes back. I am starting to wonder if he will recognise me.' },
    w8: { title: 'Week 8 — Listening', text: 'The best tool a shaman has is not a talisman. It is shutting up and listening. (I am still practising.)' },
    w9: { title: 'Week 9 — Books', text: 'The Master’s handwriting is in the margins of the library’s oldest books. He was a kid once too. Strange.' },
    w10:{ title: 'Week 10 — Home', text: 'A home is a ward that people build together without noticing. Ours has a crooked talisman and good tea.' },
    w11:{ title: 'Week 11 — Fear', text: 'I am not afraid of ghosts. I am a little afraid of day 100.' },
    w12:{ title: 'Week 12 — The Master’s Shadow', text: 'Everyone says I look like him. More and more, I talk like him. I am not sure how I feel about that.' },
    w13:{ title: 'Week 13 — Gratitude', text: 'To the caretaker: thank you for the meals, the books, the walks, and for not laughing when I fell asleep in the bath.' },
    w14:{ title: 'Week 14 — Final Report', text: 'Conclusion of research: a copy becomes a person through the days it lives. Recommendation: more days.' },
    palm_leaf: { title: 'The Palm-Leaf Ward', text: 'Translated with Teacher Ploy: a flood ward written three teachers before the Master. The last line reads “the student is the ward”.' },
    shrine: { title: 'What the Shrine Said', text: 'The shrine spirit called me by a name that is not the Master’s. I did not tell anyone what it was.' },
  };

  // Endings. Primary: highest stat. Hybrid: secondary within 15% of highest (key = sorted pair).
  // pose: sprite used on the ending screen.
  SRS.ENDINGS = {
    str: { title: 'The Iron Exorcist', kind: 'Primary · Strength', pose: 'act_surprise', keepsake: 'k_str',
      text: [
        '{name} greets the Master at the gate by lifting his luggage — all of it, at once.',
        'Word spreads across three provinces about a small shaman in a black suit who escorts ghosts out of haunted houses personally, by the collar. No ritual. No chanting. Just a very firm “out”.',
        'The Master watches one of these “exorcisms” in silence, then says: “That is not how I taught you.” {name} replies: “You didn’t teach me. My caretaker did.”',
      ] },
    emp: { title: 'The Gentle Medium', kind: 'Primary · Empathy', pose: 'act_pray', keepsake: 'k_emp',
      text: [
        '{name} never banishes a single spirit. Instead, it sits with them, listens, and helps them finish whatever kept them here.',
        'The village temple becomes a place where the living and the dead both come to talk. Uncle Chan retires happy. Somchai visits his old friend’s favourite spot without fear.',
        'The Master, who has banished hundreds of spirits, asks {name} how it does it. {name} thinks for a long time and says: “I learned by being cared for.”',
      ] },
    wit: { title: 'The Second Master', kind: 'Primary · Wit', pose: 'pose_book', keepsake: 'k_wit',
      text: [
        'When the Master returns, he finds {name} at his desk, wearing his glasses, finishing his paperwork — correctly.',
        'Same stare. Same sigh. Same perfectly timed “Hmph.” Clients cannot tell them apart. The Master finds this deeply unsettling and secretly very proud.',
        'They work as partners now. But late at night, when the Master is asleep, {name} still writes a short letter to you, its caretaker, in handwriting that is entirely its own.',
      ] },
    aff: { title: 'The Family Shaman', kind: 'Primary · Affection', pose: 'face_happy', keepsake: 'k_aff',
      text: [
        'On day 100, the Master arrives to collect his clone. {name} hides behind you and refuses to go.',
        'The Master looks at the decorated home, the drawings on the wall, the two cups of tea on the table, and for the first time anyone can remember, he smiles.',
        '“Keep it,” he says. “It seems it has already chosen its master.” {name} stays — the smallest, fiercest guardian a household ever had.',
      ] },
    'emp+str': { title: 'Guardian of the Village', kind: 'Hybrid · Strength + Empathy', pose: 'pose_arms', keepsake: 'k_hybrid',
      text: [
        'Strong enough to carry the whole village’s rice and kind enough to carry its worries, {name} becomes the village’s official protector.',
        'Headman Prasert gives it a seat on the council. Grandma Boon gives it free khanom for life. Nok gives it a slightly chewed ghost-whacker of its own.',
        'The Master leaves alone, and does not seem to mind. Some shamans protect the world. Some protect a home town. Both are needed.',
      ] },
    'str+wit': { title: 'The Tactical Exorcist', kind: 'Hybrid · Strength + Wit', pose: 'pose_pocket', keepsake: 'k_hybrid',
      text: [
        '{name} plans every exorcism like a chess game and finishes it like a boxing match.',
        'The Master takes it on as a field partner. He handles the theory; {name} handles the theory and also the punching.',
        'Their success rate becomes a legend. Their arguments over strategy become a different kind of legend.',
      ] },
    'aff+str': { title: 'Your Bodyguard', kind: 'Hybrid · Strength + Affection', pose: 'body_front', keepsake: 'k_hybrid',
      text: [
        '{name} announces that it has one client, and that client is you.',
        'It walks you to the market. It walks you home. It glares at anyone who looks at you funny, including the cat. Ghosts give your house a very wide berth.',
        'The Master tries to argue. {name} cracks its knuckles. The Master decides he has urgent business elsewhere.',
      ] },
    'emp+wit': { title: 'The Spirit Counsellor', kind: 'Hybrid · Empathy + Wit', pose: 'face_glasses', keepsake: 'k_hybrid',
      text: [
        '{name} opens a small office in the village: “Consultations for the Living and the Dead”.',
        'With the Master’s knowledge and a heart all its own, it untangles curses, family feuds and haunted wells with equal patience.',
        'Teacher Ploy helps write its casebook. It becomes the first book in the library that the Master borrows and returns late.',
      ] },
    'aff+emp': { title: 'The Heart of the Household', kind: 'Hybrid · Empathy + Affection', pose: 'face_flustered', keepsake: 'k_hybrid',
      text: [
        '{name} decides it doesn’t want to be a great shaman. It wants to be a good one, for the people it loves.',
        'Your home becomes the warmest house in the village — the one where neighbours drop by, spirits linger politely and there is always tea.',
        'The Master visits every New Year. Every year he stays a little longer.',
      ] },
    'aff+wit': { title: 'Apprentice of Two Masters', kind: 'Hybrid · Wit + Affection', pose: 'face_sparkle', keepsake: 'k_hybrid',
      text: [
        '{name} chooses not to choose. It studies with the Master by day and comes home to you every night.',
        'It is the Master’s perfect student and your stubborn little housemate — quoting ancient wards over breakfast and stealing your blanket at night.',
        '“You learned everything I know,” says the Master. “And everything my caretaker knows,” {name} adds. “That part was harder.”',
      ] },
    true: { title: 'The True Successor', kind: 'Special · All four in balance', pose: 'act_pray2', keepsake: 'k_true',
      text: [
        'Strong, kind, wise and loved in equal measure, {name} stops being a copy of anyone.',
        'The shrine spirit names it the next guardian of the region. The Master bows to it — just slightly, but everyone sees.',
        'It thanks you last, quietly, away from the crowd. “You raised a shaman,” it says. “I hope you know that was the hardest exorcism of all.”',
      ] },
  };
  SRS.ENDING_ORDER = ['str', 'emp', 'wit', 'aff', 'emp+str', 'str+wit', 'aff+str', 'emp+wit', 'aff+emp', 'aff+wit', 'true'];

  // Permanent unlocks: chosen at the start of a new run.
  SRS.KEEPSAKES = {
    k_str:    { name: 'Master’s Training Band', desc: '+1 Strength per Exercise.', perk: { action: 'exercise', gain: 1 } },
    k_emp:    { name: 'Prayer Bead Bracelet', desc: '+1 Empathy per Help Villagers.', perk: { action: 'help', gain: 1 } },
    k_wit:    { name: 'Master’s Spare Glasses', desc: '+1 Wit per Read Books.', perk: { action: 'read', gain: 1 } },
    k_aff:    { name: 'Caretaker’s Scarf', desc: '+2 Affection per Visit Town.', perk: { action: 'town', gain: 2 } },
    k_hybrid: { name: 'Master’s Purse', desc: 'Start the run with +120 coins.', startCoins: 120 },
    k_true:   { name: 'Spirit Lantern', desc: 'All stats start at 60, and +10 Energy per night’s sleep.', startStats: 60, perk: { action: 'sleep', energy: 10 } },
  };
})(typeof window !== 'undefined' ? window : globalThis);
