# Realmguard art guide

All art is procedural Canvas 2D code. There are no image files. Painters run **once per frame index** and are cached into offscreen canvases (`src/render/sprites.ts`), so a painter can be fairly detailed. Per-frame draw code (FX, zones, overlays) must stay cheap.

## The look: "storybook cartoon"

The goal is the warmth of a modern hand-painted tower defense, but in **our own designs**. Don't copy any existing game's characters, towers or logos.

- **Chunky, readable silhouettes.** Big heads on humanoids (head ≈ 35–40% of the height), stubby limbs, oversized hands, weapons and hats. Each unit should be recognisable from its outline alone at 1× zoom.
- **Bold warm outline.** Use `INK` (`#2b1a12`), never pure black, at `lw` 1.3–1.8 for characters and ~1.6–2.2 for buildings. Details inside a shape use thinner lines (0.8–1.1) or no line.
- **Cel shading.** Use `blob()`: base fill, a darker crescent bottom-right, and a lighter crescent top-left. Light comes from the **top-left**. Add a small specular dot on metal, eyes and gems.
- **Saturated, warm palette.** Start from `palette.ts` (`C.*`), `mix`, `shade` and `tint`. Shadows lean warm purple-brown and highlights lean cream. Avoid grey mush.
- **Ground every grounded sprite** with `groundShadow()`. Draw it first and outside any death rotation.
- **Personality.** Give everything expressive eyes and brows, at least one fun prop (a pot helmet, a patched cloak, a dangling lantern), and asymmetry.
- **Faction colour coding.** The player side uses Realmguard blue (`C.blue`/`C.navy`) with gold trim and cream cloth. Enemies use their theme's colours (see STORY.md). Specialisations each get one strong accent colour so you can tell them apart at a glance.

## Contract

```ts
registerSprite(key, { w, h, ax, ay, frames: { idle, walk, attack, cast, death }, fps?, variants?, paint(ctx, pose) })
```

- `(0, 0)` is the **anchor**: the ground point under the feet, or the centre of a tower's build pad. **y grows downward**, the sprite **faces right**, and units are world pixels. The renderer mirrors the sprite for left-facing.
- The box `w × h` with the anchor at `(ax, ay)` must contain every frame, death fall included. Check the box in the gallery; the pink tick marks the anchor.
- `pose.p` is the phase. For loops (`idle`, `walk`) it runs 0 → (n−1)/n. For one-shots (`attack`, `cast`, `death`) it runs 0 → 1.
- Default fps: idle 5, walk 12, attack 14, cast 10, death 11. A one-shot lasts `frames / fps` seconds.
- Kit helpers (`src/render/art/kit.ts`): `blob`, `flat`, `line`, `ellipse`, `circle`, `rrect`, `poly`, `smooth` (rounded organic shapes, the go-to for bodies, cloaks, flames and leaves), `capsule`, `limb`, `bentLimb`, `groundShadow`, `glow`, `vgrad`, `rgrad`, `at`, `eye`, `glowEye`, `swing(p)` (attack timing curve), `fade(p)` (death alpha), `wave(p, k)`, `prand(seed)`.
- **No** `ctx.filter`, **no** `shadowBlur`, no images, no text.

### Character sizes (height from feet to top of head, before `def.scale`)

| Kind | Height | Examples |
|---|---|---|
| small enemy | 26–32 | gnasher, frostling, cinderling |
| medium enemy | 34–44 | raider, thrall, fenwitch |
| large enemy | 50–64 | troll, yeti, golem (also `scale` 1.25–1.3) |
| boss | 70–90 | Grubnak, Mother Murk, Pyrrhax, Morvane (also `scale` 1.5) |
| soldier | 28–34 | militia, bastion guard, duelist, halberdier |
| mounted | 40–48 | boar rider |
| hero | 36–42 | Brenna, Wren, Oswin (distinctive and a bit grander than soldiers) |
| flyer | body centred ~36px above the anchor, shadow at the anchor | bat, imp |

### Frames per state

- Enemies: `idle 4`, `walk 8`, `attack 6`, `death 8`. Add `cast 6` if the enemy heals, summons, hexes or slams. Thralls: their death frames double as "collapse", and `cast` is "pulling itself back together".
- Soldiers and heroes: `idle 4`, `walk 8`, `attack 6`, `death 8`. Heroes also get `cast 6`.
- Walk cycles: legs swing with `wave(p)`, the body bobs `-|wave(p)| * 1.5–2`, and arms counter-swing. Flyers flap with `wave(p, 1)`.
- Attacks: use `swing(p)`, which winds up to −1, hits at about p = 0.5, then recovers. Make the wind-up readable.
- Deaths: a recoil, then a fall or crumple, then fade with `ctx.globalAlpha = fade(p)` in the last 40%. Ghosts dissolve, golems crack apart, and flyers spiral down.

### Towers (`tower:<art>`, `crew:<name>`, `registerTowerArt`)

- The anchor is the build-pad centre. The pad is an ellipse about 64×26. The foundation should cover it (radius about 28–34 by 11–14).
- Box: about `w 110, h 130, ax 55, ay 104`. Keep the building within ±40px of the anchor horizontally and under ~100px tall.
- Shots leave from about `(0, -52)` (artillery from `(0, -34)`). Put crew or emitters there.
- `registerTowerArt(towerDefArt, { body, crew?: [{ sprite, x, y }], front?, attackTime? })`
  - `body`: the building. `idle` should loop subtly (flags, glows, smoke, 4–6 frames). `attack` is optional (recoil, flare), lasting `attackTime`.
  - `crew`: little figures drawn on top at an offset, mirrored to face the target, playing `attack` when they shoot. Crews have `idle 4` and `attack 6`.
  - `front`: an optional overlay drawn over the crew (railing, battlement lip).
- Tiers have to **read as progress**. Tier 1 is rough wood and fieldstone. Tier 2 adds dressed stone, a roof and more crew detail. Tier 3 adds gold trim, banners and height.
- Specialisations are each a distinct landmark with their own accent colour and silhouette.

## Sprite key conventions

| Key | What |
|---|---|
| `enemy:<def.art>` | enemies (`src/game/data/enemies.ts`) |
| `unit:<art>` | soldiers, levy, skeletons, heroes (`SoldierStats.art`, `HeroDef.art`, `levy`, `skeleton`) |
| `tower:<def.art>` + `registerTowerArt(def.art, …)` | towers (`src/game/data/towers.ts`) |
| `crew:<name>` | tower crews |
| `proj:<kind>` | projectiles (`ProjKind` in `sim/state.ts`) |
| `decor:<DecorKind>` | map decor (`DecorKind` in `game/types.ts`), with `variants` |
| `icon:<id>` | 48×48 UI icons centred at (24, 24): ability ids, spell ids, hero skill and power ids, `militia`/`archer`/`mage`/`artillery`, plus `gold`, `heart`, `skull`, `star`, `sell`, `rally`, `lock` |
| `portrait:<who>` | 112×112 dialogue/HUD busts, anchor (56, 112): heroes, `hadrick`, `pip`, bosses |

## Workflow

1. Run the dev server: `npx vite --port 5320`.
2. Open the gallery: `QUERY="?gallery=enemy:&z=3" node scripts/drive.mjs playtests/art shot:enemies`, then open the PNG. Add `bg=dirt|dark|snow|stone` to check contrast, or `state=walk` to show one state.
3. Iterate until it reads well at z=1 as well as zoomed in. `npm run typecheck` must pass.

`src/render/art/enemies/gnasher.ts` is the reference character and `src/render/art/towers/archer.ts` (`archer1`) is the reference tower. Match or beat their level of detail.
