import type { LevelDef } from '@/game/types';

// Fenmarsh Causeway — one long causeway over black water. It runs along the
// north meres, then folds back on itself twice in the middle (the knot), where
// towers on the hummocks cover two stretches at once. The fen beacon waits on
// its isle at the far end, nursed by an old man with a staff.
export const L04: LevelDef = {
  id: 'l04',
  index: 4,
  name: 'Fenmarsh Causeway',
  subtitle: 'The last ember',
  biome: 'marsh',
  map: [0.42, 0.72],
  gold: 500,
  lives: 20,
  maxTier: 4,
  paths: [
    {
      points: [
        [-40, 170], [120, 180], [300, 160], [480, 190], [650, 180], [770, 225], [790, 310], [690, 365], [520, 370],
        [390, 410], [390, 505], [520, 550], [700, 545], [880, 505], [1020, 410], [1150, 345], [1330, 335],
      ],
    },
  ],
  spots: [
    [450, 275], [610, 270], [520, 460], [680, 460], [700, 90], [860, 300], [300, 460], [940, 595],
    [1100, 480], [1110, 250], [1240, 440],
  ],
  hero: [600, 410],
  terrain: {
    pools: [
      // North water along the first stretch of causeway.
      { points: [[130, -20], [620, -20], [600, 58], [520, 108], [400, 104], [290, 112], [180, 102], [120, 52]] },
      // North-east water around the beacon isle.
      { points: [[800, -20], [1300, -20], [1300, 190], [1250, 200], [1180, 175], [1080, 150], [960, 132], [850, 88]] },
      // The west mere, beyond the causeway's hairpin.
      { points: [[-20, 250], [120, 240], [222, 282], [232, 362], [192, 452], [212, 556], [120, 600], [-20, 600]] },
      // A black pool cupped inside the knot.
      { points: [[250, 225], [350, 215], [385, 290], [340, 345], [255, 335], [225, 280]] },
      // The drowned hollow between the bends.
      { points: [[765, 420], [840, 392], [905, 420], [885, 470], [805, 482]] },
      // The Long Water south of the last stretch.
      { points: [[395, 625], [520, 612], [660, 608], [780, 602], [862, 640], [842, 745], [390, 745]] },
      // South-east reed water.
      { points: [[1005, 625], [1080, 570], [1180, 552], [1300, 572], [1300, 745], [1000, 745]] },
    ],
    rivers: [
      // Channels slipping under the causeway between the meres.
      { points: [[338, 95], [334, 165], [318, 232]], width: 30 },
      { points: [[812, 470], [792, 540], [772, 615]], width: 30 },
    ],
    decor: [
      // The fen beacon on its isle at the end of the road, and Oswin's camp.
      { kind: 'beacon', x: 1215, y: 255, s: 1.1 },
      { kind: 'campfire', x: 1168, y: 282, s: 0.8 },
      { kind: 'tent', x: 1268, y: 268, s: 0.8, flip: true },
      { kind: 'lantern', x: 1160, y: 238 },
      // Bridges where the channels pass under the causeway.
      { kind: 'bridge', x: 334, y: 166, r: 0.12, s: 0.85 },
      { kind: 'bridge', x: 792, y: 528, r: -0.22, s: 0.85 },
      // Old causeway lanterns, mostly snuffed.
      { kind: 'lantern', x: 120, y: 214 },
      { kind: 'lantern', x: 480, y: 154 },
      { kind: 'lantern', x: 742, y: 262 },
      { kind: 'lantern', x: 430, y: 412 },
      { kind: 'lantern', x: 620, y: 512 },
      { kind: 'lantern', x: 1000, y: 380 },
      // A drowned shrine and what the fen has swallowed.
      { kind: 'ruin', x: 1010, y: 230, s: 0.8 },
      { kind: 'pillar', x: 960, y: 210, s: 0.8 },
      { kind: 'pillar', x: 1050, y: 300, s: 0.7 },
      { kind: 'cart', x: 560, y: 660, s: 0.8, r: 0.35 },
      { kind: 'crate', x: 620, y: 650, s: 0.7 },
      { kind: 'grave', x: 250, y: 400 },
      { kind: 'grave', x: 280, y: 380, s: 0.9 },
      { kind: 'skull', x: 900, y: 560, s: 0.8 },
      { kind: 'deadtree', x: 560, y: 260, s: 0.9 },
      { kind: 'deadtree', x: 960, y: 520, s: 1 },
      { kind: 'deadtree', x: 840, y: 180, s: 1, flip: true },
      { kind: 'deadtree', x: 300, y: 560, s: 1.1 },
      { kind: 'deadtree', x: 1180, y: 420, s: 0.9 },
      // Water dressing.
      { kind: 'lilypad', x: 300, y: 40 },
      { kind: 'lilypad', x: 470, y: 70 },
      { kind: 'lilypad', x: 1000, y: 60 },
      { kind: 'lilypad', x: 1180, y: 110 },
      { kind: 'lilypad', x: 90, y: 420 },
      { kind: 'lilypad', x: 300, y: 280 },
      { kind: 'lilypad', x: 600, y: 680 },
      { kind: 'lilypad', x: 1150, y: 650 },
      { kind: 'reeds', x: 230, y: 112 },
      { kind: 'reeds', x: 210, y: 300 },
      { kind: 'reeds', x: 232, y: 512 },
      { kind: 'reeds', x: 385, y: 325 },
      { kind: 'reeds', x: 900, y: 445 },
      { kind: 'reeds', x: 860, y: 628 },
      { kind: 'reeds', x: 1015, y: 615 },
      { kind: 'reeds', x: 1270, y: 200 },
      { kind: 'reeds', x: 870, y: 100 },
      { kind: 'mushrooms', x: 530, y: 330 },
      { kind: 'mushrooms', x: 1060, y: 520 },
    ],
    scatter: [
      { kind: 'reeds', count: 26 },
      { kind: 'deadtree', count: 6, s: [0.8, 1.1] },
      { kind: 'mushrooms', count: 10 },
      { kind: 'bush', count: 10 },
      { kind: 'rock', count: 8 },
      { kind: 'stump', count: 5 },
    ],
  },
  waves: [
    // Lurkers first: slow, chunky, easy to read. A few bats behind them.
    { groups: [{ enemy: 'lurker', count: 2, every: 5 }, { enemy: 'bat', count: 3, every: 2, at: 10 }] },
    { groups: [{ enemy: 'lurker', count: 3, every: 4 }, { enemy: 'bat', count: 4, every: 1.8, at: 8 }] },
    { groups: [{ enemy: 'bat', count: 6, every: 1.5 }, { enemy: 'lurker', count: 4, every: 3, at: 6 }] },
    { groups: [{ enemy: 'lurker', count: 5, every: 2.6 }, { enemy: 'bat', count: 6, every: 1.3, at: 5 }] },
    {
      // The first troll, out in front where everyone can see it.
      groups: [
        { enemy: 'troll', count: 1, every: 1 },
        { enemy: 'bat', count: 8, every: 1.2, at: 10 },
        { enemy: 'lurker', count: 4, every: 2.6, at: 24 },
      ],
    },
    { groups: [{ enemy: 'lurker', count: 6, every: 2.2 }, { enemy: 'bat', count: 8, every: 1, at: 6 }] },
    {
      groups: [
        { enemy: 'bat', count: 6, every: 1 },
        { enemy: 'lurker', count: 5, every: 2.2, at: 2 },
        { enemy: 'troll', count: 1, every: 1, at: 16 },
        { enemy: 'bat', count: 6, every: 1, at: 30 },
      ],
    },
    {
      groups: [
        { enemy: 'troll', count: 2, every: 14 },
        { enemy: 'bat', count: 8, every: 0.9, at: 8 },
        { enemy: 'lurker', count: 6, every: 2.2, at: 30 },
      ],
      next: 26,
    },
    {
      groups: [
        { enemy: 'lurker', count: 7, every: 2 },
        { enemy: 'bat', count: 12, every: 0.7, at: 4 },
        { enemy: 'troll', count: 2, every: 14, at: 20 },
        { enemy: 'bat', count: 8, every: 0.7, at: 40 },
      ],
      next: 26,
    },
    {
      // The fen empties itself at the beacon.
      groups: [
        { enemy: 'troll', count: 3, every: 11 },
        { enemy: 'bat', count: 14, every: 0.7, at: 6 },
        { enemy: 'lurker', count: 8, every: 1.8, at: 20 },
        { enemy: 'bat', count: 10, every: 0.7, at: 36 },
        { enemy: 'lurker', count: 4, every: 2, at: 44 },
      ],
    },
  ],
  intro: [
    { who: 'hadrick', text: 'Fenmarsh Causeway. One road across the black water, and the fen beacon at the far end of it.' },
    { who: 'pip', text: 'It’s barely glowing! Someone out there is keeping the last ember alive.' },
    { who: 'pip', text: 'Duskwings fly, so only archers and mages can hit them. Lurkers spit at soldiers, and trolls heal unless you hit them hard!' },
    { who: 'wren', text: 'Pudding hates bats. Pudding hates most things, but especially bats.' },
    { who: 'brenna', text: 'And I hate wet boots. Let’s keep this quick.' },
  ],
  outro: [
    { who: 'oswin', text: 'Bless you, Warden. Oswin Embermane, last Keeper of the Beacon Flame. I have been cupping this ember for three days.' },
    { who: 'oswin', text: 'This Gloam was woven, not spilled. I know these knots. I taught them to...' },
    { who: 'pip', text: 'He’s gone all quiet. But he’s packed his staff, so I think he’s coming with us.' },
  ],
  tips: [
    'Duskwings fly over soldiers. Only archers and mages can hit them.',
    'Moss trolls knit their wounds shut. Mass your damage where they walk.',
    'The causeway folds back on itself in the middle. Towers in the knot cover it twice.',
  ],
  newEnemies: ['bat', 'lurker', 'troll'],
};
