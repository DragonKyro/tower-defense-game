# Realmguard: story bible and campaign plan

Content (level files, briefings, bestiary text) is written from this file. If the two disagree, fix one of them.

## Premise

**Lanternmere** is a realm of river valleys, farms and old forests. Seven ancient **Beacon-Lanterns** stand on its borders. Their light holds back **the Gloam**, a living twilight that seeps out of the Hollow Wood and wakes the hungriest things in the wild.

**Morvane**, once Royal Lamplighter, has gone over to the Gloam. He believes the beacons "cage the realm in false light". One by one he has been snuffing them out. Each region he darkens sends its monsters marching on the next beacon.

The player is the new **Warden of the Realmguard**. They defend each stronghold, relight its beacon, and follow Morvane's trail to the **Unlit Spire**.

Tone: warm, funny, and brave, like a storybook. Banter is short. Nobody monologues for more than two lines. Bosses are menacing but have personality.

## Cast (speaker ids for `StoryLine.who`)

| id | Who | Voice |
|---|---|---|
| `hadrick` | **Marshal Hadrick Stoutmantle**, the old marshal of the Realmguard. Enormous moustache, bad knee, good heart. | Dry, gruff, practical. Gives the tactical advice. |
| `pip` | **Pip Tallowby**, a 14-year-old apprentice lamplighter. Carries a lantern-pole taller than they are. Pronouns: they/them. | Eager, fast-talking. Explains new mechanics and enemies. |
| `brenna` | **Brenna Ironvow**, Shield-Captain (hero, available from the start). | Cheerful, blunt, fearless. Jokes in combat. |
| `wren` | **Wren Ashfeather**, a ranger of the Thistle Marches (hero, joins after level 2). Her hawk is named Pudding. | Laconic, sarcastic, secretly soft about the hawk. |
| `oswin` | **Oswin Embermane**, last Keeper of the Beacon Flame (hero, joins after level 4). He was Morvane's teacher. | Kindly, wordy, carries the guilt. |
| `grubnak` | **Grubnak the Goblin King** (boss of Act I). Rides a war-boar named Mildred. | Pompous, refers to himself as "We". |
| `murk` | **Old Mother Murk**, the fen-hag (boss of Act II). | Creepy-grandmotherly: "dearie", "my ducklings". |
| `pyrrhax` | **Pyrrhax the Forge-Wyrm** (boss of Act III). | Ancient, slow, contemptuous, burning. |
| `morvane` | **Morvane the Unlit** (final boss). | Calm, sad, certain he is right. |

## Acts, themes and enemies

Each act has its own enemy family and ends in a boss level. Act enemies only appear in their own act, except in the finale, where Morvane fields everything.

| Act | Theme | Biomes | Enemy roster (ids) | Boss |
|---|---|---|---|---|
| I: The Gnashfang Raids | greenskins: goblins, orcs, their wolves | meadow, farm, hills | `gnasher`, `raider`, `hound`, `hexer`, `ironhide` | `grubnak` |
| II: The Drowned Fen | swamp horrors and drowned dead | marsh, ruins | `bat`, `lurker`, `troll`, `thrall`, `fenwitch`, `shade` | `murk` |
| III: Fire and Frost | mountain cold and forge fire | snow, volcano | `hound` (pack wolves), `frostling`, `yeti`, `imp`, `golem` (splits into `cinderling`) | `pyrrhax` |
| Finale: The Unlit Spire | the Gloam itself | gloom | everything, plus many `shade` | `morvane` |

Enemy colour themes for art: **greenskins** are greens, leather browns, rusty iron and bone; **fen** is murky teal, moss, drowned grey-blue and bioluminescent green; **frost** is ice blue, white fur and navy; **fire** is basalt black, lava orange and ember yellow; **Gloam** is deep violet and indigo with pale lantern-less eyes.

## Levels

`maxTier`: 2 means only tier 1–2 towers, 3 adds tier 3, and 4 unlocks specialisations.

| # | id | Name | Biome | Roads | maxTier | New enemies | Notes |
|---|---|---|---|---|---|---|---|
| 1 | `l01` | Millbrook Crossing | meadow | 1 | 2 | gnasher, raider, hound | Tutorial. A river and a bridge. The first beacon. (Written.) |
| 2 | `l02` | Thistledown Farms | farm | 2 merging | 3 | hexer | Two farm roads meet at a mill. Wren arrives at the end and joins. |
| 3 | `l03` | Gnashfang Warren | hills | 2 (cave mouths) | 4 | ironhide | **BOSS: Grubnak.** Quarry hills riddled with tunnels. The tower-wrights arrive and specialisations unlock. Final wave: Grubnak and his guard. |
| 4 | `l04` | Fenmarsh Causeway | marsh | 1 long winding causeway | 4 | bat, lurker, troll | Raised causeway over black water. The first flyers. Oswin is found guarding a guttering beacon-ember and joins at the end. |
| 5 | `l05` | The Sunken Abbey | ruins | 2 | 4 | thrall, fenwitch, shade | Half-drowned abbey at night. Witches snuff towers; thralls get back up; shades walk through soldiers. |
| 6 | `l06` | Murk's Hollow | marsh (dark) | 2–3 | 4 | — | **BOSS: Old Mother Murk.** She raises thralls and hexes towers. |
| 7 | `l07` | Frostpine Pass | snow | 1 long switchback | 4 | frostling, yeti | A mountain road zig-zagging up a cliff. Wolf packs return. Yetis stun soldier blobs. |
| 8 | `l08` | Emberforge Gate | volcano | 2–3 | 4 | imp, golem | An old forge-city of dwarves, overrun. Lava rivers and bridges. |
| 9 | `l09` | The Cinder Throne | volcano | 2 | 4 | — | **BOSS: Pyrrhax.** He breathes fire on soldiers and births cinderlings. |
| 10 | `l10` | The Unlit Spire | gloom | 3 | 4 | (all) | **FINAL BOSS: Morvane.** He snuffs towers and calls shades. Oswin confronts his old student. |

### Story beats (intros 3–5 lines, outros 2–3 lines)

1. **Millbrook.** Goblins raid the first beacon. Hadrick suspects someone is aiming them.
2. **Thistledown.** Farms are burning. Wren has been tracking a goblin "with a crown" and turns up to help. In the outro she reveals the warbands carry Gloam-lanterns: black glass that *eats* light.
3. **Gnashfang Warren.** Grubnak boasts that "the Unlit One" promised him every farm in the west. Defeated, he flees on Mildred, wailing. Pip finds a snuffed Gloam-lantern bearing the Lamplighters' seal. Somebody on the inside did this.
4. **Fenmarsh.** The fen beacon is nearly out. Oswin is there, nursing its last ember. He recognises the Gloam-work and goes quiet. He joins.
5. **Sunken Abbey.** The dead of the old abbey walk. Oswin admits the seal is Morvane's, his best student and the Royal Lamplighter.
6. **Murk's Hollow.** Mother Murk has been "keeping house" for Morvane. She mocks Oswin. Beaten, she sinks into the bog cackling that "the forge is already burning, dearie".
7. **Frostpine Pass.** The road east to the dwarven forge. Yetis are driven down from the peaks by the Gloam. Pip is cold and complains about it constantly.
8. **Emberforge Gate.** The forge-beacon was the oldest. Morvane has woken what slept beneath it.
9. **Cinder Throne.** Pyrrhax wants the realm as a hearth. When he falls, the forge-beacon flares, and its light points straight at the Hollow Wood.
10. **The Unlit Spire.** Morvane wants Oswin to admit the light was always a cage. Oswin refuses. Morvane is defeated, and in the outro he is left, unlit and small, as the seven beacons blaze. Hadrick: "Well. That's the realm saved. Somebody fetch me a chair."

## Level-writing rules

- The map is **1280×720**. Roads start and end **off-screen** (x < 0, x > 1280, y < 0 or y > 720).
- **Keep the HUD corners clear** of roads and spots: top-left 280×70 (stats), top-right 150×60 (pause/speed), bottom-left 380×110 (heroes and spells).
- Roads are smooth and **windy**: 8–16 control points, gentle S-curves and switchbacks, never grid-like. Merge roads by sharing their final control points.
- **8–14 build spots**, 60–110px from the road centre. Put pairs at bends where both can cover two stretches. `npm run validate` checks distance, overlap, water and edges.
- **Waves:** about 8–10 for regular levels and 10–14 for boss levels, ending with the boss. Introduce a new enemy in small numbers first. Ramp density and mix gradually. Use every road. Counts are KR-style crowds (10–30 per wave by the late game).
- Starting gold is 300–500, and lives are 20.
- **Balance targets** (`npm run test:run`): the bot (`runBot` with Brenna) must **win**, and doing nothing must **lose**. Aim for the bot to keep 8–17 lives on most levels. It is naive, so a person who plays well should get 3 stars.
- **Decor:** use `DecorKind` values. Keep trees, buildings and boulders at least 40px from the road centre. Every level should feel like a place, with a landmark (beacon, mill, abbey, forge gate) and a few story props.
