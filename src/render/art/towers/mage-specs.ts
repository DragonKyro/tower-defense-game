// Mage specialisations (tier 4), each a distinct landmark with one accent:
//   mage_archmage - Archmage Spire: levitating rune stones, orbiting crystals; violet + gold
//   mage_frost    - Frostbound Sanctum: ice-crystal spire on frosted stone; cyan
//   mage_grave    - Gravewarden Crypt: mausoleum, bone spire, ghost-flame lanterns; sickly green
//   mage_prism    - Prism Observatory: marble dome under a big faceted lens; gold, white, rainbow
// Bodies have a short `attack` flare (runes / crystals / lanterns / lens).

import { registerSprite, registerTowerArt, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, glow, groundShadow, poly, prand, smooth, TAU, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint, type Hex } from '../palette';
import { arcPath, archWindow, band, cylLight, cylPath, hgrad, K, pennant, pole, roundShaft, slab, sparkle, star5, stoneCourses, studs } from './archer-parts';
import { balustrade, orbitSparkles, stoneBalcony } from './mage';
import { paintMageCrew, type MageLook } from './mage-crew';

const PI = Math.PI;

/** Attack flare amount over a body's attack frames (0 for idle). */
const flareOf = (pose: Pose) => (pose.state === 'attack' ? 1 - pose.p * 0.75 : 0);

// ================================================================ archmage

const VIO = '#5a2f9a';
const VIO_D = '#3a1c6a';
const VIO_L = '#b48cff';
const RUNE_STONE = '#625a7e';

function runeGlyphs(ctx: Ctx, r: number, y: number, n: number, color: Hex, a: number, seed: number, cx = 0): void {
  const rnd = prand(seed);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const th = ((i + 0.5) / n) * PI;
    const s = Math.sin(th);
    if (s < 0.25) continue;
    const x = cx + Math.cos(th) * r;
    const yy = y + s * r * K;
    const w = 2 * s;
    glow(ctx, x, yy, 4 * s, color, 0.35 * a);
    ctx.strokeStyle = rgba(tint(color, 0.5), Math.min(1, 0.5 + a * 0.5));
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    const k = Math.floor(rnd() * 4);
    if (k === 0) {
      // Diamond with a dot.
      ctx.moveTo(x, yy - 2);
      ctx.lineTo(x + w * 0.8, yy);
      ctx.lineTo(x, yy + 2);
      ctx.lineTo(x - w * 0.8, yy);
      ctx.closePath();
    } else if (k === 1) {
      // Branching sigil.
      ctx.moveTo(x, yy + 2);
      ctx.lineTo(x, yy - 0.4);
      ctx.lineTo(x - w * 0.7, yy - 2);
      ctx.moveTo(x, yy - 0.4);
      ctx.lineTo(x + w * 0.7, yy - 2);
    } else if (k === 2) {
      // Triangle.
      ctx.moveTo(x, yy - 2);
      ctx.lineTo(x + w * 0.8, yy + 1.6);
      ctx.lineTo(x - w * 0.8, yy + 1.6);
      ctx.closePath();
    } else {
      // Zig-zag.
      ctx.moveTo(x - w * 0.8, yy - 1.6);
      ctx.lineTo(x + w * 0.5, yy - 0.6);
      ctx.lineTo(x - w * 0.5, yy + 0.6);
      ctx.lineTo(x + w * 0.8, yy + 1.6);
    }
    ctx.stroke();
    ctx.fillStyle = rgba(tint(color, 0.7), Math.min(1, 0.5 + a * 0.5));
    ctx.beginPath();
    ctx.arc(x, yy, 0.45, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function crystal(ctx: Ctx, x: number, y: number, h: number, w: number, rot: number, fill: Hex, light: Hex): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  glow(ctx, 0, 0, h * 1.2, fill, 0.45);
  const p = poly([0, -h, w, -h * 0.25, w * 0.6, h * 0.7, 0, h, -w * 0.6, h * 0.7, -w, -h * 0.25]);
  blob(ctx, p, { fill: mix(fill, light, 0.25), shade: shade(fill, 0.25), light, lw: 1.1, so: [1, 0.6], lo: [0.8, 0.6] });
  ctx.strokeStyle = rgba(light, 0.85);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.lineTo(-w * 0.15, h * 0.9);
  ctx.moveTo(-w, -h * 0.25);
  ctx.lineTo(w, -h * 0.25);
  ctx.stroke();
  ctx.restore();
}

/** A floating drum of carved stone (tapers from r0 at the bottom to r1 at the top). */
function floatStone(ctx: Ctx, r0: number, y0: number, r1: number, y1: number, seed: number, runeA: number): void {
  roundShaft(ctx, { r0, y0, r1, y1, rows: 2, cols: 6, base: RUNE_STONE, seed, vary: 0.4 });
  blob(ctx, ellipse(0, y1, r1, r1 * K), { fill: tint(RUNE_STONE, 0.2), so: [1, 1.2], lw: 1.4 });
  band(ctx, (r0 + r1) / 2 + 0.2, (y0 + y1) / 2 + (y0 - y1) * 0.3, 1.4, C.gold);
  runeGlyphs(ctx, (r0 + r1) / 2 + 0.3, y1 + (y0 - y1) * 0.42, 6, C.arcane, runeA, seed);
}

function paintArchmage(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const flare = flareOf(pose);
  const pulse = 0.5 + 0.5 * wave(p);
  groundShadow(ctx, 40, 16, 0.36, 0, 2);
  // Rune dais.
  slab(ctx, 31, -3, 4, '#8a83a0', '#5f587a');
  slab(ctx, 26, -7, 4, '#9d96b3', '#6e6788');
  const ring = ellipse(0, -7, 19, 19 * K);
  glow(ctx, 0, -8, 24, C.arcane, 0.25 + 0.2 * pulse + flare * 0.3);
  ctx.strokeStyle = rgba(C.arcaneLight, 0.8 + 0.2 * pulse);
  ctx.lineWidth = 1.2;
  ctx.stroke(ring);
  ctx.stroke(ellipse(0, -7, 14, 14 * K));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + p * 0.8;
    flat(ctx, circle(Math.cos(a) * 16.5, -7 + Math.sin(a) * 16.5 * K, 0.9), C.arcaneLight, false);
  }
  // Orbiting crystals: the back half goes behind the stones.
  const orbit = (front: boolean) => {
    for (let i = 0; i < 3; i++) {
      const a = (p + i / 3) * TAU;
      const s = Math.sin(a);
      if (front !== s > 0) continue;
      const x = Math.cos(a) * 31;
      const y = -30 + s * 11 + wave(p, 2, i * 0.3) * 1.5;
      // Motion trail.
      ctx.strokeStyle = rgba(C.arcaneLight, 0.4);
      ctx.lineWidth = 1.2;
      const tr = new Path2D();
      tr.ellipse(0, -30, 31, 11, 0, a - 0.55, a - 0.08, false);
      ctx.stroke(tr);
      crystal(ctx, x, y, 5.5 * (0.85 + 0.15 * s), 2.6, Math.cos(a) * 0.3, VIO_L, '#f0e6ff');
    }
  };
  orbit(false);
  // Levitating stones with glowing gaps.
  const bA = wave(p) * 1.2;
  const bB = wave(p, 1, 0.33) * 1.2;
  const runeA = 0.55 + 0.35 * pulse + flare * 0.6;
  glow(ctx, 0, -10 + bA, 16, C.arcane, 0.5);
  floatStone(ctx, 15, -12 + bA, 17, -21 + bA, 3, runeA);
  glow(ctx, 0, -25 + bB, 15, C.arcane, 0.55);
  floatStone(ctx, 13, -27 + bB, 15, -34 + bB, 5, runeA);
  glow(ctx, 0, -38, 16, C.arcane, 0.55 + flare * 0.3);
  // Sparks crackling in the gaps.
  for (const [gy, o] of [[-24 + bB * 0.5, 0], [-37, 0.5]] as [number, number][]) {
    const a = (p + o) * TAU;
    sparkle(ctx, Math.cos(a) * 9, gy + Math.sin(a) * 2, 1.4, C.arcaneLight, 0.9);
  }
  // Top platform (fixed: the archmage hovers over it).
  roundShaft(ctx, { r0: 11, y0: -39, r1: 21, y1: -48, rows: 1, cols: 8, base: RUNE_STONE, seed: 9, vary: 0.4 });
  band(ctx, 21, -47.4, 1.6, C.gold);
  studs(ctx, 21.2, -47.4, 8, C.goldLight, 0, K, 0.55);
  const top = ellipse(0, -48, 21, 21 * K);
  blob(ctx, top, { fill: '#7a7296', shade: '#4f486a', lw: 1.5 });
  ctx.strokeStyle = rgba(C.arcaneLight, 0.6 + flare * 0.4);
  ctx.lineWidth = 1;
  ctx.stroke(ellipse(0, -48, 15, 15 * K));
  flat(ctx, star5(0, -48, 5, 0.42), rgba(C.arcane, 0.55) as Hex, false);
  // Floating crown of stones round a big crystal, high above.
  const cy = -92 + wave(p, 1, 0.6) * 1.4;
  for (let i = 0; i < 4; i++) {
    const a = (p * 0.5 + i / 4) * TAU;
    if (Math.sin(a) > 0) continue;
    const x = Math.cos(a) * 15;
    blob(ctx, smooth([x - 3, cy + Math.sin(a) * 4, x - 2, cy - 3 + Math.sin(a) * 4, x + 2.5, cy - 2.6 + Math.sin(a) * 4, x + 3, cy + 1 + Math.sin(a) * 4, x, cy + 2.4 + Math.sin(a) * 4]), { fill: RUNE_STONE, lw: 1.1 });
  }
  glow(ctx, 0, cy, 14 + flare * 6, C.arcane, 0.5 + flare * 0.3);
  crystal(ctx, 0, cy, 8.5, 4, 0, VIO_L, '#f6efff');
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.2;
  ctx.stroke(ellipse(0, cy + 2, 9, 2.6));
  for (let i = 0; i < 4; i++) {
    const a = (p * 0.5 + i / 4) * TAU;
    if (Math.sin(a) <= 0) continue;
    const x = Math.cos(a) * 15;
    blob(ctx, smooth([x - 3, cy + Math.sin(a) * 4, x - 2, cy - 3 + Math.sin(a) * 4, x + 2.5, cy - 2.6 + Math.sin(a) * 4, x + 3, cy + 1 + Math.sin(a) * 4, x, cy + 2.4 + Math.sin(a) * 4]), { fill: tint(RUNE_STONE, 0.15), lw: 1.1 });
    runeGlyphs(ctx, 0.01, cy - 0.4 + Math.sin(a) * 4, 1, C.arcane, 1, i, x);
  }
  orbit(true);
  orbitSparkles(ctx, p, 0, -70, 30, 12, 5, C.arcaneLight, 1.6, 11);
  if (flare) {
    glow(ctx, 0, -55, 30, C.arcane, 0.35 * flare);
  }
}

const ARCHMAGE: MageLook = {
  robe: VIO,
  robeD: VIO_D,
  trim: C.gold,
  hat: 'circlet',
  hatC: '#6b3db3',
  hatD: VIO_D,
  stars: C.goldLight,
  hair: '#e6e1f2',
  magic: C.arcane,
  magicLight: C.arcaneLight,
  staff: { head: 'star', wood: '#4a3a5a', len: 27 },
  hover: true,
  collar: true,
};

registerSprite('tower:mage_archmage', { w: 110, h: 130, ax: 55, ay: 108, frames: { idle: 6, attack: 4 }, fps: { idle: 6, attack: 12 }, paint: paintArchmage });
registerSprite('crew:archmage', {
  w: 54,
  h: 64,
  ax: 24,
  ay: 46,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 12 },
  paint: (ctx, pose) => paintMageCrew(ctx, pose, ARCHMAGE),
});
registerTowerArt('mage_archmage', { body: 'tower:mage_archmage', crew: [{ sprite: 'crew:archmage', x: 0, y: -46 }], attackTime: 0.33 });

// ================================================================ frost

const FROST_STONE = '#b7c6d4';
const ICE = '#8fdcff';
const ICE_D = '#3f9fd0';
const ICE_L = '#e8fbff';

/** Translucent ice prism. */
function iceShard(ctx: Ctx, x: number, y: number, h: number, w: number, rot: number, glowA: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const p = poly([-w, 0, -w, -h * 0.78, 0, -h, w, -h * 0.78, w, 0, 0, w * 0.5]);
  ctx.fillStyle = hgrad(ctx, -w, w, [
    [0, rgba(ICE_L, 0.95)],
    [0.45, rgba(ICE, 0.9)],
    [0.5, rgba(ICE_D, 0.85)],
    [1, rgba(shade(ICE_D, 0.2), 0.9)],
  ]);
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  // Inner glow + facet lines + highlight streak.
  const g = ctx.createLinearGradient(0, 0, 0, -h);
  g.addColorStop(0, rgba('#ffffff', 0.05));
  g.addColorStop(0.6, rgba('#ffffff', 0.25 * glowA));
  g.addColorStop(1, rgba('#ffffff', 0.5 * glowA));
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.strokeStyle = rgba(ICE_L, 0.9);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(0, -h);
  ctx.lineTo(0, w * 0.5);
  ctx.moveTo(-w, -h * 0.78);
  ctx.lineTo(0, -h * 0.6);
  ctx.lineTo(w, -h * 0.78);
  ctx.stroke();
  flat(ctx, capsule(-w * 0.55, -h * 0.15, -w * 0.55, -h * 0.65, w * 0.16), rgba('#ffffff', 0.8) as Hex, false);
  ctx.restore();
  ctx.strokeStyle = shade(ICE_D, 0.45);
  ctx.lineWidth = 1.3;
  ctx.stroke(p);
  ctx.restore();
}

/** Snow on a round top: the full cap (full) or just a drift along the front edge. */
function snowCap(ctx: Ctx, r: number, y: number, seed: number, full = true): void {
  const rnd = prand(seed);
  const pts: number[] = [];
  const n = 12;
  // Bottom edge: lumpy drips along the front arc.
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * PI;
    pts.push(Math.cos(th) * (r + 0.8), y + Math.sin(th) * r * K + (i % 2 ? 1.8 + rnd() * 1.8 : 0.5));
  }
  if (full) {
    for (let i = 1; i < n; i++) {
      const th = PI + (i / n) * PI;
      pts.push(Math.cos(th) * (r + 0.4), y + Math.sin(th) * r * K - 0.8);
    }
  } else {
    // Top edge: a soft mound just above the rail.
    for (let i = n; i >= 0; i--) {
      const th = (i / n) * PI;
      pts.push(Math.cos(th) * (r + 0.3), y + Math.sin(th) * r * K - 1.6 - Math.sin(th) * 0.6);
    }
  }
  blob(ctx, smooth(pts), { fill: C.snow, shade: C.snowShade, lw: 1.1, so: [0.6, 1], lo: [0.4, 0.6] });
}

function icicles(ctx: Ctx, r: number, y: number, n: number, len: number, seed: number): void {
  const rnd = prand(seed);
  for (let i = 0; i < n; i++) {
    const th = ((i + 0.5) / n) * PI;
    const x = Math.cos(th) * r;
    const yy = y + Math.sin(th) * r * K;
    const l = len * (0.5 + rnd() * 0.7) * (0.5 + 0.5 * Math.sin(th));
    blob(ctx, poly([x - 1.3, yy - 0.5, x + 1.3, yy - 0.5, x + 0.2, yy + l]), { fill: ICE_L, shade: ICE, lw: 0.9, so: [0.5, 0.4], lo: [0.4, 0.4] });
  }
}

function snowflake(ctx: Ctx, x: number, y: number, r: number, a: number): void {
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const t = (i / 3) * PI;
    ctx.moveTo(x - Math.cos(t) * r, y - Math.sin(t) * r);
    ctx.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r);
  }
  ctx.stroke();
  ctx.restore();
}

function paintFrost(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const flare = flareOf(pose);
  const shimmer = 0.6 + 0.4 * wave(p) + flare * 0.6;
  groundShadow(ctx, 40, 16, 0.36, 0, 2);
  // Frosted plinth with snow drifts and little ice crystals.
  slab(ctx, 31, -4, 5, FROST_STONE, shade(FROST_STONE, 0.25));
  snowCap(ctx, 30, -4.5, 3);
  iceShard(ctx, -26, 2, 9, 2.4, -0.3, shimmer);
  iceShard(ctx, -21, 4, 6, 2, 0.15, shimmer);
  iceShard(ctx, 25, 3, 8, 2.2, 0.35, shimmer);
  // Frosted stone shaft.
  roundShaft(ctx, { r0: 21, y0: -5, r1: 18.5, y1: -44, rows: 7, cols: 8, base: FROST_STONE, seed: 101, vary: 0.4, alt: '#d8e8f2' });
  band(ctx, 20, -24, 2, '#7fb6d6');
  // Frosted window + door.
  archWindow(ctx, 0, -5 + 21 * K * 0.97, 8, 12, '#2f5a80', { frame: '#e6f2fa' });
  glow(ctx, 0, -6, 7, ICE, 0.35);
  archWindow(ctx, -8.5, -30, 3.6, 7, ICE_L, { frame: '#e6f2fa' });
  archWindow(ctx, 9, -30, 3.6, 7, ICE_L, { frame: '#e6f2fa' });
  glow(ctx, -8.5, -33, 5, ICE, 0.4);
  glow(ctx, 9, -33, 5, ICE, 0.4);
  // Balcony with icicles.
  stoneBalcony(ctx, 23.5, -50, 4, FROST_STONE, 18.5);
  icicles(ctx, 23.5, -45.5, 11, 6, 7);
  snowCap(ctx, 23.5, -50.4, 9);
  // Ice-crystal spire behind the mage.
  glow(ctx, 0, -78, 28, ICE, 0.25 + 0.15 * shimmer);
  iceShard(ctx, -16, -54, 18, 3.4, -0.32, shimmer);
  iceShard(ctx, 16.5, -54, 20, 3.6, 0.3, shimmer);
  iceShard(ctx, -8.5, -55, 32, 4.4, -0.14, shimmer);
  iceShard(ctx, 9, -55, 30, 4.2, 0.16, shimmer);
  iceShard(ctx, 0, -55, 47, 6, 0, shimmer);
  balustrade(ctx, 22.5, -50, 6, '#d6e4ee', false, 8);
  // Glints + drifting snow.
  sparkle(ctx, -3 + wave(p) * 1.5, -96 + wave(p, 2) * 1.5, 2 + flare * 2, ICE_L, 0.8 + flare * 0.2);
  sparkle(ctx, 12, -80, 1.4 * (0.5 + 0.5 * wave(p, 1, 0.5)), ICE_L);
  const rnd = prand(5);
  for (let i = 0; i < 7; i++) {
    const bx = (rnd() - 0.5) * 76;
    const t = (p + rnd()) % 1;
    snowflake(ctx, bx + Math.sin((t + i) * TAU) * 3, -100 + t * 70, 1.4 + rnd(), Math.sin(t * PI));
  }
  if (flare) glow(ctx, 0, -70, 30, ICE_L, 0.4 * flare);
}

function paintFrostFront(ctx: Ctx): void {
  balustrade(ctx, 23.5, -50, 7, '#d6e4ee', true, 9, '#9fd4f0');
  snowCap(ctx, 23.6, -57, 13, false);
}

const FROST_MAGE: MageLook = {
  robe: '#9fd0f0',
  robeD: '#4f8ec2',
  trim: '#ffffff',
  hat: 'frost',
  hatC: '#6fb2e4',
  hatD: '#3d76aa',
  hair: '#f2f8ff',
  magic: ICE,
  magicLight: ICE_L,
  staff: { head: 'ice', wood: '#d6e8f2', len: 25 },
  skin: '#f6d7bd',
  skinD: '#d9ac8e',
};

registerSprite('tower:mage_frost', { w: 110, h: 130, ax: 55, ay: 108, frames: { idle: 6, attack: 4 }, fps: { idle: 6, attack: 12 }, paint: paintFrost });
registerSprite('tower:mage_frost_front', { w: 110, h: 130, ax: 55, ay: 108, frames: { idle: 1 }, paint: paintFrostFront });
registerSprite('crew:frost', {
  w: 52,
  h: 60,
  ax: 22,
  ay: 44,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 12 },
  paint: (ctx, pose) => paintMageCrew(ctx, pose, FROST_MAGE),
});
registerTowerArt('mage_frost', { body: 'tower:mage_frost', crew: [{ sprite: 'crew:frost', x: 0, y: -46 }], front: 'tower:mage_frost_front', attackTime: 0.33 });

// ================================================================ grave

const CRYPT = '#7c8577';
const CRYPT_D = '#4f584d';
const BONE = '#ece2c6';
const BONE_D = '#b5a67f';
const GHOST = '#7ee08a';
const GHOST_L = '#e0ffd8';

function ghostFlame(ctx: Ctx, x: number, y: number, s: number, p: number, off: number, boost: number): void {
  const f = wave(p, 2, off);
  const h = (7 + f * 1.4 + boost * 3) * s;
  glow(ctx, x, y - h * 0.4, (9 + boost * 5) * s, GHOST, 0.55 + boost * 0.3);
  const fl = smooth([x - 2.6 * s, y, x - 2.8 * s, y - h * 0.45, x - 1 * s + f * 0.6, y - h * 0.7, x + f * 1.2, y - h, x + 1.4 * s, y - h * 0.55, x + 2.6 * s, y - h * 0.3, x + 2.4 * s, y]);
  blob(ctx, fl, { fill: mix(GHOST, GHOST_L, 0.25), shade: '#3fae5a', light: GHOST_L, lw: 1 });
  flat(ctx, ellipse(x, y - h * 0.25, 1.2 * s, 2 * s), GHOST_L, false);
}

function lanternPost(ctx: Ctx, x: number, y: number, p: number, off: number, boost: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.35, 1.35);
  ctx.translate(-x, -y);
  flat(ctx, capsule(x, y, x, y - 26, 1.3), C.ironShade, INK, 1);
  flat(ctx, capsule(x, y - 26, x + (x < 0 ? 4 : -4), y - 28, 1), C.ironShade, INK, 0.9);
  const lx = x + (x < 0 ? 4 : -4);
  const ly = y - 26;
  glow(ctx, lx, ly + 6, 16 + boost * 6, GHOST, 0.35 + boost * 0.25);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 2);
  ctx.lineTo(lx, ly + 1);
  ctx.stroke();
  // Cage.
  const cage = poly([lx - 3, ly + 1.5, lx + 3, ly + 1.5, lx + 3.6, ly + 9, lx - 3.6, ly + 9]);
  flat(ctx, cage, rgba('#1e2a22', 0.6) as Hex, false);
  ghostFlame(ctx, lx, ly + 8.6, 0.8, p, off, boost);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke(cage);
  ctx.strokeStyle = C.iron;
  ctx.lineWidth = 0.9;
  ctx.stroke(cage);
  ctx.beginPath();
  ctx.moveTo(lx, ly + 1.5);
  ctx.lineTo(lx, ly + 9);
  ctx.stroke();
  flat(ctx, poly([lx - 4, ly + 1.8, lx, ly - 1.6, lx + 4, ly + 1.8]), C.iron, INK, 0.9);
  flat(ctx, ellipse(lx, ly + 9.4, 4.2, 1.2), C.iron, INK, 0.9);
  ctx.restore();
}

function vertebra(ctx: Ctx, x: number, y: number, w: number): void {
  blob(ctx, ellipse(x, y, w, w * 0.42), { fill: BONE, shade: BONE_D, lw: 1.1, so: [0.6, 0.8], lo: [0.4, 0.5] });
  blob(ctx, capsule(x - w * 1.3, y - w * 0.15, x + w * 1.3, y - w * 0.15, w * 0.22), { fill: BONE, shade: BONE_D, lw: 0.9, so: [0.3, 0.4], light: false });
}

function skull(ctx: Ctx, x: number, y: number, s: number, eyeGlow: number): void {
  blob(ctx, smooth([x - 4 * s, y + 1 * s, x - 4.4 * s, y - 3.6 * s, x, y - 6 * s, x + 4.4 * s, y - 3.6 * s, x + 4 * s, y + 1 * s, x + 2.4 * s, y + 3.6 * s, x - 2.4 * s, y + 3.6 * s]), { fill: BONE, shade: BONE_D, lw: 1.2 });
  for (const ex of [-1.7, 1.7]) {
    flat(ctx, ellipse(x + ex * s, y - 1 * s, 1.3 * s, 1.5 * s), '#1a1a14', false);
    glow(ctx, x + ex * s, y - 1 * s, 3 * s, GHOST, 0.5 + 0.4 * eyeGlow);
    flat(ctx, circle(x + ex * s, y - 0.9 * s, 0.5 * s), GHOST_L, false);
  }
  flat(ctx, poly([x - 0.6 * s, y + 0.8 * s, x + 0.6 * s, y + 0.8 * s, x, y + 1.9 * s]), '#1a1a14', false);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (const tx of [-1.4, 0, 1.4]) {
    ctx.moveTo(x + tx * s, y + 2.6 * s);
    ctx.lineTo(x + tx * s, y + 3.6 * s);
  }
  ctx.stroke();
}

// Crypt box: front face x -26..26 from y 5 up to -41; top recedes 9.6 up and 5 right.
const CW = 26;
const CB = 5;
const CT = -41;
const CDX = 5;
const CDY = -9.6;

function paintGrave(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const flare = flareOf(pose);
  const pulse = 0.5 + 0.5 * wave(p);
  groundShadow(ctx, 44, 16, 0.4, 2, 3);
  // Dead-grass mound + steps.
  blob(ctx, ellipse(1, 4, 37, 11), { fill: '#6e7d4e', shade: '#4d5a36', lw: 1.4 });
  // Right side face (in shadow).
  const side = poly([CW, CB, CW, CT, CW + CDX, CT + CDY, CW + CDX, CB + CDY]);
  blob(ctx, side, { fill: CRYPT_D, shade: false, light: false, lw: 1.6 });
  // Front face with blocks.
  const front = poly([-CW, CB, CW, CB, CW, CT, -CW, CT]);
  ctx.save();
  ctx.clip(front);
  ctx.fillStyle = shade(CRYPT, 0.4);
  ctx.fill(front);
  const rnd = prand(31);
  const rows = 8;
  for (let r = 0; r < rows; r++) {
    const y0 = CB - ((CB - CT) * r) / rows;
    const y1 = CB - ((CB - CT) * (r + 1)) / rows;
    const off = r % 2 ? 6.5 : 0;
    for (let x = -CW - 13 + off; x < CW; x += 13) {
      const v = rnd();
      ctx.fillStyle = mix(CRYPT, v < 0.5 ? tint(CRYPT, 0.3) : shade(CRYPT, 0.25), Math.abs(v - 0.5) * 1.2);
      if (rnd() < 0.12) ctx.fillStyle = mix(CRYPT, C.leaf, 0.35);
      ctx.fillRect(x + 0.5, y1 + 0.5, 12, y0 - y1 - 1);
      ctx.fillStyle = rgba(tint(CRYPT, 0.5), 0.6);
      ctx.fillRect(x + 0.5, y1 + 0.5, 12, 0.8);
    }
  }
  // Light: lit left, darker right.
  ctx.fillStyle = hgrad(ctx, -CW, CW, [[0, rgba('#fff6dc', 0.18)], [0.4, rgba('#fff6dc', 0)], [0.75, rgba('#2b1830', 0.05)], [1, rgba('#2b1830', 0.28)]]);
  ctx.fill(front);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(front);
  // Cracks.
  ctx.strokeStyle = shade(CRYPT, 0.5);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-20, -30);
  ctx.lineTo(-17, -24);
  ctx.lineTo(-19, -19);
  ctx.moveTo(18, -8);
  ctx.lineTo(15, -3);
  ctx.stroke();
  // Pillars.
  for (const x of [-16, 16]) {
    blob(ctx, rrect2(x - 3.4, CT + 3, 6.8, CB - CT - 6), { fill: tint(CRYPT, 0.25), shade: shade(CRYPT, 0.15), lw: 1.3 });
    ctx.strokeStyle = shade(CRYPT, 0.25);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x - 1.2, CT + 5);
    ctx.lineTo(x - 1.2, CB - 4);
    ctx.moveTo(x + 1.2, CT + 5);
    ctx.lineTo(x + 1.2, CB - 4);
    ctx.stroke();
    blob(ctx, rrect2(x - 4.6, CT + 1.5, 9.2, 3, 1), { fill: tint(CRYPT, 0.35), shade: false, lw: 1.1 });
    blob(ctx, rrect2(x - 4.6, CB - 4.5, 9.2, 3, 1), { fill: tint(CRYPT, 0.35), shade: false, lw: 1.1 });
  }
  // Sealed door with green light leaking out.
  const dx = 0;
  const dTop = -24;
  const door = new Path2D();
  door.moveTo(dx - 7, CB);
  door.lineTo(dx - 7, dTop + 7);
  door.arc(dx, dTop + 7, 7, PI, 0);
  door.lineTo(dx + 7, CB);
  door.closePath();
  flat(ctx, door, '#1b241d', INK, 1.4);
  glow(ctx, dx, CB - 6, 14 + flare * 6, GHOST, 0.4 + 0.2 * pulse + flare * 0.3);
  for (const s of [-1, 1]) {
    const leaf = new Path2D();
    leaf.moveTo(dx + s * 0.6, CB);
    leaf.lineTo(dx + s * 0.6, dTop + 1);
    leaf.quadraticCurveTo(dx + s * 5, dTop + 2, dx + s * 6.2, dTop + 7);
    leaf.lineTo(dx + s * 6.2, CB);
    leaf.closePath();
    blob(ctx, leaf, { fill: '#495449', shade: '#323a32', lw: 1.1 });
  }
  ctx.strokeStyle = mix(GHOST, GHOST_L, 0.3 + 0.3 * pulse);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(dx, CB);
  ctx.lineTo(dx, dTop + 1.2);
  ctx.stroke();
  skull(ctx, dx, dTop - 3.5, 0.75, pulse + flare);
  // Steps.
  blob(ctx, rrect2(-11, CB - 0.5, 22, 3.4, 1), { fill: C.stone, shade: C.stoneShade, lw: 1.2 });
  blob(ctx, rrect2(-13.5, CB + 2.6, 27, 3.2, 1), { fill: C.stoneShade, shade: shade(C.stoneShade, 0.2), lw: 1.2 });
  // Ghost mist curling from under the door.
  for (let i = 0; i < 3; i++) {
    const t = (p + i / 3) % 1;
    ctx.globalAlpha = Math.sin(t * PI) * 0.7;
    blob(ctx, ellipse(dx - 6 + i * 6 + t * 5, CB + 6 - t * 3, 3 + t * 3, 1.4 + t), { fill: GHOST_L, shade: false, light: false, ink: false });
    ctx.globalAlpha = 1;
  }
  // Roof top face.
  const roof = poly([-CW, CT, CW, CT, CW + CDX, CT + CDY, -CW + CDX, CT + CDY]);
  blob(ctx, roof, { fill: '#8f9888', shade: false, lw: 1.5 });
  ctx.save();
  ctx.clip(roof);
  ctx.strokeStyle = shade('#8f9888', 0.25);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let x = -CW; x < CW + 6; x += 8) {
    ctx.moveTo(x, CT);
    ctx.lineTo(x + CDX, CT + CDY);
  }
  ctx.stroke();
  ctx.restore();
  // Back parapet.
  blob(ctx, poly([-CW + CDX, CT + CDY, CW + CDX, CT + CDY, CW + CDX, CT + CDY - 5, -CW + CDX, CT + CDY - 5]), { fill: shade(CRYPT, 0.1), shade: false, light: false, lw: 1.3 });
  // Bone spire rising from the back of the roof.
  const sx = 2.5;
  const sb = CT + CDY - 2;
  glow(ctx, sx, -88, 20, GHOST, 0.25 + 0.15 * pulse);
  // Ribs flaring out at two levels.
  for (const [ry, rw] of [[-62, 15], [-77, 12], [-89, 8]] as [number, number][]) {
    for (const s of [-1, 1]) {
      const rib = new Path2D();
      rib.moveTo(sx, ry);
      rib.quadraticCurveTo(sx + s * rw, ry - 3, sx + s * rw * 0.8, ry + 7);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke(rib);
      ctx.strokeStyle = BONE;
      ctx.lineWidth = 1.6;
      ctx.stroke(rib);
    }
  }
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    vertebra(ctx, sx, sb - t * 44, 5.6 - t * 2.6);
  }
  skull(ctx, sx, -97, 1.3, pulse + flare);
  ghostFlame(ctx, sx, -104.5, 0.8, p, 0.2, flare);
  // Ghost-flame lanterns on iron posts at the front corners.
  lanternPost(ctx, -30, 10, p, 0, flare);
  lanternPost(ctx, 32, 8, p, 0.5, flare);
  // Wisps.
  const rnd2 = prand(9);
  for (let i = 0; i < 3; i++) {
    const t = (p + i / 3) % 1;
    const bx = (rnd2() - 0.5) * 60;
    sparkle(ctx, bx, -40 - t * 40, 1.3 * Math.sin(t * PI), GHOST, Math.sin(t * PI));
  }
}

function paintGraveFront(ctx: Ctx): void {
  // Front parapet of the roof with little skull bosses.
  const y = CT;
  blob(ctx, poly([-CW - 1, y + 0.5, CW + 1, y + 0.5, CW + 1, y - 7, -CW - 1, y - 7]), { fill: tint(CRYPT, 0.1), shade: false, lw: 1.5 });
  ctx.save();
  ctx.clip(poly([-CW - 1, y + 0.5, CW + 1, y + 0.5, CW + 1, y - 7, -CW - 1, y - 7]));
  ctx.fillStyle = hgrad(ctx, -CW, CW, [[0, rgba('#fff6dc', 0.2)], [0.5, rgba('#fff6dc', 0)], [1, rgba('#2b1830', 0.25)]]);
  ctx.fillRect(-CW - 1, y - 8, CW * 2 + 2, 9);
  ctx.restore();
  blob(ctx, rrect2(-CW - 2.5, y - 9, CW * 2 + 5, 2.6, 1), { fill: tint(CRYPT, 0.35), shade: false, lw: 1.2 });
  // Side wall of the parapet (right).
  blob(ctx, poly([CW + 1, y + 0.5, CW + 1, y - 7, CW + 1 + CDX, y - 7 + CDY, CW + 1 + CDX, y + 0.5 + CDY]), { fill: CRYPT_D, shade: false, light: false, lw: 1.3 });
  for (const x of [-22, -8, 8, 22]) skull(ctx, x, y - 3.4, 0.62, 0.3);
  // Corner urns.
  for (const x of [-CW + 1, CW - 1]) {
    blob(ctx, smooth([x - 3, y - 9, x + 3, y - 9, x + 3.6, y - 13, x + 2, y - 15.5, x - 2, y - 15.5, x - 3.6, y - 13]), { fill: tint(CRYPT, 0.25), lw: 1.1 });
  }
}

const NECRO: MageLook = {
  robe: '#34423a',
  robeD: '#1f2a23',
  trim: BONE,
  hat: 'grave',
  hatC: '#3e5044',
  hatD: '#243128',
  magic: GHOST,
  magicLight: GHOST_L,
  staff: { head: 'skull', wood: '#5a4a3a', len: 27 },
  shadowFace: true,
  boneHands: true,
};

registerSprite('tower:mage_grave', { w: 110, h: 130, ax: 55, ay: 112, frames: { idle: 6, attack: 4 }, fps: { idle: 6, attack: 12 }, paint: paintGrave });
registerSprite('tower:mage_grave_front', { w: 110, h: 130, ax: 55, ay: 112, frames: { idle: 1 }, paint: paintGraveFront });
registerSprite('crew:grave', {
  w: 54,
  h: 62,
  ax: 24,
  ay: 46,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 12 },
  paint: (ctx, pose) => paintMageCrew(ctx, pose, NECRO),
});
registerTowerArt('mage_grave', { body: 'tower:mage_grave', crew: [{ sprite: 'crew:grave', x: 0, y: -46 }], front: 'tower:mage_grave_front', attackTime: 0.33 });

// ================================================================ prism

const MARBLE = '#f1ebdc';
const RAINBOW = ['#ff7a7a', '#ffb45a', '#ffe36a', '#8ee07a', '#6ec8ff', '#a98bff'];

function lens(ctx: Ctx, x: number, y: number, p: number, flare: number): void {
  const pulse = 0.5 + 0.5 * wave(p);
  glow(ctx, x, y, 22 + flare * 14 + pulse * 3, '#fff2b0', 0.45 + flare * 0.4);
  glow(ctx, x, y, 10, '#ffffff', 0.5 + flare * 0.4);
  // Rotating rays.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + p * (TAU / 6);
    const len = 15 + flare * 10 + (i % 2) * 4;
    const g = ctx.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.addColorStop(0, rgba(RAINBOW[i], 0.55 + flare * 0.3));
    g.addColorStop(1, rgba(RAINBOW[i], 0));
    ctx.strokeStyle = g;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();
  // Faceted gem: crown (top) + pavilion (bottom).
  const w = 11;
  const ht = 5.5;
  const hb = 11;
  const outline = poly([x - w, y, x - w * 0.6, y - ht, x + w * 0.6, y - ht, x + w, y, x, y + hb]);
  flat(ctx, outline, '#fffbe6', INK, 1.6);
  const facets: number[][] = [
    [x - w, y, x - w * 0.6, y - ht, x - w * 0.2, y],
    [x - w * 0.6, y - ht, x, y - ht, x - w * 0.2, y],
    [x, y - ht, x + w * 0.2, y, x - w * 0.2, y],
    [x, y - ht, x + w * 0.6, y - ht, x + w * 0.2, y],
    [x + w * 0.6, y - ht, x + w, y, x + w * 0.2, y],
    [x - w, y, x - w * 0.2, y, x, y + hb],
    [x - w * 0.2, y, x + w * 0.2, y, x, y + hb],
    [x + w * 0.2, y, x + w, y, x, y + hb],
  ];
  facets.forEach((f, i) => {
    const hue = RAINBOW[(i + Math.floor(p * 6)) % 6];
    const base = i < 5 ? mix('#ffffff', hue, 0.18 + (i % 2) * 0.12) : mix('#fff4c8', hue, 0.3 + (i % 2) * 0.15);
    flat(ctx, poly(f), i === 7 ? shade(base, 0.12) : base, rgba('#c9a85a', 0.9) as Hex, 0.6);
  });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke(outline);
  flat(ctx, poly([x - w * 0.5, y - ht * 0.7, x - w * 0.25, y - ht * 0.7, x - w * 0.55, y - 0.6]), '#ffffff', false);
  sparkle(ctx, x + 4 + wave(p) * 1, y - 5, 2.2 + flare * 1.5 + pulse, '#ffffff');
}

function paintPrism(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const flare = flareOf(pose);
  groundShadow(ctx, 42, 17, 0.36, 0, 2);
  // Marble plinth with gold edge.
  slab(ctx, 32, -3, 4, '#ddd4c0', '#b8ad95');
  slab(ctx, 28.5, -7, 4, MARBLE, '#d8cfba');
  band(ctx, 28.6, -5, 1.2, C.gold);
  // Drum with columns between tall windows.
  roundShaft(ctx, { r0: 24, y0: -7, r1: 23, y1: -33, rows: 4, cols: 8, base: MARBLE, seed: 121, vary: 0.25 });
  for (let i = 0; i < 5; i++) {
    const th = ((i + 0.5) / 5) * PI;
    const x = Math.cos(th) * 23.6;
    const yb = -7 + Math.sin(th) * 24 * K;
    const yt = -33 + Math.sin(th) * 23 * K;
    const s = Math.sin(th);
    const w = 3.6 * s;
    archWindow(ctx, x, yb - 4, w, 13 * (0.9 + 0.1 * s), '#ffe39a', { frame: C.gold });
    glow(ctx, x, yb - 10, 6 * s, '#fff2b0', 0.35);
    void yt;
  }
  for (let i = 0; i <= 5; i++) {
    const th = (i / 5) * PI;
    const x = Math.cos(th) * 24;
    const s = Math.sin(th);
    const yb = -7 + s * 24 * K;
    const yt = -33 + s * 23 * K;
    blob(ctx, rrect2(x - 1.6 * (0.4 + 0.6 * s), yt, 3.2 * (0.4 + 0.6 * s), yb - yt, 1), { fill: '#fbf7ee', shade: '#d9d0bb', lw: 0.9 });
  }
  band(ctx, 23.4, -32, 2.2, C.gold);
  studs(ctx, 23.6, -32, 9, C.goldLight, 0, K, 0.55);
  // Dome: white panels with gold ribs and a starry slot.
  const dy0 = -33;
  const dr = 22;
  const dtop = -53;
  const dome = new Path2D();
  dome.moveTo(-dr, dy0);
  dome.bezierCurveTo(-dr, dy0 - 15, -dr * 0.5, dtop, 0, dtop);
  dome.bezierCurveTo(dr * 0.5, dtop, dr, dy0 - 15, dr, dy0);
  dome.ellipse(0, dy0, dr, dr * K, 0, 0, PI, false);
  dome.closePath();
  ctx.save();
  ctx.clip(dome);
  ctx.fillStyle = '#f7f3ea';
  ctx.fill(dome);
  // Ribs (meridians) as curves from rim to top.
  for (let i = 1; i < 6; i++) {
    const th = (i / 6) * PI;
    const x = Math.cos(th) * dr;
    const yr = dy0 + Math.sin(th) * dr * K;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, yr);
    ctx.quadraticCurveTo(x * 0.95, dtop + (yr - dtop) * 0.15, 0, dtop);
    ctx.stroke();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  // Night-sky slot with tiny stars.
  const slot = poly([-4, dy0 + dr * K - 1, 4, dy0 + dr * K - 1, 2.6, dtop + 4, -2.6, dtop + 4]);
  flat(ctx, slot, '#2a2a5a', INK, 1);
  for (const [sx, sy] of [[-1.4, -40], [1.2, -45], [-0.4, -49]]) flat(ctx, star5(sx, sy, 1, 0.45), '#fff2b0', false);
  // Dome light: lit upper-left, shadowed right.
  ctx.fillStyle = hgrad(ctx, -dr, dr, [[0, rgba('#fff6dc', 0.25)], [0.35, rgba('#fff6dc', 0)], [0.62, rgba('#2b1830', 0)], [0.7, rgba('#5a4a7a', 0.18)], [1, rgba('#5a4a7a', 0.38)]]);
  ctx.fill(dome);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(dome);
  eaveGold(ctx, dr, dy0);
  // Brass telescope poking out of the slot, aimed at the sky.
  ctx.save();
  ctx.translate(4, -42);
  ctx.rotate(-0.38);
  blob(ctx, capsule(0, 0, 23, 0, 2.2, 3.1), { fill: C.bronze, shade: C.bronzeShade, light: C.gold, lw: 1.3 });
  for (const t of [5, 13, 20]) flat(ctx, capsule(t, -0.2, t + 0.6, -0.2, 2.8 + t * 0.03), C.gold, INK, 0.8);
  flat(ctx, ellipse(23.6, 0, 1.2, 3.1), C.waterLight, INK, 0.9);
  ctx.restore();
  // Gold armature cradling the lens.
  const lx = 0;
  const ly = -58;
  for (const s of [-1, 1]) {
    const arm = new Path2D();
    arm.moveTo(s * 5, dtop + 1.5);
    arm.quadraticCurveTo(s * 13, ly + 2, s * 9.5, ly - 3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.stroke(arm);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2;
    ctx.stroke(arm);
    flat(ctx, circle(s * 9.5, ly - 3, 1.4), C.goldLight, INK, 0.8);
  }
  blob(ctx, ellipse(0, dtop + 0.5, 6, 2.2), { fill: C.gold, shade: C.goldShade, lw: 1.2 });
  armillary(ctx, lx, ly, p, false);
  lens(ctx, lx, ly, p, flare);
  armillary(ctx, lx, ly, p, true);
  // Little gold pennants on the dome rim.
  pole(ctx, -21, -36, -52, C.goldShade, C.gold, 0.8);
  pennant(ctx, -20.4, -51.5, 9, 4, '#fff6dc', C.creamShade, p, { tail: true, trim: C.gold, amp: 1 });
  // Prismatic motes.
  for (let i = 0; i < 6; i++) {
    const a = (p + i / 6) * TAU;
    const x = Math.cos(a) * 30;
    const y = -66 + Math.sin(a) * 10;
    sparkle(ctx, x, y, 1.3 + 0.5 * wave(p, 2, i * 0.2), RAINBOW[i], 0.85);
  }
}

/** Gold armillary rings turning round the lens (back half, or front half over it). */
function armillary(ctx: Ctx, x: number, y: number, p: number, front: boolean): void {
  const rings: [number, number, number][] = [[19, 4.6, 0.14]];
  for (const [rx, ry, rot] of rings) {
    const path = new Path2D();
    if (front) path.ellipse(x, y, rx, ry, rot, 0, PI, false);
    else path.ellipse(x, y, rx, ry, rot, PI, TAU, false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.stroke(path);
    ctx.strokeStyle = front ? C.gold : C.goldShade;
    ctx.lineWidth = 1.1;
    ctx.stroke(path);
  }
  if (front) {
    // Tiny planets riding the rings.
    const a = p * TAU;
    const pa = Math.sin(a) > 0 ? a : a + PI;
    flat(ctx, circle(x + Math.cos(pa) * 19 * Math.cos(0.14) - Math.sin(pa) * 4.6 * Math.sin(0.14), y + Math.sin(pa) * 4.6 * Math.cos(0.14) + Math.cos(pa) * 19 * Math.sin(0.14), 1.7), '#6ec8ff', INK, 0.8);
  }
}

function eaveGold(ctx: Ctx, r: number, y: number): void {
  const p = arcPath(0, y, r);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.stroke(p);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2.2;
  ctx.stroke(p);
}

function rrect2(x: number, y: number, w: number, h: number, r = 1.5): Path2D {
  const p = new Path2D();
  p.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  return p;
}

registerSprite('tower:mage_prism', { w: 110, h: 130, ax: 55, ay: 100, frames: { idle: 6, attack: 4 }, fps: { idle: 6, attack: 12 }, paint: paintPrism });
registerTowerArt('mage_prism', { body: 'tower:mage_prism', attackTime: 0.35 });

void cylLight;
void cylPath;
void stoneCourses;
