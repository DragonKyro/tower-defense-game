# Realmguard

**▶ Play: https://dragonkyro.github.io/tower-defense-game/**

A storybook tower defense. The Gloam is creeping out of the Hollow Wood and the traitor Lamplighter Morvane is snuffing the realm's beacons one by one. Build towers beside the winding roads, lead your heroes, and keep the beacons of Lanternmere burning.

It runs in the browser and is drawn entirely in code: every tower, goblin, tree and explosion is procedural Canvas art, and all music and sound is synthesized live. Sign in with Google to keep your campaign in the cloud.

## Features

- **4 tower families × 3 tiers × 4 specialisations.** Militia, Archers, Mages and Artillery each branch into four specialisations: the Longbow Lookout, Volley Nest, Thornweaver Lodge and Ballista Roost for archers, the Archmage Spire, Frostbound Sanctum, Gravewarden Crypt and Prism Observatory for mages, and so on. Every specialisation has two abilities, bought in ranks.
- **Heroes who grow.** Brenna the Shield-Captain, Wren the Ranger and Oswin the Ember Sage. Move them anywhere, watch them auto-cast their skills, and aim their power. They keep their XP between levels.
- **Spells:** Starfall rains burning stars on an area, and Muster the Levy calls farmhands to block the road.
- **A 10-level campaign in themed acts:** the Gnashfang Raids (goblins and orcs), the Drowned Fen (swamp horrors and drowned dead), Fire and Frost (yetis, imps and magma golems), and the finale at the Unlit Spire. Each act ends in a boss.
- **Classic road-and-pad design:** smooth, windy roads with fixed build spots, call waves early for bonus gold, and earn up to 3 stars per level.
- **Cloud saves** through Google sign-in (Firestore).

## How to play

- Click a **stone pad** to build. Click a **tower** to upgrade, specialise, buy abilities, move its rally point (militia) or sell it.
- Click a **hero** (or press 1/2), then click the ground to move them. **E** fires the selected hero's power.
- Use the spell buttons, or **Q** for Starfall and **W** for the Levy.
- Click the **horn** at the road's entrance (or press **N**) to call the next wave early for gold.
- **F** toggles 1×/2× speed, **P** pauses, and **Esc** or right-click cancels.

## Development

```bash
npm install          # then: npm run fix-lock (see CLAUDE.md)
npm run dev          # http://localhost:5173/tower-defense-game/
npm run test:run     # sim tests + every level: lint, bot can win, idle loses
npm run validate     # level linter
npm run balance      # bot over several seeds per level: win rate + lives
npm run build
```

Pushing `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. See [CLAUDE.md](CLAUDE.md) for the architecture, [docs/ART.md](docs/ART.md) for the art style and sprite contract, and [docs/STORY.md](docs/STORY.md) for the story bible and level rules.

## Project layout

```
src/
  game/            pure simulation (no DOM): data tables, spline paths, sim/, validate, bot, tests
    data/          towers.ts, enemies.ts, heroes.ts
    sim/           state, world (commands + waves), combat, enemies, units, towers, projectiles
  levels/          l01–l10 + index (LEVELS, ACTS)
  render/          sprites (cache), terrain baker, renderer, fx, gallery
    art/           kit + palette + painters: enemies/ units/ towers/ decor/ icons/ fx/ common/
  ui/              App, screens/ (title, campaign map, briefing, results), battle/ (controller, HUD, ring menu), shared/
  store/           flow (screens), saveStore (synced), prefsStore (device), storage
  net/             Firebase config + cloud sync
  audio/           sfx + music synthesis
docs/              ART.md, STORY.md
scripts/           drive.mjs (headless screenshots), validate.ts, balance.ts, vite.nohmr.mjs, fix-lockfile.mjs
firestore.rules    the shared project's full rule set (+ realmguard block)
```

## To-do

- [x] Port from Python/Arcade to TypeScript + Canvas (web)
- [x] Spline roads, fixed build spots, KR-style ring menus
- [x] 4 families × 3 tiers × 4 specialisations, 2 abilities each
- [x] 3 heroes with skills and powers, persistent XP; 2 spells
- [x] Themed acts with bosses (Grubnak, Mother Murk, Pyrrhax, Morvane)
- [x] Campaign map, briefings with story dialogue, stars
- [x] Local saves + Firestore cloud sync code
- [x] GitHub Pages workflow
- [ ] **Deploy `firestore.rules`** with the `realmguard` block (shared project; sync the other repos' copies first)
- [ ] Enable GitHub Pages (Settings → Pages → Source: GitHub Actions) and push `main`
- [ ] Playtest and tune every level by hand (the bot only checks winnable vs. unwinnable)
- [ ] Boss fights: minions out-run their boss and soak tower fire; consider target priority, slower summons or a little less boss HP
- [ ] Give l10 its own road shape (it currently mirrors l09's figure-eight, the only shape the bot could reliably beat Morvane on)
- [ ] Biome-aware decor variants (no mossy boulders on snow or lava maps); a goblin-camp banner
- [ ] Barrels and catapults that turn toward their target (only crews mirror today)
- [ ] Trim the first load (~330 KB gzipped): lazy-load the battle art after the title screen
- [ ] Heroic / Iron challenge modes per level (KR-style replay value)
- [ ] Star-funded upgrade tree (spend campaign stars on permanent bonuses)
- [ ] Bestiary / encyclopedia screen (the save already tracks enemies met)
- [ ] More heroes (and a hero roster screen with skill upgrades)
- [ ] Touch polish for phones and tablets (long-press info, larger ring on small screens)
- [ ] Tower targeting priority (first / strongest / closest)
- [ ] Achievements
- [ ] More spells (unlockable)
