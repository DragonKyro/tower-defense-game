// Rimeback Yeti (Act III): a hulking, shaggy white brute with a crust of rime
// ice and crystal shards along its hunched back, a navy face with an underbite
// and two little tusks, and enormous navy fists. Large enemy (~58px, scale 1.3).
// attack = overhead hammer-punch; cast = two-fisted ground slam with an ice
// shockwave; death = roar, topple backward into the snow.

import { registerSprite, type Pose } from '../../sprites';
import { TAU, at, ellipse, fade, flat, groundShadow, poly, smooth, swing, wave, cosw, type Ctx, type Look } from '../kit';
import { INK, rgba, shade } from '../palette';
import { blob, bump, curve, easeIn, easeOut, fadeAll, lerp, puff, seg, stroke, tufty, twinkle } from './_rig2';

const FUR = '#f1f6fb';
const FUR_D = '#a8bdd8';
const FUR_L = '#ffffff';
const FUR_LINE = '#8aa3c4';
const SKIN = '#3e5596';
const SKIN_D = '#27376b';
const ICE = '#bdeeff';
const ICE_D = '#6cb5e0';
const ICE_L = '#f4feff';
const EYE = '#ffd23f';
const MOUTH = '#5a1e2e';

const furLook = (far: boolean): Look => ({ fill: far ? shade(FUR, 0.16) : FUR, shade: far ? shade(FUR_D, 0.12) : FUR_D, light: FUR_L, so: [2.2, 2.6] });

/** Capsule outline as polygon points (for tufting). */
function capsulePts(x1: number, y1: number, x2: number, y2: number, r1: number, r2: number): number[] {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const pts: number[] = [];
  for (let i = 0; i <= 4; i++) {
    const t = a - Math.PI / 2 + (i / 4) * Math.PI;
    pts.push(x2 + Math.cos(t) * r2, y2 + Math.sin(t) * r2);
  }
  for (let i = 0; i <= 4; i++) {
    const t = a + Math.PI / 2 + (i / 4) * Math.PI;
    pts.push(x1 + Math.cos(t) * r1, y1 + Math.sin(t) * r1);
  }
  return pts;
}

function furLimb(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, r1: number, r2: number, far: boolean, seed: number): void {
  blob(ctx, tufty(capsulePts(x1, y1, x2, y2, r1, r2), 5.5, 1.05, seed, { pointy: true, droop: 0.9 }), { ...furLook(far), lw: 1.6, so: [1.4, 1.6] });
}

interface Rig {
  bob: number;
  rock: number;
  lean: number;
  fN: [number, number]; // near foot x, lift
  fF: [number, number];
  aN: number; // near arm angle from the shoulder
  aF: number;
  reach: number; // arm length bonus
  mouth: number;
  breath: number;
  brow: number; // extra scowl
  shock: number; // slam shockwave 0..1
  blink: boolean;
}

const DEG = Math.PI / 180;

function rig(pose: Pose): Rig {
  const { state, p, f } = pose;
  const r: Rig = { bob: 0, rock: 0, lean: 0, fN: [6, 0], fF: [-6, 0], aN: 72 * DEG, aF: 78 * DEG, reach: 0, mouth: 0.15, breath: 0, brow: 0, shock: 0, blink: false };
  if (state === 'idle') {
    r.bob = wave(p) * 0.7;
    r.aN = (72 + wave(p) * 2) * DEG;
    r.aF = (78 - wave(p) * 2) * DEG;
    r.breath = f >= 2 ? (f === 2 ? 0.5 : 1) : 0;
    r.blink = f === 1;
  } else if (state === 'walk') {
    const w = wave(p);
    const c = cosw(p);
    r.bob = Math.abs(w) * 2.4 - 0.6;
    r.rock = w * 0.04;
    r.lean = 0.06;
    r.fN = [6 + w * 7, Math.max(0, c) * 3.4];
    r.fF = [-6 - w * 7, Math.max(0, -c) * 3.4];
    r.aN = (72 - w * 16) * DEG;
    r.aF = (78 + w * 16) * DEG;
  } else if (state === 'attack') {
    const s = swing(p);
    if (p < 0.35) r.aN = lerp(72, -112, -s) * DEG;
    else if (p < 0.55) r.aN = lerp(-112, 22, (s + 1) / 2) * DEG;
    else r.aN = lerp(72, 22, s) * DEG;
    r.aF = (78 - Math.max(0, -s) * 20) * DEG;
    r.lean = s < 0 ? s * 0.1 : s * 0.14;
    r.bob = Math.max(0, s) * 2;
    r.mouth = 0.15 + Math.abs(s) * 0.85;
    r.brow = Math.abs(s);
    r.reach = Math.max(0, s) * 3;
  } else if (state === 'cast') {
    const up = easeOut(seg(p, 0, 0.38));
    const slam = easeIn(seg(p, 0.38, 0.52));
    const rec = seg(p, 0.75, 1);
    const ang = lerp(lerp(72, -100, up), 84, slam);
    r.aN = lerp(ang, 72, rec) * DEG;
    r.aF = lerp(lerp(lerp(78, -95, up), 92, slam), 78, rec) * DEG;
    r.bob = lerp(lerp(-3.5 * up, 8, slam), 0, rec);
    r.lean = lerp(lerp(-0.14 * up, 0.16, slam), 0, rec);
    r.mouth = 0.2 + bump(p, 0.1, 0.75) * 0.8;
    r.brow = 1;
    r.shock = p >= 0.5 ? seg(p, 0.5, 1) : 0;
    r.reach = slam * 2;
    r.fN = [7, 0];
    r.fF = [-7, 0];
  } else if (state === 'death') {
    const st = bump(p, 0, 0.4);
    r.aN = lerp(72, -60, st) * DEG;
    r.aF = lerp(78, -40, st) * DEG;
    r.mouth = 1 - seg(p, 0.5, 0.8) * 0.6;
    r.lean = -0.1 * st;
    r.fN = [6 + st * 3, st * 2];
  }
  return r;
}

function foot(ctx: Ctx, x: number, y: number, far: boolean, seed: number): void {
  blob(ctx, tufty([x - 6, y - 1, x - 5, y - 6, x + 3, y - 6.5, x + 7.5, y - 2.5, x + 6.5, y + 0.4, x - 5, y + 0.6], 2.6, 0.8, seed, { pointy: true, droop: 0.4 }), { ...furLook(far), lw: 1.5, so: [1, 1.4] });
  // Navy toe claws.
  for (let i = 0; i < 3; i++) flat(ctx, ellipse(x + 3.6 + i * 1.6, y - 0.4 + i * 0.1, 1.2, 0.85), far ? SKIN_D : SKIN, INK, 0.9);
}

function fist(ctx: Ctx, x: number, y: number, a: number, far: boolean): void {
  ctx.save();
  ctx.translate(x, y);
  // Local +y runs along the forearm: the knuckles lead.
  ctx.rotate(a - Math.PI / 2);
  ctx.scale(1.15, 1.15);
  const col = far ? shade(SKIN, 0.18) : SKIN;
  const lt = '#7088c8';
  // Back of the hand + a rounded ball of curled fingers.
  blob(ctx, smooth([-6, -3, -5, -6.4, 0, -7, 5, -6.4, 6.6, -2, 7, 3.6, 4.6, 8.2, 0, 9, -4.6, 8.2, -6.8, 3.6]), { fill: col, shade: SKIN_D, light: lt, lw: 1.6, so: [1.8, 1.8] });
  // Curled finger rolls across the front (side view).
  ctx.strokeStyle = SKIN_D;
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const yy = 2.2 + i * 2.2;
    ctx.moveTo(-1, yy);
    ctx.quadraticCurveTo(3.6, yy + 0.9, 6.4, yy - 0.6);
  }
  ctx.stroke();
  // Knuckle shine.
  for (let i = 0; i < 3; i++) flat(ctx, ellipse(-3.6 + i * 2.4, 6.9 + i * 0.25, 1.1, 0.6), rgba('#a9b9ea', 0.75), false);
  // Thumb hooked over the fingers.
  blob(ctx, smooth([0.4, -1.4, 5, -0.6, 6.2, 1.6, 2.6, 2.2, -0.6, 1.2]), { fill: col, shade: SKIN_D, light: lt, lw: 1.1, so: [0.7, 0.7] });
  // Fur cuff at the wrist.
  blob(ctx, tufty([-7, -4, -5.6, -9, 5.6, -9, 7, -4], 3, 0.9, 7, { pointy: true, droop: 0.8 }), { ...furLook(far), lw: 1.3, so: [0.8, 1] });
  ctx.restore();
}

function arm(ctx: Ctx, sx: number, sy: number, a: number, reach: number, far: boolean, seed: number): void {
  const L1 = 14;
  const L2 = 15 + reach;
  const bend = 0.32;
  const ex = sx + Math.cos(a + bend) * L1;
  const ey = sy + Math.sin(a + bend) * L1;
  const hx = ex + Math.cos(a - bend * 0.7) * L2;
  // Fists stop at the ground.
  const hy = Math.min(-7, ey + Math.sin(a - bend * 0.7) * L2);
  furLimb(ctx, ex, ey, hx, hy, 5.2, 4.6, far, seed + 1);
  furLimb(ctx, sx, sy, ex, ey, 7, 5.6, far, seed);
  fist(ctx, hx, hy, Math.atan2(hy - ey, hx - ex), far);
}

function iceShard(ctx: Ctx, bx: number, by: number, a: number, len: number, w: number): void {
  const tx = bx + Math.cos(a) * len;
  const ty = by + Math.sin(a) * len;
  const nx = -Math.sin(a) * w;
  const ny = Math.cos(a) * w;
  // Faceted crystal: a shoulder partway up, then the point.
  const sx = bx + Math.cos(a) * len * 0.62;
  const sy = by + Math.sin(a) * len * 0.62;
  const shape = poly([bx + nx, by + ny, sx + nx * 0.9, sy + ny * 0.9, tx, ty, sx - nx * 0.8, sy - ny * 0.8, bx - nx, by - ny]);
  blob(ctx, shape, { fill: ICE, shade: ICE_D, light: ICE_L, lw: 1.4, so: [1.2, 1.2], lo: [0.9, 0.9] });
  // Lit facet down the middle.
  flat(ctx, poly([bx + nx * 0.1, by + ny * 0.1, sx + nx * 0.2, sy + ny * 0.2, tx, ty, sx + nx * 0.85, sy + ny * 0.85, bx + nx * 0.9, by + ny * 0.9]), rgba('#ffffff', 0.55), false);
  stroke(ctx, sx - nx * 0.8, sy - ny * 0.8, sx + nx * 0.9, sy + ny * 0.9, rgba(ICE_D, 0.8), 0.6);
}

function torso(ctx: Ctx, p: number): void {
  // Hunched: the hump rides high at the back, the shoulders slope down to the head.
  const outline = [-12, -11, -16.5, -22, -17.5, -34, -14, -46, -6, -54, 4, -54.5, 11, -50, 15.5, -42, 17.5, -30, 15.5, -19, 9, -11, -2, -9];
  const body = tufty(outline, 6.5, 1.5, 21, { pointy: true, droop: 1.2 });
  blob(ctx, body, { ...furLook(false), lw: 1.8, so: [3, 3.2], lo: [2, 2] });
  ctx.save();
  ctx.clip(body);
  // Pale belly patch.
  blob(ctx, smooth([5, -38, 13, -36, 16, -26, 13, -14, 4, -14, 1, -26]), { fill: '#dfe9f5', shade: FUR_D, ink: false, so: [1.6, 1.6] });
  // Fur clump strokes.
  ctx.strokeStyle = FUR_LINE;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  const marks = [-10, -38, -13, -28, -7, -25, -12, -17, -3, -16, 7, -29, 9, -20];
  for (let i = 0; i < marks.length; i += 2) {
    ctx.moveTo(marks[i] - 1.8, marks[i + 1] - 2);
    ctx.quadraticCurveTo(marks[i], marks[i + 1] + 0.6, marks[i] + 1.8, marks[i + 1] - 1.6);
  }
  ctx.stroke();
  ctx.restore();
  // Rime crust over the hump.
  const crust = smooth([-18.5, -29, -18.5, -38, -14.5, -48, -6, -56, 4, -56.5, 8.5, -51.5, 2, -49.5, -6, -47, -11, -41, -14, -32]);
  blob(ctx, crust, { fill: ICE, shade: ICE_D, light: ICE_L, lw: 1.6, so: [1.8, 1.8] });
  // Frost cracks on the crust.
  curve(ctx, [-15, -40, -12.5, -44, -9, -45.5], rgba(ICE_D, 0.9), 0.7);
  curve(ctx, [-4, -53.5, -1, -51.5, 3, -53], rgba(ICE_D, 0.9), 0.7);
  // Icicles dripping off the crust edge.
  for (const [x, y, l] of [
    [-14.4, -31, 5.5],
    [-12.6, -37, 3.6],
    [-9.6, -42.6, 4.6],
    [-3.6, -47.6, 3.2],
  ] as const) {
    blob(ctx, poly([x - 1.4, y - 0.6, x + 1.4, y - 0.2, x + 0.3, y + l]), { fill: ICE, shade: ICE_D, light: false, lw: 1.1, so: [0.6, 0.6] });
  }
  // Three chunky crystals jutting up and back.
  iceShard(ctx, -15, -40, -2.45, 10, 3.6);
  iceShard(ctx, -8, -51, -2.0, 13, 4.4);
  iceShard(ctx, 1.5, -55, -1.6, 9, 3.4);
  // Glints that wander along the ice.
  twinkle(ctx, -11 + (p * 3) % 2, -53, 2.4, '#ffffff', 0.9);
  twinkle(ctx, -17, -40, 1.6, '#ffffff', 0.6 + 0.4 * wave(p));
}

function head(ctx: Ctx, R: Rig, hx: number, hy: number, p: number): void {
  hx -= 4;
  const furHead = tufty([hx - 8, hy + 4, hx - 9.5, hy - 4, hx - 4, hy - 10, hx + 4, hy - 10.5, hx + 10, hy - 6, hx + 12, hy + 1, hx + 9, hy + 8, hx - 2, hy + 9], 4.6, 1.2, 33, { pointy: true, droop: 1 });
  blob(ctx, furHead, { ...furLook(false), lw: 1.6, so: [2, 2.4] });
  const mo = R.mouth;
  // Navy face mask.
  const mask = smooth([hx - 0.5, hy - 3.4, hx + 6, hy - 5.4, hx + 11.8, hy - 2.6, hx + 12.6, hy + 3, hx + 11.2, hy + 8 + mo * 2.5, hx + 5, hy + 9.6 + mo * 2.5, hx, hy + 6.5, hx - 1.6, hy + 1.5]);
  blob(ctx, mask, { fill: SKIN, shade: SKIN_D, light: '#6a82c2', lw: 1.4, so: [1.6, 1.8] });
  // Mouth: wide, with an underbite and two tusks.
  const jawY = hy + 4.6;
  const open = 0.8 + mo * 3.4;
  flat(ctx, smooth([hx + 1.6, jawY, hx + 7, jawY - 0.6, hx + 12, jawY - 0.2, hx + 11, jawY + open, hx + 6.5, jawY + open + 0.8, hx + 2.4, jawY + open * 0.7]), MOUTH, INK, 1.1);
  if (mo > 0.4) {
    flat(ctx, ellipse(hx + 7, jawY + open * 0.7, 2.6, open * 0.3), '#c4546a', false);
    // Little upper teeth.
    ctx.fillStyle = '#fff8e6';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(hx + 3.4 + i * 2, jawY);
      ctx.lineTo(hx + 4.2 + i * 2, jawY + 1.2);
      ctx.lineTo(hx + 5 + i * 2, jawY);
      ctx.fill();
    }
  }
  // Tusks jutting up from the lower jaw.
  for (const tx of [hx + 4, hx + 9.6]) {
    blob(ctx, smooth([tx - 1.2, jawY + open + 0.4, tx + 1.2, jawY + open + 0.2, tx + 0.6, jawY + open - 3.4, tx - 0.2, jawY + open - 3.8]), { fill: '#fff3d6', shade: '#d9c49a', light: false, lw: 1, so: [0.6, 0.6] });
  }
  // Broad flat nose.
  blob(ctx, smooth([hx + 8.4, hy - 1, hx + 12.8, hy - 0.6, hx + 13.4, hy + 2.6, hx + 9.4, hy + 3.2]), { fill: SKIN, shade: SKIN_D, light: '#7a92d0', lw: 1.1, so: [0.8, 0.8] });
  flat(ctx, ellipse(hx + 11.4, hy + 2.2, 0.8, 0.5), INK, false);
  // Small fierce eyes.
  for (const [ex, ey, r] of [
    [hx + 3.4, hy - 1.6, 1.4],
    [hx + 7.4, hy - 1.8, 1.7],
  ] as const) {
    if (R.blink) curve(ctx, [ex - r, ey, ex, ey + 0.6, ex + r, ey], INK, 1);
    else {
      flat(ctx, ellipse(ex, ey, r, r * 0.95), EYE, INK, 0.9);
      flat(ctx, circle2(ex + 0.4, ey + 0.1, r * 0.48), INK, false);
      flat(ctx, circle2(ex - 0.2, ey - 0.4, r * 0.22), '#ffffff', false);
    }
  }
  // Heavy frosty brows in an angry V.
  const b = R.brow * 1.2;
  blob(ctx, tufty([hx - 1.6, hy - 6.4, hx + 4.6, hy - 6.2, hx + 6, hy - 3 + b * 0.6, hx + 1, hy - 3.6], 2.2, 0.8, 4, { pointy: true, droop: 0.8 }), { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.1, so: [0.8, 1] });
  blob(ctx, tufty([hx + 5.6, hy - 3.2 + b * 0.6, hx + 7, hy - 6.8, hx + 12, hy - 6, hx + 10.6, hy - 3.4], 2.2, 0.8, 5, { pointy: true, droop: 0.8 }), { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.1, so: [0.8, 1] });
  // Frosty breath.
  if (R.breath > 0) {
    const t = R.breath;
    puff(ctx, hx + 15 + t * 4, hy + 4 - t * 2, 1.6 + t * 2.4, '#ffffff', 0.85 - t * 0.35, 4);
  }
  void p;
}

const circle2 = (x: number, y: number, r: number) => ellipse(x, y, r, r);

function shockwave(ctx: Ctx, t: number): void {
  if (t <= 0) return;
  const cx = 14;
  // Expanding frost ring on the ground.
  const rr = 6 + easeOut(t) * 34;
  ctx.save();
  ctx.globalAlpha *= 1 - t;
  ctx.strokeStyle = ICE_L;
  ctx.lineWidth = 3 * (1 - t) + 0.8;
  ctx.beginPath();
  ctx.ellipse(cx, 0, rr, rr * 0.32, 0, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = ICE_D;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, 0.6, rr * 0.92, rr * 0.3, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
  // Ice spikes punching out of the ground, then sinking.
  const up = t < 0.12 ? t / 0.12 : 1 - (t - 0.12) / 0.88;
  const spikes: [number, number, number][] = [
    [cx - 14, 0.5, 9],
    [cx - 5, 2.4, 13],
    [cx + 6, 1.2, 16],
    [cx + 16, 2.4, 11],
    [cx + 25, 0.6, 8],
    [cx + 1, -1.8, 8],
  ];
  for (const [x, y, h] of spikes) {
    const hh = h * up;
    if (hh < 0.8) continue;
    blob(ctx, poly([x - 3.4, y, x - 0.4, y - hh, x + 3.4, y]), { fill: ICE, shade: ICE_D, light: ICE_L, lw: 1.2, so: [0.8, 0.8] });
  }
  // Snow burst.
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI - 0.2;
    puff(ctx, cx + Math.cos(a) * (6 + t * 16), -2 - Math.sin(a) * 2 - t * 6, 2.6 + t * 3, '#ffffff', 0.8 * (1 - t), 9 + i);
  }
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  const dying = state === 'death';
  ctx.globalAlpha = 1;
  groundShadow(ctx, 22, 7, 0.34);
  if (state === 'cast') shockwave(ctx, R.shock);

  ctx.save();
  if (dying) {
    // Topple backward around the heel, then thud into the snow.
    const fall = easeIn(seg(p, 0.18, 0.6));
    ctx.translate(-12, 0);
    ctx.rotate(-fall * 1.42);
    ctx.translate(12, -fall * 2);
  }
  const hipY = -14 + R.bob;
  // Body sways from the hips.
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(R.rock + R.lean);
  ctx.translate(0, -hipY);
  arm(ctx, -6, -42 + R.bob, R.aF, R.reach, true, 51);
  ctx.restore();

  furLimb(ctx, -5, hipY, R.fF[0], -3 - R.fF[1], 6, 5, true, 61);
  foot(ctx, R.fF[0], -R.fF[1], true, 62);

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(R.rock + R.lean);
  ctx.translate(0, -hipY);
  ctx.translate(0, R.bob);
  torso(ctx, p);
  ctx.translate(0, -R.bob);
  ctx.restore();

  furLimb(ctx, 4, hipY, R.fN[0], -3 - R.fN[1], 6.4, 5.4, false, 71);
  foot(ctx, R.fN[0], -R.fN[1], false, 72);

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(R.rock + R.lean);
  ctx.translate(0, -hipY);
  arm(ctx, 5, -37 + R.bob, R.aN, R.reach, false, 81);
  at(ctx, 14, -42 + R.bob * 1.1, 0, () => head(ctx, R, 0, 0, p), 1.26);
  ctx.restore();
  ctx.restore();

  if (dying) {
    const t = seg(p, 0.52, 0.95);
    if (t > 0) {
      for (let i = 0; i < 5; i++) puff(ctx, -54 + i * 11, -2 - t * 4 - (i % 2) * 2, 3 + t * 4, '#ffffff', 0.9 * (1 - t), 30 + i);
    }
  }
}

registerSprite('enemy:yeti', {
  w: 140,
  h: 100,
  ax: 82,
  ay: 88,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  paint: (ctx, pose) => {
    paint(ctx, pose);
    if (pose.state === 'death') fadeAll(ctx, fade(pose.p, 0.62));
  },
});
