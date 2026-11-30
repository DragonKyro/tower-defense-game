import type { Pt } from '@/game/path';
import type { LevelDef } from '@/game/types';

// Thistledown Farms — two farm lanes (west and south) meet at the old mill,
// then one road winds east past the orchard to the farm beacon. Towers in the
// fork by the mill cover both lanes.

// Both lanes share the road from the mill yard to the beacon.
const MILL_ROAD: Pt[] = [
  [690, 400], [800, 420], [890, 490], [990, 520], [1080, 470], [1120, 370], [1180, 290], [1330, 270],
];

export const L02: LevelDef = {
  id: 'l02',
  index: 2,
  name: 'Thistledown Farms',
  subtitle: 'Where the lanes meet',
  biome: 'farm',
  map: [0.2, 0.42],
  gold: 360,
  lives: 20,
  maxTier: 3,
  paths: [
    {
      // West lane: in past the hayfields, over the ridge, down to the mill.
      points: [
        [-40, 236], [90, 240], [200, 200], [300, 150], [410, 140], [500, 190], [540, 280], [600, 360],
        ...MILL_ROAD,
      ],
    },
    {
      // South lane: up from the orchards, round the duck pond, into the mill yard.
      points: [
        [600, 760], [590, 660], [520, 610], [440, 560], [430, 480], [520, 450], [610, 440],
        ...MILL_ROAD,
      ],
    },
  ],
  spots: [
    [200, 290], [320, 240], [445, 245], [660, 300], [500, 360], [530, 530],
    [700, 500], [880, 390], [1000, 420], [990, 620], [1190, 400], [1050, 300],
  ],
  hero: [720, 440],
  terrain: {
    pools: [{ points: [[250, 440], [310, 400], [370, 430], [370, 500], [310, 530], [250, 500]] }],
    decor: [
      // The old mill in the fork, and the farm beacon by the homestead.
      { kind: 'windmill', x: 362, y: 385, s: 1.05 },
      { kind: 'beacon', x: 1228, y: 196, s: 1.1 },
      { kind: 'house', x: 1120, y: 140, s: 0.9 },
      { kind: 'barn', x: 960, y: 140, s: 1 },
      { kind: 'well', x: 1040, y: 180, s: 0.85 },
      { kind: 'haystack', x: 880, y: 160, s: 0.9 },
      { kind: 'haystack', x: 840, y: 200, s: 0.7 },
      { kind: 'fence', x: 860, y: 250, r: 0.05 },
      { kind: 'fence', x: 912, y: 254, r: 0.05 },
      { kind: 'fence', x: 964, y: 258, r: 0.05 },
      // Burning hayfields the goblins have already visited.
      { kind: 'haystack', x: 150, y: 120, s: 0.9 },
      { kind: 'campfire', x: 170, y: 132, s: 1.1 },
      { kind: 'haystack', x: 90, y: 360, s: 0.8 },
      { kind: 'haystack', x: 140, y: 400, s: 0.9 },
      { kind: 'campfire', x: 155, y: 410 },
      { kind: 'cart', x: 900, y: 205, s: 0.9, flip: true },
      { kind: 'crate', x: 440, y: 400, s: 0.8 },
      { kind: 'fence', x: 80, y: 310, r: -0.05 },
      { kind: 'fence', x: 132, y: 308, r: -0.05 },
      { kind: 'house', x: 640, y: 160, s: 0.85 },
      { kind: 'campfire', x: 676, y: 178, s: 0.9 },
      { kind: 'fence', x: 590, y: 220, r: 0.4 },
      // The duck pond.
      { kind: 'reeds', x: 252, y: 432 },
      { kind: 'reeds', x: 362, y: 500 },
      { kind: 'lilypad', x: 300, y: 450 },
      { kind: 'lilypad', x: 330, y: 480 },
      // The orchard rows by the south lane.
      { kind: 'oak', x: 760, y: 610, s: 0.85, v: 1 },
      { kind: 'oak', x: 830, y: 620, s: 0.85, v: 2 },
      { kind: 'oak', x: 900, y: 630, s: 0.85, v: 3 },
      { kind: 'oak', x: 770, y: 680, s: 0.85, v: 4 },
      { kind: 'oak', x: 840, y: 690, s: 0.85, v: 5 },
      { kind: 'oak', x: 910, y: 700, s: 0.85, v: 6 },
      { kind: 'oak', x: 1080, y: 600, s: 0.85, v: 7 },
      { kind: 'oak', x: 1150, y: 610, s: 0.85, v: 8 },
      { kind: 'oak', x: 1220, y: 620, s: 0.85, v: 9 },
      { kind: 'oak', x: 1090, y: 680, s: 0.85, v: 10 },
      { kind: 'oak', x: 1160, y: 690, s: 0.85, v: 11 },
      { kind: 'oak', x: 1230, y: 695, s: 0.85, v: 12 },
      { kind: 'crate', x: 1010, y: 690, s: 0.8 },
      // A Realmguard banner at the west lane, and goblin leavings.
      { kind: 'banner', x: 40, y: 170, flip: true },
      { kind: 'skull', x: 470, y: 640, s: 0.7 },
    ],
    scatter: [
      { kind: 'flowers', count: 36 },
      { kind: 'bush', count: 18 },
      { kind: 'haystack', count: 4, area: [700, 60, 1100, 220], s: [0.6, 0.8] },
      { kind: 'oak', count: 8, area: [0, 520, 280, 720], s: [0.9, 1.2] },
      { kind: 'birch', count: 6, area: [420, 0, 1100, 110], s: [0.8, 1.05] },
      { kind: 'rock', count: 10 },
      { kind: 'mushrooms', count: 5 },
    ],
  },
  waves: [
    { groups: [{ enemy: 'gnasher', count: 8, every: 1.1 }, { enemy: 'gnasher', count: 6, every: 1.2, at: 6, path: 1 }] },
    { groups: [{ enemy: 'gnasher', count: 12, every: 0.9, path: 1 }, { enemy: 'raider', count: 3, every: 3, at: 4 }] },
    {
      groups: [
        { enemy: 'raider', count: 4, every: 2.2 },
        { enemy: 'gnasher', count: 12, every: 0.8, at: 2 },
        { enemy: 'gnasher', count: 8, every: 0.9, at: 8, path: 1 },
      ],
    },
    {
      // Hexers arrive: two, well apart, behind a goblin screen.
      groups: [
        { enemy: 'gnasher', count: 12, every: 0.8 },
        { enemy: 'hexer', count: 2, every: 6, at: 4 },
        { enemy: 'raider', count: 3, every: 2.5, at: 6, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'hound', count: 6, every: 1.4, path: 1 },
        { enemy: 'gnasher', count: 12, every: 0.7, at: 3, path: 1 },
        { enemy: 'hexer', count: 1, every: 1, at: 8, path: 1 },
        { enemy: 'raider', count: 4, every: 2, at: 4 },
      ],
    },
    {
      groups: [
        { enemy: 'raider', count: 8, every: 1.6 },
        { enemy: 'hexer', count: 2, every: 5, at: 6 },
        { enemy: 'gnasher', count: 16, every: 0.65, path: 1 },
        { enemy: 'hound', count: 4, every: 1.2, at: 12 },
      ],
    },
    {
      groups: [
        { enemy: 'gnasher', count: 18, every: 0.6 },
        { enemy: 'gnasher', count: 16, every: 0.6, at: 4, path: 1 },
        { enemy: 'hexer', count: 1, every: 1, at: 6 },
        { enemy: 'hexer', count: 2, every: 5, at: 9, path: 1 },
        { enemy: 'raider', count: 7, every: 1.8, at: 10, path: 1 },
      ],
    },
    {
      groups: [
        { enemy: 'hound', count: 10, every: 1.1 },
        { enemy: 'raider', count: 10, every: 1.5, path: 1 },
        { enemy: 'hexer', count: 3, every: 4, at: 8 },
        { enemy: 'gnasher', count: 18, every: 0.6, at: 6, path: 1 },
      ],
      next: 26,
    },
    {
      groups: [
        { enemy: 'gnasher', count: 20, every: 0.6 },
        { enemy: 'raider', count: 9, every: 1.7, path: 1 },
        { enemy: 'hexer', count: 3, every: 5, at: 8 },
        { enemy: 'hexer', count: 2, every: 6, at: 12, path: 1 },
        { enemy: 'hound', count: 9, every: 1.1, at: 18 },
        { enemy: 'gnasher', count: 16, every: 0.6, at: 26, path: 1 },
        { enemy: 'raider', count: 5, every: 2, at: 30 },
      ],
    },
  ],
  intro: [
    { who: 'hadrick', text: 'Thistledown’s burning. Two farm lanes, both thick with goblins, and they meet at the old mill.' },
    { who: 'pip', text: 'Some of them have feathers and rattly sticks! Those are hexers. They curse soldiers and patch up their friends.' },
    { who: 'pip', text: 'And spells just slide off them, so it’s arrows and bombards for those ones!' },
    { who: 'wren', text: 'Don’t shoot. Ranger. I’ve tracked a goblin with a crown for three days, and your farms are in his way.' },
    { who: 'brenna', text: 'A goblin with a crown? Lovely. I’ve always wanted to punch royalty.' },
  ],
  outro: [
    { who: 'wren', text: 'Took this off a hexer. Black glass. Hold a candle to it and watch.' },
    { who: 'pip', text: 'It’s eating the light! Lanterns aren’t supposed to do that!' },
    { who: 'wren', text: 'Gloam-lanterns. Every warband carries one. Pudding and I are coming with you.' },
  ],
  tips: [
    'Two lanes feed one road. Towers by the mill can cover both.',
    'Hexers shrug off magic and heal nearby goblins. Shoot them first.',
    'Tier 3 towers are open. Upgrade your best-placed towers before building more.',
  ],
  newEnemies: ['hexer'],
};
