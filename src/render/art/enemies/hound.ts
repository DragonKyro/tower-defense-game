// Dusk Hound: a Gloam-maddened wolf. Dusky violet fur with bristling hackles,
// glowing Gloam eyes, a notched ear, a snarling drooling muzzle and a studded
// goblin collar. Wisps of Gloam smoke leak from its fur. Small enemy, ~30px
// to the ear tips, ~44px nose to tail. Faces right.
//
// The gallop is a proper rotary gallop: feet are planted in world space with
// a 38% duty factor, hind and fore pairs offset, and the spine flexes between
// "gathered" (t = 0) and "extended" (t = 0.5).

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, fade, flat, glow, groundShadow, limb, smooth, swing, TAU, wave, type Ctx } from '../kit';
import { C, INK, mix, shade, tint } from '../palette';
import { brow, ease, fadeOut, ik, lerp, puff, smear, span, spec, teeth, tufted } from './_rig1';

const FUR = '#5e4c74';
const FUR_D = '#3b2c50';
const FUR_L = '#8e7aae';
const FUR_FAR = shade(FUR, 0.3);
const BELLY = '#a395bb';
const BELLY_D = '#77689a';
const NOSE = '#2a1c2e';
const GLOAM = '#c08cff';
const EYE = '#f2e2ff';
const COLLAR = '#a8382f';

interface Q {
  /** Body pitch (radians, + = nose down). */
  pitch: number;
  /** World y of the body origin. */
  by: number;
  bx: number;
  /** Spine gather (+1 gathered, -1 stretched). */
  g: number;
  feet: [number, number][]; // hind far, hind near, fore far, fore near (world)
  /** Swing amount per leg (0 planted .. 1 mid-swing) for paw curl. */
  curl: number[];
  headA: number;
  headY: number;
  headX: number;
  jaw: number;
  tail: number;
  tailUp: number;
  eye: number;
  hackle: number;
  breathe: number;
  smear: number;
  tongue: number;
  dead: number;
}

const HIP: [number, number] = [-11, 0];
const SHO: [number, number] = [9, -1.5];
const BASE_Y = -17.5;

function gallopFoot(u: number, root: number, S: number, D: number, lift: number): [number, number, number] {
  const t = ((u % 1) + 1) % 1;
  if (t < D) return [root + S - (2 * S * t) / D, 0, 0];
  const s = (t - D) / (1 - D);
  return [root - S + 2 * S * ease(s), -lift * Math.sin(s * Math.PI), Math.sin(s * Math.PI)];
}

function pose4(pose: Pose): Q {
  const { state, p } = pose;
  const q: Q = {
    pitch: 0,
    by: BASE_Y,
    bx: 0,
    g: 0,
    feet: [
      [HIP[0] - 1.5, 0],
      [HIP[0] + 1.5, 0],
      [SHO[0] + 0.5, 0],
      [SHO[0] + 3, 0],
    ],
    curl: [0, 0, 0, 0],
    headA: 0.12,
    headY: 0,
    headX: 0,
    jaw: 0.1,
    tail: 0,
    tailUp: 0,
    eye: 1,
    hackle: 1,
    breathe: 0,
    smear: 0,
    tongue: 0,
    dead: 0,
  };
  if (state === 'idle') {
    // Stalking crouch: head low, hackles up, a rumbling snarl.
    q.breathe = wave(p) * 0.6;
    q.by = BASE_Y + 1 + wave(p) * 0.3;
    q.pitch = 0.06;
    q.headA = 0.26 + wave(p, 1, 0.15) * 0.04;
    q.headY = 2.5;
    q.jaw = 0.18 + Math.max(0, wave(p, 2)) * 0.12;
    q.tail = wave(p) * 0.25;
    q.tailUp = -0.25;
    q.hackle = 1.2 + wave(p, 1, 0.3) * 0.15;
    q.feet = [
      [HIP[0] - 2.5, 0],
      [HIP[0] + 0.5, 0],
      [SHO[0] + 1.5, 0],
      [SHO[0] + 4.5, 0],
    ];
  } else if (state === 'walk') {
    const D = 0.38;
    const S = 7.5;
    const g = Math.cos(p * TAU);
    q.g = g;
    const phase = [0, 0.1, 0.48, 0.58];
    const roots = [HIP[0] + 1.8 * g - 1, HIP[0] + 1.8 * g + 1, SHO[0] - g * 1.2, SHO[0] - g * 1.2 + 2];
    const lifts = [5, 5.5, 6, 6.5];
    for (let i = 0; i < 4; i++) {
      const [fx, fy, c] = gallopFoot(p - phase[i], roots[i], S, D, lifts[i]);
      q.feet[i] = [fx, fy];
      q.curl[i] = c;
    }
    // Rises into the gathered suspension, dips as the forelegs land.
    q.by = BASE_Y - 1.6 * Math.max(0, Math.cos((p - 0.92) * TAU)) + 1.1 * Math.max(0, Math.cos((p - 0.55) * TAU)) * 0.8;
    q.pitch = -0.07 * Math.sin(p * TAU + 0.4);
    q.headA = 0.1 - q.pitch * 0.7 + wave(p, 1, 0.3) * 0.05;
    q.headY = 0.5;
    q.jaw = 0.35 + wave(p, 1, 0.1) * 0.12;
    q.tongue = 1;
    q.tail = -0.15 + wave(p, 1, 0.25) * 0.35;
    q.tailUp = 0.25;
  } else if (state === 'attack') {
    const s = swing(p);
    const crouch = Math.max(0, -s);
    const lunge = Math.max(0, s);
    q.bx = -crouch * 3 + lunge * 6;
    q.by = BASE_Y + crouch * 2.5 - lunge * 2.5;
    q.pitch = crouch * 0.12 - lunge * 0.14;
    q.g = crouch * 0.8 - lunge;
    q.headA = 0.3 * crouch - 0.12 * lunge + 0.1;
    q.headY = crouch * 2;
    q.headX = lunge * 2;
    q.jaw = 0.25 + crouch * 0.4 + (p > 0.38 && p < 0.62 ? 1.1 : lunge * 0.2);
    q.hackle = 1.3;
    q.tail = -0.3 + lunge * 0.4;
    q.tailUp = 0.1 + lunge * 0.5;
    q.feet = [
      [HIP[0] - 3 - crouch * 1 + lunge * 1, 0],
      [HIP[0] - 0.5 - crouch * 1, 0],
      [SHO[0] + 1 - crouch * 2 + lunge * 9, -lunge * 6],
      [SHO[0] + 3 - crouch * 2 + lunge * 11, -lunge * 7],
    ];
    q.curl = [0, 0, lunge * 0.6, lunge * 0.6];
    q.smear = p > 0.36 && p < 0.7 ? 1 - Math.abs(p - 0.52) / 0.18 : 0;
  } else if (state === 'death') {
    // Yelp and rear back, then collapse belly-down with the legs splayed.
    const yelp = Math.sin(span(p, 0, 0.3) * Math.PI);
    const d = ease(span(p, 0.18, 0.55));
    q.dead = d;
    q.bx = -yelp * 2 - d * 1;
    q.by = lerp(BASE_Y - yelp * 2, -7, d);
    q.pitch = -yelp * 0.2 + d * 0.06;
    q.headA = lerp(-0.5 * yelp, 0.75, d);
    q.headY = d * 3.4;
    q.jaw = 0.6 * yelp + d * 0.3;
    q.tongue = d;
    q.eye = 1 - span(p, 0.3, 0.6);
    q.hackle = 1 - d * 0.6;
    q.tail = lerp(0.2, -0.9, d);
    q.tailUp = -0.8 * d;
    q.feet = [
      [lerp(HIP[0] - 2, HIP[0] - 12, d), 0],
      [lerp(HIP[0] + 1, HIP[0] - 9, d), 0],
      [lerp(SHO[0] + 1, SHO[0] + 9, d), 0],
      [lerp(SHO[0] + 3, SHO[0] + 12, d), 0],
    ];
  }
  return q;
}

function legHind(ctx: Ctx, hx: number, hy: number, f: [number, number], curl: number, far: boolean): void {
  const col = far ? FUR_FAR : FUR;
  const dk = far ? shade(FUR_D, 0.2) : FUR_D;
  const px = f[0];
  const py = f[1] - 1.2;
  // Hock sits behind and above the paw; it folds up during the swing.
  const hkx = px - 2.4 - curl * 1.6;
  const hky = py - 5.2 + curl * 0.8;
  const [kx, ky] = ik(hx, hy, hkx, hky, 8.6, 7.2, 1);
  limb(ctx, hkx, hky, px, py, 1.6, { fill: col, shade: dk }, 1.5);
  limb(ctx, kx, ky, hkx, hky, 2.3, { fill: col, shade: dk }, 1.7);
  limb(ctx, hx, hy, kx, ky, 3.6, { fill: col, shade: dk }, 2.6);
  paw(ctx, px, py, curl, far);
}

function legFore(ctx: Ctx, sx: number, sy: number, f: [number, number], curl: number, far: boolean): void {
  const col = far ? FUR_FAR : FUR;
  const dk = far ? shade(FUR_D, 0.2) : FUR_D;
  const px = f[0];
  const py = f[1] - 1.2;
  const wx = px - 0.4 - curl * 2.2;
  const wy = py - 3.2 + curl * 0.6;
  const [ex, ey] = ik(sx, sy, wx, wy, 7.4, 8.6, -1);
  limb(ctx, wx, wy, px, py, 1.6, { fill: col, shade: dk }, 1.5);
  limb(ctx, ex, ey, wx, wy, 2.1, { fill: col, shade: dk }, 1.7);
  limb(ctx, sx, sy, ex, ey, 3.2, { fill: col, shade: dk }, 2.2);
  paw(ctx, px, py, curl, far);
}

function paw(ctx: Ctx, x: number, y: number, curl: number, far: boolean): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(curl * 0.9);
  blob(ctx, smooth([-1.8, -1, 0.6, -1.8, 3.2, -0.6, 3.4, 1.2, -1.8, 1.2]), { fill: far ? shade(BELLY_D, 0.25) : BELLY_D, shade: shade(BELLY_D, 0.4), lw: 1.1, so: [0.5, 0.6] });
  // Claws.
  ctx.strokeStyle = '#efe6d8';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(2.6, 0.9);
  ctx.lineTo(3.8, 1.5);
  ctx.moveTo(1.4, 1.1);
  ctx.lineTo(2.4, 1.7);
  ctx.stroke();
  ctx.restore();
}

function tailPath(bx: number, by: number, a: number, up: number): Path2D {
  // Bushy tail streaming back from the rump; `a` swishes, `up` lifts it.
  const pts: number[] = [];
  const n = 5;
  const spine: [number, number][] = [[bx, by]];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    // Elevation of each segment (+ = up): lifts at the root, droops / swishes at the tip.
    const el = 0.25 + up * 0.7 - (0.2 + a) * t * 1.4;
    const [px, py] = spine[i - 1];
    spine.push([px - Math.cos(el) * 3.3, py - Math.sin(el) * 3.3]);
  }
  const wid = (t: number) => Math.max(0.4, 0.5 + 3.7 * Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.92 + 0.25));
  for (let i = 0; i <= n; i++) {
    const [x, y] = spine[i];
    pts.push(x, y - wid(i / n));
  }
  for (let i = n; i >= 0; i--) {
    const [x, y] = spine[i];
    pts.push(x, y + wid(i / n) * 0.8);
  }
  return tufted(pts, 0.9, 2, 13);
}

function head(ctx: Ctx, q: Q, pose: Pose): void {
  const jaw = q.jaw;
  // Far ear.
  blob(ctx, smooth([-1.6, -5, 0.4, -13.2, 2.8, -5.6]), { fill: FUR_FAR, shade: FUR_D, lw: 1.2 });
  // Lower jaw (hinged at the back of the mouth).
  ctx.save();
  ctx.translate(2.4, 2.6);
  ctx.rotate(jaw * 0.55);
  if (jaw > 0.15) {
    flat(ctx, smooth([-1, -1.6, 9, -1.4, 10.4, 0.4, 0, 1.4]), '#6a1f2c', false);
    if (q.tongue > 0.2) {
      blob(ctx, smooth([2, -0.2, 9.4, -0.6, 12.4 + q.tongue * 2, 1.4 + q.tongue * 2.4, 10.4, 2.6 + q.tongue * 1.6, 6, 0.8]), { fill: '#e8798a', shade: '#b94a62', lw: 0.9, so: [0.4, 0.5] });
    }
  }
  blob(ctx, smooth([-1.8, -0.6, 5, -0.2, 10.6, 0.2, 10.2, 1.8, 4, 3.2, -1.8, 2.4]), { fill: BELLY, shade: BELLY_D, lw: 1.2, so: [0.5, 0.8] });
  teeth(ctx, 3, -0.2, 9.6, 0.1, 4, 1.2, -1);
  // Lower fang.
  blob(ctx, smooth([8.2, 0.2, 9, -2.6, 9.8, 0.2]), { fill: '#fff6e0', light: false, shade: '#d8c8a8', lw: 0.6, so: [0.3, 0.3] });
  ctx.restore();

  // Skull with a cheek ruff.
  const ruff = tufted([-7.6, -2.6, -4, -6.8, 1, -6.2, 2, 3.6, -3, 6.4, -7.8, 3.6], 1.3, 2, 21);
  blob(ctx, ruff, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.3, so: [1, 1.2] });
  const skull = smooth([-5.6, -1.4, -3.4, -6.4, 2.4, -6.8, 6.4, -3.8, 7.6, -1, 5.6, 3.2, -1, 4.4, -5.4, 2.4]);
  blob(ctx, skull, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.4, so: [1.2, 1.6] });
  // Long snarling muzzle.
  const muz = smooth([3.6, -4.2, 9, -3.2, 14.2, -1.6, 15, 0.6, 13.6, 2.6, 8, 3.2, 3.4, 3.4]);
  blob(ctx, muz, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.3, so: [0.8, 1.2] });
  ctx.save();
  ctx.clip(muz);
  // Pale lip / underside of the muzzle.
  flat(ctx, ellipse(9.6, 3.6, 6.4, 2.2), BELLY, false);
  ctx.restore();
  // Snarl wrinkles.
  ctx.strokeStyle = FUR_D;
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(6.2 + i * 1.8, -3.2 + i * 0.3);
    ctx.quadraticCurveTo(6.8 + i * 1.8, -2.2 + i * 0.3, 6.4 + i * 1.8, -1.4 + i * 0.3);
    ctx.stroke();
  }
  // Upper teeth + big fang visible under the curled lip.
  teeth(ctx, 5, 2.9, 13.4, 2.4, 5, 1.1 + jaw * 0.6, 1);
  blob(ctx, smooth([10.6, 2.4, 11.6, 6 + jaw * 0.8, 12.4, 2.4]), { fill: '#fff6e0', light: false, shade: '#d8c8a8', lw: 0.7, so: [0.3, 0.3] });
  // Nose.
  blob(ctx, ellipse(14.4, -0.9, 1.9, 1.5, -0.2), { fill: NOSE, shade: false, light: '#5a4a62', lw: 1 });
  spec(ctx, 13.9, -1.5, 0.5);
  // Drool strand.
  if (pose.state !== 'death') {
    const dl = 2 + wave(pose.p, 1) * 0.8 + jaw * 1.5;
    ctx.strokeStyle = 'rgba(220,235,255,0.75)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(12.4, 3.2);
    ctx.quadraticCurveTo(12.8, 3.2 + dl * 0.6, 12.2, 3.2 + dl);
    ctx.stroke();
    flat(ctx, circle(12.2, 3.4 + dl, 0.55), '#dfefff', false);
  }
  // Glowing Gloam eye under a furious brow.
  if (q.eye > 0.05) {
    glow(ctx, 4.6, -2.4, 5.2 * q.eye, GLOAM, 0.85 * q.eye);
    glow(ctx, 4.8, -2.4, 2.2 * q.eye, '#ffffff', 0.5 * q.eye);
    flat(ctx, smooth([1.8, -1.6, 4.2, -4.2, 7.2, -2.8, 4.8, -0.8]), mix('#3a2a50', EYE, q.eye), INK, 0.8);
    flat(ctx, ellipse(4.9, -2.5, 0.9, 0.75), '#ffffff', false);
  } else {
    // Snuffed: a shut, curved lid.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(2.6, -2.4);
    ctx.quadraticCurveTo(4.4, -1.4, 6.4, -2.6);
    ctx.stroke();
  }
  brow(ctx, 0.8, -5.2, 7.8, -3.2, 1.6);
  // Scar across the brow.
  ctx.strokeStyle = BELLY;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(1.2, -6.6);
  ctx.lineTo(3.2, -3.8);
  ctx.stroke();
  // Near ear: tall, with a ragged notch bitten out.
  const ear = smooth([-3.4, -4, -2.6, -9, -3.4, -14.6, -0.6, -11.4, 0.6, -12.2, 1.4, -5.2]);
  blob(ctx, ear, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.3, so: [0.6, 0.9] });
  flat(ctx, smooth([-2, -5, -2.2, -11, 0.2, -6]), '#c98aa8', false);
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const q = pose4(pose);
  const cp = Math.cos(q.pitch);
  const sp = Math.sin(q.pitch);
  const W = (lx: number, ly: number): [number, number] => [q.bx + lx * cp - ly * sp, q.by + lx * sp + ly * cp];
  const g = q.g;
  const hipL: [number, number] = [HIP[0] + 1.8 * g, HIP[1] + q.dead * 0.5];
  const shoL: [number, number] = [SHO[0] - 1.2 * g, SHO[1]];
  const arch = 1.6 * g;

  groundShadow(ctx, 21, 5.4, 0.32, 1, 0);

  // Gloam smoke trailing from the fur.
  const smoke = (k: number, alpha: number) => {
    for (let i = 0; i < 4; i++) {
      const t = ((p + i / 4 + k) % 1 + 1) % 1;
      const [wx, wy] = W(-14 + i * 5 - t * 10, -6 - t * 7);
      puff(ctx, wx, wy, 2.4 + t * 3, '#2a1a40', alpha * (1 - t));
    }
  };
  if (state !== 'death') smoke(0, 0.32);

  // ---------------------------------------------------------- far legs
  const [hxF, hyF] = W(hipL[0] - 0.6, hipL[1] + 1);
  const [sxF, syF] = W(shoL[0] - 0.8, shoL[1] + 2.4);
  legHind(ctx, hxF, hyF, q.feet[0], q.curl[0], true);
  legFore(ctx, sxF, syF, q.feet[2], q.curl[2], true);

  const [hxN, hyN] = W(hipL[0] + 0.6, hipL[1] + 1.2);
  const [sxN, syN] = W(shoL[0] + 1, shoL[1] + 2.6);

  // ---------------------------------------------------------- tail
  ctx.save();
  ctx.translate(q.bx, q.by);
  ctx.rotate(q.pitch);
  const tp = tailPath(hipL[0] - 3.4, hipL[1] - 2.8, q.tail, q.tailUp);
  blob(ctx, tp, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.3, so: [0.8, 1.2] });
  ctx.restore();

  // ---------------------------------------------------------- near legs (roots tucked under the body)
  legHind(ctx, hxN, hyN, q.feet[1], q.curl[1], false);
  legFore(ctx, sxN, syN, q.feet[3], q.curl[3], false);

  // ---------------------------------------------------------- body
  ctx.save();
  ctx.translate(q.bx, q.by);
  ctx.rotate(q.pitch);
  const [hx, hy] = hipL;
  const [sx, sy] = shoL;
  const mid = (hx + sx) / 2;
  const br = q.breathe;
  const body = smooth([
    hx - 6.4, hy + 3.4,
    hx - 6.2, hy - 3.4,
    hx - 2, hy - 5.6 - arch * 0.5,
    mid - 1, Math.min(hy, sy) - 5.6 - arch,
    sx - 1, sy - 6.4,
    sx + 5.6, sy - 2.4,
    sx + 6.8, sy + 4.4 + br * 0.3,
    sx + 2.4, sy + 9.6 + br,
    mid + 1, sy + 7.4 - arch * 0.4 + br * 0.5,
    hx + 4.6, hy + 5.8,
    hx + 1, hy + 7.4,
  ]);
  blob(ctx, body, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.5, so: [1.6, 2.2] });
  ctx.save();
  ctx.clip(body);
  // Pale chest + belly.
  flat(ctx, ellipse(sx + 3, sy + 8.4, 5.6, 4.6), BELLY, false);
  flat(ctx, ellipse(mid + 1, sy + 9.8, 7, 2.6), BELLY_D, false);
  ctx.restore();
  // Muscle creases: the near haunch and shoulder blade.
  const thighA = Math.atan2(q.feet[1][1] - 1 - hyN, q.feet[1][0] - hxN) - q.pitch;
  ctx.strokeStyle = FUR_D;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(hx, hy + 0.6, 4.6, thighA - 2.2, thighA + 0.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(sx - 2.6, sy - 3.6);
  ctx.quadraticCurveTo(sx - 3.6, sy + 1.6, sx - 0.4, sy + 5.4);
  ctx.stroke();
  ctx.strokeStyle = FUR_L;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(hx - 0.6, hy - 0.2, 3.4, -2.6, -1.4);
  ctx.stroke();
  // Bristling hackles along the spine and shoulders.
  const hk = q.hackle;
  const mane = tufted([hx - 1, hy - 4.4, mid - 2, Math.min(hy, sy) - 5.6 - arch - hk * 1.6, sx - 1, sy - 7.2 - hk * 2.6, sx + 4.4, sy - 4.6 - hk * 1.3, sx + 3, sy + 0.4, mid, sy - 2.4, hx + 2, hy - 1.6], 1.6 * hk, 2, 31);
  blob(ctx, mane, { fill: shade(FUR, 0.2), shade: FUR_D, light: FUR_L, lw: 1.3, so: [0.9, 1.4] });
  ctx.restore();

  // ---------------------------------------------------------- head + collar
  ctx.save();
  ctx.translate(q.bx, q.by);
  ctx.rotate(q.pitch);
  const nx = sx + 7.6 + q.headX;
  const ny = sy - 5.6 + q.headY;
  if (q.smear > 0) smear(ctx, nx + 4, ny + 2, 13, -0.9, 0.9, q.smear * 0.7);
  // Neck bridging the shoulders and head.
  blob(ctx, smooth([sx - 1, sy - 5, nx - 2, ny - 6, nx + 2, ny + 1, sx + 6, sy + 5]), { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.3, so: [1, 1.2] });
  ctx.save();
  ctx.translate(nx, ny);
  ctx.rotate(q.headA);
  ctx.scale(1.22, 1.22);
  head(ctx, q, pose);
  ctx.restore();
  // Studded goblin collar around the neck.
  ctx.save();
  ctx.translate(sx + 4.4 + q.headX * 0.4, sy - 1.2 + q.headY * 0.4);
  ctx.rotate(-0.5);
  const col = capsule(0, -5, 0, 4.6, 1.7);
  blob(ctx, col, { fill: COLLAR, shade: shade(COLLAR, 0.35), lw: 1.1, so: [0.5, 0.6] });
  for (let i = 0; i < 3; i++) {
    const y = -3.4 + i * 3.2;
    flat(ctx, smooth([0.6, y - 1, 3.2, y, 0.6, y + 1]), '#9aa0aa', INK, 0.6);
  }
  // Dangling iron tag.
  flat(ctx, circle(0.6, 6.6, 1.3), C.bronze, INK, 0.7);
  ctx.restore();
  ctx.restore();

  if (state === 'death') {
    // Gloam smoke boils out as it collapses.
    const k = span(p, 0.3, 1);
    for (let i = 0; i < 5; i++) {
      const t = (k + i * 0.17) % 1;
      const x = -10 + i * 5 + Math.sin(i * 2 + t * 4) * 2;
      puff(ctx, x, -6 - t * 22, 3 + t * 4, '#3a2456', 0.5 * (1 - t) * Math.min(1, k * 3));
    }
    fadeOut(ctx, fade(p, 0.6));
  }
}

registerSprite('enemy:hound', {
  w: 96,
  h: 64,
  ax: 46,
  ay: 52,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  paint,
});

void tint;
