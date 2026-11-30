import type { Pt } from '@/game/path';
import type { LevelDef } from '@/game/types';

// Gnashfang Warren — the Act I boss. Two cave mouths in the east heights (one
// north, one east) join above the quarry; the shared road then loops round a
// knoll and drops south to the hill-fort. The junction and the loop are the
// kill zones, and Grubnak has to walk through both.

// Both tunnels join above the quarry and share the loop down to the hill-fort.
const QUARRY_ROAD: Pt[] = [
  [1010, 300], [930, 380], [810, 410], [700, 370], [630, 280], [540, 215], [430, 225], [365, 310], [395, 415],
  [500, 465], [620, 500], [700, 580], [660, 660], [600, 760],
];

export const L03: LevelDef = {
  id: 'l03',
  index: 3,
  name: 'Gnashfang Warren',
  subtitle: 'The Goblin King',
  biome: 'hills',
  map: [0.28, 0.3],
  gold: 450,
  lives: 20,
  maxTier: 4,
  paths: [
    {
      // North cave.
      points: [
        [860, -40], [850, 50], [900, 140], [990, 210],
        ...QUARRY_ROAD,
      ],
    },
    {
      // East cave.
      points: [
        [1320, 420], [1220, 400], [1120, 340],
        ...QUARRY_ROAD,
      ],
    },
  ],
  spots: [
    [800, 310], [910, 270], [770, 110], [1100, 240], [1120, 450], [860, 500], [500, 300], [480, 120], [270, 300], [460, 540], [560, 380], [740, 480], [600, 600], [790, 570],
  ],
  hero: [760, 440],
  terrain: {
    plateaus: [
      // The east heights over both cave mouths: Grubnak's warren.
      { points: [[915, -20], [1300, -20], [1300, 330], [1225, 335], [1140, 278], [1062, 222], [990, 138], [935, 72]] },
      // A shoulder of rock west of the north cave.
      { points: [[690, -20], [810, -20], [806, 28], [768, 52], [718, 48], [688, 18]] },
      // The north-west ridge.
      { points: [[282, 82], [470, 62], [522, 108], [474, 158], [340, 166], [282, 130]] },
    ],
    decor: [
      // The Realmguard hill-fort and its beacon at the foot of the hills.
      { kind: 'castle', x: 880, y: 680, s: 0.9 },
      { kind: 'beacon', x: 478, y: 708, s: 1.05 },
      { kind: 'banner', x: 560, y: 690 },
      { kind: 'banner', x: 740, y: 700, flip: true },
      // The tower-wrights' camp: tents, a wagon and a great many crates.
      { kind: 'tent', x: 150, y: 420 },
      { kind: 'tent', x: 215, y: 480, flip: true },
      { kind: 'campfire', x: 190, y: 440 },
      { kind: 'cart', x: 270, y: 530, s: 0.9 },
      { kind: 'crate', x: 300, y: 555, s: 0.8 },
      { kind: 'crate', x: 240, y: 560, s: 0.7 },
      { kind: 'crate', x: 120, y: 470, s: 0.75 },
      { kind: 'banner', x: 90, y: 400 },
      // The north cave mouth.
      { kind: 'boulder', x: 790, y: 40, s: 1.1 },
      { kind: 'boulder', x: 935, y: 40, s: 1.2 },
      { kind: 'skull', x: 905, y: 95, s: 0.8 },
      { kind: 'skull', x: 965, y: 125, s: 0.9 },
      // The east cave mouth.
      { kind: 'boulder', x: 1250, y: 345, s: 1.1 },
      { kind: 'crate', x: 1262, y: 480, s: 0.8 },
      { kind: 'skull', x: 1200, y: 460, s: 0.8 },
      // Grubnak's camp up on the heights.
      { kind: 'tent', x: 1140, y: 150, flip: true },
      { kind: 'tent', x: 1225, y: 225 },
      { kind: 'campfire', x: 1180, y: 195, s: 1.2 },
      { kind: 'skull', x: 1100, y: 170 },
      { kind: 'skull', x: 1250, y: 150, s: 0.8 },
      { kind: 'crate', x: 1060, y: 110, s: 0.8 },
      { kind: 'crate', x: 1260, y: 280, s: 0.7 },
      { kind: 'campfire', x: 1020, y: 70 },
      { kind: 'crate', x: 1200, y: 100, s: 0.8 },
      // Quarry workings inside the loop and below the east road.
      { kind: 'rock', x: 520, y: 345 },
      { kind: 'crystal', x: 450, y: 330, s: 0.8 },
      { kind: 'boulder', x: 470, y: 380, s: 0.9 },
      { kind: 'cart', x: 1000, y: 560, s: 0.9, flip: true },
      { kind: 'crate', x: 1040, y: 590, s: 0.8 },
      { kind: 'crate', x: 1015, y: 610, s: 0.7 },
      { kind: 'crystal', x: 1180, y: 600, s: 0.9 },
      { kind: 'crystal', x: 1210, y: 580, s: 0.7 },
      { kind: 'boulder', x: 1150, y: 660, s: 1.2 },
      { kind: 'crystal', x: 420, y: 110, s: 0.8 },
      { kind: 'boulder', x: 360, y: 120, s: 1.1 },
      { kind: 'lantern', x: 850, y: 580 },
      { kind: 'campfire', x: 640, y: 160, s: 0.8 },
    ],
    scatter: [
      { kind: 'pine', count: 10, area: [0, 0, 680, 70], s: [0.9, 1.2] },
      { kind: 'pine', count: 8, area: [0, 120, 260, 380], s: [0.9, 1.25] },
      { kind: 'pine', count: 8, area: [900, 600, 1280, 720], s: [0.9, 1.25] },
      { kind: 'birch', count: 5, area: [560, 60, 760, 200], s: [0.8, 1] },
      { kind: 'rock', count: 22 },
      { kind: 'boulder', count: 5 },
      { kind: 'bush', count: 14 },
      { kind: 'stump', count: 6 },
      { kind: 'flowers', count: 10 },
      { kind: 'mushrooms', count: 4 },
    ],
  },
  waves: [
    { groups: [{ enemy: 'gnasher', count: 10, every: 1 }, { enemy: 'gnasher', count: 8, every: 1, at: 5, path: 1 }] },
    { groups: [{ enemy: 'raider', count: 4, every: 2.2, path: 1 }, { enemy: 'gnasher', count: 12, every: 0.8, at: 2 }] },
    {
      groups: [
        { enemy: 'hound', count: 6, every: 1.3 },
        { enemy: 'gnasher', count: 12, every: 0.7, at: 3, path: 1 },
        { enemy: 'raider', count: 3, every: 2.5, at: 8 },
      ],
    },
    {
      // Ironhides: two, with an escort.
      groups: [
        { enemy: 'ironhide', count: 2, every: 6, path: 1 },
        { enemy: 'gnasher', count: 12, every: 0.8, at: 3, path: 1 },
        { enemy: 'raider', count: 3, every: 2.4, at: 2 },
      ],
    },
    {
      groups: [
        { enemy: 'gnasher', count: 16, every: 0.6 },
        { enemy: 'hexer', count: 2, every: 5, at: 6 },
        { enemy: 'ironhide', count: 2, every: 5, at: 10 },
        { enemy: 'hound', count: 5, every: 1.3, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'raider', count: 8, every: 1.5, path: 1 },
        { enemy: 'hexer', count: 2, every: 5, at: 6, path: 1 },
        { enemy: 'gnasher', count: 18, every: 0.55 },
        { enemy: 'ironhide', count: 2, every: 5, at: 12 },
      ],
    },
    {
      // Wolf packs from both caves.
      groups: [
        { enemy: 'hound', count: 8, every: 1 },
        { enemy: 'raider', count: 4, every: 2, at: 8 },
        { enemy: 'hound', count: 6, every: 1, at: 6, path: 1 },
        { enemy: 'ironhide', count: 2, every: 4, at: 10, path: 1 },
        { enemy: 'gnasher', count: 14, every: 0.6, at: 12, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'ironhide', count: 2, every: 5 },
        { enemy: 'hexer', count: 2, every: 5, at: 4 },
        { enemy: 'raider', count: 8, every: 1.4, path: 1 },
        { enemy: 'gnasher', count: 20, every: 0.5, at: 8, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'gnasher', count: 20, every: 0.5 },
        { enemy: 'raider', count: 8, every: 1.5, path: 1 },
        { enemy: 'hexer', count: 2, every: 6, at: 6, path: 1 },
        { enemy: 'ironhide', count: 2, every: 5, at: 8, path: 1 },
        { enemy: 'hound', count: 6, every: 1, at: 15 },
      ],
    },
    {
      groups: [
        { enemy: 'raider', count: 10, every: 1.4 },
        { enemy: 'ironhide', count: 3, every: 4, at: 6 },
        { enemy: 'hexer', count: 2, every: 6, at: 4, path: 1 },
        { enemy: 'gnasher', count: 20, every: 0.5, path: 1 },
        { enemy: 'hound', count: 8, every: 1, at: 14 },
      ],
    },
    {
      groups: [
        { enemy: 'gnasher', count: 20, every: 0.5 },
        { enemy: 'gnasher', count: 14, every: 0.55, at: 6, path: 1 },
        { enemy: 'raider', count: 8, every: 1.4, at: 4 },
        { enemy: 'ironhide', count: 4, every: 3.5, at: 10, path: 1 },
        { enemy: 'hexer', count: 2, every: 5, at: 8 },
        { enemy: 'hound', count: 6, every: 1, at: 18, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'raider', count: 8, every: 1.5, path: 1 },
        { enemy: 'hexer', count: 2, every: 6, at: 6, path: 1 },
        { enemy: 'gnasher', count: 18, every: 0.5 },
        { enemy: 'ironhide', count: 3, every: 4, at: 8 },
        { enemy: 'hound', count: 6, every: 1, at: 14 },
      ],
    },
    {
      groups: [
        { enemy: 'hound', count: 10, every: 0.8, path: 1 },
        { enemy: 'ironhide', count: 5, every: 3, at: 4 },
        { enemy: 'raider', count: 10, every: 1.3, at: 6, path: 1 },
        { enemy: 'hexer', count: 3, every: 5, at: 10 },
        { enemy: 'gnasher', count: 24, every: 0.45, at: 12 },
      ],
      next: 30,
    },
    {
      // Grubnak rides out on Mildred; his guard follows him out of the caves.
      groups: [
        { enemy: 'grubnak', count: 1, every: 1 },
        { enemy: 'gnasher', count: 12, every: 0.7, at: 4, path: 1 },
        { enemy: 'raider', count: 8, every: 1.5, at: 12 },
        { enemy: 'hound', count: 10, every: 0.9, at: 18, path: 1 },
        { enemy: 'ironhide', count: 3, every: 4, at: 24 },
      ],
    },
  ],
  intro: [
    { who: 'hadrick', text: 'The Gnashfang Warren. Two cave mouths, and a goblin behind every rock.' },
    { who: 'grubnak', text: 'WE are Grubnak, King of the Gnashfang! The Unlit One has promised Us every farm in the west!' },
    { who: 'wren', text: 'There’s the crown. Told you.' },
    { who: 'pip', text: 'Good news: the tower-wrights made it! Upgrade a tier-3 tower and pick a specialist. Bad news: ironhides. Arrows bounce right off them.' },
    { who: 'brenna', text: 'Specialists, goblin royalty and a war-boar. Best day of my life.' },
  ],
  outro: [
    { who: 'grubnak', text: 'This is not over! Mildred, RUN! We are retreating with enormous dignity!' },
    { who: 'pip', text: 'He dropped his lantern. It’s snuffed... and it has the Lamplighters’ seal on it. Our seal.' },
    { who: 'hadrick', text: 'Then someone on the inside lit his way. That’s worse than goblins.' },
  ],
  tips: [
    'Specialisations unlock here: upgrade a tier-3 tower to choose one of four.',
    'Ironhides shrug off arrows. Mages and bombards crack them open.',
    'Grubnak whistles up goblins as he walks. Keep splash towers on his road.',
  ],
  newEnemies: ['ironhide', 'grubnak'],
};
