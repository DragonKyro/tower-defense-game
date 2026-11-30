// Static definitions (data tables) shared by the simulation, renderer and UI.
// Runtime entity shapes live in sim/world.ts.

import type { Pt } from './path';

export type DamageKind = 'physical' | 'magic' | 'true';
export type Family = 'militia' | 'archer' | 'mage' | 'artillery';
export type Range2 = readonly [number, number];

/** Status effects. Enemies list the ones they shrug off in `immune`. */
export type EffectKind = 'burn' | 'poison' | 'bleed' | 'slow' | 'stun' | 'root' | 'shred' | 'mark';

export type EnemySize = 'small' | 'medium' | 'large' | 'boss';

export interface EnemyDef {
  id: string;
  name: string;
  blurb: string;
  hp: number;
  /** px / second. */
  speed: number;
  /** Fraction of physical damage ignored (0..0.9). */
  armor: number;
  /** Fraction of magic damage ignored (0..0.9). */
  mr: number;
  bounty: number;
  /** Lives lost if it reaches the exit. */
  lives: number;
  size: EnemySize;
  /** Click / hit radius (px). */
  radius: number;
  melee: { dmg: Range2; interval: number };
  ranged?: { dmg: Range2; interval: number; range: number; kind: DamageKind; projectile: 'spit' | 'hex' | 'snowball' };
  flying?: boolean;
  /** Walks through soldiers: can't be blocked. */
  ethereal?: boolean;
  /** Chance to dodge melee hits. */
  dodge?: number;
  immune?: EffectKind[];
  regen?: number;
  heal?: { radius: number; amount: number; interval: number };
  /** Spawns these when it dies. */
  split?: { id: string; count: number };
  /** Gets back up once after "dying", with this fraction of max HP. */
  revive?: number;
  /** Act / theme the enemy belongs to (for the bestiary). */
  theme?: 'greenskin' | 'fen' | 'frostfire' | 'gloam';
  /** Periodically spawns these alongside itself. */
  summon?: { id: string; count: number; interval: number };
  /** Periodically disables the nearest tower. */
  hex?: { range: number; duration: number; interval: number };
  /** Periodic area slam that stuns soldiers. */
  slam?: { radius: number; dmg: number; stun: number; interval: number };
  /** Art key (render/art/enemies). */
  art: string;
  /** Sprite scale multiplier. */
  scale?: number;
}

export interface SoldierStats {
  count: number;
  hp: number;
  dmg: Range2;
  interval: number;
  armor: number;
  mr?: number;
  respawn: number;
  /** Chance to dodge melee hits. */
  dodge?: number;
  /** How many enemies one hit strikes (halberds sweep). */
  cleave?: number;
  art: string;
  speed?: number;
}

export interface AbilityDef {
  id: string;
  name: string;
  /** Gold per rank (length = max rank). */
  costs: readonly number[];
  /** Tuning values per rank: v.dmg[rank - 1]. The sim reads these. */
  v: Record<string, readonly number[]>;
  /** Description at a given rank (1-based). */
  describe: (rank: number) => string;
  icon: string;
}

export interface TowerDef {
  /** e.g. 'archer1' | 'archer_longbow'. */
  id: string;
  family: Family;
  tier: 1 | 2 | 3 | 4;
  name: string;
  blurb: string;
  /** Gold to build (tier 1) or to upgrade into this. */
  cost: number;
  range: number;
  damage?: Range2;
  interval?: number;
  kind?: DamageKind;
  /** Splash radius for shells. */
  splash?: number;
  air: boolean;
  ground: boolean;
  soldiers?: SoldierStats;
  /** Specs only. */
  abilities?: AbilityDef[];
  /** Art key (render/art/towers). */
  art: string;
  /** Spec ids reachable from a tier-3 tower. */
  next?: string[];
}

export type SkillTarget = 'auto' | 'point';

export interface HeroSkillDef {
  id: string;
  name: string;
  blurb: string;
  cooldown: number;
  icon: string;
}

export interface HeroDef {
  id: string;
  name: string;
  title: string;
  blurb: string;
  hp: number;
  dmg: Range2;
  interval: number;
  armor: number;
  mr: number;
  speed: number;
  /** Ranged attack (heroes still melee when blocked). */
  ranged?: { dmg: Range2; interval: number; range: number; kind: DamageKind; splash?: number; projectile: 'arrow' | 'firebolt' };
  regen: number;
  respawn: number;
  /** Two automatic skills and one targeted power. */
  skills: [HeroSkillDef, HeroSkillDef];
  power: HeroSkillDef & { radius: number };
  art: string;
  /** Campaign level that unlocks the hero ('' = from the start). */
  unlockAfter: string;
}

export interface SpellDef {
  id: string;
  name: string;
  blurb: string;
  cooldown: number;
  radius: number;
  icon: string;
}

// ---------------------------------------------------------------- levels

export type Biome = 'meadow' | 'farm' | 'marsh' | 'hills' | 'snow' | 'ruins' | 'volcano' | 'gloom';

export interface SpawnGroup {
  enemy: string;
  count: number;
  /** Seconds between spawns. */
  every: number;
  /** Seconds after the wave starts. */
  at?: number;
  /** Road index (default 0). */
  path?: number;
}

export interface WaveDef {
  groups: SpawnGroup[];
  /** Seconds before the next wave arrives on its own (default 22). */
  next?: number;
}

export interface StoryLine {
  who: string;
  text: string;
}

export type DecorKind =
  | 'oak'
  | 'pine'
  | 'birch'
  | 'deadtree'
  | 'snowpine'
  | 'bush'
  | 'rock'
  | 'boulder'
  | 'flowers'
  | 'mushrooms'
  | 'reeds'
  | 'lilypad'
  | 'stump'
  | 'fence'
  | 'house'
  | 'barn'
  | 'windmill'
  | 'haystack'
  | 'well'
  | 'cart'
  | 'tent'
  | 'crystal'
  | 'ruin'
  | 'pillar'
  | 'grave'
  | 'lantern'
  | 'beacon'
  | 'castle'
  | 'bridge'
  | 'banner'
  | 'crate'
  | 'lavarock'
  | 'skull'
  | 'campfire'
  | 'icecrystal';

export interface DecorItem {
  kind: DecorKind;
  x: number;
  y: number;
  /** Scale (default 1). */
  s?: number;
  /** Variant seed. */
  v?: number;
  /** Rotation in radians (bridges, fences). */
  r?: number;
  /** Mirror horizontally. */
  flip?: boolean;
}

export interface TerrainDef {
  /** Rivers: smooth strokes of water. */
  rivers?: { points: Pt[]; width: number }[];
  /** Lakes / ponds / lava pools: closed smooth blobs. */
  pools?: { points: Pt[] }[];
  /** Raised ground or cliff plateaus: closed blobs drawn with a cliff edge. */
  plateaus?: { points: Pt[] }[];
  /** Hand-placed decor (drawn in y order with units for depth). */
  decor: DecorItem[];
  /** Random decor scattered away from roads and spots. */
  scatter?: { kind: DecorKind; count: number; area?: [number, number, number, number]; s?: [number, number] }[];
}

export interface LevelDef {
  id: string;
  /** Campaign order (1-based). */
  index: number;
  name: string;
  subtitle: string;
  biome: Biome;
  /** Position on the campaign map (0..1 of the map). */
  map: [number, number];
  gold: number;
  lives: number;
  /** Highest tower tier the player may build here (4 = specialisations). */
  maxTier: 1 | 2 | 3 | 4;
  paths: { points: Pt[] }[];
  /** Strategic build spots beside the road. */
  spots: Pt[];
  hero: Pt;
  terrain: TerrainDef;
  waves: WaveDef[];
  intro: StoryLine[];
  outro: StoryLine[];
  /** One-line hints shown in the briefing. */
  tips?: string[];
  /** Enemies to introduce in the briefing. */
  newEnemies?: string[];
}
