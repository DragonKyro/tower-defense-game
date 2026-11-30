// Goblin Hexer: a hunched goblin shaman hiding behind a painted bone mask
// with a crest of red / teal / gold feathers, a tattered plum shawl hung
// with bone charms, and a gnarled staff topped by a ram skull whose sockets
// glow green. Small enemy, ~40px to the feather tips, staff skull ~46px.
//
//   attack = winds back and flings a magenta hex from the free hand
//   cast   = thrusts the skull staff up and sends out a green healing pulse
//   death  = the mask pops off (a startled little face underneath), he
//            topples and the staff clatters down.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, fade, flat, glow, groundShadow, limb, poly, smooth, swing, wave, type Ctx } from '../kit';
import { C, INK, shade, tint } from '../palette';
import { brow, curve, ease, fadeOut, ik, lerp, orb, pivot, ring, smear, span, sparkle, stitches, stride, teeth } from './_rig1';

const SKIN = C.goblin;
const SKIN_D = C.goblinShade;
const SKIN_FAR = shade(SKIN, 0.25);
const SHAWL = '#6e4a86';
const SHAWL_D = '#45295c';
const SHAWL_L = '#9a74b0';
const SACK = '#9a6a3c';
const BONE = '#efe3c4';
const BONE_D = '#c3ae86';
const MASK_RED = '#c8392f';
const HEX = C.hex;
const HEAL = '#7ee08a';
const WOOD = '#8a5a34';

interface Rig {
  hipY: number;
  lean: number;
  legN: [number, number];
  legF: [number, number];
  /** Staff hand (far arm) position + staff tilt. */
  sx: number;
  sy: number;
  staffA: number;
  /** Near (free) hand target. */
  hx: number;
  hy: number;
  palm: number;
  headTilt: number;
  feather: number;
  sockets: number;
  hexOrb: number;
  hexX: number;
  hexY: number;
  pulse: number;
  smear: number;
  mask: number; // death: 0 on face .. 1 fallen
}

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = {
    hipY: -8.4,
    lean: 0.2,
    legN: [1.6, 0],
    legF: [-1.8, 0],
    sx: 11.5,
    sy: -16,
    staffA: 0.1,
    hx: 7,
    hy: -12,
    palm: 0,
    headTilt: 0,
    feather: 0,
    sockets: 0.6,
    hexOrb: 0,
    hexX: 0,
    hexY: 0,
    pulse: 0,
    smear: 0,
    mask: 0,
  };
  if (state === 'idle') {
    r.hipY += wave(p) * 0.3;
    r.headTilt = wave(p) * 0.05;
    r.feather = wave(p, 1, 0.2) * 0.12;
    r.sockets = 0.55 + 0.35 * Math.abs(wave(p, 2));
    r.hx = 6.5 + wave(p) * 0.6;
    r.hy = -12.5 + wave(p, 1, 0.25) * 0.8;
    // Muttering over a tiny flicker of hex in the palm.
    r.hexOrb = 0.25 + Math.abs(wave(p, 1, 0.1)) * 0.2;
    r.palm = 0.6;
  } else if (state === 'walk') {
    const sN = stride(p, 3.2, 2.4);
    const sF = stride(p + 0.5, 3.2, 2.4);
    r.legN = [sN[0] + 0.6, sN[1]];
    r.legF = [sF[0] - 0.6, sF[1]];
    r.hipY = -8.4 - (1 - Math.cos(p * 4 * Math.PI)) * 0.55;
    r.lean = 0.24;
    r.staffA = 0.1 + wave(p) * 0.16;
    r.sx = 11.5 + wave(p) * 1.6;
    r.sy = -16 + Math.abs(wave(p)) * -0.8;
    r.hx = 5 - wave(p) * 2.4;
    r.hy = -11.6 + Math.abs(wave(p)) * -0.6;
    r.headTilt = wave(p, 2) * 0.05;
    r.feather = -0.15 + wave(p, 2, 0.15) * 0.18;
    r.sockets = 0.6;
  } else if (state === 'attack') {
    const s = swing(p);
    const wind = Math.max(0, -s);
    const fling = Math.max(0, s);
    r.lean = 0.2 - wind * 0.18 + fling * 0.2;
    r.hx = lerp(6.5, -6, wind) + fling * 9;
    r.hy = lerp(-12.5, -22, wind) + fling * 3;
    r.palm = 1;
    r.headTilt = -wind * 0.12 + fling * 0.1;
    r.feather = wind * 0.2 - fling * 0.25;
    r.staffA = 0.1 - wind * 0.12;
    r.sockets = 0.6 + wind * 0.4;
    r.hexOrb = p < 0.45 ? 0.4 + wind * 0.8 : 0;
    // The released hex streaks off to the right.
    if (p >= 0.45 && p < 0.75) {
      const t = span(p, 0.45, 0.75);
      r.hexX = 16 + t * 20;
      r.hexY = -18 - t * 1.5;
    }
    r.legN = [2.4 + fling * 1.4, 0];
    r.smear = p > 0.38 && p < 0.7 ? 1 - Math.abs(p - 0.52) / 0.2 : 0;
  } else if (state === 'cast') {
    // Thrust the staff skyward; the skull blazes green and pulses heal.
    const up = ease(span(p, 0, 0.4)) * (1 - ease(span(p, 0.85, 1)) * 0.6);
    r.sx = 11.5 + up * 0.5;
    r.sy = -16 - up * 9;
    r.staffA = 0.1 - up * 0.14;
    r.lean = 0.2 - up * 0.22;
    r.hx = lerp(6.5, -2, up);
    r.hy = lerp(-12.5, -24, up);
    r.palm = 1;
    r.headTilt = -up * 0.2;
    r.feather = up * 0.3 + wave(p, 2) * 0.1;
    r.sockets = 0.6 + up * 0.8;
    r.pulse = span(p, 0.3, 1);
    r.hipY = -8.4 - up * 0.8;
  } else if (state === 'death') {
    r.mask = span(p, 0.05, 0.5);
    r.sockets = 0.6 * (1 - span(p, 0, 0.4));
    r.hx = 6 + span(p, 0, 0.3) * 4;
    r.hy = -18;
    r.palm = 1;
    r.feather = 0.4;
  }
  return r;
}

function foot(ctx: Ctx, x: number, y: number, far: boolean): void {
  const col = far ? SKIN_FAR : SKIN;
  // Big bare goblin foot with knobbly toes.
  blob(ctx, smooth([x - 2.2, y - 2, x + 1.6, y - 2.4, x + 4.6, y - 1, x + 5, y + 0.8, x - 2.4, y + 0.9]), { fill: col, shade: SKIN_D, lw: 1.2, so: [0.6, 0.8] });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 0.2);
  ctx.lineTo(x + 3, y + 0.8);
  ctx.moveTo(x + 1.6, y - 0.1);
  ctx.lineTo(x + 1.6, y + 0.8);
  ctx.stroke();
}

function leg(ctx: Ctx, hx: number, hy: number, f: [number, number], far: boolean): void {
  const fx = hx + f[0];
  const fy = -1 + f[1];
  const [kx, ky] = ik(hx, hy, fx, fy, 4.2, 4.4, 1);
  const col = far ? SKIN_FAR : SKIN;
  limb(ctx, hx, hy, kx, ky, 1.7, { fill: col, shade: SKIN_D });
  limb(ctx, kx, ky, fx, fy, 1.5, { fill: col, shade: SKIN_D });
  // Bone anklet.
  flat(ctx, capsule(fx - 1.6, fy - 1.4, fx + 1.4, fy - 1.6, 0.7), BONE, INK, 0.6);
  foot(ctx, fx, fy + 0.4, far);
}

/** Ram skull with curled horn, glowing sockets and dangling charms. Local origin = staff top. */
function skull(ctx: Ctx, glowAmt: number, cast: number, sway: number): void {
  // Dangling feathers + beads under the skull.
  ctx.save();
  pivot(ctx, -2, 1, sway * 0.4);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-2.2, 1);
  ctx.lineTo(-3, 7);
  ctx.moveTo(-0.6, 1.6);
  ctx.lineTo(-0.6, 6);
  ctx.stroke();
  blob(ctx, smooth([-3, 6, -4.6, 9.6, -3.4, 13.4, -2, 9.6]), { fill: MASK_RED, shade: shade(MASK_RED, 0.35), lw: 0.8, so: [0.4, 0.5] });
  flat(ctx, circle(-0.6, 6.4, 0.9), '#3fb8b0', INK, 0.6);
  flat(ctx, circle(-0.6, 8.2, 0.8), C.gold, INK, 0.6);
  ctx.restore();
  // Cranium + snout facing right.
  const sk = smooth([-4.6, -1.4, -3.2, -6, 1.2, -6.6, 4.4, -4.2, 8.4, -2.6, 9, -0.4, 6.6, 1.2, 2.4, 2.4, -2.2, 2.2]);
  blob(ctx, sk, { fill: BONE, shade: BONE_D, light: '#fffbea', lw: 1.2, so: [0.9, 1.2] });
  // Teeth along the jaw line.
  teeth(ctx, 3, 1.6, 8, 0.6, 3, 1.2, 1, '#fff8e6', INK);
  // Nostril slits.
  flat(ctx, ellipse(7.6, -1.6, 0.6, 0.35, -0.4), '#4a3428', false);
  // Glowing socket.
  const g = glowAmt;
  flat(ctx, ellipse(1, -2.8, 1.9, 1.6), '#2a1e1a', INK, 0.7);
  if (g > 0.05) {
    glow(ctx, 1.2, -2.8, 4 + g * 5 + cast * 4, HEAL, Math.min(1, 0.5 + g * 0.4));
    flat(ctx, circle(1.3, -2.7, 0.75 + g * 0.35), tint(HEAL, 0.6), false);
  }
  // Crack.
  ctx.strokeStyle = BONE_D;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-1, -6.4);
  ctx.lineTo(0, -4.6);
  ctx.lineTo(-0.6, -3.8);
  ctx.stroke();
  // Curled ram horn.
  const horn = new Path2D();
  horn.moveTo(-2.4, -4.2);
  horn.bezierCurveTo(-7.6, -9.6, -12, -2.6, -7.4, 1.6);
  horn.bezierCurveTo(-4.8, 3.6, -2.6, 0.6, -4.6, -0.8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.stroke(horn);
  ctx.strokeStyle = '#b89a6e';
  ctx.lineWidth = 2.4;
  ctx.stroke(horn);
  ctx.strokeStyle = '#e3cfa2';
  ctx.lineWidth = 0.7;
  ctx.stroke(horn);
}

function staff(ctx: Ctx, r: Rig, pose: Pose): void {
  // Shaft from the hand down past the feet and up to the skull.
  ctx.save();
  ctx.translate(r.sx, r.sy);
  ctx.rotate(r.staffA);
  const top = -24;
  const bot = 15.6 - (r.sy + 16);
  const shaft = smooth([-0.8, top, 0.9, top + 6, -0.4, top + 14, 1, 2, -0.2, bot, 1.2, bot, 2.2, 2, 1.2, top + 14, 2.4, top + 6, 1, top], true);
  blob(ctx, shaft, { fill: WOOD, shade: shade(WOOD, 0.35), light: tint(WOOD, 0.3), lw: 1.2, so: [0.6, 0.6] });
  // Wrapped grip + a knot.
  ctx.strokeStyle = '#d8b878';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    ctx.moveTo(-0.6, -4 + i * 1.6);
    ctx.lineTo(2.2, -3.2 + i * 1.6);
  }
  ctx.stroke();
  flat(ctx, ellipse(1.6, top + 10, 1, 0.7), shade(WOOD, 0.4), false);
  ctx.translate(0.6, top - 1);
  ctx.rotate(-r.staffA * 0.5);
  ctx.scale(0.86, 0.86);
  skull(ctx, r.sockets, pose.state === 'cast' ? span(pose.p, 0.2, 0.5) : 0, r.feather + r.staffA);
  ctx.restore();
}

/** Bone mask in local space (origin = centre of the face). */
function mask(ctx: Ctx, pose: Pose, r: Rig): void {
  const m = smooth([-4.2, -6.6, 1.4, -7.8, 5.6, -5.4, 6.6, -1.2, 9.2, 0.4, 6.4, 2.4, 5.2, 6.2, 0.8, 8.4, -3.8, 6.4, -5.6, 0.6]);
  blob(ctx, m, { fill: BONE, shade: BONE_D, light: '#fffbea', lw: 1.4, so: [1.2, 1.5] });
  ctx.save();
  ctx.clip(m);
  // Red tribal paint: brow chevrons + a striped chin.
  ctx.fillStyle = MASK_RED;
  ctx.beginPath();
  ctx.moveTo(-5, -4.2);
  ctx.lineTo(1.6, -2.4);
  ctx.lineTo(7, -4.4);
  ctx.lineTo(7, -2.8);
  ctx.lineTo(1.6, -0.6);
  ctx.lineTo(-5, -2.6);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-1, 6, 1.1, 4);
  ctx.fillRect(1.6, 5.8, 1.1, 4);
  ctx.fillRect(4.2, 5.2, 1.1, 4);
  ctx.restore();
  // Angled eye holes with glowing green pupils.
  const angry = pose.state === 'attack' ? 1 : 0;
  flat(ctx, smooth([2.2, -1.2, 5.8, -2.6 - angry * 0.4, 5.4, 0.6, 2.8, 0.8]), '#2a1712', INK, 0.8);
  flat(ctx, smooth([-3.6, -1.8, -0.6, -1.4, -1.2, 0.8, -3.6, 0.4]), '#2a1712', INK, 0.8);
  const gl = r.sockets;
  glow(ctx, 4.2, -0.6, 3.6, HEAL, 0.5 + gl * 0.3);
  flat(ctx, circle(4.4, -0.5, 0.9), tint(HEAL, 0.6), false);
  glow(ctx, -2, -0.6, 2.8, HEAL, 0.4 + gl * 0.3);
  flat(ctx, circle(-1.8, -0.5, 0.7), tint(HEAL, 0.5), false);
  // Long carved nose ridge.
  blob(ctx, smooth([5, -1, 9.6, 0.6, 6.4, 2.6]), { fill: BONE, shade: BONE_D, lw: 1, so: [0.5, 0.7] });
  // Carved snarl.
  const mouth = smooth([0, 3.6, 6.2, 3, 5, 5.6, 1, 5.8]);
  flat(ctx, mouth, '#2a1712', INK, 0.9);
  teeth(ctx, 0.6, 3.6, 5.8, 3.2, 4, 1.1, 1, BONE);
  teeth(ctx, 1.2, 5.8, 4.8, 5.6, 3, 1, -1, BONE);
  // Cord tie at the side.
  curve(ctx, -5.4, -1, -6.8, -2.4, -7.4, -0.4, '#d8b878', 0.9);
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const r = rig(pose);
  groundShadow(ctx, 11, 4);

  // Death: the staff tips over on its own.
  if (state === 'death') {
    const t = ease(span(p, 0.05, 0.55));
    ctx.save();
    pivot(ctx, 13, 0, t * 1.45);
    ctx.translate(t * 2, 0);
    staff(ctx, { ...r, sx: 11.5, sy: -16, staffA: 0.1 }, pose);
    ctx.restore();
  }

  ctx.save();
  if (state === 'death') {
    const fall = ease(span(p, 0.15, 0.6));
    const bounce = Math.sin(span(p, 0.6, 0.8) * Math.PI) * 0.07;
    ctx.translate(-fall * 3, 0);
    pivot(ctx, -3, 0, -(fall * 1.4 - bounce));
  }
  const hy = r.hipY;

  // Far arm + staff behind the body.
  ctx.save();
  pivot(ctx, 0, hy, r.lean);
  if (state !== 'death') staff(ctx, r, pose);
  const fsx = -2.4;
  const fsy = hy - 9;
  const [fex, fey] = ik(fsx, fsy, r.sx - 0.6, r.sy + 0.6, 6, 6.6, -1);
  if (state !== 'death') {
    limb(ctx, fsx, fsy, fex, fey, 1.6, { fill: SKIN_FAR, shade: SKIN_D });
    limb(ctx, fex, fey, r.sx - 0.6, r.sy + 0.6, 1.5, { fill: SKIN_FAR, shade: SKIN_D });
    flat(ctx, circle(r.sx + 0.4, r.sy + 0.2, 1.9), SKIN_FAR, INK, 1);
  } else {
    limb(ctx, fsx, fsy, fsx - 4, fsy - 6, 1.6, { fill: SKIN_FAR, shade: SKIN_D });
  }
  ctx.restore();

  leg(ctx, -1.6, hy, r.legF, true);
  leg(ctx, 1.6, hy, r.legN, false);

  ctx.save();
  pivot(ctx, 0, hy, r.lean);
  // Shawl back drape with a tattered hem (behind the body).
  const sway = state === 'walk' ? wave(p, 1, 0.2) * 1.2 : wave(p) * 0.4;
  const drape = smooth([-3.6, hy - 12, -9.6 - sway, hy - 5, -11 - sway, hy + 1.4, -8.6 - sway * 0.6, hy - 0.2, -7.4 - sway * 0.6, hy + 3, -5, hy + 0.6, -3, hy + 2.2, 0, hy - 5]);
  blob(ctx, drape, { fill: SHAWL_D, shade: shade(SHAWL_D, 0.3), light: SHAWL, lw: 1.3 });
  // Hood bunched up behind the neck.
  blob(ctx, smooth([-7.4, hy - 10, -6.4, hy - 17, -1, hy - 18.6, 1.6, hy - 13, -2, hy - 10]), { fill: SHAWL, shade: SHAWL_D, light: SHAWL_L, lw: 1.3 });
  // Potbelly sack tunic.
  const tun = smooth([-5.4, hy - 9.6, 2.4, hy - 11, 7.8, hy - 5.4, 8, hy + 0.2, 4, hy + 2.6, 0.8, hy + 1, -2.4, hy + 2.6, -5.6, hy + 0.8, -7, hy - 4]);
  blob(ctx, tun, { fill: SACK, shade: shade(SACK, 0.35), light: tint(SACK, 0.3), lw: 1.4 });
  stitches(ctx, [2, hy - 6, 3.4, hy - 3.6, 3.8, hy - 1], '#e0c48c', 0.5, 0.7);
  // Belt pouch.
  blob(ctx, smooth([-3.6, hy - 3, -0.6, hy - 3.4, -0.4, hy + 0.4, -3.8, hy + 0.6]), { fill: C.leather, shade: C.leatherShade, lw: 0.9 });
  flat(ctx, capsule(-5.4, hy - 3.4, 6.4, hy - 3.8, 0.8), '#d8b878', INK, 0.8);

  // Shawl across the shoulders, hung with bone charms.
  const sh = smooth([-8.6, hy - 4.6, -8.4, hy - 11, -2, hy - 15.6, 4.6, hy - 14, 7.6, hy - 9.6, 6.4, hy - 7, 4.6, hy - 7.6, 3.4, hy - 4.6, 1.2, hy - 6.6, -1.2, hy - 3.4, -3.4, hy - 6, -5.6, hy - 2.6]);
  blob(ctx, sh, { fill: SHAWL, shade: SHAWL_D, light: SHAWL_L, lw: 1.4 });
  // Tooth necklace.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-1, hy - 11.6);
  ctx.quadraticCurveTo(3.4, hy - 8.4, 6, hy - 10.6);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const x = lerp(0.2, 5.4, t);
    const y = hy - 11 + Math.sin(t * Math.PI) * 2.2;
    blob(ctx, smooth([x - 0.6, y, x, y + 2.2, x + 0.6, y]), { fill: BONE, shade: BONE_D, lw: 0.6, so: [0.3, 0.3] });
  }
  // A dangling bone charm on the shawl edge.
  const cj = state === 'walk' ? wave(p, 2) * 0.3 : 0;
  ctx.save();
  pivot(ctx, -4.6, hy - 6, cj);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-4.6, hy - 6);
  ctx.lineTo(-4.6, hy - 3.6);
  ctx.stroke();
  flat(ctx, capsule(-5.6, hy - 3, -3.6, hy - 3, 0.7), BONE, INK, 0.6);
  flat(ctx, circle(-5.8, hy - 3, 0.75), BONE, INK, 0.5);
  flat(ctx, circle(-3.4, hy - 3, 0.75), BONE, INK, 0.5);
  ctx.restore();

  // ---------------------------------------------------------- head
  const hx0 = 4.4;
  const hy0 = hy - 19.2;
  ctx.save();
  pivot(ctx, hx0 - 2, hy0 + 6, r.headTilt);
  // Feather crest fanning up and back from behind the mask.
  const fe = r.feather;
  const feathers: [number, number, string][] = [
    [-0.4, 11, MASK_RED],
    [0.15, 13, '#3fb8b0'],
    [0.55, 11.5, C.gold],
    [0.95, 9, MASK_RED],
  ];
  feathers.forEach(([a, len, col], i) => {
    const a0 = a + fe * (1 + i * 0.3);
    ctx.save();
    ctx.translate(hx0 - 2.4, hy0 - 5);
    ctx.rotate(-0.55 - a0);
    const f = smooth([0, 0, -1.8, -len * 0.45, -0.4, -len, 1.6, -len * 0.5]);
    blob(ctx, f, { fill: col, shade: shade(col, 0.35), light: tint(col, 0.35), lw: 1, so: [0.6, 0.6] });
    ctx.strokeStyle = shade(col, 0.5);
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.lineTo(-0.3, -len * 0.85);
    ctx.stroke();
    ctx.restore();
  });
  // Far ear drooping behind.
  blob(ctx, smooth([hx0 - 3, hy0 - 2, hx0 - 10, hy0 - 7.6, hx0 - 6, hy0 + 0.4]), { fill: SKIN_FAR, shade: SKIN_D, lw: 1.1 });
  // Goblin head (mostly hidden).
  blob(ctx, ellipse(hx0 - 1, hy0, 6.6, 6.6), { fill: SKIN, shade: SKIN_D, lw: 1.4 });
  // Near ear: long, droopy, with a gold hoop.
  blob(ctx, smooth([hx0 - 4.4, hy0 - 1, hx0 - 15, hy0 + 1 + fe * 3, hx0 - 13, hy0 + 3, hx0 - 4.6, hy0 + 3.6]), { fill: SKIN, shade: SKIN_D, lw: 1.2 });
  flat(ctx, smooth([hx0 - 6, hy0 + 0.4, hx0 - 12.6, hy0 + 1.6, hx0 - 6.4, hy0 + 2.4]), '#d98f7a', false);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(hx0 - 12.4, hy0 + 3.6, 1.1, -0.4, 5.4);
  ctx.stroke();
  // Head band with beads.
  flat(ctx, capsule(hx0 - 6.6, hy0 - 4.6, hx0 + 2, hy0 - 6.4, 1), '#3fb8b0', INK, 0.8);
  ctx.restore();

  // Mask (pops off in death).
  if (state !== 'death') {
    ctx.save();
    pivot(ctx, hx0 - 2, hy0 + 6, r.headTilt);
    ctx.translate(hx0 + 1.6, hy0 + 0.4);
    ctx.rotate(0.06);
    mask(ctx, pose, r);
    ctx.restore();
  } else {
    // Startled little face underneath.
    ctx.save();
    flat(ctx, circle(hx0 + 2.6, hy0 - 0.6, 1.7), '#fffbea', INK, 0.8);
    flat(ctx, circle(hx0 + 2.9, hy0 - 0.5, 0.7), INK, false);
    flat(ctx, circle(hx0 - 0.8, hy0 - 0.8, 1.3), '#fffbea', INK, 0.7);
    flat(ctx, circle(hx0 - 0.6, hy0 - 0.7, 0.55), INK, false);
    blob(ctx, smooth([hx0 + 3, hy0 + 0.6, hx0 + 8.6, hy0 + 2.6, hx0 + 3.6, hy0 + 3.4]), { fill: SKIN, shade: SKIN_D, lw: 1 });
    flat(ctx, ellipse(hx0 + 1.6, hy0 + 4, 1, 1.3), '#5a1e1a', INK, 0.7);
    brow(ctx, hx0 + 4.6, hy0 - 3.6, hx0 + 1, hy0 - 3.8, 1);
    ctx.restore();
  }

  // ---------------------------------------------------------- near arm
  const nsx = 2.6;
  const nsy = hy - 10.4;
  const [nex, ney] = ik(nsx, nsy, r.hx, r.hy, 4.8, 5, -1);
  if (r.smear > 0) smear(ctx, nsx, nsy, 10, -1.6, 0.4, r.smear * 0.6, '#f0b8ff');
  limb(ctx, nsx, nsy, nex, ney, 1.7, { fill: SKIN, shade: SKIN_D });
  limb(ctx, nex, ney, r.hx, r.hy, 1.6, { fill: SKIN, shade: SKIN_D });
  // Bone bracelet.
  flat(ctx, capsule(nex + (r.hx - nex) * 0.6 - 0.8, ney + (r.hy - ney) * 0.6 - 1, nex + (r.hx - nex) * 0.6 + 0.8, ney + (r.hy - ney) * 0.6 + 1, 0.8), BONE, INK, 0.6);
  // Spread claw hand.
  ctx.save();
  ctx.translate(r.hx, r.hy);
  const ha = Math.atan2(r.hy - ney, r.hx - nex);
  ctx.rotate(ha);
  blob(ctx, ellipse(0.8, 0, 1.9, 1.7), { fill: SKIN, shade: SKIN_D, lw: 1, so: [0.4, 0.5] });
  if (r.palm > 0.3) {
    for (let i = -1; i <= 1; i++) {
      limb(ctx, 1.8, i * 0.9, 3.8, i * 1.8, 0.55, { fill: SKIN, shade: SKIN_D, lw: 0.8 });
    }
  }
  ctx.restore();
  if (r.hexOrb > 0) {
    const ox = r.hx + 1.6;
    const oy = r.hy - 2.6;
    orb(ctx, ox, oy, 0.8 + r.hexOrb * 1.6, HEX, '#ffe0ff');
    for (let i = 0; i < 3; i++) {
      const a = p * 9 + i * 2.1;
      sparkle(ctx, ox + Math.cos(a) * (2.6 + r.hexOrb * 2), oy + Math.sin(a) * (2.6 + r.hexOrb * 2), 0.9 + r.hexOrb * 0.4, '#ffd0ff', 0.9);
    }
  }
  ctx.restore();
  ctx.restore();

  // Released hex (outside the lean so it flies level).
  if (r.hexX) {
    const t = span(p, 0.45, 0.75);
    ctx.save();
    ctx.globalAlpha = 1 - t * 0.6;
    for (let i = 1; i <= 3; i++) orb(ctx, r.hexX - i * 2.6, r.hexY + i * 0.3, 1.8 - i * 0.4, HEX, '#ffe0ff');
    orb(ctx, r.hexX, r.hexY, 2.6, HEX, '#ffe0ff');
    ctx.restore();
  }

  // Healing pulse rings (cast).
  if (r.pulse > 0) {
    const t = r.pulse;
    ring(ctx, 0, 0, 6 + t * 26, 2.4 + t * 9, HEAL, 0.9 * (1 - t), 2);
    ring(ctx, 0, 0, 2 + t * 18, 1 + t * 6, HEAL, 0.6 * (1 - t), 1.2);
    const [kx, ky] = [r.sx + 0.6, r.sy - 25];
    ring(ctx, kx, ky, 3 + t * 14, 3 + t * 14, HEAL, 0.8 * (1 - t), 1.6);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + t * 2;
      sparkle(ctx, Math.cos(a) * (8 + t * 16), -6 - t * 14 - Math.sin(a) * 4, 1.3, '#d8ffd8', 1 - t);
    }
  }

  // Death: the mask spins off and lands face-up in front.
  if (state === 'death') {
    const t = r.mask;
    const mx = 6 + t * 12;
    const my = -27 + t * 24 - Math.sin(t * Math.PI) * 9;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(t * 5.6);
    ctx.scale(1, 1 - t * 0.35);
    mask(ctx, pose, r);
    ctx.restore();
    fadeOut(ctx, fade(p, 0.62));
  }
}

registerSprite('enemy:hexer', {
  w: 114,
  h: 84,
  ax: 50,
  ay: 66,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  paint,
});

void poly;
