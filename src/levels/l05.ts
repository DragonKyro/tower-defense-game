import type { Pt } from '@/game/path';
import type { LevelDef } from '@/game/types';

// The Sunken Abbey — the pilgrims' road (west) and the drowned road (north)
// meet at the abbey gate, then share one long road that zig-zags through the
// ruined nave, round the cloister well and out past the bell tower. Towers in
// the nave and cloister each cover two stretches.

// From the gate, one road zig-zags through the nave and cloister to the bell tower.
const ABBEY_ROAD: Pt[] = [
  [470, 330], [580, 300], [700, 280], [810, 300], [880, 365], [850, 450], [740, 480], [620, 490], [540, 535],
  [565, 620], [690, 650], [830, 640], [950, 600], [1060, 545], [1170, 500], [1330, 480],
];

export const L05: LevelDef = {
  id: 'l05',
  index: 5,
  name: 'The Sunken Abbey',
  subtitle: 'The dead walk',
  biome: 'ruins',
  map: [0.52, 0.8],
  gold: 500,
  lives: 20,
  maxTier: 4,
  paths: [
    {
      // Pilgrims' road, in from the west.
      points: [
        [-40, 300], [100, 290], [200, 240], [310, 250], [390, 300],
        ...ABBEY_ROAD,
      ],
    },
    {
      // Drowned road, down from the flooded north fields.
      points: [
        [420, -40], [430, 60], [380, 150], [400, 240],
        ...ABBEY_ROAD,
      ],
    },
  ],
  spots: [
    [620, 385], [760, 385], [680, 565], [840, 555], [440, 430], [530, 200], [300, 160], [960, 330],
    [960, 480], [450, 620], [1100, 420], [1170, 600], [700, 185],
  ],
  hero: [520, 345],
  terrain: {
    pools: [
      // The flooded north fields the drowned road wades out of.
      { points: [[30, 100], [170, 85], [235, 125], [200, 185], [100, 200], [30, 170]] },
      { points: [[520, -20], [900, -20], [880, 58], [780, 98], [640, 108], [540, 78]] },
      { points: [[940, -20], [1300, -20], [1300, 190], [1210, 220], [1120, 180], [1030, 150], [960, 90]] },
      // The west mere below the pilgrims' road.
      { points: [[20, 350], [130, 345], [200, 380], [190, 440], [110, 462], [30, 430]] },
      // The drowned crypts under the last stretch.
      { points: [[520, 702], [700, 698], [880, 696], [910, 745], [510, 745]] },
      // Floodwater by the bell tower.
      { points: [[990, 650], [1100, 622], [1200, 660], [1225, 745], [980, 745]] },
    ],
    decor: [
      // The nave: two rows of broken columns with towers standing between them.
      { kind: 'pillar', x: 575, y: 350 },
      { kind: 'pillar', x: 690, y: 336 },
      { kind: 'pillar', x: 800, y: 346, s: 0.9 },
      { kind: 'pillar', x: 572, y: 436, s: 0.9 },
      { kind: 'pillar', x: 690, y: 436 },
      { kind: 'ruin', x: 536, y: 406, s: 0.9 },
      { kind: 'lantern', x: 690, y: 386 },
      // The gate where the two roads meet.
      { kind: 'pillar', x: 470, y: 386, s: 1.1 },
      { kind: 'lantern', x: 430, y: 268 },
      // The cloister and its well.
      { kind: 'well', x: 760, y: 566, s: 0.9 },
      { kind: 'grave', x: 618, y: 548, s: 0.8 },
      { kind: 'grave', x: 900, y: 548, s: 0.8 },
      // The bell tower and its beacon, guttering, at the far end.
      { kind: 'beacon', x: 1236, y: 380, s: 1.1 },
      { kind: 'ruin', x: 1262, y: 300, s: 1 },
      { kind: 'pillar', x: 1180, y: 330, s: 0.9 },
      { kind: 'lantern', x: 1200, y: 440 },
      // The monks' graveyard (they did not stay in it).
      { kind: 'grave', x: 232, y: 482 },
      { kind: 'grave', x: 286, y: 500, s: 0.9 },
      { kind: 'grave', x: 340, y: 522 },
      { kind: 'grave', x: 250, y: 546, s: 0.85 },
      { kind: 'grave', x: 310, y: 566, s: 0.9 },
      { kind: 'grave', x: 205, y: 590 },
      { kind: 'skull', x: 362, y: 580, s: 0.8 },
      { kind: 'deadtree', x: 170, y: 520, s: 1.1 },
      // The crypt mouth by the drowned water.
      { kind: 'ruin', x: 440, y: 700, s: 0.9, flip: true },
      { kind: 'skull', x: 495, y: 690, s: 0.7 },
      // Lanterns along the old roads, mostly snuffed.
      { kind: 'lantern', x: 140, y: 255 },
      { kind: 'lantern', x: 350, y: 110 },
      { kind: 'lantern', x: 915, y: 430 },
      { kind: 'lantern', x: 590, y: 660 },
      { kind: 'lantern', x: 1000, y: 610 },
      // Odds and ends.
      { kind: 'deadtree', x: 120, y: 60, s: 1 },
      { kind: 'deadtree', x: 880, y: 230, s: 1, flip: true },
      { kind: 'deadtree', x: 1040, y: 360, s: 0.9 },
      { kind: 'deadtree', x: 1080, y: 690, s: 1 },
      { kind: 'reeds', x: 235, y: 160 },
      { kind: 'reeds', x: 200, y: 400 },
      { kind: 'reeds', x: 880, y: 70 },
      { kind: 'reeds', x: 1030, y: 160 },
      { kind: 'reeds', x: 510, y: 700 },
      { kind: 'reeds', x: 990, y: 660 },
      { kind: 'lilypad', x: 110, y: 140 },
      { kind: 'lilypad', x: 700, y: 50 },
      { kind: 'lilypad', x: 1150, y: 90 },
      { kind: 'lilypad', x: 100, y: 400 },
      { kind: 'lilypad', x: 700, y: 725 },
      { kind: 'lilypad', x: 1120, y: 700 },
      { kind: 'mushrooms', x: 380, y: 360 },
      { kind: 'mushrooms', x: 1010, y: 470 },
    ],
    scatter: [
      { kind: 'deadtree', count: 6, s: [0.8, 1.1] },
      { kind: 'pillar', count: 3, s: [0.7, 0.9] },
      { kind: 'grave', count: 5, s: [0.8, 1] },
      { kind: 'bush', count: 10 },
      { kind: 'mushrooms', count: 10 },
      { kind: 'rock', count: 12 },
      { kind: 'reeds', count: 10 },
    ],
  },
  waves: [
    // Thralls first, a few on each road.
    { groups: [{ enemy: 'thrall', count: 3, every: 2.5 }, { enemy: 'thrall', count: 2, every: 3, at: 8, path: 1 }] },
    { groups: [{ enemy: 'thrall', count: 4, every: 2.2, path: 1 }, { enemy: 'lurker', count: 1, every: 1, at: 4 }] },
    {
      groups: [
        { enemy: 'thrall', count: 4, every: 2 },
        { enemy: 'lurker', count: 2, every: 4, at: 4, path: 1 },
        { enemy: 'bat', count: 3, every: 2, at: 8, path: 1 },
      ],
    },
    {
      // The first fen witch, crooning at the back.
      groups: [
        { enemy: 'thrall', count: 5, every: 1.8 },
        { enemy: 'fenwitch', count: 1, every: 1, at: 10 },
        { enemy: 'thrall', count: 3, every: 2.2, at: 4, path: 1 },
      ],
      next: 24,
    },
    {
      // Shades: two, up the drowned road, with nothing to hide behind.
      groups: [
        { enemy: 'shade', count: 2, every: 6, path: 1 },
        { enemy: 'thrall', count: 4, every: 2, at: 14 },
      ],
    },
    {
      groups: [
        { enemy: 'troll', count: 1, every: 1 },
        { enemy: 'thrall', count: 5, every: 1.8, at: 4, path: 1 },
        { enemy: 'bat', count: 4, every: 1.5, at: 12 },
        { enemy: 'fenwitch', count: 1, every: 1, at: 16, path: 1 },
      ],
      next: 26,
    },
    {
      groups: [
        { enemy: 'shade', count: 2, every: 6 },
        { enemy: 'thrall', count: 6, every: 1.6, at: 4, path: 1 },
        { enemy: 'lurker', count: 2, every: 3, at: 10 },
        { enemy: 'fenwitch', count: 1, every: 1, at: 16 },
      ],
      next: 24,
    },
    {
      groups: [
        { enemy: 'troll', count: 1, every: 1, path: 1 },
        { enemy: 'thrall', count: 7, every: 1.4 },
        { enemy: 'shade', count: 2, every: 5, at: 14, path: 1 },
        { enemy: 'fenwitch', count: 1, every: 1, at: 18 },
      ],
      next: 26,
    },
    {
      groups: [
        { enemy: 'thrall', count: 8, every: 1.2 },
        { enemy: 'shade', count: 3, every: 4, at: 6, path: 1 },
        { enemy: 'lurker', count: 3, every: 3, at: 12 },
        { enemy: 'fenwitch', count: 2, every: 10, at: 18 },
        { enemy: 'bat', count: 6, every: 1, at: 28, path: 1 },
      ],
      next: 28,
    },
    {
      // The whole drowned congregation.
      groups: [
        { enemy: 'troll', count: 1, every: 1 },
        { enemy: 'troll', count: 1, every: 1, at: 16, path: 1 },
        { enemy: 'thrall', count: 8, every: 1.2, at: 4 },
        { enemy: 'thrall', count: 6, every: 1.4, at: 8, path: 1 },
        { enemy: 'shade', count: 3, every: 4, at: 14 },
        { enemy: 'fenwitch', count: 2, every: 10, at: 20, path: 1 },
        { enemy: 'bat', count: 6, every: 1, at: 30, path: 1 },
      ],
    },
  ],
  intro: [
    { who: 'hadrick', text: 'The Sunken Abbey. The monks drowned three hundred years ago. Seems nobody told them to stay down.' },
    { who: 'pip', text: 'Thralls get back up once after you knock them flat! And fen witches croon at your towers until they go dark. Get the witches first!' },
    { who: 'wren', text: 'Shades too. Swords go straight through them. Pudding won’t even look at them.' },
    { who: 'oswin', text: 'Mind the gate where the two roads meet, Warden. Hold it, and the rest of the abbey holds with it.' },
    { who: 'brenna', text: 'Skeletons that get back up? Lovely. Twice the punching.' },
  ],
  outro: [
    { who: 'pip', text: 'Mr Embermane, that seal on Grubnak’s lantern. You know whose it is, don’t you?' },
    { who: 'oswin', text: 'Morvane’s. My best student, and the Royal Lamplighter. Every knot in this Gloam, I taught him.' },
    { who: 'hadrick', text: 'Then we know who we’re walking toward. Get some sleep, Keeper. That’s an order.' },
  ],
  tips: [
    'Thralls get back up once. Splash damage catches them twice.',
    'Fen witches snuff the nearest tower for a few seconds. Kill them early.',
    'Shades walk through soldiers and shrug off arrows. Mages hurt them.',
  ],
  newEnemies: ['thrall', 'fenwitch', 'shade'],
};
