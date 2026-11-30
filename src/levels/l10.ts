import type { LevelDef } from '@/game/types';

// The Unlit Spire — the finale. Below Morvane's tower the road loops round the
// deep Gloam-well in a figure of eight, passing twice through the heart where it
// crosses itself. Two more roads join the loop. Morvane walks all of it.
export const L10: LevelDef = {
  id: 'l10',
  index: 10,
  name: 'The Unlit Spire',
  subtitle: 'The last lamp',
  biome: 'gloom',
  map: [0.94, 0.48],
  gold: 600,
  lives: 20,
  maxTier: 4,
  paths: [
    {
      // The Lamplighter’s Walk: down from the Spire, round the deep well and back through the heart.
      points: [
        [380, -40], [408, 70], [500, 200], [640, 360], [760, 462], [880, 486], [980, 440], [1018, 360],
        [980, 280], [880, 236], [760, 260], [640, 360], [520, 462], [400, 486], [290, 446], [244, 356],
        [276, 262], [220, 196], [110, 178], [-50, 188],
      ],
    },
    {
      // The Hollow Road: out of the Hollow Wood from the east.
      points: [
        [1330, 150], [1170, 150], [1030, 200], [880, 236], [760, 260], [640, 360], [520, 462], [400, 486],
        [290, 446], [244, 356], [276, 262], [220, 196], [110, 178], [-50, 188],
      ],
    },
    {
      // The Drowned Stair: up from the black water to the south.
      points: [
        [920, 760], [900, 650], [880, 486], [980, 440], [1018, 360], [980, 280], [880, 236], [760, 260],
        [640, 360], [520, 462], [400, 486], [290, 446], [244, 356], [276, 262], [220, 196], [110, 178],
        [-50, 188],
      ],
    },
  ],
  spots: [
    [880, 362], [758, 362], [510, 362], [380, 352], [640, 250], [640, 470], [1120, 360],
    [880, 124], [760, 600], [430, 600], [150, 300], [200, 112], [580, 120],
  ],
  hero: [640, 330],
  terrain: {
    pools: [
      // The deep Gloam-well inside the loop, and the black meres of the Hollow Wood.
      { points: [[930, 330], [960, 314], [990, 330], [984, 372], [950, 388], [926, 364]] },
      { points: [[1060, 560], [1150, 530], [1250, 556], [1262, 640], [1180, 676], [1080, 650]] },
      { points: [[40, 470], [120, 450], [200, 470], [206, 536], [130, 566], [50, 546]] },
    ],
    decor: [
      // The Unlit Spire: Morvane's tower of black glass, its great lamp dead.
      { kind: 'crystal', x: 730, y: 112, s: 2.1 },
      { kind: 'crystal', x: 690, y: 120, s: 1.3, flip: true },
      { kind: 'crystal', x: 776, y: 124, s: 1.2 },
      { kind: 'pillar', x: 650, y: 150, s: 1 },
      { kind: 'pillar', x: 812, y: 156, s: 1, flip: true },
      { kind: 'lantern', x: 700, y: 170, s: 0.9 },
      { kind: 'lantern', x: 764, y: 172, s: 0.9 },
      { kind: 'skull', x: 730, y: 186 },
      // The last beacon of the realm, carried here by the Realmguard, and their camp.
      { kind: 'beacon', x: 70, y: 410, s: 1.15 },
      { kind: 'banner', x: 150, y: 400 },
      { kind: 'banner', x: 30, y: 300 },
      { kind: 'tent', x: 50, y: 250, s: 0.85 },
      { kind: 'campfire', x: 110, y: 260 },
      { kind: 'crate', x: 20, y: 420 },
      // Snuffed lanterns and Gloam-glass along the loops.
      { kind: 'lantern', x: 640, y: 300, s: 0.8 },
      { kind: 'lantern', x: 640, y: 420, s: 0.8 },
      { kind: 'lantern', x: 330, y: 300, s: 0.8 },
      { kind: 'lantern', x: 1060, y: 300, s: 0.8 },
      { kind: 'crystal', x: 900, y: 420, s: 0.9 },
      { kind: 'crystal', x: 450, y: 320, s: 0.8 },
      { kind: 'crystal', x: 1200, y: 260, s: 1 },
      { kind: 'crystal', x: 300, y: 640, s: 1 },
      { kind: 'ruin', x: 1180, y: 470, s: 1 },
      { kind: 'pillar', x: 1100, y: 470, s: 0.85 },
      { kind: 'grave', x: 560, y: 560 },
      { kind: 'grave', x: 600, y: 590, v: 2 },
      { kind: 'grave', x: 520, y: 600, v: 3 },
      { kind: 'skull', x: 860, y: 640 },
      { kind: 'skull', x: 300, y: 520 },
      { kind: 'deadtree', x: 1000, y: 120, s: 1.1 },
      { kind: 'deadtree', x: 470, y: 690, s: 1.1 },
      { kind: 'deadtree', x: 1240, y: 360, s: 1.15 },
    ],
    scatter: [
      { kind: 'deadtree', count: 14, s: [0.85, 1.25] },
      { kind: 'crystal', count: 10, s: [0.7, 1.1] },
      { kind: 'rock', count: 14 },
      { kind: 'mushrooms', count: 10 },
      { kind: 'grave', count: 6 },
      { kind: 'skull', count: 5 },
      { kind: 'bush', count: 6 },
    ],
  },
  waves: [
    { groups: [{ enemy: 'gnasher', count: 17, every: 0.9, path: 1 }, { enemy: 'raider', count: 4, every: 2, at: 4 }, { enemy: 'shade', count: 1, every: 1, at: 10, path: 2 }] },
    { groups: [{ enemy: 'hound', count: 8, every: 0.9, path: 2 }, { enemy: 'gnasher', count: 17, every: 0.7, at: 3 }, { enemy: 'shade', count: 1, every: 1, at: 8, path: 1 }] },
    { groups: [{ enemy: 'bat', count: 7, every: 1.2, path: 1 }, { enemy: 'hexer', count: 1, every: 1, at: 2 }, { enemy: 'raider', count: 7, every: 1.6, at: 4, path: 2 }, { enemy: 'shade', count: 1, every: 3, at: 10 }] },
    { groups: [{ enemy: 'thrall', count: 6, every: 1.8 }, { enemy: 'lurker', count: 3, every: 3, at: 3, path: 1 }, { enemy: 'shade', count: 1, every: 3, at: 6, path: 2 }, { enemy: 'gnasher', count: 20, every: 0.5, at: 10, path: 1 }] },
    { groups: [{ enemy: 'frostling', count: 14, every: 0.7, path: 2 }, { enemy: 'hound', count: 11, every: 0.7, at: 3, path: 1 }, { enemy: 'shade', count: 1, every: 2.5, at: 8 }, { enemy: 'imp', count: 3, every: 1.5, at: 12 }] },
    { groups: [{ enemy: 'ironhide', count: 3, every: 4 }, { enemy: 'fenwitch', count: 4, every: 3.5, at: 3, path: 1 }, { enemy: 'shade', count: 1, every: 2, at: 6, path: 2 }, { enemy: 'gnasher', count: 23, every: 0.45, at: 8, path: 1 }] },
    {
      groups: [
        { enemy: 'yeti', count: 1, every: 1 },
        { enemy: 'troll', count: 1, every: 1, at: 6, path: 1 },
        { enemy: 'shade', count: 3, every: 2, at: 3, path: 2 },
        { enemy: 'bat', count: 16, every: 0.6, at: 8, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'golem', count: 1, every: 1, path: 2 },
        { enemy: 'imp', count: 7, every: 1, at: 4 },
        { enemy: 'hound', count: 21, every: 0.45, at: 6, path: 1 },
        { enemy: 'shade', count: 3, every: 2, at: 10 },
      ],
    },
    {
      groups: [
        { enemy: 'shade', count: 1, every: 2 },
        { enemy: 'shade', count: 1, every: 2, at: 2, path: 1 },
        { enemy: 'shade', count: 1, every: 2, at: 4, path: 2 },
        { enemy: 'fenwitch', count: 4, every: 4, at: 6, path: 1 },
        { enemy: 'raider', count: 10, every: 1, at: 8, path: 2 },
        { enemy: 'gnasher', count: 26, every: 0.4, at: 10 },
      ],
    },
    {
      groups: [
        { enemy: 'troll', count: 1, every: 1 },
        { enemy: 'yeti', count: 1, every: 1, at: 6, path: 2 },
        { enemy: 'frostling', count: 23, every: 0.45, at: 3, path: 1 },
        { enemy: 'shade', count: 3, every: 1.8, at: 8, path: 2 },
        { enemy: 'bat', count: 18, every: 0.5, at: 12 },
      ],
    },
    {
      groups: [
        { enemy: 'ironhide', count: 4, every: 3, path: 1 },
        { enemy: 'hexer', count: 4, every: 3, at: 2, path: 2 },
        { enemy: 'golem', count: 1, every: 1, at: 6 },
        { enemy: 'shade', count: 4, every: 1.5, at: 8, path: 1 },
        { enemy: 'hound', count: 23, every: 0.4, at: 12, path: 2 },
      ],
    },
    {
      groups: [
        { enemy: 'shade', count: 5, every: 1.2 },
        { enemy: 'imp', count: 8, every: 0.8, at: 4, path: 2 },
        { enemy: 'thrall', count: 10, every: 1, at: 6, path: 1 },
        { enemy: 'lurker', count: 4, every: 2.5, at: 8, path: 2 },
        { enemy: 'gnasher', count: 31, every: 0.35, at: 12, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'shade', count: 3, every: 1.5 },
        { enemy: 'shade', count: 3, every: 1.5, at: 2, path: 1 },
        { enemy: 'shade', count: 3, every: 1.5, at: 4, path: 2 },
        { enemy: 'yeti', count: 1, every: 1, at: 6 },
        { enemy: 'troll', count: 1, every: 1, at: 8, path: 1 },
        { enemy: 'golem', count: 1, every: 1, at: 10, path: 2 },
        { enemy: 'bat', count: 18, every: 0.5, at: 12, path: 1 },
        { enemy: 'hound', count: 21, every: 0.4, at: 16, path: 2 },
      ],
      next: 45,
    },
    { groups: [{ enemy: 'morvane', count: 1, every: 1 }] },
  ],
  intro: [
    { who: 'hadrick', text: 'The Unlit Spire. Every road out of the Hollow Wood runs past it. Last stand, Warden. Make it a good one.' },
    { who: 'morvane', text: 'Oswin. You came. Tell them the truth: every beacon you taught me to light was a cage, and they grew up afraid of the dark.' },
    { who: 'oswin', text: 'I taught you that light is a gift you give away, Morvane. You kept yours, and it went out.' },
    { who: 'morvane', text: 'Then let it all go out. In the Gloam, nobody ever has to be afraid again.' },
    { who: 'pip', text: 'He snuffs towers and calls shades out of the dark! Mages for the shades, and don’t let him past the beacon!' },
  ],
  outro: [
    { who: 'morvane', text: 'It’s so bright. I’d forgotten how bright it was.' },
    { who: 'oswin', text: 'All seven beacons, burning at once. Come home, Morvane. We’ll light the next one together.' },
    { who: 'hadrick', text: 'Well. That’s the realm saved. Somebody fetch me a chair.' },
  ],
  tips: [
    'Morvane snuffs the nearest tower every few seconds and calls shades as he walks. Ring the crossing with towers.',
    'Shades walk straight through soldiers and shrug off half of every arrow. Mages are the answer.',
    'Every act’s monsters march here. Mix your towers: magic for armour, artillery for crowds, archers for flyers.',
  ],
  newEnemies: ['morvane'],
};
