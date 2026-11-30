// Tower behaviour: targeting, firing, militia upkeep, and every
// specialisation's abilities. Tuning numbers come from data/towers.ts.

import { TOWERS } from '../data/towers';
import { roll } from '../math';
import type { AbilityDef, TowerDef } from '../types';
import { applyEffect, bodyY, enemiesNear, fx, hurtEnemy, newId, remaining, sfx } from './combat';
import type { Enemy, HitSpec, ProjKind, Projectile, Tower, Unit, World } from './state';

const v = (t: Tower, id: string, key: string): number => {
  const r = t.ab[id] ?? 0;
  if (!r) return 0;
  const a = t.def.abilities!.find((x: AbilityDef) => x.id === id)!;
  return a.v[key][r - 1];
};

/** Muzzle / crew position (where shots leave the tower). */
export const muzzle = (t: Tower) => ({ x: t.x, y: t.y - (t.def.family === 'artillery' ? 34 : 52) });

export function towerRange(t: Tower): number {
  return t.def.range + (t.ab.bellows ? v(t, 'bellows', 'range') : 0);
}

export function updateTowers(w: World, dt: number): void {
  for (const t of w.towers) {
    t.attackT += dt;
    if (t.build < 1) {
      t.build = Math.min(1, t.build + dt * 2.2);
      if (t.def.family !== 'militia') continue;
    }
    if (t.hexT > 0) {
      t.hexT -= dt;
      t.beam = null;
      if (t.def.family !== 'militia') continue;
    }
    if (t.def.family === 'militia') {
      upkeepSoldiers(w, t, dt);
      continue;
    }
    t.cd -= dt;
    const spec = t.def.id;
    if (spec === 'mage_prism') {
      prismBeam(w, t, dt);
      continue;
    }
    if (spec === 'artillery_storm' && t.ab.static) staticField(w, t);
    if (spec === 'archer_longbow' && t.ab.deadeye) deadeye(w, t);
    if (spec === 'archer_volley' && t.ab.storm) arrowStorm(w, t);
    if (spec === 'archer_thorn' && t.ab.entangle) entangle(w, t);
    if (spec === 'archer_ballista' && t.ab.harpoon) harpoon(w, t);
    if (spec === 'mage_frost' && t.ab.blizzard) blizzard(w, t);

    const target = pickTarget(w, t);
    t.target = target?.id ?? 0;
    if (!target) continue;
    const m = muzzle(t);
    t.aim = Math.atan2(bodyY(target) - m.y, target.x - m.x);
    if (t.cd > 0) continue;
    t.cd = t.def.interval ?? 1;
    t.attackT = 0;
    t.shot++;
    fire(w, t, target);
  }
}

export function pickTarget(w: World, t: Tower, skip: number[] = []): Enemy | undefined {
  const r = towerRange(t);
  let best: Enemy | undefined;
  let bd = Infinity;
  for (const e of enemiesNear(w, t.x, t.y, r, { air: t.def.air, ground: t.def.ground })) {
    if (skip.includes(e.id)) continue;
    const d = remaining(w, e);
    if (d < bd) {
      bd = d;
      best = e;
    }
  }
  return best;
}

function proj(w: World, t: Tower, kind: ProjKind, e: Enemy | null, tx: number, ty: number, dmg: number, opts: Partial<Projectile> = {}): Projectile {
  const m = muzzle(t);
  const d = Math.hypot(tx - m.x, ty - m.y);
  const p: Projectile = {
    id: newId(w),
    kind,
    team: 'player',
    x: m.x,
    y: m.y,
    z: 0,
    sx: m.x,
    sy: m.y,
    tx,
    ty,
    target: e?.id ?? 0,
    t: 0,
    dur: 0.5,
    arc: 0,
    delay: 0,
    dmg,
    dkind: t.def.kind ?? 'physical',
    splash: 0,
    hit: {},
    from: t.id,
    hero: 0,
    vx: 0,
    vy: 0,
    pierce: 0,
    hitIds: [],
    angle: 0,
    dead: false,
    ...opts,
  };
  if (!opts.dur) {
    if (kind === 'arrow' || kind === 'stormarrow') p.dur = Math.max(0.22, d / 520);
    else if (kind === 'bolt') p.dur = Math.max(0.2, d / 360);
    else if (kind === 'shell' || kind === 'tar') p.dur = 0.85 + d / 600;
  }
  if (!opts.arc) {
    if (kind === 'arrow') p.arc = Math.min(55, 12 + d * 0.22);
    else if (kind === 'shell' || kind === 'tar') p.arc = 70 + d * 0.35;
    else if (kind === 'bolt') p.arc = 10;
  }
  w.projectiles.push(p);
  return p;
}

/** Where a walking enemy will be after `dt` seconds (artillery leads its shots). */
function lead(w: World, e: Enemy, dt: number): { x: number; y: number } {
  if (e.engaged || e.blocker || e.effects.some((f) => f.kind === 'stun' || f.kind === 'root')) return { x: e.x, y: e.y };
  const p = w.paths[e.path].laned(e.s + e.def.speed * dt * 0.85, e.lane);
  return { x: p.x, y: p.y };
}

function fire(w: World, t: Tower, e: Enemy): void {
  const d = t.def;
  const dmg = roll(d.damage ?? [0, 0], w.rng.next());
  const by = bodyY(e);
  switch (d.id) {
    case 'archer_longbow': {
      const hit: HitSpec = {};
      if (t.ab.marked) hit.effects = [{ kind: 'mark', t: v(t, 'marked', 'dur'), amt: v(t, 'marked', 'amp') }];
      proj(w, t, 'arrow', e, e.x, by, dmg, { hit, dur: Math.max(0.2, Math.hypot(e.x - t.x, by - t.y) / 700) });
      sfx(w, 'bow', 0.5);
      return;
    }
    case 'archer_ballista': {
      const m = muzzle(t);
      const ang = Math.atan2(by - m.y, e.x - m.x);
      const sp = 760;
      proj(w, t, 'ballista', e, e.x, by, dmg * (1 + v(t, 'impale', 'amp')), {
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        dur: (towerRange(t) + 80) / sp,
        pierce: 3 + v(t, 'impale', 'extra'),
        angle: ang,
      });
      sfx(w, 'ballista', 0.6);
      return;
    }
    case 'artillery_storm': {
      chainLightning(w, t, e, dmg, 3 + v(t, 'overcharge', 'jumps'));
      return;
    }
    case 'artillery_dragon': {
      flame(w, t, e, dmg);
      return;
    }
    default:
      break;
  }
  if (d.family === 'archer') {
    const hit: HitSpec = {};
    if (d.id === 'archer_volley' && t.ab.barbed) hit.effects = [{ kind: 'bleed', t: v(t, 'barbed', 'dur'), dps: v(t, 'barbed', 'dps') }];
    if (d.id === 'archer_thorn' && t.ab.venom) hit.effects = [{ kind: 'poison', t: v(t, 'venom', 'dur'), dps: v(t, 'venom', 'dps') }];
    proj(w, t, 'arrow', e, e.x, by, dmg, { hit });
    sfx(w, 'bow', 0.35);
  } else if (d.family === 'mage') {
    const hit: HitSpec = {};
    if (d.id === 'mage_archmage') {
      if (t.ab.unmake) hit.unmake = v(t, 'unmake', 'chance');
      if (t.ab.chain) hit.chain = { jumps: v(t, 'chain', 'jumps'), mult: v(t, 'chain', 'mult') };
    }
    if (d.id === 'mage_frost') {
      hit.effects = [{ kind: 'slow', t: 2, amt: 0.4 }];
      if (t.ab.freeze) hit.freeze = { chance: v(t, 'freeze', 'chance'), dur: v(t, 'freeze', 'dur') };
    }
    if (d.id === 'mage_grave') {
      hit.raise = true;
      if (t.ab.wither) hit.effects = [{ kind: 'shred', t: v(t, 'wither', 'dur'), amt: v(t, 'wither', 'shred') }];
    }
    proj(w, t, 'bolt', e, e.x, by, dmg, { hit, splash: d.splash ?? 0 });
    sfx(w, 'zap', 0.4);
  } else if (d.family === 'artillery') {
    const flight = 0.85 + Math.hypot(e.x - t.x, e.y - t.y) / 600;
    const at = lead(w, e, flight);
    const hit: HitSpec = {};
    if (d.id === 'artillery_mortar') {
      if (t.ab.cluster) hit.cluster = { n: v(t, 'cluster', 'bombs'), dmg: v(t, 'cluster', 'dmg') };
      if (t.ab.quake) hit.stun = v(t, 'quake', 'stun');
    }
    if (d.id === 'artillery_tar') {
      hit.tar = { slow: t.ab.pitch ? v(t, 'pitch', 'slow') : 0.5, root: t.ab.pitch ? v(t, 'pitch', 'root') : 0, fire: t.ab.ignite ? v(t, 'ignite', 'dps') : 0 };
      proj(w, t, 'tar', null, at.x, at.y, dmg, { splash: d.splash ?? 60, hit, dur: flight });
    } else proj(w, t, 'shell', null, at.x, at.y, dmg, { splash: d.splash ?? 55, hit, dur: flight });
    sfx(w, 'cannon', 0.5);
  }
}

// ------------------------------------------------------------- militia

export function soldierStats(t: Tower) {
  const s = t.def.soldiers!;
  const hpMult = 1 + (t.ab.oath ? v(t, 'oath', 'hp') : 0);
  return {
    hp: s.hp * hpMult,
    armor: s.armor + (t.ab.hide ? v(t, 'hide', 'armor') : 0),
    dodge: t.ab.riposte ? v(t, 'riposte', 'dodge') : (s.dodge ?? 0),
  };
}

/** Formation slot around the rally point. */
export function slotPos(t: Tower, i: number): { x: number; y: number } {
  const n = t.def.soldiers!.count;
  if (n === 1) return { x: t.rallyX, y: t.rallyY };
  const a = (i / n) * Math.PI * 2 - Math.PI / 2;
  const r = n >= 4 ? 18 : 15;
  return { x: t.rallyX + Math.cos(a) * r, y: t.rallyY + Math.sin(a) * r * 0.7 };
}

function upkeepSoldiers(w: World, t: Tower, dt: number): void {
  const s = t.def.soldiers!;
  while (t.slots.length < s.count) {
    t.slots.push(0);
    t.slotT.push(0.3 + t.slots.length * 0.35);
  }
  for (let i = 0; i < s.count; i++) {
    const id = t.slots[i];
    const u = id ? w.units.find((x) => x.id === id) : undefined;
    if (u && !u.dead) continue;
    if (u && u.dead) {
      t.slots[i] = 0;
      t.slotT[i] = s.respawn;
    }
    t.slotT[i] -= dt;
    if (t.slotT[i] <= 0 && t.hexT <= 0) {
      t.slots[i] = spawnSoldier(w, t, i).id;
    }
  }
}

function spawnSoldier(w: World, t: Tower, i: number): Unit {
  const s = t.def.soldiers!;
  const st = soldierStats(t);
  const home = slotPos(t, i);
  const u: Unit = {
    id: newId(w),
    kind: 'soldier',
    art: s.art,
    x: t.x + (i - 1) * 6,
    y: t.y + 8,
    homeX: home.x,
    homeY: home.y,
    hp: st.hp,
    maxHp: st.hp,
    armor: st.armor,
    mr: s.mr ?? 0,
    dmg: s.dmg,
    interval: s.interval,
    cd: 0.3,
    speed: s.speed ?? 75,
    dodge: st.dodge,
    cleave: s.cleave ?? 1,
    target: 0,
    tower: t.id,
    slot: i,
    dead: false,
    deadT: 0,
    life: Infinity,
    regen: 5,
    calm: 0,
    stun: 0,
    anim: { state: 'walk', t: 0, face: 1 },
    flash: 0,
    reach: Math.min(90, t.def.range * 0.5),
  };
  w.units.push(u);
  return u;
}

/** Refresh soldier stats after an upgrade / ability purchase. */
export function refreshSoldiers(w: World, t: Tower): void {
  const s = t.def.soldiers;
  if (!s) return;
  const st = soldierStats(t);
  for (let i = 0; i < t.slots.length; i++) {
    const u = w.units.find((x) => x.id === t.slots[i]);
    if (!u || u.dead) continue;
    if (i >= s.count) continue;
    const frac = u.hp / u.maxHp;
    u.art = s.art;
    u.maxHp = st.hp;
    u.hp = Math.max(frac, 0.6) * st.hp;
    u.armor = st.armor;
    u.dmg = s.dmg;
    u.interval = s.interval;
    u.dodge = st.dodge;
    u.cleave = s.cleave ?? 1;
    u.speed = s.speed ?? 75;
    u.reach = Math.min(90, t.def.range * 0.5);
    const home = slotPos(t, i);
    u.homeX = home.x;
    u.homeY = home.y;
  }
  // Slot count may change between specs (pikes: 4, boars: 2).
  if (t.slots.length > s.count) {
    for (let i = s.count; i < t.slots.length; i++) {
      const u = w.units.find((x) => x.id === t.slots[i]);
      if (u && !u.dead) {
        u.dead = true;
        u.deadT = 0.5;
        u.anim = { state: 'death', t: 0.5, face: 1 };
      }
    }
    t.slots.length = s.count;
    t.slotT.length = s.count;
  }
}

// ------------------------------------------------------------- specials

function chainLightning(w: World, t: Tower, first: Enemy, dmg: number, jumps: number): void {
  const m = muzzle(t);
  const pts = [m.x, m.y - 10];
  const hit: number[] = [];
  let cur: Enemy | undefined = first;
  let d = dmg;
  for (let i = 0; i < jumps && cur; i++) {
    hit.push(cur.id);
    pts.push(cur.x, bodyY(cur));
    hurtEnemy(w, cur, d, 'magic', { tower: t.id });
    d *= 0.85;
    const from: Enemy = cur;
    cur = enemiesNear(w, from.x, from.y, 90)
      .filter((o) => !hit.includes(o.id))
      .sort((a, b) => (a.x - from.x) ** 2 + (a.y - from.y) ** 2 - ((b.x - from.x) ** 2 + (b.y - from.y) ** 2))[0];
  }
  fx(w, 'lightning', m.x, m.y, 0.3, { pts });
  sfx(w, 'thunder', 0.5);
}

function flame(w: World, t: Tower, e: Enemy, dmg: number): void {
  const amp = 1 + (t.ab.bellows ? v(t, 'bellows', 'amp') : 0);
  const m = { x: t.x, y: t.y - 26 };
  const ang = Math.atan2(e.y - m.y, e.x - m.x);
  const range = towerRange(t);
  for (const o of enemiesNear(w, t.x, t.y, range + 10, { air: false })) {
    const a = Math.atan2(o.y - m.y, o.x - m.x);
    let da = Math.abs(a - ang);
    if (da > Math.PI) da = Math.PI * 2 - da;
    if (da > 0.42) continue;
    hurtEnemy(w, o, dmg * amp, 'magic', { tower: t.id });
    applyEffect(o, { kind: 'burn', t: 2, dps: 8 });
  }
  if (t.ab.napalm && t.shot % 6 === 0) {
    const zx = e.x;
    const zy = e.y;
    if (!w.zones.some((z) => z.kind === 'fire' && z.from === t.id && (z.x - zx) ** 2 + (z.y - zy) ** 2 < 900)) {
      const dur = v(t, 'napalm', 'dur');
      w.zones.push({ id: newId(w), kind: 'fire', x: zx, y: zy, r: 34, t: dur, dur, dps: v(t, 'napalm', 'dps'), slow: 0, uses: 0, tick: 0, from: t.id, hero: 0 });
    }
  }
  if (t.shot % 4 === 0) sfx(w, 'flame', 0.35);
}

function prismBeam(w: World, t: Tower, dt: number): void {
  const range = towerRange(t);
  const primary = pickTarget(w, t);
  if (!primary) {
    t.beam = null;
    t.target = 0;
    return;
  }
  const extra = t.ab.refract ? v(t, 'refract', 'beams') : 0;
  if (!t.beam || t.beam.ids[0] !== primary.id) t.beam = { ids: [primary.id], ramp: t.beam && t.beam.ids[0] === primary.id ? t.beam.ramp : 0 };
  t.beam.ramp = Math.min(3, t.beam.ramp + dt);
  const ids = [primary.id];
  for (const o of enemiesNear(w, t.x, t.y, range, { air: true })) {
    if (ids.length > extra) break;
    if (o.id !== primary.id) ids.push(o.id);
  }
  t.beam.ids = ids;
  t.target = primary.id;
  const m = muzzle(t);
  t.aim = Math.atan2(bodyY(primary) - m.y, primary.x - m.x);
  t.attackT = 0;
  const [lo, hi] = t.def.damage!;
  const dps = lo + ((hi - lo) * t.beam.ramp) / 3;
  hurtEnemy(w, primary, dps * dt, 'magic', { tower: t.id });
  const mult = t.ab.refract ? v(t, 'refract', 'mult') : 0;
  for (const id of ids.slice(1)) {
    const o = w.enemies.find((x) => x.id === id);
    if (o) hurtEnemy(w, o, dps * mult * dt, 'magic', { tower: t.id });
  }
  if (t.ab.sunflare && (t.timers.sunflare ?? 0) <= w.time) {
    t.timers.sunflare = w.time + v(t, 'sunflare', 'cd');
    const r = v(t, 'sunflare', 'radius');
    for (const o of enemiesNear(w, primary.x, primary.y, r)) hurtEnemy(w, o, v(t, 'sunflare', 'dmg'), 'magic', { tower: t.id });
    fx(w, 'sunflare', primary.x, bodyY(primary), 0.7, { r });
    sfx(w, 'flare');
  }
}

const ready = (w: World, t: Tower, id: string, cdKey = 'cd') => {
  if ((t.timers[id] ?? 0) > w.time) return false;
  return v(t, id, cdKey) > 0;
};
const arm = (w: World, t: Tower, id: string, cd: number) => {
  t.timers[id] = w.time + cd;
};

function staticField(w: World, t: Tower): void {
  if (!ready(w, t, 'static')) return;
  const near = enemiesNear(w, t.x, t.y, 120);
  if (!near.length) return;
  arm(w, t, 'static', v(t, 'static', 'cd'));
  for (const e of near) {
    hurtEnemy(w, e, v(t, 'static', 'dmg'), 'true', { tower: t.id });
    fx(w, 'spark', e.x, bodyY(e), 0.3);
  }
  fx(w, 'staticring', t.x, t.y - 20, 0.4, { r: 120 });
}

function deadeye(w: World, t: Tower): void {
  if (!ready(w, t, 'deadeye')) return;
  const cands = enemiesNear(w, t.x, t.y, towerRange(t));
  if (!cands.length) return;
  const e = cands.sort((a, b) => b.hp - a.hp)[0];
  arm(w, t, 'deadeye', v(t, 'deadeye', 'cd'));
  const by = bodyY(e);
  proj(w, t, 'deadeye', e, e.x, by, v(t, 'deadeye', 'dmg'), { dkind: 'true', dur: Math.max(0.12, Math.hypot(e.x - t.x, by - t.y) / 1100), arc: 0 });
  t.attackT = 0;
  sfx(w, 'deadeye');
}

function arrowStorm(w: World, t: Tower): void {
  if (!ready(w, t, 'storm')) return;
  const cands = enemiesNear(w, t.x, t.y, towerRange(t), { air: false });
  if (cands.length < 2) return;
  let best = cands[0];
  let bn = 0;
  for (const c of cands) {
    const n = cands.filter((o) => (o.x - c.x) ** 2 + (o.y - c.y) ** 2 < 60 * 60).length;
    if (n > bn) {
      bn = n;
      best = c;
    }
  }
  arm(w, t, 'storm', v(t, 'storm', 'cd'));
  const n = v(t, 'storm', 'arrows');
  for (let i = 0; i < n; i++) {
    const a = w.rng.range(0, Math.PI * 2);
    const r = Math.sqrt(w.rng.next()) * 60;
    const x = best.x + Math.cos(a) * r;
    const y = best.y + Math.sin(a) * r * 0.7;
    w.projectiles.push({
      id: newId(w), kind: 'stormarrow', team: 'player', x, y: y - 300, z: 0, sx: x + 40, sy: y - 320, tx: x, ty: y, target: 0, t: 0, dur: 0.35, arc: 0,
      delay: i * 0.05, dmg: v(t, 'storm', 'dmg'), dkind: 'physical', splash: 16, hit: {}, from: t.id, hero: 0, vx: 0, vy: 0, pierce: 0, hitIds: [], angle: 0, dead: false,
    });
  }
  sfx(w, 'volley');
}

function entangle(w: World, t: Tower): void {
  if (!ready(w, t, 'entangle')) return;
  const cands = enemiesNear(w, t.x, t.y, towerRange(t), { air: false }).filter((e) => e.def.size !== 'boss');
  if (!cands.length) return;
  arm(w, t, 'entangle', v(t, 'entangle', 'cd'));
  cands.sort((a, b) => remaining(w, a) - remaining(w, b));
  for (const e of cands.slice(0, v(t, 'entangle', 'targets'))) {
    applyEffect(e, { kind: 'root', t: v(t, 'entangle', 'dur'), vis: 'vines' });
    hurtEnemy(w, e, v(t, 'entangle', 'dmg'), 'physical', { tower: t.id });
  }
  sfx(w, 'vines');
}

function harpoon(w: World, t: Tower): void {
  if (!ready(w, t, 'harpoon')) return;
  const cands = enemiesNear(w, t.x, t.y, towerRange(t)).filter((e) => e.def.flying || e.def.size === 'large' || e.def.size === 'boss');
  if (!cands.length) return;
  const e = cands.sort((a, b) => b.hp - a.hp)[0];
  arm(w, t, 'harpoon', v(t, 'harpoon', 'cd'));
  const by = bodyY(e);
  proj(w, t, 'harpoon', e, e.x, by, v(t, 'harpoon', 'dmg'), { dur: Math.max(0.15, Math.hypot(e.x - t.x, by - t.y) / 800), hit: { effects: [{ kind: 'stun', t: v(t, 'harpoon', 'stun'), vis: 'pin' }] } });
  t.attackT = 0;
  sfx(w, 'ballista');
}

function blizzard(w: World, t: Tower): void {
  if (!ready(w, t, 'blizzard')) return;
  const cands = enemiesNear(w, t.x, t.y, towerRange(t), { air: false });
  if (cands.length < 2) return;
  const c = cands.sort((a, b) => remaining(w, a) - remaining(w, b))[Math.min(1, cands.length - 1)];
  arm(w, t, 'blizzard', v(t, 'blizzard', 'cd'));
  const dur = v(t, 'blizzard', 'dur');
  w.zones.push({ id: newId(w), kind: 'blizzard', x: c.x, y: c.y, r: 90, t: dur, dur, dps: v(t, 'blizzard', 'dps'), slow: 0.6, uses: 0, tick: 0, from: t.id, hero: 0 });
  sfx(w, 'blizzard');
}

// ------------------------------------------------------------- commands

export function makeTower(w: World, spot: number, def: TowerDef): Tower {
  const [x, y] = w.level.spots[spot];
  const t: Tower = {
    id: newId(w),
    spot,
    x,
    y,
    def,
    ab: {},
    cd: 0.4,
    aim: 0,
    attackT: 9,
    rallyX: x,
    rallyY: y,
    invested: def.cost,
    timers: {},
    hexT: 0,
    slots: [],
    slotT: [],
    raised: [],
    beam: null,
    shot: 0,
    build: 0,
    target: 0,
  };
  if (def.family === 'militia') {
    const r = defaultRally(w, x, y, def.range);
    t.rallyX = r.x;
    t.rallyY = r.y;
  }
  return t;
}

/** Nearest road point within range (soldiers stand on the road). */
export function defaultRally(w: World, x: number, y: number, range: number): { x: number; y: number } {
  let best = { x, y: y + 40, d: Infinity };
  for (const p of w.paths) {
    const n = p.nearest(x, y);
    if (n.d < best.d) best = { x: n.x, y: n.y, d: n.d };
  }
  if (best.d > range) {
    const k = range / best.d;
    return { x: x + (best.x - x) * k, y: y + (best.y - y) * k };
  }
  return best;
}

export const towerDef = (id: string) => TOWERS[id];
