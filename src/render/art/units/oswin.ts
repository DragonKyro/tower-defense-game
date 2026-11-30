// Hero: Oswin Embermane, last Keeper of the Beacon Flame. ~40px, a little
// hunched. Ember-orange robes with gold flame embroidery, a bald dome, a
// cloud of white hair, a beard to his belt and enormous brows. His gnarled
// staff is topped by a brass cradle holding a glowing beacon-ember.
//   attack — a staff flick that throws a spray of sparks.
//   cast   — raises the staff high in both hands; flames whirl round the ember.
//   death  — sinks to his knees; the ember gutters to a dull coal.

import { registerSprite, type Pose } from '../../sprites';
import { blob, circle, ellipse, flat, glow, groundShadow, rgrad, smooth, TAU, wave, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint } from '../palette';
import {
  arm,
  boot,
  fadeLayer,
  gait,
  hand,
  humanHead,
  kf,
  kneel,
  leanAt,
  lerp,
  pick,
  polar,
  streaks,
  twinkle,
  type Mood,
  type V,
} from './rig';

const ROBE = '#e0702a';
const ROBE_D = '#a3431c';
const ROBE_L = '#f7a65c';
const INNER = '#8e2f22';
const BEARD = '#f6f2ea';
const BEARD_D = '#c8c0b0';
const SKIN = '#f0bf98';
const STAFF = '#8a5a34';
const BRASS = '#d9a441';

const HG = { hip: -10.5, stride: 2.6, lift: 1.6, bob: 0.9, nx: 2, fx: -2, ank: 2 };
const ARM = { l1: 4.6, l2: 4.5, r: 2.1, hr: 2.3 };

/** Gnarled staff in a local frame: grip at (0, 0), top toward -y. */
function staffLocal(ctx: Ctx, up: number, down: number): void {
  const p = new Path2D();
  p.moveTo(0.3, down);
  for (let t = down; t >= -up; t -= 3) p.lineTo(Math.sin(t * 0.45) * 0.45, t);
  p.lineTo(0, -up);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.1;
  ctx.stroke(p);
  ctx.strokeStyle = STAFF;
  ctx.lineWidth = 1.8;
  ctx.stroke(p);
  ctx.strokeStyle = tint(STAFF, 0.35);
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(-0.4, down - 2);
  ctx.lineTo(-0.4, -up + 4);
  ctx.stroke();
  // Knots.
  for (const k of [-up * 0.45, down * 0.4]) flat(ctx, ellipse(0.9, k, 1.1, 0.8), shade(STAFF, 0.2), INK, 0.7);
  // Brass cradle prongs curling round the ember.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  const top = -up;
  const cr = new Path2D();
  cr.moveTo(0, top + 1);
  cr.quadraticCurveTo(-3.6, top - 1, -2.6, top - 5.6);
  cr.moveTo(0, top + 1);
  cr.quadraticCurveTo(3.6, top - 1, 2.6, top - 5.6);
  cr.moveTo(0, top + 1);
  cr.lineTo(0, top - 1.6);
  ctx.stroke(cr);
  ctx.strokeStyle = BRASS;
  ctx.lineWidth = 0.9;
  ctx.stroke(cr);
  flat(ctx, ellipse(0, top + 1, 1.8, 1), BRASS, INK, 0.8);
}

/** The beacon-ember itself (drawn on top of the cradle). heat 0..1.5. */
function ember(ctx: Ctx, x: number, y: number, heat: number): void {
  const r = 2.3 + heat * 0.5;
  if (heat > 0.1) glow(ctx, x, y, 7 + heat * 7, C.fire, 0.45 + heat * 0.15);
  const dull = heat < 0.3;
  ctx.fillStyle = rgrad(ctx, x - 0.5, y - 0.6, r, dull ? [[0, '#c0603a'], [1, '#5a2a1e']] : [[0, '#fffbe0'], [0.35, C.fireLight], [0.8, C.fire], [1, '#c0461c']]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  if (!dull) {
    // A tongue of flame licking up off the ember.
    const t = heat * 1.2;
    blob(ctx, smooth([x - 1.8, y - 0.6, x - 1.2, y - 3.2 - t, x + 0.6, y - 4.4 - t * 1.6, x - 0.2, y - 6 - t * 2.4, x + 1.6, y - 3.4 - t, x + 1.8, y - 0.8]), { fill: C.fire, shade: '#c0461c', light: C.fireLight, lw: 0.8 });
    flat(ctx, ellipse(x + 0.2, y - 2.2 - t * 0.6, 0.8, 1.4 + t * 0.4), C.fireLight, false);
  }
}

function flameRing(ctx: Ctx, x: number, y: number, k: number, phase: number): void {
  if (k <= 0) return;
  glow(ctx, x, y, 16 * k + 6, C.fire, 0.5);
  for (let i = 0; i < 5; i++) {
    const a = phase + (i / 5) * TAU;
    const rr = 6 * k + 2;
    const fx = x + Math.cos(a) * rr;
    const fy = y + Math.sin(a) * rr * 0.6 - 2 * k;
    const s = (1.6 + (i % 2) * 0.6) * k + 0.6;
    blob(ctx, smooth([fx - s, fy + s * 0.6, fx - s * 0.3, fy - s * 1.6, fx + s * 0.2, fy - s * 2.6, fx + s, fy + s * 0.4, fx, fy + s * 1.1]), { fill: C.fire, shade: '#c0461c', light: C.fireLight, lw: 0.8 });
    flat(ctx, ellipse(fx, fy, s * 0.4, s * 0.7), C.fireLight, false);
  }
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p, f } = pose;
  const g = gait(state, p, HG);
  let lean = 0.13;
  let mood: Mood = 'calm';
  let G: V = [10, -7.6];
  let tilt = 0.04;
  let heat = [1, 1.15, 0.92, 1.08][f % 4];
  let farH: V = [3.4, -6];
  let hem = wave(p) * 0.4;
  let sway = wave(p, 1, 0.3) * 0.3;
  let sparks = 0;
  let flames = 0;
  if (state === 'walk') {
    tilt = 0.1 - g.sw * 0.12;
    G = [9.6 + g.sw * 1.2, -7.8];
    farH = [2.6 - g.sw * 1.4, -6.4];
    hem = wave(p, 2) * 1;
    sway = wave(p, 2) * 0.6;
    lean = 0.16;
  } else if (state === 'attack') {
    tilt = kf(p, [0.04, -0.3, -0.48, 0.6, 0.42, 0.12]);
    G = [kf(p, [10, 7.4, 6.4, 10.6, 10.4, 10]), kf(p, [-7.6, -8.8, -9.6, -9.8, -9, -7.8])];
    lean = kf(p, [0.13, 0.04, 0, 0.26, 0.22, 0.15]);
    heat = kf(p, [1, 1.1, 1.25, 1.6, 1.3, 1.05]);
    sparks = pick(p, [0, 0, 0, 0.45, 1, 0]);
    mood = pick<Mood>(p, ['calm', 'focus', 'focus', 'fierce', 'focus', 'calm']);
    sway = kf(p, [0, 0.3, 0.5, -0.6, -0.4, 0]);
    farH = [kf(p, [3.4, 2, 1.4, 5, 4.6, 3.6]), -6];
  } else if (state === 'cast') {
    tilt = kf(p, [0.04, -0.06, -0.1, -0.08, -0.06, 0.02]);
    G = [kf(p, [10, 7.6, 6.2, 5.8, 6, 8.6]), kf(p, [-7.6, -12, -17, -18.5, -17.6, -10])];
    farH = [kf(p, [3.4, 5.6, 5.4, 5.2, 5.4, 4]), kf(p, [-6, -9.4, -13.4, -14.6, -13.8, -7.6])];
    lean = kf(p, [0.13, 0.02, -0.1, -0.12, -0.1, 0.08]);
    heat = kf(p, [1, 1.2, 1.4, 1.6, 1.5, 1.1]);
    flames = kf(p, [0, 0.4, 0.8, 1.15, 1, 0.35]);
    mood = pick<Mood>(p, ['calm', 'focus', 'fierce', 'shout', 'fierce', 'calm']);
    hem = kf(p, [0, 0.6, 1.4, 2, 1.6, 0.5]);
    sway = kf(p, [0, -0.4, -0.9, -1.2, -1, -0.3]);
  }
  let alpha = 1;
  let slump = 0;
  let droop = 0;
  if (state === 'death') {
    const k = kneel(p, HG.hip);
    g.hipY += k.drop;
    g.fN = k.fN;
    g.fF = k.fF;
    lean = 0.13 + k.lean;
    mood = k.mood;
    alpha = k.alpha;
    slump = k.slump;
    droop = k.droop;
    tilt = 0.04 + slump * 0.62;
    G = [10 + slump * 1, -7.6 + slump * 2];
    heat = lerp(1, 0, Math.min(1, p * 1.6));
  }

  groundShadow(ctx, 11.5, 4.3, 0.32, 1);
  fadeLayer(ctx, alpha, (ctx) => {
    const H = g.hipY;
    const U = H + g.br;
    const shN: V = [2, U - 9.4];
    const shF: V = [-2.4, U - 9.8];
    const hx = 3;
    const hy = U - 17.4;
    const R = 7.4;
    // Slippers poke out under the hem.
    boot(ctx, g.fF[0], g.fF[1], { fill: shade(C.red, 0.35) }, 0.95, g.tF);
    boot(ctx, g.fN[0], g.fN[1], { fill: C.redShade }, 0.95, g.tN);
    ctx.save();
    leanAt(ctx, 0, H, lean);
    const Gb: V = [G[0], U + G[1]];
    const fh: V = [farH[0], U + farH[1]];
    // Far arm (behind the robe) to the staff or the belt.
    arm(ctx, shF[0], shF[1], fh[0], fh[1], { ...ARM, upper: { fill: shade(ROBE, 0.3) }, hand: { fill: shade(SKIN, 0.2) } });
    // Robe: a long A-line to the ankles, hem swaying.
    const hemY = -1.4 - H - g.br; // hem sits just above the ground in body space
    const robe = smooth([
      -4.4, U - 10.2, -5.8, U - 4, -6.6 - hem * 0.4, U + hemY * 0.55, -8.2 - hem, U + hemY, -4, U + hemY + 0.8, 0, U + hemY + 0.4, 4, U + hemY + 0.9, 8.2 - hem * 0.6, U + hemY, 7.2 - hem * 0.3, U + hemY * 0.5, 6.4, U - 4.6, 4.8, U - 10.2, 0.4, U - 11.8,
    ]);
    blob(ctx, robe, { fill: ROBE, shade: ROBE_D, light: ROBE_L, so: [2.4, 2.4], lw: 1.6 });
    ctx.save();
    ctx.clip(robe);
    // Inner robe down the front opening.
    flat(ctx, smooth([2.2, U - 9, 5.2, U - 8, 6.2, U + hemY + 2, 2.4, U + hemY + 2]), INNER, false);
    // Gold hem band with little flame stitches.
    flat(ctx, smooth([-10, U + hemY - 2.4, 10, U + hemY - 2.4, 10, U + hemY + 3, -10, U + hemY + 3]), C.gold, false);
    for (let i = -3; i <= 3; i++) {
      const x = i * 2.4 - hem * 0.4;
      flat(ctx, smooth([x - 0.7, U + hemY - 2.4, x, U + hemY - 4.8, x + 0.7, U + hemY - 2.4]), C.goldShade, false);
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke(robe);
    // Cream sash with a dangling end.
    blob(ctx, smooth([-5.8, U - 3, 6.4, U - 3.6, 6.6, U - 1.2, -5.8, U - 0.6]), { fill: C.cream, shade: C.creamShade, lw: 1.1 });
    blob(ctx, smooth([3.4, U - 1.4, 5.6, U - 1.6, 5.4 - hem * 0.5, U + 4.4, 3.6 - hem * 0.5, U + 4]), { fill: C.cream, shade: C.creamShade, lw: 0.9 });
    // Hair cloud at the back, then the head.
    ctx.save();
    ctx.translate(hx, hy + R * 0.8);
    ctx.rotate(droop);
    ctx.translate(-hx, -hy - R * 0.8);
    blob(ctx, smooth([hx - R * 0.5, hy - R * 0.5, hx - R * 1.2, hy - R * 0.5, hx - R * 1.45, hy + R * 0.1, hx - R * 1.2, hy + R * 0.6, hx - R * 0.6, hy + R * 0.9, hx - R * 0.2, hy + R * 0.4]), { fill: BEARD, shade: BEARD_D, lw: 1.3 });
    humanHead(ctx, hx, hy, R, { skin: SKIN, mood, nose: 1.6, look: 0.55, blush: 1, mouth: false, brow: 0, browCol: BEARD, wide: 1.02 });
    // Shiny bald dome.
    flat(ctx, ellipse(hx - R * 0.15, hy - R * 0.72, R * 0.36, R * 0.16, -0.2), rgba('#fff6e6', 0.85), false);
    // Side tufts over the ear.
    blob(ctx, smooth([hx - R * 0.75, hy - R * 0.35, hx - R * 0.2, hy - R * 0.2, hx - R * 0.15, hy + R * 0.35, hx - R * 0.55, hy + R * 0.5, hx - R * 1.0, hy + R * 0.2]), { fill: BEARD, shade: BEARD_D, lw: 1.1 });
    // Enormous brows, sticking out past the face.
    for (const [bx, s] of [
      [hx + R * 0.46, 1],
      [hx + R * 0.02, 0.8],
    ] as const) {
      const tiltB = mood === 'fierce' || mood === 'shout' ? 0.6 : mood === 'focus' ? 0.3 : -0.1;
      blob(ctx, smooth([bx - 1.8 * s, hy - 2.2 + tiltB, bx + 0.2, hy - 3.8, bx + 2.8 * s, hy - 3.4 - tiltB, bx + 3.4 * s, hy - 2.4 - tiltB * 0.5, bx + 0.6, hy - 2.2]), { fill: BEARD, shade: BEARD_D, lw: 0.9 });
    }
    // The long beard, swaying, over the robe.
    const bs = sway;
    const beard = smooth([hx - R * 0.45, hy + R * 0.1, hx + R * 0.2, hy + R * 0.55, hx + R * 0.95, hy + R * 0.35, hx + R * 1.0, hy + R * 0.95, hx + R * 0.7 + bs, hy + R * 1.7, hx + R * 0.35 + bs * 1.6, hy + R * 2.45, hx + R * 0.1 + bs * 2, hy + R * 2.75, hx - R * 0.15 + bs * 1.4, hy + R * 2.2, hx - R * 0.5 + bs * 0.8, hy + R * 1.5, hx - R * 0.6, hy + R * 0.7]);
    blob(ctx, beard, { fill: BEARD, shade: BEARD_D, light: '#ffffff', lw: 1.4, so: [1.6, 1.6] });
    ctx.strokeStyle = BEARD_D;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(hx + R * 0.3, hy + R * 0.9);
    ctx.quadraticCurveTo(hx + R * 0.5 + bs, hy + R * 1.6, hx + R * 0.2 + bs * 1.6, hy + R * 2.4);
    ctx.moveTo(hx - R * 0.1, hy + R * 0.9);
    ctx.quadraticCurveTo(hx + bs * 0.8, hy + R * 1.5, hx - R * 0.1 + bs * 1.3, hy + R * 2.1);
    ctx.stroke();
    // Drooping moustache over the mouth (opens when he shouts).
    if (mood === 'shout') flat(ctx, ellipse(hx + R * 0.55, hy + R * 0.7, 1.4, 1.2), '#6a1f22', INK, 0.8);
    blob(ctx, smooth([hx + R * 0.15, hy + R * 0.55, hx + R * 0.6, hy + R * 0.36, hx + R * 1.05, hy + R * 0.5, hx + R * 1.1, hy + R * 0.85, hx + R * 0.75, hy + R * 0.7, hx + R * 0.45, hy + R * 0.95, hx + R * 0.1, hy + R * 0.85]), { fill: BEARD, shade: BEARD_D, lw: 1 });
    ctx.restore();

    // Staff + ember, then the near arm in its bell sleeve.
    // Fixed-length staff: 30 above the grip, 16.5 below (the butt rests on
    // the ground at the idle grip height).
    const up = 30;
    ctx.save();
    ctx.translate(Gb[0], Gb[1]);
    ctx.rotate(tilt);
    staffLocal(ctx, up, 16.5);
    ctx.restore();
    const top = polar(Gb[0], Gb[1], -Math.PI / 2 + tilt, up + 3.2);
    flameRing(ctx, top[0], top[1], flames, f * 0.9);
    ember(ctx, top[0], top[1], heat);
    if (sparks) {
      const a = -Math.PI / 2 + tilt + 0.9;
      for (let i = 0; i < 4; i++) {
        const d = (4 + i * 3.4) * (0.5 + sparks * 0.7);
        const sp = polar(top[0], top[1], a + (i % 2 ? 0.25 : -0.18), d);
        glow(ctx, sp[0], sp[1], 3.4, C.fire, 0.6);
        flat(ctx, circle(sp[0], sp[1], 0.9 - i * 0.12), C.fireLight, false);
      }
      streaks(ctx, top[0] + 7, top[1] + 4, a, 10 * sparks, C.fireLight, 0.7);
    }
    if (flames > 0.9) twinkle(ctx, top[0] + 3, top[1] - 6, 2.6, '#fffbe0');
    const [ex, ey] = arm(ctx, shN[0], shN[1], Gb[0], Gb[1], { ...ARM, upper: { fill: ROBE, shade: ROBE_D }, hand: false });
    // Wide bell cuff at the wrist.
    const ca = Math.atan2(Gb[1] - ey, Gb[0] - ex);
    const cx = lerp(ex, Gb[0], 0.55);
    const cy = lerp(ey, Gb[1], 0.55);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ca);
    blob(ctx, smooth([-1.6, -2.4, 1.8, -3.4, 2.2, 3.4, -1.6, 2.4]), { fill: ROBE, shade: ROBE_D, lw: 1.2 });
    flat(ctx, smooth([1.2, -3.2, 2.3, -3.4, 2.4, 3.4, 1.3, 3.1]), C.gold, INK, 0.7);
    ctx.restore();
    hand(ctx, Gb[0], Gb[1], ARM.hr, { fill: SKIN, shade: shade(SKIN, 0.22) });
    ctx.restore();
  });
}

registerSprite('unit:oswin', {
  w: 112,
  h: 100,
  ax: 52,
  ay: 84,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  fps: { walk: 10, attack: 12, cast: 10, death: 10 },
  paint,
});
