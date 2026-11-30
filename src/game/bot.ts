// A simple auto-player for balance tests: builds a mixed defence on the
// spots that cover the most road, upgrades greedily, casts spells at crowds.
// It is deliberately not clever — if it can win, a person certainly can.

import { FAMILIES, TOWERS, upgradesFrom } from './data/towers';
import { enemiesNear, remaining } from './sim/combat';
import type { World } from './sim/state';
import { abilityCost, build, buyAbility, callWave, castSpell, step, STEP, upgrade } from './sim/world';
import { densest } from './sim/units';
import type { Family } from './types';

export interface BotResult {
  outcome: 'won' | 'lost' | 'timeout';
  lives: number;
  time: number;
  towers: string[];
}

/** Spots ranked by how much road they cover. */
function rankSpots(w: World): number[] {
  const score = w.level.spots.map(([x, y]) => {
    let n = 0;
    for (const p of w.paths) for (let s = 0; s < p.length; s += 10) {
      const q = p.at(s);
      if ((q.x - x) ** 2 + (q.y - y) ** 2 < 170 * 170) n++;
    }
    return n;
  });
  return score.map((_, i) => i).sort((a, b) => score[b] - score[a]);
}

export function runBot(w: World, opts: { idle?: boolean; maxTime?: number; mix?: Family[]; core?: number } = {}): BotResult {
  const order = rankSpots(w);
  const mix = opts.mix ?? ['archer', 'militia', 'mage', 'artillery', 'archer', 'militia', 'mage', 'archer', 'artillery', 'militia'];
  let think = 0;
  const maxTime = opts.maxTime ?? 1500;
  callWave(w);
  while (!w.outcome && w.time < maxTime) {
    step(w, STEP);
    w.events.length = 0;
    think -= STEP;
    if (opts.idle || think > 0) continue;
    think = 0.5;
    // A core of towers first; then upgrades whenever affordable, expanding when not.
    const free = order.filter((i) => w.spots[i] === 0);
    const core = Math.min(opts.core ?? 5, w.level.spots.length);
    const fam = mix[(w.level.spots.length - free.length) % mix.length];
    if (free.length && w.towers.length < core) {
      build(w, free[0], fam);
      continue;
    }
    let did = false;
    for (const t of [...w.towers].sort((a, b) => a.def.tier - b.def.tier)) {
      const ups = upgradesFrom(t.def.id, w.level.maxTier);
      if (ups.length) {
        const pick = ups[(t.spot + t.id) % ups.length];
        if (upgrade(w, t.id, pick.id)) {
          did = true;
          break;
        }
        continue;
      }
      for (const a of t.def.abilities ?? []) {
        const c = abilityCost(w, t.id, a.id);
        if (c !== null && w.gold >= c && buyAbility(w, t.id, a.id)) {
          did = true;
          break;
        }
      }
      if (did) break;
    }
    if (!did && free.length && w.towers.length < core + Math.floor(w.waveIndex / 2)) build(w, free[0], fam);
    // Spells.
    if (w.spells.starfall <= 0) {
      const g = densest(w, 640, 360, 2000, 70);
      if (g && g.n >= 4) castSpell(w, 'starfall', g.x, g.y);
    }
    if (w.spells.levy <= 0) {
      const lead = w.enemies.filter((e) => !e.dead && !e.def.flying).sort((a, b) => remaining(w, a) - remaining(w, b))[0];
      if (lead && enemiesNear(w, lead.x, lead.y, 80).length >= 2) {
        const p = w.paths[lead.path].at(lead.s + 40);
        castSpell(w, 'levy', p.x, p.y);
      }
    }
  }
  return {
    outcome: w.outcome ?? 'timeout',
    lives: w.lives,
    time: Math.round(w.time),
    towers: w.towers.map((t) => t.def.id),
  };
}

export const ALL_TOWER_IDS = Object.keys(TOWERS);
export { FAMILIES };
