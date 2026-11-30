// Soldiers, levies, skeletons and heroes: claim enemies near their post,
// walk over, block, and trade blows. Heroes also shoot and auto-cast skills.

import { roll } from '../math';
import {
  applyEffect,
  bodyY,
  enemiesNear,
  fx,
  hurtEnemy,
  newId,
  releaseTarget,
  remaining,
  sfx,
} from './combat';
import type { Enemy, Unit, World } from './state';

const MELEE = 22;

function setAnim(u: Unit, state: Unit['anim']['state']): void {
  if (u.anim.state !== state) {
    u.anim.state = state;
    u.anim.t = 0;
  }
}

export function updateUnits(w: World, dt: number): void {
  for (const u of w.units) {
    u.anim.t += dt;
    if (u.flash > 0) u.flash -= dt;
    if (u.dead) {
      u.deadT += dt;
      if (u.hero && u.deadT >= u.hero.def.respawn) reviveHero(w, u);
      continue;
    }
    u.life -= dt;
    if (u.life <= 0) {
      u.dead = true;
      u.deadT = 0;
      u.anim = { state: 'death', t: 0, face: u.anim.face };
      releaseTarget(w, u);
      continue;
    }
    if (u.hero) tickHero(w, u, dt);
    if (u.stun > 0) {
      u.stun -= dt;
      setAnim(u, 'idle');
      continue;
    }
    // Healing auras and regen.
    u.calm += dt;
    const tw = u.tower ? w.towers.find((t) => t.id === u.tower) : undefined;
    let regen = u.regen;
    if (tw?.ab.line && u.target) regen += tw.def.abilities!.find((a) => a.id === 'line')!.v.regen[tw.ab.line - 1];
    if (tw?.ab.hide && !u.target) regen += tw.def.abilities!.find((a) => a.id === 'hide')!.v.regen[tw.ab.hide - 1];
    for (const z of w.zones) if (z.kind === 'banner' && (u.x - z.x) ** 2 + (u.y - z.y) ** 2 <= z.r * z.r) regen += 15;
    if (regen > 0 && (u.calm > 2.5 || (tw?.ab.line && u.target) || regen > u.regen)) u.hp = Math.min(u.maxHp, u.hp + regen * dt);

    if (u.hero?.ordered) {
      // Walking to a player-picked spot: ignore enemies until there.
      if (moveTo(u, u.homeX, u.homeY, dt)) u.hero.ordered = false;
      continue;
    }
    if (u.hero && u.hero.castT > 0) continue;

    let target = u.target ? w.enemies.find((e) => e.id === u.target) : undefined;
    if (target && (target.dead || target.leaked || target.reviveT > 0 || target.def.flying || tooFar(u, target))) {
      releaseTarget(w, u);
      target = undefined;
    }
    if (!target) {
      target = claim(w, u);
      if (target) u.target = target.id;
    }

    if (target) {
      // Stand beside the enemy, on the side we came from.
      const side = u.x <= target.x ? -1 : 1;
      const gx = target.x + side * 18;
      const gy = target.y + 2;
      const arrived = moveTo(u, gx, gy, dt);
      if (arrived || (u.x - target.x) ** 2 + (u.y - target.y) ** 2 < MELEE * MELEE) {
        u.anim.face = target.x < u.x ? -1 : 1;
        meleeTick(w, u, target, dt);
      }
      continue;
    }

    // Ranged heroes shoot when nothing is in melee.
    if (u.hero?.def.ranged && heroShoot(w, u, dt)) continue;
    if (!moveTo(u, u.homeX, u.homeY, dt)) continue;
    if (u.anim.state !== 'attack' || u.anim.t > 0.4) setAnim(u, 'idle');
  }
}

function tooFar(u: Unit, e: Enemy): boolean {
  const lim = u.reach + 50;
  return (e.x - u.homeX) ** 2 + (e.y - u.homeY) ** 2 > lim * lim;
}

/** Pick an enemy near our post: free ones first, else gang up on a blocked one. */
function claim(w: World, u: Unit): Enemy | undefined {
  let free: Enemy | undefined;
  let freeD = Infinity;
  let busy: Enemy | undefined;
  let busyD = Infinity;
  const r2 = u.reach * u.reach;
  for (const e of w.enemies) {
    if (e.dead || e.leaked || e.def.flying || e.def.ethereal || e.reviveT > 0) continue;
    const dh = (e.x - u.homeX) ** 2 + (e.y - u.homeY) ** 2;
    if (dh > r2) continue;
    const d = (e.x - u.x) ** 2 + (e.y - u.y) ** 2 - remaining(w, e) * 0.5;
    if (!e.blocker) {
      if (d < freeD) {
        freeD = d;
        free = e;
      }
    } else if (d < busyD) {
      busyD = d;
      busy = e;
    }
  }
  if (free) {
    free.blocker = u.id;
    return free;
  }
  return busy;
}

/** Step toward (x, y). Returns true once there. */
function moveTo(u: Unit, x: number, y: number, dt: number): boolean {
  const dx = x - u.x;
  const dy = y - u.y;
  const d = Math.hypot(dx, dy);
  if (d < 2) {
    u.x = x;
    u.y = y;
    return true;
  }
  const step = Math.min(d, u.speed * dt);
  u.x += (dx / d) * step;
  u.y += (dy / d) * step;
  if (Math.abs(dx) > 0.5) u.anim.face = dx < 0 ? -1 : 1;
  setAnim(u, 'walk');
  return false;
}

function meleeTick(w: World, u: Unit, e: Enemy, dt: number): void {
  u.cd -= dt;
  if (u.cd > 0) {
    if (u.anim.state !== 'attack' || u.anim.t > 0.4) setAnim(u, 'idle');
    return;
  }
  u.cd = u.interval;
  u.anim.state = 'attack';
  u.anim.t = 0;
  const tw = u.tower ? w.towers.find((t) => t.id === u.tower) : undefined;
  const src = { tower: tw?.id, hero: u.hero ? u.id : undefined };
  let dmg = roll(u.dmg, w.rng.next());
  if (tw?.def.id === 'militia_pike' && (e.def.size === 'large' || e.def.size === 'boss')) dmg *= 1.5;

  // First-strike abilities (Brace, Gore Charge).
  if (tw && !e.struck.includes(u.id)) {
    e.struck.push(u.id);
    if (tw.ab.brace) {
      dmg += tw.def.abilities!.find((a) => a.id === 'brace')!.v.dmg[tw.ab.brace - 1];
      fx(w, 'brace', e.x, bodyY(e), 0.4);
    }
    if (tw.ab.gore) {
      const g = tw.def.abilities!.find((a) => a.id === 'gore')!.v;
      dmg += g.dmg[tw.ab.gore - 1];
      if (e.def.size !== 'boss') e.push = -g.push[tw.ab.gore - 1];
      fx(w, 'gore', e.x, bodyY(e), 0.45);
      sfx(w, 'charge');
    }
  }
  hurtEnemy(w, e, dmg, 'physical', src);
  sfx(w, 'clang', 0.35);
  // Cleave onto neighbours (halberds).
  if (u.cleave > 1) {
    let extra = u.cleave - 1;
    for (const o of enemiesNear(w, e.x, e.y, 36, { air: false })) {
      if (o === e || extra <= 0) continue;
      hurtEnemy(w, o, dmg * 0.6, 'physical', src);
      extra--;
    }
  }
  // Bastion Shield Slam.
  if (tw?.ab.slam && !e.dead) {
    const v = tw.def.abilities!.find((a) => a.id === 'slam')!.v;
    if (w.rng.chance(v.chance[tw.ab.slam - 1])) {
      hurtEnemy(w, e, v.dmg[tw.ab.slam - 1], 'physical', src);
      applyEffect(e, { kind: 'stun', t: v.stun[tw.ab.slam - 1] });
      fx(w, 'stars', e.x, bodyY(e) - 14, 0.8);
    }
  }
  // Duelist Whirling Steel.
  if (tw?.ab.whirl) {
    const v = tw.def.abilities!.find((a) => a.id === 'whirl')!.v;
    const key = `whirl${u.slot}`;
    if ((tw.timers[key] ?? 0) <= w.time) {
      tw.timers[key] = w.time + v.cd[tw.ab.whirl - 1];
      for (const o of enemiesNear(w, u.x, u.y, 45, { air: false })) hurtEnemy(w, o, v.dmg[tw.ab.whirl - 1], 'physical', src);
      fx(w, 'whirl', u.x, u.y - 12, 0.4);
    }
  }
  fx(w, 'hit', e.x, bodyY(e), 0.22);
}

// ------------------------------------------------------------------ heroes

function heroShoot(w: World, u: Unit, dt: number): boolean {
  const h = u.hero!;
  const r = h.def.ranged!;
  h.rcd -= dt;
  let best: Enemy | undefined;
  let bd = Infinity;
  for (const e of enemiesNear(w, u.x, u.y, r.range)) {
    const d = remaining(w, e);
    if (d < bd) {
      bd = d;
      best = e;
    }
  }
  if (!best) return false;
  u.anim.face = best.x < u.x ? -1 : 1;
  if (h.rcd <= 0) {
    h.rcd = r.interval;
    u.anim.state = 'attack';
    u.anim.t = 0;
    const s = 1 + 0.08 * (h.level - 1);
    shoot(w, u, best, roll(r.dmg, w.rng.next()) * s, r.projectile === 'arrow' ? 'arrow' : 'firebolt');
  } else if (u.anim.state !== 'attack' || u.anim.t > 0.4) setAnim(u, 'idle');
  return true;
}

export function shoot(w: World, u: Unit, e: Enemy, dmg: number, kind: 'arrow' | 'firebolt', extra: Partial<{ splash: number }> = {}): void {
  const r = u.hero?.def.ranged;
  const sy = u.y - 22;
  const ty = bodyY(e);
  const d = Math.hypot(e.x - u.x, ty - sy);
  w.projectiles.push({
    id: newId(w),
    kind,
    team: 'player',
    x: u.x,
    y: sy,
    z: 0,
    sx: u.x,
    sy,
    tx: e.x,
    ty,
    target: e.id,
    t: 0,
    dur: Math.max(0.2, d / (kind === 'arrow' ? 480 : 320)),
    arc: kind === 'arrow' ? Math.min(40, d * 0.2) : 6,
    delay: 0,
    dmg,
    dkind: r?.kind ?? 'physical',
    splash: extra.splash ?? r?.splash ?? 0,
    hit: {},
    from: 0,
    hero: u.id,
    vx: 0,
    vy: 0,
    pierce: 0,
    hitIds: [],
    angle: 0,
    dead: false,
  });
}

function tickHero(w: World, u: Unit, dt: number): void {
  const h = u.hero!;
  h.skillCd[0] -= dt;
  h.skillCd[1] -= dt;
  h.powerCd -= dt;
  if (h.buffT > 0) h.buffT -= dt;
  if (h.castT > 0) {
    h.castT -= dt;
    return;
  }
  if (u.stun > 0 || h.ordered) return;
  const s = 1 + 0.08 * (h.level - 1);
  const id = h.def.id;
  const src = { hero: u.id };

  if (id === 'brenna') {
    if (h.skillCd[0] <= 0) {
      const near = enemiesNear(w, u.x, u.y, 60, { air: false });
      if (near.length >= (u.target ? 1 : 2)) {
        h.skillCd[0] = h.def.skills[0].cooldown;
        for (const e of near) {
          hurtEnemy(w, e, roll([30, 50], w.rng.next()) * s, 'physical', src);
          applyEffect(e, { kind: 'stun', t: 1 });
        }
        fx(w, 'shockwave', u.x, u.y, 0.5, { r: 60 });
        cast(u, 0.35);
        sfx(w, 'slam');
      }
    }
    if (h.skillCd[1] <= 0) {
      const allies = w.units.filter((o) => !o.dead && (o.x - u.x) ** 2 + (o.y - u.y) ** 2 < 110 * 110);
      const hurt = allies.some((o) => o.hp < o.maxHp * 0.7);
      if (hurt) {
        h.skillCd[1] = h.def.skills[1].cooldown;
        for (const o of allies) o.hp = Math.min(o.maxHp, o.hp + o.maxHp * 0.25);
        h.buffT = 5;
        fx(w, 'rallycry', u.x, u.y, 0.9, { r: 110 });
        cast(u, 0.5);
        sfx(w, 'horn');
      }
    }
  } else if (id === 'wren') {
    if (h.skillCd[0] <= 0) {
      const targets = enemiesNear(w, u.x, u.y, 190).slice(0, 5);
      if (targets.length >= 2) {
        h.skillCd[0] = h.def.skills[0].cooldown;
        for (const e of targets) shoot(w, u, e, 25 * s, 'arrow');
        cast(u, 0.35);
      }
    }
    if (h.skillCd[1] <= 0) {
      // Trap the road just ahead of the leading enemy in range.
      const lead = enemiesNear(w, u.x, u.y, 200, { air: false }).sort((a, b) => remaining(w, a) - remaining(w, b))[0];
      if (lead) {
        h.skillCd[1] = h.def.skills[1].cooldown;
        const p = w.paths[lead.path].at(lead.s + 50);
        w.zones.push({ id: newId(w), kind: 'snare', x: p.x, y: p.y, r: 26, t: 10, dur: 10, dps: 0, slow: 0, uses: 3, tick: 0, from: 0, hero: u.id });
        cast(u, 0.3);
      }
    }
  } else if (id === 'oswin') {
    if (h.skillCd[0] <= 0) {
      const group = densest(w, u.x, u.y, 180, 50);
      if (group && group.n >= 2) {
        h.skillCd[0] = h.def.skills[0].cooldown;
        for (const e of enemiesNear(w, group.x, group.y, 50, { air: false })) {
          hurtEnemy(w, e, 80 * s, 'magic', src);
          applyEffect(e, { kind: 'burn', t: 3, dps: 8 * s });
        }
        fx(w, 'pillar', group.x, group.y, 0.9, { r: 50 });
        cast(u, 0.5);
        sfx(w, 'fire');
      }
    }
    if (h.skillCd[1] <= 0 && (u.target || u.hp < u.maxHp * 0.8)) {
      h.skillCd[1] = h.def.skills[1].cooldown;
      h.shield = 140 * s;
      cast(u, 0.4);
      sfx(w, 'shield');
    }
  }
}

function cast(u: Unit, t: number): void {
  u.hero!.castT = t;
  u.anim = { state: 'cast', t: 0, face: u.anim.face };
}

/** Centre of the densest cluster of ground enemies within range. */
export function densest(w: World, x: number, y: number, range: number, r: number): { x: number; y: number; n: number } | null {
  const cands = enemiesNear(w, x, y, range, { air: false });
  let best: { x: number; y: number; n: number } | null = null;
  for (const c of cands) {
    const n = cands.filter((o) => (o.x - c.x) ** 2 + (o.y - c.y) ** 2 <= r * r).length;
    if (!best || n > best.n) best = { x: c.x, y: c.y, n };
  }
  return best;
}

function reviveHero(w: World, u: Unit): void {
  u.dead = false;
  u.hp = u.maxHp;
  u.deadT = 0;
  u.x = w.level.hero[0];
  u.y = w.level.hero[1];
  u.homeX = u.x;
  u.homeY = u.y;
  u.target = 0;
  u.stun = 0;
  u.anim = { state: 'cast', t: 0, face: 1 };
  fx(w, 'respawn', u.x, u.y, 0.9);
  sfx(w, 'respawn');
}

/** Hero power at a point (player-targeted). */
export function heroPower(w: World, u: Unit, x: number, y: number): boolean {
  const h = u.hero;
  if (!h || u.dead || h.powerCd > 0) return false;
  const p = h.def.power;
  const s = 1 + 0.08 * (h.level - 1);
  h.powerCd = p.cooldown;
  if (h.def.id === 'brenna') {
    w.zones.push({ id: newId(w), kind: 'banner', x, y, r: p.radius, t: 8, dur: 8, dps: 0, slow: 0.35, uses: 0, tick: 0, from: 0, hero: u.id });
    fx(w, 'bannerdrop', x, y, 0.6);
    sfx(w, 'horn');
  } else if (h.def.id === 'wren') {
    fx(w, 'hawk', x, y, 0.9, { r: p.radius });
    for (const e of enemiesNear(w, x, y, p.radius)) {
      hurtEnemy(w, e, 220 * s, 'physical', { hero: u.id });
      applyEffect(e, { kind: 'mark', t: 6, amt: 0.15 });
    }
    sfx(w, 'hawk');
  } else {
    w.zones.push({ id: newId(w), kind: 'wildfire', x, y, r: p.radius, t: 6, dur: 6, dps: 40 * s, slow: 0, uses: 0, tick: 0, from: 0, hero: u.id });
    sfx(w, 'fire');
  }
  return true;
}
