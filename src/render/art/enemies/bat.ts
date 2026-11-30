// Duskwing: a fuzzy purple fen bat with huge ears, a pug snout, angry yellow
// eyes, a fanged grin and wide membrane wings with finger bones. Flyer: the
// body is centred ~36px above the anchor and the ground shadow sits at the
// anchor. Idle hovers with a slow flap; walk flaps quickly. Faces right.

import { registerSprite, type Pose } from '../../sprites';
import { blob, circle, ellipse, fade, flat, groundShadow, smooth, swing, wave, type Ctx } from '../kit';
import { INK, mix, shade } from '../palette';
import { brow, ease, lerp, meanEye, span, spec, teeth, tufted } from './_rig1';

const FUR = '#7d4fb8';
const FUR_D = '#4f2f80';
const FUR_L = '#ad86e4';
const BELLY = '#c3a3ea';
const MEM = '#6c48a6';
const MEM_D = '#43296f';
const MEM_L = '#a27ed8';
const BONE = '#2e1c4a';
const EAR_IN = '#e58fb8';
const SNOUT = '#c98ab8';

const BODY_Y = -36;

interface Rig {
  /** Body centre offset from (0, BODY_Y). */
  x: number;
  y: number;
  rot: number;
  /** Wing angle (radians, + = raised). */
  wing: number;
  /** Wing spread 0..1 (crumpled .. full). */
  spread: number;
  mouth: number;
  lid: number;
  ears: number;
  dead: boolean;
}

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = { x: 0, y: 0, rot: 0.05, wing: 0, spread: 1, mouth: 0.2, lid: 0.35, ears: 0, dead: false };
  if (state === 'idle') {
    r.wing = 0.3 + wave(p) * 0.65;
    r.y = -wave(p, 1, 0.25) * 1.6;
    r.ears = wave(p, 1, 0.1) * 0.06;
    r.lid = pose.f === 3 ? 0.9 : 0.35;
  } else if (state === 'walk') {
    r.wing = 0.35 + wave(p) * 0.8;
    r.y = -wave(p, 1, 0.25) * 2.2;
    r.rot = 0.14;
    r.x = wave(p, 1, 0.25) * 0.6;
    r.ears = -0.1 + wave(p, 1, 0.1) * 0.08;
    r.mouth = 0.3;
  } else if (state === 'attack') {
    // Rear up with wings high, then dive forward-down and snap.
    const k = swing(p);
    r.wing = k < 0 ? 0.3 - k * 0.9 : 1.2 - k * 1.7;
    r.x = Math.max(0, k) * 8 - Math.max(0, -k) * 2;
    r.y = Math.max(0, k) * 6 - Math.max(0, -k) * 4;
    r.rot = 0.05 + k * 0.45;
    r.mouth = k < 0 ? 0.15 : 0.2 + k * 0.9;
    r.lid = k < 0 ? 0.15 : 0.45;
    r.ears = -k * 0.25;
  } else if (state === 'death') {
    // Spiral down to the ground, crumpled, then fade.
    const t = ease(span(p, 0.05, 0.72));
    const spin = span(p, 0, 0.72);
    r.y = t * 29;
    r.x = Math.sin(spin * Math.PI * 2.2) * 6 * (1 - t);
    // Tumble 1.25 turns and flop onto its front, ears along the ground.
    r.rot = ease(spin) * Math.PI * 2.5;
    if (p >= 0.72) r.rot = Math.PI * 2.5 + Math.sin(span(p, 0.72, 0.86) * Math.PI) * 0.12;
    r.wing = 1 - spin * 1.6;
    r.spread = lerp(1, 0.45, ease(span(p, 0.1, 0.6)));
    r.mouth = 0.7;
    r.lid = 1;
    r.ears = 0.3;
    r.dead = true;
  }
  return r;
}

/** One wing in local space: root at (0, 0), spread along +x. */
function wing(ctx: Ctx, far: boolean, spread: number): void {
  const k = spread;
  // Bone joints.
  const wx = 10.4 * k + 2;
  const wy = -4.2;
  const tips: [number, number][] = [
    [26.4 * k + 2, -5.4 * k],
    [24 * k + 1.5, 6.8 * k],
    [15.6 * k + 1, 13 * k],
  ];
  // Membrane with scalloped trailing edge.
  const memP = new Path2D();
  memP.moveTo(0, -1.4);
  memP.quadraticCurveTo(wx * 0.5, wy - 2.4, wx, wy);
  memP.lineTo(tips[0][0], tips[0][1]);
  for (let i = 0; i < tips.length; i++) {
    const [ax, ay] = tips[i];
    const [bx, by] = i + 1 < tips.length ? tips[i + 1] : [-1.4, 6];
    const mx = (ax + bx) / 2;
    const my = (ay + by) / 2;
    // Pull the scallop toward the wrist.
    const cx = mx + (wx - mx) * 0.32;
    const cy = my + (wy - my) * 0.32;
    memP.quadraticCurveTo(cx, cy, bx, by);
  }
  memP.closePath();
  const fill = far ? MEM_D : MEM;
  blob(ctx, memP, { fill, shade: shade(fill, 0.3), light: far ? MEM : MEM_L, lw: 1.3, so: [1, 1.4], lo: [1.2, 1.2] });
  // Veins across the membrane.
  ctx.save();
  ctx.clip(memP);
  flat(ctx, ellipse(wx + 4, wy + 6, 8 * k, 4 * k, 0.3), far ? mix(MEM_D, MEM, 0.3) : mix(MEM, MEM_L, 0.35), false);
  ctx.strokeStyle = far ? shade(MEM_D, 0.25) : mix(MEM, MEM_D, 0.6);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (const [tx, ty] of tips) {
    ctx.moveTo(wx + (tx - wx) * 0.3, wy + (ty - wy) * 0.3 + 2);
    ctx.quadraticCurveTo((wx + tx) / 2 - 2, (wy + ty) / 2 + 2.6, tx - 1, ty + 2);
  }
  ctx.stroke();
  ctx.restore();
  // Arm + finger bones.
  const bones = new Path2D();
  bones.moveTo(0, -1.2);
  bones.quadraticCurveTo(wx * 0.5, wy - 2.2, wx, wy);
  for (const [tx, ty] of tips) {
    bones.moveTo(wx, wy);
    bones.quadraticCurveTo((wx + tx) / 2, (wy + ty) / 2 - 1, tx, ty);
  }
  ctx.strokeStyle = BONE;
  ctx.lineWidth = 1.7;
  ctx.stroke(bones);
  ctx.strokeStyle = far ? MEM : MEM_L;
  ctx.lineWidth = 0.5;
  ctx.stroke(bones);
  // Wrist thumb-claw.
  flat(ctx, smooth([wx - 1, wy - 0.4, wx + 0.6, wy - 3.8, wx + 1.2, wy - 0.2]), '#f0e2c8', INK, 0.7);
  flat(ctx, circle(wx, wy, 1.2), far ? MEM : FUR_L, INK, 0.8);
}

function ear(ctx: Ctx, x: number, y: number, a: number, far: boolean): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  const col = far ? shade(FUR, 0.25) : FUR;
  blob(ctx, smooth([-3.4, 0.6, -2.6, -6, -0.6, -11.6, 0.6, -12.4, 2.6, -6.4, 3.6, 0.8]), { fill: col, shade: FUR_D, light: far ? false : FUR_L, lw: 1.3, so: [0.8, 1] });
  flat(ctx, smooth([-1.8, -0.4, -1.2, -5.6, 0, -9.6, 1.6, -5.4, 2, -0.2]), far ? shade(EAR_IN, 0.3) : EAR_IN, false);
  // Notch on the near ear (a scrappy old bat).
  if (!far) flat(ctx, smooth([2.2, -7.4, 4.2, -6.6, 2.8, -5.4]), '#00000000', false);
  ctx.restore();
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
  // Shadow at the anchor: tighter and darker the lower the bat flies.
  const h = Math.max(0, 36 - r.y);
  groundShadow(ctx, lerp(13, 8, h / 40), lerp(4.6, 3, h / 40), lerp(0.36, 0.22, h / 40), r.x * 0.6);

  ctx.save();
  ctx.translate(r.x, BODY_Y + r.y);
  ctx.rotate(r.rot);
  if (state === 'death' && p > 0.6) {
    // Squash on landing.
    const sq = Math.sin(span(p, 0.68, 0.82) * Math.PI) * 0.18;
    ctx.scale(1 + sq, 1 - sq);
  }

  // Far wing (behind, darker) spreads to the back.
  ctx.save();
  ctx.translate(-2.4, -1.6);
  ctx.scale(-1, 1);
  ctx.rotate(-(r.wing * 1.05) + 0.1);
  ctx.scale(lerp(0.75, 0.95, (r.wing + 0.6) / 1.8), 1);
  wing(ctx, true, r.spread);
  ctx.restore();

  // Far ear.
  ear(ctx, -2.2, -10.6, -0.45 + r.ears, true);

  // Tiny dangling feet.
  const dangle = state === 'walk' ? wave(p, 1, 0.4) * 0.8 : 0;
  for (const fx of [-2.4, 1.6]) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(fx, 6);
    ctx.lineTo(fx - 1.2 + dangle, 10.4);
    ctx.stroke();
    ctx.strokeStyle = FUR_D;
    ctx.lineWidth = 1;
    ctx.stroke();
    flat(ctx, smooth([fx - 2.6 + dangle, 10.2, fx - 0.4 + dangle, 9.8, fx + 0.2 + dangle, 11.6, fx - 2.8 + dangle, 11.8]), '#e2c8a6', INK, 0.7);
  }

  // Fuzzy body ball.
  const bodyP = tufted([-6, 7, -7.4, 1.6, -5, -3.6, 0, -4.6, 5.4, -3, 7, 2.4, 5.4, 7.6, 0, 9.6], 1, 2, 17);
  blob(ctx, bodyP, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.5, so: [2, 2.2] });
  ctx.save();
  ctx.clip(bodyP);
  flat(ctx, tufted([-2, 9, -3.4, 4, 0.6, 0.6, 5.4, 1.6, 6, 6.4, 2.6, 9.4], 0.8, 2, 23), BELLY, false);
  ctx.restore();

  // Near wing (in front of the body, behind the head) spreads forward.
  ctx.save();
  ctx.translate(2.4, -0.6);
  ctx.rotate(-(r.wing * 1.05) + 0.1);
  ctx.scale(lerp(0.8, 1, (r.wing + 0.6) / 1.8), 1);
  wing(ctx, false, r.spread);
  ctx.restore();

  // Head: a big fuzzy ball with huge ears.
  const hx = 2.2;
  const hy = -5.4;
  ctx.save();
  ctx.translate(hx, hy);
  const headP = tufted([-6.4, 3.4, -6.8, -2.6, -3.4, -6.6, 2.2, -7, 6.4, -3.6, 7.4, 1.6, 4.6, 5.8, -2, 6.2], 0.9, 2, 29);
  blob(ctx, headP, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.5, so: [1.8, 2] });
  ctx.save();
  ctx.clip(headP);
  flat(ctx, ellipse(4, 3.4, 4.6, 3.2), mix(FUR, BELLY, 0.45), false);
  ctx.restore();
  ear(ctx, 1.8, -5.6, 0.34 + r.ears, false);

  // Face: pug snout, angry yellow eyes, fanged grin.
  const lid = r.lid;
  meanEye(ctx, 3.6, -1.6, 2.3, 2.2, { iris: '#ffd84a', lid, tilt: 0.5, lidCol: FUR, look: 0.55, ps: 0.4, lw: 0.9 });
  meanEye(ctx, -1.2, -1.8, 1.7, 1.9, { iris: '#f0c23a', lid: lid + 0.05, tilt: 0.3, lidCol: FUR, look: 0.7, ps: 0.42, lw: 0.8 });
  if (!r.dead) {
    brow(ctx, -2.8, -4.6, 6, -3, 1.4);
  } else {
    // Dizzy X over the near eye.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2.2, -3);
    ctx.lineTo(5, -0.2);
    ctx.moveTo(5, -3);
    ctx.lineTo(2.2, -0.2);
    ctx.stroke();
  }
  blob(ctx, ellipse(6.8, 1, 2.4, 1.9, 0.2), { fill: SNOUT, shade: shade(SNOUT, 0.3), light: '#f2c6e0', lw: 1, so: [0.6, 0.6] });
  flat(ctx, ellipse(7.8, 0.8, 0.5, 0.7), '#4a2040', false);
  flat(ctx, ellipse(6.3, 0.7, 0.45, 0.65), '#4a2040', false);
  spec(ctx, 6.2, -0.2, 0.45, 0.7);
  const m = r.mouth;
  const mouthP = smooth([-0.6, 2.8, 4, 3.4, 8.6, 2.6, 7.8, 4.4 + m * 3, 4, 5.8 + m * 3.2, 0.4, 4.2 + m * 1.4]);
  flat(ctx, mouthP, '#4a1a2a', INK, 1);
  if (m > 0.35) flat(ctx, ellipse(4, 5 + m * 2.2, 2.4, 0.9), '#b8506a', false);
  teeth(ctx, 1.4, 3.2, 7.6, 3, 4, 1, 1, '#fff6e6');
  flat(ctx, smooth([2, 3.1, 3.6, 3.2, 2.8, 6.4 + m * 1]), '#fffaf0', INK, 0.6);
  flat(ctx, smooth([5.8, 3.1, 7.2, 2.9, 6.6, 6 + m * 1]), '#fffaf0', INK, 0.6);
  ctx.restore();

  ctx.restore();
  if (state === 'death') fadeOut(ctx, fade(p, 0.66));
}

registerSprite('enemy:bat', {
  w: 84,
  h: 84,
  ax: 42,
  ay: 74,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  fps: { walk: 14, idle: 6 },
  paint,
});
