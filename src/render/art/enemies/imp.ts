// Ember Imp (Act III flyer): a cackling pot-bellied fire imp with basalt horns,
// a crest of flame for hair, a glowing ember belly, an arrow-tipped tail and
// tattered bat wings with glowing veins. It juggles a little fireball.
// FLYER: the body is centred ~36px above the anchor; the shadow sits on the
// anchor. walk = frantic flapping, attack = wind up and hurl the fireball,
// death = flames gutter to smoke and it spirals down to the ground.

import { registerSprite, type Pose } from '../../sprites';
import { TAU, circle, ellipse, fade, flat, glow, groundShadow, smooth, swing, wave, type Ctx } from '../kit';
import { INK, rgba, shade } from '../palette';
import { blob, curve, easeIn, fadeAll, fangs, fire, flames, lerp, limb, puff, seg, sparks } from './_rig2';

const SKIN = '#e85a2c';
const SKIN_D = '#a3301f';
const SKIN_L = '#ffa266';
const HORN = '#3b2a30';
const WING = '#4a2530';
const WING_M = '#9c2f26';
const VEIN = '#ff9a3a';
const BELLY = '#ffc04a';
const EYE = '#ffe45a';

interface Rig {
  y: number; // body height offset (0 = cruising height)
  flap: number; // -1 down .. 1 up
  lean: number;
  armA: number; // near arm angle (0 = forward, negative = up/back)
  ball: number; // fireball in hand scale
  ballT: number; // thrown fireball flight 0..1
  mouth: number;
  squint: number;
  flameK: number; // hair flame size
  lag: number;
}

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = { y: 0, flap: wave(p), lean: 0.1, armA: -0.6, ball: 1, ballT: 0, mouth: 0.4, squint: 0, flameK: 1, lag: 0.15 };
  if (state === 'idle') {
    r.flap = wave(p, 2);
    r.y = -wave(p, 2, 0.25) * 1.6;
    r.ball = 1;
    r.mouth = pose.f % 2 ? 0.8 : 0.35;
  } else if (state === 'walk') {
    r.flap = wave(p, 2);
    r.y = -wave(p, 2, 0.25) * 2.2;
    r.lean = 0.32;
    r.armA = -0.2 + wave(p, 2) * 0.1;
    r.mouth = 0.6;
  } else if (state === 'attack') {
    const s = swing(p);
    r.flap = wave(p, 1.5);
    r.lean = 0.1 + s * 0.3;
    r.armA = s < 0 ? lerp(-0.6, -2.6, -s) : p < 0.55 ? lerp(-2.6, 0.5, (s + 1) / 2) : lerp(-0.6, 0.5, s);
    r.ball = p < 0.5 ? 1 + Math.max(0, -s) * 0.4 : 0;
    r.ballT = p >= 0.5 ? seg(p, 0.5, 0.85) : 0;
    r.mouth = 0.3 + Math.abs(s) * 0.7;
    r.squint = p > 0.6 ? 1 : 0;
  } else if (state === 'death') {
    r.flap = -0.6 + Math.sin(p * 30) * 0.3 * (1 - p);
    r.mouth = 1;
    r.ball = 0;
    r.flameK = 1 - seg(p, 0, 0.5);
    r.armA = -1.4;
  }
  return r;
}

/** Bat wing in local space: root at (0, 0), spreading back and up. */
function wing(ctx: Ctx, flap: number, far: boolean): void {
  const a = lerp(-1.15, 0.75, (flap + 1) / 2);
  ctx.save();
  ctx.rotate(a);
  ctx.scale(far ? 0.86 : 1, 1 - Math.abs(flap) * 0.1);
  const wr: [number, number] = [-9, -12];
  const tips: [number, number][] = [
    [-21, -15],
    [-20, -6],
    [-14.5, -0.5],
  ];
  const mem = new Path2D();
  mem.moveTo(0, -1.4);
  mem.lineTo(wr[0], wr[1]);
  mem.lineTo(tips[0][0], tips[0][1]);
  // Scalloped trailing edge between finger tips.
  mem.quadraticCurveTo(-15.5, -9.5, tips[1][0], tips[1][1]);
  mem.quadraticCurveTo(-14.5, -4, tips[2][0], tips[2][1]);
  mem.quadraticCurveTo(-7, -1, -1, 2.2);
  mem.closePath();
  blob(ctx, mem, { fill: far ? shade(WING_M, 0.35) : WING_M, shade: shade(WING_M, 0.4), light: far ? false : '#c4483a', lw: 1.3, so: [1.2, 1.2] });
  // Glowing veins along the fingers.
  for (const [tx, ty] of tips) {
    ctx.strokeStyle = rgba(VEIN, far ? 0.4 : 0.75);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(wr[0], wr[1]);
    ctx.quadraticCurveTo((wr[0] + tx) / 2 + 1, (wr[1] + ty) / 2 + 1.4, tx, ty);
    ctx.stroke();
  }
  // Arm bones + thumb claw.
  limb(ctx, 0, 0, -4.5, -7, 1.3, { fill: far ? shade(WING, 0.2) : WING, shade: shade(WING, 0.4), light: false, lw: 1.1 }, 1);
  limb(ctx, -4.5, -7, wr[0], wr[1], 1, { fill: far ? shade(WING, 0.2) : WING, shade: shade(WING, 0.4), light: false, lw: 1.1 }, 0.8);
  for (const [tx, ty] of tips) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(wr[0], wr[1]);
    ctx.lineTo(tx, ty);
    ctx.stroke();
  }
  flat(ctx, smooth([wr[0] - 0.6, wr[1] - 0.4, wr[0] + 1.2, wr[1] - 3.4, wr[0] + 1, wr[1] + 0.2]), '#f1d9b8', INK, 0.7);
  ctx.restore();
}

function fireball(ctx: Ctx, x: number, y: number, r: number, p: number): void {
  if (r <= 0.05) return;
  glow(ctx, x, y, r * 4, '#ff8a2a', 0.55);
  fire(ctx, x - r * 0.4, y + r * 0.8, r * 2, r * 2.8, -r * 1.2 + Math.sin(p * TAU * 2) * 0.4, { lw: 1 });
  flat(ctx, circle(x, y, r * 0.75), '#fff3b0', false);
}

function head(ctx: Ctx, R: Rig, hx: number, hy: number, p: number): void {
  // Hair of flame (behind the horns), swept back by the flight.
  if (R.flameK > 0.05) {
    glow(ctx, hx - 3, hy - 7, 9 * R.flameK, '#ff7a2a', 0.4);
    flames(ctx, hx - 7.5, hx + 2, hy - 4.2, 10 * R.flameK, p, 4, { lw: 1 }, -3.5 - R.lean * 4);
  } else {
    puff(ctx, hx - 3, hy - 8 - p * 6, 3 + p * 3, '#5a4a4a', 0.6, 5);
  }
  // Far horn.
  blob(ctx, smooth([hx - 1.8, hy - 4.6, hx - 3.4, hy - 9.4, hx - 1.4, hy - 13, hx - 0.4, hy - 8.4, hx + 0.6, hy - 5.4]), { fill: shade(HORN, 0.15), shade: '#1e1418', light: '#6a5258', lw: 1.1, so: [0.6, 0.6] });
  // Big pointy ear (back).
  blob(ctx, smooth([hx - 4.6, hy - 1.6, hx - 12.6, hy - 4.4, hx - 10.4, hy - 1, hx - 5, hy + 2.6]), { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.2, so: [0.8, 1] });
  flat(ctx, smooth([hx - 5.6, hy - 0.8, hx - 10.6, hy - 3.4, hx - 6, hy + 1.4]), '#7a1f1a', false);
  blob(ctx, ellipse(hx, hy, 7.2, 6.6), { fill: SKIN, shade: SKIN_D, light: SKIN_L, so: [2, 2.2] });
  // Near horn curling up and back.
  blob(ctx, smooth([hx + 1.4, hy - 5.4, hx + 1.6, hy - 10.2, hx - 1, hy - 14.6, hx + 3.6, hy - 11, hx + 4.4, hy - 5.6]), { fill: HORN, shade: '#1e1418', light: '#6a5258', lw: 1.2, so: [0.7, 0.7] });
  ctx.strokeStyle = '#6a5258';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(hx + 1.8, hy - 7.4);
  ctx.lineTo(hx + 3.6, hy - 7.6);
  ctx.moveTo(hx + 1.4, hy - 9.6);
  ctx.lineTo(hx + 3, hy - 10);
  ctx.stroke();
  // Wicked slanted brows.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(hx - 0.8, hy - 4.8);
  ctx.lineTo(hx + 2.6, hy - 2.6);
  ctx.moveTo(hx + 3.8, hy - 2.8);
  ctx.lineTo(hx + 7, hy - 4.6);
  ctx.stroke();
  // Glowing slit eyes.
  for (const [ex, ey, r] of [
    [hx + 1.2, hy - 1.2, 1.6],
    [hx + 5, hy - 1.4, 2],
  ] as const) {
    if (R.squint) {
      curve(ctx, [ex - r, ey + 0.4, ex, ey - r * 0.6, ex + r, ey + 0.4], INK, 1.2);
    } else {
      glow(ctx, ex, ey, r * 2.6, EYE, 0.45);
      flat(ctx, ellipse(ex, ey, r, r * 0.9), EYE, INK, 0.9);
      flat(ctx, ellipse(ex + 0.3, ey, r * 0.28, r * 0.75), INK, false);
    }
  }
  // Snub nose.
  flat(ctx, ellipse(hx + 7.2, hy + 0.8, 1.2, 1), SKIN, INK, 0.9);
  // Cackling fanged grin.
  const m = R.mouth;
  const mouth = smooth([hx + 0.2, hy + 2.4, hx + 4, hy + 3.2, hx + 7.4, hy + 2.2, hx + 6.6, hy + 3.4 + m * 2.6, hx + 3.4, hy + 4.2 + m * 2.8, hx + 0.8, hy + 3.4 + m * 1.2]);
  flat(ctx, mouth, '#3a0f12', INK, 1);
  ctx.save();
  ctx.clip(mouth);
  glow(ctx, hx + 3.6, hy + 5, 4, '#ff8a2a', 0.7);
  ctx.restore();
  fangs(ctx, hx + 1, hy + 2.7, hx + 7, hy + 2.5, 4, 1.4, 1);
}

function drawImp(ctx: Ctx, R: Rig, p: number): void {
  // Far wing, tail, far leg, body, near leg, head, near arm, near wing.
  at2(ctx, -1, -39, () => wing(ctx, Math.sin(Math.asin(Math.max(-1, Math.min(1, R.flap))) - R.lag), true));
  // Arrow-tipped tail curling below.
  curve(ctx, [-3, -30, -8, -26, -13, -27.5, -15, -31], INK, 2.6);
  curve(ctx, [-3, -30, -8, -26, -13, -27.5, -15, -31], SKIN_D, 1.2);
  blob(ctx, smooth([-15.6, -30.4, -18.6, -35.4, -13, -33.8, -14.4, -32.4]), { fill: SKIN_D, shade: '#6e1c14', light: false, lw: 1, so: [0.5, 0.5] });
  // Dangling legs.
  const dang = R.flap * 0.6;
  limb(ctx, -2, -29, -4 + dang, -23, 1.3, { fill: shade(SKIN, 0.2), shade: SKIN_D, lw: 1.1 });
  blob(ctx, smooth([-5.6 + dang, -22.6, -2.4 + dang, -23.6, -0.8 + dang, -21.6, -4.6 + dang, -21.4]), { fill: HORN, shade: '#1e1418', light: false, lw: 0.9 });
  // Pot belly.
  blob(ctx, smooth([-5, -27, -6.2, -33, -3.6, -37.6, 2.6, -38, 6, -33.4, 5.2, -27.4, 0, -25.6]), { fill: SKIN, shade: SKIN_D, light: SKIN_L, so: [1.8, 2] });
  glow(ctx, 1.2, -30.6, 6, BELLY, 0.4);
  blob(ctx, ellipse(1.4, -30.4, 3.2, 3.4), { fill: BELLY, shade: '#ff8a2a', light: '#fff1b0', ink: false, so: [1, 1] });
  // Belly-button ember crack.
  ctx.strokeStyle = '#c2401e';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(0.6, -31.8);
  ctx.lineTo(1.6, -30.2);
  ctx.lineTo(0.8, -29);
  ctx.stroke();
  limb(ctx, 2.6, -28.6, 4.6 - dang, -22.6, 1.3, { fill: SKIN, shade: SKIN_D, lw: 1.1 });
  blob(ctx, smooth([3 - dang, -22.4, 6.4 - dang, -23.4, 8.2 - dang, -21.4, 4 - dang, -21]), { fill: HORN, shade: '#1e1418', light: false, lw: 0.9 });
  at2(ctx, -1.8, -36.8, () => wing(ctx, R.flap, false));
  head(ctx, R, 2.6, -43.4, p);
  // Near arm with the fireball.
  const sx = 3;
  const sy = -35;
  const hx = sx + Math.cos(R.armA) * 6.6;
  const hy = sy + Math.sin(R.armA) * 6.6;
  limb(ctx, sx, sy, hx, hy, 1.4, { fill: SKIN, shade: SKIN_D, lw: 1.1 });
  fireball(ctx, hx + Math.cos(R.armA - 0.9) * 3.2, hy + Math.sin(R.armA - 0.9) * 3.2 + Math.sin(p * TAU * 2) * 0.6, 2.2 * R.ball, p);
  flat(ctx, circle(hx, hy, 1.6), SKIN, INK, 1);
}

function at2(ctx: Ctx, x: number, y: number, fn: () => void): void {
  ctx.save();
  ctx.translate(x, y);
  fn();
  ctx.restore();
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  const dying = state === 'death';
  let dropY = 0;
  if (dying) dropY = easeIn(seg(p, 0, 0.75)) * 26;
  ctx.globalAlpha = 1;
  // Shadow on the ground under the flyer; it sharpens as the imp falls.
  groundShadow(ctx, 8 + dropY * 0.12, 3, 0.2 + dropY * 0.005);
  if (!dying) glow(ctx, 0, -2, 7, '#ff7a2a', 0.14);

  ctx.save();
  if (dying) {
    ctx.translate(-p * 8, dropY);
    // Spiral: spin around the body centre.
    ctx.translate(0, -34);
    ctx.rotate(easeIn(seg(p, 0.05, 0.75)) * (TAU + 1.5));
    ctx.translate(0, 34);
  } else {
    ctx.translate(0, R.y);
    ctx.translate(0, -34);
    ctx.rotate(R.lean);
    ctx.translate(0, 34);
  }
  if (!dying) glow(ctx, 0, -36, 18, '#ff7a2a', 0.18);
  drawImp(ctx, R, p);
  ctx.restore();

  if (state === 'walk' || state === 'idle') sparks(ctx, -6, -40 + R.y, 8, 16, p, 3, '#ff9a3a', 4, 0.8);
  if (state === 'attack' && R.ballT > 0) {
    const t = R.ballT;
    const x = 10 + t * 24;
    const y = -40 + t * 6;
    ctx.save();
    ctx.globalAlpha *= 1 - seg(t, 0.7, 1);
    fireball(ctx, x, y, 3.3, p);
    curve(ctx, [x - 3, y, x - 8, y - 1, x - 12, y - 0.5], rgba('#ffb238', 0.7), 1.4);
    ctx.restore();
  }
  if (dying) {
    // Smoke trail while falling, then a little crash puff.
    puff(ctx, -p * 8 + 2, -36 + dropY * 0.7, 3 + p * 3, '#4b3d3d', 0.5 * (1 - p), 8);
    const c = seg(p, 0.72, 1);
    if (c > 0) {
      puff(ctx, -6, -2 - c * 4, 3 + c * 5, '#6a5a52', 0.8 * (1 - c), 13);
      sparks(ctx, -6, -2, 12, 10, c, 5, '#ff9a3a', 9, 0.9 * (1 - c));
    }
  }
}

registerSprite('enemy:imp', {
  w: 92,
  h: 90,
  ax: 44,
  ay: 74,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  paint: (ctx, pose) => {
    paint(ctx, pose);
    if (pose.state === 'death') fadeAll(ctx, fade(pose.p, 0.62));
  },
});
