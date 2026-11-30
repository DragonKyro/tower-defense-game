// Projectile flight and impact, plus ground zones (fire, tar, blizzard,
// banners, snares).

import { applyEffect, bodyY, enemiesNear, fx, hurtEnemy, hurtUnit, killEnemy, newId, sfx } from './combat';
import type { Enemy, Projectile, World } from './state';

export function updateProjectiles(w: World, dt: number): void {
  for (const p of w.projectiles) {
    if (p.dead) continue;
    if (p.delay > 0) {
      p.delay -= dt;
      continue;
    }
    p.t += dt;
    const k = Math.min(1, p.t / p.dur);

    if (p.kind === 'ballista') {
      straight(w, p, dt);
      continue;
    }

    if (p.team === 'enemy') {
      const u = w.units.find((x) => x.id === p.target);
      if (u && !u.dead) {
        p.tx = u.x;
        p.ty = u.y - 14;
      }
    } else if (p.target && (p.kind === 'arrow' || p.kind === 'bolt' || p.kind === 'harpoon' || p.kind === 'deadeye' || p.kind === 'firebolt')) {
      // Track the target so arrows curve onto moving enemies.
      const e = w.enemies.find((x) => x.id === p.target);
      if (e && !e.dead) {
        p.tx = e.x;
        p.ty = bodyY(e);
      }
    }

    const px = p.x;
    const py = p.y - p.z;
    if (p.kind === 'star' || p.kind === 'stormarrow') {
      p.x = p.sx + (p.tx - p.sx) * k * k;
      p.y = p.sy + (p.ty - p.sy) * k * k;
      p.z = 0;
    } else {
      p.x = p.sx + (p.tx - p.sx) * k;
      p.y = p.sy + (p.ty - p.sy) * k;
      p.z = p.arc * 4 * k * (1 - k);
    }
    p.angle = Math.atan2(p.y - p.z - py, p.x - px);
    if (k >= 1) impact(w, p);
  }
  w.projectiles = w.projectiles.filter((p) => !p.dead);
}

function straight(w: World, p: Projectile, dt: number): void {
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  for (const e of w.enemies) {
    if (e.dead || e.leaked || p.hitIds.includes(e.id)) continue;
    if ((e.x - p.x) ** 2 + (bodyY(e) - p.y) ** 2 > (e.def.radius + 8) ** 2) continue;
    p.hitIds.push(e.id);
    hurtEnemy(w, e, p.dmg, p.dkind, { tower: p.from });
    fx(w, 'hit', e.x, bodyY(e), 0.2);
    if (p.hitIds.length >= p.pierce) {
      p.dead = true;
      return;
    }
  }
  if (p.t >= p.dur || p.x < -50 || p.x > 1330 || p.y < -50 || p.y > 770) p.dead = true;
}

function impact(w: World, p: Projectile): void {
  p.dead = true;
  if (p.team === 'enemy') {
    const u = w.units.find((x) => x.id === p.target);
    if (u && !u.dead) hurtUnit(w, u, p.dmg, p.dkind);
    fx(w, p.kind === 'hex' ? 'hexpop' : 'splat', p.tx, p.ty, 0.35, p.kind === 'snowball' ? { text: undefined, a: 1 } : {});
    return;
  }
  const src = { tower: p.from || undefined, hero: p.hero || undefined, raise: p.hit.raise };

  if (p.kind === 'shell' || p.kind === 'tar' || p.kind === 'bomblet' || p.kind === 'star' || p.kind === 'stormarrow') {
    const victims = enemiesNear(w, p.tx, p.ty, p.splash, { air: false });
    for (const e of victims) {
      const d = Math.hypot(e.x - p.tx, e.y - p.ty);
      const falloff = 1 - 0.4 * Math.min(1, d / Math.max(1, p.splash));
      hurtEnemy(w, e, p.dmg * falloff, p.dkind, src);
      if (p.hit.stun) applyEffect(e, { kind: 'stun', t: p.hit.stun });
      if (p.kind === 'star') applyEffect(e, { kind: 'burn', t: 3, dps: 10 });
      if (p.hit.tar) {
        applyEffect(e, { kind: 'slow', t: 3, amt: p.hit.tar.slow });
        if (p.hit.tar.root) applyEffect(e, { kind: 'root', t: p.hit.tar.root, vis: 'tar' });
      }
    }
    if (p.kind === 'tar') {
      const fire = p.hit.tar?.fire ?? 0;
      w.zones.push({ id: newId(w), kind: fire ? 'fire' : 'tar', x: p.tx, y: p.ty, r: p.splash * 0.7, t: 4, dur: 4, dps: fire, slow: p.hit.tar?.slow ?? 0.5, uses: 0, tick: 0, from: p.from, hero: 0 });
      fx(w, 'tarsplash', p.tx, p.ty, 0.5, { r: p.splash });
      sfx(w, 'splat', 0.6);
    } else if (p.kind === 'stormarrow') {
      if (victims.length) fx(w, 'hit', p.tx, p.ty - 10, 0.2);
    } else if (p.kind === 'bomblet') {
      fx(w, 'boom', p.tx, p.ty, 0.4, { r: p.splash });
    } else {
      fx(w, 'explosion', p.tx, p.ty, 0.7, { r: p.splash });
      sfx(w, p.kind === 'star' ? 'starfall' : 'boom', 0.6);
    }
    if (p.hit.cluster) {
      for (let i = 0; i < p.hit.cluster.n; i++) {
        const a = (i / p.hit.cluster.n) * Math.PI * 2 + w.rng.range(-0.3, 0.3);
        const r = w.rng.range(30, 60);
        const tx = p.tx + Math.cos(a) * r;
        const ty = p.ty + Math.sin(a) * r * 0.7;
        w.projectiles.push({ ...p, id: newId(w), kind: 'bomblet', sx: p.tx, sy: p.ty, x: p.tx, y: p.ty, tx, ty, t: 0, dur: 0.45, arc: 30, delay: i * 0.04, dmg: p.hit.cluster.dmg, splash: 26, hit: {}, dead: false });
      }
    }
    return;
  }

  const e = w.enemies.find((x) => x.id === p.target);
  if (!e || e.dead) return;
  onHit(w, p, e, src);
}

function onHit(w: World, p: Projectile, e: Enemy, src: { tower?: number; hero?: number; raise?: boolean }): void {
  const h = p.hit;
  if (h.unmake && e.def.size !== 'boss' && w.rng.chance(h.unmake)) {
    fx(w, 'unmake', e.x, bodyY(e), 0.7);
    sfx(w, 'unmake');
    killEnemy(w, e, src);
    return;
  }
  hurtEnemy(w, e, p.dmg, p.dkind, src);
  if (p.splash > 0) {
    for (const o of enemiesNear(w, e.x, e.y, p.splash)) if (o !== e) hurtEnemy(w, o, p.dmg * 0.5, p.dkind, src);
  }
  for (const f of h.effects ?? []) applyEffect(e, f);
  for (const f of h.effects ?? []) if (p.splash > 0 && f.kind === 'slow') for (const o of enemiesNear(w, e.x, e.y, p.splash)) applyEffect(o, f);
  if (h.freeze && w.rng.chance(h.freeze.chance)) applyEffect(e, { kind: 'stun', t: h.freeze.dur, vis: 'ice' });
  if (h.chain) {
    const done = [e.id];
    let cur: Enemy = e;
    const pts = [e.x, bodyY(e)];
    for (let i = 0; i < h.chain.jumps; i++) {
      const from: Enemy = cur;
      const next = enemiesNear(w, from.x, from.y, 110).filter((o) => !done.includes(o.id))[0];
      if (!next) break;
      done.push(next.id);
      pts.push(next.x, bodyY(next));
      hurtEnemy(w, next, p.dmg * h.chain.mult, p.dkind, src);
      cur = next;
    }
    if (pts.length > 2) fx(w, 'arcane', e.x, bodyY(e), 0.35, { pts });
  }
  const kind = p.kind === 'bolt' ? (p.hit.raise ? 'necrohit' : p.hit.freeze || p.hit.effects?.some((f) => f.kind === 'slow') ? 'frosthit' : 'magichit') : p.kind === 'firebolt' ? 'firehit' : 'hit';
  fx(w, kind, e.x, bodyY(e), 0.3, { r: p.splash });
}

// ------------------------------------------------------------------ zones

export function updateZones(w: World, dt: number): void {
  for (const z of w.zones) {
    z.t -= dt;
    z.tick -= dt;
    if (z.kind === 'snare') {
      for (const e of enemiesNear(w, z.x, z.y, z.r, { air: false })) {
        if (z.uses <= 0) break;
        if (e.effects.some((f) => f.kind === 'root' && f.vis === 'vines')) continue;
        applyEffect(e, { kind: 'root', t: 2, vis: 'vines' });
        z.uses--;
      }
      if (z.uses <= 0) z.t = Math.min(z.t, 0.3);
      continue;
    }
    if (z.dps > 0 && z.tick <= 0) {
      z.tick = 0.25;
      for (const e of enemiesNear(w, z.x, z.y, z.r, { air: z.kind === 'blizzard' || z.kind === 'wildfire' })) {
        hurtEnemy(w, e, z.dps * 0.25, z.kind === 'blizzard' ? 'magic' : 'true', { tower: z.from || undefined, hero: z.hero || undefined });
        if (z.kind === 'fire' || z.kind === 'wildfire') applyEffect(e, { kind: 'burn', t: 1, dps: 4 });
      }
    }
  }
  w.zones = w.zones.filter((z) => z.t > 0);
}

export function updateFx(w: World, dt: number): void {
  for (const f of w.fx) f.t += dt;
  if (w.fx.length > 320) w.fx.splice(0, w.fx.length - 320);
  w.fx = w.fx.filter((f) => f.t < f.dur);
}
