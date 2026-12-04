# Raise Kapingkapor — เกมเลี้ยงหมอผี

A cosy pixel-art **virtual pet × raising sim** built as a static HTML5 app (no backend, no accounts). Runs offline as a PWA and is GitHub Pages-ready.

> The Master has business in the north. He left you **Kapingkapor**, a small copy of himself — and one hundred days to decide what kind of shaman it becomes.

---

## Play online

**https://delta030737-pixel.github.io/shaman-raising-sim/** — works on PC, Mac, phones and tablets; no sign-up. Saves stay in your own browser.
You can add it to your home screen (iOS: Share → Add to Home Screen; Android/Chrome: Install app); after the first visit it also works offline.

## Play locally

```bash
cd shaman-raising-sim
python3 -m http.server 8000
# open http://localhost:8000
```

Any static server works (`npx serve`, nginx, etc.). The game also runs by opening `index.html` straight from disk, but offline caching (the service worker) only works over HTTP.

## Deploy to GitHub Pages

**Automatic (set up):** every push to `main` runs `.github/workflows/pages.yml`, which rebuilds the offline cache list, runs every test, and publishes the game to `https://<user>.github.io/<repo>/`. A failing test stops the deploy. (Settings → Pages → Source: **GitHub Actions**.)

**Manual:** in **Settings → Pages** choose *Deploy from a branch*, `main`, `/ (root)`, and run `node tools/build-sw.mjs` yourself after changing any game file.

Every path is relative, the service worker is scoped to `./`, and `.nojekyll` is included, so the game works under a repository subpath. Saves live in the browser's localStorage, so refreshing or updating never erases progress.

## How to play

| | |
|---|---|
| **Time** | 100 days. Day 1–2 are a narrative tutorial. Each day has Morning, Afternoon and Evening, with up to 3 activities each. |
| **Activities** | Exercise → Strength · Read Books → Wit · Visit Town → +10 Affection · Help Villagers → Empathy, coins and villager requests · Sleep → Energy (a nap by day, more at night). Lounge ends a period early. |
| **Energy** | Max 100, +30 every new day, +5 at breakfast. The bar shows ten blocks of 10 and how many activities you can still afford; pointing at (or pressing) an activity previews its cost. High Strength makes everything cheaper. |
| **Repetition** | Repeating the same activity back-to-back costs more energy and teaches less. Sleep is exempt and doesn't break a chain. |
| **Weekly reports** | Every 7th day, the total of all four stats must reach a target. Specialising is fine. Passing earns coins and a research note. |
| **Stats** | Strength, Empathy, Wit, Affection — each changes how Kapingkapor behaves and talks (frail or tireless, aloof or caring, clumsy or Master-like, distant or family). High Affection brings a decoration every morning. |
| **Endings** | 11: four primary endings (highest stat), six hybrids (second stat within 15%), and a secret balanced ending. Keepsakes from endings carry over to new journeys. |
| **Free actions** | Shopping, items, gifts, talking and patting never use an action. |

**Controls:** click or tap. Keys 1–5 pick activities, L lounges, C opens the character, Esc closes windows; in events 1–4 choose and Enter continues. Click or tap the text to skip typing.

## Interface
Inspired by classic adventure-game consoles: the whole screen is one teak cabinet with brass screws and dark lacquer screens.
- **PC / landscape tablet:** status strip on top · left rail with the character, Growth gauges and active requests · the scene in the centre with a built-in message box underneath (the Mini Shaman's words and every event play there) · right rail with the five command buttons, Lounge and the nine menu tokens.
- **Phone / portrait tablet:** a handheld order (status strip, scene, message box, a two-column command grid, then character, Growth and requests) with the menu tokens fixed at the bottom ("More" opens the rest).

## Emotional text
`ui/textfx.js` animates every line the characters say — event dialogs, the speech bubble in the room and the Character screen — in the mood of the expression on screen:

| Mood | Typing | Letters enter by | Voice |
|---|---|---|---|
| Excited | rapid-fire, short pauses | bursting in | high, quick blips |
| Angry | fast, bold | shaking | low, harsh |
| Happy | quick | popping up | bright |
| Neutral / calm / cool (the Master) | steady | fading / sliding in | normal; lower for the Master |
| Confused | wandering | wobbling | pitch wanders |
| Shy | hesitant start, pauses | fading in with a wobble | soft |
| Tired | slow, stuttering | sagging | soft, low |
| Sad | slowest, long pauses at commas and "…" | drooping down | soft, very low |
| Spirits (eerie) | slow | floating up out of a blur | very low |

The same line takes about 0.8 s excited and about 5 s sad. When a line finishes, emphasised words keep moving ("!" words wave, or tremble when angry; "?" wiggles; trailing "…" sinks). The portrait talks in the same mood while text types, and choices appear only once the line is done. Click, tap, Enter or 1–4 skips the typing; Fast mode and reduced motion show text at once.

## Game feel
- **Feedback bundles** (`ui/juice.js`): each event fires a proportional mix of trauma-based screen shake, pixel particles, sound and an optional flash. Small events get a few sparkles; milestones and passed reports get confetti and a fanfare.
- **Actions:** an anticipation crouch, a distinct cutscene for each activity (scrolling background with speed lines and dust for Exercise, floating Thai letters by lamplight for Reading, a parallax walk with petals for Town, hearts and coins for Helping, dimmed night with Zzz for Sleep), then a squash-and-stretch reaction.
- **Numbers fly home:** "+7 Wit" chips leave the character and land on the matching stat card or HUD slot, which pulses while the number counts up.
- **Refused input still answers:** an unavailable activity shakes, plays a soft "nope", and the Mini Shaman flops over tiredly.
- **A living room:** dust motes in daylight, fireflies at night, footstep dust while walking, swaying ceiling decorations, crossfades between periods, and a calendar-page curtain each morning.
- **Dialogue:** typewriter text with voice blips (lower for the Master), portraits that pop in, staggered choices, success/fail stamps, chips that pop in one by one.
- **Settings:** Screen shake and Reduce flashing toggles; all motion follows `prefers-reduced-motion`, and Fast mode skips cutscenes.

## Content
- 37 character poses and expressions plus 6 ritual effects, sliced from the supplied sheet (unchanged art)
- 11 endings (4 primary, 6 hybrid, 1 secret balanced) with S/A/B/C report ranks
- 7 villagers, 18 quests in chains, 66 events (morning, random, town, evening spirits, festivals, letters, 12 stat-milestone scenes)
- 21 items (food, gifts, boosters, tools, gear), 24 decorations across 8 room slots
- Encyclopedia: endings, decor, 10 spirits, villagers, items, 16 research notes, 6 keepsakes (permanent unlocks)

## Saves
- **Run Save** (autosave after every action + 3 manual slots): day, period, stats, energy, history, inventory, quests, events queue, character state.
- **System Save** (separate key): endings, collection, encyclopedia, keepsakes, settings. A new run never erases it.
- Export as a save code (copy/paste) or JSON file; import either. Imports merge collection progress.
- Damaged saves are moved aside with a notice; tampered values are clamped and invalid entries are dropped. Saves from a newer version are refused.

## Project structure

| Path | What's there |
|---|---|
| `index.html` | The page; loads `styles/` and every script in `src/` in order (plain scripts, no build step). |
| `src/config.js` | **All balancing values** in one place (see `docs/DESIGN.md`). |
| `src/core/` | Seeded RNG, event bus, helpers. |
| `src/systems/` | GameManager, Time/Energy/Stat/Action managers, Character, Events, NPC/Quests, Inventory/Shop/Decor, Reports/Endings/Collection, Save. DOM-free, so they run in Node for tests. |
| `src/ui/` | Scene painter and actor, UI manager, screens, juice (feedback), TextFX (emotional text), audio. |
| `src/data/` | Items, decorations, villagers and quests, events, dialogue, endings and lore, sprite list, pixel-art maps. |
| `styles/` | `main.css` (game skin) and `fonts.css` (self-hosted fonts). |
| `assets/sprites/` | 43 sprites cut from the supplied character sheet (`tools/slice.py`, `tools/pack.py`). |
| `assets/fonts/`, `assets/icons/` | Mali, Chonburi, Chakra Petch, Pixelify Sans (SIL OFL) · app icons. |
| `tools/` | `build-sw.mjs` (offline cache list) · `build-single.mjs` (one-file build in `dist/`) · sprite slicing tools. |
| `tests/` | `run-tests.mjs` (engine checklist + balance smoke test) · `check-assets.mjs` · `browser/` (Playwright play-throughs). |
| `docs/DESIGN.md` | Phase 1 plan, GDD mapping, assumptions, balancing table and simulation results. |

## Tests

```bash
node tests/run-tests.mjs      # 1,198 engine checks + one 100-day run per strategy
node tests/check-assets.mjs   # every referenced file exists
node tests/sim.js 6           # full balance simulation (9 strategies × 6 runs)
# browser play-throughs (needs Python Playwright and a local server on :8000)
python3 tests/browser/browser_full.py
```

## Known limitations

- Villager portraits, item icons, decorations and backgrounds are original pixel art drawn in code; `docs/DESIGN.md` has an asset spec for replacing them.
- Saves live in each browser's local storage; use Save → Copy save code to move them between devices.
- English text with a Thai title; the UI is not localised.
- Layouts were tested in headless Chromium at phone, tablet and desktop sizes, not on physical devices.

## Credits

Character art: the supplied Kapingkapor sheet. Fonts: Mali, Chonburi and Chakra Petch (Cadson Demak), Pixelify Sans (Stefie Justprince) — all SIL Open Font License. Everything else made for this game.
