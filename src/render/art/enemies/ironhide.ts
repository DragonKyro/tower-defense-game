// Ironhide Brute: a hulking, hunched orc bolted into mismatched scrap-iron
// plates — a dented bucket helm with one bent horn, a pot-lid pauldron with
// spikes, a riveted patchwork cuirass streaked with rust — hauling a huge
// iron-banded maul over its shoulder. Medium (heavy) enemy, ~48px tall.
//
//   walk   = slow heavy stomp, maul bouncing on the shoulder
//   attack = heaves the maul overhead and slams it into the ground (dust)
//   death  = staggers, drops to its knees and crashes face-first

import { registerSprite, type Pose } from '../../sprites';
import { blob, circle, ellipse, fade, flat, groundShadow, limb, poly, rrect, smooth, swing, wave, type Ctx } from '../kit';
import { INK, mix, shade, tint } from '../palette';
import { brow, ease, fadeOut, fist, ik, lerp, meanEye, pivot, puff, rivet, smear, span, spec, stride, teeth, tusk } from './_rig1';

const SKIN = '#62903f';
const SKIN_D = '#41652a';
const SKIN_L = '#93bf63';
const SKIN_FAR = shade(SKIN, 0.26);
const IRON = '#7c818d';
const IRON_D = '#4b4f5a';
const IRON_L = '#b9bfca';
const IRON2 = '#8f8478'; // warmer scrap
const COPPER = '#b9753f';
const RUST = '#a2552a';
const CLOTH = '#6b3b2a';
const WOOD = '#7a4a28';

interface Rig {
  hipY: number;
  lean: number;
  legN: [number, number];
  legF: [number, number];
  /** Near hand angle around the shoulder (from down, + forward/up) and reach. */
  arm: number;
  reach: number;
  /** Absolute maul direction (radians, same convention as arm). */
  maul: number;
  twoHand: number;
  armF: number;
  headTilt: number;
  breathe: number;
  jaw: number;
  smear: number;
  impact: number;
  kneel: number;
  dropped: number;
}

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = {
    hipY: -15,
    lean: 0.14,
    legN: [3, 0],
    legF: [-3, 0],
    arm: 0.85,
    reach: 10,
    maul: 4.15,
    twoHand: 0,
    armF: 0.2,
    headTilt: 0,
    breathe: 0,
    jaw: 0.3,
    smear: 0,
    impact: 0,
    kneel: 0,
    dropped: 0,
  };
  if (state === 'idle') {
    r.breathe = wave(p) * 0.8;
    r.hipY += wave(p) * 0.4;
    r.maul = 4.15 + wave(p, 1, 0.2) * 0.04;
    r.armF = 0.2 + wave(p, 1, 0.3) * 0.08;
    r.headTilt = wave(p, 1, 0.1) * 0.03;
    r.jaw = 0.3 + Math.max(0, wave(p)) * 0.25;
  } else if (state === 'walk') {
    const sN = stride(p, 4.6, 3.6);
    const sF = stride(p + 0.5, 4.6, 3.6);
    r.legN = [sN[0] + 1, sN[1]];
    r.legF = [sF[0] - 1, sF[1]];
    // Heavy stomp: drops hard on each footfall.
    const c = Math.cos(p * 4 * Math.PI);
    r.hipY = -15 - (1 - c) * 0.9 + Math.max(0, c) * 0.4;
    r.breathe = -(1 - c) * 0.3;
    r.lean = 0.18 + wave(p, 2) * 0.02;
    r.maul = 4.15 + wave(p, 2) * 0.07;
    r.arm = 0.85 + wave(p, 2) * 0.05;
    r.armF = 0.2 + wave(p) * 0.45;
    r.headTilt = wave(p, 2, 0.1) * 0.05;
  } else if (state === 'attack') {
    const s = swing(p);
    const up = Math.max(0, -s);
    if (p < 0.35) {
      r.arm = lerp(0.85, 3.1, up);
      r.maul = lerp(4.15, 3.55, up);
    } else if (p < 0.55) {
      const t = (s + 1) / 2;
      r.arm = lerp(3.1, 0.95, t);
      r.maul = lerp(3.55, 0.95, t);
    } else {
      const t = 1 - s;
      r.arm = lerp(0.95, 0.85, ease(t));
      r.maul = lerp(0.95, 4.15 - Math.PI * 2 * 0, ease(span(t, 0.3, 1)));
    }
    r.reach = 10 + up * 1.5;
    r.twoHand = 1;
    r.lean = 0.14 - up * 0.22 + Math.max(0, s) * 0.32;
    r.headTilt = -up * 0.1 + Math.max(0, s) * 0.1;
    r.jaw = 0.3 + up * 0.7 + Math.max(0, s) * 0.8;
    r.legN = [4 + Math.max(0, s) * 2.5, 0];
    r.legF = [-3.4, 0];
    r.hipY = -15 + Math.max(0, s) * 2;
    r.smear = p > 0.36 && p < 0.66 ? 1 - Math.abs(p - 0.5) / 0.16 : 0;
    r.impact = p >= 0.5 ? 1 - span(p, 0.5, 1) : 0;
  } else if (state === 'death') {
    r.kneel = ease(span(p, 0.1, 0.4));
    r.dropped = span(p, 0.08, 0.45);
    r.arm = lerp(0.85, 0.3, span(p, 0, 0.3));
    r.armF = lerp(0.2, 0.6, span(p, 0, 0.3));
    r.jaw = 1.2;
    r.headTilt = 0.2;
  }
  return r;
}

/** Huge maul in a local frame: grip at (0, 0), handle along +y, head at +y. */
function maul(ctx: Ctx): void {
  // Handle with chain wraps.
  blob(ctx, rrect(-1.5, -5, 3, 27, 1.4), { fill: WOOD, shade: shade(WOOD, 0.35), light: tint(WOOD, 0.3), lw: 1.3, so: [0.7, 0.4] });
  flat(ctx, circle(0, -5.6, 2.1), IRON, INK, 1);
  for (let i = 0; i < 3; i++) {
    const y = 6 + i * 3;
    flat(ctx, ellipse(0, y, 2.2, 1.2), IRON_D, INK, 0.7);
    flat(ctx, ellipse(-0.4, y - 0.3, 0.8, 0.4), IRON_L, false);
  }
  // Iron-banded block head.
  const head = rrect(-8.5, 19.4, 17, 12.4, 2);
  blob(ctx, head, { fill: IRON, shade: IRON_D, light: IRON_L, lw: 1.6, so: [1.6, 1.8] });
  ctx.save();
  ctx.clip(head);
  flat(ctx, ellipse(-4.6, 28.6, 2.6, 1.8), mix(RUST, IRON, 0.35), false);
  flat(ctx, ellipse(5, 21.2, 2, 1.2), mix(RUST, IRON, 0.5), false);
  ctx.restore();
  // Bands + studs.
  for (const x of [-5.6, 5.6]) {
    blob(ctx, rrect(x - 1.4, 18.6, 2.8, 14, 0.8), { fill: IRON2, shade: shade(IRON2, 0.35), lw: 1, so: [0.5, 0.5] });
    rivet(ctx, x, 21.4, 0.8, IRON_L);
    rivet(ctx, x, 29.6, 0.8, IRON_L);
  }
  // Striking faces.
  flat(ctx, rrect(-9.6, 21, 1.8, 9, 0.8), IRON_D, INK, 1);
  flat(ctx, rrect(7.8, 21, 1.8, 9, 0.8), IRON_D, INK, 1);
  spec(ctx, -2.4, 21.6, 0.7);
}

function boot(ctx: Ctx, x: number, y: number, far: boolean): void {
  const col = far ? shade(IRON, 0.25) : IRON;
  blob(ctx, smooth([x - 3.4, y - 3.6, x + 2, y - 4, x + 6, y - 1.8, x + 6.2, y + 0.9, x - 3.6, y + 1]), { fill: col, shade: IRON_D, light: IRON_L, lw: 1.3, so: [0.8, 0.9] });
  rivet(ctx, x + 2.6, y - 2, 0.6, IRON_L);
}

function leg(ctx: Ctx, hx: number, hy: number, foot: [number, number], far: boolean, kneel: number): void {
  let fx = hx + foot[0];
  let fy = -1.4 + foot[1];
  let [kx, ky] = ik(hx, hy, fx, fy, 7.8, 7.4, 1);
  if (kneel > 0) {
    // Knee drops to the ground, shin folds back.
    kx = lerp(kx, hx + 4, kneel);
    ky = lerp(ky, -1.8, kneel);
    fx = lerp(fx, kx - 7, kneel);
    fy = lerp(fy, -1.4, kneel);
  }
  const col = far ? SKIN_FAR : SKIN;
  limb(ctx, kx, ky, fx, fy, 3, { fill: col, shade: SKIN_D }, 2.6);
  limb(ctx, hx, hy, kx, ky, 3.8, { fill: far ? shade(CLOTH, 0.25) : CLOTH, shade: shade(CLOTH, 0.4) }, 3.3);
  // Iron knee cop.
  blob(ctx, ellipse(kx + 0.6, ky - 0.2, 3, 2.6), { fill: far ? shade(IRON, 0.25) : IRON, shade: IRON_D, light: IRON_L, lw: 1.2, so: [0.7, 0.8] });
  rivet(ctx, kx + 0.6, ky - 0.2, 0.6, IRON_L);
  ctx.save();
  if (kneel > 0) pivot(ctx, fx, fy, -kneel * 0.6);
  boot(ctx, fx, fy + 0.6, far);
  ctx.restore();
}

function head(ctx: Ctx, x: number, y: number, r: Rig, state: string): void {
  // Jaw first (under the helm): wide, with huge tusks.
  const jaw = r.jaw;
  const jw = smooth([x - 5, y + 1, x + 4, y + 2, x + 10.4, y + 3 + jaw * 0.6, x + 10, y + 7.4 + jaw * 1.6, x + 3, y + 9.6 + jaw * 1.4, x - 4.6, y + 7]);
  blob(ctx, jw, { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.5, so: [1.4, 1.6] });
  // Mouth.
  flat(ctx, smooth([x + 2.6, y + 3.4, x + 10.2, y + 3.2, x + 9.6, y + 4.6 + jaw * 2, x + 4, y + 5 + jaw * 2.2]), '#4a1a16', INK, 0.9);
  teeth(ctx, x + 3.6, y + 5 + jaw * 2, x + 9.4, y + 4.4 + jaw * 2, 3, 1, -1);
  tusk(ctx, x + 4.4, y + 5.2 + jaw * 2, 6, 1.6, 0.16, '#efe2c2', 1);
  tusk(ctx, x + 9.2, y + 4.8 + jaw * 2, 7, 1.8, 0.3, '#f6ecd2', 1.1);
  // Nose poking out under the helm.
  blob(ctx, smooth([x + 7.4, y - 0.4, x + 11.8, y + 0.8, x + 11, y + 3, x + 7.6, y + 2.6]), { fill: SKIN, shade: SKIN_D, lw: 1.1, so: [0.5, 0.7] });
  // Bucket helm: dented, riveted, one horn snapped and bent.
  // Far horn: snapped off to a jagged stub.
  blob(ctx, poly([x - 6.6, y - 6.4, x - 9.2, y - 10.4, x - 8.4, y - 11.2, x - 7.6, y - 10.2, x - 6.6, y - 11.6, x - 4.2, y - 8.4]), { fill: '#e8dcb8', shade: '#bfae84', lw: 1.1 });
  const helm = smooth([x - 7.4, y + 2.4, x - 8, y - 6, x - 4, y - 10.4, x + 4.4, y - 10.6, x + 9.4, y - 6.6, x + 10, y - 2.6, x + 9.6, y + 0.4, x + 1, y + 1.4]);
  blob(ctx, helm, { fill: IRON, shade: IRON_D, light: IRON_L, lw: 1.6, so: [1.8, 2] });
  ctx.save();
  ctx.clip(helm);
  // Rust streaks + a big dent.
  flat(ctx, poly([x - 2, y - 11, x - 0.6, y - 11, x - 1.2, y - 4, x - 2.2, y - 5]), mix(RUST, IRON, 0.3), false);
  flat(ctx, ellipse(x + 4.6, y - 8, 2.2, 1.4, 0.3), IRON_D, false);
  flat(ctx, ellipse(x + 4.2, y - 8.6, 1.6, 0.6, 0.3), IRON_L, false);
  ctx.restore();
  // Brim band.
  blob(ctx, smooth([x - 8, y - 2.6, x + 2, y - 2.6, x + 10.6, y - 3.4, x + 10.4, y - 0.6, x + 1, y + 0.4, x - 7.8, y + 0.8]), { fill: IRON2, shade: shade(IRON2, 0.35), lw: 1.2, so: [0.5, 0.6] });
  for (const rx of [-5, -1, 3]) rivet(ctx, x + rx, y - 1.2, 0.65, IRON_L);
  // Eye slit with a mean glare.
  flat(ctx, smooth([x + 3.4, y - 6.4, x + 10, y - 5.6, x + 9.8, y - 3.2, x + 3.6, y - 3.8]), '#1e1412', INK, 0.9);
  if (state !== 'death') {
    meanEye(ctx, x + 7.6, y - 4.6, 1.5, 1.1, { iris: '#ffcf3a', lid: 0.2, tilt: 0.3, lidCol: '#1e1412', look: 0.6, ps: 0.5, lw: 0.6 });
    meanEye(ctx, x + 4.8, y - 4.9, 1.1, 0.9, { iris: '#e8b52c', lid: 0.2, tilt: 0.2, lidCol: '#1e1412', look: 0.6, ps: 0.5, lw: 0.6 });
  } else {
    brow(ctx, x + 4, y - 4.8, x + 9.4, y - 4.2, 0.9, '#5a4a40');
  }
  // Bent horn on the near side.
  const horn = new Path2D();
  horn.moveTo(x - 3, y - 7.6);
  horn.quadraticCurveTo(x - 2.4, y - 14.4, x + 3.4, y - 15);
  horn.lineTo(x + 5.6, y - 12.4);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.6;
  ctx.stroke(horn);
  ctx.strokeStyle = '#efe2c2';
  ctx.lineWidth = 3;
  ctx.stroke(horn);
  blob(ctx, ellipse(x - 3, y - 7.4, 2.4, 1.6), { fill: IRON2, shade: shade(IRON2, 0.35), lw: 1, so: [0.4, 0.5] });
  ctx.strokeStyle = '#c9b68a';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(x - 2.8, y - 11.6);
  ctx.lineTo(x - 1.2, y - 11.4);
  ctx.moveTo(x - 1.2, y - 14);
  ctx.lineTo(x - 0.2, y - 12.8);
  ctx.stroke();
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const r = rig(pose);
  groundShadow(ctx, 18, 6, 0.36);

  // Death: the maul topples away on its own.
  if (state === 'death' && r.dropped > 0) {
    const t = ease(r.dropped);
    ctx.save();
    ctx.translate(lerp(12, 18, t), lerp(-27, -3.5, t));
    ctx.rotate(-lerp(4.15, 4.71, t));
    maul(ctx);
    ctx.restore();
  }

  ctx.save();
  if (state === 'death') {
    // Drop to the knees, then crash forward face-first.
    const fall = ease(span(p, 0.38, 0.7));
    const bounce = Math.sin(span(p, 0.7, 0.86) * Math.PI) * 0.06;
    ctx.translate(fall * 4, r.kneel * 6);
    pivot(ctx, 8, -1, fall * 1.28 - bounce);
  }
  const hy = r.hipY;
  const b = r.breathe;
  const kn = r.kneel;

  // ---------------------------------------------------------- far side
  leg(ctx, -3, hy, r.legF, true, kn);
  ctx.save();
  pivot(ctx, 0, hy, r.lean);
  const fsx = -7.4;
  const fsy = hy - 21 + b * 0.4;
  let fhx = fsx + Math.sin(r.armF) * 12;
  let fhy = fsy + Math.cos(r.armF) * 12;
  if (r.twoHand) {
    // Far hand joins on the handle above the near hand.
    const nsx = 5;
    const nsy = hy - 19;
    const hx0 = nsx + Math.sin(r.arm) * r.reach;
    const hy0 = nsy + Math.cos(r.arm) * r.reach;
    fhx = hx0 + Math.sin(r.maul) * 5;
    fhy = hy0 + Math.cos(r.maul) * 5;
  }
  const [fex, fey] = ik(fsx, fsy, fhx, fhy, 7.2, 7.2, -1);
  limb(ctx, fsx, fsy, fex, fey, 3.6, { fill: SKIN_FAR, shade: SKIN_D });
  limb(ctx, fex, fey, fhx, fhy, 3.4, { fill: shade(IRON, 0.3), shade: IRON_D }, 3);
  if (!r.twoHand) fist(ctx, fhx, fhy + 0.6, 3.2, { fill: SKIN_FAR, shade: SKIN_D });
  ctx.restore();
  leg(ctx, 3, hy, r.legN, false, kn);

  // ---------------------------------------------------------- body
  ctx.save();
  pivot(ctx, 0, hy, r.lean);
  // Loincloth + iron tassets.
  blob(ctx, smooth([-9, hy - 3, 9, hy - 3.4, 9.6, hy + 3, 5, hy + 7, 0, hy + 5, -5, hy + 7, -9.6, hy + 3]), { fill: CLOTH, shade: shade(CLOTH, 0.4), light: tint(CLOTH, 0.25), lw: 1.4 });
  blob(ctx, rrect(-1, hy - 2.6, 7, 8, 1.4), { fill: IRON2, shade: shade(IRON2, 0.35), light: tint(IRON2, 0.35), lw: 1.2, so: [0.7, 0.8] });
  rivet(ctx, 2.5, hy - 0.6, 0.6, IRON_L);

  // Massive hunched torso.
  const tor = smooth([-8.4, hy - 1, -14, hy - 10, -14.4, hy - 22 + b, -6.4, hy - 29.4 + b, 6, hy - 27.8 + b, 13.2, hy - 19.4 + b * 0.6, 14, hy - 9, 9.4, hy - 1, 0, hy + 0.6]);
  blob(ctx, tor, { fill: SKIN, shade: SKIN_D, light: SKIN_L, so: [2.4, 2.6], lw: 1.7 });
  ctx.save();
  ctx.clip(tor);
  // Patchwork cuirass of scrap plates, each riveted on.
  const plates: [number, number, number, number, string, number][] = [
    [-15.4, hy - 19 + b, 14.6, 13.4, IRON2, -0.07],
    [-1.4, hy - 19.4 + b, 15.6, 12, IRON, 0.07],
    [-12, hy - 8.6, 25, 7.6, IRON, 0.02],
    [5.6, hy - 14.6 + b, 5.6, 5, COPPER, 0.2],
  ];
  for (const [x, y, w, h, col, rot] of plates) {
    ctx.save();
    pivot(ctx, x + w / 2, y + h / 2, rot);
    const pl = rrect(x, y, w, h, 1.6);
    blob(ctx, pl, { fill: col, shade: shade(col, 0.38), light: tint(col, 0.38), lw: 1.2, so: [1, 1.2] });
    rivet(ctx, x + 1.8, y + 1.8, 0.65, tint(col, 0.4));
    rivet(ctx, x + w - 1.8, y + 1.8, 0.65, tint(col, 0.4));
    rivet(ctx, x + w - 1.8, y + h - 1.8, 0.65, tint(col, 0.4));
    ctx.restore();
  }
  // Rust drips under the rivets.
  ctx.strokeStyle = mix(RUST, IRON, 0.2);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(10.6, hy - 20 + b);
  ctx.lineTo(10.4, hy - 16 + b);
  ctx.moveTo(-1.4, hy - 9);
  ctx.lineTo(-1.6, hy - 5.4);
  ctx.stroke();
  ctx.restore();
  // Bare green belly bulging under the plates.
  blob(ctx, smooth([0, hy - 2, 6, hy - 4.6, 11.4, hy - 3.4, 11, hy + 0.4, 4, hy + 1]), { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.2, so: [0.6, 0.8] });
  // Big belt with a skull-ish buckle.
  blob(ctx, smooth([-9.4, hy - 4.6, 0, hy - 3.4, 10.6, hy - 5, 10.8, hy - 1.6, 0, hy - 0.4, -9.6, hy - 1.4]), { fill: '#4a2e1c', shade: '#2e1c10', lw: 1.2, so: [0.5, 0.6] });
  blob(ctx, rrect(4, hy - 5.8, 5, 5, 1.2), { fill: IRON, shade: IRON_D, light: IRON_L, lw: 1, so: [0.5, 0.6] });
  flat(ctx, circle(5.6, hy - 3.8, 0.6), INK, false);
  flat(ctx, circle(7.4, hy - 3.8, 0.6), INK, false);

  // ---------------------------------------------------------- near arm + maul
  const sx = 4;
  const sy = hy - 19 + b * 0.5;
  const hxN = sx + Math.sin(r.arm) * r.reach;
  const hyN = sy + Math.cos(r.arm) * r.reach;
  const [ex, ey] = ik(sx, sy, hxN, hyN, 7, 7, -1);
  if (r.smear > 0) smear(ctx, sx, sy, 30, -2.2, 0.9, r.smear * 0.7, '#fff6dc', 3.2);
  if (state !== 'death') {
    ctx.save();
    ctx.translate(hxN, hyN);
    ctx.rotate(-r.maul);
    maul(ctx);
    ctx.restore();
  }
  limb(ctx, sx, sy, ex, ey, 4, { fill: SKIN, shade: SKIN_D });
  // Iron vambrace on the forearm.
  limb(ctx, ex, ey, hxN, hyN, 3.6, { fill: IRON, shade: IRON_D, light: IRON_L }, 3.2);
  rivet(ctx, (ex + hxN) / 2, (ey + hyN) / 2, 0.7, IRON_L);
  fist(ctx, hxN, hyN, 3.4, { fill: SKIN, shade: SKIN_D }, -r.arm + 0.5);
  // Pot-lid pauldron with spikes.
  for (const [a, l] of [
    [-2.4, 6],
    [-1.6, 6.8],
    [-0.9, 5.4],
  ] as [number, number][]) {
    const tx = sx + Math.cos(a) * (l + 1);
    const ty = sy - 2 + Math.sin(a) * (l + 1);
    blob(ctx, poly([sx + Math.cos(a - 0.3) * 4.4, sy - 2 + Math.sin(a - 0.3) * 4.4, tx, ty, sx + Math.cos(a + 0.3) * 4.4, sy - 2 + Math.sin(a + 0.3) * 4.4]), { fill: IRON_L, shade: IRON, light: false, lw: 1, so: [0.5, 0.5] });
  }
  const pauldron = smooth([sx - 6, sy + 0.6, sx - 4.6, sy - 4.4, sx + 1, sy - 6, sx + 5.6, sy - 3.4, sx + 5.4, sy + 0.4, sx, sy - 0.6]);
  blob(ctx, pauldron, { fill: IRON, shade: IRON_D, light: IRON_L, lw: 1.5, so: [1.2, 1.4] });
  ctx.save();
  ctx.clip(pauldron);
  flat(ctx, ellipse(sx - 3.6, sy - 0.6, 2, 1.2, -0.2), mix(RUST, IRON, 0.35), false);
  ctx.restore();
  rivet(ctx, sx - 2.6, sy - 2.6, 0.8, IRON_L);
  rivet(ctx, sx + 2.6, sy - 3, 0.8, IRON_L);

  // Head sunk low between the shoulders.
  ctx.save();
  const hx = 10.4;
  const hdy = hy - 24.6 + b * 0.6;
  pivot(ctx, hx - 2, hdy + 6, r.headTilt);
  ctx.translate(hx, hdy);
  ctx.scale(1.16, 1.16);
  head(ctx, 0, 0, r, state);
  ctx.restore();


  ctx.restore();
  ctx.restore();

  // Ground impact: dust burst + cracks where the maul lands.
  if (r.impact > 0) {
    const t = 1 - r.impact;
    const ix = 30;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.globalAlpha = r.impact;
    ctx.beginPath();
    ctx.moveTo(ix - 6, 0.6);
    ctx.lineTo(ix - 2, -0.4);
    ctx.lineTo(ix + 1, 1.2);
    ctx.moveTo(ix + 2, 0);
    ctx.lineTo(ix + 7, 1);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI + (i / 4) * Math.PI;
      puff(ctx, ix + Math.cos(a) * (4 + t * 10), -2 + Math.sin(a) * (2 + t * 6), 3 + t * 3, '#d8c49a', 0.75 * r.impact);
    }
  }

  if (state === 'death') {
    if (p > 0.66) {
      const t = span(p, 0.66, 1);
      for (let i = 0; i < 4; i++) puff(ctx, 12 + i * 7, -2 - t * 4, 3 + t * 4, '#cdb98e', 0.6 * (1 - t));
    }
    fadeOut(ctx, fade(p, 0.62));
  }
}

registerSprite('enemy:ironhide', {
  w: 134,
  h: 96,
  ax: 58,
  ay: 80,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  fps: { walk: 10 },
  paint,
});
