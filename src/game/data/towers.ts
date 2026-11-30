// Towers: four families, three shared tiers each, then a choice of four
// specialisations. Every specialisation has two abilities bought in ranks.
// All tuning numbers live here; sim/towers.ts reads `v` tables by rank.

import type { AbilityDef, Family, TowerDef } from '../types';

const pct = (x: number) => `${Math.round(x * 100)}%`;

function ab(id: string, name: string, costs: number[], v: Record<string, number[]>, describe: (r: number, v: Record<string, number[]>) => string): AbilityDef {
  return { id, name, costs, v, describe: (r) => describe(Math.max(1, r), v), icon: id };
}
const at = (v: Record<string, number[]>, k: string, r: number) => v[k][Math.min(r, v[k].length) - 1];

// ---------------------------------------------------------------- archers

const ARCHERS: TowerDef[] = [
  { id: 'archer1', family: 'archer', tier: 1, name: 'Archer Post', blurb: 'Cheap, quick arrows. Hits flyers.', cost: 70, range: 165, damage: [4, 7], interval: 0.8, kind: 'physical', air: true, ground: true, art: 'archer1' },
  { id: 'archer2', family: 'archer', tier: 2, name: 'Marksman Tower', blurb: 'Sharper eyes, sharper arrows.', cost: 110, range: 175, damage: [8, 12], interval: 0.7, kind: 'physical', air: true, ground: true, art: 'archer2' },
  {
    id: 'archer3', family: 'archer', tier: 3, name: "Bowyer's Keep", blurb: 'Veteran archers behind stone.', cost: 160, range: 190, damage: [12, 18], interval: 0.6, kind: 'physical', air: true, ground: true, art: 'archer3',
    next: ['archer_longbow', 'archer_volley', 'archer_thorn', 'archer_ballista'],
  },
  {
    id: 'archer_longbow', family: 'archer', tier: 4, name: 'Longbow Lookout', blurb: 'Huge range, heavy single shots. Picks off the toughest foe.', cost: 230, range: 270, damage: [38, 56], interval: 1.5, kind: 'physical', air: true, ground: true, art: 'archer_longbow',
    abilities: [
      ab('deadeye', 'Deadeye Shot', [150, 150, 150], { dmg: [160, 260, 360], cd: [10, 10, 10] }, (r, v) => `Every ${at(v, 'cd', r)}s, a piercing shot deals ${at(v, 'dmg', r)} true damage to the toughest enemy in range.`),
      ab('marked', 'Marked Prey', [150, 150, 150], { amp: [0.1, 0.15, 0.2], dur: [5, 5, 5] }, (r, v) => `Arrows mark their target: it takes +${pct(at(v, 'amp', r))} damage from everything for ${at(v, 'dur', r)}s.`),
    ],
  },
  {
    id: 'archer_volley', family: 'archer', tier: 4, name: 'Volley Nest', blurb: 'Twin archers loosing arrows as fast as they can nock.', cost: 230, range: 195, damage: [9, 14], interval: 0.33, kind: 'physical', air: true, ground: true, art: 'archer_volley',
    abilities: [
      ab('storm', 'Arrow Storm', [200, 150, 150], { arrows: [10, 15, 20], dmg: [10, 12, 14], cd: [12, 12, 12] }, (r, v) => `Every ${at(v, 'cd', r)}s, rains ${at(v, 'arrows', r)} arrows on the thickest crowd (${at(v, 'dmg', r)} each).`),
      ab('barbed', 'Barbed Arrows', [150, 150, 150], { dps: [5, 8, 11], dur: [3, 3, 3] }, (r, v) => `Hits make enemies bleed for ${at(v, 'dps', r)} damage per second (ignores armour) for ${at(v, 'dur', r)}s.`),
    ],
  },
  {
    id: 'archer_thorn', family: 'archer', tier: 4, name: 'Thornweaver Lodge', blurb: 'Druid-archers whose arrows sprout grasping vines.', cost: 230, range: 200, damage: [12, 18], interval: 0.6, kind: 'physical', air: true, ground: true, art: 'archer_thorn',
    abilities: [
      ab('entangle', 'Entangle', [150, 150, 150], { targets: [2, 3, 4], dur: [2, 2.5, 3], dmg: [20, 35, 50], cd: [9, 9, 9] }, (r, v) => `Every ${at(v, 'cd', r)}s, vines root up to ${at(v, 'targets', r)} ground enemies for ${at(v, 'dur', r)}s and deal ${at(v, 'dmg', r)} damage.`),
      ab('venom', 'Thorn Venom', [150, 150, 150], { dps: [5, 8, 11], dur: [4, 4, 4] }, (r, v) => `Arrows poison for ${at(v, 'dps', r)} damage per second over ${at(v, 'dur', r)}s.`),
    ],
  },
  {
    id: 'archer_ballista', family: 'archer', tier: 4, name: 'Ballista Roost', blurb: 'Bolts that punch through a whole line of enemies.', cost: 230, range: 230, damage: [34, 50], interval: 1.6, kind: 'physical', air: true, ground: true, art: 'archer_ballista',
    abilities: [
      ab('impale', 'Impaling Bolts', [150, 150, 150], { extra: [1, 2, 3], amp: [0.1, 0.2, 0.3] }, (r, v) => `Bolts pierce ${at(v, 'extra', r)} more enemies and deal +${pct(at(v, 'amp', r))} damage.`),
      ab('harpoon', 'Skyhook Harpoon', [200, 150, 150], { dmg: [90, 150, 210], stun: [1.5, 1.5, 1.5], cd: [10, 9, 8] }, (r, v) => `Every ${at(v, 'cd', r)}s, harpoons a flyer or big brute for ${at(v, 'dmg', r)} damage and pins it for ${at(v, 'stun', r)}s.`),
    ],
  },
];

// ---------------------------------------------------------------- militia

const MILITIA: TowerDef[] = [
  { id: 'militia1', family: 'militia', tier: 1, name: 'Militia Post', blurb: 'Three spear-carrying villagers who block the road.', cost: 70, range: 150, air: false, ground: true, art: 'militia1', soldiers: { count: 3, hp: 50, dmg: [1, 3], interval: 1, armor: 0, respawn: 10, art: 'militia1' } },
  { id: 'militia2', family: 'militia', tier: 2, name: 'Garrison', blurb: 'Trained men-at-arms in padded coats.', cost: 110, range: 160, air: false, ground: true, art: 'militia2', soldiers: { count: 3, hp: 100, dmg: [3, 6], interval: 1, armor: 0.15, respawn: 10, art: 'militia2' } },
  {
    id: 'militia3', family: 'militia', tier: 3, name: 'Barracks Keep', blurb: 'Mailed soldiers who can hold a bridge all day.', cost: 150, range: 170, air: false, ground: true, art: 'militia3', soldiers: { count: 3, hp: 150, dmg: [6, 10], interval: 1, armor: 0.3, respawn: 10, art: 'militia3' },
    next: ['militia_bastion', 'militia_duelist', 'militia_pike', 'militia_boar'],
  },
  {
    id: 'militia_bastion', family: 'militia', tier: 4, name: 'Bastion Hall', blurb: 'Tower-shield guards. Very hard to kill.', cost: 230, range: 175, air: false, ground: true, art: 'militia_bastion', soldiers: { count: 3, hp: 300, dmg: [10, 15], interval: 1, armor: 0.6, respawn: 12, art: 'bastion' },
    abilities: [
      ab('slam', 'Shield Slam', [150, 150, 150], { chance: [0.12, 0.18, 0.25], stun: [1.2, 1.4, 1.6], dmg: [25, 40, 55] }, (r, v) => `Each hit has a ${pct(at(v, 'chance', r))} chance to slam for ${at(v, 'dmg', r)} damage and stun for ${at(v, 'stun', r)}s.`),
      ab('oath', 'Iron Oath', [150, 150, 150], { hp: [0.2, 0.4, 0.6] }, (r, v) => `Guards gain +${pct(at(v, 'hp', r))} health.`),
    ],
  },
  {
    id: 'militia_duelist', family: 'militia', tier: 4, name: "Duelists' Hall", blurb: 'Swift fencers who dodge blows and strike back.', cost: 230, range: 175, air: false, ground: true, art: 'militia_duelist', soldiers: { count: 3, hp: 200, dmg: [14, 22], interval: 0.7, armor: 0.25, dodge: 0.25, respawn: 10, art: 'duelist', speed: 90 },
    abilities: [
      ab('riposte', 'Riposte', [150, 150, 150], { dodge: [0.3, 0.35, 0.4], dmg: [20, 35, 50] }, (r, v) => `Dodge ${pct(at(v, 'dodge', r))} of blows; every dodge ripostes for ${at(v, 'dmg', r)} damage.`),
      ab('whirl', 'Whirling Steel', [200, 150, 150], { dmg: [30, 50, 70], cd: [6, 6, 6] }, (r, v) => `Every ${at(v, 'cd', r)}s, a duelist spins, hitting all nearby enemies for ${at(v, 'dmg', r)}.`),
    ],
  },
  {
    id: 'militia_pike', family: 'militia', tier: 4, name: 'Pikewall Barracks', blurb: 'Four halberdiers. Sweeping strikes, deadly to big brutes.', cost: 230, range: 175, air: false, ground: true, art: 'militia_pike', soldiers: { count: 4, hp: 220, dmg: [12, 18], interval: 1.1, armor: 0.35, cleave: 2, respawn: 11, art: 'pikeman' },
    abilities: [
      ab('brace', 'Brace for Impact', [150, 150, 150], { dmg: [40, 70, 100] }, (r, v) => `The first strike against each new foe deals an extra ${at(v, 'dmg', r)} damage.`),
      ab('line', 'Hold the Line', [150, 150, 150], { regen: [4, 8, 12], dr: [0.1, 0.2, 0.3] }, (r, v) => `Halberdiers regenerate ${at(v, 'regen', r)} HP/s in battle and take ${pct(at(v, 'dr', r))} less damage below half health.`),
    ],
  },
  {
    id: 'militia_boar', family: 'militia', tier: 4, name: 'Boar Rider Lodge', blurb: 'Two riders on armoured war-boars. They charge in hard.', cost: 230, range: 185, air: false, ground: true, art: 'militia_boar', soldiers: { count: 2, hp: 460, dmg: [20, 30], interval: 1.2, armor: 0.4, respawn: 14, art: 'boarrider', speed: 110 },
    abilities: [
      ab('gore', 'Gore Charge', [150, 150, 150], { dmg: [50, 90, 130], push: [25, 35, 45] }, (r, v) => `Charging into a new foe deals ${at(v, 'dmg', r)} damage and knocks it back ${at(v, 'push', r)} paces.`),
      ab('hide', 'Thick Hide', [150, 150, 150], { armor: [0.1, 0.2, 0.3], regen: [10, 15, 20] }, (r, v) => `+${pct(at(v, 'armor', r))} armour, and riders heal ${at(v, 'regen', r)} HP/s out of combat.`),
    ],
  },
];

// ---------------------------------------------------------------- mages

const MAGES: TowerDef[] = [
  { id: 'mage1', family: 'mage', tier: 1, name: 'Apprentice Tower', blurb: 'Magic bolts that ignore armour. Hits flyers.', cost: 100, range: 150, damage: [9, 17], interval: 1.5, kind: 'magic', air: true, ground: true, art: 'mage1' },
  { id: 'mage2', family: 'mage', tier: 2, name: 'Adept Tower', blurb: 'Brighter bolts, longer reach.', cost: 160, range: 160, damage: [23, 43], interval: 1.5, kind: 'magic', air: true, ground: true, art: 'mage2' },
  {
    id: 'mage3', family: 'mage', tier: 3, name: "Wizard's Tower", blurb: 'A full wizard, beard and all.', cost: 240, range: 170, damage: [40, 74], interval: 1.5, kind: 'magic', air: true, ground: true, art: 'mage3',
    next: ['mage_archmage', 'mage_frost', 'mage_grave', 'mage_prism'],
  },
  {
    id: 'mage_archmage', family: 'mage', tier: 4, name: 'Archmage Spire', blurb: 'Enormous arcane bolts. Sometimes the target simply stops existing.', cost: 300, range: 200, damage: [76, 140], interval: 2, kind: 'magic', air: true, ground: true, art: 'mage_archmage',
    abilities: [
      ab('unmake', 'Unmake', [250, 250, 250], { chance: [0.08, 0.12, 0.16] }, (r, v) => `Bolts have a ${pct(at(v, 'chance', r))} chance to unmake a non-boss enemy outright.`),
      ab('chain', 'Chain Hex', [200, 200, 200], { jumps: [1, 2, 3], mult: [0.5, 0.5, 0.5] }, (r, v) => `Bolts leap to ${at(v, 'jumps', r)} more enemies for ${pct(at(v, 'mult', r))} damage.`),
    ],
  },
  {
    id: 'mage_frost', family: 'mage', tier: 4, name: 'Frostbound Sanctum', blurb: 'Ice shards that splash and slow.', cost: 300, range: 180, damage: [30, 55], interval: 1, kind: 'magic', splash: 35, air: true, ground: true, art: 'mage_frost',
    abilities: [
      ab('freeze', 'Deep Freeze', [150, 150, 150], { chance: [0.1, 0.15, 0.2], dur: [1.5, 2, 2.5] }, (r, v) => `Shards have a ${pct(at(v, 'chance', r))} chance to freeze enemies solid for ${at(v, 'dur', r)}s.`),
      ab('blizzard', 'Blizzard', [200, 150, 150], { dps: [10, 18, 26], dur: [4, 4, 4], cd: [14, 14, 14] }, (r, v) => `Every ${at(v, 'cd', r)}s, a blizzard deals ${at(v, 'dps', r)} damage per second and slows heavily for ${at(v, 'dur', r)}s.`),
    ],
  },
  {
    id: 'mage_grave', family: 'mage', tier: 4, name: 'Gravewarden Crypt', blurb: 'Enemies it slays rise again as skeletons that fight for you.', cost: 300, range: 180, damage: [40, 70], interval: 1.4, kind: 'magic', air: true, ground: true, art: 'mage_grave',
    abilities: [
      ab('legion', 'Bone Legion', [200, 150, 150], { max: [3, 4, 5], hp: [0.3, 0.6, 0.9] }, (r, v) => `Up to ${at(v, 'max', r)} skeletons at once, with +${pct(at(v, 'hp', r))} health.`),
      ab('wither', 'Withering Curse', [150, 150, 150], { shred: [0.2, 0.3, 0.4], dur: [4, 4, 4] }, (r, v) => `Bolts strip ${pct(at(v, 'shred', r))} of a target's armour and magic resistance for ${at(v, 'dur', r)}s.`),
    ],
  },
  {
    id: 'mage_prism', family: 'mage', tier: 4, name: 'Prism Observatory', blurb: 'A sunbeam that burns hotter the longer it holds one target.', cost: 300, range: 190, damage: [24, 72], interval: 0, kind: 'magic', air: true, ground: true, art: 'mage_prism',
    abilities: [
      ab('refract', 'Refraction', [200, 200, 200], { beams: [1, 2, 3], mult: [0.5, 0.5, 0.5] }, (r, v) => `The beam splits onto ${at(v, 'beams', r)} more enemies for ${pct(at(v, 'mult', r))} damage.`),
      ab('sunflare', 'Sunflare', [150, 150, 150], { dmg: [80, 140, 200], radius: [70, 70, 70], cd: [12, 12, 12] }, (r, v) => `Every ${at(v, 'cd', r)}s, a sunflare bursts on the target for ${at(v, 'dmg', r)} magic damage around it.`),
    ],
  },
];

// ---------------------------------------------------------------- artillery

const ARTILLERY: TowerDef[] = [
  { id: 'artillery1', family: 'artillery', tier: 1, name: 'Bombard Nest', blurb: 'Lobs shells that splash a crowd. Ground only.', cost: 125, range: 160, damage: [8, 15], interval: 3, kind: 'physical', splash: 55, air: false, ground: true, art: 'artillery1' },
  { id: 'artillery2', family: 'artillery', tier: 2, name: 'Iron Bombard', blurb: 'Bigger barrel, bigger bang.', cost: 220, range: 170, damage: [20, 40], interval: 3, kind: 'physical', splash: 60, air: false, ground: true, art: 'artillery2' },
  {
    id: 'artillery3', family: 'artillery', tier: 3, name: 'Siege Battery', blurb: 'A crew of sappers and a cannon they named Doris.', cost: 320, range: 180, damage: [30, 60], interval: 3, kind: 'physical', splash: 65, air: false, ground: true, art: 'artillery3',
    next: ['artillery_mortar', 'artillery_storm', 'artillery_dragon', 'artillery_tar'],
  },
  {
    id: 'artillery_mortar', family: 'artillery', tier: 4, name: 'Thunderhead Mortar', blurb: 'Huge shells from very far away.', cost: 400, range: 240, damage: [60, 100], interval: 3.5, kind: 'physical', splash: 80, air: false, ground: true, art: 'artillery_mortar',
    abilities: [
      ab('cluster', 'Cluster Shells', [200, 200, 200], { bombs: [3, 5, 7], dmg: [15, 20, 25] }, (r, v) => `Shells burst into ${at(v, 'bombs', r)} bomblets dealing ${at(v, 'dmg', r)} each.`),
      ab('quake', 'Quake Charge', [150, 150, 150], { stun: [0.5, 0.8, 1.1] }, (r, v) => `Blasts stun everything caught in them for ${at(v, 'stun', r)}s.`),
    ],
  },
  {
    id: 'artillery_storm', family: 'artillery', tier: 4, name: 'Stormcoil Spire', blurb: 'A crackling coil whose lightning leaps between enemies, flyers included.', cost: 400, range: 180, damage: [30, 60], interval: 2.2, kind: 'magic', air: true, ground: true, art: 'artillery_storm',
    abilities: [
      ab('overcharge', 'Overcharge', [200, 150, 150], { jumps: [1, 2, 3] }, (r, v) => `Lightning jumps to ${at(v, 'jumps', r)} more enemies (base 3).`),
      ab('static', 'Static Field', [150, 150, 150], { dmg: [10, 18, 26], cd: [3, 3, 3] }, (r, v) => `Every ${at(v, 'cd', r)}s, zaps every enemy near the coil for ${at(v, 'dmg', r)} true damage.`),
    ],
  },
  {
    id: 'artillery_dragon', family: 'artillery', tier: 4, name: 'Dragonbreath Furnace', blurb: 'A roaring flame-jet that sets the road alight.', cost: 400, range: 150, damage: [8, 12], interval: 0.25, kind: 'magic', air: false, ground: true, art: 'artillery_dragon',
    abilities: [
      ab('napalm', 'Napalm', [150, 150, 150], { dps: [10, 16, 22], dur: [3, 3, 3] }, (r, v) => `Leaves burning ground for ${at(v, 'dur', r)}s (${at(v, 'dps', r)} damage per second).`),
      ab('bellows', 'Great Bellows', [150, 150, 150], { range: [15, 30, 45], amp: [0.1, 0.2, 0.3] }, (r, v) => `+${at(v, 'range', r)} range and +${pct(at(v, 'amp', r))} flame damage.`),
    ],
  },
  {
    id: 'artillery_tar', family: 'artillery', tier: 4, name: 'Pitch Catapult', blurb: 'Hurls barrels of tar that leave sticky pools.', cost: 400, range: 210, damage: [25, 45], interval: 2.6, kind: 'physical', splash: 70, air: false, ground: true, art: 'artillery_tar',
    abilities: [
      ab('ignite', 'Ignite', [150, 150, 150], { dps: [10, 16, 22] }, (r, v) => `Tar pools burst into flame for ${at(v, 'dps', r)} damage per second.`),
      ab('pitch', 'Sticky Pitch', [150, 150, 150], { slow: [0.6, 0.7, 0.8], root: [0.4, 0.7, 1] }, (r, v) => `Tar slows by ${pct(at(v, 'slow', r))} and roots for ${at(v, 'root', r)}s on impact.`),
    ],
  },
];

export const TOWERS: Record<string, TowerDef> = Object.fromEntries([...ARCHERS, ...MILITIA, ...MAGES, ...ARTILLERY].map((t) => [t.id, t]));

export const FAMILIES: Family[] = ['militia', 'archer', 'mage', 'artillery'];
export const FAMILY_NAME: Record<Family, string> = { militia: 'Militia', archer: 'Archers', mage: 'Mages', artillery: 'Artillery' };
export const baseTower = (f: Family) => TOWERS[`${f}1`];

/** Next options from a tower id, filtered by the level's tier cap. */
export function upgradesFrom(id: string, maxTier: number): TowerDef[] {
  const t = TOWERS[id];
  if (t.tier >= 4) return [];
  if (t.tier === 3) return maxTier >= 4 ? (t.next ?? []).map((n) => TOWERS[n]) : [];
  const nxt = TOWERS[`${t.family}${t.tier + 1}`];
  return nxt && nxt.tier <= maxTier ? [nxt] : [];
}

export const SELL_RATIO = 0.6;

/** DPS-ish summary for tooltips. */
export function towerSummary(t: TowerDef): string {
  if (t.soldiers) {
    const s = t.soldiers;
    return `${s.count} soldiers · ${s.hp} HP · ${s.dmg[0]}–${s.dmg[1]} dmg${s.armor ? ` · ${Math.round(s.armor * 100)}% armour` : ''}`;
  }
  if (t.id === 'mage_prism') return `Beam ${t.damage![0]}→${t.damage![1]} dmg/s`;
  const kind = t.kind === 'magic' ? 'magic' : t.kind === 'true' ? 'true' : 'physical';
  return `${t.damage![0]}–${t.damage![1]} ${kind} dmg every ${t.interval}s${t.splash ? ' · splash' : ''}${t.air ? '' : ' · ground only'}`;
}
