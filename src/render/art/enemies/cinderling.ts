// Cinderling (Act III): a hissing shard broken off a Magma Golem. A jagged
// lump of basalt with a molten grin, glowing slit eyes, a smouldering crest of
// flame and stubby little legs. Small enemy (~28px).
// idle = hisses steam, walk = a fast scuttle shedding embers,
// attack = rear back and lunge-chomp, death = cools to grey and crumbles.

import { registerSprite, type Pose } from '../../sprites';
import { circle, fade, flat, glow, groundShadow, poly, prand, smooth, swing, wave, type Ctx } from '../kit';
import { INK, mix, rgba, shade } from '../palette';
import { blob, crack, easeOut, fadeAll, fire, lerp, limb, puff, rock, seg, sparks } from './_rig2';

const BAS = '#4a3f4c';
const BAS_D = '#2a222e';
const BAS_L = '#7a6d80';
const LAVA = '#ff7a2a';
const LAVA_L = '#ffd36a';
const CORE = '#fff1b0';
const COLD = '#8b8288';

/** Polygon with slightly rounded corners (crisp rock facets). */
function facet(pts: number[], k = 0.16): Path2D {
  const n = pts.length / 2;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = pts[i * 2];
    const y0 = pts[i * 2 + 1];
    const x1 = pts[((i + 1) % n) * 2];
    const y1 = pts[((i + 1) % n) * 2 + 1];
    out.push(lerp(x0, x1, k), lerp(y0, y1, k), lerp(x0, x1, 1 - k), lerp(y0, y1, 1 - k));
  }
  return smooth(out);
}

interface Rig {
  bob: number;
  lean: number;
  dx: number;
  lN: number;
  lF: number;
  mouth: number;
  hiss: number;
  heat: number;
  armA: number;
}

function rig(pose: Pose): Rig {
  const { state, p, f } = pose;
  const r: Rig = { bob: 0, lean: 0.1, dx: 0, lN: 0, lF: 0, mouth: 0.35, hiss: 0, heat: 0.85 + 0.15 * wave(p, 2), armA: 0.4 };
  if (state === 'idle') {
    r.bob = (f % 2) * -0.6;
    r.hiss = f === 1 || f === 2 ? (f === 1 ? 0.4 : 0.9) : 0;
    r.mouth = f === 1 || f === 2 ? 0.8 : 0.35;
  } else if (state === 'walk') {
    const w = wave(p, 1);
    r.bob = -Math.abs(wave(p, 1)) * 1.8;
    r.lean = 0.24;
    r.lN = w * 0.9;
    r.lF = -w * 0.9;
    r.armA = 0.4 - w * 0.6;
    r.mouth = 0.5;
  } else if (state === 'attack') {
    const s = swing(p);
    r.lean = 0.1 + s * 0.35;
    r.dx = s * 3.5;
    r.bob = s < 0 ? 0 : -s * 2.5;
    r.mouth = s < 0 ? 0.3 - s * 0.4 : 0.4 + s * 0.8;
    r.hiss = Math.max(0, -s);
    r.heat = 1 + Math.max(0, s) * 0.5;
    r.armA = 0.4 + s * 1;
  } else if (state === 'death') {
    r.heat = 1 - seg(p, 0, 0.5);
    r.mouth = 0.9 - seg(p, 0, 0.5) * 0.6;
    r.lean = -0.2 * seg(p, 0, 0.25);
  }
  return r;
}

function leg(ctx: Ctx, hx: number, hy: number, a: number, far: boolean, cold: number): void {
  const fx = hx + Math.sin(a) * 5;
  const fy = Math.min(-1, hy + Math.cos(a) * 5);
  const col = mix(far ? shade(BAS, 0.25) : BAS, COLD, cold);
  limb(ctx, hx, hy, fx, fy, 1.8, { fill: col, shade: BAS_D, light: BAS_L, lw: 1.2 });
  blob(ctx, facet([fx - 2.4, 0, fx - 1.8, -2.4, fx + 2.8, -2.6, fx + 3.8, 0]), { fill: col, shade: BAS_D, light: BAS_L, lw: 1.1, so: [0.8, 0.8] });
}

function drawBody(ctx: Ctx, R: Rig, p: number, cold: number): void {
  const heat = R.heat;
  const hipY = -5.5 + R.bob;
  leg(ctx, -2.5, hipY, -R.lF, true, cold);
  ctx.save();
  ctx.translate(R.dx, hipY);
  ctx.rotate(R.lean);
  ctx.translate(0, -hipY);
  // Far claw-arm.
  limb(ctx, -3, hipY - 7, -3 - Math.sin(-R.armA) * 4, hipY - 7 + 4, 1.3, { fill: mix(shade(BAS, 0.25), COLD, cold), shade: BAS_D, lw: 1.1 });
  ctx.restore();
  leg(ctx, 2.5, hipY, R.lN, false, cold);

  ctx.save();
  ctx.translate(R.dx, hipY);
  ctx.rotate(R.lean);
  ctx.translate(0, -hipY);
  const y = hipY;
  // Smouldering crest on top (behind the shard tip).
  if (heat > 0.25) {
    glow(ctx, -3, y - 17, 10 * heat, LAVA, 0.45);
    // A mohawk of flame along the back ridge, streaming backward.
    fire(ctx, -7.4, y - 9.6, 4.4 * heat, 7 * heat, -4 + wave(p, 2, 0.6) * 1, { lw: 1 });
    fire(ctx, -5, y - 14.4, 5.4 * heat, 10 * heat, -4.6 + wave(p, 2) * 1.4, { lw: 1 });
    fire(ctx, -1, y - 16.6, 4.6 * heat, 7.4 * heat, -3.2 + wave(p, 2, 0.3) * 1.1, { lw: 1 });
  } else {
    puff(ctx, -2 - p * 2, y - 19 - p * 8, 2.4 + p * 3, '#6a5f66', 0.6 * (1 - p), 4);
  }
  // The shard: a jagged basalt lump with its point swept back.
  const body = facet([-7.4, y + 1.2, -9, y - 6, -6.6, y - 13.4, -2.4, y - 15.6, -5.6, y - 21, 1.6, y - 17.6, 6.6, y - 13, 9.4, y - 6.4, 8.6, y + 0.6, 1, y + 2.4]);
  const fill = mix(BAS, COLD, cold);
  blob(ctx, body, { fill, shade: BAS_D, light: BAS_L, so: [2, 2.2], lw: 1.6 });
  ctx.save();
  ctx.clip(body);
  flat(ctx, poly([-8, y - 6, -6.6, y - 13.4, -2.4, y - 15.6, -3, y - 9]), rgba(BAS_L, 0.5), false);
  ctx.restore();
  // Lava seams.
  crack(ctx, [-7.5, y - 3, -4, y - 5, -2, y - 9.6, -4.2, y - 14], heat, LAVA, LAVA_L, 1.3);
  crack(ctx, [-2, y - 9.6, 1.6, y - 13.4], heat * 0.9, LAVA, LAVA_L, 1.1);
  crack(ctx, [-4, y - 5, -1, y - 1, 4, y + 1.4], heat * 0.8, LAVA, LAVA_L, 1.1);
  // Glowing slit eyes under a cracked brow.
  const e = heat;
  for (const [ex, ey, w] of [
    [2.2, y - 9.6, 1.9],
    [6.3, y - 9.4, 2.3],
  ] as const) {
    if (e > 0.1) glow(ctx, ex, ey, 5 * e, LAVA_L, 0.7 * e);
    flat(ctx, poly([ex - w, ey - 1.1, ex + w, ey - 0.3, ex + w * 0.7, ey + 1.1, ex - w * 0.8, ey + 0.6]), mix(COLD, '#fff3b8', e), INK, 0.8);
    if (e > 0.1) flat(ctx, circle(ex + 0.2, ey, 0.45), CORE, false);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0.6, y - 12.4);
  ctx.lineTo(4.2, y - 10.8);
  ctx.moveTo(4.6, y - 11);
  ctx.lineTo(8.4, y - 12);
  ctx.stroke();
  // Molten hissing mouth with shard teeth.
  const m = R.mouth;
  const mouth = poly([1, y - 5.6, 4.6, y - 5, 8.8, y - 6.2, 8, y - 4.6 + m * 1.8, 4.6, y - 3.6 + m * 2.2, 1.6, y - 4.4 + m * 1.2]);
  flat(ctx, mouth, mix('#5a1a10', '#2a2226', cold), INK, 1);
  if (heat > 0.1) {
    ctx.save();
    ctx.clip(mouth);
    glow(ctx, 5, y - 4.4, 4, LAVA_L, 0.9 * heat);
    ctx.restore();
  }
  ctx.fillStyle = '#e8dcd0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 3; i++) {
    const tx = 2.2 + i * 2.2;
    ctx.beginPath();
    ctx.moveTo(tx, y - 5.4 + i * 0.05);
    ctx.lineTo(tx + 0.7, y - 4);
    ctx.lineTo(tx + 1.4, y - 5.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Near claw-arm.
  const sx = 5.5;
  const sy = y + 0.2;
  const hx = sx + Math.sin(R.armA + 0.5) * 3.8;
  const hy = Math.min(y + 3.4, sy + Math.cos(R.armA + 0.5) * 3.8);
  limb(ctx, sx, sy, hx, hy, 1.4, { fill, shade: BAS_D, light: BAS_L, lw: 1.1 });
  blob(ctx, facet([hx - 1.6, hy - 1, hx + 1.8, hy - 1.4, hx + 2.4, hy + 1.6, hx - 0.6, hy + 1.6]), { fill, shade: BAS_D, light: false, lw: 1 });
  ctx.restore();

  if (R.hiss > 0) {
    // Steam hissing out of the mouth.
    const h = R.hiss;
    puff(ctx, R.dx + 11 + h * 4, hipY - 6 - h * 3, 1.6 + h * 2.2, '#f1ece6', 0.8 * h, 6);
    puff(ctx, R.dx + 14 + h * 6, hipY - 9 - h * 4, 1 + h * 1.6, '#f1ece6', 0.5 * h, 9);
  }
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  const dying = state === 'death';
  ctx.globalAlpha = 1;
  groundShadow(ctx, 9.5, 3.4);
  if (!dying) glow(ctx, 0, -2, 9, LAVA, 0.16 * R.heat);

  if (!dying || p < 0.45) {
    const cold = dying ? seg(p, 0, 0.45) * 0.8 : 0;
    ctx.save();
    if (dying) ctx.translate(Math.sin(p * 60) * 0.8 * (1 - p), 0);
    drawBody(ctx, R, p, cold);
    ctx.restore();
    if (dying) {
      // Cracks spreading as it cools.
      const c = seg(p, 0.15, 0.45);
      crack(ctx, [-6, -10, -1, -12, 2, -17], 0.6 + c, '#ff9a5a', LAVA_L, 1);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(1, -14);
      ctx.lineTo(-1, -9);
      ctx.lineTo(1.5, -4 + (1 - c) * 4);
      ctx.stroke();
    }
    if (state === 'walk') sparks(ctx, -6, -6, 6, 10, p, 3, LAVA, 13, 0.8);
    if (state === 'attack' && p > 0.4 && p < 0.8) sparks(ctx, 12, -10, 8, 6, p, 4, LAVA, 3, 1);
    return;
  }
  // Crumble into cooling pebbles.
  const t = easeOut(seg(p, 0.45, 0.8));
  const rnd = prand(31);
  for (let i = 0; i < 6; i++) {
    const x0 = (rnd() - 0.5) * 12;
    const y0 = -6 - rnd() * 12;
    const vx = (rnd() - 0.5) * 18;
    const r = 2 + rnd() * 2.4;
    const x = x0 + vx * t;
    const y = lerp(y0, -r * 0.7, t);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(vx * t * 0.2);
    blob(ctx, rock(0, 0, r, r * 0.8, 50 + i, 6, 0.18), { fill: mix(BAS, COLD, 0.7), shade: BAS_D, light: BAS_L, lw: 1.1, so: [0.8, 0.8] });
    crack(ctx, [-r * 0.5, 0, r * 0.4, -r * 0.2], 0.5 * (1 - seg(p, 0.5, 0.8)), LAVA, LAVA_L, 0.8);
    ctx.restore();
  }
  puff(ctx, 0, -8 - t * 10, 4 + t * 5, '#6a5f66', 0.7 * (1 - seg(p, 0.45, 1)), 12);
}

registerSprite('enemy:cinderling', {
  w: 64,
  h: 56,
  ax: 30,
  ay: 46,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  paint: (ctx, pose) => {
    paint(ctx, pose);
    if (pose.state === 'death') fadeAll(ctx, fade(pose.p, 0.62));
  },
});
