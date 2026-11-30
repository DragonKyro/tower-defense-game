// Heroes and global spells. Hero XP persists in the save; each level adds
// +8% health and damage (see heroScale).

import type { HeroDef, SpellDef } from '../types';

export const HEROES: Record<string, HeroDef> = {
  brenna: {
    id: 'brenna',
    name: 'Brenna Ironvow',
    title: 'Shield-Captain of the Realmguard',
    blurb: 'A wall with a sense of humour. Holds the road and stuns whole packs.',
    hp: 420,
    dmg: [14, 22],
    interval: 1,
    armor: 0.4,
    mr: 0.1,
    speed: 78,
    regen: 18,
    respawn: 18,
    skills: [
      { id: 'shieldslam', name: 'Shield Slam', blurb: 'Slams the ground: 30–50 damage and a 1s stun to enemies around her.', cooldown: 9, icon: 'shieldslam' },
      { id: 'rallycry', name: 'Rally Cry', blurb: 'Heals herself and nearby soldiers for 25% and hardens their armour for 5s.', cooldown: 16, icon: 'rallycry' },
    ],
    power: { id: 'banner', name: 'Banner of the Realm', blurb: 'Plants a banner: allies nearby heal 15 HP/s and enemies are slowed by 35% for 8s.', cooldown: 45, icon: 'banner', radius: 120 },
    art: 'brenna',
    unlockAfter: '',
  },
  wren: {
    id: 'wren',
    name: 'Wren Ashfeather',
    title: 'Ranger of the Thistle Marches',
    blurb: 'Shoots from range, sets snares, and has a hawk named Pudding.',
    hp: 260,
    dmg: [6, 10],
    interval: 0.9,
    armor: 0.1,
    mr: 0.1,
    speed: 96,
    ranged: { dmg: [10, 16], interval: 0.6, range: 170, kind: 'physical', projectile: 'arrow' },
    regen: 14,
    respawn: 15,
    skills: [
      { id: 'splitshot', name: 'Split Shot', blurb: 'Fires five arrows at five different enemies for 25 damage each.', cooldown: 7, icon: 'splitshot' },
      { id: 'snare', name: 'Snare Trap', blurb: 'Sets a trap on the road that roots the first three enemies for 2s.', cooldown: 12, icon: 'snare' },
    ],
    power: { id: 'hawk', name: 'Pudding Dives', blurb: 'Pudding the hawk strikes an area for 220 damage and marks survivors.', cooldown: 40, icon: 'hawk', radius: 70 },
    art: 'wren',
    unlockAfter: 'l02',
  },
  oswin: {
    id: 'oswin',
    name: 'Oswin Embermane',
    title: 'Last Keeper of the Beacon Flame',
    blurb: 'A cheerful old sage who carries a beacon-ember in his staff.',
    hp: 240,
    dmg: [5, 9],
    interval: 1,
    armor: 0,
    mr: 0.4,
    speed: 70,
    ranged: { dmg: [18, 30], interval: 1.4, range: 160, kind: 'magic', splash: 30, projectile: 'firebolt' },
    regen: 12,
    respawn: 16,
    skills: [
      { id: 'pillar', name: 'Fire Pillar', blurb: 'Erupts a pillar of flame under a crowd: 80 damage and a burn.', cooldown: 10, icon: 'pillar' },
      { id: 'cinder', name: 'Cinder Shield', blurb: 'Wraps himself in embers that absorb 140 damage.', cooldown: 18, icon: 'cinder' },
    ],
    power: { id: 'wildfire', name: 'Wildfire', blurb: 'Sets an area ablaze for 6s: 40 damage per second to every enemy inside.', cooldown: 50, icon: 'wildfire', radius: 95 },
    art: 'oswin',
    unlockAfter: 'l04',
  },
};

export const HERO_IDS = Object.keys(HEROES);

/** XP needed to reach level n+1 (index = current level - 1). Max level 10. */
export const HERO_XP = [100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200];
export const HERO_MAX_LEVEL = HERO_XP.length + 1;

export function heroLevel(xp: number): number {
  let lvl = 1;
  for (const need of HERO_XP) if (xp >= need) lvl++;
  return lvl;
}

export const heroScale = (level: number) => 1 + 0.08 * (level - 1);

export const SPELLS: Record<string, SpellDef> = {
  starfall: { id: 'starfall', name: 'Starfall', blurb: 'Calls burning stars down on an area. Ground enemies only.', cooldown: 70, radius: 85, icon: 'starfall' },
  levy: { id: 'levy', name: 'Muster the Levy', blurb: 'Two farmhands with pitchforks block the road for 20 seconds.', cooldown: 14, radius: 30, icon: 'levy' },
};
