// Damage, status effects, kills and small shared helpers.

import { ENEMIES } from '../data/enemies';
import { HERO_XP, heroLevel, heroScale } from '../data/heroes';
import { clamp } from '../math';
import type { DamageKind, EffectKind } from '../types';
import type { Effect, Enemy, Fx, Unit, World } from './state';

export const newId = (w: World) => ++w.nextId;

export function fx(w: World, kind: string, x: number, y: number, dur: number, extra: Partial<Fx> = {}): void {
  w.fx.push({ kind, x, y, t: 0, dur, seed: Math.floor(w.rng.next() * 1e6), ...extra });
}

export function sfx(w: World, name: string, vol?: number): void {
  w.events.push({ type: 'sfx', name, vol });
}

/** Height of an enemy's body centre above its feet (for hits and FX). */
export const bodyY = (e: Enemy) => e.y - (e.def.flying ? 38 : 12 + e.def.radius * 0.5);

export function enemyArmor(e: Enemy): number {
  let a = e.def.armor;
  for (const f of e.effects) if (f.kind === 'shred') a -= f.amt ?? 0;
  return clamp(a, 0, 0.9);
}

export function enemyMr(e: Enemy): number {
  let m = e.def.mr;
  for (const f of e.effects) if (f.kind === 'shred') m -= f.amt ?? 0;
  return clamp(m, 0, 0.9);
}

export const hasEffect = (e: { effects?: Effect[] }, k: EffectKind) => !!e.effects?.some((f) => f.kind === k);
export const isStunned = (e: Enemy) => e.effects.some((f) => f.kind === 'stun');
export const isRooted = (e: Enemy) => e.effects.some((f) => f.kind === 'stun' || f.kind === 'root');

export function slowFactor(e: Enemy, w: World): number {
  let slow = 0;
  for (const f of e.effects) if (f.kind === 'slow') slow = Math.max(slow, f.amt ?? 0);
  for (const z of w.zones) {
    if ((z.kind === 'tar' || z.kind === 'blizzard' || z.kind === 'banner') && !e.def.flying && (e.x - z.x) ** 2 + (e.y - z.y) ** 2 <= z.r * z.r) slow = Math.max(slow, z.slow);
  }
  if (e.def.immune?.includes('slow')) slow = 0;
  return 1 - clamp(slow, 0, 0.85);
}

/** Apply (or refresh) a status effect, respecting immunities. */
export function applyEffect(e: Enemy, eff: Effect): void {
  if (e.dead) return;
  if (e.def.immune?.includes(eff.kind)) return;
  if (e.def.size === 'boss' && (eff.kind === 'stun' || eff.kind === 'root')) return;
  const cur = e.effects.find((f) => f.kind === eff.kind && f.vis === eff.vis);
  if (cur) {
    cur.t = Math.max(cur.t, eff.t);
    if (eff.dps !== undefined) cur.dps = Math.max(cur.dps ?? 0, eff.dps);
    if (eff.amt !== undefined) cur.amt = Math.max(cur.amt ?? 0, eff.amt);
  } else e.effects.push({ ...eff });
}

export interface DamageSource {
  tower?: number;
  hero?: number;
  /** Gravewarden kills raise skeletons. */
  raise?: boolean;
}

/** Deal damage to an enemy after armour / resist / marks. Returns damage dealt. */
export function hurtEnemy(w: World, e: Enemy, amount: number, kind: DamageKind, src: DamageSource = {}): number {
  if (e.dead || amount <= 0) return 0;
  let a = amount;
  if (kind === 'physical') a *= 1 - enemyArmor(e);
  else if (kind === 'magic') a *= 1 - enemyMr(e);
  let amp = 0;
  for (const f of e.effects) if (f.kind === 'mark') amp = Math.max(amp, f.amt ?? 0);
  a *= 1 + amp;
  e.hp -= a;
  e.flash = 0.12;
  if (e.hp <= 0) killEnemy(w, e, src);
  return a;
}

export function killEnemy(w: World, e: Enemy, src: DamageSource = {}): void {
  if (e.dead) return;
  if (e.def.revive && !e.revived) {
    // Drowned thralls collapse, then pull themselves back together.
    e.revived = true;
    e.reviveT = 1.8;
    e.hp = e.maxHp * e.def.revive;
    e.effects = [];
    e.anim = { state: 'death', t: 0, face: e.anim.face };
    if (e.blocker) {
      const u = w.units.find((x) => x.id === e.blocker);
      if (u && u.target === e.id) u.target = 0;
      e.blocker = 0;
      e.engaged = false;
    }
    fx(w, 'reassemble', e.x, e.y, 1.8);
    return;
  }
  e.hp = 0;
  e.dead = true;
  e.deadT = 0;
  e.anim = { state: 'death', t: 0, face: e.anim.face };
  e.effects = [];
  if (e.blocker) {
    const u = w.units.find((x) => x.id === e.blocker);
    if (u && u.target === e.id) u.target = 0;
  }
  w.gold += e.def.bounty;
  w.stats.goldEarned += e.def.bounty;
  w.stats.kills++;
  w.events.push({ type: 'kill', enemy: e.def.id, bounty: e.def.bounty });
  if (e.def.bounty > 0) fx(w, 'coin', e.x, bodyY(e) - 10, 0.9, { text: `+${e.def.bounty}` });
  sfx(w, e.def.size === 'large' || e.def.size === 'boss' ? 'bigdeath' : 'death', 0.5);

  // Split into smaller foes (magma golem).
  if (e.def.split) {
    for (let i = 0; i < e.def.split.count; i++) spawnEnemy(w, e.def.split.id, e.path, e.s + (i - 0.5) * 14, e.lane + (i ? 8 : -8));
  }
  // Hero XP: full for the killer, a share for heroes standing nearby.
  for (const hid of w.heroes) {
    const h = w.units.find((u) => u.id === hid);
    if (!h || h.dead || !h.hero) continue;
    const near = (h.x - e.x) ** 2 + (h.y - e.y) ** 2 < 220 * 220;
    const gain = src.hero === h.id ? e.def.bounty * 1.6 + 2 : near ? e.def.bounty * 0.8 + 1 : 0;
    if (gain > 0) grantXp(w, h, gain);
  }
  // Gravewarden: raise a skeleton where it fell.
  if (src.raise && src.tower && !e.def.flying && e.def.size !== 'boss') {
    const t = w.towers.find((x) => x.id === src.tower);
    if (t) raiseSkeleton(w, t, e.x, e.y);
  }
}

export function grantXp(w: World, h: Unit, amount: number): void {
  const hr = h.hero!;
  const before = hr.level;
  hr.xp += amount;
  hr.xpGained += amount;
  const lvl = heroLevel(hr.xp);
  if (lvl > before && before <= HERO_XP.length) {
    const ratio = heroScale(lvl) / heroScale(before);
    hr.level = lvl;
    h.maxHp *= ratio;
    h.hp = h.maxHp;
    h.dmg = [h.dmg[0] * ratio, h.dmg[1] * ratio];
    fx(w, 'levelup', h.x, h.y - 30, 1.4);
    sfx(w, 'levelup');
    w.events.push({ type: 'heroLevel', hero: hr.def.id, level: lvl });
  }
}

/** Damage a soldier / hero. Returns true if it died. */
export function hurtUnit(w: World, u: Unit, amount: number, kind: DamageKind, canDodge = true): boolean {
  if (u.dead || amount <= 0) return false;
  if (canDodge && u.dodge > 0 && w.rng.chance(u.dodge)) {
    fx(w, 'dodge', u.x, u.y - 30, 0.6);
    onDodge(w, u);
    return false;
  }
  let a = amount;
  let armor = u.armor + (u.hero && u.hero.buffT > 0 ? 0.25 : 0);
  for (const z of w.zones) if (z.kind === 'banner' && (u.x - z.x) ** 2 + (u.y - z.y) ** 2 <= z.r * z.r) armor += 0.1;
  if (kind === 'physical') a *= 1 - clamp(armor, 0, 0.9);
  else if (kind === 'magic') a *= 1 - clamp(u.mr, 0, 0.9);
  // Pikewall "Hold the Line": tougher when wounded.
  const tw = u.tower ? w.towers.find((t) => t.id === u.tower) : undefined;
  if (tw?.ab.line && u.hp < u.maxHp / 2) a *= 1 - (tw.def.abilities!.find((x) => x.id === 'line')!.v.dr[tw.ab.line - 1] ?? 0);
  if (u.hero && u.hero.shield > 0) {
    const absorbed = Math.min(u.hero.shield, a);
    u.hero.shield -= absorbed;
    a -= absorbed;
  }
  u.hp -= a;
  u.flash = 0.12;
  u.calm = 0;
  if (u.hp <= 0) {
    killUnit(w, u);
    return true;
  }
  return false;
}

function onDodge(w: World, u: Unit): void {
  // Duelists' Riposte: dodges strike back.
  const tw = u.tower ? w.towers.find((t) => t.id === u.tower) : undefined;
  if (!tw?.ab.riposte || !u.target) return;
  const e = w.enemies.find((x) => x.id === u.target);
  if (!e || e.dead) return;
  const dmg = tw.def.abilities!.find((x) => x.id === 'riposte')!.v.dmg[tw.ab.riposte - 1];
  hurtEnemy(w, e, dmg, 'physical', { tower: tw.id });
  fx(w, 'slash', e.x, bodyY(e), 0.3, { a: u.anim.face });
}

export function killUnit(w: World, u: Unit): void {
  u.hp = 0;
  u.dead = true;
  u.deadT = 0;
  u.anim = { state: 'death', t: 0, face: u.anim.face };
  releaseTarget(w, u);
  if (u.hero) {
    u.hero.ordered = false;
    w.events.push({ type: 'heroDown', hero: u.hero.def.id });
    sfx(w, 'herodown');
  }
}

/** Free whatever the unit was blocking. */
export function releaseTarget(w: World, u: Unit): void {
  if (!u.target) return;
  const e = w.enemies.find((x) => x.id === u.target);
  if (e && e.blocker === u.id) {
    e.blocker = 0;
    e.engaged = false;
  }
  u.target = 0;
}

export function spawnEnemy(w: World, id: string, path: number, s = 0, lane?: number): Enemy {
  const def = ENEMIES[id];
  if (!def) throw new Error(`unknown enemy ${id}`);
  const p = w.paths[path] ?? w.paths[0];
  const ln = lane ?? (def.size === 'boss' ? 0 : w.rng.range(-13, 13));
  const pos = p.laned(Math.max(0, s), ln);
  const e: Enemy = {
    id: newId(w),
    def,
    path: Math.min(path, w.paths.length - 1),
    s: Math.max(0, s),
    lane: ln,
    x: pos.x,
    y: pos.y,
    hp: def.hp,
    maxHp: def.hp,
    effects: [],
    blocker: 0,
    engaged: false,
    shooting: 0,
    cd: 0,
    rcd: w.rng.range(0, 1),
    timers: {},
    revived: false,
    reviveT: 0,
    anim: { state: 'walk', t: w.rng.range(0, 1), face: pos.tx >= 0 ? 1 : -1 },
    dead: false,
    deadT: 0,
    leaked: false,
    flash: 0,
    push: 0,
    struck: [],
  };
  w.enemies.push(e);
  return e;
}

/** Gravewarden skeletons: capped per tower. */
export function raiseSkeleton(w: World, t: { id: number; ab: Record<string, number>; def: { abilities?: { id: string; v: Record<string, readonly number[]> }[] }; raised: number[] }, x: number, y: number): void {
  const legion = t.ab.legion ?? 0;
  const abl = t.def.abilities?.find((a) => a.id === 'legion');
  const max = legion && abl ? abl.v.max[legion - 1] : 2;
  const hpBonus = legion && abl ? abl.v.hp[legion - 1] : 0;
  t.raised = t.raised.filter((id) => w.units.some((u) => u.id === id && !u.dead));
  if (t.raised.length >= max) return;
  const hp = 70 * (1 + hpBonus);
  const u: Unit = {
    id: newId(w),
    kind: 'skeleton',
    art: 'skeleton',
    x,
    y,
    homeX: x,
    homeY: y,
    hp,
    maxHp: hp,
    armor: 0.1,
    mr: 0,
    dmg: [5, 9],
    interval: 1,
    cd: 0.5,
    speed: 60,
    dodge: 0,
    cleave: 1,
    target: 0,
    tower: 0,
    slot: 0,
    dead: false,
    deadT: 0,
    life: 40,
    regen: 0,
    calm: 0,
    stun: 0.6,
    anim: { state: 'cast', t: 0, face: 1 },
    flash: 0,
    reach: 70,
  };
  w.units.push(u);
  t.raised.push(u.id);
  fx(w, 'raise', x, y, 0.7);
}

/** Living enemies within r of (x, y). Ground/air filters optional. */
export function enemiesNear(w: World, x: number, y: number, r: number, opts: { air?: boolean; ground?: boolean } = {}): Enemy[] {
  const air = opts.air ?? true;
  const ground = opts.ground ?? true;
  const r2 = r * r;
  const out: Enemy[] = [];
  for (const e of w.enemies) {
    if (e.dead || e.leaked || e.reviveT > 0) continue;
    if (e.def.flying ? !air : !ground) continue;
    if ((e.x - x) ** 2 + (e.y - y) ** 2 <= r2) out.push(e);
  }
  return out;
}

/** How far an enemy still has to go (for "first" targeting). */
export const remaining = (w: World, e: Enemy) => w.paths[e.path].length - e.s;
