// Moss Troll: a huge hunched fen troll with a mossy hump sprouting toadstools
// (one of them faintly glowing), knuckle-dragging arms, stumpy legs, a small
// low head with a bulbous nose and a jutting underbite, a bark-and-reed
// loincloth and a log club. Large enemy, ~58px to the top of the hump before
// def.scale (1.25). Faces right.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, fade, flat, glow, groundShadow, limb, smooth, swing, wave, type Ctx } from '../kit';
import { INK, mix, shade } from '../palette';
import { brow, curve, cord, ease, ik, meanEye, pivot, puff, smear, span, spec, stride, teeth, tufted, tusk } from './_rig1';

const SKIN = '#7f9f86';
const SKIN_D = '#55715f';
const SKIN_L = '#b3ccab';
const SKIN_FAR = shade(SKIN, 0.24);
const BELLY = '#a9bf96';
const WART = '#62806b';
const MOSS = '#5d8f3c';
const MOSS_D = '#3c6427';
const MOSS_L = '#9cc95a';
const BARK = '#7a5a3a';
const BARK_D = '#4f3622';
const BARK_L = '#a27a50';
const WOOD_END = '#d6a866';
const CAP = '#d4563a';
const CAP_D = '#9a3424';
const STEM = '#efe2c2';
const LUME = '#7ff0c0';
const NAIL = '#e8dcb8';

interface Rig {
  hipY: number;
  lean: number;
  legN: [number, number];
  legF: [number, number];
  /** Near (club) arm: angle from straight down, + swings forward/up. */
  armN: number;
  reachN: number;
  /** Club direction (same convention as the arm). */
  club: number;
  /** Far arm knuckle target (relative x, lift). */
  knuckle: [number, number];
  breathe: number;
  headTilt: number;
  jaw: number;
  lid: number;
  smear: number;
  lume: number;
  dropped: boolean;
}

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = {
    hipY: -15,
    lean: 0.12,
    legN: [3, 0],
    legF: [-3.2, 0],
    armN: 0.24,
    reachN: 17.4,
    club: 3.78,
    knuckle: [19, 0],
    breathe: 0,
    headTilt: 0,
    jaw: 0.2,
    lid: 0.35,
    smear: 0,
    lume: 0.5 + wave(p) * 0.2,
    dropped: false,
  };
  if (state === 'idle') {
    r.breathe = wave(p) * 0.9;
    r.hipY += wave(p) * 0.4;
    r.club = 3.78 + wave(p) * 0.04;
    r.armN = 0.24 + wave(p) * 0.04;
    r.headTilt = wave(p, 1, 0.25) * 0.04;
    r.jaw = 0.25 + Math.max(0, wave(p, 1, 0.5)) * 0.35;
    r.lid = pose.f === 2 ? 0.95 : 0.35;
    r.knuckle = [19, 0];
  } else if (state === 'walk') {
    const sN = stride(p, 4, 3);
    const sF = stride(p + 0.5, 4, 3);
    r.legN = [sN[0] + 1, sN[1]];
    r.legF = [sF[0] - 1, sF[1]];
    const pass = (1 - Math.cos(p * 4 * Math.PI)) / 2;
    r.hipY = -15 - pass * 1.2;
    r.breathe = -pass * 0.4;
    r.lean = 0.16 + wave(p, 2, 0.1) * 0.03;
    r.armN = 0.24 - wave(p) * 0.1;
    r.club = 3.78 - wave(p) * 0.08;
    r.headTilt = wave(p, 2, 0.15) * 0.05;
    // Far knuckles swing with the near leg (counter to the far leg).
    const k = stride(p + 0.05, 5, 2.4);
    r.knuckle = [k[0] + 18, k[1]];
  } else if (state === 'attack') {
    const s = swing(p);
    if (p < 0.35) {
      r.armN = 0.24 - s * 2.3;
      r.club = 3.78 - s * 0.4;
      r.reachN = 17.4 - s * 2;
    } else if (p < 0.55) {
      const t = (s + 1) / 2;
      r.armN = 2.54 - t * 1.64;
      r.club = 4.18 - t * 3.18;
      r.reachN = 19.4 + t * 2.6;
    } else {
      const t = s;
      r.armN = 0.24 + t * 0.66;
      r.club = 3.78 - t * 2.78;
      r.reachN = 17.4 + t * 4.6;
    }
    r.lean = 0.12 + s * 0.22;
    r.hipY = -15 + Math.max(0, s) * 1.6;
    r.headTilt = -s * 0.1;
    r.jaw = 0.3 + Math.abs(s) * 0.9;
    r.lid = s < 0 ? 0.2 : 0.55;
    r.legN = [3 + Math.max(0, s) * 2.5, 0];
    r.knuckle = [19 - s * 2, Math.max(0, -s) * 2];
    r.smear = p > 0.36 && p < 0.72 ? 1 - Math.abs(p - 0.5) / 0.22 : 0;
  } else if (state === 'death') {
    const k = span(p, 0, 0.3);
    r.armN = 0.24 + k * 1.1;
    r.reachN = 17.4 + k * 3;
    r.knuckle = [19 + k * 6, k * 6];
    r.jaw = 1;
    r.lid = p > 0.25 ? 1 : 0;
    r.headTilt = -span(p, 0.2, 0.55) * 0.35;
    r.dropped = p > 0.15;
    r.lume = Math.max(0, 0.6 - p * 0.6);
  }
  return r;
}

function foot(ctx: Ctx, x: number, y: number, far: boolean): void {
  const col = far ? SKIN_FAR : SKIN;
  blob(ctx, smooth([x - 4, y - 3, x + 1, y - 3.6, x + 5.6, y - 2, x + 6.4, y + 0.8, x - 4.4, y + 1]), { fill: col, shade: SKIN_D, lw: 1.4 });
  // Three stubby toenails.
  for (let i = 0; i < 3; i++) flat(ctx, ellipse(x + 2.4 + i * 1.8, y + 0.1 - i * 0.2, 1, 0.8), far ? shade(NAIL, 0.25) : NAIL, INK, 0.6);
}

function leg(ctx: Ctx, hx: number, hy: number, f: [number, number], far: boolean): void {
  const fx = hx + f[0];
  const fy = -1.8 + f[1];
  const [kx, ky] = ik(hx, hy, fx, fy, 7.2, 6.8, 1);
  const col = far ? SKIN_FAR : SKIN;
  limb(ctx, kx, ky, fx, fy, 3.4, { fill: col, shade: SKIN_D }, 3.1);
  limb(ctx, hx, hy, kx, ky, 4.4, { fill: col, shade: SKIN_D }, 3.6);
  foot(ctx, fx, fy + 0.8, far);
}

function hand(ctx: Ctx, x: number, y: number, r: number, far: boolean, rot = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const col = far ? SKIN_FAR : SKIN;
  blob(ctx, smooth([-r, -r * 0.4, -r * 0.5, -r, r * 0.6, -r * 0.9, r * 1.15, -r * 0.1, r, r * 0.8, -r * 0.1, r * 1.05, -r * 0.9, r * 0.6]), { fill: col, shade: SKIN_D, lw: 1.3, so: [0.9, 1] });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(r * 0.15, -r * 0.6);
  ctx.quadraticCurveTo(r * 0.7, 0, r * 0.25, r * 0.7);
  ctx.moveTo(-r * 0.3, -r * 0.2);
  ctx.lineTo(-r * 0.2, r * 0.6);
  ctx.stroke();
  ctx.restore();
}

/** Log club: grip at (0, 0), the log runs along +y. */
function club(ctx: Ctx): void {
  const L = 29;
  const logp = smooth([-2.2, -4, 2.2, -4, 3.4, 8, 4.8, 20, 5, L, -5, L, -4.2, 18, -3, 8]);
  blob(ctx, logp, { fill: BARK, shade: BARK_D, light: BARK_L, lw: 1.6 });
  ctx.save();
  ctx.clip(logp);
  // Bark grain.
  ctx.strokeStyle = BARK_D;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-1, 2);
  ctx.quadraticCurveTo(-1.6, 12, -2.2, 22);
  ctx.moveTo(1.6, 6);
  ctx.quadraticCurveTo(2.6, 15, 2.4, 26);
  ctx.moveTo(-3.4, 24);
  ctx.lineTo(-3.8, 28);
  ctx.stroke();
  // Moss on the striking end.
  flat(ctx, tufted([-6, 19, 0, 17.6, 6, 20, 6, 24, -6, 25], 1, 2, 4), MOSS, false);
  flat(ctx, circle(-2, 20.5, 0.8), MOSS_L, false);
  flat(ctx, circle(2.4, 21.4, 0.6), MOSS_L, false);
  ctx.restore();
  // Cut end showing growth rings.
  blob(ctx, ellipse(0, L, 5, 1.9), { fill: WOOD_END, shade: shade(WOOD_END, 0.25), lw: 1.3, so: [0.5, 0.6] });
  ctx.strokeStyle = shade(WOOD_END, 0.3);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.ellipse(0, L, 2.8, 1, 0, 0, Math.PI * 2);
  ctx.moveTo(1, L);
  ctx.ellipse(0, L, 1, 0.35, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Branch stump with a sprig of leaves.
  blob(ctx, capsule(3, 12, 8.6, 9.4, 1.5, 1.1), { fill: BARK, shade: BARK_D, lw: 1.2, so: [0.6, 0.6] });
  flat(ctx, ellipse(8.8, 9.3, 1.2, 1), WOOD_END, INK, 0.8);
  blob(ctx, smooth([7.4, 9.6, 10.6, 5.6, 12.4, 7.2, 9.6, 10.8]), { fill: MOSS_L, shade: MOSS, lw: 0.9, so: [0.5, 0.6] });
  blob(ctx, smooth([7, 10.6, 11.6, 11.6, 10.8, 13.6, 7.4, 12]), { fill: '#7fb34a', shade: MOSS, lw: 0.9, so: [0.5, 0.6] });
  // Grip wrap.
  ctx.strokeStyle = '#c9b07a';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let y = -3; y <= 2.4; y += 1.6) {
    ctx.moveTo(-2.4, y);
    ctx.lineTo(2.4, y + 1);
  }
  ctx.stroke();
}

function toadstool(ctx: Ctx, x: number, y: number, s: number, rot: number, lume = false, glowA = 0.5): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(s, s);
  if (lume) glow(ctx, 0, -3.4, 8, LUME, glowA);
  blob(ctx, smooth([-1, 0.6, -0.8, -3.4, 0.8, -3.4, 1, 0.6]), { fill: lume ? '#d9fff0' : STEM, shade: lume ? '#8fd8b8' : '#c9b68a', lw: 0.9, so: [0.4, 0.4] });
  const capP = smooth([-4.2, -2.6, -3, -5.6, 0, -6.8, 3, -5.6, 4.2, -2.6, 0, -3.2]);
  blob(ctx, capP, { fill: lume ? LUME : CAP, shade: lume ? '#3fb48a' : CAP_D, light: lume ? '#e8fff6' : '#f08a64', lw: 1, so: [0.8, 0.9] });
  if (!lume) {
    flat(ctx, circle(-1.6, -4.6, 0.75), STEM, false);
    flat(ctx, circle(1.2, -5.4, 0.6), STEM, false);
    flat(ctx, circle(2.6, -3.8, 0.5), STEM, false);
  } else {
    flat(ctx, circle(-1, -5, 0.6), '#ffffff', false);
  }
  ctx.restore();
}

function head(ctx: Ctx, r: Rig, pose: Pose): void {
  // Far ear (droops behind).
  blob(ctx, smooth([-3, -4, -8.6, -1, -10, 3.4, -5, 0.6]), { fill: SKIN_FAR, shade: SKIN_D, lw: 1.1 });
  const hp = smooth([-6, -5.6, -1, -9, 5, -8.2, 8.6, -4.6, 9.6, -1, 12, 3, 12.4, 7.4, 6.6, 10.4, -1.6, 8.8, -6.2, 4.6, -7.4, -0.6]);
  blob(ctx, hp, { fill: SKIN, shade: SKIN_D, light: SKIN_L, so: [2, 2.4], lw: 1.6 });
  ctx.save();
  ctx.clip(hp);
  flat(ctx, ellipse(5, 11.6, 8, 3.6), SKIN_D, false);
  flat(ctx, circle(-3.4, 2.4, 0.9), WART, false);
  flat(ctx, circle(-1.6, 5, 0.6), WART, false);
  ctx.restore();
  // Moss toupee with a tiny toadstool.
  const tou = tufted([-6, -5, -2.6, -10, 3.4, -10.2, 6.4, -7.2, 1, -6.6, -3, -5], 1.1, 2, 13);
  blob(ctx, tou, { fill: MOSS, shade: MOSS_D, light: MOSS_L, lw: 1.1, so: [0.7, 0.9] });
  toadstool(ctx, -1, -9.4, 0.55, -0.3);
  // Heavy brow ridge.
  blob(ctx, smooth([0.4, -5.6, 5.6, -6.6, 9.4, -3.8, 5.4, -3, 0.8, -3.2]), { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.1, so: [0.5, 0.9] });
  // Small dull eyes.
  meanEye(ctx, 5.8, -2.2, 1.7, 1.6, { iris: '#f2d04a', lid: r.lid, tilt: 0.25, lidCol: SKIN, look: 0.7, ps: 0.5, lw: 0.9 });
  meanEye(ctx, 2, -2.5, 1.3, 1.3, { iris: '#e0bc3a', lid: r.lid + 0.05, tilt: 0.2, lidCol: SKIN, look: 0.8, ps: 0.52, lw: 0.8 });
  if (pose.state !== 'death') brow(ctx, -0.4, -4.8, 8.6, -3.4, 1.7);
  // Bulbous nose.
  const nose = ellipse(10.8, -0.2, 3.6, 3, 0.2);
  blob(ctx, nose, { fill: mix(SKIN, '#c9787e', 0.55), shade: mix(SKIN_D, '#8a4a5a', 0.45), light: '#f0c8c0', lw: 1.2, so: [0.9, 1] });
  flat(ctx, ellipse(11.6, 1.8, 1, 0.55, 0.3), '#3e3030', false);
  flat(ctx, circle(10, -1.6, 0.4), WART, false);
  spec(ctx, 9.6, -1.4, 0.6, 0.6);
  // Underbite: wide mouth, lower jaw thrust forward.
  const j = r.jaw;
  const mouth = smooth([1.6, 3.6, 6, 3.4, 12.6, 3.2, 12, 4.8 + j * 2, 6, 6 + j * 2.4, 2, 4.8 + j * 1.2]);
  flat(ctx, mouth, '#4a2420', INK, 1);
  if (j > 0.5) teeth(ctx, 3, 3.5, 12, 3.3, 4, 1, 1, '#f2e8cc');
  teeth(ctx, 3, 5.4 + j * 1.2, 11.6, 4.6 + j * 2, 4, 1.1, -1, '#f2e8cc');
  tusk(ctx, 4.4, 5.6 + j * 1.6, 3.6, 1.2, 0.05, '#efe2c2', 0.9);
  tusk(ctx, 10.2, 5 + j * 2, 4.2, 1.4, 0.15, '#f6ecd2', 1);
  // Near ear: long and droopy.
  blob(ctx, smooth([-3.4, -3, -8.6, -0.6, -11.6, 9.6, -8.6, 7.4, -4.2, 2.8]), { fill: SKIN, shade: SKIN_D, lw: 1.2 });
  flat(ctx, smooth([-4.6, -1.2, -8.2, 1, -9.8, 7, -5.2, 1.8]), mix(SKIN_D, '#b08a80', 0.35), false);
}

/**
 * Fade the whole cached frame (kit.blob paints highlights at a fixed alpha,
 * so a globalAlpha fade would leave ghost crescents behind).
 */
function fadeOut(ctx: Ctx, a: number): void {
  if (a >= 1) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = `rgba(0,0,0,${1 - Math.max(0, a)})`;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const r = rig(pose);

  ctx.globalAlpha = 1;
  groundShadow(ctx, 22, 7, 0.34, 2);

  if (state === 'death') {
    // Dust puffs where the troll slams face-first into the ground.
    const d = span(p, 0.5, 1);
    if (d > 0) {
      for (let i = 0; i < 4; i++) {
        const px = 26 + i * 9 + d * (i - 1) * 4;
        puff(ctx, px, -3 - d * 4 - i * 0.6, 4 + d * 5, '#d8c4a0', 0.55 * (1 - d));
      }
    }
  }

  if (state === 'attack' && p > 0.5 && p < 0.9) {
    // Ground-shaking impact dust where the club lands.
    const d = span(p, 0.5, 0.9);
    for (let i = 0; i < 3; i++) puff(ctx, 40 + (i - 1) * (5 + d * 6), -2 - d * 3 - (i === 1 ? 2 : 0), 3 + d * 5, '#d8c4a0', 0.6 * (1 - d));
  }

  if (r.dropped) {
    // The club tumbles forward out of the hand.
    const t = span(p, 0.15, 0.5);
    ctx.save();
    ctx.translate(26 + t * 22, -26 + t * 22 - Math.sin(t * Math.PI) * 6);
    ctx.scale(1, 1 - t * 0.35);
    ctx.rotate(-(2.25 - ease(t) * 0.8));
    club(ctx);
    ctx.restore();
  }

  ctx.save();
  if (state === 'death') {
    // Sway back, then topple forward like a felled tree, with a small bounce.
    const back = Math.sin(span(p, 0, 0.22) * Math.PI) * 0.12;
    const fall = easeInQuad(span(p, 0.14, 0.56));
    const bounce = Math.sin(span(p, 0.56, 0.76) * Math.PI) * 0.06;
    ctx.translate(0, -fall * 6.5);
    pivot(ctx, 12, 0, -back + fall * 1.25 - bounce);
  }

  const hy = r.hipY;
  const b = r.breathe;
  // ------------------------------------------------------------ far side
  leg(ctx, -3.4, hy, r.legF, true);
  ctx.save();
  pivot(ctx, 0, hy, r.lean);
  const fsx = 4;
  const fsy = hy - 26 + b * 0.4;
  // Knuckle target in ground space, mapped back into the leaned frame.
  const kgx = r.knuckle[0];
  const kgy = -4.6 - r.knuckle[1];
  const c = Math.cos(-r.lean);
  const s = Math.sin(-r.lean);
  const kx = (kgx - 0) * c - (kgy - hy) * s;
  const ky = (kgx - 0) * s + (kgy - hy) * c + hy;
  const [fex, fey] = ik(fsx, fsy, kx, ky, 14, 14, -1);
  limb(ctx, fsx, fsy, fex, fey, 4, { fill: SKIN_FAR, shade: SKIN_D }, 3.6);
  limb(ctx, fex, fey, kx, ky, 3.6, { fill: SKIN_FAR, shade: SKIN_D }, 3.4);
  hand(ctx, kx + 0.6, ky + 0.4, 4.4, true, -r.lean + 0.2);
  ctx.restore();
  leg(ctx, 3.4, hy, r.legN, false);

  // ------------------------------------------------------------ body
  ctx.save();
  pivot(ctx, 0, hy, r.lean);

  // Huge hunched torso: low belly in front, mossy hump on the back.
  const tor = smooth([-9, hy + 1, -16.4, hy - 10, -17, hy - 26 + b, -10.6, hy - 38.6 + b, 1, hy - 40.4 + b, 10.6, hy - 34 + b, 16.6, hy - 23 + b * 0.6, 17, hy - 8.6, 9.4, hy + 1.6]);
  blob(ctx, tor, { fill: SKIN, shade: SKIN_D, light: SKIN_L, so: [2.8, 2.8], lw: 1.8 });
  ctx.save();
  ctx.clip(tor);
  // Pale belly.
  blob(ctx, ellipse(10, hy - 11, 8.6, 10.6, -0.2), { fill: BELLY, shade: mix(BELLY, SKIN_D, 0.45), light: false, ink: false, so: [2, 2] });
  curve(ctx, 4.8, hy - 17, 10, hy - 15.4, 14.6, hy - 18, mix(BELLY, SKIN_D, 0.6), 0.8);
  curve(ctx, 5.4, hy - 9, 10.6, hy - 7.4, 15, hy - 9.6, mix(BELLY, SKIN_D, 0.6), 0.8);
  flat(ctx, circle(11, hy - 4.4, 0.8), mix(BELLY, SKIN_D, 0.7), false);
  // Warts.
  flat(ctx, circle(-10, hy - 16, 1), WART, false);
  flat(ctx, circle(-7.6, hy - 12.6, 0.7), WART, false);
  flat(ctx, circle(2, hy - 30, 0.8), WART, false);
  ctx.restore();

  // Moss blanket over the hump, hanging in strands.
  const mossP = tufted([-18, hy - 15 + b, -18, hy - 29 + b, -11, hy - 41 + b, 0, hy - 43 + b, 8.4, hy - 37 + b, 3, hy - 33 + b, -4.4, hy - 26 + b, -9.6, hy - 17 + b], 1.6, 2, 21);
  blob(ctx, mossP, { fill: MOSS, shade: MOSS_D, light: MOSS_L, lw: 1.4, so: [1.4, 1.6] });
  ctx.save();
  ctx.clip(mossP);
  const rnd = [
    [-12, -28],
    [-8, -36],
    [-3, -39],
    [-13, -21],
    [3, -40],
    [-6, -31],
  ];
  for (const [mx, my] of rnd) flat(ctx, circle(mx, hy + 15 + my + b, 0.9), MOSS_L, false);
  for (const [mx, my] of rnd) flat(ctx, circle(mx + 2, hy + 17 + my + b, 0.7), MOSS_D, false);
  ctx.restore();
  // Dangling strands off the back.
  cord(ctx, [-16, hy - 18 + b, -17.4, hy - 13, -16.6, hy - 9], MOSS, 1.2);
  cord(ctx, [-12.4, hy - 18 + b, -13, hy - 14, -12, hy - 11.6], MOSS_D, 1);
  // Toadstools sprouting from the hump (one faint swamp-glow cluster).
  toadstool(ctx, -14.6, hy - 30 + b, 1.2, -0.65);
  toadstool(ctx, -11.6, hy - 35.6 + b, 0.85, -0.4);
  toadstool(ctx, -6.8, hy - 40.2 + b, 1.4, -0.2);
  toadstool(ctx, -17, hy - 21 + b, 0.8, -1.1, true, r.lume);
  toadstool(ctx, -15.4, hy - 17.6 + b, 0.55, -1.3, true, r.lume * 0.7);
  toadstool(ctx, -1.6, hy - 41.6 + b, 0.7, 0.1, true, r.lume);

  // Bark-and-reed loincloth on a twisted vine belt.
  const loin = smooth([-9.4, hy - 2, 10, hy - 2.6, 11.4, hy + 3, 8, hy + 7.8, 5, hy + 5, 2, hy + 8.6, -1.4, hy + 5.6, -5, hy + 7.6, -8.6, hy + 4.8, -10.4, hy + 1]);
  blob(ctx, loin, { fill: BARK, shade: BARK_D, light: BARK_L, lw: 1.4 });
  ctx.save();
  ctx.clip(loin);
  ctx.strokeStyle = BARK_D;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let x = -7; x <= 9; x += 3.2) {
    ctx.moveTo(x, hy - 1);
    ctx.lineTo(x + 0.6, hy + 8);
  }
  ctx.stroke();
  ctx.restore();
  // Reeds poking out of the belt.
  cord(ctx, [6.6, hy - 1.6, 8.6, hy + 4, 9.4, hy + 9.4], '#a9b25a', 0.9);
  cord(ctx, [-6.6, hy - 1.6, -7.8, hy + 3.4, -7.2, hy + 9], '#a9b25a', 0.9);
  cord(ctx, [-10, hy - 2.6, 0, hy - 1.4, 10.4, hy - 3], '#6b8a3a', 1.6);

  // ------------------------------------------------------------ near arm, club, head
  const sx = 6;
  const sy = hy - 26 + b * 0.5;
  const hxN = sx + Math.sin(r.armN) * r.reachN;
  const hyN = sy + Math.cos(r.armN) * r.reachN;
  const [ex, ey] = ik(sx, sy, hxN, hyN, 12.4, 12, -1);
  const hx = 17.6;
  const hdy = hy - 29.4 + b * 0.6;
  const drawHead = () => {
    ctx.save();
    pivot(ctx, hx - 6, hdy + 6, r.headTilt);
    ctx.translate(hx, hdy);
    ctx.scale(1.3, 1.3);
    head(ctx, r, pose);
    ctx.restore();
  };
  const raised = hyN < hdy;
  if (r.smear > 0) smear(ctx, sx, sy, r.reachN + 26, -2.6, 0.5, r.smear * 0.7, '#f2f6e6', 3);
  if (raised) drawHead();
  if (!r.dropped) {
    ctx.save();
    ctx.translate(hxN, hyN);
    ctx.rotate(-r.club);
    club(ctx);
    ctx.restore();
  }
  limb(ctx, sx, sy, ex, ey, 4.6, { fill: SKIN, shade: SKIN_D }, 4);
  limb(ctx, ex, ey, hxN, hyN, 4, { fill: SKIN, shade: SKIN_D }, 3.6);
  // Moss draped over the shoulder.
  const sm = tufted([sx - 5, sy - 1, sx - 1, sy - 5.6, sx + 4.6, sy - 3.6, sx + 5, sy + 1.6, sx, sy + 2.4], 1.1, 2, 31);
  blob(ctx, sm, { fill: MOSS, shade: MOSS_D, light: MOSS_L, lw: 1.2, so: [0.8, 1] });
  cord(ctx, [sx + 3, sy + 1.4, sx + 3.6, sy + 5, sx + 3, sy + 7.6], MOSS, 1);
  hand(ctx, hxN, hyN, 4.6, false, -r.armN + 1.4);
  if (!raised) drawHead();

  ctx.restore();
  ctx.restore();
  if (state === 'death') fadeOut(ctx, fade(p, 0.62));
}

const easeInQuad = (t: number) => t * t;

registerSprite('enemy:troll', {
  w: 136,
  h: 104,
  ax: 52,
  ay: 90,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  fps: { walk: 10 },
  paint,
});
