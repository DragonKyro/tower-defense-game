import type { LevelDef } from '@/game/types';

// Murk's Hollow — Act II boss. Two fen roads meet at the lip of a sunken bog
// and coil down through it in tight bends: one killing ground, worked from every
// side. Mother Murk wades in last up the Witchway, raising thralls and hexing towers.
export const L06: LevelDef = {
  id: 'l06',
  index: 6,
  name: "Murk's Hollow",
  subtitle: 'The hag at the heart of the fen',
  biome: 'marsh',
  map: [0.62, 0.7],
  gold: 600,
  lives: 20,
  maxTier: 4,
  paths: [
    {
      // The Drowned Path: down from the north and into the coils of the hollow.
      points: [
        [980, -40], [962, 64], [910, 170], [860, 245], [700, 240], [560, 252], [492, 316], [560, 380],
        [700, 386], [860, 382], [934, 452], [860, 520], [700, 526], [560, 530], [484, 584], [472, 660],
        [480, 760],
      ],
    },
    {
      // The Witchway: in from the eastern reeds, joining at the lip of the hollow.
      points: [
        [1330, 196], [1206, 212], [1070, 190], [950, 222], [860, 245], [700, 240], [560, 252], [492, 316],
        [560, 380], [700, 386], [860, 382], [934, 452], [860, 520], [700, 526], [560, 530], [484, 584],
        [472, 660], [480, 760],
      ],
    },
  ],
  spots: [
    [630, 313], [780, 313], [620, 455], [780, 455], [862, 452], [400, 316], [1030, 452],
    [700, 160], [640, 610], [800, 606], [380, 560], [580, 670], [1070, 290], [1010, 110],
  ],
  hero: [705, 455],
  terrain: {
    pools: [
      // Mother Murk's black pool.
      { points: [[170, 150], [250, 108], [370, 104], [462, 140], [470, 206], [400, 246], [280, 250], [190, 220]] },
      { points: [[1120, 520], [1190, 486], [1270, 500], [1290, 580], [1220, 620], [1140, 596]] },
      { points: [[40, 420], [96, 398], [150, 420], [140, 470], [70, 478]] },
    ],
    decor: [
      // Mother Murk's stilt-hut out on the black water, with her lanterns and leavings.
      { kind: 'house', x: 318, y: 186, s: 1, flip: true },
      { kind: 'lantern', x: 250, y: 200, s: 0.9 },
      { kind: 'lantern', x: 396, y: 208, s: 0.9 },
      { kind: 'skull', x: 430, y: 160 },
      { kind: 'lilypad', x: 220, y: 150 },
      { kind: 'lilypad', x: 440, y: 190 },
      { kind: 'reeds', x: 180, y: 226 },
      { kind: 'reeds', x: 470, y: 230 },
      { kind: 'reeds', x: 370, y: 104 },
      { kind: 'mushrooms', x: 150, y: 120 },
      // The guttering Hollow beacon and the Realmguard camp by the way out.
      { kind: 'beacon', x: 276, y: 604, s: 1 },
      { kind: 'banner', x: 330, y: 620 },
      { kind: 'tent', x: 700, y: 690, s: 0.9, flip: true },
      { kind: 'campfire', x: 760, y: 680 },
      { kind: 'crate', x: 660, y: 700 },
      // The drowned graveyard and its sunken chapel.
      { kind: 'ruin', x: 230, y: 380, s: 1 },
      { kind: 'pillar', x: 300, y: 430, s: 0.85 },
      { kind: 'grave', x: 160, y: 520 },
      { kind: 'grave', x: 210, y: 500, v: 2 },
      { kind: 'grave', x: 120, y: 500, v: 3 },
      { kind: 'grave', x: 190, y: 560, v: 1 },
      { kind: 'grave', x: 250, y: 470, v: 4 },
      { kind: 'deadtree', x: 90, y: 330, s: 1.15 },
      { kind: 'deadtree', x: 440, y: 470, s: 1 },
      { kind: 'skull', x: 120, y: 560 },
      // Gloam-lanterns hung round the coils, and the hollow's other leavings.
      { kind: 'lantern', x: 704, y: 312, s: 0.8 },
      { kind: 'lantern', x: 940, y: 520, s: 0.8 },
      { kind: 'lantern', x: 470, y: 420, s: 0.8 },
      { kind: 'lantern', x: 860, y: 160, s: 0.8 },
      { kind: 'mushrooms', x: 700, y: 455 },
      { kind: 'mushrooms', x: 990, y: 380 },
      { kind: 'skull', x: 1000, y: 540 },
      { kind: 'cart', x: 1150, y: 380, s: 0.85, flip: true },
      { kind: 'deadtree', x: 1160, y: 280, s: 1.1 },
      { kind: 'deadtree', x: 960, y: 640, s: 1.1 },
      { kind: 'deadtree', x: 1120, y: 110, s: 1.05 },
      { kind: 'reeds', x: 1130, y: 506 },
      { kind: 'reeds', x: 1260, y: 620 },
      { kind: 'lilypad', x: 1210, y: 550 },
      { kind: 'reeds', x: 50, y: 400 },
      { kind: 'lilypad', x: 100, y: 440 },
    ],
    scatter: [
      { kind: 'deadtree', count: 10, area: [0, 60, 560, 60], s: [0.9, 1.2] },
      { kind: 'deadtree', count: 8, area: [0, 260, 380, 330], s: [0.9, 1.2] },
      { kind: 'deadtree', count: 8, area: [960, 240, 320, 480], s: [0.9, 1.25] },
      { kind: 'pine', count: 5, area: [1000, 60, 280, 160], s: [0.9, 1.15] },
      { kind: 'reeds', count: 26 },
      { kind: 'mushrooms', count: 14 },
      { kind: 'bush', count: 12 },
      { kind: 'stump', count: 8 },
      { kind: 'rock', count: 10 },
      { kind: 'lilypad', count: 10 },
    ],
  },
  waves: [
    { groups: [{ enemy: 'thrall', count: 2, every: 2.4 }, { enemy: 'fenwitch', count: 2, every: 4, at: 4, path: 1 }, { enemy: 'bat', count: 3, every: 1.4, at: 9 }] },
    { groups: [{ enemy: 'lurker', count: 2, every: 3, path: 1 }, { enemy: 'fenwitch', count: 2, every: 4, at: 2 }, { enemy: 'thrall', count: 1, every: 1, at: 8 }, { enemy: 'bat', count: 2, every: 1.4, at: 10, path: 1 }] },
    { groups: [{ enemy: 'fenwitch', count: 3, every: 3.5 }, { enemy: 'thrall', count: 2, every: 1.8, at: 3, path: 1 }, { enemy: 'bat', count: 3, every: 1.4, at: 8 }] },
    { groups: [{ enemy: 'lurker', count: 3, every: 2.5, path: 1 }, { enemy: 'fenwitch', count: 3, every: 3.5, at: 2 }, { enemy: 'bat', count: 2, every: 1.2, at: 10, path: 1 }] },
    { groups: [{ enemy: 'troll', count: 1, every: 1 }, { enemy: 'fenwitch', count: 3, every: 3.5, at: 4, path: 1 }, { enemy: 'bat', count: 4, every: 1.2, at: 10 }] },
    { groups: [{ enemy: 'fenwitch', count: 4, every: 3, path: 1 }, { enemy: 'lurker', count: 3, every: 2.5, at: 2 }, { enemy: 'shade', count: 1, every: 1, at: 10 }] },
    { groups: [{ enemy: 'shade', count: 3, every: 3 }, { enemy: 'fenwitch', count: 5, every: 3, at: 2, path: 1 }, { enemy: 'lurker', count: 3, every: 3, at: 6 }, { enemy: 'bat', count: 8, every: 1, at: 10, path: 1 }] },
    { groups: [{ enemy: 'troll', count: 1, every: 1, path: 1 }, { enemy: 'fenwitch', count: 7, every: 3, at: 3 }, { enemy: 'thrall', count: 3, every: 1.8, at: 8 }] },
    {
      groups: [
        { enemy: 'fenwitch', count: 7, every: 3 },
        { enemy: 'lurker', count: 4, every: 2.5, at: 3, path: 1 },
        { enemy: 'thrall', count: 3, every: 1.8, at: 8 },
        { enemy: 'bat', count: 8, every: 0.9, at: 12, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'lurker', count: 5, every: 2.2 },
        { enemy: 'fenwitch', count: 7, every: 2.8, at: 2, path: 1 },
        { enemy: 'thrall', count: 4, every: 1.6, at: 8 },
      ],
    },
    {
      groups: [
        { enemy: 'fenwitch', count: 8, every: 2.6, path: 1 },
        { enemy: 'lurker', count: 4, every: 2.5, at: 3 },
        { enemy: 'shade', count: 4, every: 2.5, at: 6 },
        { enemy: 'bat', count: 8, every: 0.9, at: 12, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'troll', count: 1, every: 1 },
        { enemy: 'troll', count: 1, every: 1, at: 8, path: 1 },
        { enemy: 'fenwitch', count: 8, every: 2.6, at: 3, path: 1 },
        { enemy: 'bat', count: 10, every: 0.8, at: 12 },
      ],
    },
    {
      groups: [
        { enemy: 'shade', count: 4, every: 2 },
        { enemy: 'fenwitch', count: 9, every: 2.4, at: 4, path: 1 },
        { enemy: 'lurker', count: 5, every: 2.2, at: 2 },
        { enemy: 'thrall', count: 1, every: 1, at: 10, path: 1 },
        { enemy: 'bat', count: 10, every: 0.8, at: 14 },
      ],
      next: 45,
    },
    {
      groups: [
        { enemy: 'murk', count: 1, every: 1, path: 1 },
      ],
    },
  ],
  intro: [
    { who: 'hadrick', text: 'Murk’s Hollow. Two roads in, one road out, and a hag at the bottom of it. Hold the coils and nothing gets past.' },
    { who: 'murk', text: 'Visitors, my ducklings! And little Oswin, gone all grey. Morvane said you’d come sniffing after him.' },
    { who: 'oswin', text: 'So you’re the one keeping house for him. Where is he, Murk?' },
    { who: 'murk', text: 'Somewhere warm, dearie. Now sit still while Mother tidies you away.' },
    { who: 'pip', text: 'She hexes towers like her witches do, only worse! Spread your towers out so one snuff can’t blind the lot.' },
  ],
  outro: [
    { who: 'murk', text: 'Look what you’ve done to my lovely mud... No matter, dearie. The forge is already burning. Hee hee hee...' },
    { who: 'brenna', text: 'Did she just sink into the bog? On purpose? I had a whole speech.' },
    { who: 'oswin', text: 'The forge. She means Emberforge, the oldest beacon of all. We go east, through the mountains.' },
  ],
  tips: [
    'Mother Murk raises thralls as she wades and snuffs the nearest tower. Block her with soldiers so your towers can work on her.',
    'Both roads meet at the lip of the hollow and coil down through it. Towers between the bends cover two stretches at once.',
    'Shades walk through soldiers and shrug off arrows. Mages melt them.',
  ],
  newEnemies: ['murk'],
};
