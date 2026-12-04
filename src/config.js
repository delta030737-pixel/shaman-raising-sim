/* =====================================================================
   BALANCE CONFIG — the single place for every tunable number.
   Values marked [GDD] come straight from the design document and should
   not change without a design decision. Everything else is [Designed]
   (see DESIGN.md §Balancing for the reasoning and simulation results).
   ===================================================================== */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  SRS.CONFIG = {
    SAVE_VERSION: 1,

    time: {
      totalDays: 100,               // [GDD]
      tutorialDays: 2,              // [GDD] Day 1–2 introduction & narrative tutorial
      periods: ['morning', 'afternoon', 'evening'], // [GDD]
      actionsPerPeriod: 3,          // [GDD] up to 3 Main Actions per period
      reportEvery: 7,               // [GDD] every 7th day
    },

    energy: {
      max: 100,                     // [GDD]
      start: 80,                    // [Designed]
      dailyRecovery: 30,            // [GDD] +30 at the beginning of a new day
      breakfast: 5,                 // [Designed] the automatic Eat event
      napGain: 20,                  // [Designed] Sleep in the morning/afternoon
      nightGain: 34,                // [Designed] Sleep in the evening (proper sleep)
      lowThreshold: 20,             // character shows tiredness below this
      restPerUnusedAction: 4,       // [Designed] "Lounge" (end period early) gives a little energy per skipped action
      // Strength reduces energy cost of activities [GDD: "High Strength reduces Energy consumption"]
      strengthReductionMax: 0.35,   // up to 35% cheaper at the stat cap
    },

    stats: {
      keys: ['str', 'emp', 'wit', 'aff'],
      start: { str: 10, emp: 10, wit: 10, aff: 10 },
      cap: 3000,                    // [Designed] per-stat cap
      // Behaviour tiers (used by dialogue, idle behaviour, events) — inclusive lower bounds
      tiers: [0, 300, 900, 1800],   // Low / Growing / High / Exceptional
      tierNames: ['Low', 'Growing', 'High', 'Exceptional'],
      // Mastery: +1 gain per this many points already in the trained stat
      masteryStep: 400,
      masteryMax: 3,
    },

    // [GDD] actions table. cost = energy, gain = stat points before modifiers.
    actions: {
      exercise: { stat: 'str', gain: 7, cost: 16, coins: 0 },
      read:     { stat: 'wit', gain: 7, cost: 14, coins: 0 },
      town:     { stat: 'aff', gain: 10, cost: 20, coins: 3, fixedGain: true }, // [GDD] +10 Affection (no mastery bonus)
      help:     { stat: 'emp', gain: 7, cost: 15, coins: 7 },
      sleep:    { stat: null, gain: 0, cost: 0, coins: 0 },
    },

    // [GDD] repeating the same action consecutively -> more energy, less stat gain.
    // Index = how many times in a row (1st, 2nd, 3rd, 4th, 5th+). Sleep is exempt and
    // does not break a chain. The chain resets at the start of each new day.
    consecutive: {
      gainMult: [1, 0.75, 0.55, 0.4, 0.3],
      costMult: [1, 1.15, 1.3, 1.5, 1.7],
    },

    mood: {
      start: 60,
      varietyBonus: 2,      // doing something different from last time
      repeatPenalty: 3,     // third+ repeat in a row
      gainMultMin: 0.9,     // mood 0
      gainMultMax: 1.1,     // mood 100
      talkGain: 3,
      patGainHighAff: 3,
    },

    // Free once-per-period interactions on the Character screen
    interaction: {
      talkAff: 2,           // Talk: +Affection (if not already talked this period)
      patAffMin: 300,       // Pat is welcome once Affection reaches this; earlier it annoys a little
      patAff: 3,
    },

    affection: {
      giftTier: 2,          // [GDD] high Affection -> gives a home decoration every morning
      // Once every decoration is owned, the morning gift becomes coins
      giftCoinsFallback: 25,
    },

    events: {
      afterActionChance: 0.1,   // random event after an activity (max 1 per period)
      townChance: 0.4,          // town encounter when visiting town
      morningChance: 0.35,      // extra morning event
      eveningSpiritChance: 0.12,// spirit encounter after evening actions
      noRandomBeforeDay: 3,     // no random events during the tutorial
    },

    quests: {
      maxActive: 3,
      helpFriendship: 1,
    },

    // Weekly research report: total of all four stats must reach the requirement. [GDD]
    // req(week) = base + perWeek*(week-1) + accel*(week-1)^2
    report: {
      base: 300,
      perWeek: 390,
      accel: 2.5, 
      passCoins: 60,
      passCoinsPerWeek: 8,
      focusedShare: 0.5,        // if the top stat is ≥ 50% of total, "Focused Research" bonus
      focusedBonusCoins: 40,
      failMood: -10,
    },

    economy: {
      startCoins: 60,
    },

    endings: {
      hybridWithin: 0.15,       // [GDD] secondary within 15% of highest -> hybrid ending
      // [Extension] all four stats within 15% of the highest and highest ≥ this -> True Successor
      trueSuccessorEnabled: true,
      trueSuccessorMin: 1500,
      // Report record grade shown on the ending screen
      ranks: [ { min: 14, r: 'S' }, { min: 11, r: 'A' }, { min: 7, r: 'B' }, { min: 0, r: 'C' } ],
    },

    ui: {
      idleMinMs: 5000,
      idleMaxMs: 11000,
      bubbleMs: 4200,
    },
  };

  SRS.reportRequirement = function (week) {
    const r = SRS.CONFIG.report;
    const w = week - 1;
    return Math.round((r.base + r.perWeek * w + r.accel * w * w) / 5) * 5;
  };
})(typeof window !== 'undefined' ? window : globalThis);
