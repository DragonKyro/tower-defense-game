import type { LevelDef } from '@/game/types';

// Emberforge Gate — Act III. The dwarven forge-city, overrun. Three roads out of
// the burning halls meet in the slag-yard, then snake across the lava river four
// times on old dwarven bridges before reaching the Gate.
export const L08: LevelDef = {
  id: 'l08',
  index: 8,
  name: 'Emberforge Gate',
  subtitle: 'The oldest beacon',
  biome: 'volcano',
  map: [0.76, 0.28],
  gold: 500,
  lives: 20,
  maxTier: 4,
  paths: [
    {
      // The Hammerway: out of the upper halls and down into the slag-yard.
      points: [
        [980, -40], [968, 70], [900, 150], [868, 280], [890, 440], [850, 566], [770, 606], [722, 520],
        [704, 380], [724, 252], [690, 150], [610, 118], [562, 196], [574, 330], [548, 470], [520, 566],
        [440, 590], [404, 500], [384, 360], [404, 244], [360, 160], [260, 136], [120, 170], [-40, 160],
      ],
    },
    {
      // The Bellows Road: up from the furnace floor.
      points: [
        [1060, 760], [1040, 680], [940, 660], [840, 646], [770, 606], [722, 520], [704, 380], [724, 252],
        [690, 150], [610, 118], [562, 196], [574, 330], [548, 470], [520, 566], [440, 590], [404, 500],
        [384, 360], [404, 244], [360, 160], [260, 136], [120, 170], [-40, 160],
      ],
    },
    {
      // The Chain Road: in along the old ore-rails from the east.
      points: [
        [1330, 200], [1210, 214], [1100, 176], [1000, 140], [900, 150], [868, 280], [890, 440], [850, 566],
        [770, 606], [722, 520], [704, 380], [724, 252], [690, 150], [610, 118], [562, 196], [574, 330],
        [548, 470], [520, 566], [440, 590], [404, 500], [384, 360], [404, 244], [360, 160], [260, 136],
        [120, 170], [-40, 160],
      ],
    },
  ],
  spots: [
    [796, 246], [800, 470], [646, 256], [630, 462], [484, 250], [474, 460], [1000, 270],
    [980, 470], [300, 290], [300, 470], [650, 610], [800, 120], [220, 250],
  ],
  hero: [640, 400],
  terrain: {
    rivers: [{ points: [[1330, 380], [1100, 360], [900, 372], [700, 350], [500, 366], [300, 350], [100, 362], [-40, 354]], width: 58 }],
    pools: [
      { points: [[60, 476], [150, 456], [236, 486], [246, 552], [176, 590], [80, 576], [40, 524]] },
      { points: [[1150, 96], [1220, 80], [1290, 100], [1290, 160], [1220, 172], [1160, 150]] },
    ],
    decor: [
      // Four old dwarven bridges carry the slag-yard road over the lava.
      { kind: 'bridge', x: 880, y: 366, r: 1.43 },
      { kind: 'bridge', x: 706, y: 352, r: 1.44 },
      { kind: 'bridge', x: 568, y: 364, r: 1.75 },
      { kind: 'bridge', x: 386, y: 352, r: 1.43 },
      // The Emberforge Gate, held by the Realmguard.
      { kind: 'castle', x: 84, y: 262, s: 1.05 },
      { kind: 'banner', x: 150, y: 220 },
      { kind: 'banner', x: 30, y: 226 },
      { kind: 'campfire', x: 160, y: 300 },
      { kind: 'crate', x: 30, y: 300 },
      // The forge-beacon, oldest of the seven, burning low.
      { kind: 'beacon', x: 1170, y: 470, s: 1.15 },
      { kind: 'skull', x: 1120, y: 500 },
      { kind: 'lavarock', x: 1220, y: 520 },
      { kind: 'lavarock', x: 1110, y: 440, s: 0.8 },
      // Broken halls of the forge-city.
      { kind: 'ruin', x: 1090, y: 300, s: 1 },
      { kind: 'pillar', x: 1010, y: 410, s: 0.9 },
      { kind: 'pillar', x: 1240, y: 300, s: 0.85 },
      { kind: 'pillar', x: 300, y: 600, s: 0.85, flip: true },
      { kind: 'ruin', x: 560, y: 694, s: 0.9, flip: true },
      // Ore carts and crates abandoned along the rails.
      { kind: 'cart', x: 1120, y: 250, s: 0.9 },
      { kind: 'crate', x: 1000, y: 200 },
      { kind: 'crate', x: 1026, y: 212, s: 0.8 },
      { kind: 'cart', x: 900, y: 690, s: 0.85, flip: true },
      { kind: 'crate', x: 220, y: 380 },
      { kind: 'skull', x: 640, y: 120 },
      { kind: 'skull', x: 800, y: 560 },
      { kind: 'crystal', x: 480, y: 360, s: 0.9 },
      { kind: 'crystal', x: 800, y: 360, s: 0.85 },
      { kind: 'lavarock', x: 140, y: 520 },
      { kind: 'lavarock', x: 1250, y: 130 },
      { kind: 'boulder', x: 600, y: 680, s: 1 },
      { kind: 'boulder', x: 1200, y: 650, s: 1.1 },
    ],
    scatter: [
      { kind: 'lavarock', count: 18 },
      { kind: 'rock', count: 18 },
      { kind: 'boulder', count: 8, area: [900, 400, 380, 320] },
      { kind: 'boulder', count: 6, area: [0, 380, 380, 230] },
      { kind: 'deadtree', count: 8, s: [0.8, 1.1] },
      { kind: 'crystal', count: 6 },
      { kind: 'skull', count: 5 },
      { kind: 'mushrooms', count: 4 },
    ],
  },
  waves: [
    { groups: [{ enemy: 'hound', count: 8, every: 1 }, { enemy: 'hound', count: 6, every: 1, at: 8, path: 1 }] },
    { groups: [{ enemy: 'hound', count: 10, every: 0.8, path: 2 }, { enemy: 'imp', count: 2, every: 2, at: 8, path: 1 }] },
    { groups: [{ enemy: 'hound', count: 12, every: 0.7, path: 1 }, { enemy: 'imp', count: 3, every: 1.5, at: 6 }, { enemy: 'hound', count: 6, every: 0.7, at: 10, path: 2 }] },
    { groups: [{ enemy: 'golem', count: 1, every: 1, path: 1 }, { enemy: 'hound', count: 10, every: 0.6, at: 4 }, { enemy: 'imp', count: 2, every: 1.5, at: 12, path: 2 }] },
    { groups: [{ enemy: 'imp', count: 4, every: 1.2 }, { enemy: 'hound', count: 14, every: 0.5, at: 4, path: 2 }, { enemy: 'hound', count: 6, every: 0.6, at: 10, path: 1 }] },
    { groups: [{ enemy: 'golem', count: 1, every: 1, path: 2 }, { enemy: 'hound', count: 14, every: 0.5, at: 3, path: 1 }, { enemy: 'imp', count: 4, every: 1.1, at: 10 }] },
    {
      groups: [
        { enemy: 'hound', count: 10, every: 0.45 },
        { enemy: 'hound', count: 10, every: 0.45, at: 3, path: 1 },
        { enemy: 'hound', count: 10, every: 0.45, at: 6, path: 2 },
        { enemy: 'imp', count: 4, every: 1, at: 10, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'golem', count: 1, every: 1 },
        { enemy: 'golem', count: 1, every: 1, at: 10, path: 2 },
        { enemy: 'imp', count: 5, every: 0.9, at: 3, path: 1 },
        { enemy: 'hound', count: 14, every: 0.5, at: 12, path: 2 },
      ],
    },
    {
      groups: [
        { enemy: 'imp', count: 4, every: 0.8 },
        { enemy: 'imp', count: 4, every: 0.8, at: 3, path: 1 },
        { enemy: 'hound', count: 20, every: 0.4, at: 5, path: 2 },
        { enemy: 'hound', count: 10, every: 0.45, at: 8 },
        { enemy: 'golem', count: 1, every: 1, at: 12, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'golem', count: 1, every: 1 },
        { enemy: 'golem', count: 1, every: 1, at: 6, path: 1 },
        { enemy: 'golem', count: 1, every: 1, at: 12, path: 2 },
        { enemy: 'imp', count: 6, every: 0.8, at: 6, path: 2 },
        { enemy: 'hound', count: 20, every: 0.4, at: 14 },
      ],
    },
  ],
  intro: [
    { who: 'hadrick', text: 'Emberforge. The dwarves kept the oldest beacon in the realm down here. Now look at it.' },
    { who: 'oswin', text: 'That flame was lit before Lanternmere had a name. Morvane didn’t dim it to blind us. He did it to wake something.' },
    { who: 'pip', text: 'Imps fly, so archers and mages! And golems crack into little hot ones when they break, so keep shooting!' },
    { who: 'brenna', text: 'Three roads, four bridges, a river of lava. I’ll stand by the edge and look heroic.' },
    { who: 'wren', text: 'Stand back from the edge. Pudding isn’t fishing you out.' },
  ],
  outro: [
    { who: 'hadrick', text: 'The Gate holds. Barely. Somebody fetch me a bucket of cold water.' },
    { who: 'oswin', text: 'Listen. Under the forge. Something very large is breathing.' },
    { who: 'pip', text: 'That’s snoring. Isn’t it? Please say it’s snoring.' },
  ],
  tips: [
    'Imps fly. Only archers, mages and Stormcoil lightning can touch them.',
    'Golems crack into two Cinderlings when they fall. Keep firing after the big one drops.',
    'The road crosses the lava four times. Towers between the bends cover two crossings.',
  ],
  newEnemies: ['imp', 'golem', 'cinderling'],
};
