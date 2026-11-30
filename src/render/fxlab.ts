// Dev-only FX lab: /?fxlab[=<section>|strip]&only=a,b&z=<zoom>&bg=<grass|dirt|dark|snow|stone>&t=<frozen time>
// Animates every projectile, impact FX, ground FX, zone, status overlay and
// tower special from render/fx.ts with fake sim objects, so the effects can
// be judged without a running battle. `strip` lays each FX out as a row of
// frames through its lifetime (k = 0.05 … 0.95), which is handy for
// screenshots. Sections: proj, fx, ground, zone, status, unit, special.

import './art';
import { ENEMIES } from '@/game/data/enemies';
import { HEROES } from '@/game/data/heroes';
import { bodyY } from '@/game/sim/combat';
import type { Effect, Enemy, Fx, HitSpec, ProjKind, Projectile, Unit, Zone, ZoneKind } from '@/game/sim/state';
import { C } from './art/palette';
import { drawBeam, drawFlame, drawFx, drawGroundFx, drawHexed, drawProjectile, drawStatus, drawUnitStatus, drawZone, GROUND_FX } from './fx';
import { drawSprite, hasSprite, setResolution } from './sprites';

type Ctx = CanvasRenderingContext2D;

interface Cell {
  key: string;
  section: string;
  w: number;
  h: number;
  /** Draw in cell-local coordinates. `kf` = frozen progress (strip mode) or null. */
  draw(ctx: Ctx, time: number, kf: number | null): void;
}

const BG: Record<string, string> = { grass: '#86b94a', dirt: '#d8b27a', dark: '#2a2633', snow: '#e8f0f6', stone: '#9a9488' };

let nextId = 1;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// ------------------------------------------------------------ fakes

function enemy(id: string, x: number, y: number, effects: Effect[] = []): Enemy {
  const def = ENEMIES[id] ?? ENEMIES.gnasher;
  return {
    id: nextId++, def, path: 0, s: 0, lane: 0, x, y, hp: def.hp, maxHp: def.hp, effects, blocker: 0, engaged: false, shooting: 0, cd: 0, rcd: 0, timers: {},
    revived: false, reviveT: 0, anim: { state: 'idle', t: 0, face: 1 }, dead: false, deadT: 0, leaked: false, flash: 0, push: 0, struck: [],
  };
}

function drawEnemy(ctx: Ctx, e: Enemy, time: number): void {
  const key = `enemy:${e.def.art}`;
  const s = e.def.scale ?? 1;
  if (hasSprite(key)) {
    drawSprite(ctx, key, e.x, e.y, { t: time + e.id * 0.3, scale: s, flip: e.anim.face < 0 });
    return;
  }
  // Stand-in: the gnasher scaled to roughly the right size.
  const k = (e.def.radius / 12) * s;
  if (e.def.flying) {
    ctx.fillStyle = 'rgba(30,18,12,0.25)';
    ctx.beginPath();
    ctx.ellipse(e.x, e.y, 10 * k, 4 * k, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSprite(ctx, 'enemy:gnasher', e.x, bodyY(e) + 18 * k, { t: time, scale: k });
  } else drawSprite(ctx, 'enemy:gnasher', e.x, e.y, { t: time + e.id * 0.3, scale: k, flip: e.anim.face < 0 });
}

function unit(x: number, y: number, hero: string | null, stun: number, shield: number): Unit {
  const u = {
    id: nextId++, kind: hero ? 'hero' : 'soldier', art: hero ? HEROES[hero]?.art ?? hero : 'militia', x, y, homeX: x, homeY: y, hp: 100, maxHp: 100, armor: 0, mr: 0, dmg: [1, 2],
    interval: 1, cd: 0, speed: 0, dodge: 0, cleave: 0, target: 0, tower: 0, slot: 0, dead: false, deadT: 0, life: Infinity, regen: 0, calm: 0, stun,
    anim: { state: 'idle', t: 0, face: 1 }, flash: 0, reach: 0,
    hero: hero ? { def: HEROES[hero], level: 1, xp: 0, xpGained: 0, skillCd: [0, 0], powerCd: 0, rcd: 0, shield, ordered: false, buffT: 0, castT: 0 } : undefined,
  };
  return u as unknown as Unit;
}

function drawUnit(ctx: Ctx, u: Unit, time: number): void {
  const key = `unit:${u.art}`;
  if (hasSprite(key)) {
    drawSprite(ctx, key, u.x, u.y, { t: time + u.id * 0.2 });
    return;
  }
  const r = u.hero ? 10 : 7;
  ctx.fillStyle = 'rgba(30,18,12,0.3)';
  ctx.beginPath();
  ctx.ellipse(u.x, u.y, r * 1.1, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = u.hero ? C.gold : C.blue;
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(u.x, u.y - r * 1.4, r, r * 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = C.skin;
  ctx.beginPath();
  ctx.arc(u.x, u.y - r * 2.9, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function fxObj(kind: string, x: number, y: number, dur: number, extra: Partial<Fx> = {}): Fx {
  return { kind, x, y, t: 0, dur, seed: (kind.length * 7919 + Math.round(x * 31 + y * 17)) % 100000, ...extra };
}

function proj(kind: ProjKind, o: Partial<Projectile>): Projectile {
  return {
    id: nextId++, kind, team: 'player', x: 0, y: 0, z: 0, sx: 0, sy: 0, tx: 0, ty: 0, target: 0, t: 0, dur: 0.5, arc: 0, delay: 0, dmg: 10, dkind: 'physical', splash: 0,
    hit: {}, from: 1, hero: 0, vx: 0, vy: 0, pierce: 0, hitIds: [], angle: 0, dead: false, ...o,
  };
}

/** Advance a fake projectile to `t` seconds after launch using the sim's flight formulas. */
function place(p: Projectile, t: number): void {
  const prevX = p.x;
  const prevY = p.y - p.z;
  p.t = t;
  const k = clamp01(t / p.dur);
  if (p.kind === 'ballista') {
    p.x = p.sx + p.vx * t;
    p.y = p.sy + p.vy * t;
    p.z = 0;
  } else if (p.kind === 'star' || p.kind === 'stormarrow') {
    p.x = p.sx + (p.tx - p.sx) * k * k;
    p.y = p.sy + (p.ty - p.sy) * k * k;
    p.z = 0;
  } else {
    p.x = p.sx + (p.tx - p.sx) * k;
    p.y = p.sy + (p.ty - p.sy) * k;
    p.z = p.arc * 4 * k * (1 - k);
  }
  p.angle = Math.atan2(p.y - p.z - prevY, p.x - prevX);
}

function drawAnyFx(ctx: Ctx, f: Fx, time: number): void {
  if (GROUND_FX.has(f.kind)) drawGroundFx(ctx, f, time);
  else drawFx(ctx, f, time);
}

// ------------------------------------------------------------ cells

const cells: Cell[] = [];

function towerAt(ctx: Ctx, x: number, y: number, time: number): void {
  if (hasSprite('tower:archer1')) drawSprite(ctx, 'tower:archer1', x, y, { t: time });
  else drawSprite(ctx, 'pad', x, y);
}

// Projectiles: [label, kind, opts, target is a body (true) or ground (false), impact fx]
interface ProjSpec {
  label: string;
  kind: ProjKind;
  o: Partial<Projectile>;
  impact?: [string, number, Partial<Fx>?];
  enemy?: boolean;
  tower?: boolean;
}
const PW = 230;
const PH = 160;
const projSpecs: ProjSpec[] = [];
{
  const body = { sx: 46, sy: 62, tx: 196, ty: 116 };
  const ground = { sx: 46, sy: 80, tx: 192, ty: 132 };
  const H = (h: HitSpec) => ({ hit: h });
  projSpecs.push(
    { label: 'arrow', kind: 'arrow', o: { ...body, arc: 40, dur: 0.45 }, impact: ['hit', 0.2], enemy: true, tower: true },
    { label: 'arrow barbed', kind: 'arrow', o: { ...body, arc: 40, dur: 0.45, ...H({ effects: [{ kind: 'bleed', t: 3 }] }) }, impact: ['hit', 0.2], enemy: true, tower: true },
    { label: 'arrow venom', kind: 'arrow', o: { ...body, arc: 40, dur: 0.45, ...H({ effects: [{ kind: 'poison', t: 3 }] }) }, impact: ['hit', 0.2], enemy: true, tower: true },
    { label: 'arrow marked', kind: 'arrow', o: { ...body, arc: 40, dur: 0.45, ...H({ effects: [{ kind: 'mark', t: 3 }] }) }, impact: ['hit', 0.2], enemy: true, tower: true },
    { label: 'bolt arcane', kind: 'bolt', o: { ...body, arc: 10, dur: 0.5 }, impact: ['magichit', 0.3], enemy: true, tower: true },
    { label: 'bolt frost', kind: 'bolt', o: { ...body, arc: 10, dur: 0.5, ...H({ effects: [{ kind: 'slow', t: 2, amt: 0.4 }] }) }, impact: ['frosthit', 0.3], enemy: true, tower: true },
    { label: 'bolt necro', kind: 'bolt', o: { ...body, arc: 10, dur: 0.5, ...H({ raise: true }) }, impact: ['necrohit', 0.3], enemy: true, tower: true },
    { label: 'shell', kind: 'shell', o: { ...ground, arc: 80, dur: 1.1, splash: 55 }, impact: ['explosion', 0.7, { r: 55 }], tower: true },
    { label: 'bomblet', kind: 'bomblet', o: { sx: 90, sy: 128, tx: 170, ty: 132, arc: 30, dur: 0.45, splash: 26 }, impact: ['boom', 0.4, { r: 26 }] },
    { label: 'tar', kind: 'tar', o: { ...ground, arc: 80, dur: 1.1, splash: 60 }, impact: ['tarsplash', 0.5, { r: 60 }], tower: true },
    { label: 'tar ignited', kind: 'tar', o: { ...ground, arc: 80, dur: 1.1, splash: 60, ...H({ tar: { slow: 0.5, root: 0, fire: 10 } }) }, impact: ['tarsplash', 0.5, { r: 60 }], tower: true },
    { label: 'ballista', kind: 'ballista', o: { sx: 30, sy: 70, vx: 600, vy: 110, dur: 0.33 }, impact: ['hit', 0.2], enemy: true, tower: true },
    { label: 'harpoon', kind: 'harpoon', o: { ...body, dur: 0.32 }, impact: ['hit', 0.2], enemy: true, tower: true },
    { label: 'deadeye', kind: 'deadeye', o: { ...body, dur: 0.16 }, impact: ['hit', 0.2], enemy: true, tower: true },
    { label: 'star', kind: 'star', o: { sx: 230, sy: -30, tx: 140, ty: 128, dur: 0.55, delay: 0.5, splash: 52 }, impact: ['explosion', 0.7, { r: 52 }] },
    { label: 'stormarrow', kind: 'stormarrow', o: { sx: 150, sy: 0, tx: 130, ty: 128, dur: 0.35, splash: 16 }, impact: ['hit', 0.2] },
    { label: 'spit (venom)', kind: 'spit', o: { sx: 196, sy: 100, tx: 50, ty: 112, arc: 30, dur: 0.55, team: 'enemy', dmg: 13 }, impact: ['splat', 0.35] },
    { label: 'spit (snowball)', kind: 'spit', o: { sx: 196, sy: 100, tx: 50, ty: 112, arc: 30, dur: 0.55, team: 'enemy', dmg: 5 }, impact: ['splat', 0.35] },
    { label: 'hex', kind: 'hex', o: { sx: 196, sy: 100, tx: 50, ty: 112, arc: 8, dur: 0.55, team: 'enemy' }, impact: ['hexpop', 0.35] },
    { label: 'firebolt', kind: 'firebolt', o: { sx: 40, sy: 100, tx: 196, ty: 116, arc: 6, dur: 0.5 }, impact: ['firehit', 0.3], enemy: true },
  );
}

for (const s of projSpecs) {
  const p = proj(s.kind, s.o);
  const target = s.enemy ? enemy('gnasher', s.o.tx ?? 196, (s.o.ty ?? 116) + 18) : null;
  if (target) target.anim.face = -1;
  const flight = s.kind === 'ballista' ? s.o.dur ?? 0.3 : p.dur;
  const tail = s.impact ? s.impact[1] + 0.25 : 0.4;
  const cycle = (s.o.delay ?? 0) + flight + tail;
  const storm = s.kind === 'stormarrow';
  cells.push({
    key: s.label,
    section: 'proj',
    w: PW,
    h: PH,
    draw(ctx, time, kf) {
      const lt = kf !== null ? kf * cycle : time % cycle;
      if (s.tower) towerAt(ctx, 40, 132, time);
      if (target) drawEnemy(ctx, target, time);
      if (p.team === 'enemy') {
        // A soldier as the target of enemy shots, the shooter on the right.
        drawUnit(ctx, unit(50, 126, null, 0, 0), time);
        drawEnemy(ctx, enemy(s.kind === 'hex' ? 'fenwitch' : p.dmg < 8.5 ? 'frostling' : 'lurker', 200, 128), time);
      }
      const n = storm ? 5 : 1;
      for (let i = 0; i < n; i++) {
        const q = storm ? { ...p, sx: p.sx + (i - 2) * 18, tx: p.tx + (i - 2) * 18, ty: p.ty + ((i * 7) % 5) * 3 - 6 } : p;
        const delay = (s.o.delay ?? 0) + i * 0.05;
        const t = lt - delay;
        if (t < 0) {
          q.delay = -t;
          q.t = 0;
          drawProjectile(ctx, q, time);
          continue;
        }
        q.delay = 0;
        if (t <= flight) {
          place(q, t);
          drawProjectile(ctx, q, time);
        } else if (s.impact) {
          const [kind, dur, extra] = s.impact;
          const f = fxObj(kind, q.tx, q.ty, dur, extra);
          f.t = t - flight;
          if (f.t < f.dur) drawAnyFx(ctx, f, time);
        }
      }
    },
  });
}

// FX samples.
interface FxSpec {
  kind: string;
  dur: number;
  extra?: Partial<Fx>;
  big?: boolean;
  /** Where the fx sits in the cell and what is under it. */
  stage?: 'enemy' | 'ground' | 'tower' | 'hero' | 'pad' | 'head' | 'boss' | 'none';
}
const fxSpecs: FxSpec[] = [
  { kind: 'hit', dur: 0.25, stage: 'enemy' },
  { kind: 'slash', dur: 0.3, extra: { a: 1 }, stage: 'enemy' },
  { kind: 'brace', dur: 0.4, stage: 'enemy' },
  { kind: 'gore', dur: 0.45, stage: 'enemy' },
  { kind: 'whirl', dur: 0.4, stage: 'hero' },
  { kind: 'stars', dur: 0.8, stage: 'head' },
  { kind: 'dodge', dur: 0.6, stage: 'hero' },
  { kind: 'coin', dur: 0.9, extra: { text: '+12' }, stage: 'enemy' },
  { kind: 'bonus', dur: 1.2, extra: { text: '+120' }, stage: 'none' },
  { kind: 'magichit', dur: 0.3, stage: 'enemy' },
  { kind: 'frosthit', dur: 0.3, stage: 'enemy' },
  { kind: 'necrohit', dur: 0.3, stage: 'enemy' },
  { kind: 'firehit', dur: 0.3, stage: 'enemy' },
  { kind: 'spark', dur: 0.3, stage: 'enemy' },
  { kind: 'hexpop', dur: 0.35, stage: 'hero' },
  { kind: 'splat', dur: 0.35, stage: 'hero' },
  { kind: 'unmake', dur: 0.7, stage: 'enemy' },
  { kind: 'raise', dur: 0.7, stage: 'ground' },
  { kind: 'reassemble', dur: 1.8, stage: 'ground' },
  { kind: 'summon', dur: 0.6, stage: 'ground' },
  { kind: 'respawn', dur: 0.9, stage: 'hero' },
  { kind: 'levelup', dur: 1.4, stage: 'hero' },
  { kind: 'boom', dur: 0.4, extra: { r: 26 }, stage: 'ground' },
  { kind: 'explosion', dur: 0.7, extra: { r: 55 }, stage: 'ground', big: true },
  { kind: 'sunflare', dur: 0.7, extra: { r: 60 }, stage: 'enemy', big: true },
  { kind: 'pillar', dur: 0.9, extra: { r: 50 }, stage: 'ground', big: true },
  { kind: 'hawk', dur: 0.9, extra: { r: 70 }, stage: 'ground', big: true },
  { kind: 'firebreath', dur: 0.7, extra: { r: 95, a: 1 }, stage: 'boss', big: true },
  { kind: 'lightning', dur: 0.3, stage: 'none', big: true },
  { kind: 'arcane', dur: 0.35, stage: 'none', big: true },
  { kind: 'hexbeam', dur: 0.6, stage: 'none', big: true },
  { kind: 'upgrade', dur: 0.8, stage: 'tower' },
  { kind: 'build', dur: 0.6, stage: 'tower' },
  { kind: 'sell', dur: 0.7, stage: 'pad' },
  { kind: 'mystery', dur: 0.5, stage: 'enemy' },
  // Ground layer.
  { kind: 'shockwave', dur: 0.7, extra: { r: 70 }, stage: 'ground', big: true },
  { kind: 'healpulse', dur: 0.8, extra: { r: 80 }, stage: 'ground', big: true },
  { kind: 'rallycry', dur: 0.9, extra: { r: 110 }, stage: 'hero', big: true },
  { kind: 'tarsplash', dur: 0.5, extra: { r: 60 }, stage: 'ground', big: true },
  { kind: 'staticring', dur: 0.4, extra: { r: 120 }, stage: 'tower', big: true },
  { kind: 'rally', dur: 0.6, stage: 'ground' },
  { kind: 'moveto', dur: 0.6, stage: 'ground' },
  { kind: 'bannerdrop', dur: 0.6, extra: { r: 120 }, stage: 'ground', big: true },
];

for (const s of fxSpecs) {
  const w = s.big ? 300 : 160;
  const h = s.big ? 230 : 150;
  const cx = w / 2;
  const gy = h - 34;
  const e = enemy('gnasher', cx, gy);
  const boss = enemy('pyrrhax', cx - 70, gy);
  const hero = unit(cx, gy, 'brenna', 0, 0);
  const pause = 0.35;
  cells.push({
    key: s.kind,
    section: GROUND_FX.has(s.kind) ? 'ground' : 'fx',
    w,
    h,
    draw(ctx, time, kf) {
      let x = cx;
      let y = gy;
      let extra: Partial<Fx> = { ...s.extra };
      const ground = GROUND_FX.has(s.kind);
      if (s.stage === 'enemy') y = bodyY(e);
      if (s.stage === 'hero') y = s.kind === 'whirl' ? gy - 12 : s.kind === 'dodge' ? gy - 30 : s.kind === 'levelup' ? gy - 30 : s.kind === 'hexpop' || s.kind === 'splat' ? gy - 14 : gy;
      if (s.stage === 'head') y = bodyY(e) - 14;
      if (s.stage === 'none') y = h / 2 + 10;
      if (s.stage === 'tower' && s.kind === 'staticring') y = gy - 20;
      if (s.kind === 'firebreath') x = boss.x;
      if (s.kind === 'lightning') extra = { pts: [40, 40, 120, gy - 18, 190, gy - 30, 260, gy - 14] };
      if (s.kind === 'arcane') extra = { pts: [70, gy - 18, 150, gy - 28, 235, gy - 16] };
      if (s.kind === 'hexbeam') {
        x = 60;
        y = gy - 20;
        extra = { x2: 230, y2: gy - 40 - 34 };
      }
      const f = fxObj(s.kind, x, y, s.dur, extra);
      f.t = kf !== null ? kf * s.dur : time % (s.dur + pause);
      if (ground && f.t < f.dur) drawAnyFx(ctx, f, time);
      if (s.stage === 'enemy' || s.stage === 'head') drawEnemy(ctx, e, time);
      if (s.kind === 'lightning' || s.kind === 'arcane') {
        const pts = extra.pts!;
        for (let i = 2; i < pts.length; i += 2) drawEnemy(ctx, enemy('gnasher', pts[i], pts[i + 1] + 18), time);
        if (s.kind === 'lightning') towerAt(ctx, 40, 92, time);
      }
      if (s.kind === 'arcane') drawEnemy(ctx, enemy('gnasher', 70, gy), time);
      if (s.kind === 'hexbeam') {
        towerAt(ctx, 230, gy - 6, time);
        drawEnemy(ctx, enemy('fenwitch', 60, gy), time);
      }
      if (s.stage === 'hero') drawUnit(ctx, hero, time);
      if (s.stage === 'tower' && s.kind !== 'build') towerAt(ctx, cx, gy, time);
      if (s.kind === 'build') {
        const k = clamp01(f.t / f.dur);
        if (hasSprite('tower:archer1')) drawSprite(ctx, 'tower:archer1', cx, gy, { scale: 0.75 + 0.25 * k, alpha: 0.5 + 0.5 * k });
      }
      if (s.stage === 'pad') drawSprite(ctx, 'pad', cx, gy);
      if (s.stage === 'boss') drawEnemy(ctx, boss, time);
      if (!ground && f.t < f.dur) drawAnyFx(ctx, f, time);
    },
  });
}

// Zones.
const zoneSpecs: [ZoneKind, number, number, Partial<Zone>?][] = [
  ['fire', 34, 4],
  ['tar', 42, 4],
  ['blizzard', 90, 5],
  ['banner', 120, 8],
  ['wildfire', 95, 6],
  ['snare', 26, 10],
];
for (const [kind, r, dur] of zoneSpecs) {
  const big = r > 60;
  const w = big ? 300 : 170;
  const h = big ? 240 : 150;
  const z: Zone = { id: nextId++, kind, x: w / 2, y: h - 50, r, t: dur, dur, dps: 1, slow: 0.5, uses: 3, tick: 0, from: 0, hero: 0 };
  const e = enemy('gnasher', w / 2 + 14, h - 40);
  cells.push({
    key: `zone ${kind}`,
    section: 'zone',
    w,
    h,
    draw(ctx, time, kf) {
      const cyc = dur + 0.5;
      const lt = kf !== null ? kf * dur : time % cyc;
      z.t = dur - lt;
      if (kind === 'snare') z.uses = Math.max(0, 3 - Math.floor((lt / dur) * 4));
      if (z.t > 0) drawZone(ctx, z, time);
      if (kind !== 'banner' && kind !== 'snare') drawEnemy(ctx, e, time);
    },
  });
}

// Status overlays.
const ST: [string, string, Effect[]][] = [
  ['burn', 'gnasher', [{ kind: 'burn', t: 3 }]],
  ['poison', 'gnasher', [{ kind: 'poison', t: 3 }]],
  ['bleed', 'gnasher', [{ kind: 'bleed', t: 3 }]],
  ['slow', 'gnasher', [{ kind: 'slow', t: 3, amt: 0.4 }]],
  ['stun', 'gnasher', [{ kind: 'stun', t: 3 }]],
  ['stun ice', 'gnasher', [{ kind: 'stun', t: 3, vis: 'ice' }]],
  ['stun pin', 'gnasher', [{ kind: 'stun', t: 3, vis: 'pin' }]],
  ['root vines', 'gnasher', [{ kind: 'root', t: 3, vis: 'vines' }]],
  ['root tar', 'gnasher', [{ kind: 'root', t: 3, vis: 'tar' }, { kind: 'slow', t: 3 }]],
  ['mark', 'gnasher', [{ kind: 'mark', t: 3 }]],
  ['shred', 'gnasher', [{ kind: 'shred', t: 3 }]],
  ['combo', 'gnasher', [{ kind: 'burn', t: 3 }, { kind: 'poison', t: 3 }, { kind: 'mark', t: 3 }, { kind: 'stun', t: 3 }]],
  ['bat ice', 'bat', [{ kind: 'stun', t: 3, vis: 'ice' }]],
  ['bat pin', 'bat', [{ kind: 'stun', t: 3, vis: 'pin' }]],
  ['bat burn+slow', 'bat', [{ kind: 'burn', t: 3 }, { kind: 'slow', t: 3 }]],
  ['troll stun+burn', 'troll', [{ kind: 'stun', t: 3 }, { kind: 'burn', t: 3 }]],
  ['troll ice', 'troll', [{ kind: 'stun', t: 3, vis: 'ice' }]],
  ['boss mark+shred', 'grubnak', [{ kind: 'mark', t: 3 }, { kind: 'shred', t: 3 }, { kind: 'poison', t: 3 }]],
];
for (const [label, id, effects] of ST) {
  const big = id === 'troll' || id === 'grubnak';
  const w = big ? 190 : 130;
  const h = big ? 190 : 130;
  const e = enemy(id, w / 2, h - 22, effects);
  cells.push({
    key: `status ${label}`,
    section: 'status',
    w,
    h,
    draw(ctx, time) {
      drawEnemy(ctx, e, time);
      drawStatus(ctx, e, time);
    },
  });
}

// Units.
for (const [label, hero, stun, shield] of [
  ['soldier stun', null, 1, 0],
  ['hero shield', 'oswin', 0, 100],
  ['hero shield+stun', 'oswin', 1, 100],
  ['hero stun', 'brenna', 1, 0],
] as const) {
  const u = unit(65, 104, hero, stun, shield);
  cells.push({
    key: `unit ${label}`,
    section: 'unit',
    w: 130,
    h: 130,
    draw(ctx, time) {
      drawUnit(ctx, u, time);
      drawUnitStatus(ctx, u, time);
    },
  });
}

// Tower specials.
cells.push({
  key: 'beam ramp',
  section: 'special',
  w: 320,
  h: 220,
  draw(ctx, time, kf) {
    const ramp = kf !== null ? kf * 3 : (time % 4) * 0.85;
    towerAt(ctx, 60, 190, time);
    const a = enemy('gnasher', 250, 140);
    const b = enemy('gnasher', 200, 200);
    const c = enemy('bat', 280, 200);
    drawEnemy(ctx, a, time);
    drawEnemy(ctx, b, time);
    drawEnemy(ctx, c, time);
    drawBeam(ctx, 60, 190 - 58, a.x, bodyY(a), Math.min(3, ramp), true, time);
    drawBeam(ctx, 60, 190 - 58, b.x, bodyY(b), Math.min(3, ramp), false, time);
    drawBeam(ctx, 60, 190 - 58, c.x, bodyY(c), Math.min(3, ramp), false, time);
  },
});
cells.push({
  key: 'beam cool / hot',
  section: 'special',
  w: 320,
  h: 220,
  draw(ctx, time) {
    towerAt(ctx, 60, 190, time);
    const a = enemy('gnasher', 270, 110);
    const b = enemy('gnasher', 260, 205);
    drawEnemy(ctx, a, time);
    drawEnemy(ctx, b, time);
    drawBeam(ctx, 60, 132, a.x, bodyY(a), 0, true, time);
    drawBeam(ctx, 60, 132, b.x, bodyY(b), 3, true, time);
  },
});
cells.push({
  key: 'dragonbreath',
  section: 'special',
  w: 320,
  h: 220,
  draw(ctx, time, kf) {
    towerAt(ctx, 60, 180, time);
    const e1 = enemy('gnasher', 230, 180);
    const e2 = enemy('gnasher', 270, 150);
    drawEnemy(ctx, e1, time);
    drawEnemy(ctx, e2, time);
    const k = kf !== null ? kf : (time % 0.4) / 0.3;
    if (k <= 1) drawFlame(ctx, 60, 154, Math.atan2(180 - 154, 230 - 60), 170, k, time);
  },
});
cells.push({
  key: 'hexed tower',
  section: 'special',
  w: 160,
  h: 190,
  draw(ctx, time) {
    towerAt(ctx, 80, 160, time);
    drawHexed(ctx, 80, 160, time);
  },
});

// ------------------------------------------------------------ stress

/**
 * ?fxlab=stress: a battle-sized pile of everything at once (default 200
 * statused enemies, 150 projectiles, 160 fx, 8 zones, 4 beams, 2 flames).
 * Pair with drive.mjs `perf:3000` to read the main-thread cost. Override
 * counts with &n=<enemies>,<projectiles>,<fx>.
 */
function mountStress(root: HTMLElement, q: URLSearchParams): void {
  const [nE, nP, nF] = (q.get('n') ?? '200,150,160').split(',').map(Number);
  const parts = new Set((q.get('parts') ?? 'zones,ground,enemies,beams,flames,hexed,proj,fx,status').split(','));
  const W = 1280;
  const H = 720;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  root.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;
  let seed = 1;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const EFF: Effect[][] = [
    [{ kind: 'burn', t: 9 }],
    [{ kind: 'poison', t: 9 }],
    [{ kind: 'slow', t: 9, amt: 0.4 }],
    [{ kind: 'stun', t: 9 }],
    [{ kind: 'mark', t: 9 }],
    [{ kind: 'burn', t: 9 }, { kind: 'bleed', t: 9 }],
    [{ kind: 'root', t: 9, vis: 'vines' }],
    [{ kind: 'stun', t: 9, vis: 'ice' }],
  ];
  const enemies = Array.from({ length: nE }, (_, i) => enemy(i % 9 === 0 ? 'bat' : 'gnasher', 40 + rnd() * 1200, 80 + rnd() * 620, EFF[i % EFF.length]));
  enemies.sort((a, b) => a.y - b.y);
  const kinds = projSpecs;
  const projs = Array.from({ length: nP }, (_, i) => {
    const s = kinds[i % kinds.length];
    const ox = rnd() * 1050;
    const oy = rnd() * 560;
    const o = { ...s.o, sx: (s.o.sx ?? 0) + ox, sy: (s.o.sy ?? 0) + oy, tx: (s.o.tx ?? 0) + ox, ty: (s.o.ty ?? 0) + oy };
    return { p: proj(s.kind, o), off: rnd() * 2, flight: s.o.dur ?? 0.5 };
  });
  const fxs = Array.from({ length: nF }, (_, i) => {
    const s = fxSpecs[i % fxSpecs.length];
    const x = 60 + rnd() * 1160;
    const y = 60 + rnd() * 600;
    const extra: Partial<Fx> = { ...s.extra };
    if (s.kind === 'lightning' || s.kind === 'arcane') extra.pts = [x, y, x + 60, y + 20, x + 120, y - 10];
    if (s.kind === 'hexbeam') Object.assign(extra, { x2: x + 150, y2: y - 60 });
    return { f: fxObj(s.kind, x, y, s.dur, extra), off: rnd() * 2 };
  });
  const zones: Zone[] = zoneSpecs.concat(zoneSpecs.slice(0, 2)).map(([kind, r, dur], i) => ({ id: i + 1, kind, x: 120 + i * 150, y: 600, r, t: dur, dur, dps: 1, slow: 0.5, uses: 3, tick: 0, from: 0, hero: 0 }));
  const frame = () => {
    const time = performance.now() / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.fillStyle = '#d8b27a';
    ctx.fillRect(0, 0, W, H);
    if (parts.has('zones')) for (const z of zones) {
      z.t = z.dur - ((time + z.id) % z.dur);
      drawZone(ctx, z, time);
    }
    for (const o of fxs) {
      o.f.t = (time + o.off) % (o.f.dur + 0.2);
      if (o.f.t < o.f.dur && GROUND_FX.has(o.f.kind) && parts.has('ground')) drawGroundFx(ctx, o.f, time);
    }
    if (parts.has('enemies')) for (const e of enemies) drawEnemy(ctx, e, time);
    if (parts.has('beams')) for (let i = 0; i < 4; i++) drawBeam(ctx, 300 + i * 200, 100, 380 + i * 200, 220, (time % 3) + 0.01, i === 0, time);
    if (parts.has('flames')) {
      drawFlame(ctx, 200, 300, 0.3, 170, (time % 0.4) / 0.3, time);
      drawFlame(ctx, 900, 400, 2.6, 170, ((time + 0.2) % 0.4) / 0.3, time);
    }
    if (parts.has('hexed')) drawHexed(ctx, 640, 360, time);
    for (const o of projs) {
      const t = (time + o.off) % (o.flight + 0.3);
      if (t > o.flight || !parts.has('proj')) continue;
      o.p.delay = 0;
      place(o.p, t);
      drawProjectile(ctx, o.p, time);
    }
    if (parts.has('fx')) for (const o of fxs) if (o.f.t < o.f.dur && !GROUND_FX.has(o.f.kind)) drawFx(ctx, o.f, time);
    if (parts.has('status')) for (const e of enemies) drawStatus(ctx, e, time);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------ mount

export function mountFxLab(root: HTMLElement): void {
  const q = new URLSearchParams(location.search);
  const mode = q.get('fxlab') ?? '';
  if (mode === 'stress') {
    root.innerHTML = '';
    document.body.style.margin = '0';
    mountStress(root, q);
    return;
  }
  const strip = mode === 'strip' || q.has('strip');
  const section = strip ? (q.get('sec') ?? '') : mode;
  const only = (q.get('only') ?? '').split(',').filter(Boolean);
  const zoom = Number(q.get('z') ?? 1);
  const bg = BG[q.get('bg') ?? 'grass'] ?? q.get('bg')!;
  const frozen = q.has('t') ? Number(q.get('t')) : null;
  const speed = Number(q.get('speed') ?? 1);
  setResolution(Math.min(3, zoom * (window.devicePixelRatio || 1)));

  const list = cells.filter((c) => (!section || c.section === section) && (!only.length || only.some((o) => c.key === o || c.key.includes(o))));
  const K = [0.05, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95];

  root.innerHTML = '';
  document.body.style.margin = '0';
  document.body.style.background = '#1b1712';
  const canvas = document.createElement('canvas');
  root.appendChild(canvas);
  const ctx = canvas.getContext('2d')!;

  // Layout: flow cells into rows (strip mode: one row of frames per cell).
  const W = Math.floor((window.innerWidth - 4) / zoom);
  type Placed = { cell: Cell; x: number; y: number; kf: number | null };
  const placed: Placed[] = [];
  let x = 0;
  let y = 0;
  let rowH = 0;
  for (const c of list) {
    if (strip) {
      if (x > 0) {
        x = 0;
        y += rowH;
        rowH = 0;
      }
      for (const k of K) {
        if (x + c.w > W && x > 0) {
          x = 0;
          y += rowH;
          rowH = 0;
        }
        placed.push({ cell: c, x, y, kf: k });
        x += c.w;
        rowH = Math.max(rowH, c.h);
      }
      continue;
    }
    if (x + c.w > W && x > 0) {
      x = 0;
      y += rowH;
      rowH = 0;
    }
    placed.push({ cell: c, x, y, kf: null });
    x += c.w;
    rowH = Math.max(rowH, c.h);
  }
  const H = y + rowH;
  canvas.width = Math.ceil(W * zoom);
  canvas.height = Math.ceil(H * zoom);
  canvas.style.cssText = `display:block;width:${canvas.width}px;height:${canvas.height}px`;

  const start = performance.now();
  const frame = () => {
    const time = frozen ?? ((performance.now() - start) / 1000) * speed + 0.25;
    ctx.setTransform(zoom, 0, 0, zoom, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.clearRect(0, 0, W, H);
    for (const p of placed) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, p.cell.w, p.cell.h);
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(0.5, 0.5, p.cell.w - 1, p.cell.h - 1);
      ctx.beginPath();
      ctx.rect(0, 0, p.cell.w, p.cell.h);
      ctx.clip();
      try {
        p.cell.draw(ctx, time, p.kf);
      } catch (err) {
        console.error(`[fxlab] ${p.cell.key}`, err);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(20,12,8,0.8)';
      ctx.font = '600 11px system-ui';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(p.kf !== null ? `${p.cell.key} k=${p.kf}` : p.cell.key, 4, 3);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
