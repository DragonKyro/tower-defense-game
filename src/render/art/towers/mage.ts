// Mage towers, tiers 1-3. Each is a round tower with a balcony at y = -50:
// the caster (crew) stands on it at (0, -46), in front of a glowing doorway,
// and the balcony railing (`front`) is drawn over their robe hem. Sparkles
// drift round the roof in the idle loop.
//
//   mage1 Apprentice Tower: fieldstone, crooked purple roof, apprentice in a cowl
//   mage2 Adept Tower:      dressed stone, taller, star banners, adept in a pointed hat
//   mage3 Wizard's Tower:   grand gold-trimmed spire with turrets, bearded wizard

import { registerSprite, registerTowerArt, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, glow, groundShadow, poly, prand, TAU, wave, type Ctx } from '../kit';
import { C, INK, mix, shade, tint, type Hex } from '../palette';
import { stoneFoundation, woodDeck, woodRail } from './archer';
import { arcPath, archWindow, band, banner, coneRoof, cylLight, cylPath, eave, K, post, roundShaft, slab, sparkle, star5, stoneCourses, studs } from './archer-parts';
import { paintMageCrew, type MageLook } from './mage-crew';

const PI = Math.PI;

export const ARCANE_GLOW = '#c9a8ff';

/** Sparkles orbiting round a point (idle loops). */
export function orbitSparkles(ctx: Ctx, p: number, cx: number, cy: number, rx: number, ry: number, n: number, color: Hex, size = 1.6, seed = 1): void {
  const rnd = prand(seed);
  for (let i = 0; i < n; i++) {
    const a = (p + i / n) * TAU + rnd() * 0.5;
    const tw = 0.5 + 0.5 * Math.sin((p * 2 + i * 0.37) * TAU);
    sparkle(ctx, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry - rnd() * 6, size * (0.5 + tw * 0.7), color, 0.55 + tw * 0.45);
  }
}

/** Glowing arched doorway on the front of a round upper wall. */
export function glowDoor(ctx: Ctx, r: number, y: number, w: number, h: number, inner: Hex, glowC: Hex, frame: Hex): void {
  const by = y + r * K * 0.97;
  archWindow(ctx, 0, by, w, h, inner, { frame });
  glow(ctx, 0, by - h * 0.45, h * 0.9, glowC, 0.4);
  // Light spilling onto the threshold.
  flat(ctx, ellipse(0, by + 0.4, w * 0.45, 1), tint(glowC, 0.4), false);
}

/** Stone balcony: a slab with corbels underneath. */
export function stoneBalcony(ctx: Ctx, r: number, y: number, t: number, stone: Hex, shaftR: number, corbels = 9): void {
  for (let i = 0; i < corbels; i++) {
    const th = ((i + 0.5) / corbels) * PI;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const x0 = c * shaftR;
    const y0 = y + t + 7 + s * shaftR * K;
    const x1 = c * (r - 1.5);
    const y1 = y + t + s * (r - 1.5) * K;
    const w = 1.8 * (0.35 + 0.65 * s);
    blob(ctx, poly([x0 - w * 0.6, y0, x1 - w, y1, x1 + w, y1, x0 + w * 0.6, y0]), { fill: mix(stone, shade(stone, 0.3), 0.3 + 0.4 * Math.max(0, c)), shade: false, light: false, lw: 1 });
  }
  slab(ctx, r, y, t, tint(stone, 0.15), stone);
}

/** Stone balustrade along the front (or back) of a balcony. */
export function balustrade(ctx: Ctx, r: number, y: number, h: number, stone: Hex, front: boolean, n = 9, trim?: Hex): void {
  const a0 = front ? 0 : PI;
  for (let i = 0; i <= n; i++) {
    const th = a0 + (i / n) * PI;
    const x = Math.cos(th) * r;
    const yb = y + Math.sin(th) * r * K;
    const w = 1.5 * (front ? 0.45 + 0.55 * Math.sin(th) : 0.6);
    const col = front ? mix(stone, Math.cos(th) < 0 ? tint(stone, 0.3) : shade(stone, 0.3), Math.abs(Math.cos(th)) * 0.6) : shade(stone, 0.15);
    blob(ctx, poly([x - w, yb + 0.5, x - w * 1.3, yb - h * 0.5, x - w, yb - h + 1, x + w, yb - h + 1, x + w * 1.3, yb - h * 0.5, x + w, yb + 0.5]), { fill: col, shade: false, light: false, lw: 0.9 });
  }
  // Hand rail.
  const p = new Path2D();
  p.ellipse(0, y - h, r, r * K, 0, a0, a0 + PI, false);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.stroke(p);
  ctx.strokeStyle = tint(stone, 0.3);
  ctx.lineWidth = 2.6;
  ctx.stroke(p);
  if (trim) {
    ctx.strokeStyle = trim;
    ctx.lineWidth = 1;
    ctx.stroke(p);
  }
}

// ---------------------------------------------------------------- mage1

const ROOF1 = '#7d4fb8';

function paintMage1(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  stoneFoundation(ctx, 27, 10.8, -5);
  roundShaft(ctx, { r0: 19, y0: -5, r1: 16.5, y1: -44, rows: 6, cols: 7, base: C.stone, rough: true, seed: 61, vary: 0.7, moss: 0.1 });
  // Plank door + round window with a purple glow.
  archWindow(ctx, -1, -5 + 19 * K * 0.97, 7, 10, C.woodShade, { frame: C.stoneShade });
  flat(ctx, circle(1.8, 0, 0.6), C.gold, INK, 0.5);
  flat(ctx, circle(3, -25 + 17.6 * K * 0.97, 3), '#d9c2ff', INK, 1.2);
  glow(ctx, 3, -25 + 7, 6, C.arcane, 0.45);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(6, -18);
  ctx.moveTo(3, -21);
  ctx.lineTo(3, -15);
  ctx.stroke();
  // Wooden brackets + balcony.
  for (const x of [-12, -4, 4, 12]) post(ctx, x * 0.9, -36 + Math.abs(x) * -0.05, x * 1.45, -45.5 + 8 * Math.sqrt(1 - (x / 22) ** 2) * 0.9, 1, C.wood, C.woodShade);
  woodDeck(ctx, 22, -50, 3.5, 4);
  // Upper wall with the glowing doorway behind the apprentice.
  roundShaft(ctx, { r0: 13, y0: -50, r1: 12.5, y1: -73, rows: 4, cols: 6, base: C.stone, rough: true, seed: 63, vary: 0.6 });
  glowDoor(ctx, 13, -50, 8, 13, '#3c2560', C.arcane, C.stoneShade);
  woodRail(ctx, 21.5, -50, 6, false, 6, shade(C.wood, 0.1));
  // Crooked purple roof with a patch.
  coneRoof(ctx, { r: 20, y: -72, apex: -99, base: ROOF1, rows: 5, cols: 9, pow: 1.25, bend: -4.5, seed: 4 });
  flat(ctx, poly([5, -80, 10, -79, 10.5, -75.5, 5.5, -76.5]), '#a77bd6', INK, 0.8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(6, -79.5);
  ctx.lineTo(6.3, -77);
  ctx.moveTo(9.4, -78.8);
  ctx.lineTo(9.6, -76.2);
  ctx.stroke();
  eave(ctx, 20, -72, C.woodShade, 2);
  flat(ctx, circle(-4.6, -99.5, 1.6), C.gold, INK, 0.9);
  // Drifting sparkles.
  orbitSparkles(ctx, p, 0, -84, 26, 9, 4, ARCANE_GLOW, 1.7, 3);
}

function paintMage1Front(ctx: Ctx): void {
  woodRail(ctx, 22, -50, 6.5, true, 7);
}

const APPRENTICE: MageLook = {
  robe: '#8a5cc4',
  robeD: '#5b3790',
  trim: C.cream,
  hat: 'cowl',
  hatC: '#9b6fd4',
  hatD: '#6a43a3',
  hair: C.brown,
  magic: C.arcane,
  magicLight: C.arcaneLight,
  wand: true,
};

registerSprite('tower:mage1', { w: 110, h: 130, ax: 55, ay: 108, frames: { idle: 6 }, fps: { idle: 6 }, paint: paintMage1 });
registerSprite('tower:mage1_front', { w: 110, h: 130, ax: 55, ay: 108, frames: { idle: 1 }, paint: paintMage1Front });
registerSprite('crew:mage1', {
  w: 48,
  h: 52,
  ax: 20,
  ay: 38,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 12 },
  paint: (ctx, pose) => paintMageCrew(ctx, pose, APPRENTICE),
});
registerTowerArt('mage1', { body: 'tower:mage1', crew: [{ sprite: 'crew:mage1', x: 0, y: -46 }], front: 'tower:mage1_front' });

// ---------------------------------------------------------------- mage2

const STONE2 = '#c3b9a8';
const ROOF2 = '#6e43ad';

function starBanner(ctx: Ctx, x: number, y: number, sway: number): void {
  banner(ctx, x, y, 8, 17, C.purple, C.purpleShade, sway, { trim: C.gold, tail: true, rod: C.woodShade, emblem: (bx, by) => flat(ctx, star5(bx, by, 2.8, 0.45), C.gold, INK, 0.7) });
}

function paintMage2(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  groundShadow(ctx, 38, 15, 0.36, 0, 2);
  slab(ctx, 29, -4, 5, C.stone, C.stoneShade);
  roundShaft(ctx, { r0: 20.5, y0: -4, r1: 18, y1: -44, rows: 7, cols: 8, base: STONE2, seed: 71, vary: 0.45 });
  band(ctx, 19.6, -22, 1.8, shade(STONE2, 0.2));
  // Door with an iron ring.
  archWindow(ctx, 0, -4 + 20.5 * K * 0.97, 8, 12, '#5a3a22', { frame: tint(STONE2, 0.3) });
  flat(ctx, circle(2, -1, 0.9), 'rgba(0,0,0,0)', C.ironShade, 0.7);
  // Lancet windows glowing violet.
  archWindow(ctx, -9, -28, 3.6, 7, '#e2d4ff', { frame: tint(STONE2, 0.3) });
  archWindow(ctx, 9.5, -28, 3.6, 7, '#e2d4ff', { frame: tint(STONE2, 0.3) });
  glow(ctx, -9, -31, 5, C.arcane, 0.35);
  glow(ctx, 9.5, -31, 5, C.arcane, 0.35);
  // Stone balcony on corbels.
  stoneBalcony(ctx, 23, -50, 4, STONE2, 18);
  // Upper wall, doorway, back balustrade.
  roundShaft(ctx, { r0: 14, y0: -50, r1: 13.5, y1: -77, rows: 5, cols: 6, base: STONE2, seed: 73, vary: 0.45 });
  glowDoor(ctx, 14, -50, 9, 15, '#3c2560', C.arcane, tint(STONE2, 0.3));
  balustrade(ctx, 22, -50, 6, STONE2, false, 8);
  // Roof with a gold band and a star finial.
  coneRoof(ctx, { r: 21, y: -76, apex: -103, base: ROOF2, rows: 5, cols: 10, pow: 1.2, bend: -2, seed: 9, stripe: '#8a5cc4' });
  eave(ctx, 21, -76, C.gold, 2);
  pole(ctx, -2.3, -102, -107);
  flat(ctx, star5(-2.3, -108.5, 3.2, 0.45), C.gold, INK, 0.9);
  // Star banners hang under the balcony.
  const sway = wave(p);
  starBanner(ctx, -10.5, -40, sway);
  starBanner(ctx, 10.5, -40, -sway);
  orbitSparkles(ctx, p, 0, -88, 28, 10, 5, ARCANE_GLOW, 1.8, 5);
}

function pole(ctx: Ctx, x: number, y0: number, y1: number): void {
  flat(ctx, capsule(x, y0, x, y1, 0.9), C.goldShade, INK, 0.8);
}

function paintMage2Front(ctx: Ctx): void {
  balustrade(ctx, 23, -50, 7, STONE2, true, 9);
}

const ADEPT: MageLook = {
  robe: '#6a3fa8',
  robeD: '#45246f',
  trim: C.gold,
  hat: 'cone',
  hatC: '#7d4fb8',
  hatD: '#4f2c83',
  hatBand: C.gold,
  stars: C.goldLight,
  hair: '#8a5a34',
  magic: C.arcane,
  magicLight: C.arcaneLight,
  staff: { head: 'orb', wood: C.wood, len: 24 },
};

registerSprite('tower:mage2', { w: 110, h: 130, ax: 55, ay: 114, frames: { idle: 6 }, fps: { idle: 6 }, paint: paintMage2 });
registerSprite('tower:mage2_front', { w: 110, h: 130, ax: 55, ay: 114, frames: { idle: 1 }, paint: paintMage2Front });
registerSprite('crew:mage2', {
  w: 50,
  h: 58,
  ax: 22,
  ay: 44,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 12 },
  paint: (ctx, pose) => paintMageCrew(ctx, pose, ADEPT),
});
registerTowerArt('mage2', { body: 'tower:mage2', crew: [{ sprite: 'crew:mage2', x: 0, y: -46 }], front: 'tower:mage2_front' });

// ---------------------------------------------------------------- mage3

const STONE3 = '#e2dccd';
const ROOF3 = '#5b3196';

function turret(ctx: Ctx, cx: number, y0: number, y1: number, apex: number, seed: number): void {
  roundShaft(ctx, { cx, r0: 6.5, y0, r1: 6, y1, rows: 5, cols: 4, base: STONE3, seed, vary: 0.35 });
  band(ctx, 6.2, y1 + 1, 1.6, C.gold, cx);
  archWindow(ctx, cx, y1 + 9, 2.4, 4.5, '#e2d4ff', { frame: C.gold });
  coneRoof(ctx, { cx, r: 8, y: y1, apex, base: ROOF3, rows: 3, cols: 6, pow: 1.3, seed: seed + 1 });
  eave(ctx, 8, y1, C.gold, 1.4, cx);
  flat(ctx, circle(cx, apex - 1, 1.3), C.gold, INK, 0.8);
}

function paintMage3(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  groundShadow(ctx, 42, 17, 0.38, 0, 2);
  // Two-step plinth with gold edging.
  slab(ctx, 33, -3, 4, C.stone, C.stoneShade);
  slab(ctx, 29.5, -7, 4, STONE3, C.stone);
  // Flanking turrets (behind the main shaft).
  turret(ctx, -25.5, -6, -50, -70, 81);
  turret(ctx, 25.5, -6, -52, -73, 83);
  // Main shaft with gold string courses and buttress ribs.
  roundShaft(ctx, { r0: 21, y0: -7, r1: 18.5, y1: -44, rows: 7, cols: 8, base: STONE3, seed: 91, vary: 0.35 });
  band(ctx, 20.2, -20, 2.2, C.gold);
  studs(ctx, 20.4, -20, 7, C.goldLight, 0, K, 0.55);
  band(ctx, 19, -40, 1.8, C.gold);
  // Grand door with a gold arch and steps.
  const dy = -7 + 21 * K * 0.97;
  archWindow(ctx, 0, dy, 9, 14, '#4a2f6a', { frame: C.gold });
  glow(ctx, 0, dy - 6, 8, C.arcane, 0.3);
  flat(ctx, circle(0, dy - 10, 1.2), C.arcaneLight, INK, 0.6);
  archWindow(ctx, 0, -27, 4, 8, '#e2d4ff', { frame: C.gold });
  glow(ctx, 0, -31, 6, C.arcane, 0.4);
  // Gold-trimmed balcony.
  stoneBalcony(ctx, 24, -50, 4, STONE3, 18.5);
  band(ctx, 24, -47.5, 1.6, C.gold);
  roundShaft(ctx, { r0: 14.5, y0: -50, r1: 14, y1: -75, rows: 5, cols: 6, base: STONE3, seed: 93, vary: 0.35 });
  band(ctx, 14.1, -74, 1.8, C.gold);
  glowDoor(ctx, 14.5, -50, 10, 16, '#3c2560', C.arcane, C.gold);
  balustrade(ctx, 23, -50, 6, STONE3, false, 8, C.gold);
  // Tall roof with gold rings and a moon-and-star finial.
  coneRoof(ctx, { r: 22, y: -74, apex: -99, base: ROOF3, rows: 6, cols: 10, pow: 1.3, bend: -1.5, seed: 12 });
  ctx.save();
  ctx.clip(cylPath(30, -75, 30, -110));
  for (const t of [0.42, 0.72]) {
    const ry = -99 + (25 * t);
    const rr = 22 * Math.pow(t, 1.3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke(arcPath(-1.5 * (1 - t) * (1 - t), ry, rr));
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.3;
    ctx.stroke(arcPath(-1.5 * (1 - t) * (1 - t), ry, rr));
  }
  ctx.restore();
  eave(ctx, 22, -74, C.gold, 2.4);
  // Crescent moon finial.
  const mx = -1.5;
  const my = -102.5;
  glow(ctx, mx, my, 7, C.gold, 0.35 + 0.15 * wave(p));
  const moon = new Path2D();
  moon.arc(mx, my, 4, 0.5, TAU - 0.5);
  moon.arc(mx + 2.2, my - 0.6, 3.2, TAU - 0.9, 0.9, true);
  moon.closePath();
  blob(ctx, moon, { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1 });
  sparkle(ctx, mx + 4.4, my - 3.6, 1.6, C.goldLight);
  // Floating rune motes round the spire.
  orbitSparkles(ctx, p, 0, -86, 32, 11, 6, ARCANE_GLOW, 1.9, 7);
  runeRing(ctx, p);
}

/** Little floating rune glyphs circling the upper tower. */
function runeRing(ctx: Ctx, p: number): void {
  for (let i = 0; i < 3; i++) {
    const a = (p + i / 3) * TAU;
    const x = Math.cos(a) * 30;
    const y = -62 + Math.sin(a) * 9;
    if (Math.sin(a) < -0.2) continue;
    glow(ctx, x, y, 5, C.arcane, 0.5);
    ctx.strokeStyle = C.arcaneLight;
    ctx.lineWidth = 1;
    ctx.beginPath();
    if (i === 0) {
      ctx.moveTo(x, y - 2.4);
      ctx.lineTo(x + 2, y);
      ctx.lineTo(x, y + 2.4);
      ctx.lineTo(x - 2, y);
      ctx.closePath();
    } else if (i === 1) {
      ctx.arc(x, y, 2, 0, TAU);
    } else {
      ctx.moveTo(x, y - 2.4);
      ctx.lineTo(x + 2.1, y + 1.4);
      ctx.lineTo(x - 2.1, y + 1.4);
      ctx.closePath();
    }
    ctx.stroke();
    flat(ctx, circle(x, y, 0.6), C.arcaneLight, false);
  }
}

function paintMage3Front(ctx: Ctx): void {
  balustrade(ctx, 24, -50, 7, STONE3, true, 10, C.gold);
}

const WIZARD: MageLook = {
  robe: '#3a5bb5',
  robeD: '#25397a',
  trim: C.gold,
  hat: 'tall',
  hatC: '#4466c2',
  hatD: '#2a3f86',
  hatBand: C.gold,
  stars: C.goldLight,
  beard: '#f4f1ea',
  magic: C.arcane,
  magicLight: C.arcaneLight,
  staff: { head: 'crystal', wood: '#8a5a34', len: 27 },
};

registerSprite('tower:mage3', { w: 110, h: 130, ax: 55, ay: 110, frames: { idle: 6 }, fps: { idle: 6 }, paint: paintMage3 });
registerSprite('tower:mage3_front', { w: 110, h: 130, ax: 55, ay: 110, frames: { idle: 1 }, paint: paintMage3Front });
registerSprite('crew:mage3', {
  w: 52,
  h: 62,
  ax: 22,
  ay: 48,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 12 },
  paint: (ctx, pose) => paintMageCrew(ctx, pose, WIZARD),
});
registerTowerArt('mage3', { body: 'tower:mage3', crew: [{ sprite: 'crew:mage3', x: 0, y: -46 }], front: 'tower:mage3_front' });

void stoneCourses;
void cylLight;
