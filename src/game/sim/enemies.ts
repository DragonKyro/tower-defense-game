// Enemy behaviour: walk the road, fight blockers, shoot, cast, tick effects.

import { roll } from '../math';
import { bodyY, fx, hurtEnemy, hurtUnit, isRooted, isStunned, newId, sfx, slowFactor, spawnEnemy } from './combat';
import type { Enemy, Unit, World } from './state';

const tmp = { x: 0, y: 0, tx: 1, ty: 0 };

function setAnim(e: Enemy, state: Enemy['anim']['state']): void {
  if (e.anim.state !== state) {
    e.anim.state = state;
    e.anim.t = 0;
  }
}

export function updateEnemies(w: World, dt: number): void {
  for (const e of w.enemies) {
    e.anim.t += dt;
    if (e.flash > 0) e.flash -= dt;
    if (e.dead) {
      e.deadT += dt;
      continue;
    }
    if (e.leaked) continue;
    if (e.reviveT > 0) {
      e.reviveT -= dt;
      if (e.reviveT <= 0) e.anim = { state: 'cast', t: 0, face: e.anim.face };
      continue;
    }
    tickEffects(w, e, dt);
    if (e.dead) continue;
    if (e.def.regen && !e.effects.some((f) => f.kind === 'burn')) e.hp = Math.min(e.maxHp, e.hp + e.def.regen * dt);

    const stunned = isStunned(e);
    const rooted = isRooted(e);
    validateBlocker(w, e);
    if (!stunned) abilities(w, e, dt);

    // Knockback from charges.
    if (e.push !== 0) {
      const step = Math.sign(e.push) * Math.min(Math.abs(e.push), 160 * dt);
      e.s = Math.max(0, e.s + step);
      e.push -= step;
      placeOnRoad(w, e);
      continue;
    }

    const blocker = e.blocker ? w.units.find((u) => u.id === e.blocker) : undefined;
    if (blocker && (blocker.x - e.x) ** 2 + (blocker.y - e.y) ** 2 < 30 * 30) e.engaged = true;

    if (stunned) {
      setAnim(e, 'idle');
      continue;
    }

    if (e.engaged && blocker) {
      // Melee the blocker.
      e.anim.face = blocker.x < e.x ? -1 : 1;
      e.cd -= dt;
      if (e.cd <= 0) {
        e.cd = e.def.melee.interval;
        setAnim(e, 'attack');
        e.anim.t = 0;
        hurtUnit(w, blocker, roll(e.def.melee.dmg, w.rng.next()), 'physical');
        fx(w, 'hit', blocker.x, blocker.y - 14, 0.25);
      } else if (e.anim.state !== 'attack' || e.anim.t > 0.45) setAnim(e, 'idle');
      continue;
    }

    // Ranged enemies stop to shoot soldiers in range.
    if (e.def.ranged && !e.blocker) {
      const r = e.def.ranged;
      e.rcd -= dt;
      // Ranged enemies pause only for the throw itself, then keep walking:
      // stopping until a soldier came over could stall a level forever when
      // the soldier's post is out of its reach.
      const target = nearestUnit(w, e.x, e.y, r.range);
      if (target && e.rcd <= 0) {
        e.rcd = r.interval;
        e.shooting = target.id;
        e.anim = { state: 'attack', t: 0, face: target.x < e.x ? -1 : 1 };
        launchEnemyShot(w, e, target);
        continue;
      }
      if (e.anim.state === 'attack' && e.anim.t < 0.4) continue;
      e.shooting = 0;
    }

    if (rooted) {
      setAnim(e, 'idle');
      continue;
    }
    if (e.anim.state === 'cast' && e.anim.t < 0.6) continue;

    // Walk. A claimed enemy keeps walking until its blocker reaches it.
    const speed = e.def.speed * slowFactor(e, w);
    e.s += speed * dt;
    const path = w.paths[e.path];
    if (e.s >= path.length) {
      e.leaked = true;
      w.lives = Math.max(0, w.lives - e.def.lives);
      w.stats.leaked++;
      w.events.push({ type: 'leak', lives: e.def.lives });
      sfx(w, 'leak');
      if (e.blocker) {
        const u = w.units.find((x) => x.id === e.blocker);
        if (u && u.target === e.id) u.target = 0;
      }
      continue;
    }
    placeOnRoad(w, e);
    setAnim(e, 'walk');
  }
}

function placeOnRoad(w: World, e: Enemy): void {
  const p = w.paths[e.path].laned(e.s, e.lane, tmp);
  if (Math.abs(p.tx) > 0.15) e.anim.face = p.tx > 0 ? 1 : -1;
  e.x = p.x;
  e.y = p.y;
}

function validateBlocker(w: World, e: Enemy): void {
  if (!e.blocker) {
    e.engaged = false;
    return;
  }
  const u = w.units.find((x) => x.id === e.blocker);
  if (!u || u.dead || u.target !== e.id) {
    e.blocker = 0;
    e.engaged = false;
  }
}

function tickEffects(w: World, e: Enemy, dt: number): void {
  for (const f of e.effects) {
    f.t -= dt;
    if (f.dps) hurtEnemy(w, e, f.dps * dt, 'true');
  }
  e.effects = e.effects.filter((f) => f.t > 0);
}

function nearestUnit(w: World, x: number, y: number, r: number): Unit | undefined {
  let best: Unit | undefined;
  let bd = r * r;
  for (const u of w.units) {
    if (u.dead) continue;
    const d = (u.x - x) ** 2 + (u.y - y) ** 2;
    if (d <= bd) {
      bd = d;
      best = u;
    }
  }
  return best;
}

function launchEnemyShot(w: World, e: Enemy, u: Unit): void {
  const r = e.def.ranged!;
  const sy = bodyY(e);
  const d = Math.hypot(u.x - e.x, u.y - sy);
  w.projectiles.push({
    id: newId(w),
    kind: r.projectile,
    team: 'enemy',
    x: e.x,
    y: sy,
    z: 0,
    sx: e.x,
    sy,
    tx: u.x,
    ty: u.y - 14,
    target: u.id,
    t: 0,
    dur: Math.max(0.25, d / 260),
    arc: r.projectile === 'spit' ? 30 : 8,
    delay: 0,
    dmg: roll(r.dmg, w.rng.next()),
    dkind: r.kind,
    splash: 0,
    hit: {},
    from: e.id,
    hero: 0,
    vx: 0,
    vy: 0,
    pierce: 0,
    hitIds: [],
    angle: 0,
    dead: false,
  });
}

/** Heal, summon, hex and slam: each on its own timer, one cast per frame. */
function abilities(w: World, e: Enemy, dt: number): void {
  const d = e.def;
  const tm = e.timers;
  const tick = (k: string, first: number) => {
    tm[k] = (tm[k] ?? first) - dt;
    return tm[k] <= 0;
  };
  const cast = (face = e.anim.face) => {
    e.anim = { state: 'cast', t: 0, face };
  };

  if (d.heal && tick('heal', 2)) {
    tm.heal = 1;
    let healed = false;
    for (const o of w.enemies) {
      if (o.dead || o.leaked || o.hp >= o.maxHp) continue;
      if ((o.x - e.x) ** 2 + (o.y - e.y) ** 2 > d.heal.radius ** 2) continue;
      o.hp = Math.min(o.maxHp, o.hp + d.heal.amount);
      healed = true;
    }
    if (healed) {
      tm.heal = d.heal.interval;
      fx(w, 'healpulse', e.x, e.y, 0.8, { r: d.heal.radius });
      cast();
      return;
    }
  }
  if (d.slam && tick('slam', 3)) {
    const victims = w.units.filter((u) => !u.dead && (u.x - e.x) ** 2 + (u.y - e.y) ** 2 <= d.slam!.radius ** 2);
    if (victims.length) {
      tm.slam = d.slam.interval;
      for (const u of victims) {
        hurtUnit(w, u, d.slam.dmg, 'physical', false);
        u.stun = Math.max(u.stun, d.slam.stun);
      }
      fx(w, d.id === 'pyrrhax' ? 'firebreath' : 'shockwave', e.x, e.y, 0.7, { r: d.slam.radius, a: e.anim.face });
      sfx(w, d.id === 'pyrrhax' ? 'fire' : 'slam');
      cast();
      return;
    }
    tm.slam = 1;
  }
  if (d.hex && tick('hex', 4)) {
    const tower = w.towers
      .filter((t) => t.hexT <= 0 && (t.x - e.x) ** 2 + (t.y - e.y) ** 2 <= d.hex!.range ** 2)
      .sort((a, b) => (a.x - e.x) ** 2 + (a.y - e.y) ** 2 - ((b.x - e.x) ** 2 + (b.y - e.y) ** 2))[0];
    if (tower) {
      tm.hex = d.hex.interval;
      tower.hexT = d.hex.duration;
      fx(w, 'hexbeam', e.x, bodyY(e), 0.6, { x2: tower.x, y2: tower.y - 40 });
      sfx(w, 'hex');
      cast(tower.x < e.x ? -1 : 1);
      return;
    }
    tm.hex = 1.5;
  }
  if (d.summon && tick('summon', d.summon.interval * 0.6)) {
    tm.summon = d.summon.interval;
    for (let i = 0; i < d.summon.count; i++) {
      const m = spawnEnemy(w, d.summon.id, e.path, Math.max(0, e.s - 20 - i * 12));
      fx(w, 'summon', m.x, m.y, 0.6);
    }
    cast();
    sfx(w, 'summon');
  }
}
