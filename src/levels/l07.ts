import type { LevelDef } from '@/game/types';

// Frostpine Pass — the mountain road east, one long switchback down a cliff
// face. Every hairpin is a chance to shoot the same pack twice.
export const L07: LevelDef = {
  id: 'l07',
  index: 7,
  name: 'Frostpine Pass',
  subtitle: 'The road over the mountains',
  biome: 'snow',
  map: [0.68, 0.46],
  gold: 430,
  lives: 20,
  maxTier: 4,
  paths: [
    {
      // Down from the peaks, hairpin after hairpin, to the Realmguard camp.
      points: [
        [1060, -40], [1012, 88], [790, 128], [520, 120], [320, 160], [270, 240], [380, 296], [640, 300],
        [880, 284], [1010, 340], [990, 432], [800, 462], [560, 450], [424, 486], [416, 566], [560, 604],
        [820, 600], [1330, 612],
      ],
    },
  ],
  spots: [
    [480, 208], [700, 206], [900, 200], [176, 196], [520, 376], [760, 374], [1110, 384],
    [620, 532], [840, 530], [330, 520], [700, 680], [1040, 540], [1010, 680],
  ],
  hero: [700, 456],
  terrain: {
    plateaus: [
      // The yeti crag above the first hairpin, and a rocky shoulder by the camp.
      { points: [[30, 100], [110, 78], [220, 84], [268, 116], [230, 150], [120, 156], [40, 140]] },
      { points: [[1120, 470], [1190, 448], [1270, 460], [1290, 520], [1210, 540], [1130, 524]] },
    ],
    pools: [
      // A frozen tarn below the cliff.
      { points: [[40, 352], [120, 318], [214, 334], [236, 400], [180, 452], [84, 448], [30, 404]] },
    ],
    decor: [
      // The Frostpine itself, and the old dwarven watch-post where the road crests the pass.
      { kind: 'snowpine', x: 640, y: 64, s: 1.7 },
      { kind: 'ruin', x: 1170, y: 140, s: 1 },
      { kind: 'pillar', x: 1100, y: 190, s: 0.85 },
      { kind: 'pillar', x: 1236, y: 196, s: 0.8, flip: true },
      { kind: 'lantern', x: 1076, y: 120, s: 0.85 },
      // A yeti den up on the crags: bones, boulders and a very large footprint of rocks.
      { kind: 'boulder', x: 150, y: 110, s: 1.2 },
      { kind: 'boulder', x: 236, y: 132, s: 0.9 },
      { kind: 'skull', x: 196, y: 150 },
      { kind: 'rock', x: 110, y: 160 },
      { kind: 'icecrystal', x: 70, y: 120, s: 1.1 },
      // The Realmguard camp at the foot of the pass.
      { kind: 'tent', x: 1140, y: 690, s: 0.95 },
      { kind: 'tent', x: 1226, y: 672, s: 0.85, flip: true },
      { kind: 'campfire', x: 1180, y: 706 },
      { kind: 'banner', x: 1100, y: 650 },
      { kind: 'banner', x: 1262, y: 560 },
      { kind: 'crate', x: 1080, y: 700 },
      { kind: 'crate', x: 1106, y: 712, s: 0.8 },
      { kind: 'cart', x: 880, y: 680, s: 0.9 },
      // Lantern posts the Realmguard left to mark the switchbacks.
      { kind: 'lantern', x: 300, y: 300, s: 0.8 },
      { kind: 'lantern', x: 1060, y: 400, s: 0.8 },
      { kind: 'lantern', x: 360, y: 610, s: 0.8 },
      // Ice, stone and snowy pines along the cliff.
      { kind: 'icecrystal', x: 140, y: 300, s: 0.9 },
      { kind: 'icecrystal', x: 250, y: 430, s: 1 },
      { kind: 'icecrystal', x: 960, y: 210, s: 0.85 },
      { kind: 'boulder', x: 640, y: 376, s: 0.9 },
      { kind: 'boulder', x: 720, y: 536, s: 0.85 },
      { kind: 'rock', x: 420, y: 376 },
      { kind: 'rock', x: 900, y: 380 },
      { kind: 'lilypad', x: 140, y: 380 },
    ],
    scatter: [
      { kind: 'snowpine', count: 16, area: [0, 0, 1280, 110], s: [0.9, 1.3] },
      { kind: 'snowpine', count: 10, area: [0, 440, 380, 170], s: [0.9, 1.25] },
      { kind: 'snowpine', count: 10, area: [380, 640, 900, 80], s: [0.9, 1.2] },
      { kind: 'snowpine', count: 6, area: [1060, 240, 220, 320], s: [0.9, 1.2] },
      { kind: 'icecrystal', count: 10 },
      { kind: 'rock', count: 16 },
      { kind: 'boulder', count: 6 },
      { kind: 'bush', count: 6 },
    ],
  },
  waves: [
    { groups: [{ enemy: 'hound', count: 10, every: 0.9 }, { enemy: 'frostling', count: 5, every: 1.2, at: 10 }] },
    { groups: [{ enemy: 'frostling', count: 14, every: 0.8 }, { enemy: 'hound', count: 8, every: 0.8, at: 8 }] },
    { groups: [{ enemy: 'hound', count: 18, every: 0.5 }, { enemy: 'frostling', count: 10, every: 0.7, at: 6 }] },
    { groups: [{ enemy: 'frostling', count: 12, every: 0.7 }, { enemy: 'yeti', count: 1, every: 1, at: 6 }, { enemy: 'hound', count: 10, every: 0.6, at: 12 }] },
    { groups: [{ enemy: 'hound', count: 24, every: 0.4 }, { enemy: 'frostling', count: 14, every: 0.6, at: 6 }] },
    { groups: [{ enemy: 'yeti', count: 2, every: 8 }, { enemy: 'hound', count: 16, every: 0.5, at: 4 }, { enemy: 'frostling', count: 14, every: 0.6, at: 10 }] },
    { groups: [{ enemy: 'frostling', count: 28, every: 0.45 }, { enemy: 'hound', count: 14, every: 0.5, at: 8 }, { enemy: 'yeti', count: 1, every: 1, at: 16 }] },
    { groups: [{ enemy: 'yeti', count: 4, every: 7 }, { enemy: 'hound', count: 23, every: 0.5, at: 3 }, { enemy: 'frostling', count: 18, every: 0.6, at: 12 }] },
    { groups: [{ enemy: 'hound', count: 26, every: 0.4 }, { enemy: 'frostling', count: 20, every: 0.5, at: 6 }, { enemy: 'yeti', count: 4, every: 7, at: 10 }] },
    {
      groups: [
        { enemy: 'yeti', count: 7, every: 6 },
        { enemy: 'hound', count: 24, every: 0.45, at: 4 },
        { enemy: 'frostling', count: 24, every: 0.5, at: 14 },
      ],
    },
  ],
  intro: [
    { who: 'hadrick', text: 'Frostpine Pass. The only road east to Emberforge, and it’s mostly corners. Mind the drop.' },
    { who: 'pip', text: 'It’s so cold my lantern’s wearing a scarf. Is it always this cold? Why is it this cold?' },
    { who: 'wren', text: 'Yetis, coming down off the peaks. Something up there scared them. Pudding won’t fly near the clouds.' },
    { who: 'oswin', text: 'The Gloam settles on high places first. The yetis aren’t wicked, only frightened. Frightened things charge.' },
    { who: 'brenna', text: 'Charging I understand. And wolves too, by the sound of it. Lovely.' },
  ],
  outro: [
    { who: 'pip', text: 'We’re over! I can’t feel my toes. Are toes important? Asking for a friend.' },
    { who: 'hadrick', text: 'Very. Emberforge is past that ridge. If the smoke over it is black, we’re too late.' },
    { who: 'wren', text: 'It’s black.' },
  ],
  tips: [
    'Every hairpin bends the road back past the same towers. Build in the bends.',
    'Frostlings pelt soldiers with snowballs and shrug off slows. Archers and artillery handle them.',
    'Yetis slam the ground and stun every soldier near them. Don’t pack all your militia in one spot.',
  ],
  newEnemies: ['frostling', 'yeti'],
};
