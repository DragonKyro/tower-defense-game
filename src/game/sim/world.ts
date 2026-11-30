// A World is one battle in progress. createWorld() builds it from a level,
// step() advances it by a fixed dt, and the command functions below are the
// only way the player changes it.

import { HEROES, heroLevel, heroScale, SPELLS } from '../data/heroes';
import { baseTower, SELL_RATIO, TOWERS, upgradesFrom } from '../data/towers';
import { PathGeom } from '../path';
import { hashString, Rng } from '../rng';
import type { Family, LevelDef } from '../types';
import { enemiesNear, fx, hurtEnemy, newId, releaseTarget, sfx, spawnEnemy } from './combat';
import { updateEnemies } from './enemies';
import { updateFx, updateProjectiles, updateZones } from './projectiles';
import type { Unit, World } from './state';
import { defaultRally, makeTower, refreshSoldiers, slotPos, updateTowers } from './towers';
import { heroPower, updateUnits } from './units';

export const STEP = 1 / 60;
export const WORLD_W = 1280;
export const WORLD_H = 720;
export const DEFAULT_WAVE_GAP = 22;

export interface WorldOptions {
  seed?: number;
  /** Hero ids to field (max 2) with their saved XP. */
  heroes?: { id: string; xp: number }[];
}

export function createWorld(level: LevelDef, opts: WorldOptions = {}): World {
  const w: World = {
    level,
    paths: level.paths.map((p, i) => new PathGeom(`p${i}`, p.points)),
    rng: new Rng(opts.seed ?? hashString(level.id)),
    time: 0,
    gold: level.gold,
    lives: level.lives,
    waveIndex: 0,
    nextWaveT: null,
    nextWaveDur: 0,
    runs: [],
    enemies: [],
    towers: [],
    units: [],
    projectiles: [],
    zones: [],
    fx: [],
    spells: Object.fromEntries(Object.keys(SPELLS).map((k) => [k, 0])),
    spots: level.spots.map(() => 0),
    heroes: [],
    events: [],
    outcome: null,
    nextId: 0,
    stats: { kills: 0, leaked: 0, goldEarned: 0, spent: 0 },
  };
  (opts.heroes ?? []).slice(0, 2).forEach((h, i) => addHero(w, h.id, h.xp, i));
  return w;
}

function addHero(w: World, id: string, xp: number, i: number): void {
  const def = HEROES[id];
  if (!def) return;
  const level = heroLevel(xp);
  const s = heroScale(level);
  const [hx, hy] = w.level.hero;
  const x = hx + i * 34;
  const y = hy + i * 10;
  const u: Unit = {
    id: newId(w),
    kind: 'hero',
    art: def.art,
    x,
    y,
    homeX: x,
    homeY: y,
    hp: def.hp * s,
    maxHp: def.hp * s,
    armor: def.armor,
    mr: def.mr,
    dmg: [def.dmg[0] * s, def.dmg[1] * s],
    interval: def.interval,
    cd: 0,
    speed: def.speed,
    dodge: 0,
    cleave: 1,
    target: 0,
    tower: 0,
    slot: i,
    dead: false,
    deadT: 0,
    life: Infinity,
    regen: def.regen,
    calm: 0,
    stun: 0,
    anim: { state: 'idle', t: 0, face: 1 },
    flash: 0,
    reach: 85,
    hero: { def, level, xp, xpGained: 0, skillCd: [3, 6], powerCd: 8, rcd: 0, shield: 0, ordered: false, buffT: 0, castT: 0 },
  };
  w.units.push(u);
  w.heroes.push(u.id);
}

/** Advance the battle by one fixed step. */
export function step(w: World, dt = STEP): void {
  if (w.outcome) {
    // Let death animations and FX play out under the results screen.
    updateFx(w, dt);
    return;
  }
  w.time += dt;
  for (const k of Object.keys(w.spells)) w.spells[k] = Math.max(0, w.spells[k] - dt);
  updateWaves(w, dt);
  updateEnemies(w, dt);
  updateUnits(w, dt);
  updateTowers(w, dt);
  updateProjectiles(w, dt);
  updateZones(w, dt);
  updateFx(w, dt);
  cleanup(w);

  if (w.lives <= 0) {
    w.outcome = 'lost';
    w.events.push({ type: 'lost' });
  } else if (w.waveIndex >= w.level.waves.length && w.runs.length === 0 && !w.enemies.some((e) => !e.dead && !e.leaked)) {
    w.outcome = 'won';
    w.events.push({ type: 'won' });
  }
}

function cleanup(w: World): void {
  if (w.enemies.some((e) => (e.dead && e.deadT > 1.2) || e.leaked)) w.enemies = w.enemies.filter((e) => !((e.dead && e.deadT > 1.2) || e.leaked));
  if (w.units.some((u) => u.dead && !u.hero && u.deadT > 1.2)) w.units = w.units.filter((u) => !(u.dead && !u.hero && u.deadT > 1.2));
}

// ------------------------------------------------------------------ waves

function updateWaves(w: World, dt: number): void {
  for (const r of w.runs) {
    r.t -= dt;
    while (r.t <= 0 && r.left > 0) {
      spawnEnemy(w, r.enemy, r.path);
      r.left--;
      r.t += r.every;
    }
  }
  w.runs = w.runs.filter((r) => r.left > 0);
  if (w.nextWaveT !== null) {
    w.nextWaveT -= dt;
    if (w.nextWaveT <= 0) startWave(w);
  }
}

function startWave(w: World): void {
  const wave = w.level.waves[w.waveIndex];
  if (!wave) return;
  for (const g of wave.groups) {
    w.runs.push({ wave: w.waveIndex, enemy: g.enemy, left: g.count, every: g.every, t: g.at ?? 0, path: g.path ?? 0 });
  }
  w.events.push({ type: 'wave', index: w.waveIndex });
  sfx(w, 'wavehorn');
  w.waveIndex++;
  // The next countdown starts once this wave has finished arriving.
  const arrive = Math.max(0, ...wave.groups.map((g) => (g.at ?? 0) + g.every * (g.count - 1)));
  if (w.waveIndex < w.level.waves.length) {
    w.nextWaveDur = arrive + (wave.next ?? DEFAULT_WAVE_GAP);
    w.nextWaveT = w.nextWaveDur;
  } else {
    w.nextWaveT = null;
  }
}

/** Gold the player would get for calling the next wave right now. */
export function earlyBonus(w: World): number {
  if (w.waveIndex === 0 || w.nextWaveT === null) return 0;
  return Math.max(0, Math.round(w.nextWaveT * 1.5));
}

/** Roads the next wave will use (for the call-wave buttons). */
export function nextWavePaths(w: World): number[] {
  const wave = w.level.waves[w.waveIndex];
  if (!wave) return [];
  return [...new Set(wave.groups.map((g) => g.path ?? 0))];
}

/** Player calls the next wave early (or starts the first one). */
export function callWave(w: World): boolean {
  if (w.outcome || w.waveIndex >= w.level.waves.length) return false;
  if (w.waveIndex > 0 && w.nextWaveT === null) return false;
  const bonus = earlyBonus(w);
  if (bonus > 0) {
    w.gold += bonus;
    fx(w, 'bonus', 640, 80, 1.2, { text: `+${bonus}` });
    // Calling early also shaves the skipped time off spell cooldowns.
    const skipped = w.nextWaveT ?? 0;
    for (const k of Object.keys(w.spells)) w.spells[k] = Math.max(0, w.spells[k] - skipped);
  }
  w.nextWaveT = null;
  startWave(w);
  return true;
}

// ------------------------------------------------------------------ towers

export function canBuild(w: World, spot: number, family: Family): boolean {
  return w.spots[spot] === 0 && w.gold >= baseTower(family).cost && !w.outcome;
}

export function build(w: World, spot: number, family: Family): boolean {
  if (!canBuild(w, spot, family)) return false;
  const def = baseTower(family);
  const t = makeTower(w, spot, def);
  w.gold -= def.cost;
  w.stats.spent += def.cost;
  w.towers.push(t);
  w.spots[spot] = t.id;
  fx(w, 'build', t.x, t.y, 0.6);
  sfx(w, 'build');
  return true;
}

export function upgrade(w: World, towerId: number, toId: string): boolean {
  const t = w.towers.find((x) => x.id === towerId);
  const to = TOWERS[toId];
  if (!t || !to || w.outcome) return false;
  if (!upgradesFrom(t.def.id, w.level.maxTier).some((d) => d.id === toId)) return false;
  if (w.gold < to.cost) return false;
  w.gold -= to.cost;
  w.stats.spent += to.cost;
  t.invested += to.cost;
  t.def = to;
  t.build = 0.35;
  t.cd = Math.min(t.cd, 0.3);
  refreshSoldiers(w, t);
  fx(w, 'upgrade', t.x, t.y, 0.8);
  sfx(w, 'upgrade');
  return true;
}

export function abilityCost(w: World, towerId: number, abilityId: string): number | null {
  const t = w.towers.find((x) => x.id === towerId);
  const a = t?.def.abilities?.find((x) => x.id === abilityId);
  if (!t || !a) return null;
  const rank = t.ab[abilityId] ?? 0;
  return rank >= a.costs.length ? null : a.costs[rank];
}

export function buyAbility(w: World, towerId: number, abilityId: string): boolean {
  const t = w.towers.find((x) => x.id === towerId);
  const cost = abilityCost(w, towerId, abilityId);
  if (!t || cost === null || w.gold < cost || w.outcome) return false;
  w.gold -= cost;
  w.stats.spent += cost;
  t.invested += cost;
  t.ab[abilityId] = (t.ab[abilityId] ?? 0) + 1;
  refreshSoldiers(w, t);
  fx(w, 'upgrade', t.x, t.y, 0.6);
  sfx(w, 'upgrade', 0.7);
  return true;
}

export const sellValue = (w: World, towerId: number) => {
  const t = w.towers.find((x) => x.id === towerId);
  return t ? Math.floor(t.invested * SELL_RATIO) : 0;
};

export function sell(w: World, towerId: number): boolean {
  const t = w.towers.find((x) => x.id === towerId);
  if (!t || w.outcome) return false;
  w.gold += sellValue(w, towerId);
  for (const id of [...t.slots, ...t.raised]) {
    const u = w.units.find((x) => x.id === id);
    if (u && !u.dead) {
      releaseTarget(w, u);
      u.dead = true;
      u.deadT = 0.6;
      u.anim = { state: 'death', t: 0.6, face: u.anim.face };
    }
  }
  w.towers = w.towers.filter((x) => x !== t);
  w.spots[t.spot] = 0;
  fx(w, 'sell', t.x, t.y, 0.7);
  sfx(w, 'sell');
  return true;
}

/** Move a militia tower's rally point (clamped to its range). */
export function setRally(w: World, towerId: number, x: number, y: number): boolean {
  const t = w.towers.find((tt) => tt.id === towerId);
  if (!t?.def.soldiers) return false;
  const dx = x - t.x;
  const dy = y - t.y;
  const d = Math.hypot(dx, dy);
  const r = t.def.range;
  if (d > r) {
    x = t.x + (dx / d) * r;
    y = t.y + (dy / d) * r;
  }
  t.rallyX = x;
  t.rallyY = y;
  for (let i = 0; i < t.slots.length; i++) {
    const u = w.units.find((uu) => uu.id === t.slots[i]);
    if (!u || u.dead) continue;
    releaseTarget(w, u);
    const p = slotPos(t, i);
    u.homeX = p.x;
    u.homeY = p.y;
  }
  fx(w, 'rally', x, y, 0.6);
  sfx(w, 'rally', 0.6);
  return true;
}

export { defaultRally };

// ------------------------------------------------------------------ heroes / spells

export function moveHero(w: World, heroId: number, x: number, y: number): boolean {
  const u = w.units.find((uu) => uu.id === heroId);
  if (!u?.hero || u.dead) return false;
  releaseTarget(w, u);
  u.homeX = Math.max(20, Math.min(WORLD_W - 20, x));
  u.homeY = Math.max(40, Math.min(WORLD_H - 10, y));
  u.hero.ordered = true;
  fx(w, 'moveto', u.homeX, u.homeY, 0.6);
  return true;
}

export function castHeroPower(w: World, heroId: number, x: number, y: number): boolean {
  const u = w.units.find((uu) => uu.id === heroId);
  return !!u && heroPower(w, u, x, y);
}

/** Point on any road nearest (x, y), or null if too far. */
export function snapToRoad(w: World, x: number, y: number, max = 70): { x: number; y: number; path: number; s: number } | null {
  let best: { x: number; y: number; path: number; s: number; d: number } | null = null;
  w.paths.forEach((p, i) => {
    const n = p.nearest(x, y);
    if (!best || n.d < best.d) best = { x: n.x, y: n.y, path: i, s: n.s, d: n.d };
  });
  const b = best as { x: number; y: number; path: number; s: number; d: number } | null;
  return b && b.d <= max ? b : null;
}

export function castSpell(w: World, id: string, x: number, y: number): boolean {
  const def = SPELLS[id];
  if (!def || w.spells[id] > 0 || w.outcome) return false;
  if (id === 'starfall') {
    for (let i = 0; i < 6; i++) {
      const a = w.rng.range(0, Math.PI * 2);
      const r = Math.sqrt(w.rng.next()) * def.radius * 0.8;
      const tx = x + Math.cos(a) * r;
      const ty = y + Math.sin(a) * r * 0.7;
      w.projectiles.push({
        id: newId(w), kind: 'star', team: 'player', x: tx + 160, y: ty - 520, z: 0, sx: tx + 160, sy: ty - 520, tx, ty, target: 0, t: 0, dur: 0.55, arc: 0,
        delay: 0.15 + i * 0.16, dmg: w.rng.range(55, 85), dkind: 'physical', splash: 52, hit: {}, from: 0, hero: 0, vx: 0, vy: 0, pierce: 0, hitIds: [], angle: 0, dead: false,
      });
    }
    sfx(w, 'cast');
  } else if (id === 'levy') {
    const road = snapToRoad(w, x, y);
    if (!road) return false;
    for (let i = 0; i < 2; i++) {
      const ox = road.x + (i ? 12 : -12);
      const oy = road.y + (i ? 4 : -4);
      w.units.push({
        id: newId(w), kind: 'levy', art: 'levy', x: ox, y: oy - 30, homeX: ox, homeY: oy, hp: 70, maxHp: 70, armor: 0, mr: 0, dmg: [3, 6], interval: 1, cd: 0.4,
        speed: 90, dodge: 0, cleave: 1, target: 0, tower: 0, slot: i, dead: false, deadT: 0, life: 20, regen: 0, calm: 0, stun: 0, anim: { state: 'walk', t: 0, face: 1 }, flash: 0, reach: 60,
      });
      fx(w, 'summon', ox, oy, 0.6);
    }
    sfx(w, 'horn');
  }
  w.spells[id] = def.cooldown;
  return true;
}

/** Damage everything in an area (used by tests and debugging). */
export function debugNuke(w: World, x: number, y: number, r: number): void {
  for (const e of enemiesNear(w, x, y, r)) hurtEnemy(w, e, 99999, 'true');
}

/** Stars for a win: 3 if few lives lost, 2 if some, 1 otherwise. */
export function starsFor(w: World): number {
  if (w.outcome !== 'won') return 0;
  const ratio = w.lives / w.level.lives;
  return ratio >= 0.9 ? 3 : ratio >= 0.3 ? 2 : 1;
}

export const heroUnits = (w: World) => w.heroes.map((id) => w.units.find((u) => u.id === id)!).filter(Boolean);
