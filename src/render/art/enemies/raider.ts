// Orc Raider: a broad, hunched greenskin in patched hide armour with a fur
// mantle, red war-paint, a black topknot, jutting tusks and a notched rusty
// cleaver. Medium enemy, ~44px to the top of the topknot. Faces right.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, fade, flat, groundShadow, limb, poly, smooth, swing, wave, type Ctx } from '../kit';
import { C, INK, mix, shade, tint } from '../palette';
import { brow, curve, ease, fadeOut, fist, ik, meanEye, pivot, rivet, smear, span, spec, stitches, stride, teeth, tufted, tusk } from './_rig1';

const SKIN = '#74a34a';
const SKIN_D = '#4b6e31';
const SKIN_L = '#a6cf6e';
const SKIN_FAR = shade(SKIN, 0.24);
const HIDE = '#b07a45';
const HIDE_D = '#7a4c26';
const HIDE_L = '#d6a56a';
const LEATHER = '#8a5a34';
const FUR = '#9a8068';
const FUR_D = '#62493a';
const PAINT = '#d8463a';
const BLADE = '#b3b9bf';
const BLADE_D = '#6f757e';
const RUST = '#b0602a';

interface Rig {
  hipY: number;
  lean: number;
  legN: [number, number];
  legF: [number, number];
  /** Near (cleaver) arm angle from straight down; + rotates forward then up. */
  armN: number;
  /** Extra blade rotation from the forearm (wrist cock). */
  wrist: number;
  reach: number;
  armF: number;
  headTilt: number;
  breathe: number;
  jaw: number;
  lid: number;
  knot: number;
  smear: number;
  /** Death: cleaver flown out of the hand. */
  dropped: boolean;
}

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = {
    hipY: -13,
    lean: 0.1,
    legN: [2.4, 0],
    legF: [-2.6, 0],
    armN: 0.7,
    wrist: 1.25,
    reach: 10.6,
    armF: 0.25,
    headTilt: 0,
    breathe: 0,
    jaw: 0.15,
    lid: 0.4,
    knot: 0,
    smear: 0,
    dropped: false,
  };
  if (state === 'idle') {
    r.breathe = wave(p) * 0.65;
    r.hipY += wave(p) * 0.3;
    r.armN = 0.7 + wave(p) * 0.06;
    r.wrist = 1.25 + wave(p, 1, 0.25) * 0.12;
    r.headTilt = wave(p, 1, 0.2) * 0.035;
    r.knot = wave(p, 1, 0.1) * 0.7;
    r.lid = pose.f === 3 ? 0.92 : 0.4;
  } else if (state === 'walk') {
    const sN = stride(p, 4.4, 3.2);
    const sF = stride(p + 0.5, 4.4, 3.2);
    r.legN = [sN[0] + 0.8, sN[1]];
    r.legF = [sF[0] - 0.8, sF[1]];
    // Hip rides highest on the passing pose (twice per loop).
    r.hipY = -13 - (1 - Math.cos(p * 4 * Math.PI)) * 0.75;
    r.breathe = -(1 - Math.cos(p * 4 * Math.PI)) * 0.25;
    r.lean = 0.17;
    r.armN = 0.75 - wave(p) * 0.4;
    r.wrist = 1.2 + wave(p) * 0.2;
    r.armF = 0.25 + wave(p) * 0.55;
    r.headTilt = wave(p, 2) * 0.04;
    r.knot = -wave(p, 2) * 1.2 - 0.6;
  } else if (state === 'attack') {
    const s = swing(p);
    // Wind up: cleaver hauled up behind the head; then a big chop in front.
    if (p < 0.35) r.armN = 0.7 - s * 2.8;
    else if (p < 0.55) r.armN = 3.5 - ((s + 1) / 2) * 2.4;
    else r.armN = 0.7 + s * 0.4;
    r.wrist = p < 0.35 ? 1.25 + s * 0.85 : p < 0.55 ? 0.4 + ((s + 1) / 2) * 0.1 : 1.25 - s * 0.75;
    r.reach = 10.6 + Math.max(0, s) * 1.2;
    r.lean = 0.1 + s * 0.22;
    r.armF = 0.25 - s * 0.7;
    r.headTilt = -s * 0.08;
    r.jaw = Math.max(0, -s) * 0.7 + Math.max(0, s) * 1;
    r.lid = s < 0 ? 0.25 : 0.5;
    r.legN = [2.8 + Math.max(0, s) * 1.8, 0];
    r.hipY = -13 + Math.max(0, s) * 1;
    r.knot = -s * 1.6;
    r.smear = p > 0.36 && p < 0.72 ? 1 - Math.abs(p - 0.5) / 0.22 : 0;
  } else if (state === 'death') {
    const k = span(p, 0, 0.3);
    r.armN = 0.7 + k * 1.2;
    r.armF = 0.25 + k * 1.4;
    r.headTilt = -k * 0.25;
    r.jaw = 1.1;
    r.lid = p > 0.3 ? 1 : 0.05;
    r.knot = 2;
    r.dropped = p > 0.12;
  }
  return r;
}

function boot(ctx: Ctx, x: number, y: number, far: boolean): void {
  const hide = far ? shade(HIDE_D, 0.25) : HIDE_D;
  blob(ctx, smooth([x - 2.8, y - 2.6, x + 1.4, y - 3, x + 5, y - 1.3, x + 5.2, y + 0.9, x - 3, y + 1]), { fill: hide, shade: shade(hide, 0.35), lw: 1.3 });
  const cuff = tufted([x - 3.2, y - 4.8, x + 2.4, y - 5, x + 2.6, y - 2.2, x - 3.2, y - 2], 0.9, 2, far ? 7 : 3);
  blob(ctx, cuff, { fill: far ? shade(FUR, 0.25) : FUR, shade: FUR_D, lw: 1.1, so: [0.6, 0.8] });
}

function leg(ctx: Ctx, hx: number, hy: number, foot: [number, number], far: boolean): void {
  const fx = hx + foot[0];
  const fy = -1.4 + foot[1];
  const [kx, ky] = ik(hx, hy, fx, fy, 6.8, 6.6, 1);
  const col = far ? SKIN_FAR : SKIN;
  limb(ctx, kx, ky, fx, fy, 2.4, { fill: col, shade: SKIN_D }, 2.1);
  limb(ctx, hx, hy, kx, ky, 3, { fill: far ? shade(HIDE, 0.25) : HIDE, shade: HIDE_D }, 2.7);
  boot(ctx, fx, fy + 0.6, far);
}

/** Cleaver in a local frame: grip at (0, 0), blade along +y, edge on -x. */
function cleaver(ctx: Ctx): void {
  flat(ctx, capsule(0, -3.6, 0, 3.6, 1.2), C.woodShade, INK, 1);
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = -2.4; i <= 2.4; i += 1.5) {
    ctx.moveTo(-1.1, i);
    ctx.lineTo(1.1, i + 0.9);
  }
  ctx.stroke();
  flat(ctx, circle(0, -3.8, 1.5), C.iron, INK, 0.8);
  const b = poly([1.6, 2.6, 2.4, 17.2, -0.4, 19.6, -8.6, 18.4, -9.2, 13.2, -8.1, 12.4, -9, 10.2, -8.4, 6.4, -7.2, 5.4, -7.8, 3.8, -5.4, 2.2]);
  blob(ctx, b, { fill: BLADE, shade: BLADE_D, light: '#eef1f3', lw: 1.4, so: [-1.4, 1.4], lo: [1, -0.8] });
  ctx.save();
  ctx.clip(b);
  // Dark spine band with rust creeping out of it.
  flat(ctx, poly([3, 2, 3, 20, 0, 20, -0.4, 2]), mix(BLADE_D, BLADE, 0.35), false);
  flat(ctx, ellipse(0.4, 9.5, 1.6, 2.6), RUST, false);
  flat(ctx, ellipse(-0.6, 15.4, 1.2, 1.4), mix(RUST, BLADE_D, 0.3), false);
  flat(ctx, circle(-2.4, 6.2, 0.6), RUST, false);
  // Honed edge.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-7, 4.2);
  ctx.lineTo(-7.7, 6.8);
  ctx.lineTo(-8, 10);
  ctx.moveTo(-8.2, 13.2);
  ctx.lineTo(-7.8, 17.6);
  ctx.stroke();
  ctx.restore();
  flat(ctx, circle(-1.6, 16, 1.2), '#3a2a24', INK, 0.7);
  rivet(ctx, 0.4, 4.4, 0.75, C.iron);
  rivet(ctx, 0.6, 7.8, 0.75, C.iron);
}

function head(ctx: Ctx, x: number, y: number, r: Rig, pose: Pose): void {
  const kt = r.knot;
  // Topknot with a swinging tail.
  blob(ctx, smooth([x - 2, y - 9, x - 6, y - 14, x - 11 - kt, y - 13.6 + kt * 0.6, x - 14.6 - kt * 1.2, y - 9 + kt, x - 9, y - 10.8, x - 5.5, y - 7]), { fill: '#2f2622', shade: '#1c1512', light: '#5e4c40', lw: 1.2 });
  blob(ctx, ellipse(x - 2.4, y - 10.2, 3, 2.5), { fill: '#2f2622', shade: '#1c1512', light: '#5e4c40', lw: 1.2 });
  flat(ctx, capsule(x - 5, y - 11, x - 4.2, y - 8.8, 1.1), C.bronze, INK, 0.8);

  // Far ear peeks behind the skull.
  blob(ctx, smooth([x - 4, y - 5, x - 10, y - 9, x - 6.5, y - 2.5]), { fill: SKIN_FAR, shade: SKIN_D, lw: 1.1 });

  // Skull + big jutting jaw.
  const hp = smooth([x - 1, y - 8.8, x - 7, y - 6.4, x - 8.2, y + 0.6, x - 5.8, y + 6.4, x + 2.4, y + 9, x + 10.2, y + 7, x + 11, y + 2, x + 9.2, y - 2.6, x + 7.8, y - 6.6, x + 3.6, y - 9.2]);
  blob(ctx, hp, { fill: SKIN, shade: SKIN_D, light: SKIN_L, so: [2.2, 2.6], lw: 1.6 });
  ctx.save();
  ctx.clip(hp);
  // Red war-paint band across the eyes, ragged at the back.
  ctx.fillStyle = PAINT;
  ctx.beginPath();
  ctx.moveTo(x - 9, y - 4.8);
  ctx.lineTo(x + 12, y - 4.6);
  ctx.lineTo(x + 12, y - 0.8);
  ctx.lineTo(x + 3, y - 0.2);
  ctx.lineTo(x - 1, y - 1.6);
  ctx.lineTo(x - 3.4, y - 0.4);
  ctx.lineTo(x - 5.4, y - 2);
  ctx.lineTo(x - 9, y - 1.2);
  ctx.closePath();
  ctx.fill();
  flat(ctx, ellipse(x + 4, y + 10, 7.4, 3.4), SKIN_D, false);
  ctx.restore();

  // Near ear: pointy and swept back, with a bronze ring.
  blob(ctx, smooth([x - 4.6, y - 2.8, x - 13.4, y - 6.6, x - 12, y - 3.6, x - 5.6, y + 2.4]), { fill: SKIN, shade: SKIN_D, lw: 1.2 });
  flat(ctx, smooth([x - 6, y - 1.6, x - 11.2, y - 4.6, x - 6.6, y + 0.6]), '#5c8a3c', false);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x - 10, y - 2.6, 1.3, 0.2, 5.6);
  ctx.stroke();

  // Heavy brow ridge.
  blob(ctx, smooth([x + 0.4, y - 6.4, x + 6, y - 7.4, x + 9.8, y - 4.6, x + 6.6, y - 3.6, x + 1.6, y - 3.8]), { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.1, so: [0.5, 0.9] });

  // Small, mean amber eyes.
  meanEye(ctx, x + 5.8, y - 2.4, 2, 1.8, { iris: '#ffd23f', lid: r.lid, tilt: 0.42, lidCol: PAINT, look: 0.6, ps: 0.45, lw: 0.9 });
  meanEye(ctx, x + 1.2, y - 2.6, 1.5, 1.6, { iris: '#f0bf2c', lid: r.lid + 0.05, tilt: 0.3, lidCol: PAINT, look: 0.7, ps: 0.48, lw: 0.8 });
  if (pose.state !== 'death') brow(ctx, x - 0.8, y - 5.6, x + 9, y - 3.6, 1.8);

  // Broad flat nose.
  blob(ctx, smooth([x + 7.6, y - 2.8, x + 11.8, y - 0.6, x + 11.4, y + 1.6, x + 7.6, y + 1.4]), { fill: SKIN, shade: SKIN_D, lw: 1.1, so: [0.6, 0.8] });
  flat(ctx, ellipse(x + 10.2, y + 0.9, 0.8, 0.5), '#2f4a20', false);

  // Underbite mouth.
  const jaw = r.jaw;
  const mouth = smooth([x + 2, y + 2.6, x + 6, y + 2.6 - jaw * 0.2, x + 10.6, y + 2.4, x + 10, y + 3.6 + jaw * 2.4, x + 5, y + 4.8 + jaw * 2.6, x + 2.4, y + 3.8 + jaw * 1.2]);
  flat(ctx, mouth, '#5a1e1a', INK, 1);
  if (jaw > 0.3) teeth(ctx, x + 3, y + 2.6, x + 10, y + 2.6, 4, 1.1, 1, '#fff4d6');
  teeth(ctx, x + 3.4, y + 4.4 + jaw * 2.2, x + 9.4, y + 3.6 + jaw * 2, 3, 1.1, -1, '#fff4d6');
  tusk(ctx, x + 3.4, y + 4.6 + jaw * 2, 4.6, 1.15, 0.12, '#efe2c2', 0.9);
  tusk(ctx, x + 8.8, y + 4 + jaw * 1.8, 5.8, 1.4, 0.25, '#f6ecd2', 1);
  // Stitched scar on the cheek.
  ctx.strokeStyle = SKIN_D;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - 2.4, y + 1.8);
  ctx.lineTo(x + 0.8, y + 5.6);
  ctx.stroke();
  stitches(ctx, [x - 2.4, y + 1.8, x - 1.2, y + 3.2, x - 0.2, y + 4.4, x + 0.8, y + 5.6], '#e9d9b0', 0.5, 0.8);
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const r = rig(pose);

  groundShadow(ctx, 15, 5);

  if (r.dropped) {
    // The cleaver flies out of the hand and thunks into the ground in front.
    const t = span(p, 0.12, 0.42);
    const cx = 10 + t * 9;
    const cy = -22 + t * 17.6 - Math.sin(t * Math.PI) * 9;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 1 - t * 0.5);
    ctx.rotate(-2.2 - ease(t) * 5.65);
    cleaver(ctx);
    ctx.restore();
  }

  ctx.save();
  if (state === 'death') {
    // Recoil back a step, then topple backward onto the ground with a bounce.
    const rec = span(p, 0, 0.2);
    const fall = ease(span(p, 0.12, 0.62));
    const bounce = Math.sin(span(p, 0.62, 0.82) * Math.PI) * 0.07;
    ctx.translate(-rec * 2 - fall * 4, 0);
    pivot(ctx, -4, 0, -(fall * 1.42 - bounce));
  }

  const hy = r.hipY;
  const b = r.breathe;
  // ---------------------------------------------------------- far side
  leg(ctx, -2.4, hy, r.legF, true);
  ctx.save();
  pivot(ctx, 0, hy, r.lean);
  const fsx = -6;
  const fsy = hy - 16 + b * 0.4;
  const fhx = fsx + Math.sin(r.armF) * 11;
  const fhy = fsy + Math.cos(r.armF) * 11;
  const [fex, fey] = ik(fsx, fsy, fhx, fhy, 6.4, 6.2, -1);
  limb(ctx, fsx, fsy, fex, fey, 3, { fill: SKIN_FAR, shade: SKIN_D });
  limb(ctx, fex, fey, fhx, fhy, 2.7, { fill: shade(HIDE, 0.3), shade: HIDE_D }, 2.5);
  fist(ctx, fhx, fhy + 0.6, 2.8, { fill: SKIN_FAR, shade: SKIN_D });
  ctx.restore();
  leg(ctx, 2.4, hy, r.legN, false);

  // ---------------------------------------------------------- body
  ctx.save();
  pivot(ctx, 0, hy, r.lean);

  // Hide kilt with a ragged hem and dark spots.
  const kilt = smooth([-8, hy - 3, 7.8, hy - 3.4, 9, hy + 2.4, 6.8, hy + 6, 4, hy + 4.2, 1.4, hy + 6.8, -1.4, hy + 4.8, -4.4, hy + 6.6, -7.4, hy + 4.4, -9, hy + 1]);
  blob(ctx, kilt, { fill: HIDE, shade: HIDE_D, light: HIDE_L, lw: 1.4 });
  ctx.save();
  ctx.clip(kilt);
  flat(ctx, ellipse(-3.6, hy + 2, 1.6, 1.1), HIDE_D, false);
  flat(ctx, ellipse(3.6, hy + 0.6, 1.3, 0.9), HIDE_D, false);
  flat(ctx, ellipse(0.4, hy + 4.4, 1.1, 0.8), HIDE_D, false);
  ctx.restore();

  // Fur mantle hump behind the shoulders.
  const mantleBack = tufted([-12.4, hy - 13 + b, -11, hy - 21 + b, -4, hy - 24.6 + b, 2, hy - 23.4 + b, 0, hy - 17 + b, -6, hy - 13.6 + b], 1.5, 2, 5);
  blob(ctx, mantleBack, { fill: FUR, shade: FUR_D, light: tint(FUR, 0.35), lw: 1.3, so: [1, 1.4] });

  // Barrel torso: hunched back, deep green chest.
  const tor = smooth([-6.8, hy - 1, -10.6, hy - 9, -10.4, hy - 17.6 + b, -2, hy - 22.4 + b, 8, hy - 20.4 + b, 12.6, hy - 13 + b * 0.6, 11.4, hy - 5.6, 7.4, hy - 0.6, 0, hy + 0.4]);
  blob(ctx, tor, { fill: SKIN, shade: SKIN_D, light: SKIN_L, so: [2.4, 2.4], lw: 1.6 });
  ctx.save();
  ctx.clip(tor);
  curve(ctx, 3.4, hy - 13 + b, 7.4, hy - 11 + b, 10.6, hy - 12.6 + b, SKIN_D, 0.9);
  // Hide belly-wrap, stitched from two patches.
  const wrap = smooth([-12, hy - 10.6, 2, hy - 9.4, 12, hy - 8.4, 12, hy + 1, -12, hy + 1]);
  blob(ctx, wrap, { fill: LEATHER, shade: shade(LEATHER, 0.35), light: tint(LEATHER, 0.3), lw: 1.3 });
  stitches(ctx, [-3, hy - 9.8, -2.6, hy - 6.6, -2.4, hy - 3.4, -2.6, hy - 0.4], '#f3e2b6', 0.55, 0.9);
  flat(ctx, poly([3.6, hy - 8, 8.4, hy - 7.6, 8, hy - 4.6, 4, hy - 5]), mix(HIDE, '#d9aa6c', 0.55), INK, 0.7);
  ctx.restore();
  // Cross strap with a bone toggle.
  const strap = new Path2D();
  strap.moveTo(-6, hy - 19.4 + b);
  strap.quadraticCurveTo(3, hy - 14, 9.8, hy - 8.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.stroke(strap);
  ctx.strokeStyle = HIDE_D;
  ctx.lineWidth = 2.3;
  ctx.stroke(strap);
  blob(ctx, capsule(2.4, hy - 15.4 + b, 5.4, hy - 13 + b, 1.05), { fill: '#efe2c2', shade: '#c9b68a', lw: 0.8 });
  // Belt with an iron buckle.
  blob(ctx, smooth([-8.4, hy - 3.8, 0, hy - 2.8, 9, hy - 4.2, 9.2, hy - 1, 0, hy + 0.4, -8.6, hy - 0.8]), { fill: '#5e3b21', shade: '#3e2614', lw: 1.2 });
  const buckle = new Path2D();
  buckle.roundRect(4.4, hy - 4.6, 4, 3.8, 0.9);
  blob(ctx, buckle, { fill: C.iron, shade: C.ironShade, lw: 0.9 });
  flat(ctx, ellipse(6.4, hy - 2.7, 0.9, 0.8), '#3a2c24', false);
  spec(ctx, 5.3, hy - 3.8, 0.4);

  // Head sits low and forward between the hunched shoulders.
  ctx.save();
  const hx = 7.4;
  const hdy = hy - 24 + b * 0.6;
  pivot(ctx, hx - 3, hdy + 6, r.headTilt);
  ctx.translate(hx, hdy);
  ctx.scale(1.16, 1.16);
  head(ctx, 0, 0, r, pose);
  ctx.restore();

  // ---------------------------------------------------------- near arm + cleaver
  const sx = 4;
  const sy = hy - 16 + b * 0.5;
  const reach = r.reach;
  const hxN = sx + Math.sin(r.armN) * reach;
  const hyN = sy + Math.cos(r.armN) * reach;
  const [ex, ey] = ik(sx, sy, hxN, hyN, 6.6, 6.4, -1);
  if (r.smear > 0) smear(ctx, sx, sy, reach + 15, -2.3, 0.6, r.smear * 0.75);
  if (!r.dropped) {
    ctx.save();
    ctx.translate(hxN, hyN);
    ctx.rotate(-(r.armN + r.wrist));
    cleaver(ctx);
    ctx.restore();
  }
  limb(ctx, sx, sy, ex, ey, 3.5, { fill: SKIN, shade: SKIN_D });
  limb(ctx, ex, ey, hxN, hyN, 3.1, { fill: HIDE, shade: HIDE_D }, 2.7);
  flat(ctx, circle((ex + hxN) / 2, (ey + hyN) / 2, 0.75), C.bronze, INK, 0.5);
  // Layered hide pauldron: two stitched plates under a fur trim, bone spike.
  blob(ctx, smooth([sx - 3.4, sy - 4.4, sx - 4.6, sy - 11, sx - 0.4, sy - 4.8]), { fill: '#f1e6c8', shade: '#c9b68a', lw: 1 });
  const pl2 = smooth([sx - 5.6, sy + 1, sx - 4.2, sy - 2, sx + 2, sy - 1.6, sx + 6.4, sy + 1.6, sx + 5.6, sy + 4.6, sx - 0.4, sy + 4.6]);
  blob(ctx, pl2, { fill: LEATHER, shade: shade(LEATHER, 0.35), light: tint(LEATHER, 0.3), lw: 1.2 });
  const pl1 = smooth([sx - 6, sy - 1, sx - 4.6, sy - 5.4, sx + 1, sy - 6.6, sx + 5.4, sy - 3.8, sx + 6.4, sy, sx + 0.4, sy + 1.2]);
  blob(ctx, pl1, { fill: HIDE, shade: HIDE_D, light: HIDE_L, lw: 1.3 });
  stitches(ctx, [sx - 5, sy - 1.6, sx - 1.6, sy - 0.6, sx + 2, sy - 0.6, sx + 5.4, sy - 1.2], HIDE_D, 0.6, 0.7);
  rivet(ctx, sx + 3.6, sy - 3.6, 0.8, C.bronze);
  rivet(ctx, sx + 3.6, sy + 2.8, 0.7, C.bronze);
  fist(ctx, hxN, hyN, 3, { fill: SKIN, shade: SKIN_D }, -r.armN + 0.4);

  ctx.restore();
  ctx.restore();
  if (state === 'death') fadeOut(ctx, fade(p, 0.6));
}

registerSprite('enemy:raider', {
  w: 108,
  h: 80,
  ax: 58,
  ay: 64,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  paint,
});
