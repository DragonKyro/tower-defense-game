import type { LevelDef } from '@/game/types';

// The Cinder Throne — Act III boss. Deep under the forge, the road loops the
// caldera in a figure of eight, crossing itself at the heart. Pyrrhax walks both loops.
export const L09: LevelDef = {
  id: 'l09',
  index: 9,
  name: 'The Cinder Throne',
  subtitle: 'What slept beneath the forge',
  biome: 'volcano',
  map: [0.86, 0.2],
  gold: 600,
  lives: 20,
  maxTier: 4,
  paths: [
    {
      // The Wyrm Road: down from the Throne and twice through the heart of the caldera.
      points: [
        [900, -40], [872, 70], [780, 200], [640, 360], [520, 462], [400, 486], [300, 440], [262, 360],
        [300, 280], [400, 236], [520, 260], [640, 360], [760, 462], [880, 486], [990, 446], [1036, 356], [1004, 262], [1060, 196], [1170, 178], [1330, 188],
      ],
    },
    {
      // The Ash Stair: in from the western galleries, joining for the second loop.
      points: [
        [-40, 150], [110, 150], [250, 200], [400, 236], [520, 260], [640, 360], [760, 462], [880, 486], [990, 446], [1036, 356], [1004, 262], [1060, 196], [1170, 178], [1330, 188],
      ],
    },
  ],
  spots: [
    [400, 362], [522, 362], [770, 362], [900, 352], [640, 250], [640, 470], [160, 360],
    [400, 124], [440, 590], [880, 600], [1130, 300], [1080, 112], [700, 120],
  ],
  hero: [640, 400],
  terrain: {
    rivers: [{ points: [[300, 770], [470, 668], [700, 646], [920, 684], [1100, 626], [1330, 566]], width: 52 }],
    pools: [
      // The fire-pit before the Throne, where Pyrrhax slept.
      { points: [[480, 40], [560, 18], [640, 30], [660, 76], [610, 110], [520, 106], [470, 80]] },
      { points: [[1170, 420], [1230, 400], [1290, 420], [1290, 500], [1220, 512], [1170, 480]] },
    ],
    decor: [
      // The Cinder Throne: a heap of basalt, bones and forge-loot above the fire-pit.
      { kind: 'boulder', x: 760, y: 70, s: 1.4 },
      { kind: 'pillar', x: 440, y: 36, s: 0.9 },
      { kind: 'pillar', x: 676, y: 26, s: 0.9, flip: true },
      { kind: 'lavarock', x: 700, y: 60, s: 1.3 },
      { kind: 'lavarock', x: 440, y: 70, s: 1.1 },
      { kind: 'skull', x: 680, y: 100, s: 1.2 },
      { kind: 'skull', x: 420, y: 110 },
      { kind: 'crystal', x: 490, y: 146, s: 1 },
      { kind: 'crate', x: 610, y: 140 },
      { kind: 'crate', x: 636, y: 152, s: 0.8 },
      { kind: 'cart', x: 300, y: 70, s: 0.9 },
      // The forge-beacon high above the caldera mouth, where the Realmguard waits.
      { kind: 'beacon', x: 1226, y: 330, s: 1.15 },
      { kind: 'banner', x: 1180, y: 250 },
      { kind: 'banner', x: 1260, y: 250 },
      { kind: 'tent', x: 1190, y: 690, s: 0.85, flip: true },
      // Broken galleries of the old dwarven mine.
      { kind: 'ruin', x: 90, y: 270, s: 1 },
      { kind: 'pillar', x: 200, y: 262, s: 0.9 },
      { kind: 'pillar', x: 40, y: 470, s: 0.85, flip: true },
      { kind: 'crate', x: 60, y: 520 },
      // Ember crystals and bones about the loops.
      { kind: 'crystal', x: 460, y: 362, s: 0.85 },
      { kind: 'crystal', x: 836, y: 356, s: 0.9 },
      { kind: 'skull', x: 640, y: 560 },
      { kind: 'skull', x: 960, y: 260 },
      { kind: 'lavarock', x: 1000, y: 360 },
      { kind: 'lavarock', x: 300, y: 560 },
      { kind: 'lavarock', x: 1080, y: 520 },
      { kind: 'boulder', x: 1000, y: 580, s: 1 },
      { kind: 'boulder', x: 560, y: 560, s: 0.9 },
    ],
    scatter: [
      { kind: 'lavarock', count: 20 },
      { kind: 'rock', count: 18 },
      { kind: 'boulder', count: 8 },
      { kind: 'skull', count: 6 },
      { kind: 'crystal', count: 6 },
      { kind: 'deadtree', count: 6, s: [0.8, 1.1] },
    ],
  },
  waves: [
    { groups: [{ enemy: 'hound', count: 10, every: 0.9 }, { enemy: 'frostling', count: 6, every: 1.1, at: 8, path: 1 }] },
    { groups: [{ enemy: 'frostling', count: 12, every: 0.8, path: 1 }, { enemy: 'hound', count: 8, every: 0.8, at: 6 }] },
    { groups: [{ enemy: 'hound', count: 14, every: 0.6 }, { enemy: 'imp', count: 3, every: 1.5, at: 6, path: 1 }, { enemy: 'frostling', count: 6, every: 0.8, at: 10 }] },
    { groups: [{ enemy: 'yeti', count: 1, every: 1 }, { enemy: 'hound', count: 11, every: 0.6, at: 4, path: 1 }, { enemy: 'frostling', count: 7, every: 0.7, at: 10 }] },
    { groups: [{ enemy: 'hound', count: 16, every: 0.5 }, { enemy: 'frostling', count: 11, every: 0.6, at: 4, path: 1 }, { enemy: 'imp', count: 3, every: 1.2, at: 12 }] },
    { groups: [{ enemy: 'golem', count: 1, every: 1, path: 1 }, { enemy: 'hound', count: 13, every: 0.5, at: 3 }, { enemy: 'frostling', count: 11, every: 0.6, at: 10, path: 1 }] },
    { groups: [{ enemy: 'imp', count: 5, every: 1 }, { enemy: 'hound', count: 18, every: 0.45, at: 3, path: 1 }, { enemy: 'frostling', count: 13, every: 0.5, at: 10 }] },
    {
      groups: [
        { enemy: 'yeti', count: 1, every: 1 },
        { enemy: 'yeti', count: 1, every: 1, at: 8, path: 1 },
        { enemy: 'hound', count: 14, every: 0.45, at: 3 },
        { enemy: 'frostling', count: 14, every: 0.5, at: 10, path: 1 },
        { enemy: 'imp', count: 4, every: 1, at: 14 },
      ],
    },
    {
      groups: [
        { enemy: 'golem', count: 1, every: 1 },
        { enemy: 'golem', count: 1, every: 1, at: 10, path: 1 },
        { enemy: 'hound', count: 20, every: 0.4, at: 3, path: 1 },
        { enemy: 'frostling', count: 14, every: 0.5, at: 8 },
      ],
    },
    {
      groups: [
        { enemy: 'imp', count: 7, every: 0.8, path: 1 },
        { enemy: 'hound', count: 23, every: 0.4, at: 3 },
        { enemy: 'frostling', count: 18, every: 0.45, at: 8, path: 1 },
        { enemy: 'yeti', count: 1, every: 1, at: 12 },
      ],
    },
    {
      groups: [
        { enemy: 'yeti', count: 2, every: 8 },
        { enemy: 'golem', count: 2, every: 8, at: 4, path: 1 },
        { enemy: 'hound', count: 22, every: 0.4, at: 6, path: 1 },
        { enemy: 'frostling', count: 18, every: 0.45, at: 10 },
      ],
    },
    {
      groups: [
        { enemy: 'hound', count: 27, every: 0.35 },
        { enemy: 'frostling', count: 23, every: 0.4, at: 4, path: 1 },
        { enemy: 'imp', count: 7, every: 0.8, at: 8 },
        { enemy: 'yeti', count: 2, every: 8, at: 10, path: 1 },
        { enemy: 'golem', count: 1, every: 1, at: 16 },
      ],
      next: 45,
    },
    { groups: [{ enemy: 'pyrrhax', count: 1, every: 1 }] },
  ],
  intro: [
    { who: 'pyrrhax', text: 'Small bright things. You come down into my forge carrying your little lanterns.' },
    { who: 'oswin', text: 'Pyrrhax. The dwarves chained you under their beacon a thousand years ago.' },
    { who: 'pyrrhax', text: 'And the Lamplighter broke the chain. Your realm will make a fine hearth. I shall keep it warm forever.' },
    { who: 'hadrick', text: 'He breathes fire on anything standing near him. Don’t let your soldiers bunch up.' },
    { who: 'brenna', text: 'A dragon. An actual dragon. Pip, write down that I wasn’t scared.' },
  ],
  outro: [
    { who: 'pyrrhax', text: 'Cold... the little lights... they are everywhere...' },
    { who: 'pip', text: 'The forge-beacon’s blazing! And look, the beam points east. Straight at the Hollow Wood!' },
    { who: 'oswin', text: 'Then that is where he waits, in the Unlit Spire. Let’s go and fetch my student home.' },
  ],
  tips: [
    'Pyrrhax breathes fire on soldiers around him and spits out Cinderlings. Mages hurt him most; arrows glance off his scales.',
    'The road crosses itself at the heart of the caldera. Towers there fire on both loops.',
    'Brenna can stall him at the crossing, but not for long. Keep the towers around it upgraded.',
  ],
  newEnemies: ['pyrrhax'],
};
