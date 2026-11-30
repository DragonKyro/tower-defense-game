// Artillery towers, tiers 1-3: Bombard Nest (timber emplacement + stubby
// bombard), Iron Bombard (stone emplacement + banded cannon on a wheeled
// carriage), Siege Battery (stone bastion, gold-trimmed cannon "Doris", crew
// of two). Shots leave from about (0, -34). Bodies have idle loops and attack
// frames (recoil, muzzle flash, smoke); gunner crews flinch when they fire.

import { registerSprite, registerTowerArt, type Pose } from '../../sprites';
import { at, blob, capsule, circle, ellipse, flat, glow, groundShadow, limb, poly, rrect, smooth, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint, type Hex } from '../palette';
import { BODY_BOX } from './militia';
import { PI, banner, barrel, clipTo, drumSide, fieldstoneBase, flash, ink, pennant, planks, plinth, puff, shotPile, smoke, stoneWall, strokes, tiles, tuft } from './militia-kit';

// ------------------------------------------------------------ shared parts

export interface CannonOpts {
  len: number;
  r0: number;
  r1: number;
  metal: Hex;
  shade?: Hex;
  band: Hex;
  bands: number[];
  recoil?: number;
  heart?: boolean;
  bow?: Hex;
  flare?: number;
}

/** A cannon barrel along +x from the breech at (px, py), rotated by ang. */
export function cannon(ctx: Ctx, px: number, py: number, ang: number, o: CannonOpts): void {
  at(ctx, px, py, ang, () => {
    ctx.translate(-(o.recoil ?? 0), 0);
    const { len: L, r0, r1 } = o;
    const fl = o.flare ?? 1.15;
    // Cascabel knob + optional ribbon bow.
    blob(ctx, capsule(-r0 - 0.5, 0, -r0 - 2.6, 0, r0 * 0.32), { fill: o.metal, shade: o.shade, lw: 1.2, so: [0.4, 0.5], lo: [0.3, 0.3] });
    blob(ctx, circle(-r0 - 3, 0, r0 * 0.38), { fill: o.metal, shade: o.shade, lw: 1.2, so: [0.4, 0.5], lo: [0.3, 0.3] });
    const body = new Path2D();
    body.arc(0, 0, r0, PI / 2, PI * 1.5);
    body.lineTo(L - 3.2, -r1);
    body.quadraticCurveTo(L - 2.2, -r1 * fl, L - 1, -r1 * fl);
    body.lineTo(L, -r1 * fl);
    body.lineTo(L, r1 * fl);
    body.lineTo(L - 1, r1 * fl);
    body.quadraticCurveTo(L - 2.2, r1 * fl, L - 3.2, r1);
    body.closePath();
    blob(ctx, body, { fill: o.metal, shade: o.shade ?? shade(o.metal, 0.35), light: tint(o.metal, 0.3), lw: 1.7, so: [0.8, 1.8], lo: [0.6, 1.2] });
    clipTo(ctx, body, () => {
      // Glossy top stripe.
      ctx.fillStyle = rgba('#ffffff', 0.28);
      ctx.beginPath();
      ctx.moveTo(0, -r0 * 0.62);
      ctx.lineTo(L - 3, -r1 * 0.66);
      ctx.lineTo(L - 3, -r1 * 0.38);
      ctx.lineTo(0, -r0 * 0.3);
      ctx.closePath();
      ctx.fill();
    });
    for (const t of o.bands) {
      const x = t * L;
      const r = r0 + (r1 - r0) * Math.max(0, x / (L - 3)) + 0.7;
      blob(ctx, rrect(x - 1.1, -r, 2.2, r * 2, 0.8), { fill: o.band, shade: shade(o.band, 0.35), light: tint(o.band, 0.4), lw: 1, so: [0.5, 0.8], lo: [0.3, 0.4] });
    }
    blob(ctx, rrect(L - 2.4, -r1 * fl - 0.4, 2.6, r1 * fl * 2 + 0.8, 0.8), { fill: o.band, shade: shade(o.band, 0.35), light: tint(o.band, 0.4), lw: 1.2, so: [0.5, 0.8], lo: [0.3, 0.4] });
    flat(ctx, ellipse(L + 0.2, 0, 1.2, r1 * 0.78), '#1e1418', INK, 0.9);
    // Touch hole.
    flat(ctx, circle(r0 * 0.1, -r0 + 0.9, 0.7), '#1e1418', false);
    if (o.heart) {
      const hx = L * 0.42;
      const hp = new Path2D();
      hp.moveTo(hx, 1.6);
      hp.bezierCurveTo(hx - 3, -0.6, hx - 1.6, -3, hx, -1.4);
      hp.bezierCurveTo(hx + 1.6, -3, hx + 3, -0.6, hx, 1.6);
      flat(ctx, hp, '#f06a8a', INK, 0.8);
      flat(ctx, circle(hx - 0.9, -1.2, 0.4), '#ffffff', false);
    }
    if (o.bow) {
      flat(ctx, smooth([-r0 - 3, 0, -r0 - 7, -3.6, -r0 - 6.4, 0.4]), o.bow, INK, 0.8);
      flat(ctx, smooth([-r0 - 3, 0, -r0 - 6.6, 3.6, -r0 - 4.4, 4.6]), o.bow, INK, 0.8);
      flat(ctx, circle(-r0 - 3, 0, 1.1), shade(o.bow, 0.2), INK, 0.7);
    }
  });
}

/** Point along a rotated barrel. */
export const along = (px: number, py: number, ang: number, d: number): [number, number] => [px + Math.cos(ang) * d, py + Math.sin(ang) * d];

/** Recoil / flash / smoke timing for a cannon body's attack frames. */
export function shotTiming(pose: Pose): { recoil: number; flash: number; smokeT: number } {
  if (pose.state !== 'attack') return { recoil: 0, flash: 0, smokeT: -1 };
  const p = pose.p;
  const recoil = p < 0.15 ? 1 : Math.max(0, 1 - (p - 0.15) / 0.55);
  const fl = p < 0.01 ? 1 : p < 0.2 ? 0.45 : 0;
  return { recoil, flash: fl, smokeT: p };
}

/** Muzzle flash + billowing smoke cloud drifting up from the muzzle. */
export function muzzleBlast(ctx: Ctx, mx: number, my: number, ang: number, t: { flash: number; smokeT: number }, size = 1): void {
  if (t.smokeT < 0) return;
  const s = t.smokeT;
  const dx = Math.cos(ang);
  const dy = Math.sin(ang);
  // Smoke: three puffs pushed out of the barrel, rising and fading.
  const puffs: [number, number, number][] = [
    [4 + s * 10, -s * 10, 4 + s * 4],
    [9 + s * 8, -s * 16 - 2, 3.4 + s * 5],
    [1 + s * 5, -s * 20 - 4, 3 + s * 5.5],
  ];
  for (let i = 0; i < puffs.length; i++) {
    const [d, up, r] = puffs[i];
    const a = (s < 0.5 ? 1 : Math.max(0, 1 - (s - 0.5) / 0.5)) * (i === 0 ? 1 : Math.min(1, s * 6));
    if (a <= 0.02) continue;
    ctx.globalAlpha = a;
    puff(ctx, mx + dx * d * size + (i - 1) * 2, my + dy * d * size + up * size, r * size, mix('#ece4d6', '#9a8f86', s * 0.5));
  }
  ctx.globalAlpha = 1;
  if (t.flash > 0) flash(ctx, mx + dx * 3 * size, my + dy * 3 * size, (7 + t.flash * 4) * size * Math.max(0.5, t.flash), ang, 8);
}

/** Wooden spoked wheel (side view). */
export function wheel(ctx: Ctx, x: number, y: number, r: number, rot = 0, rim: Hex = C.iron): void {
  blob(ctx, circle(x, y, r), { fill: rim, shade: shade(rim, 0.35), lw: 1.5, so: [0.6, 0.8], lo: [0.4, 0.5] });
  flat(ctx, circle(x, y, r - 1.6), C.wood, INK, 1);
  flat(ctx, circle(x, y, r - 1.6), rgba('#000000', 0), false);
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i / 6) * PI * 2;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * (r - 1.8), y + Math.sin(a) * (r - 1.8));
  }
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r - 1.6, 0, PI * 2);
  ctx.clip();
  ctx.fillStyle = rgba(shade(C.wood, 0.5), 0.6);
  ctx.beginPath();
  ctx.arc(x, y, r - 1.6, 0, PI * 2);
  ctx.arc(x - 0.5, y - 0.6, r - 2.6, 0, PI * 2, true);
  ctx.fill();
  ctx.restore();
  blob(ctx, circle(x, y, r * 0.28), { fill: rim, lw: 1, so: [0.4, 0.4], lo: [0.3, 0.3] });
}

// ------------------------------------------------------------ crews

export interface GunnerLook {
  hat: 'cap' | 'beret' | 'helmet';
  hatCol: Hex;
  hatShade: Hex;
  tunic: Hex;
  tunicShade: Hex;
  badge?: Hex;
  muffs?: boolean;
  beard?: Hex;
}

function crewHead(ctx: Ctx, hx: number, hy: number, o: GunnerLook, squeeze: number, mouth: 'flat' | 'grin' | 'o'): void {
  blob(ctx, ellipse(hx, hy, 5.2, 5), { fill: C.skin, shade: C.skinShade, lw: 1.3, so: [1, 1.1], lo: [0.8, 0.8] });
  // Nose + rosy cheek.
  blob(ctx, ellipse(hx + 4.4, hy + 0.9, 1.6, 1.3), { fill: C.skin, shade: C.skinShade, lw: 1, so: [0.4, 0.5], lo: [0.3, 0.3] });
  flat(ctx, ellipse(hx + 1.8, hy + 2, 1.3, 0.8), rgba('#e8806a', 0.55), false);
  if (squeeze > 0.3) {
    strokes(ctx, [[hx + 1.2, hy - 1.8, hx + 2.8, hy - 0.8, hx + 1.2, hy + 0.1]], INK, 1);
  } else {
    flat(ctx, ellipse(hx + 2.3, hy - 0.8, 0.85, 1.15), INK, false);
    flat(ctx, circle(hx + 2.05, hy - 1.2, 0.3), '#ffffff', false);
  }
  // Brow.
  strokes(ctx, [[hx + 0.6, hy - 3 + squeeze * 0.6, hx + 3.6, hy - 2.6 - squeeze * 0.3]], INK, 1.1);
  // Moustache / beard.
  if (o.beard) {
    blob(ctx, smooth([hx - 1, hy + 2.2, hx + 2, hy + 1.6, hx + 5.2, hy + 2.4, hx + 4.4, hy + 4.4, hx + 1.6, hy + 5.4, hx - 1.2, hy + 4]), { fill: o.beard, shade: shade(o.beard, 0.3), lw: 1, so: [0.5, 0.5], lo: [0.3, 0.3] });
  } else {
    blob(ctx, smooth([hx + 1.6, hy + 2.6, hx + 4, hy + 1.6, hx + 6.2, hy + 2.8, hx + 4.2, hy + 3.2]), { fill: '#7a4a2a', lw: 0.8, so: [0.3, 0.3], lo: [0.2, 0.2] });
  }
  if (mouth === 'o') flat(ctx, ellipse(hx + 3.4, hy + 3.9, 0.9, 1.1), '#5a1e1a', INK, 0.7);
  else if (mouth === 'grin') strokes(ctx, [[hx + 2.4, hy + 3.7, hx + 3.6, hy + 4.3, hx + 4.6, hy + 3.6]], INK, 0.8);
  // Ear (+ muffs).
  if (o.muffs) {
    flat(ctx, capsule(hx - 5.6, hy - 1, hx - 0.4, hy - 6.4, 0.8), C.ironShade, INK, 0.8);
    blob(ctx, ellipse(hx - 2.4, hy + 0.2, 2.6, 2.9), { fill: '#e2463a', shade: '#a2281f', lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
    flat(ctx, ellipse(hx - 2.6, hy + 0.1, 1.2, 1.5), '#f0c34a', false);
  } else {
    blob(ctx, ellipse(hx - 2, hy + 0.4, 1.4, 1.8), { fill: C.skin, shade: C.skinShade, lw: 1, so: [0.4, 0.4], lo: [0.3, 0.3] });
  }
  // Hat.
  if (o.hat === 'cap') {
    blob(ctx, smooth([hx - 5.6, hy - 1.4, hx - 5, hy - 5.6, hx - 0.5, hy - 7.6, hx + 4.2, hy - 6, hx + 5.6, hy - 2.6, hx + 1, hy - 3.6]), { fill: o.hatCol, shade: o.hatShade, lw: 1.2, so: [0.6, 0.8], lo: [0.5, 0.5] });
    blob(ctx, smooth([hx - 2, hy - 7, hx - 6, hy - 9.4, hx - 8, hy - 6.6, hx - 5, hy - 5.4]), { fill: o.hatCol, shade: o.hatShade, lw: 1.1, so: [0.5, 0.5], lo: [0.4, 0.4] });
    blob(ctx, circle(hx - 8, hy - 6.4, 1.4), { fill: C.cream, lw: 0.9, so: [0.3, 0.3], lo: [0.2, 0.2] });
  } else if (o.hat === 'beret') {
    blob(ctx, smooth([hx - 6, hy - 2.6, hx - 6, hy - 6.4, hx - 1, hy - 8.6, hx + 5, hy - 7, hx + 6, hy - 3.4, hx + 0.5, hy - 3.6]), { fill: o.hatCol, shade: o.hatShade, lw: 1.2, so: [0.7, 0.8], lo: [0.5, 0.5] });
    flat(ctx, capsule(hx - 5.2, hy - 3, hx + 5.4, hy - 3.2, 0.9), shade(o.hatCol, 0.2), INK, 0.8);
    if (o.badge) blob(ctx, circle(hx + 2.8, hy - 5.4, 1.2), { fill: o.badge, lw: 0.8, so: [0.3, 0.3], lo: [0.2, 0.2] });
  } else {
    blob(ctx, smooth([hx - 6.4, hy - 1.6, hx - 5.6, hy - 6.6, hx, hy - 8.8, hx + 5.6, hy - 6.6, hx + 6.6, hy - 1.8]), { fill: o.hatCol, shade: o.hatShade, lw: 1.3, so: [0.8, 0.8], lo: [0.6, 0.6] });
    flat(ctx, capsule(hx - 7, hy - 1.8, hx + 7, hy - 1.8, 0.9), shade(o.hatCol, 0.25), INK, 0.9);
    flat(ctx, ellipse(hx - 1.6, hy - 6.4, 1.6, 0.8, -0.4), rgba('#ffffff', 0.7), false);
    if (o.badge) blob(ctx, poly([hx + 1, hy - 7, hx + 2.6, hy - 4.6, hx + 1.4, hy - 4.8, hx + 2.2, hy - 2.6, hx, hy - 5, hx + 1.2, hy - 5]), { fill: o.badge, lw: 0.6, so: [0.2, 0.2], lo: [0.2, 0.2] });
  }
}

/** Gunner with a linstock. Attack = flinch, eyes shut, hands over ears. */
export function paintGunner(ctx: Ctx, pose: Pose, o: GunnerLook): void {
  const { state, p } = pose;
  const breathe = state === 'idle' ? wave(p) * 0.45 : 0;
  let cover = 0;
  if (state === 'attack') cover = p < 0.62 ? 1 : Math.max(0, 1 - (p - 0.62) / 0.38);
  const crouch = cover * 1.6;
  groundShadow(ctx, 6.5, 2.4, 0.3);
  const hip = -6 + crouch;
  const PANTS = '#5b3d2c';
  // Legs + boots.
  limb(ctx, -1.8, hip, -2.6 - cover * 0.6, -1.4, 1.6, { fill: shade(PANTS, 0.2), lw: 1.1 });
  limb(ctx, 1.6, hip, 2.4 + cover * 0.6, -1.4, 1.6, { fill: PANTS, lw: 1.1 });
  blob(ctx, ellipse(-2.4 - cover * 0.6, -0.9, 2.4, 1.3), { fill: C.leatherShade, lw: 1.1, so: [0.3, 0.4], lo: [0.2, 0.2] });
  blob(ctx, ellipse(3.4 + cover * 0.6, -0.9, 2.6, 1.3), { fill: C.leather, lw: 1.1, so: [0.3, 0.4], lo: [0.2, 0.2] });
  // Torso + apron + belt.
  const ty = hip + breathe * 0.5;
  blob(ctx, smooth([-4.8, ty + 1.2, -4.6, ty - 6, -0.6, ty - 8.6, 4, ty - 6.6, 5, ty + 1.2]), { fill: o.tunic, shade: o.tunicShade, lw: 1.3, so: [0.9, 1], lo: [0.7, 0.7] });
  blob(ctx, smooth([-1, ty + 1.6, -1.4, ty - 4.6, 3.6, ty - 5, 4.6, ty + 1.6]), { fill: C.leather, shade: C.leatherShade, lw: 1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  flat(ctx, capsule(-4.6, ty - 1.6, 4.8, ty - 1.8, 0.8), C.brownShade, INK, 0.8);
  flat(ctx, rrect(0.4, ty - 2.6, 1.8, 1.8, 0.4), C.gold, INK, 0.6);
  // Far arm (behind head when covering).
  const hx = 0.4 - cover * 0.4;
  const hy = ty - 13.4 + cover * 0.6;
  // Linstock: held upright when idle, propped on the shoulder when flinching.
  const lx0 = 6.4 - cover * 3;
  const ly0 = ty + 3;
  const lx1 = 8 - cover * 7;
  const ly1 = hy - 9 + cover * 3;
  flat(ctx, capsule(lx0, ly0, lx1, ly1, 0.75), C.woodShade, INK, 0.9);
  strokes(ctx, [[lx1 - 1.6, ly1 - 1.2, lx1, ly1, lx1 + 1.6, ly1 - 1.4]], C.ironShade, 1);
  const glowA = state === 'idle' ? 0.5 + wave(p, 2) * 0.15 : 0.35;
  glow(ctx, lx1 + 0.4, ly1 - 2, 4, C.fire, glowA);
  flat(ctx, circle(lx1 + 0.4, ly1 - 1.9, 0.9), C.fireLight, false);
  if (state === 'idle') {
    for (let i = 0; i < 2; i++) {
      const t = (p + i * 0.5) % 1;
      ctx.globalAlpha = 0.75 * (1 - t);
      flat(ctx, circle(lx1 + 0.6 + t * 2 + Math.sin(t * 6) * 0.6, ly1 - 3 - t * 7, 0.8 + t * 1.4), '#e9e2d6', false);
    }
    ctx.globalAlpha = 1;
  }
  if (cover > 0.3) {
    limb(ctx, -3, ty - 6, hx - 4.8, hy + 0.6, 1.4, { fill: shade(o.tunic, 0.2), lw: 1.1 });
    flat(ctx, circle(hx - 4.6, hy + 0.4, 1.7), C.skinShade, INK, 1);
  } else {
    limb(ctx, -3.6, ty - 6, -5.2, ty - 1, 1.4, { fill: shade(o.tunic, 0.2), lw: 1.1 });
    flat(ctx, circle(-5.2, ty - 0.6, 1.5), C.skinShade, INK, 1);
  }
  crewHead(ctx, hx, hy, o, cover, cover > 0.3 ? 'o' : 'grin');
  // Near arm: holding the linstock, or clamped over the near ear.
  if (cover > 0.3) {
    limb(ctx, 3, ty - 6, hx + 0.4, hy + 3.6, 1.45, { fill: o.tunic, shade: o.tunicShade, lw: 1.1 });
    flat(ctx, circle(hx - 1.4, hy + 1.2, 1.9), C.skin, INK, 1);
  } else {
    limb(ctx, 3, ty - 6, lx0 + (lx1 - lx0) * 0.32, ly0 + (ly1 - ly0) * 0.32, 1.45, { fill: o.tunic, shade: o.tunicShade, lw: 1.1 });
    flat(ctx, circle(lx0 + (lx1 - lx0) * 0.32, ly0 + (ly1 - ly0) * 0.32, 1.7), C.skin, INK, 1);
  }
}

/** Loader hugging a cannonball. Attack = a happy hop with the ball held high. */
export function paintLoader(ctx: Ctx, pose: Pose, o: GunnerLook, ball: Hex = '#4b4d57', ballR = 3.2): void {
  const { state, p } = pose;
  const breathe = state === 'idle' ? wave(p) * 0.45 : 0;
  const hop = state === 'attack' ? Math.max(0, Math.sin(Math.min(1, p / 0.7) * PI)) * 3.2 : 0;
  const lift = state === 'attack' ? Math.min(1, p / 0.25) * (p < 0.75 ? 1 : (1 - p) / 0.25) : 0;
  groundShadow(ctx, 6.5 - hop * 0.6, 2.4, 0.3);
  ctx.translate(0, -hop);
  const PANTS = '#5b3d2c';
  const hip = -6;
  limb(ctx, -1.8, hip, -2.4, -1.4 + hop * 0.2, 1.6, { fill: shade(PANTS, 0.2), lw: 1.1 });
  limb(ctx, 1.6, hip, 2.6, -1.4 - hop * 0.3, 1.6, { fill: PANTS, lw: 1.1 });
  blob(ctx, ellipse(-2.2, -0.9, 2.4, 1.3), { fill: C.leatherShade, lw: 1.1, so: [0.3, 0.4], lo: [0.2, 0.2] });
  blob(ctx, ellipse(3.6, -0.9 - hop * 0.3, 2.6, 1.3), { fill: C.leather, lw: 1.1, so: [0.3, 0.4], lo: [0.2, 0.2] });
  const ty = hip + breathe * 0.5;
  blob(ctx, smooth([-5, ty + 1.2, -4.8, ty - 6, -0.6, ty - 8.6, 4.2, ty - 6.6, 5.2, ty + 1.2]), { fill: o.tunic, shade: o.tunicShade, lw: 1.3, so: [0.9, 1], lo: [0.7, 0.7] });
  flat(ctx, capsule(-4.8, ty - 1.6, 5, ty - 1.8, 0.8), C.brownShade, INK, 0.8);
  // Rolled sleeves / far arm.
  const hx = 0.5;
  const hy = ty - 13.4;
  const bx = 3.6 + lift * 0.6;
  const by = ty - 4 - lift * 17;
  limb(ctx, -3.2, ty - 6, bx - ballR, by, 1.4, { fill: C.skinShade, lw: 1.1 });
  crewHead(ctx, hx, hy, o, 0, lift > 0.3 ? 'o' : 'grin');
  blob(ctx, circle(bx, by, ballR), { fill: ball, shade: shade(ball, 0.35), light: tint(ball, 0.3), lw: 1.2, so: [0.8, 0.8], lo: [0.6, 0.6] });
  flat(ctx, circle(bx - ballR * 0.35, by - ballR * 0.4, ballR * 0.25), '#ffffff', false);
  limb(ctx, 3, ty - 6, bx + ballR * 0.6, by + ballR * 0.6, 1.45, { fill: C.skin, shade: C.skinShade, lw: 1.1 });
  flat(ctx, circle(bx + ballR * 0.6, by + ballR * 0.5, 1.6), C.skin, INK, 1);
}

export const CREW_BOX = { w: 36, h: 48, ax: 16, ay: 40 } as const;

export function registerCrew(name: string, paint: (ctx: Ctx, pose: Pose) => void, attackFps = 12): void {
  registerSprite(`crew:${name}`, { ...CREW_BOX, frames: { idle: 4, attack: 6 }, fps: { idle: 4, attack: attackFps }, paint });
}

const GUN_T1: GunnerLook = { hat: 'cap', hatCol: C.cream, hatShade: C.creamShade, tunic: C.blue, tunicShade: C.blueShade };
const GUN_T2: GunnerLook = { hat: 'beret', hatCol: C.blue, hatShade: C.blueShade, tunic: C.blue, tunicShade: C.blueShade, badge: C.steel };
const GUN_T3: GunnerLook = { hat: 'beret', hatCol: C.navy, hatShade: shade(C.navy, 0.3), tunic: C.blue, tunicShade: C.blueShade, badge: C.gold, beard: '#8a5530' };
const LOAD_T3: GunnerLook = { hat: 'cap', hatCol: C.red, hatShade: C.redShade, tunic: C.cream, tunicShade: C.creamShade };

registerCrew('gunner1', (ctx, pose) => paintGunner(ctx, pose, GUN_T1));
registerCrew('gunner2', (ctx, pose) => paintGunner(ctx, pose, GUN_T2));
registerCrew('gunner3', (ctx, pose) => paintGunner(ctx, pose, GUN_T3));
registerCrew('loader3', (ctx, pose) => paintLoader(ctx, pose, LOAD_T3));

// ------------------------------------------------------------ artillery1: Bombard Nest

/** Inner face of a curved log wall along the BACK arc of an ellipse. */
function backLogWall(ctx: Ctx, rx: number, ry: number, yb: number, h: number, fill: Hex, rows = 3): void {
  const p = new Path2D();
  p.ellipse(0, yb, rx, ry, 0, PI, PI * 2);
  p.lineTo(rx, yb - h);
  p.ellipse(0, yb - h, rx, ry, 0, PI * 2, PI, true);
  p.closePath();
  flat(ctx, p, shade(fill, 0.25), false);
  clipTo(ctx, p, () => {
    for (let i = 0; i < rows; i++) {
      const y = yb - (h * (i + 0.5)) / rows;
      ctx.strokeStyle = INK;
      ctx.lineWidth = h / rows + 0.6;
      ctx.beginPath();
      ctx.ellipse(0, y, rx, ry, 0, PI, PI * 2);
      ctx.stroke();
      ctx.strokeStyle = i % 2 ? shade(fill, 0.15) : fill;
      ctx.lineWidth = h / rows - 1;
      ctx.stroke();
      ctx.strokeStyle = rgba(tint(fill, 0.4), 0.7);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(0, y - h / rows / 2 + 1.2, rx, ry, 0, PI * 1.05, PI * 1.6);
      ctx.stroke();
    }
  });
  ink(ctx, p, 1.6);
}

/** Front log wall (front overlay): stacked logs on the front arc with cut ends. */
function frontLogWall(ctx: Ctx, rx: number, ry: number, yb: number, h: number, fill: Hex, rows = 2): void {
  const side = drumSide(rx, ry, yb, yb - h);
  flat(ctx, side, shade(fill, 0.3), false);
  clipTo(ctx, side, () => {
    for (let i = 0; i < rows; i++) {
      const y = yb - (h * (i + 0.5)) / rows;
      ctx.strokeStyle = INK;
      ctx.lineWidth = h / rows + 0.4;
      ctx.beginPath();
      ctx.ellipse(0, y, rx, ry, 0, 0, PI);
      ctx.stroke();
      ctx.strokeStyle = i % 2 ? fill : mix(fill, C.woodLight, 0.25);
      ctx.lineWidth = h / rows - 1.2;
      ctx.stroke();
      ctx.strokeStyle = rgba(tint(fill, 0.55), 0.8);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(0, y - h / rows / 2 + 1.3, rx, ry, 0, 0.5, PI * 0.8);
      ctx.stroke();
    }
    const g = ctx.createLinearGradient(-rx, 0, rx, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.15)');
    g.addColorStop(0.5, 'rgba(43,24,48,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.3)');
    ctx.fillStyle = g;
    ctx.fill(side);
  });
  ink(ctx, side, 1.7);
  // Cut log ends at both flanks.
  for (const s of [-1, 1]) {
    for (let i = 0; i < rows; i++) {
      const y = yb - (h * (i + 0.5)) / rows;
      flat(ctx, ellipse(s * (rx - 0.4), y, 1.6, h / rows / 2 + 0.2), tint(fill, 0.45), INK, 1);
    }
  }
  // Iron staples.
  for (const x of [-14, 0, 14]) {
    const yy = yb + ry * Math.sqrt(1 - (x / rx) ** 2) - h / 2;
    strokes(ctx, [[x - 1.2, yy - 2, x - 1.2, yy + 2], [x + 1.2, yy - 2, x + 1.2, yy + 2]], C.ironShade, 1);
  }
}

const A1 = { px: -5, py: -21, ang: -0.86, len: 15 };

function paintArtillery1(ctx: Ctx, pose: Pose): void {
  const p = pose.state === 'idle' ? pose.p : 0;
  const t = shotTiming(pose);
  const top = fieldstoneBase(ctx, 31, 12.5, 4, C.dirt, 13);
  // Plank floor + back log wall.
  const floor = ellipse(0, top - 1, 26, 10);
  flat(ctx, floor, C.woodLight, INK, 1.2);
  clipTo(ctx, floor, () => {
    ctx.strokeStyle = shade(C.woodLight, 0.35);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = -24; x <= 24; x += 5) {
      ctx.moveTo(x, top - 12);
      ctx.lineTo(x + 2, top + 10);
    }
    ctx.stroke();
  });
  backLogWall(ctx, 27, 10.5, top - 1, 10, C.wood, 3);
  // Pennant at the back-right.
  pennant(ctx, 21, top - 9, 42, p, C.blue, { len: 14, w: 7, stripe: C.cream, knob: C.woodLight });
  // Shot pile + powder keg on the right.
  barrel(ctx, 17, top - 3, 7, 8, '#7a4a2a', C.ironShade);
  flat(ctx, poly([15.6, top - 8.4, 18.4, top - 8.4, 17, top - 6.2]), C.cream, false);
  shotPile(ctx, 9, top - 2, 2.3, 2);

  // Log sledge bed with a wedge.
  blob(ctx, poly([-15, top - 6, -13, top - 13, 4, top - 13, 7, top - 6]), { fill: C.wood, shade: C.woodShade, lw: 1.6, so: [1, 1.4] });
  strokes(ctx, [[-13, top - 9.5, 5, top - 9.5]], C.woodShade, 0.9);
  flat(ctx, poly([-1, top - 13, 7, top - 13, -1, top - 17]), C.woodLight, INK, 1.2);
  for (const x of [-10, 1]) flat(ctx, rrect(x, top - 13.4, 2, 7.6, 0.5), C.ironShade, INK, 0.8);
  // The bombard: fat and stubby.
  const rec = t.recoil * 2.6;
  cannon(ctx, A1.px, A1.py, A1.ang, { len: A1.len, r0: 6, r1: 5.6, metal: '#5f6470', shade: '#3c3f4a', band: '#7c818d', bands: [0.3, 0.62], recoil: rec, flare: 1.25 });
  // Iron strap holding it down.
  at(ctx, A1.px, A1.py, A1.ang, () => {
    ctx.translate(-rec, 0);
    flat(ctx, rrect(4.5, -7, 2.6, 14, 0.8), C.ironShade, INK, 1);
  });
  // Wisp from the touch hole while idle.
  if (pose.state === 'idle') smoke(ctx, A1.px - 1, A1.py - 6, p, { n: 2, rise: 12, drift: -3, r0: 0.8, r1: 2.2, alpha: 0.6 });
  const [mx, my] = along(A1.px, A1.py, A1.ang, A1.len - rec + 1);
  muzzleBlast(ctx, mx, my, A1.ang, t, 0.95);
}

function paintArtillery1Front(ctx: Ctx): void {
  frontLogWall(ctx, 28, 11, -3, 8.5, C.wood, 2);
  tuft(ctx, -10, 9.6, 0.8);
  tuft(ctx, 13, 9.4, 0.8);
}

// ------------------------------------------------------------ artillery2: Iron Bombard

const A2 = { px: -11, py: -21, ang: -0.68, len: 23 };

/** Inner face of a dressed-stone parapet along the BACK arc. */
function backStoneWall(ctx: Ctx, rx: number, ry: number, yb: number, h: number, base: Hex, seed: number): void {
  const p = new Path2D();
  p.ellipse(0, yb, rx, ry, 0, PI, PI * 2);
  p.lineTo(rx, yb - h);
  p.ellipse(0, yb - h, rx, ry, 0, PI * 2, PI, true);
  p.closePath();
  stoneWall(ctx, p, -rx, yb - h - ry, rx, yb, 6, 4, shade(base, 0.12), seed);
  ink(ctx, p, 1.6);
  // Coping on top.
  const cp = new Path2D();
  cp.ellipse(0, yb - h, rx, ry, 0, PI, PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke(cp);
  ctx.strokeStyle = C.stoneLight;
  ctx.lineWidth = 2.4;
  ctx.stroke(cp);
}

/** Front stone parapet (front overlay) with optional merlons and trim. */
function frontStoneWall(ctx: Ctx, rx: number, ry: number, yb: number, h: number, base: Hex, seed: number, o: { merlons?: number; trim?: Hex } = {}): void {
  const side = drumSide(rx, ry, yb, yb - h);
  stoneWall(ctx, side, -rx, yb - h, rx, yb + ry, 6.5, 4, base, seed);
  clipTo(ctx, side, () => {
    const g = ctx.createLinearGradient(-rx, 0, rx, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.18)');
    g.addColorStop(0.5, 'rgba(43,24,48,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.32)');
    ctx.fillStyle = g;
    ctx.fill(side);
  });
  ink(ctx, side, 1.8);
  // Coping.
  const cp = new Path2D();
  cp.ellipse(0, yb - h, rx, ry, 0, 0, PI);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.stroke(cp);
  ctx.strokeStyle = C.stoneLight;
  ctx.lineWidth = 2.6;
  ctx.stroke(cp);
  if (o.trim) {
    ctx.strokeStyle = o.trim;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, yb - h + 2.4, rx, ry, 0, 0.08, PI - 0.08);
    ctx.stroke();
  }
  if (o.merlons) {
    for (let i = 0; i < o.merlons; i++) {
      const a = ((i + 0.5) / o.merlons) * PI;
      const x = Math.cos(a) * (rx - 0.5);
      const y = yb - h + Math.sin(a) * ry;
      const w = 3 + Math.sin(a) * 3.4;
      blob(ctx, rrect(x - w / 2, y - 6, w, 6.6, 0.7), { fill: C.stone, shade: C.stoneShade, light: C.stoneLight, lw: 1.3, so: [0.7, 0.6], lo: [0.5, 0.5] });
      if (o.trim) flat(ctx, rrect(x - w / 2, y - 6.6, w, 1.4, 0.5), o.trim, INK, 0.7);
    }
  }
}

function paintArtillery2(ctx: Ctx, pose: Pose): void {
  const p = pose.state === 'idle' ? pose.p : 0;
  const t = shotTiming(pose);
  const top = plinth(ctx, { rx: 32, ry: 12.5, h: 6, side: C.stone, top: C.stoneLight, courses: 2, blocks: 9, seed: 81 });
  // Flagstone floor + back parapet.
  const floor = ellipse(0, top, 27, 10.5);
  flat(ctx, floor, mix(C.stone, C.stoneShade, 0.3), false);
  clipTo(ctx, floor, () => {
    ctx.strokeStyle = shade(C.stone, 0.45);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, top, 14, 5.4, 0, 0, PI * 2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2 + 0.2;
      ctx.moveTo(Math.cos(a) * 14, top + Math.sin(a) * 5.4);
      ctx.lineTo(Math.cos(a) * 28, top + Math.sin(a) * 11);
    }
    ctx.stroke();
  });
  backStoneWall(ctx, 28, 11, top, 9, C.stone, 82);

  // Little powder shed at the back-right with a blue tiled roof + pennant.
  const sx0 = 10;
  const sx1 = 26;
  const sb = top - 7;
  const st = sb - 13;
  const walls = rrect(sx0, st, sx1 - sx0, sb - st, 0.6);
  planks(ctx, walls, sx0, sx1, st, sb, 3.2, C.wood, 84);
  ink(ctx, walls, 1.5);
  flat(ctx, rrect(sx0 + 3.5, st + 4, 6, sb - st - 4, 0.6), '#3a2418', INK, 1);
  barrel(ctx, sx0 + 6.5, sb, 4.6, 6, '#7a4a2a', C.ironShade);
  const roof = poly([sx0 - 2.5, st + 2, sx0 + 2.5, st - 7, sx1 - 2.5, st - 7, sx1 + 2.5, st + 2]);
  tiles(ctx, roof, sx0 - 3, st - 8, sx1 + 3, st + 2, 3, 3.6, C.roofBlue, 85);
  blob(ctx, rrect(sx0 - 3, st + 0.8, sx1 - sx0 + 6, 2.4, 1), { fill: C.roofBlueShade, lw: 1.2, so: [0.4, 0.6], lo: [0.3, 0.4] });
  pennant(ctx, (sx0 + sx1) / 2, st - 7, 20, p, C.blue, { len: 15, w: 7.5, swallow: true, stripe: C.cream, knob: C.steel });

  // Props on the right: powder barrel, shot, rammer.
  flat(ctx, capsule(27, top + 1, 29, top - 27, 0.8), C.woodShade, INK, 0.9);
  blob(ctx, ellipse(29.1, top - 28, 1.6, 2.4, 0.1), { fill: C.cream, shade: C.creamShade, lw: 0.9 });
  barrel(ctx, 21, top + 0.5, 7.5, 9, '#7a4a2a', C.ironShade);
  shotPile(ctx, 11, top + 1.5, 2.4, 2);

  // Wheeled carriage + banded cannon.
  const rec = t.recoil * 3;
  blob(ctx, poly([-22, top - 3, -19, top - 14, -6, top - 20, 2, top - 18, 4, top - 9, -2, top - 4]), { fill: C.wood, shade: C.woodShade, lw: 1.6, so: [1, 1.4] });
  strokes(ctx, [[-18, top - 8, 0, top - 14]], C.woodShade, 0.9);
  for (const [x, y] of [[-14, top - 8], [-4, top - 13], [0, top - 8]] as const) flat(ctx, circle(x, y, 0.8), C.ironShade, false);
  cannon(ctx, A2.px, A2.py, A2.ang, { len: A2.len, r0: 5.4, r1: 4, metal: '#555a66', shade: '#363944', band: C.bronze, bands: [0.18, 0.42, 0.68], recoil: rec, flare: 1.3 });
  wheel(ctx, -9 - rec * 0.5, top - 9, 6.6, rec * 0.3);
  if (pose.state === 'idle') smoke(ctx, A2.px, A2.py - 6, p, { n: 2, rise: 12, drift: -3, r0: 0.8, r1: 2.2, alpha: 0.55 });
  const [mx, my] = along(A2.px, A2.py, A2.ang, A2.len - rec + 1);
  muzzleBlast(ctx, mx, my, A2.ang, t, 1.05);
}

function paintArtillery2Front(ctx: Ctx): void {
  frontStoneWall(ctx, 28, 11, -5, 7.5, C.stone, 83);
  tuft(ctx, -12, 7, 0.8);
}

// ------------------------------------------------------------ artillery3: Siege Battery ("Doris")

const A3 = { px: -12, py: -36, ang: -0.52, len: 27 };

function paintArtillery3(ctx: Ctx, pose: Pose): void {
  const p = pose.state === 'idle' ? pose.p : 0;
  const t = shotTiming(pose);
  const top = plinth(ctx, { rx: 34, ry: 13.5, h: 7, side: C.stone, top: C.stoneLight, courses: 2, blocks: 10, seed: 91, trim: C.gold });
  // Raised round bastion.
  const bt = top - 13;
  const bastion = drumSide(30.5, 12, top + 0.5, bt);
  stoneWall(ctx, bastion, -31, bt - 12, 31, top + 13, 7, 4.4, C.stone, 92);
  clipTo(ctx, bastion, () => {
    const g = ctx.createLinearGradient(-30, 0, 30, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.2)');
    g.addColorStop(0.5, 'rgba(43,24,48,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.35)');
    ctx.fillStyle = g;
    ctx.fill(bastion);
  });
  ink(ctx, bastion, 1.9);
  // Gold-trimmed blue banner on the bastion face, with a bomb emblem.
  banner(ctx, 0, bt + 10.5, 11, 13, p, C.blue, C.gold, {
    emblem: (cx, cy) => {
      blob(ctx, circle(cx, cy + 1, 2.6), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 0.8, so: [0.4, 0.4], lo: [0.3, 0.3] });
      strokes(ctx, [[cx + 1.6, cy - 1, cx + 2.8, cy - 3]], INK, 0.8);
      flat(ctx, circle(cx + 3, cy - 3.3, 0.8), C.fire, false);
    },
    tail: 'point',
    amp: 0.7,
    rod: C.goldShade,
  });
  // Floor + back parapet with merlons.
  flat(ctx, ellipse(0, bt, 27, 10.5), mix(C.stone, C.stoneShade, 0.3), false);
  backStoneWall(ctx, 28.5, 11, bt, 8, C.stone, 93);
  for (let i = 0; i < 5; i++) {
    const a = PI + ((i + 0.5) / 5) * PI;
    const x = Math.cos(a) * 27.5;
    const y = bt - 8 + Math.sin(a) * 10.6;
    blob(ctx, rrect(x - 2.4, y - 5, 4.8, 5.4, 0.6), { fill: C.stone, shade: C.stoneShade, lw: 1.2, light: false, so: [0.5, 0.5] });
  }
  // Tall gold-tipped banner pole at the back-left.
  flat(ctx, capsule(-24, bt - 4, -24, -92, 1.3), C.woodShade, INK, 1.2);
  pennant(ctx, -24, -60, 32, p, C.blue, { len: 20, w: 10, swallow: true, stripe: C.gold, knob: C.gold, pole: C.woodShade });

  // Shot stack + powder.
  barrel(ctx, 21, bt + 1, 7.5, 9, '#7a4a2a', C.gold);
  shotPile(ctx, 13, bt + 3, 2.4, 2);

  // Heavy carriage + Doris.
  const rec = t.recoil * 3.4;
  blob(ctx, poly([-26, bt - 1, -22, bt - 13, -8, bt - 20, 2, bt - 17, 4, bt - 7, -4, bt - 2]), { fill: C.wood, shade: C.woodShade, lw: 1.7, so: [1, 1.4] });
  ctx.fillStyle = C.gold;
  ctx.fillRect(-21, bt - 9, 20, 1.2);
  cannon(ctx, A3.px, A3.py + 0, A3.ang, { len: A3.len, r0: 6, r1: 4.4, metal: '#4f5361', shade: '#33353f', band: C.gold, bands: [0.16, 0.4, 0.7], recoil: rec, heart: true, bow: '#f06a8a', flare: 1.3 });
  wheel(ctx, -12 - rec * 0.5, bt - 9, 7.6, rec * 0.3, C.ironShade);
  blob(ctx, circle(-12 - rec * 0.5, bt - 9, 2.2), { fill: C.gold, lw: 1, so: [0.4, 0.4], lo: [0.3, 0.3] });
  if (pose.state === 'idle') smoke(ctx, A3.px, A3.py - 6.5, p, { n: 2, rise: 12, drift: -3, r0: 0.8, r1: 2.2, alpha: 0.55 });
  const [mx, my] = along(A3.px, A3.py, A3.ang, A3.len - rec + 1);
  muzzleBlast(ctx, mx, my, A3.ang, t, 1.15);
}

function paintArtillery3Front(ctx: Ctx): void {
  frontStoneWall(ctx, 28.5, 11, -20, 7, C.stone, 94, { merlons: 5, trim: C.gold });
}

// ------------------------------------------------------------ registration

export const ART_BODY = { ...BODY_BOX, frames: { idle: 4, attack: 8 }, fps: { idle: 5, attack: 16 } } as const;
const ATTACK_TIME = 8 / 16;

const front = (key: string, paint: (ctx: Ctx) => void) => registerSprite(key, { ...BODY_BOX, frames: { idle: 1 }, paint: (ctx) => paint(ctx) });

registerSprite('tower:artillery1', { ...ART_BODY, paint: paintArtillery1 });
front('tower:artillery1_front', paintArtillery1Front);
registerTowerArt('artillery1', { body: 'tower:artillery1', crew: [{ sprite: 'crew:gunner1', x: -18, y: -3 }], front: 'tower:artillery1_front', attackTime: ATTACK_TIME });

registerSprite('tower:artillery2', { ...ART_BODY, paint: paintArtillery2 });
front('tower:artillery2_front', paintArtillery2Front);
registerTowerArt('artillery2', { body: 'tower:artillery2', crew: [{ sprite: 'crew:gunner2', x: -21, y: -5 }], front: 'tower:artillery2_front', attackTime: ATTACK_TIME });

registerSprite('tower:artillery3', { ...ART_BODY, paint: paintArtillery3 });
front('tower:artillery3_front', paintArtillery3Front);
registerTowerArt('artillery3', {
  body: 'tower:artillery3',
  crew: [
    { sprite: 'crew:gunner3', x: -21, y: -19 },
    { sprite: 'crew:loader3', x: 20, y: -18 },
  ],
  front: 'tower:artillery3_front',
  attackTime: ATTACK_TIME,
});
