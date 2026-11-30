// Runtime shapes for one battle. Everything here is plain data owned by a
// World; the systems in this folder mutate it in place once per fixed step.
// No DOM, no Math.random, no Date.now (see CLAUDE.md "the one rule").

import type { DamageKind, EffectKind, EnemyDef, HeroDef, LevelDef, Range2, TowerDef } from '../types';
import type { PathGeom } from '../path';
import type { Rng } from '../rng';

export type AnimState = 'idle' | 'walk' | 'attack' | 'cast' | 'death';

export interface Effect {
  kind: EffectKind;
  /** Seconds left. */
  t: number;
  /** Damage per second (DoTs). */
  dps?: number;
  /** Slow factor / shred amount / mark amp. */
  amt?: number;
  /** Visual variant (frozen stun, entangle root...). */
  vis?: 'ice' | 'vines' | 'tar' | 'pin';
}

export interface Anim {
  state: AnimState;
  /** Seconds in the current state. */
  t: number;
  /** 1 = facing right, -1 = facing left. */
  face: 1 | -1;
}

export interface Enemy {
  id: number;
  def: EnemyDef;
  path: number;
  /** Arc length along its road. */
  s: number;
  /** Sideways offset from the road centre. */
  lane: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  effects: Effect[];
  /** Unit blocking it (0 = free). */
  blocker: number;
  /** Stopped and fighting its blocker. */
  engaged: boolean;
  /** Ranged attack target (unit id). */
  shooting: number;
  cd: number;
  rcd: number;
  /** Ability timers by name (heal, summon, hex, slam). */
  timers: Record<string, number>;
  /** Has already used its one revive. */
  revived: boolean;
  /** Seconds left lying down before getting back up (0 = not reviving). */
  reviveT: number;
  anim: Anim;
  dead: boolean;
  /** Seconds since death (removed after the death anim). */
  deadT: number;
  leaked: boolean;
  /** Hit flash timer for the renderer. */
  flash: number;
  /** Knockback still to apply (arc length, negative = backwards). */
  push: number;
  /** Ids of towers/units that already used a "first strike" on it. */
  struck: number[];
}

export type UnitKind = 'soldier' | 'hero' | 'levy' | 'skeleton';

export interface HeroRt {
  def: HeroDef;
  level: number;
  xp: number;
  xpGained: number;
  skillCd: [number, number];
  powerCd: number;
  rcd: number;
  /** Damage absorbed before hp (Cinder Shield). */
  shield: number;
  /** Walking to a player-ordered spot, ignoring enemies. */
  ordered: boolean;
  /** Armour bonus timer (Rally Cry). */
  buffT: number;
  /** Casting pose timer. */
  castT: number;
}

export interface Unit {
  id: number;
  kind: UnitKind;
  art: string;
  x: number;
  y: number;
  /** Where it stands when idle (rally slot / hero post). */
  homeX: number;
  homeY: number;
  hp: number;
  maxHp: number;
  armor: number;
  mr: number;
  dmg: Range2;
  interval: number;
  cd: number;
  speed: number;
  dodge: number;
  cleave: number;
  /** Enemy it is fighting (0 = none). */
  target: number;
  /** Owning tower (0 = none). */
  tower: number;
  slot: number;
  dead: boolean;
  deadT: number;
  /** Seconds left to live (levy, skeletons); Infinity otherwise. */
  life: number;
  regen: number;
  calm: number;
  stun: number;
  anim: Anim;
  flash: number;
  hero?: HeroRt;
  /** Engage radius around home. */
  reach: number;
}

export interface Tower {
  id: number;
  spot: number;
  x: number;
  y: number;
  def: TowerDef;
  /** Ability id -> rank. */
  ab: Record<string, number>;
  cd: number;
  /** Aim angle (radians) for crew / barrel art. */
  aim: number;
  /** Seconds since the last attack. */
  attackT: number;
  rallyX: number;
  rallyY: number;
  invested: number;
  /** Ability cooldown timers. */
  timers: Record<string, number>;
  /** Hexed (silenced) seconds left. */
  hexT: number;
  /** Soldier unit id per slot (0 = dead/respawning). */
  slots: number[];
  slotT: number[];
  /** Raised skeleton unit ids (Gravewarden). */
  raised: number[];
  /** Prism beam: current targets + ramp time on the primary. */
  beam: { ids: number[]; ramp: number } | null;
  /** Alternates crew members (twin archers). */
  shot: number;
  /** Construction progress 0..1. */
  build: number;
  /** Enemy currently targeted (0 = none). */
  target: number;
}

export type ProjKind =
  | 'arrow'
  | 'bolt'
  | 'shell'
  | 'bomblet'
  | 'tar'
  | 'ballista'
  | 'harpoon'
  | 'deadeye'
  | 'star'
  | 'spit'
  | 'snowball'
  | 'hex'
  | 'firebolt'
  | 'stormarrow';

export interface HitSpec {
  effects?: Effect[];
  unmake?: number;
  freeze?: { chance: number; dur: number };
  chain?: { jumps: number; mult: number };
  cluster?: { n: number; dmg: number };
  stun?: number;
  tar?: { slow: number; root: number; fire: number };
  /** Gravewarden: raise a skeleton if this kills. */
  raise?: boolean;
  /** Damage multiplier vs large/boss. */
  bigAmp?: number;
}

export interface Projectile {
  id: number;
  kind: ProjKind;
  team: 'player' | 'enemy';
  x: number;
  y: number;
  /** Visual height above the ground (arcs). */
  z: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  /** Tracked target (enemy id for player shots, unit id for enemy shots). */
  target: number;
  t: number;
  dur: number;
  arc: number;
  /** Pre-launch delay (starfall). */
  delay: number;
  dmg: number;
  dkind: DamageKind;
  splash: number;
  hit: HitSpec;
  from: number;
  /** Hero unit id for XP credit. */
  hero: number;
  /** Straight shots: velocity + pierce bookkeeping. */
  vx: number;
  vy: number;
  pierce: number;
  hitIds: number[];
  angle: number;
  dead: boolean;
}

export type ZoneKind = 'fire' | 'tar' | 'blizzard' | 'banner' | 'wildfire' | 'snare';

export interface Zone {
  id: number;
  kind: ZoneKind;
  x: number;
  y: number;
  r: number;
  t: number;
  dur: number;
  dps: number;
  slow: number;
  /** Snare: roots left. */
  uses: number;
  tick: number;
  from: number;
  hero: number;
}

export interface Fx {
  kind: string;
  x: number;
  y: number;
  t: number;
  dur: number;
  r?: number;
  a?: number;
  x2?: number;
  y2?: number;
  pts?: number[];
  seed: number;
  text?: string;
}

export interface SpawnRun {
  wave: number;
  enemy: string;
  left: number;
  every: number;
  t: number;
  path: number;
}

export type GameEvent =
  | { type: 'sfx'; name: string; vol?: number }
  | { type: 'wave'; index: number }
  | { type: 'leak'; lives: number }
  | { type: 'kill'; enemy: string; bounty: number }
  | { type: 'heroDown'; hero: string }
  | { type: 'heroLevel'; hero: string; level: number }
  | { type: 'won' }
  | { type: 'lost' };

export interface World {
  level: LevelDef;
  paths: PathGeom[];
  rng: Rng;
  time: number;
  gold: number;
  lives: number;
  /** Waves started so far. */
  waveIndex: number;
  /** Countdown to the next wave (null = waiting on the player / none left). */
  nextWaveT: number | null;
  /** Full duration of the current countdown (for the UI ring). */
  nextWaveDur: number;
  runs: SpawnRun[];
  enemies: Enemy[];
  towers: Tower[];
  units: Unit[];
  projectiles: Projectile[];
  zones: Zone[];
  fx: Fx[];
  spells: Record<string, number>;
  /** Spot index -> tower id (0 = empty). */
  spots: number[];
  heroes: number[];
  events: GameEvent[];
  outcome: 'won' | 'lost' | null;
  nextId: number;
  stats: { kills: number; leaked: number; goldEarned: number; spent: number };
}

export const isAlive = (e: { dead: boolean }) => !e.dead;
