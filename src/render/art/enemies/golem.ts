// Magma Golem (Act III): a lumbering heap of basalt boulders held together by
// molten rock. Glowing lava seams, a blazing core in the chest, ember eyes
// under a heavy brow, and a dwarven pickaxe still stuck in its shoulder from
// the fall of the forge-city. Large enemy (~58px, scale 1.3).
// attack = a wide backhand swing; death = cracks flare, it bursts apart and
// the chunks tumble to the ground and cool (it splits into two Cinderlings).

import { registerSprite, type Pose } from '../../sprites';
import { TAU, at, circle, ellipse, fade, flat, glow, groundShadow, poly, prand, smooth, swing, wave, cosw, type Ctx } from '../kit';
import { INK, rgba, shade } from '../palette';
import { blob, bump, crack, easeOut, fadeAll, lerp, limb, puff, rock, seg, sparks } from './_rig2';

const BAS = '#463c4a';
const BAS_D = '#2a222e';
const BAS_L = '#74687a';
const LAVA = '#ff7a2a';
const LAVA_L = '#ffd36a';
const CORE = '#fff1b0';

const basLook = (far = false) => ({ fill: far ? shade(BAS, 0.25) : BAS, shade: BAS_D, light: far ? shade(BAS_L, 0.25) : BAS_L, so: [2.2, 2.4] as [number, number], lw: 1.7 });

interface Rig {
  bob: number;
  rock: number;
  lean: number;
  fN: [number, number];
  fF: [number, number];
  aN: number; // near arm angle from shoulder (radians, PI/2 = straight down)
  aF: number;
  heat: number;
  shake: number;
  eye: number;
}

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = { bob: 0, rock: 0, lean: 0.04, fN: [5, 0], fF: [-6, 0], aN: 1.35, aF: 1.5, heat: 0.85 + 0.15 * wave(p), shake: 0, eye: 1 };
  if (state === 'idle') {
    r.bob = wave(p) * 0.6;
    r.heat = 0.75 + 0.25 * wave(p);
  } else if (state === 'walk') {
    const w = wave(p);
    const c = cosw(p);
    r.bob = Math.abs(w) * 2.2 - 0.8;
    r.rock = w * 0.05;
    r.fN = [5 + w * 6, Math.max(0, c) * 2.6];
    r.fF = [-6 - w * 6, Math.max(0, -c) * 2.6];
    r.aN = 1.35 - w * 0.3;
    r.aF = 1.5 + w * 0.3;
  } else if (state === 'attack') {
    const s = swing(p);
    // Wind back behind the body, then a wide backhand sweep forward.
    r.aN = s < 0 ? lerp(1.35, 2.9, -s) : p < 0.55 ? lerp(2.9, 0.05, (s + 1) / 2) : lerp(1.35, 0.05, s);
    r.lean = s * 0.16;
    r.rock = -s * 0.04;
    r.heat = 1 + Math.max(0, s) * 0.6;
    r.aF = 1.5 + s * 0.3;
  } else if (state === 'death') {
    r.heat = 1 + seg(p, 0, 0.32) * 1.4;
    r.shake = seg(p, 0, 0.32);
    r.eye = 1 + seg(p, 0, 0.3);
  }
  return r;
}

function leg(ctx: Ctx, hx: number, hy: number, fx: number, lift: number, far: boolean, heat: number): void {
  const fy = -lift;
  // Stubby column of stacked rock with a lava seam at the knee.
  blob(ctx, rock((hx + fx) / 2, (hy + fy) / 2 - 2, 5.6, 7, far ? 5 : 6, 7, 0.12, 0.3), basLook(far));
  crack(ctx, [(hx + fx) / 2 - 4, (hy + fy) / 2 - 2, (hx + fx) / 2, (hy + fy) / 2 - 1, (hx + fx) / 2 + 4, (hy + fy) / 2 - 2.6], heat * (far ? 0.6 : 0.9), LAVA, LAVA_L, 1.2);
  // Flat slab foot.
  blob(ctx, smooth([fx - 6, fy, fx - 5.4, fy - 4.4, fx + 4, fy - 4.8, fx + 7.4, fy - 1.4, fx + 6, fy + 0.4]), { ...basLook(far), so: [1.4, 1.4] });
}

function arm(ctx: Ctx, sx: number, sy: number, a: number, far: boolean, heat: number, seed: number): void {
  const L1 = 13;
  const L2 = 13;
  const bend = 0.28;
  const ex = sx + Math.cos(a + bend) * L1;
  const ey = sy + Math.sin(a + bend) * L1;
  const hx = ex + Math.cos(a - bend) * L2;
  const hy = Math.min(-8, ey + Math.sin(a - bend) * L2);
  const look = basLook(far);
  // Molten joints glow between the boulders.
  glow(ctx, ex, ey, 6, LAVA, 0.5 * heat);
  flat(ctx, circle(ex, ey, 3.4), far ? '#c4501e' : LAVA, INK, 1.1);
  flat(ctx, circle(ex - 0.6, ey - 0.6, 1.6), LAVA_L, false);
  blob(ctx, rock((ex + hx) / 2, (ey + hy) / 2, 5, 4.6, seed + 1, 7, 0.14, a), look);
  blob(ctx, rock((sx + ex) / 2, (sy + ey) / 2, 5.6, 5, seed + 2, 7, 0.14, a), look);
  // Big fist boulder with knuckle cracks.
  blob(ctx, rock(hx, hy, 8.4, 7.6, seed + 3, 8, 0.12, a), { ...look, so: [2.6, 2.8] });
  crack(ctx, [hx - 4, hy - 1, hx - 1, hy + 1.4, hx + 2, hy - 0.4, hx + 4.6, hy + 1.8], heat * (far ? 0.5 : 0.9), LAVA, LAVA_L, 1.1);
  // A drip of lava hanging from the fist.
  if (!far) {
    flat(ctx, smooth([hx - 1.4, hy + 5.6, hx + 1, hy + 5.6, hx + 0.2, hy + 8.4 + heat]), LAVA, INK, 0.8);
    glow(ctx, hx, hy + 6.5, 4, LAVA, 0.4 * heat);
  }
}

function pickaxe(ctx: Ctx): void {
  // Dwarven pick lodged in the back of the shoulder, handle sticking out.
  limb(ctx, -21, -59, -9, -43, 1.5, { fill: '#a8723f', shade: '#6a4422', lw: 1.3 });
  flat(ctx, capsule2(-20.6, -58.4, -18.6, -55.8, 1.9), '#5d5f68', INK, 0.9);
  ctx.strokeStyle = '#6a4422';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    ctx.moveTo(-17.8 + i * 1.2, -54.4 + i * 1.6);
    ctx.lineTo(-15.8 + i * 1.2, -55.2 + i * 1.6);
  }
  ctx.stroke();
  // Iron pick head, half buried.
  blob(ctx, smooth([-15, -45.5, -11, -46.6, -6, -48.6, -1, -47.4, -6, -44.6, -10, -42.6]), { fill: '#b9c2cc', shade: '#7d8794', light: '#eef3f8', lw: 1.3, so: [0.9, 0.9] });
  flat(ctx, circle(-9.6, -45, 1), '#7d8794', INK, 0.7);
}

function capsule2(x1: number, y1: number, x2: number, y2: number, r: number): Path2D {
  const p = new Path2D();
  p.ellipse((x1 + x2) / 2, (y1 + y2) / 2, Math.hypot(x2 - x1, y2 - y1) / 2 + r, r, Math.atan2(y2 - y1, x2 - x1), 0, TAU);
  return p;
}

function torso(ctx: Ctx, R: Rig, p: number): void {
  const heat = R.heat;
  const body = rock(-1, -31, 19.5, 17, 41, 9, 0.1, 0.2);
  glow(ctx, 0, -30, 26, LAVA, 0.18 * heat);
  blob(ctx, body, { ...basLook(), so: [3.2, 3.4], lo: [2.2, 2.2], lw: 1.9 });
  ctx.save();
  ctx.clip(body);
  // Facet edges.
  ctx.strokeStyle = rgba(BAS_D, 0.9);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-15, -38);
  ctx.lineTo(-7, -35);
  ctx.lineTo(-9, -22);
  ctx.moveTo(4, -46);
  ctx.lineTo(1, -40);
  ctx.stroke();
  flat(ctx, poly([-14, -42, -6, -46, -2, -44, -8, -38]), rgba(BAS_L, 0.5), false);
  ctx.restore();
  // Lava seams branching from the core.
  const k = heat;
  crack(ctx, [0, -31, -5, -36, -8, -35, -12, -42, -16, -43], k, LAVA, LAVA_L, 1.7);
  crack(ctx, [0, -31, -3, -26, -8, -24, -10, -18, -15, -17], k, LAVA, LAVA_L, 1.6);
  crack(ctx, [0, -31, 5, -26, 8, -19], k * 0.9, LAVA, LAVA_L, 1.4);
  crack(ctx, [-8, -35, -11, -30, -17, -29], k * 0.8, LAVA, LAVA_L, 1.2);
  crack(ctx, [0, -31, 2, -38, 6, -42], k * 0.9, LAVA, LAVA_L, 1.3);
  if (R.shake > 0) {
    // More cracks racing outward as it breaks.
    const s = R.shake;
    crack(ctx, [-4, -24, -10, -26, -16, -24], s * 1.5, LAVA, LAVA_L, 1.4);
    crack(ctx, [0, -36, 2, -42, 0, -47], s * 1.5, LAVA, LAVA_L, 1.4);
    crack(ctx, [2, -26, 4, -19, 2, -15], s * 1.5, LAVA, LAVA_L, 1.4);
  }
  // Blazing core.
  glow(ctx, 0, -31, 10 + heat * 3, LAVA_L, 0.55 * Math.min(1.4, heat));
  ctx.save();
  ctx.translate(0, -31);
  ctx.scale(1.35, 1.35);
  flat(ctx, poly([0, -4.4, 1.6, -1.6, 4.4, -0.4, 1.6, 1, 0.6, 4.2, -1, 1.2, -4, -0.2, -1.2, -1.6]), LAVA_L, INK, 0.8);
  flat(ctx, circle(0.2, -0.2, 1.5), CORE, false);
  ctx.restore();
  // Rubble crust on top: smaller stones fused on.
  blob(ctx, rock(-11, -45, 5.4, 3.8, 43, 6, 0.15), basLook());
  blob(ctx, rock(1, -48, 4.4, 3.1, 44, 6, 0.15), basLook());
  void p;
}

function head(ctx: Ctx, R: Rig, hx: number, hy: number): void {
  blob(ctx, rock(hx, hy + 0.6, 8.4, 7.4, 52, 7, 0.14, 0.9), { ...basLook(), so: [2, 2.2] });
  // Heavy brow ledge.
  blob(ctx, smooth([hx - 4, hy - 3, hx + 2, hy - 4.8, hx + 8.6, hy - 4, hx + 9.2, hy - 1.6, hx + 2, hy - 1.8]), { fill: BAS, shade: BAS_D, light: BAS_L, lw: 1.2, so: [0.9, 1.1] });
  // Ember eyes glaring out from under it.
  const e = R.eye;
  glow(ctx, hx + 3.5, hy - 0.4, 6 * e, LAVA, 0.6);
  flat(ctx, poly([hx + 0.6, hy - 1.6, hx + 3.8, hy - 1.1, hx + 3.2, hy + 0.4, hx + 0.8, hy - 0.2]), LAVA_L, INK, 0.8);
  flat(ctx, poly([hx + 5, hy - 1.2, hx + 8, hy - 1.8, hx + 7.6, hy - 0.1, hx + 5.2, hy + 0.3]), LAVA_L, INK, 0.8);
  flat(ctx, circle(hx + 2.2, hy - 0.7, 0.55), CORE, false);
  flat(ctx, circle(hx + 6.5, hy - 0.8, 0.55), CORE, false);
  // Jagged molten mouth.
  crack(ctx, [hx + 1, hy + 3.4, hx + 2.6, hy + 2.4, hx + 4, hy + 3.6, hx + 5.6, hy + 2.4, hx + 7.4, hy + 3.4], R.heat, LAVA, LAVA_L, 1.6);
}

function drawGolem(ctx: Ctx, R: Rig, p: number): void {
  const hipY = -13 + R.bob;
  const pivot = (fn: () => void) => {
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(R.rock + R.lean);
    ctx.translate(0, -hipY + R.bob);
    fn();
    ctx.restore();
  };
  pivot(() => arm(ctx, -11, -39, R.aF, true, R.heat, 60));
  leg(ctx, -6, hipY, R.fF[0], R.fF[1], true, R.heat);
  pivot(() => {
    torso(ctx, R, p);
    pickaxe(ctx);
  });
  leg(ctx, 5, hipY, R.fN[0], R.fN[1], false, R.heat);
  pivot(() => {
    arm(ctx, 10, -37, R.aN, false, R.heat, 70);
    // Shoulder boulder on top of the arm.
    blob(ctx, rock(10, -39, 7.6, 6.6, 72, 7, 0.14), basLook());
    crack(ctx, [5.6, -40, 10, -38, 14.4, -40.6], R.heat * 0.8, LAVA, LAVA_L, 1.1);
    at(ctx, 15, -47, 0, () => head(ctx, R, 0, 0), 1.2);
  });
}

interface Chunk {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  spin: number;
  seed: number;
}

function chunks(): Chunk[] {
  const rnd = prand(77);
  const out: Chunk[] = [
    // Two big halves (the Cinderlings-to-be) and a spray of rubble.
    { x: -6, y: -32, r: 10, vx: -16, vy: -10, spin: -1.2, seed: 1 },
    { x: 7, y: -32, r: 9.5, vx: 15, vy: -12, spin: 1.3, seed: 2 },
    { x: 12, y: -43, r: 7, vx: 22, vy: -6, spin: 2, seed: 3 },
  ];
  for (let i = 0; i < 9; i++) {
    out.push({ x: (rnd() - 0.5) * 30, y: -14 - rnd() * 34, r: 2.4 + rnd() * 3.4, vx: (rnd() - 0.5) * 50, vy: -8 - rnd() * 20, spin: (rnd() - 0.5) * 8, seed: 10 + i });
  }
  return out;
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  const dying = state === 'death';
  ctx.globalAlpha = 1;
  groundShadow(ctx, 24, 7.5, 0.36);
  // Heat haze on the ground.
  glow(ctx, 2, -1, 18, LAVA, 0.14 * R.heat);

  if (!dying || p < 0.36) {
    ctx.save();
    if (R.shake > 0) ctx.translate(Math.sin(p * 90) * 1.3 * R.shake, 0);
    drawGolem(ctx, R, p);
    ctx.restore();
    if (state === 'idle' || state === 'walk') {
      // Smoke curling off the shoulders.
      const t = (p * 2) % 1;
      puff(ctx, -6 - t * 3, -50 - t * 10, 2 + t * 3, '#5a5058', 0.5 * (1 - t), 3);
      sparks(ctx, 4, -44, 16, 14, p, 3, LAVA, 8, 0.8);
    }
    if (state === 'attack') {
      const hit = bump(p, 0.45, 0.75);
      if (hit > 0) sparks(ctx, 30, -26, 12, 10, p * 2, 6, LAVA, 5, 1.1 * hit);
    }
    if (dying && p > 0.24) glow(ctx, 4, -30, 30, LAVA_L, 0.7 * seg(p, 0.24, 0.36));
    return;
  }
  // Burst apart: chunks fly, bounce down onto the ground and cool off.
  const t = seg(p, 0.36, 0.78);
  const cool = seg(p, 0.45, 1);
  const flash = 1 - seg(p, 0.36, 0.5);
  if (flash > 0) glow(ctx, 3, -28, 34, LAVA_L, 0.7 * flash);
  for (const c of chunks()) {
    const x = c.x + c.vx * easeOut(t);
    const yAir = c.y + c.vy * t + 60 * t * t;
    const y = Math.min(-c.r * 0.7, yAir);
    const rot = c.spin * easeOut(t);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    blob(ctx, rock(0, 0, c.r, c.r * 0.82, c.seed + 90, 7, 0.16), { ...basLook(), lw: c.r > 6 ? 1.7 : 1.3, so: [c.r * 0.22, c.r * 0.24] });
    const h = (1.6 - cool * 1.6) * (c.r > 6 ? 1 : 0.7);
    crack(ctx, [-c.r * 0.6, -c.r * 0.1, -c.r * 0.1, c.r * 0.2, c.r * 0.5, -c.r * 0.2], h, LAVA, LAVA_L, c.r > 6 ? 1.5 : 1);
    if (c.r > 8 && h > 0.2) {
      // The two big halves still have glowing eyes: Cinderlings waking up.
      glow(ctx, c.r * 0.3, -c.r * 0.35, 4, LAVA, 0.5 * h);
      flat(ctx, ellipse(c.r * 0.15, -c.r * 0.35, 1, 0.7), LAVA_L, false);
      flat(ctx, ellipse(c.r * 0.5, -c.r * 0.38, 1, 0.7), LAVA_L, false);
    }
    ctx.restore();
  }
  // Smoke billowing from the rubble.
  for (let i = 0; i < 3; i++) {
    const s = seg(p, 0.4 + i * 0.08, 1);
    if (s <= 0) continue;
    puff(ctx, -12 + i * 12, -6 - s * 18, 3 + s * 6, '#5a5058', 0.7 * (1 - s), 20 + i);
  }
}

registerSprite('enemy:golem', {
  w: 120,
  h: 96,
  ax: 58,
  ay: 82,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  paint: (ctx, pose) => {
    paint(ctx, pose);
    if (pose.state === 'death') fadeAll(ctx, fade(pose.p, 0.65));
  },
});
