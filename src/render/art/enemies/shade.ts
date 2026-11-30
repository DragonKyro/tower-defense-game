// Hollow Shade (Act II + finale): a drifting violet wisp of Gloam. Its hood is
// shaped like a candle flame that has just been snuffed (a curl of smoke still
// rises from the tip), with a hollow face and two pale, lantern-less eyes. No
// legs: the body tapers into a rippling tail, hovering ~20px above the anchor.
// walk = drift + ripple, attack = rear back and lunge with a wail,
// death = shudder, then dissolve upward into wisps (the eyes go last).

import { registerSprite, type Pose } from '../../sprites';
import { TAU, ellipse, fade, flat, glow, groundShadow, prand, smooth, swing, wave, type Ctx } from '../kit';
import { rgba } from '../palette';
import { bump, clamp01, curve, easeIn, fadeAll, lgrad, seg, twinkle } from './_rig2';

const VIO = '#6d48ad';
const VIO_L = '#b297ee';
const VIO_D = '#3a2367';
const HOLLOW = '#150b27';
const EYE = '#f1ecff';
const OUT = '#24123b';
const SMOKE = '#9d90b8';

interface Rig {
  bob: number;
  lean: number;
  dx: number;
  ripple: number; // phase for the tail wave
  amp: number;
  stretch: number; // tail length multiplier
  armReach: number; // -1 pulled back .. 1 lunging
  mouth: number;
  eyeWide: number;
  squint: boolean;
}

function rig(pose: Pose): Rig {
  const { state, p, f } = pose;
  const r: Rig = { bob: 0, lean: 0, dx: 0, ripple: p, amp: 1, stretch: 1, armReach: 0, mouth: 0, eyeWide: 0, squint: false };
  if (state === 'idle') {
    r.bob = wave(p) * 1.4;
    r.armReach = wave(p, 1, 0.2) * 0.15;
    r.squint = f === 2;
  } else if (state === 'walk') {
    r.bob = wave(p, 2) * 1;
    r.lean = 0.16;
    r.ripple = p * 2;
    r.amp = 1.5;
    r.stretch = 1.25;
    r.armReach = -0.35 + wave(p, 1) * 0.12;
  } else if (state === 'attack') {
    const s = swing(p);
    r.lean = s * 0.28;
    r.dx = s * 4.5;
    r.bob = s < 0 ? s * 2 : -s;
    r.armReach = s;
    r.mouth = Math.max(0, s) * 1 + Math.max(0, -s) * 0.3;
    r.eyeWide = Math.max(0, s);
    r.ripple = p * 1.5;
    r.amp = 1.3;
  } else if (state === 'death') {
    const shudder = bump(p, 0, 0.35);
    r.dx = Math.sin(p * 40) * 1.2 * shudder;
    r.bob = -seg(p, 0.15, 1) * 7;
    r.mouth = shudder;
    r.eyeWide = 1;
    r.stretch = 1 - seg(p, 0.3, 1) * 0.4;
    r.armReach = 0.4 * shudder;
    r.ripple = p * 2;
    r.amp = 1 + shudder;
  }
  return r;
}

/** Body outline built from a rippling spine (hood -> tail tip). */
function bodyPath(R: Rig): { path: Path2D; tail: [number, number] } {
  const base: [number, number, number][] = [
    [2.5, -28, 9],
    [2, -22.5, 8.6],
    [0.8, -17.5, 7.6],
    [-1, -13.4, 6.2],
    [-3.8, -10.4, 4.9],
    [-7.4, -8.6, 3.7],
    [-11.4, -8, 2.5],
    [-15.6, -8.8, 1.1],
  ];
  const n = base.length;
  const pts: [number, number, number][] = base.map(([x, y, w], i) => {
    const t = i / (n - 1);
    const st = 1 + (R.stretch - 1) * t;
    const ripple = Math.sin((R.ripple - t * 0.9) * TAU) * R.amp * t * 2.2;
    const along = i > 2 ? (x - base[2][0]) * (st - 1) : 0;
    return [x + along, y + ripple, w];
  });
  const front: number[] = [];
  const back: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0];
    let ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const nx = -ty;
    const ny = tx;
    const [x, y, w] = pts[i];
    front.push(x - nx * w, y - ny * w);
    back.push(x + nx * w, y + ny * w);
  }
  const tip = pts[n - 1];
  const tailTip: [number, number] = [tip[0] - 3, tip[1] + Math.sin((R.ripple - 1.1) * TAU) * R.amp * 1.5];
  const out: number[] = [pts[0][0] + 1.2, pts[0][1] - 10.5];
  out.push(...front, tailTip[0], tailTip[1]);
  for (let i = n - 1; i >= 0; i--) out.push(back[i * 2], back[i * 2 + 1]);
  return { path: smooth(out), tail: tailTip };
}

function arm(ctx: Ctx, R: Rig, far: boolean): void {
  const sx = far ? -1.5 : 3.5;
  const sy = far ? -21 : -19.5;
  const reach = R.armReach;
  const hx = sx + 9 + reach * 6 - (far ? 2 : 0);
  const hy = sy + 3 - reach * 2.5 + (far ? -1 : 0);
  const col = far ? rgba(VIO_D, 0.75) : rgba(VIO, 0.92);
  const path = new Path2D();
  // Tapered wisp from shoulder to wrist, sagging in the middle.
  const mx = (sx + hx) / 2;
  const my = (sy + hy) / 2 + 2.6;
  path.moveTo(sx, sy - 2.2);
  path.quadraticCurveTo(mx, my - 2.2, hx, hy - 0.9);
  path.lineTo(hx, hy + 0.9);
  path.quadraticCurveTo(mx, my + 1.6, sx, sy + 2.4);
  path.closePath();
  flat(ctx, path, col, OUT, 1.2);
  // Three hooked claw-wisps.
  for (let i = 0; i < 3; i++) {
    const a = -0.6 + i * 0.55 - reach * 0.25;
    const l = 3.4 - Math.abs(i - 1) * 0.6;
    const ex = hx + Math.cos(a) * l;
    const ey = hy + Math.sin(a) * l;
    const fp = new Path2D();
    fp.moveTo(hx - 0.2, hy - 0.8);
    fp.quadraticCurveTo(ex, ey - 1.2, ex + 0.9, ey + 0.8);
    fp.quadraticCurveTo(ex - 0.6, ey, hx, hy + 0.8);
    fp.closePath();
    flat(ctx, fp, far ? rgba(VIO_D, 0.8) : VIO_L, OUT, 0.8);
  }
}

/** The snuffed-wick smoke curl rising from the hood tip. */
function wick(ctx: Ctx, x: number, y: number, p: number, alpha: number): void {
  if (alpha <= 0.02) return;
  const ph = p * TAU;
  ctx.save();
  ctx.globalAlpha *= alpha;
  // Charred wick stub.
  ctx.strokeStyle = OUT;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + 1);
  ctx.quadraticCurveTo(x + 0.4, y - 1, x - 0.4, y - 2.2);
  ctx.stroke();
  // Curling smoke ribbon.
  const pts: number[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    pts.push(x - 0.4 + Math.sin(ph + t * 5) * (1 + t * 2.6) - t * 2, y - 2.2 - t * 11);
  }
  curve(ctx, pts, rgba(SMOKE, 0.75), 1.4);
  curve(ctx, pts.slice(0, 8), rgba('#e6e0f2', 0.7), 0.6);
  ctx.restore();
}

function face(ctx: Ctx, R: Rig, hx: number, hy: number, eyeAlpha: number): void {
  // Hollow inside the hood.
  const hollow = smooth([hx - 3.4, hy - 4.4, hx + 1.6, hy - 6.4, hx + 6.2, hy - 4.2, hx + 7, hy + 1.2, hx + 5, hy + 6.2, hx + 0.4, hy + 6.8, hx - 3.4, hy + 3.4]);
  flat(ctx, hollow, HOLLOW, OUT, 1.1);
  // Lighter hood rim on the top-left edge.
  ctx.save();
  ctx.clip(hollow);
  flat(ctx, ellipse(hx + 4.5, hy + 4.5, 6, 6), rgba('#2a1848', 0.9), false);
  ctx.restore();
  // Pale, lantern-less eyes: tilted, slightly mournful, glowing.
  ctx.save();
  ctx.globalAlpha *= eyeAlpha;
  const ew = 1 + R.eyeWide * 0.35;
  glow(ctx, hx + 2.3, hy - 0.6, 6, VIO_L, 0.45);
  for (const [ex, ey, s] of [
    [hx + 0.4, hy - 0.6, 0.85],
    [hx + 4.3, hy - 0.9, 1],
  ] as const) {
    if (R.squint) {
      curve(ctx, [ex - 1.4 * s, ey, ex, ey - 0.8, ex + 1.4 * s, ey], EYE, 1);
    } else {
      glow(ctx, ex, ey, 3, EYE, 0.5);
      flat(ctx, smooth([ex - 1.3 * s * ew, ey + 0.2, ex - 0.2, ey - 1.9 * s * ew, ex + 1.4 * s * ew, ey - 0.5, ex + 0.6, ey + 1.4 * s * ew]), EYE, false);
    }
  }
  ctx.restore();
  // Wailing mouth.
  if (R.mouth > 0.1) {
    const m = R.mouth;
    flat(ctx, ellipse(hx + 2.6, hy + 3.6, 1.1 + m * 0.9, 0.6 + m * 1.8), '#06030d', rgba(VIO_L, 0.6), 0.6);
  }
}

function drawShade(ctx: Ctx, R: Rig, p: number, eyeAlpha: number): void {
  ctx.save();
  ctx.translate(R.dx, R.bob);
  ctx.translate(0, -14);
  ctx.rotate(R.lean);
  ctx.translate(0, 14);
  arm(ctx, R, true);
  // Flame-like licks streaming off the back of the hood.
  for (let i = 0; i < 3; i++) {
    const ph = Math.sin((p * 2 + i * 0.33) * TAU);
    const by = -33 + i * 4.6;
    const bx = -4.5 - i * 1.4;
    const len = 5.5 - i * 0.8 + ph * 1.2 + (R.stretch - 1) * 8;
    const lick = new Path2D();
    lick.moveTo(bx + 1.5, by - 1.8);
    lick.quadraticCurveTo(bx - len * 0.5, by - 2.6 + ph, bx - len, by - 0.6 + ph * 1.4);
    lick.quadraticCurveTo(bx - len * 0.45, by + 0.6, bx + 1.5, by + 2.2);
    lick.closePath();
    flat(ctx, lick, rgba(VIO, 0.85), rgba(OUT, 0.8), 1);
  }
  const { path, tail } = bodyPath(R);
  // Translucent body: solid at the hood, thinning to nothing down the tail.
  const fill = lgrad(ctx, 4, -38, -16, -6, [
    [0, rgba(VIO_L, 0.96)],
    [0.3, rgba(VIO, 0.92)],
    [0.7, rgba('#5326a3', 0.66)],
    [1, rgba('#4a1f99', 0.12)],
  ]);
  ctx.fillStyle = fill;
  ctx.fill(path);
  // Cel shading: dark crescent bottom-right, light crescent top-left.
  ctx.save();
  ctx.clip(path);
  const q = new Path2D();
  q.rect(-1e3, -1e3, 2e3, 2e3);
  q.addPath(path, new DOMMatrix().translate(-2.4, -2.2));
  ctx.fillStyle = rgba(VIO_D, 0.55);
  ctx.fill(q, 'evenodd');
  const q2 = new Path2D();
  q2.rect(-1e3, -1e3, 2e3, 2e3);
  q2.addPath(path, new DOMMatrix().translate(1.6, 1.8));
  ctx.fillStyle = rgba('#e3d6ff', 0.5);
  ctx.fill(q2, 'evenodd');
  // Inner currents.
  const cur = (k: number) => Math.sin((p * 2 + k) * TAU) * 0.8;
  curve(ctx, [-4, -26 + cur(0), -3, -18, -6, -12 + cur(0.3), -11, -9.5], rgba('#d9ccff', 0.4), 0.8);
  curve(ctx, [1, -12 + cur(0.5), -3, -9.5, -8, -7.5 + cur(0.2)], rgba('#d9ccff', 0.3), 0.7);
  ctx.restore();
  // Outline: bold at the hood, fading out along the tail.
  ctx.strokeStyle = lgrad(ctx, 4, -38, -16, -6, [
    [0, rgba(OUT, 1)],
    [0.55, rgba(OUT, 0.85)],
    [1, rgba(OUT, 0.05)],
  ]);
  ctx.lineWidth = 1.5;
  ctx.stroke(path);
  // Tail-tip motes.
  const rnd = prand(5);
  for (let i = 0; i < 4; i++) {
    const ph = (p + i / 4) % 1;
    const mx = tail[0] - ph * 6 + rnd() * 3;
    const my = tail[1] - 1 + Math.sin(ph * TAU + i) * 2 - ph * 2;
    twinkle(ctx, mx, my, 1.1 + rnd() * 0.6, VIO_L, Math.sin(ph * Math.PI) * 0.9);
  }
  face(ctx, R, 3.6, -27, eyeAlpha);
  wick(ctx, 3.6, -38.2, p, 1);
  arm(ctx, R, false);
  ctx.restore();
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  const dying = state === 'death';
  ctx.globalAlpha = 1;
  const lift = -R.bob;
  groundShadow(ctx, 9 - lift * 0.15, 3.2, 0.24 - lift * 0.006, R.dx * 0.5, 0);
  // A faint gloom haze under the shade.
  glow(ctx, R.dx * 0.5, -2, 8, VIO_D, 0.2);

  // The shade is drawn a touch larger than its rig so it reads as a medium enemy.
  ctx.scale(1.12, 1.12);
  if (!dying) {
    drawShade(ctx, R, p, 1);
    return;
  }
  // Death: dissolve from the tail upward. Draw the body, then bite holes out
  // of it with destination-out (only the body occupies that area), then add
  // rising wisps; the eyes hang on a moment longer.
  const d = seg(p, 0.22, 0.95);
  ctx.save();
  drawShade(ctx, R, p, 1 - seg(p, 0.78, 1));
  ctx.globalCompositeOperation = 'destination-out';
  const rnd = prand(17);
  const front = -6 + R.bob - d * 40; // dissolve line climbing up the body
  for (let i = 0; i < 44; i++) {
    const x = -20 + rnd() * 36 + R.dx;
    const y = -44 + rnd() * 36 + Math.min(0, R.bob);
    const below = clamp01((y - front) / 10);
    const r = below * (1.2 + rnd() * 3.2) * (0.4 + d);
    if (r < 0.2) continue;
    ctx.fillStyle = `rgba(0,0,0,${Math.min(1, 0.5 + below)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // Peeling wisps drifting up.
  const r2 = prand(9);
  for (let i = 0; i < 9; i++) {
    const t = clamp01(d * 1.3 - i * 0.07);
    if (t <= 0 || t >= 1) continue;
    const x0 = -12 + r2() * 22 + R.dx;
    const y0 = -10 - r2() * 24 + R.bob;
    const y = y0 - easeIn(t) * 18 - t * 6;
    const x = x0 + Math.sin(t * 6 + i) * 3;
    const a = Math.sin(t * Math.PI);
    curve(ctx, [x, y + 5, x + 1.6, y + 2.5, x - 0.8, y, x + 0.4, y - 2.5], rgba(i % 2 ? VIO_L : VIO, 0.85 * a), 1.3);
  }
}

registerSprite('enemy:shade', {
  w: 80,
  h: 90,
  ax: 38,
  ay: 76,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  paint: (ctx, pose) => {
    paint(ctx, pose);
    if (pose.state === 'death') fadeAll(ctx, fade(pose.p, 0.7));
  },
});
