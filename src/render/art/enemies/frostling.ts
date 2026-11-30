// Frostling (Act III): a tiny giggling ice sprite with a crown of icicle hair,
// rosy frost-bitten cheeks and a stripy navy scarf. Small enemy (~30px).
// idle = giggles, walk = skippy hops, attack = wind up and lob a snowball,
// death = cracks and shatters into ice shards and a puff of snow.

import { registerSprite, type Pose } from '../../sprites';
import { TAU, circle, ellipse, fade, flat, glow, groundShadow, poly, prand, smooth, swing, wave, type Ctx } from '../kit';
import { INK, rgba, shade } from '../palette';
import { blob, bump, curve, easeOut, fadeAll, lerp, limb, puff, seg, stroke, twinkle } from './_rig2';

const ICE = '#a9e4fb';
const ICE_D = '#5ea8dc';
const ICE_L = '#f0fcff';
const SKIN = '#c9f1ff';
const SKIN_D = '#7fbde6';
const NAVY = '#2f4a8c';
const NAVY_D = '#1e3163';
const CHEEK = '#f4a3c6';
const PUPIL = '#1d2c66';
const SNOW = '#ffffff';
const SNOW_D = '#bcd3ea';

interface Rig {
  hop: number;
  lean: number;
  kN: number;
  kF: number;
  armN: number; // near arm angle (0 = down, + = forward, - = back)
  armF: number;
  ball: number; // 1 = snowball in hand
  throwT: number; // snowball flight 0..1 (after release)
  laugh: number; // 0..1 squinty giggle
  mouth: number;
  scarf: number; // scarf flutter phase
  wide: number; // surprised eyes
}

function rig(pose: Pose): Rig {
  const { state, p, f } = pose;
  const r: Rig = { hop: 0, lean: 0, kN: 0, kF: 0, armN: 0.3, armF: -0.2, ball: 0, throwT: 0, laugh: 0, mouth: 0.6, scarf: p, wide: 0 };
  if (state === 'idle') {
    // Giggle fit: little bounces, eyes squeezed shut every other frame.
    r.hop = -Math.abs(wave(p, 2)) * 1.2;
    r.laugh = f % 2 === 1 ? 1 : 0.2;
    r.mouth = f % 2 === 1 ? 1 : 0.7;
    r.armN = 0.6 + (f % 2) * 0.3;
    r.armF = -0.5 - (f % 2) * 0.2;
    r.lean = (f % 2) * -0.06;
  } else if (state === 'walk') {
    const w = wave(p, 2);
    r.hop = -Math.abs(w) * 4.2;
    r.lean = 0.14;
    r.kN = wave(p) * 2.6;
    r.kF = -wave(p) * 2.6;
    r.armN = 0.4 - wave(p) * 0.9;
    r.armF = -0.3 + wave(p) * 0.9;
    r.scarf = p * 2;
    r.mouth = 0.8;
    r.laugh = 0.35;
  } else if (state === 'attack') {
    const s = swing(p);
    r.lean = s * 0.22;
    r.armN = s < 0 ? lerp(0.3, -2.7, -s) : p < 0.55 ? lerp(-2.7, 1.5, (s + 1) / 2) : lerp(0.3, 1.5, s);
    r.armF = 0.5 - s * 0.4;
    r.ball = p < 0.5 ? 1 : 0;
    r.throwT = p >= 0.5 ? seg(p, 0.5, 0.8) : 0;
    r.laugh = p > 0.6 ? 1 : 0;
    r.mouth = p > 0.6 ? 1 : 0.5 + Math.max(0, -s) * 0.2;
    r.hop = s > 0 ? -s * 1.5 : 0;
  } else if (state === 'death') {
    r.wide = 1;
    r.mouth = 0.9;
    r.armN = 1.4 * bump(p, 0, 0.3);
    r.armF = -1.4 * bump(p, 0, 0.3);
    r.hop = -bump(p, 0, 0.3) * 3;
  }
  return r;
}

function leg(ctx: Ctx, hx: number, hy: number, k: number, far: boolean): void {
  const fx = hx + k;
  const col = far ? shade(ICE, 0.2) : ICE;
  limb(ctx, hx, hy, fx, -1.6, 1.5, { fill: col, shade: ICE_D, lw: 1.2 });
  // Pointy icicle boot.
  blob(ctx, smooth([fx - 2, -0.2, fx - 1.6, -2.6, fx + 1.4, -2.4, fx + 4.2, -0.6, fx + 1.4, 0.4]), { fill: far ? shade(ICE_L, 0.15) : ICE_L, shade: ICE_D, lw: 1.1, so: [0.8, 0.8] });
}

function snowball(ctx: Ctx, x: number, y: number, r = 2.3): void {
  blob(ctx, circle(x, y, r), { fill: SNOW, shade: SNOW_D, light: false, lw: 1.1, so: [0.9, 0.9] });
  flat(ctx, circle(x - r * 0.35, y - r * 0.35, r * 0.3), '#ffffff', false);
}

function arm(ctx: Ctx, sx: number, sy: number, a: number, far: boolean, ball: boolean): void {
  const hx = sx + Math.sin(a) * 5.2;
  const hy = sy + Math.cos(a) * 5.2;
  const col = far ? shade(ICE, 0.2) : ICE;
  limb(ctx, sx, sy, hx, hy, 1.4, { fill: col, shade: ICE_D, lw: 1.1 });
  if (ball) snowball(ctx, hx + Math.sin(a) * 1.6, hy + Math.cos(a) * 1.6);
  // Fluffy white mitten.
  blob(ctx, circle(hx, hy, 1.9), { fill: far ? SNOW_D : SNOW, shade: SNOW_D, light: false, lw: 1.1, so: [0.6, 0.6] });
}

function icicleHair(ctx: Ctx, hx: number, hy: number, p: number, back: boolean): void {
  // Spikes fan over the crown, swept back; the back ones are drawn behind the head.
  const spikes: [number, number, number][] = back
    ? [
        [-2.7, 9, 2.3],
        [-2.25, 11, 2.7],
        [-1.85, 12.5, 2.9],
        [-1.45, 10.5, 2.6],
      ]
    : [
        [-1.05, 7, 2.2],
        [-0.65, 5, 1.8],
      ];
  for (const [a, len, w] of spikes) {
    const bx = hx + Math.cos(a) * 6.2;
    const by = hy + Math.sin(a) * 6;
    const sweep = a - 0.5 + Math.sin((p + a) * TAU) * 0.04;
    const tx = bx + Math.cos(sweep) * len;
    const ty = by + Math.sin(sweep) * len;
    const nx = -Math.sin(sweep) * w;
    const ny = Math.cos(sweep) * w;
    blob(ctx, poly([bx + nx, by + ny, tx, ty, bx - nx, by - ny]), { fill: ICE, shade: ICE_D, light: ICE_L, lw: 1.2, so: [0.8, 0.8], lo: [0.6, 0.6] });
    stroke(ctx, bx + nx * 0.25, by + ny * 0.25, lerp(bx, tx, 0.8), lerp(by, ty, 0.8), rgba('#ffffff', 0.9), 0.6);
  }
}

function head(ctx: Ctx, R: Rig, hx: number, hy: number, p: number): void {
  icicleHair(ctx, hx, hy, p, true);
  blob(ctx, ellipse(hx, hy, 8, 7.3), { fill: SKIN, shade: SKIN_D, light: '#f4feff', so: [2.2, 2.4] });
  // Pointy frost-elf ear.
  blob(ctx, smooth([hx - 5.4, hy - 1, hx - 11, hy - 3.6, hx - 5.8, hy + 2.4]), { fill: SKIN, shade: SKIN_D, lw: 1.2, so: [0.8, 0.8] });
  icicleHair(ctx, hx, hy, p, false);
  // Rosy cheeks.
  flat(ctx, ellipse(hx + 0.6, hy + 2.4, 1.8, 1.1), rgba(CHEEK, 0.85), false);
  flat(ctx, ellipse(hx + 7, hy + 2, 1.2, 1), rgba(CHEEK, 0.85), false);
  // Eyes: huge and shiny, or squeezed into happy arcs when giggling.
  const eyes: [number, number, number][] = [
    [hx + 0.9, hy - 1.4, 1.9],
    [hx + 5, hy - 1.6, 2.3],
  ];
  for (const [ex, ey, r] of eyes) {
    if (R.laugh > 0.6) {
      curve(ctx, [ex - r, ey + 0.6, ex, ey - r * 0.7, ex + r, ey + 0.6], INK, 1.2);
    } else {
      const rr = r * (1 + R.wide * 0.2);
      flat(ctx, ellipse(ex, ey, rr, rr * 1.15), '#ffffff', INK, 0.95);
      flat(ctx, ellipse(ex + 0.5, ey + 0.3, rr * (R.wide ? 0.38 : 0.62), rr * (R.wide ? 0.42 : 0.72)), PUPIL, false);
      flat(ctx, circle(ex - 0.2, ey - 0.5, rr * 0.3), '#ffffff', false);
      flat(ctx, circle(ex + 0.9, ey + 0.8, rr * 0.13), '#ffffff', false);
    }
  }
  // Cheeky arched brows.
  curve(ctx, [hx - 1, hy - 4.2, hx + 0.9, hy - 5.2 - R.wide, hx + 2.4, hy - 4.6], NAVY_D, 1);
  curve(ctx, [hx + 3.2, hy - 4.8, hx + 5.2, hy - 6 - R.wide, hx + 7.2, hy - 5], NAVY_D, 1);
  // Wide giggling grin.
  const m = R.mouth;
  const mouth = smooth([hx + 0.8, hy + 2.6, hx + 4, hy + 3.2, hx + 7.4, hy + 2.2, hx + 6.4, hy + 3.6 + m * 2.4, hx + 3.6, hy + 4.2 + m * 2.6, hx + 1.6, hy + 3.4 + m * 1.6]);
  flat(ctx, mouth, '#3a1f4a', INK, 0.9);
  ctx.save();
  ctx.clip(mouth);
  flat(ctx, ellipse(hx + 4, hy + 5.6 + m * 1.6, 2.4, 1.6), '#e0708e', false);
  flat(ctx, rrect2(hx + 1, hy + 2, 6.6, 1.3), '#ffffff', false);
  ctx.restore();
  // Nose: a tiny frosty button.
  flat(ctx, ellipse(hx + 7.6, hy + 0.6, 1.1, 0.9), '#e8fbff', INK, 0.8);
}

const rrect2 = (x: number, y: number, w: number, h: number) => {
  const pth = new Path2D();
  pth.rect(x, y, w, h);
  return pth;
};

function scarf(ctx: Ctx, R: Rig, y: number): void {
  // Tail fluttering behind.
  const fl = Math.sin(R.scarf * TAU);
  const fl2 = Math.sin((R.scarf + 0.25) * TAU);
  const tail = smooth([-2, y - 1, -6, y - 0.5 + fl * 0.6, -10.5, y + 0.5 + fl2 * 1.6, -11, y + 3 + fl2 * 1.6, -6.2, y + 2.4 + fl * 0.6, -2, y + 2]);
  blob(ctx, tail, { fill: NAVY, shade: NAVY_D, lw: 1.1, so: [0.8, 0.8] });
  stroke(ctx, -7.4, y + 0.2 + fl * 0.8, -7.4, y + 2.8 + fl * 0.8, '#f4f8ff', 1.1);
  // Fringe.
  stroke(ctx, -11, y + 0.8 + fl2 * 1.6, -12.4, y + 0.6 + fl2 * 1.8, NAVY_D, 0.8);
  stroke(ctx, -11.2, y + 2.6 + fl2 * 1.6, -12.6, y + 3 + fl2 * 1.8, NAVY_D, 0.8);
  // Wrap around the neck.
  blob(ctx, smooth([-4.8, y - 1.4, 0, y - 2.4, 5, y - 1.4, 5.2, y + 1.6, 0, y + 2.4, -4.8, y + 1.6]), { fill: NAVY, shade: NAVY_D, lw: 1.2, so: [1, 1] });
  stroke(ctx, -1.5, y - 2, -1.5, y + 2.2, '#f4f8ff', 1.1);
  stroke(ctx, 2.4, y - 2, 2.4, y + 2.1, '#f4f8ff', 1.1);
}

function drawBody(ctx: Ctx, R: Rig, p: number): void {
  const y0 = R.hop;
  leg(ctx, -1.6, -5.5 + y0, R.kF, true);
  ctx.save();
  ctx.translate(0, -6 + y0);
  ctx.rotate(R.lean);
  ctx.translate(0, 6 - y0);
  arm(ctx, -2.4, -10.5 + y0, R.armF, true, false);
  ctx.restore();
  leg(ctx, 1.8, -5.5 + y0, R.kN, false);
  ctx.save();
  ctx.translate(0, -6 + y0);
  ctx.rotate(R.lean);
  ctx.translate(0, 6 - y0);
  // Little ice-drop body with a snowy belly.
  blob(ctx, smooth([-4.6, -4.2 + y0, -5.2, -8.6 + y0, -2.8, -12.4 + y0, 2.8, -12.4 + y0, 5.2, -8.6 + y0, 4.6, -4.2 + y0, 0, -2.8 + y0]), { fill: ICE, shade: ICE_D, light: ICE_L, so: [1.6, 1.8] });
  blob(ctx, ellipse(1.4, -7 + y0, 2.8, 3), { fill: SNOW, shade: SNOW_D, light: false, ink: false, so: [0.8, 0.8] });
  scarf(ctx, R, -12 + y0);
  head(ctx, R, 1.6, -19.5 + y0, p);
  arm(ctx, 3.2, -10.2 + y0, R.armN, false, R.ball > 0);
  ctx.restore();
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  ctx.globalAlpha = 1;
  groundShadow(ctx, 8.5 + R.hop * 0.3, 3.2);
  // A few drifting snow twinkles.
  const rnd = prand(3);
  for (let i = 0; i < 3; i++) {
    const ph = (p + i / 3) % 1;
    twinkle(ctx, -8 + rnd() * 18, -8 - rnd() * 22 - ph * 4, 1.2, '#ffffff', Math.sin(ph * Math.PI) * 0.9);
  }

  if (state !== 'death' || p < 0.3) {
    drawBody(ctx, R, p);
    if (state === 'death' && p > 0.1) {
      // Cracks racing across the ice.
      const c = seg(p, 0.1, 0.3);
      curve(ctx, [3, -26, 1.5, -21, 4, -18, 2, -13 - (1 - c) * 6], INK, 0.9);
      curve(ctx, [-3, -18, 0, -16, 0.5, -9], INK, 0.8 * c);
    }
  } else {
    // Shatter: shards burst outward and tumble down with a puff of snow.
    const t = easeOut(seg(p, 0.3, 1));
    const g = seg(p, 0.3, 1);
    const rs = prand(11);
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (rs() - 0.5) * 2.8;
      const sp = 6 + rs() * 10;
      const x = Math.cos(a) * sp * t + (rs() - 0.5) * 4;
      const y0 = -16 + (rs() - 0.5) * 10;
      const y = Math.min(-1, y0 + Math.sin(a) * sp * t + g * g * 26);
      const sz = 1.6 + rs() * 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(g * (rs() - 0.5) * 8);
      blob(ctx, poly([-sz, 0, 0, -sz * 1.6, sz * 0.9, 0.3, 0, sz * 0.7]), { fill: i % 3 ? ICE : SKIN, shade: ICE_D, light: ICE_L, lw: 1, so: [0.6, 0.6], lo: [0.4, 0.4] });
      ctx.restore();
    }
    puff(ctx, 0, -14 - t * 4, 4 + t * 6, '#ffffff', 0.9 * (1 - g), 21);
    glow(ctx, 0, -14, 10 * (1 - g), '#e8fbff', 0.5 * (1 - g));
  }

  if (state === 'attack' && R.throwT > 0) {
    // Snowball leaving the hand.
    const t = R.throwT;
    const x = 9 + t * 16;
    const y = -20 + t * 3 - Math.sin(t * Math.PI) * 4;
    ctx.save();
    ctx.globalAlpha *= 1 - seg(t, 0.6, 1);
    snowball(ctx, x, y, 2.3);
    stroke(ctx, x - 3, y - 0.6, x - 7, y - 1.2, rgba('#ffffff', 0.9), 1);
    stroke(ctx, x - 3, y + 1, x - 6, y + 1.2, rgba('#ffffff', 0.7), 0.8);
    ctx.restore();
  }
}

registerSprite('enemy:frostling', {
  w: 72,
  h: 56,
  ax: 34,
  ay: 46,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  paint: (ctx, pose) => {
    paint(ctx, pose);
    if (pose.state === 'death') fadeAll(ctx, fade(pose.p, 0.55));
  },
});
