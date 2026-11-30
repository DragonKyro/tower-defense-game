// Drowned Thrall: a soggy skeleton hauled up out of the fen, bones stained
// grey-green, kelp tangled over its skull and shoulders, barnacles crusting the
// bone, a rag of drowned sailcloth on its hips, a rusty boat-hook, a dangling
// jaw and a little red crab that has moved into its shoulder. ~41px tall.
//
// The skeleton is built from separate parts (each bone, skull, jaw, pelvis,
// ribcage, hook, crab) so that:
//   - death  = every part drops and piles into a heap of bones (the last frame
//              is a visible heap, NOT faded, because the same animation plays
//              when it goes down to revive);
//   - cast   = the exact heap from the last death frame pulls itself back
//              together and stands up into idle frame 0.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, glow, groundShadow, poly, smooth, swing, wave, type Ctx } from '../kit';
import { INK, mix, rgba, shade, tint } from '../palette';
import { ease, easeIn, hump, ik, lerp, puff, ring, smear, span, spec, stride } from './_rig1';

const BONE = '#d9d5b3';
const BONE_D = '#9b9a77';
const BONE_L = '#f4f1dc';
const BONE_FAR = shade('#c9c8a2', 0.22);
const CAVITY = '#1c2a27';
const GLOW = '#7dffb2';
const KELP = '#4f8c44';
const KELP_D = '#2d5c34';
const KELP_L = '#86c25c';
const RAG = '#6c8aa0';
const RAG_D = '#465f73';
const BARN = '#d6d1c3';
const BARN_D = '#8c877c';
const WOOD = '#6a523c';
const WOOD_D = '#433226';
const RUST = '#ad5a2c';
const RUST_D = '#6e341b';
const CRAB = '#e2643a';
const CRAB_D = '#a63c22';
const WATER = '#a6dde6';

const L_FEM = 7.1;
const L_TIB = 6.9;
const L_HUM = 6.4;
const L_RAD = 6.2;
const L_SPINE = 6.2;
/** Skull scale (big-headed cartoon proportions). */
const SK = 1.1;

// ------------------------------------------------------------------ parts

interface X {
  x: number;
  y: number;
  r: number;
}

const PARTS = ['footF', 'tibF', 'femF', 'humF', 'radF', 'handF', 'femN', 'tibN', 'footN', 'spine', 'pelvis', 'ribs', 'skull', 'jaw', 'hook', 'humN', 'radN', 'handN', 'crab'] as const;
type PartName = (typeof PARTS)[number];
type Skel = Record<PartName, X>;

interface Look {
  glow: number;
  sway: number;
  claw: number;
  t: number;
}

function bone(ctx: Ctx, len: number, r1: number, r2: number, far: boolean): void {
  const w = Math.min(r1, r2) * 0.46;
  const p = smooth([
    -r1 * 0.5, -r1 * 1.05, r1 * 0.55, -r1 * 0.5, len * 0.5, -w, len - r2 * 0.55, -r2 * 0.5, len + r2 * 0.5, -r2 * 1.05, len + r2 * 1.15, -r2 * 0.1,
    len + r2 * 0.6, r2 * 0.95, len - r2 * 0.55, r2 * 0.5, len * 0.5, w, r1 * 0.55, r1 * 0.5, -r1 * 0.5, r1 * 1.05, -r1 * 1.15, r1 * 0.1,
  ]);
  blob(ctx, p, { fill: far ? BONE_FAR : BONE, shade: BONE_D, light: far ? false : BONE_L, lw: 1.1, so: [0.5, 0.8], lo: [0.4, 0.5] });
}

function barnacles(ctx: Ctx, x: number, y: number, n: number, s = 1, seed = 1): void {
  for (let i = 0; i < n; i++) {
    const a = seed * 1.7 + i * 2.1;
    const bx = x + Math.cos(a) * s * 1.5 * (i % 2 ? 1 : 0.5);
    const by = y + Math.sin(a) * s * 1.1 * (i % 2 ? 1 : 0.5);
    const r = s * (0.95 - (i % 3) * 0.18);
    flat(ctx, ellipse(bx, by, r, r * 0.85), BARN, INK, 0.6);
    flat(ctx, ellipse(bx + r * 0.1, by - r * 0.1, r * 0.45, r * 0.35), BARN_D, false);
    flat(ctx, circle(bx - r * 0.4, by - r * 0.35, r * 0.22), '#ffffff', false);
  }
}

/** A frond of kelp hanging from (x, y), swaying. */
function frond(ctx: Ctx, x: number, y: number, len: number, sway: number, w = 1.3, col = KELP): void {
  const p = smooth([x - w * 0.6, y, x + sway * 0.4 - w, y + len * 0.4, x + sway - w * 0.5, y + len * 0.8, x + sway * 1.2, y + len, x + sway + w * 0.6, y + len * 0.75, x + sway * 0.45 + w, y + len * 0.4, x + w * 0.6, y]);
  blob(ctx, p, { fill: col, shade: KELP_D, light: KELP_L, lw: 0.9, so: [0.5, 0.6], lo: [0.4, 0.4] });
}

function drip(ctx: Ctx, x: number, y: number, s = 1): void {
  const p = smooth([x, y - 1.6 * s, x + 0.9 * s, y + 0.3 * s, x, y + 1 * s, x - 0.9 * s, y + 0.3 * s]);
  flat(ctx, p, WATER, INK, 0.5);
  flat(ctx, circle(x - 0.25 * s, y, 0.3 * s), '#ffffff', false);
}

function skull(ctx: Ctx, k: Look): void {
  // Neck vertebrae trailing down-back to the shoulders.
  for (let i = 0; i < 3; i++) blob(ctx, ellipse(-2.6 - i * 1.3, 5.6 + i * 1.6, 1.4, 1.05, 0.5), { fill: BONE_FAR, shade: BONE_D, lw: 0.9 });
  // Kelp hanging off the back of the head (behind).
  frond(ctx, -6.4, 0.5, 11, -k.sway * 1.6 - 1.5, 1.4, mix(KELP, KELP_D, 0.35));
  // Cranium + face.
  const sk = smooth([-6.8, -0.8, -5.8, -6.4, -1, -8.8, 4.2, -7.4, 7.4, -3.6, 7.9, 0.4, 8.6, 3.2, 7, 5.8, 2, 5.8, -1.6, 4.8, -4.8, 3.8, -7.2, 2.2]);
  blob(ctx, sk, { fill: BONE, shade: BONE_D, light: BONE_L, so: [2, 2.3], lw: 1.5 });
  ctx.save();
  ctx.clip(sk);
  // Drowned stain creeping up from the jaw line.
  flat(ctx, ellipse(1, 7.4, 9, 3.2), mix(BONE_D, '#6f8f78', 0.35), false);
  ctx.restore();
  // Crack.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-2.6, -8.2);
  ctx.lineTo(-1.4, -6);
  ctx.lineTo(-2.4, -4.6);
  ctx.lineTo(-1.6, -3.4);
  ctx.stroke();
  // Cheekbone.
  ctx.strokeStyle = BONE_D;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(1.4, 2.8);
  ctx.quadraticCurveTo(4, 3.8, 6.4, 2.6);
  ctx.stroke();
  // Eye sockets: far one peeks, near one big and deep.
  flat(ctx, ellipse(-0.6, -0.9, 1.7, 2.5, 0.1), CAVITY, INK, 0.9);
  flat(ctx, ellipse(3.8, -0.8, 2.8, 3, 0.15), CAVITY, INK, 1.1);
  if (k.glow > 0.02) {
    glow(ctx, 4.1, -0.4, 6 * Math.min(1.4, k.glow), GLOW, 0.55 * Math.min(1, k.glow));
    glow(ctx, -0.4, -0.6, 3.6 * Math.min(1.4, k.glow), GLOW, 0.4 * Math.min(1, k.glow));
    ctx.globalAlpha *= Math.min(1, k.glow);
    flat(ctx, ellipse(4.2, -0.4, 1.15, 1.35), tint(GLOW, 0.4), false);
    flat(ctx, circle(4.4, -0.7, 0.5), '#ffffff', false);
    flat(ctx, ellipse(-0.3, -0.6, 0.6, 0.9), tint(GLOW, 0.3), false);
    ctx.globalAlpha /= Math.min(1, k.glow);
  }
  // Nasal cavity.
  flat(ctx, smooth([6.7, 0.9, 7.8, 3, 6.3, 3.2]), CAVITY, INK, 0.7);
  // Upper teeth.
  ctx.fillStyle = BONE_L;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.55;
  for (let i = 0; i < 4; i++) {
    if (i === 2) continue; // gap tooth
    const tx = 2.6 + i * 1.25;
    const tp = new Path2D();
    tp.roundRect(tx, 5.2, 1.05, 1.7 - (i % 2) * 0.3, 0.3);
    ctx.fill(tp);
    ctx.stroke(tp);
  }
  // Barnacles on the back of the skull.
  barnacles(ctx, -4.6, -3.6, 4, 1.05, 2);
  // Kelp draped over the crown and dangling over the brow.
  const cap = smooth([-6.8, -1.6, -5.6, -7.6, -0.6, -9.8, 3.6, -8.6, 5.6, -6.4, 3.4, -5.8, 1.6, -6.6, -1.4, -7, -3.4, -5, -4.6, -1]);
  blob(ctx, cap, { fill: KELP, shade: KELP_D, light: KELP_L, lw: 1, so: [0.6, 0.8] });
  frond(ctx, 4.4, -7, 5 + k.sway * 0.4, k.sway * 0.6 + 0.6, 0.9);
  frond(ctx, -5.2, -2, 7.5, -k.sway - 0.6, 1.1);
  // A bubble of bioluminescent slime on the kelp.
  flat(ctx, circle(0.6, -8.4, 0.55), tint(GLOW, 0.3), false);
}

function jaw(ctx: Ctx): void {
  const j = smooth([-1.4, -1.2, 1.2, -0.8, 7.4, 0, 7.8, 2.2, 5.8, 3.4, 1, 3, -1.8, 1.6]);
  blob(ctx, j, { fill: BONE, shade: BONE_D, light: BONE_L, lw: 1.2, so: [0.8, 1] });
  ctx.fillStyle = BONE_L;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 3; i++) {
    const tx = 2.4 + i * 1.5;
    const tp = new Path2D();
    tp.roundRect(tx, -1.2, 1, 1.4, 0.3);
    ctx.fill(tp);
    ctx.stroke(tp);
  }
  flat(ctx, circle(5.6, 1.6, 0.35), BONE_D, false);
}

function ribs(ctx: Ctx, k: Look): void {
  // Back-shoulder kelp behind the cage.
  frond(ctx, -3.2, 0.2, 13, -k.sway * 1.4 - 1, 1.5, mix(KELP, KELP_D, 0.3));
  const cage = smooth([-3.8, 0.4, 0.6, -0.8, 5, 1.2, 7.4, 5.4, 6.8, 10, 2.8, 12.4, -2.2, 12, -4.4, 7]);
  blob(ctx, cage, { fill: BONE, shade: BONE_D, light: BONE_L, so: [1.6, 1.8], lw: 1.4 });
  // Gaps between the ribs.
  for (let i = 0; i < 3; i++) {
    const yy = 2.8 + i * 3.1;
    const g = smooth([-2.4, yy + 0.2, 1.8, yy - 0.7, 5.8, yy + 0.7 + i * 0.2, 5.2, yy + 1.9, 1.8, yy + 1, -2.2, yy + 1.5]);
    flat(ctx, g, CAVITY, INK, 0.7);
  }
  // Spine knobs along the back.
  for (let i = 0; i < 4; i++) blob(ctx, ellipse(-3.9 + i * 0.1, 1.8 + i * 2.8, 1.2, 1), { fill: BONE, shade: BONE_D, lw: 0.8 });
  // Sternum.
  flat(ctx, capsule(6.4, 4, 5.8, 9.2, 0.75), BONE_L, INK, 0.7);
  barnacles(ctx, 1.4, 11.2, 3, 0.8, 5);
  // Kelp slung over the shoulders like a soggy shawl.
  const drape = smooth([-4.8, 1.8, -3.6, -1.6, 1, -2.2, 5.6, 0, 6.8, 2.6, 4.4, 2.4, 1.6, 1.2, -1.6, 1.6, -3.2, 4]);
  blob(ctx, drape, { fill: KELP, shade: KELP_D, light: KELP_L, lw: 1, so: [0.6, 0.8] });
  frond(ctx, 5.6, 1.6, 9 + k.sway * 0.6, k.sway * 0.9 + 0.4, 1.1);
  frond(ctx, 2, 1, 6, k.sway * 0.5, 0.9, mix(KELP, KELP_L, 0.25));
}

function spine(ctx: Ctx): void {
  for (let i = 0; i < 4; i++) blob(ctx, ellipse((i / 3) * L_SPINE, 0, 1.35, 1.1), { fill: BONE_FAR, shade: BONE_D, lw: 0.9 });
}

function pelvis(ctx: Ctx, k: Look): void {
  blob(ctx, smooth([-4.8, -3.8, -1.2, -5, 2.6, -3.2, 3.8, 0.2, 2, 2.2, -1, 1.6, -3.8, 0.8]), { fill: BONE, shade: BONE_D, light: BONE_L, lw: 1.2 });
  flat(ctx, ellipse(0.2, -1.6, 1.2, 1), CAVITY, INK, 0.6);
  // Tattered sailcloth rag + rope belt.
  const s = k.sway * 0.5;
  const rag = poly([-5.4, -3, 4.8, -3.4, 5.4, 1.6, 4.2 + s, 5.2, 2.8, 2.6, 1.4 + s, 6.4, -0.2, 3, -1.6 + s, 5.6, -3, 2.4, -4.6 + s, 4.6, -5.8, 0.6]);
  blob(ctx, rag, { fill: RAG, shade: RAG_D, light: tint(RAG, 0.3), lw: 1.1 });
  ctx.save();
  ctx.clip(rag);
  ctx.strokeStyle = RAG_D;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-3, -2.6);
  ctx.lineTo(-2.2, 3);
  ctx.moveTo(2, -3);
  ctx.lineTo(2.6, 2);
  ctx.stroke();
  ctx.restore();
  flat(ctx, capsule(-5.6, -3.2, 5.2, -3.6, 0.8), '#b59a68', INK, 0.8);
  flat(ctx, circle(4.2, -3.4, 1), '#b59a68', INK, 0.7);
}

function hand(ctx: Ctx, grip: boolean, far: boolean): void {
  const col = far ? BONE_FAR : BONE;
  if (grip) {
    blob(ctx, ellipse(1.4, 0, 1.9, 1.6), { fill: col, shade: BONE_D, lw: 0.9 });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(1.4, -1.4);
    ctx.lineTo(2, 1.4);
    ctx.moveTo(2.4, -1.2);
    ctx.lineTo(3, 1);
    ctx.stroke();
  } else {
    for (let i = 0; i < 3; i++) {
      const a = -0.35 + i * 0.35;
      const x2 = Math.cos(a) * 4;
      const y2 = Math.sin(a) * 4 + 0.8;
      flat(ctx, capsule(0.6, 0, x2, y2, 0.6, 0.45), col, INK, 0.7);
    }
    blob(ctx, ellipse(0.8, 0, 1.4, 1.2), { fill: col, shade: BONE_D, lw: 0.8 });
  }
}

function foot(ctx: Ctx, far: boolean): void {
  const col = far ? BONE_FAR : BONE;
  blob(ctx, smooth([-1.8, -0.8, 1.4, -0.6, 4.8, 0.6, 4.8, 1.7, -1.8, 1.7]), { fill: col, shade: BONE_D, lw: 1, so: [0.5, 0.6] });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(2.6, 0.2);
  ctx.lineTo(2.9, 1.6);
  ctx.moveTo(3.8, 0.5);
  ctx.lineTo(4, 1.6);
  ctx.stroke();
}

function hook(ctx: Ctx): void {
  // Local: grip at (0, 0), shaft along +y, the hook end at +y.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  // Splintered butt end.
  blob(ctx, poly([-1.2, -9, -0.6, -10.6, 0, -9.4, 0.5, -11, 1.2, -9, 1.2, 14, -1.2, 14]), { fill: WOOD, shade: WOOD_D, light: tint(WOOD, 0.25), lw: 1.1, so: [0.6, 0], lo: [0.5, 0] });
  ctx.strokeStyle = WOOD_D;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(0.2, -7);
  ctx.lineTo(0.3, 2);
  ctx.moveTo(-0.4, 5);
  ctx.lineTo(-0.3, 12);
  ctx.stroke();
  // Iron socket, spike and curved hook, rusted.
  const hk = new Path2D();
  hk.moveTo(0.8, 16.4);
  hk.bezierCurveTo(5.6, 17.6, 8.4, 14.6, 6.6, 10.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.stroke(hk);
  ctx.strokeStyle = RUST;
  ctx.lineWidth = 2.2;
  ctx.stroke(hk);
  flat(ctx, poly([6.8, 11.2, 5, 11.4, 6.2, 8.6]), RUST, INK, 0.8);
  flat(ctx, circle(4.6, 16, 0.5), RUST_D, false);
  blob(ctx, poly([-1, 16, 1, 16, 0, 22]), { fill: RUST, shade: RUST_D, lw: 0.9, so: [0.5, 0] });
  const sock = new Path2D();
  sock.roundRect(-1.7, 13, 3.4, 4, 0.8);
  blob(ctx, sock, { fill: '#7c6a5c', shade: '#4c3e34', lw: 1 });
  flat(ctx, circle(-0.6, 14.2, 0.45), RUST, false);
  flat(ctx, circle(0.7, 15.8, 0.4), RUST, false);
  // A tuft of weed snagged on the hook.
  frond(ctx, 6.2, 12.8, 5.5, 0.8, 0.8);
}

function crab(ctx: Ctx, k: Look): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    ctx.moveTo(-1 + i * 0.6, -0.8);
    ctx.lineTo(-2.6 + i * 0.4, 0.4);
    ctx.moveTo(1 - i * 0.6, -0.8);
    ctx.lineTo(2.6 - i * 0.4, 0.4);
  }
  ctx.stroke();
  ctx.strokeStyle = CRAB_D;
  ctx.lineWidth = 0.45;
  ctx.stroke();
  // Raised snapping claw + small claw.
  const c = k.claw;
  flat(ctx, capsule(1.6, -1.6, 2.8, -3.2 - c * 0.6, 0.45), CRAB, INK, 0.5);
  blob(ctx, smooth([2.2, -3, 3.6, -5.2 - c * 0.8, 4.4, -3.8 - c * 0.4, 3.4, -2.6]), { fill: CRAB, shade: CRAB_D, lw: 0.6, so: [0.3, 0.4] });
  blob(ctx, smooth([3, -3.4 - c * 0.3, 4.8, -4.4 - c * 1.4, 4.2, -3.2]), { fill: CRAB, shade: CRAB_D, lw: 0.6, so: [0.3, 0.4] });
  blob(ctx, ellipse(-2.4, -1.4, 1, 0.8), { fill: CRAB, shade: CRAB_D, lw: 0.6 });
  // Shell.
  blob(ctx, ellipse(0, -1.5, 2.6, 1.6), { fill: CRAB, shade: CRAB_D, light: tint(CRAB, 0.4), lw: 0.8, so: [0.5, 0.6] });
  // Eye stalks.
  flat(ctx, capsule(-0.6, -2.6, -0.8, -3.8, 0.3), CRAB_D, false);
  flat(ctx, capsule(0.6, -2.6, 0.9, -3.9, 0.3), CRAB_D, false);
  flat(ctx, circle(-0.8, -4, 0.55), INK, false);
  flat(ctx, circle(0.9, -4.1, 0.55), INK, false);
  void k.t;
}

function drawPart(ctx: Ctx, name: PartName, x: X, k: Look): void {
  ctx.save();
  ctx.translate(x.x, x.y);
  ctx.rotate(x.r);
  switch (name) {
    case 'femF':
      bone(ctx, L_FEM, 1.5, 1.3, true);
      break;
    case 'femN':
      bone(ctx, L_FEM, 1.6, 1.4, false);
      break;
    case 'tibF':
      bone(ctx, L_TIB, 1.3, 1.1, true);
      break;
    case 'tibN':
      bone(ctx, L_TIB, 1.4, 1.2, false);
      break;
    case 'footF':
      foot(ctx, true);
      break;
    case 'footN':
      foot(ctx, false);
      break;
    case 'humF':
      bone(ctx, L_HUM, 1.3, 1.1, true);
      break;
    case 'humN':
      bone(ctx, L_HUM, 1.45, 1.2, false);
      barnacles(ctx, 0.6, -0.6, 2, 0.75, 3);
      break;
    case 'radF':
      bone(ctx, L_RAD, 1.1, 1, true);
      break;
    case 'radN':
      bone(ctx, L_RAD, 1.2, 1.05, false);
      break;
    case 'handF':
      hand(ctx, false, true);
      break;
    case 'handN':
      hand(ctx, true, false);
      break;
    case 'spine':
      spine(ctx);
      break;
    case 'pelvis':
      pelvis(ctx, k);
      break;
    case 'ribs':
      ribs(ctx, k);
      break;
    case 'skull':
      ctx.scale(SK, SK);
      skull(ctx, k);
      break;
    case 'jaw':
      ctx.scale(SK, SK);
      jaw(ctx);
      break;
    case 'hook':
      hook(ctx);
      break;
    case 'crab':
      crab(ctx, k);
      break;
  }
  ctx.restore();
}

// ------------------------------------------------------------------ standing rig

interface Rig {
  hx: number;
  hy: number;
  lean: number;
  footN: [number, number];
  footF: [number, number];
  armN: number;
  wrist: number;
  reachN: number;
  armF: number;
  reachF: number;
  headX: number;
  headY: number;
  headTilt: number;
  jaw: number;
  sway: number;
  claw: number;
  smear: number;
}

function baseRig(): Rig {
  return {
    hx: 0,
    hy: -14.2,
    lean: 0.24,
    footN: [2.6, 0],
    footF: [-2.2, 0],
    armN: 0.62,
    wrist: 1.38,
    reachN: 10.4,
    armF: 0.25,
    reachF: 10.8,
    headX: 0,
    headY: 0,
    headTilt: 0.05,
    jaw: 0.3,
    sway: 0,
    claw: 0,
    smear: 0,
  };
}

function rig(state: string, p: number, f: number): Rig {
  const r = baseRig();
  if (state === 'idle') {
    r.hy += wave(p) * 0.35;
    r.lean += wave(p) * 0.025;
    r.headY = wave(p, 1, 0.15) * 0.4;
    r.headTilt = 0.05 + wave(p, 1, 0.2) * 0.04;
    r.jaw = 0.26 + (f % 2) * 0.14;
    r.sway = wave(p);
    r.claw = f === 1 ? 1 : 0;
    r.armF = 0.25 + wave(p) * 0.06;
    r.armN = 0.62 + wave(p, 1, 0.3) * 0.04;
  } else if (state === 'walk') {
    // Shambling: the near leg steps, the far one drags its toes.
    const sN = stride(p, 4.6, 3.2);
    const sF = stride(p + 0.5, 3.8, 1);
    r.footN = [sN[0] + 0.8, sN[1]];
    r.footF = [sF[0] - 0.6, sF[1]];
    r.hy = -14.2 - (1 - Math.cos(p * 4 * Math.PI)) * 0.5 + Math.max(0, wave(p)) * 0.6;
    r.lean = 0.32 + wave(p) * 0.06;
    r.headX = wave(p, 1, 0.12) * 0.8;
    r.headY = wave(p, 2, 0.1) * 0.6;
    r.headTilt = 0.08 + wave(p, 1, 0.2) * 0.08;
    r.jaw = 0.3 + wave(p, 2, 0.25) * 0.16;
    r.sway = wave(p, 1, 0.3) * 1.2;
    r.armN = 0.62 - wave(p) * 0.24;
    r.wrist = 1.36 + wave(p) * 0.12;
    r.armF = 0.2 + wave(p) * 0.55;
    r.claw = f % 4 === 1 ? 1 : 0;
  } else if (state === 'attack') {
    const s = swing(p);
    if (p < 0.35) r.armN = 0.62 - s * 2.68;
    else if (p < 0.55) r.armN = 3.3 - ((s + 1) / 2) * 2.15;
    else r.armN = 0.62 + s * 0.53;
    r.wrist = p < 0.35 ? 1.38 + s * 0.98 : p < 0.55 ? 0.4 - ((s + 1) / 2) * 0.15 : 1.38 - s * 1.13;
    r.reachN = 10.4 + Math.max(0, s) * 1;
    r.lean = 0.24 + s * 0.22;
    r.headTilt = 0.05 - s * 0.12;
    r.jaw = 0.3 + Math.abs(s) * 0.5;
    r.footN = [2.6 + Math.max(0, s) * 2.4, 0];
    r.hy = -14.2 + Math.max(0, s) * 0.8;
    r.armF = 0.25 - s * 0.6;
    r.sway = -s * 1.2;
    r.claw = s > 0.3 ? 1 : 0;
    r.smear = p > 0.36 && p < 0.72 ? 1 - Math.abs(p - 0.5) / 0.22 : 0;
  }
  return r;
}

function standing(r: Rig): Skel {
  const c = Math.cos(r.lean);
  const s = Math.sin(r.lean);
  // Torso-local -> world (rotated by lean around the hip).
  const T = (x: number, y: number): [number, number] => [r.hx + x * c - y * s, r.hy + x * s + y * c];
  const ang = (a: [number, number], b: [number, number]) => Math.atan2(b[1] - a[1], b[0] - a[0]);

  const fN: [number, number] = [r.hx + 1.2 + r.footN[0], -1.7 + r.footN[1]];
  const fF: [number, number] = [r.hx - 1 + r.footF[0], -1.7 + r.footF[1]];
  const hipN: [number, number] = [r.hx + 1.2, r.hy];
  const hipF: [number, number] = [r.hx - 1, r.hy - 0.3];
  const kN = ik(hipN[0], hipN[1], fN[0], fN[1], L_FEM, L_TIB, 1);
  const kF = ik(hipF[0], hipF[1], fF[0], fF[1], L_FEM, L_TIB, 1);

  const sp0 = T(-2, -2.6);
  const sp1 = T(-2.4, -8.6);
  const neck = T(0.8, -16.6);
  const skullC = T(5.4 + r.headX, -22.2 + r.headY);

  const sN = T(2.6, -15.2);
  const hN: [number, number] = [sN[0] + Math.sin(r.armN) * r.reachN, sN[1] + Math.cos(r.armN) * r.reachN];
  const eN = ik(sN[0], sN[1], hN[0], hN[1], L_HUM, L_RAD, -1);
  const sF = T(-1.8, -15.6);
  const hF: [number, number] = [sF[0] + Math.sin(r.armF) * r.reachF, sF[1] + Math.cos(r.armF) * r.reachF];
  const eF = ik(sF[0], sF[1], hF[0], hF[1], L_HUM, L_RAD, -1);

  const skR = r.lean * 0.4 + r.headTilt;
  const hc = Math.cos(skR);
  const hs = Math.sin(skR);
  const jawP: [number, number] = [skullC[0] + (-1.2 * hc - 4.6 * hs) * SK, skullC[1] + (-1.2 * hs + 4.6 * hc) * SK];
  // The crab rides on top of the skull like a little hat.
  const crabP: [number, number] = [skullC[0] + (-0.4 * hc + 9.4 * hs) * SK, skullC[1] + (-0.4 * hs - 9.4 * hc) * SK];
  const lift = (y: number) => Math.min(0, y + 1.7) * 0.12;

  return {
    femN: { x: hipN[0], y: hipN[1], r: ang(hipN, kN) },
    tibN: { x: kN[0], y: kN[1], r: ang(kN, fN) },
    footN: { x: fN[0], y: fN[1], r: lift(fN[1]) },
    femF: { x: hipF[0], y: hipF[1], r: ang(hipF, kF) },
    tibF: { x: kF[0], y: kF[1], r: ang(kF, fF) },
    footF: { x: fF[0], y: fF[1], r: lift(fF[1]) },
    spine: { x: sp0[0], y: sp0[1], r: ang(sp0, sp1) },
    pelvis: { x: r.hx, y: r.hy, r: r.lean * 0.6 },
    ribs: { x: neck[0], y: neck[1], r: r.lean },
    skull: { x: skullC[0], y: skullC[1], r: skR },
    jaw: { x: jawP[0], y: jawP[1], r: skR + r.jaw },
    humN: { x: sN[0], y: sN[1], r: ang(sN, eN) },
    radN: { x: eN[0], y: eN[1], r: ang(eN, hN) },
    handN: { x: hN[0], y: hN[1], r: ang(eN, hN) },
    humF: { x: sF[0], y: sF[1], r: ang(sF, eF) },
    radF: { x: eF[0], y: eF[1], r: ang(eF, hF) },
    handF: { x: hF[0], y: hF[1], r: ang(eF, hF) },
    hook: { x: hN[0], y: hN[1], r: -(r.armN + r.wrist) },
    crab: { x: crabP[0], y: crabP[1], r: skR * 0.7 },
  };
}

/** The heap of bones the thrall collapses into (and gets back up from). */
const HEAP: Skel = {
  hook: { x: -12, y: -1.4, r: -Math.PI / 2 - 0.05 },
  footF: { x: -22, y: -1.7, r: -0.1 },
  femF: { x: -18.6, y: -2.4, r: 0.04 },
  tibF: { x: 12.4, y: -5.6, r: 0.62 },
  humF: { x: -9, y: -2, r: -1.95 },
  radF: { x: 13.4, y: -1.6, r: -2.95 },
  handF: { x: -17.6, y: -1.2, r: 3.05 },
  femN: { x: 9.6, y: -1.9, r: -0.08 },
  tibN: { x: -16.4, y: -4, r: 0.36 },
  footN: { x: 18.6, y: -1.7, r: 0.08 },
  spine: { x: -15.4, y: -1.7, r: 0.04 },
  pelvis: { x: -11.4, y: -3.4, r: -0.4 },
  ribs: { x: -8, y: -4.4, r: -1.42 },
  skull: { x: 6.6, y: -8.8, r: -0.24 },
  jaw: { x: -13.4, y: -1.2, r: 0.08 },
  humN: { x: -4.2, y: -1.8, r: -0.55 },
  radN: { x: 4.6, y: -1.6, r: -2.6 },
  handN: { x: 8.4, y: -1.2, r: 0.2 },
  crab: { x: 4, y: -18.8, r: -0.16 },
};

// Death timing per part: [start, end] of the drop.
const DROP: Record<PartName, [number, number]> = {
  hook: [0.1, 0.36],
  footF: [0.16, 0.4],
  tibF: [0.14, 0.42],
  femF: [0.16, 0.46],
  footN: [0.16, 0.4],
  tibN: [0.14, 0.44],
  femN: [0.18, 0.48],
  humF: [0.2, 0.52],
  radF: [0.2, 0.5],
  handF: [0.2, 0.5],
  spine: [0.2, 0.5],
  pelvis: [0.18, 0.48],
  ribs: [0.24, 0.56],
  humN: [0.24, 0.58],
  radN: [0.22, 0.54],
  handN: [0.22, 0.52],
  jaw: [0.26, 0.5],
  skull: [0.3, 0.72],
  crab: [0.3, 0.86],
};

// Reassembly timing per part (cast).
const RISE: Record<PartName, [number, number]> = {
  footF: [0.12, 0.42],
  footN: [0.12, 0.42],
  tibF: [0.14, 0.46],
  tibN: [0.14, 0.46],
  femF: [0.16, 0.5],
  femN: [0.16, 0.5],
  pelvis: [0.18, 0.52],
  spine: [0.2, 0.56],
  ribs: [0.24, 0.62],
  humF: [0.3, 0.68],
  radF: [0.32, 0.7],
  handF: [0.34, 0.72],
  humN: [0.3, 0.68],
  radN: [0.32, 0.7],
  handN: [0.34, 0.72],
  skull: [0.36, 0.84],
  jaw: [0.5, 0.9],
  hook: [0.5, 0.92],
  crab: [0.56, 1],
};

function mixX(a: X, b: X, tx: number, ty: number, tr: number, arcY = 0): X {
  return { x: lerp(a.x, b.x, tx), y: lerp(a.y, b.y, ty) + arcY, r: lerp(a.r, b.r, tr) };
}

// ------------------------------------------------------------------ paint

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p, f } = pose;
  let skel: Skel;
  const k: Look = { glow: 1, sway: 0, claw: 0, t: p };
  let hookFirst = false;
  let smearA = 0;
  let wisp = 0;

  if (state === 'death') {
    // Recoil: jolt back with the jaw flung open, then everything drops.
    const rec = span(p, 0, 0.14);
    const r = baseRig();
    r.lean = 0.24 - rec * 0.3;
    r.headTilt = 0.05 - rec * 0.4;
    r.jaw = 0.3 + rec * 0.7;
    r.armN = 0.7 + rec * 0.8;
    r.armF = 0.25 + rec * 1.1;
    r.hx = -rec * 1.2;
    r.sway = -rec * 2;
    const src = standing(r);
    skel = {} as Skel;
    for (const n of PARTS) {
      const [a, b] = DROP[n];
      const t = span(p, a, b);
      // Bounce on landing for the skull.
      const bounce = n === 'skull' ? -hump(p, 0.72, 0.86) * 2.4 : n === 'crab' ? -hump(p, 0.62, 0.86) * 5 : 0;
      skel[n] = mixX(src[n], HEAP[n], ease(t), easeIn(t), ease(t), bounce);
    }
    hookFirst = p > 0.2;
    k.glow = lerp(1, 0.16, ease(span(p, 0.3, 0.9)));
    k.sway = lerp(-2, 0, span(p, 0.3, 0.9));
    k.claw = p > 0.86 ? 1 : 0;
  } else if (state === 'cast') {
    const dst = standing(rig('idle', 0, 0));
    skel = {} as Skel;
    for (const n of PARTS) {
      const [a, b] = RISE[n];
      const t = ease(span(p, a, b));
      // Rattle before lifting, then fly up in a little arc.
      const rattle = p < a && p > 0.05 ? Math.sin((p * 40 + a * 13) * 2) * 0.35 : 0;
      const arc = -Math.sin(t * Math.PI) * (n === 'skull' ? 9 : n === 'hook' ? 6 : n === 'crab' ? 4 : 3);
      const x = mixX(HEAP[n], dst[n], t, t, t, arc + rattle);
      skel[n] = x;
    }
    hookFirst = p < 0.8;
    // Eyes reignite first, flaring before settling.
    k.glow = p < 0.05 ? 0.16 : lerp(0.16, 1.5, ease(span(p, 0.05, 0.25))) - 0.5 * span(p, 0.7, 1);
    k.sway = wave(p, 1) * 0.6 * (1 - p);
    k.claw = p < 0.15 || (p > 0.5 && p < 0.7) ? 1 : 0;
    wisp = p < 1 ? hump(p, 0.04, 0.96) : 0;
  } else {
    const r = rig(state, p, f);
    skel = standing(r);
    k.sway = r.sway;
    k.claw = r.claw;
    smearA = r.smear;
  }

  const shR = state === 'death' ? lerp(13, 17, span(p, 0.2, 0.6)) : state === 'cast' ? lerp(17, 13, span(p, 0.3, 0.8)) : 13;
  groundShadow(ctx, shR, shR * 0.36);

  // Necromantic wisps pulling the bones together.
  if (wisp > 0) {
    ring(ctx, 0, -1, 10 + p * 10, 3.6 + p * 3.4, GLOW, wisp * 0.6, 1.4);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3 + p * 4;
      const yy = -4 - ((p * 30 + i * 7) % 26);
      puff(ctx, Math.cos(a) * 9, yy, 3.2, GLOW, wisp * 0.32);
    }
  }

  if (hookFirst) drawPart(ctx, 'hook', skel.hook, k);
  if (smearA > 0) {
    const sh = skel.humN;
    smear(ctx, sh.x, sh.y, 26, -2.4, 0.5, smearA * 0.6, tint(GLOW, 0.6));
  }
  for (const n of PARTS) {
    if (n === 'hook' && hookFirst) continue;
    drawPart(ctx, n, skel[n], k);
  }

  // Water dripping off the jaw and kelp.
  if (state === 'idle' || state === 'walk') {
    const j = skel.jaw;
    const tipX = j.x + Math.cos(j.r) * 7;
    const tipY = j.y + Math.sin(j.r) * 7 + 3;
    const fall = ((p * (state === 'walk' ? 2 : 1)) % 1) * 10;
    drip(ctx, tipX, tipY + fall, 0.9);
    const rb = skel.ribs;
    drip(ctx, rb.x + 6.2, rb.y + 12 + ((p + 0.5) % 1) * 9, 0.8);
  } else if (state === 'death') {
    // Splash of drowned water when the bones hit the ground.
    const sp = hump(p, 0.36, 0.7);
    if (sp > 0.02) {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + 0.3 + i * 0.6;
        drip(ctx, Math.cos(a) * (6 + sp * 10), -2 + Math.sin(a) * sp * 9, 0.8 * sp + 0.2);
      }
    }
  }
  // Glint on the hook spike.
  if (state !== 'death' && state !== 'cast') {
    const h = skel.hook;
    spec(ctx, h.x - Math.sin(h.r) * 19.5, h.y + Math.cos(h.r) * 19.5, 0.5, 0.7);
  }
  void rgba;
}

registerSprite('enemy:thrall', {
  w: 104,
  h: 84,
  ax: 50,
  ay: 70,
  frames: { idle: 4, walk: 8, attack: 6, death: 8, cast: 6 },
  fps: { cast: 9 },
  paint,
});
