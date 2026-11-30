# CLAUDE.md

This is the briefing for Claude sessions in this repo. Read it before changing anything, and keep it current: when you add or remove a module, update the "Where things live" table here and the layout in [README.md](README.md). Tick items off the README to-do list as they land.

## What this is

**Realmguard** is a storybook-cartoon tower defense in the Kingdom Rush mould, with original art, names, story and levels. It plays in the browser.

- Four tower families: Militia, Archers, Mages, Artillery. Each has three shared tiers and then a choice of **four specialisations**. Every specialisation has two abilities you buy in ranks.
- Roads are smooth splines with **fixed build spots** beside them.
- Heroes (moved by the player, with auto-cast skills plus one targeted power) level up and keep their XP between levels.
- Two global spells (Starfall, Muster the Levy).
- A 10-level campaign in themed **acts**. Each act has its own enemy family and ends in a **boss level**. The story bible is [docs/STORY.md](docs/STORY.md).
- Hosted on GitHub Pages (`https://dragonkyro.github.io/tower-defense-game/`), with cloud saves in a **shared** Firebase project (Firestore plus Google sign-in).

**History.** This repo began as a Python/Arcade prototype. It was rewritten in TypeScript and redesigned in Nov 2026. The last Python version is commit `9ae35af` (`git show 9ae35af:<path>`).

## Tech stack (locked)

- TypeScript, Vite 6 and React 19 for menus and the HUD. Zustand for stores. Vitest for tests. Path alias `@/` → `src/`.
- A hand-rolled **Canvas 2D** battle renderer with no game-engine library. There are **no image or audio files**: art is procedural Canvas code, and music and SFX are synthesized with WebAudio.
- Firebase (Auth with Google, plus Firestore Lite) is lazy-loaded. The main bundle carries only the config strings.

## Architecture: the one rule

**`src/game/` is pure TypeScript.** It has no DOM, canvas, React, network, `Math.random` or `Date.now`.

- A `World` (`sim/state.ts`) is one battle. `createWorld(level, { heroes, seed })` builds it, `step(world, dt)` advances it by a fixed 1/60 s, and the command functions in `sim/world.ts` (`build`, `upgrade`, `buyAbility`, `sell`, `setRally`, `moveHero`, `castHeroPower`, `castSpell`, `callWave`) are the **only** way the player changes it.
- The sim uses a seeded RNG (`rng.ts`), so the same seed and inputs give the same battle. Tests and the balance bot rely on this.
- The sim reports what happened through `world.events` (sfx, wave, leak, kill, heroLevel, won/lost) and `world.fx` (visual effects with lifetimes). The UI and audio consume these.

Check the firewall:

```bash
grep -rnE "from 'react|document\.|window\.|Math\.random|Date\.now|firebase" src/game
# only comments should match
```

## Where things live

| Concern | Location |
| --- | --- |
| Static types (towers, enemies, heroes, levels, decor kinds) | [src/game/types.ts](src/game/types.ts) |
| Tower table: tiers, specialisations, abilities (`v` tables per rank) | [src/game/data/towers.ts](src/game/data/towers.ts) |
| Enemy table: stats, traits (ranged, heal, hex, slam, summon, split, revive), act themes | [src/game/data/enemies.ts](src/game/data/enemies.ts) |
| Heroes, XP curve, spells | [src/game/data/heroes.ts](src/game/data/heroes.ts) |
| Spline roads (`PathGeom`: arc length, laned positions, nearest point) | [src/game/path.ts](src/game/path.ts) |
| Runtime shapes (`World`, `Enemy`, `Unit`, `Tower`, `Projectile`, `Zone`, `Fx`, events) | [src/game/sim/state.ts](src/game/sim/state.ts) |
| Damage, effects, kills, hero XP, skeleton raising | [src/game/sim/combat.ts](src/game/sim/combat.ts) |
| Enemy behaviour (walk, block, shoot, abilities, revive) | [src/game/sim/enemies.ts](src/game/sim/enemies.ts) |
| Soldiers, levies, skeletons, heroes (claim/block/fight, hero skills and powers) | [src/game/sim/units.ts](src/game/sim/units.ts) |
| Tower behaviour and every specialisation ability | [src/game/sim/towers.ts](src/game/sim/towers.ts) |
| Projectiles and ground zones | [src/game/sim/projectiles.ts](src/game/sim/projectiles.ts) |
| World creation, step, waves, player commands, stars | [src/game/sim/world.ts](src/game/sim/world.ts) |
| Level linter / balance bot / tests | [src/game/validate.ts](src/game/validate.ts), [src/game/bot.ts](src/game/bot.ts), [src/game/sim.test.ts](src/game/sim.test.ts), [scripts/balance.ts](scripts/balance.ts) |
| Levels (one file each) + act registry | [src/levels/](src/levels/) (`index.ts`: `LEVELS`, `ACTS`) |
| Sprite registry and frame cache, tower-art registry | [src/render/sprites.ts](src/render/sprites.ts) |
| Art kit (cel-shaded blobs, limbs, glows, timing curves) + palette | [src/render/art/kit.ts](src/render/art/kit.ts), [src/render/art/palette.ts](src/render/art/palette.ts) |
| Painters (auto-loaded via `import.meta.glob`) | `src/render/art/{enemies,units,towers,decor,icons,fx,common}/` |
| Terrain baker (biome ground, water, roads, decor, painted margin) | [src/render/terrain.ts](src/render/terrain.ts) |
| Battle renderer (y-sorted world, crews, beams, overlays, wave badges) | [src/render/renderer.ts](src/render/renderer.ts) |
| Per-frame FX: projectiles, impacts, zones, status overlays, beams | [src/render/fx.ts](src/render/fx.ts) |
| Dev art gallery (`?gallery=<prefix>`) / FX lab (`?fxlab`) | [src/render/gallery.ts](src/render/gallery.ts), `src/render/fxlab.ts` |
| Battle controller (loop, input, HUD snapshot, results) | [src/ui/battle/controller.ts](src/ui/battle/controller.ts) |
| Battle HUD, ring menu, info panel | [src/ui/battle/](src/ui/battle/) |
| Screens: title, campaign map, briefing, results | [src/ui/screens/](src/ui/screens/) |
| Dialogue, cast, sprite icons, settings and cloud UI | [src/ui/shared/](src/ui/shared/) |
| Screen flow + dev shortcuts | [src/store/flow.ts](src/store/flow.ts) |
| Save doc (stars, hero XP, party, bestiary) | [src/store/saveStore.ts](src/store/saveStore.ts) |
| Device prefs (volumes) | [src/store/prefsStore.ts](src/store/prefsStore.ts) |
| Cloud sync (lazy Firebase, Google sign-in, reconcile) | [src/net/cloud.ts](src/net/cloud.ts), [src/net/firebaseConfig.ts](src/net/firebaseConfig.ts) |
| SFX / music synthesis | [src/audio/sfx.ts](src/audio/sfx.ts), [src/audio/music.ts](src/audio/music.ts) |
| Art guide / story bible | [docs/ART.md](docs/ART.md), [docs/STORY.md](docs/STORY.md) |

## Per-frame flow

`BattleController.frame` accumulates real dt × speed (1×/2×). For each fixed step it calls `step(world)`, which runs waves → enemies → units → towers → projectiles → zones → fx → cleanup → outcome. After the steps it drains `world.events` into audio and banners, then calls `renderer.draw(view)`. About every 100 ms it pushes a HUD snapshot to `useHud`. **React never re-renders per frame.**

## Commands

- `npm run dev`: the dev server. Use `npx vite --port 5320` for the drive script.
- `npm run build` (tsc + vite build) · `npm run preview`
- `npm run test:run`: sim unit tests, every specialisation fighting, and for **every level**: validate passes, the bot wins, and doing nothing loses.
- `npm run validate`: the level linter (spots on roads, overlaps, water, missing enemies, bad road indices).
- `npm run balance [-- l06 l09]`: plays levels with the bot over several seeds (`SEEDS=12`) and prints win rate and lives. Results swing between seeds, so tune against the spread. Bosses are sensitive: re-run it after moving any spot or the hero spawn in a boss level.
- Browser checks: `QUERY="?dev=l03" node scripts/drive.mjs playtests/x shot:a world:452,360 shot:b` (steps are listed in the file header). It uses its own headless Edge/Chrome and fails on console errors. Screenshots land in `playtests/` (gitignored).
- Art: `QUERY="?gallery=enemy:&z=3" node scripts/drive.mjs playtests/art shot:enemies`.
- `npm run fix-lock`: **run after any `npm install` that changes package-lock.json.** This machine installs through a corporate Artifactory mirror that GitHub Actions can't reach, so the lockfile must contain only registry.npmjs.org URLs.
- `npm run deploy:rules` deploys `firestore.rules`. **Ask the user first** (it's a shared project).

Dev URL shortcuts (DEV only, `devStart` in `src/store/flow.ts`): `?dev=<levelId>` jumps straight into a battle, `&brief` goes to its briefing, `&heroes=brenna,wren` sets the party, and `?dev=map` opens the map. In battle, `window.__rg` exposes `{ world, controller, toPage(x, y) }`.

**Hot reload caveat:** when several processes edit files at once, Vite full-reloads the page mid-test. For stable checks, run a second server with HMR off: `npx vite --config scripts/vite.nohmr.mjs --port 5321`, then point the drive script at it with `BASE=http://127.0.0.1:5321/tower-defense-game/`.

## Performance rules (the browser must never lag)

- **Sprites are painted once.** Each `(key, state, frame, variant)` is rendered into an offscreen canvas at `RES` (DPR-aware, 1–2.5×) and blitted. Never redraw vector art per frame.
- The terrain, all decor included, is baked into one canvas per level and resolution.
- No `ctx.filter` and no `shadowBlur` in per-frame paths. The FX in `render/fx.ts` stay cheap, and particles are capped (`world.fx` ≤ 320).
- The sim steps are fixed with a cap of 12 per frame, so a slow device slows the game rather than skipping it.
- The HUD updates at ~10 Hz from a snapshot. Menus re-render only on change.

## Data and Firebase (shared project)

Project `github-games-e7c7d` is shared with Oath of Thorns, Bridge Master, BlackJack, Poker, dating-sim and others. This game's web app is **"Tower Defense Game"** (`appId 1:879254296864:web:1bfa194aa5d3266c8f1f45`).

- Data is **prefixed**: the Firestore collection is `realmguard`, and localStorage keys are `realmguard.*`.
- The document is `realmguard/{uid}` = `{ save, version, updated }`, and the rules enforce exactly those keys. `save` is a `SaveDoc` (`src/store/saveStore.ts`).
- `firestore.rules` is the **whole project's** rule set, copied from turn-based-game-personalized plus the `realmguard` block. **Not deployed yet.** Until it is (and the other repos' copies get the same block), cloud saves are rejected and the game shows "Cloud error"; local saves still work. Change every copy, then deploy from any one, **after asking the user**.
- Google sign-in needs `dragonkyro.github.io` under Authorized domains (already set up for the other games).

## Known balance notes

- Bosses summon minions that are faster than they are. Minions overtake the boss and soak "first"-targeting fire, so a boss mostly takes damage while it is blocked. The boss levels (l06, l09, l10) rely on dense, self-crossing kill zones. Before adding target priorities or changing boss HP or summon timers, re-run `npm run balance`.
- Ranged enemies only pause for each throw; they never wait for a soldier. Waiting could soft-lock a level when no soldier's post reaches them.

## Adding content

1. **Level:** follow [docs/STORY.md](docs/STORY.md) (act rosters, HUD-safe corners, road rules). Copy a level file, register it in `src/levels/index.ts`, then run `npm run validate` and `npm run test:run` (the bot must win and idle must lose). Look at it with `?dev=<id>` plus a drive screenshot.
2. **Enemy:** add a row in `data/enemies.ts` (with its `theme`) and a painter `enemy:<art>` in `src/render/art/enemies/`. Use traits instead of new code where you can.
3. **Tower or specialisation:** add a `TowerDef` in `data/towers.ts` (abilities with `v` tables), behaviour in `sim/towers.ts`, and art plus `registerTowerArt` in `src/render/art/towers/`.
4. **Art:** see [docs/ART.md](docs/ART.md). Keys are `enemy:`, `unit:`, `tower:`, `crew:`, `proj:`, `decor:`, `icon:` and `portrait:`. Check everything in the gallery.
5. **Save shape changes:** bump `SAVE_VERSION`, extend `normalize()`, and never silently break a save.

## Conventions

- `src/game/` never imports from `src/render`, `src/ui`, `src/store` or `src/net`. The UI imports downward.
- Painters only draw. They don't read game state.
- The art is original: Kingdom Rush is the genre reference, so don't copy its names, characters, towers or level layouts.
- Pronouns: Pip is they/them. See docs/STORY.md for the cast.
- Don't commit or push unless asked. Pushing `main` deploys (`.github/workflows/deploy.yml`: tests, build, Pages).
