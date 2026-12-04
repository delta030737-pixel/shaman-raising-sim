# Shaman Raising Sim — Design & Technical Plan (Phase 1) and Balancing Notes

## 1. GDD mechanics implemented as specified
| GDD rule | Implementation |
|---|---|
| 100 days; Day 1–2 tutorial | Day 1: 6-scene intro (the Master creates and leaves the clone). Day 2: tutorial scenes on repetition and reports. No random events before day 3. |
| 3 periods, ≤3 Main Actions each | `CONFIG.time`; the period advances automatically after the 3rd action or via Lounge |
| Purchases don't use actions | Shop (Mali's delivery) is open at any time; buying never touches `actionsLeft` (tested) |
| Weekly report every 7th day, total stats, specialisation allowed | Submitted at the end of days 7, 14 … 98 (14 reports). Only the sum is checked. A "Focused research" bonus rewards specialists. |
| Energy max 100, +30 per new day | `CONFIG.energy` |
| Repeating an action → more energy, less gain; Sleep exempt | `CONFIG.consecutive` multipliers; sleep never penalised |
| 4 stats with low/high consequences | Strength: cost reduction up to 35%, frail idles/dialogue when low. Empathy: greetings, concern, "noticing" dialogue. Wit: confused vs Master-like idles and lines, glasses gestures. Affection: daily decoration gift, special dialogue, welcome pats. |
| Actions table (Eat free/auto, Exercise, Sleep, Read, Town +10 Aff, Help) | Breakfast is an automatic morning scene. Town gives a flat +10 Affection base. |
| Ending by highest stat; hybrid if second within 15% | `EndingManager.determine` (unit-tested at the 15% boundary) |
| Run Save + System Save, new run keeps System Save | Separate storage keys and validators (tested) |

## 2. Assumptions and extensions (not in the GDD — documented decisions)
1. **Sleep and chains:** sleep neither gets penalised nor breaks a repeat chain. Otherwise, alternating "Read, Sleep, Read" would bypass the penalty. Chains reset every morning.
2. **Night sleep vs nap:** sleeping in the evening restores more (34) than a daytime nap (20). This gives Sleep a strategic timing choice.
3. **Lounge:** ends a period early for +4 energy per unused action, so players are never forced to waste clicks.
4. **Failing a report** costs mood and the reward but never ends the run. Reports passed set the final rank (S/A/B/C).
5. **Secret ending "True Successor" (extension):** if all four stats are within 15% of the highest and the highest is ≥ 1,500, the ending is True Successor instead of a top-two hybrid. It can be switched off with `CONFIG.endings.trueSuccessorEnabled = false`, which restores the pure GDD rule.
6. **Affection gift:** from Affection 900 (High tier), one decoration every morning, drawn from a pool of 13 gift decorations (plus a special photo at Exceptional Affection) not yet received this run. When the pool runs out, the gift becomes coins and a pressed flower.
7. **Decorations** unlock permanently (System Save) and can be placed in any future run.
8. **Keepsakes** are permanent unlocks from endings, and one is chosen at the start of each new run.
9. **Mastery:** +1 gain per 400 points in the trained stat (max +3). Specialisation snowballs a little, which helps focused builds. Town's +10 is fixed and gets no mastery.
10. **Mood (0–100)** scales gains from ×0.9 to ×1.1 and drives expressions. Variety raises it; long repeats lower it.
11. **Free interactions:** Talk (+2 Affection, once per period) and Pat (+3 once Affection ≥ 300, mildly annoying before). Gifts are free too.
12. **Inactivity:** if more than 20 real hours pass between sessions, the Mini Shaman reacts on return. High Empathy and Affection make it worried or happy.
13. **Currency:** baht (฿). Earned from Help (+7), Town (+3), quests, reports, events and letters.

## 3. Balancing configuration (`src/config.js`)
| Value | Setting | Why |
|---|---|---|
| Energy cost | Exercise 16, Read 14, Help 15, Town 20 | Energy supports about 6–7 activities a day, so 2–3 sleeps a day are a real decision |
| Stat gain (base) | 7 / 7 / 7, Town 10 | With mastery, others reach 8–10, matching Town's fixed 10; Town costs more energy to compensate |
| Repeat multipliers | gain ×1, .75, .55, .40, .30; cost ×1, 1.15, 1.3, 1.5, 1.7 | Alternating two activities is optimal. Spamming one still reaches the cap but fails reports. |
| Sleep | Nap +20, night +34; daily +30; breakfast +5 | |
| Strength cost reduction | up to 35% at cap | GDD: high Strength reduces energy use |
| Stat cap | 3,000 per stat | Specialists cap their main stat around day 70 and can then shape a hybrid |
| Behaviour tiers | 0 / 300 / 900 / 1,800 (Low, Growing, High, Exceptional) | |
| Report requirement | 300 + 390·(w−1) + 2.5·(w−1)², rounded to 5 → 300 … 5,795 | About 70–75% of a casual (random-action) player's pace |
| Report reward | 60 + 8·week ฿ (+40 if focused) | |
| Event chances | after-action 10% (max 1 per period), town 40%, morning 35%, evening spirit 12% | Events are mostly positive; negatives are small (≤ −5 coins, −8 energy, mild mood). A Talisman Paper converts one failed check. |
| Prices | food 18–36, gifts 32–95, boosters 30–45, gear 140–180, decor 60–120 | Gear is affordable around week 2–3 |

### Simulation results (6 full runs per strategy, `node tests/sim.js 6`)
| Strategy | Endings | Reports passed | Final stats (avg) |
|---|---|---|---|
| Focus Strength | Strength ×6 | 14/14 | STR 3000, others ~1,550–1,700 |
| Focus Empathy | Empathy ×6 | 14/14 | EMP 3000 |
| Focus Wit | Wit ×6 | 14/14 | WIT 3000 |
| Focus Affection | Affection ×6 | 14/14 | AFF 3000; High Affection by day ~15 |
| Hybrid STR+EMP | STR+EMP ×6 | 14/14 | both 3000 |
| Hybrid WIT+AFF | WIT+AFF ×6 | 14/14 | both 3000 |
| Balanced rotation | AFF+EMP ×4, True ×2 | 14/14 | ~2,100–2,450 each |
| Random actions | True ×3, EMP+WIT ×2, AFF+EMP ×1 | 14/14 | ~1,900–2,150 each |
| Spam one action | Wit ×6 | 0/14 | WIT 3000, others ~100 |

Every specialisation and hybrid is achievable. Repetition is discouraged but never useless.

## 4. Visual direction
- The supplied sheet is used unchanged. It was sliced into 43 transparent sprites (`tools/slice.py`) and mapped to idles, walk cycles, reactions and event portraits.
- Housing: a "caretaker's talisman ledger" — aged paper panels, ink outlines, vermilion seals, teak and indigo ground. Fonts: Mali (Thai/Latin) and Pixelify Sans for numbers.
- Backgrounds are pixel-art painters at about 200 px wide, scaled with crisp pixels to match the sheet's chunky style. The room changes with morning, afternoon and evening.

## 5. Asset specification (to replace code-drawn art)
| Asset | Count | Size | Notes |
|---|---|---|---|
| Villager busts | 7 | 64×64 (+ 2 expressions each) | Grandma Boon (grey bun, purple blouse), Somchai (fisher hat), Nok (9, bangs, stick), Ploy (bob, glasses), Mali (red scarf, apron), Uncle Chan (bald caretaker), Headman Prasert (moustache, white shirt) |
| Decorations | 18 | 32×32 to 48×48 | ids in `data/items.js` → `DECOR` (art keys `px:*`) |
| Item icons | 18 | 24×24 | ids in `ITEMS` (art keys `px:*`) |
| Backgrounds | 3 | 320×200 | Room (3 times of day), market street, night riverside |
| Spirits | 10 | 48×48 | ids in `data/lore.js` → `SPIRITS` |
Replace an art key with `sp:<name>` after adding the PNG to the sheet pipeline, or use a data URL.
