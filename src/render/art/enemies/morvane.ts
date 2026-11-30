// Morvane the Unlit (FINAL BOSS): the traitor Royal Lamplighter. Tall and
// gaunt, in his old uniform gone black and violet: a stiff high collar, a
// capelet and coat with tarnished gold trim and a cracked Lamplighters' sigil.
// He hovers; his hem frays into Gloam wisps. In his near hand: a snuffed black
// lantern that drinks light (warm motes spiral into it; a darkness halo hangs
// around it). In his far hand: a lamplighter's snuffer-pole. Pale, sad eyes.
// Base ~84px to the top of the collar (def.scale 1.5 is applied on top).
// attack = flail the lantern forward, cast = raise the lantern high: it
// inhales the light, then a ring of darkness pulses out (snuff / summon),
// death = the lantern drops and cracks (warm light leaks out) while he
// crumples, small and unlit, into a heap of fading gloom.
// Also registers portrait:morvane.

import { registerSprite, type Pose } from '../../sprites';
import { TAU, circle, ellipse, fade, flat, glow, groundShadow, poly, prand, smooth, swing, wave, type Ctx } from '../kit';
import { INK, rgba, shade } from '../palette';
import { blob, bump, curve, easeIn, easeOut, flamePath, lerp, limb, seg, shadowHalo, stroke, twinkle } from './_rig2';

const ROBE = '#2e2244';
const ROBE_D = '#1a1328';
const ROBE_L = '#54407a';
const LINING = '#6b4aa8';
const TRIM = '#a8925a';
const TRIM_D = '#6e5e36';
const SKIN = '#b4a9cc';
const SKIN_D = '#776c96';
const HAIR = '#ebe7f2';
const HAIR_D = '#a7a0bd';
const EYE = '#f6f2ff';
const EYE_G = '#b9a6ff';
const IRON = '#2c2733';
const IRON_L = '#5c5468';
const VOID = '#0d0717';
const MOTE = '#ffe6a6';
const GLOOM = '#3a2a55';

interface Rig {
  hover: number;
  lean: number;
  stream: number; // robe / hair streaming back (walk)
  lant: [number, number]; // lantern ring position (near hand)
  lantA: number; // lantern swing angle
  drink: number; // how hard the lantern is pulling in light (0..1+)
  pulse: number; // cast dark ring 0..1
  staff: number; // staff tilt
  eyes: number; // eye glow
  headTilt: number;
  far: [number, number]; // far hand
  crumple: number; // death
  drop: number; // lantern drop 0..1 (death)
}

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = { hover: 6 + wave(p) * 1.4, lean: 0, stream: 0, lant: [17, -40], lantA: wave(p, 1, 0.2) * 0.08, drink: 0.5, pulse: 0, staff: 0, eyes: 1, headTilt: 0, far: [-10, -38], crumple: 0, drop: 0 };
  if (state === 'walk') {
    r.hover = 7 + wave(p, 2) * 1.2;
    r.lean = 0.08;
    r.stream = 1;
    r.lant = [16, -40];
    r.lantA = -0.18 + wave(p, 2, 0.15) * 0.08;
    r.staff = -0.06;
  } else if (state === 'attack') {
    const s = swing(p);
    // Wind the lantern back on its ring, then flail it forward.
    const a = s < 0 ? lerp(0, -2.2, -s) : p < 0.55 ? lerp(-2.2, 1.2, (s + 1) / 2) : lerp(0, 1.2, s);
    const cx = 9;
    const cy = -52;
    r.lant = [cx + Math.cos(a * 0.9 - 0.2) * 14, cy + Math.sin(a * 0.9 - 0.2) * 14 + 10];
    r.lantA = s * 0.7;
    r.lean = s * 0.12;
    r.drink = 0.5 + Math.max(0, s);
    r.eyes = 1 + Math.abs(s) * 0.5;
  } else if (state === 'cast') {
    const up = easeOut(seg(p, 0, 0.35));
    const down = seg(p, 0.8, 1);
    const k = up * (1 - down);
    r.lant = [lerp(17, 23, k), lerp(-40, -88, k)];
    r.lantA = 0;
    r.drink = 0.5 + bump(p, 0.1, 0.65) * 1.6;
    r.pulse = p >= 0.55 ? seg(p, 0.55, 1) : 0;
    r.eyes = 1 + bump(p, 0.2, 0.75) * 1.2;
    r.headTilt = -0.12 * k;
    r.far = [lerp(-10, -14, k), lerp(-38, -46, k)];
    r.hover = 6 + k * 3;
    r.stream = bump(p, 0.3, 0.9) * 0.8;
  } else if (state === 'death') {
    const rec = bump(p, 0, 0.35);
    r.headTilt = -0.3 * rec;
    r.eyes = 1 + rec - seg(p, 0.4, 0.8);
    r.crumple = easeIn(seg(p, 0.2, 0.8));
    r.drop = seg(p, 0.12, 0.42);
    r.hover = lerp(6, 0, r.crumple);
    r.stream = rec;
    r.far = [-12, -44 + rec * -6];
    r.staff = -easeIn(seg(p, 0.25, 0.6)) * 1.25;
    r.drink = 0;
  }
  return r;
}

// ---------------------------------------------------------------- lantern

/** The black lantern, drawn hanging from its ring at (0, 0). */
export function lantern(ctx: Ctx, drink: number, p: number, cracked = 0): void {
  const cy = 9;
  // Darkness halo: it drinks the light around it.
  if (drink > 0) shadowHalo(ctx, 0, cy, 14 + drink * 6, '#120a22', 0.35 + drink * 0.15);
  // Warm motes spiralling into the panes.
  if (drink > 0) {
    const rnd = prand(19);
    const n = 7;
    for (let i = 0; i < n; i++) {
      const ph = (p * (1 + drink * 0.6) + i / n) % 1;
      const a = rnd() * TAU + ph * 2.2;
      const rr = (1 - ph) * (12 + rnd() * 6) * (0.8 + drink * 0.25) + 2;
      const x = Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr * 0.8;
      const al = Math.sin(ph * Math.PI) * Math.min(1, drink + 0.3);
      ctx.strokeStyle = rgba(MOTE, al * 0.6);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x * 1.25, cy + (y - cy) * 1.25);
      ctx.stroke();
      twinkle(ctx, x, y, 1.3, MOTE, al);
    }
  }
  // Ring + roof.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0.6, 1.6, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = IRON_L;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  blob(ctx, poly([-1.2, 2, 1.2, 2, 5.4, 5.6, -5.4, 5.6]), { fill: IRON, shade: '#16121a', light: IRON_L, lw: 1.3, so: [0.8, 0.8] });
  // Glass: black-violet panes with a dark "flame" that swallows light.
  const glass = poly([-4.4, 5.6, 4.4, 5.6, 4, 14, -4, 14]);
  flat(ctx, glass, '#1c1230', INK, 1.3);
  ctx.save();
  ctx.clip(glass);
  flat(ctx, ellipse(0, 10, 6, 6), rgba(GLOOM, 0.9), false);
  const fl = Math.sin(p * TAU * 2) * 0.5;
  flat(ctx, flamePath(0, 12.6, 3.6, 6.4 + drink * 0.8, fl), VOID, rgba(LINING, 0.95), 0.8);
  // Glass sheen.
  stroke(ctx, -3, 6.6, -3.4, 12.6, rgba('#b9a6ff', 0.35), 0.7);
  ctx.restore();
  if (cracked > 0) {
    // The cracked lantern leaks warm light: the Gloam inside is spent.
    glow(ctx, 0, 10, 10 + cracked * 8, MOTE, 0.55 * cracked);
    ctx.strokeStyle = rgba('#fff2c8', cracked);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-2.6, 6);
    ctx.lineTo(-0.4, 9);
    ctx.lineTo(-1.6, 11);
    ctx.lineTo(1, 13.6);
    ctx.moveTo(-0.4, 9);
    ctx.lineTo(2.6, 8);
    ctx.stroke();
  }
  // Frame bars.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 5.6);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.strokeStyle = IRON_L;
  ctx.lineWidth = 0.6;
  ctx.stroke();
  // Base.
  blob(ctx, poly([-5, 14, 5, 14, 4, 16.4, -4, 16.4]), { fill: IRON, shade: '#16121a', light: IRON_L, lw: 1.2, so: [0.6, 0.6] });
  flat(ctx, poly([-1, 16.4, 1, 16.4, 0, 18.4]), IRON, INK, 0.8);
}

// ---------------------------------------------------------------- figure

function staffPole(ctx: Ctx, hx: number, hy: number, tilt: number): void {
  // Lamplighter's snuffer-pole: a long shaft with a crook and a snuffer bell.
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(tilt);
  limb(ctx, 0, 34, 0, -50, 1.1, { fill: '#3b3046', shade: ROBE_D, light: IRON_L, lw: 1.2 });
  // Crook.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, -50);
  ctx.quadraticCurveTo(0.6, -56, 6, -55);
  ctx.stroke();
  ctx.strokeStyle = TRIM_D;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Snuffer bell hanging from the crook.
  blob(ctx, smooth([6, -55, 7.8, -53, 9.4, -48, 6, -47.2, 2.6, -48, 4.2, -53]), { fill: TRIM, shade: TRIM_D, light: '#d9c48c', lw: 1.2, so: [0.8, 0.8] });
  flat(ctx, ellipse(6, -47.6, 3.4, 1), '#2a2016', INK, 0.8);
  // A thin curl of smoke: it has just snuffed something.
  curve(ctx, [6, -46.5, 7.6, -44, 6.2, -41.5, 7.8, -39], rgba('#9d90b8', 0.6), 0.8);
  ctx.restore();
}

function hemWisps(ctx: Ctx, R: Rig, p: number, y: number): void {
  // Gloam fraying off the hem, flowing down and back.
  for (let i = 0; i < 6; i++) {
    const x = lerp(-15, 12, i / 5);
    const ph = Math.sin((p * 2 + i * 0.31) * TAU);
    const len = 5 + (i % 2) * 2.5 + ph * 1.2 + R.stream * 2;
    ctx.save();
    ctx.translate(x - R.stream * 1.5, y - 1);
    ctx.rotate(Math.PI - 0.25 - R.stream * 0.35 + ph * 0.1);
    flat(ctx, flamePath(0, 0, 4.4, len, ph * 1.2), rgba(i % 2 ? ROBE_D : GLOOM, 0.9), rgba(INK, 0.7), 1);
    ctx.restore();
  }
}

function robe(ctx: Ctx, R: Rig, p: number): void {
  const st = R.stream;
  const hem = -9;
  hemWisps(ctx, R, p, hem);
  // Long coat with tails sweeping back.
  const coat = smooth([-7, -58, 8, -58, 10.6, -44, 11.4, -28, 13, hem - 2, 7, hem + 1, -2, hem, -11 - st * 2, hem + 1, -18 - st * 3, hem - 2, -14 - st, -26, -10.4, -44]);
  blob(ctx, coat, { fill: ROBE, shade: ROBE_D, light: ROBE_L, so: [2.8, 3], lw: 1.8 });
  ctx.save();
  ctx.clip(coat);
  // Coat front opening with the dark-violet inner robe.
  flat(ctx, smooth([4.6, -50, 7.6, -48, 10, -30, 12.4, hem + 1, 6, hem + 1, 3.4, -30]), '#3c2a5c', false);
  // Folds.
  curve(ctx, [-4, -40, -6, -26, -9, hem], rgba(ROBE_D, 0.95), 1);
  curve(ctx, [-9, -36, -12, -24, -15, hem], rgba(ROBE_D, 0.8), 0.9);
  curve(ctx, [1, -36, 0, -22, 0.6, hem], rgba(ROBE_L, 0.5), 0.8);
  ctx.restore();
  // Tarnished trim down the front edge + buttons.
  curve(ctx, [4.6, -50, 3.4, -30, 6, hem + 1], TRIM_D, 2.2);
  curve(ctx, [4.6, -50, 3.4, -30, 6, hem + 1], TRIM, 1);
  for (let i = 0; i < 4; i++) flat(ctx, circle(2.4 - i * 0.2, -46 + i * 4.4, 0.9), TRIM, INK, 0.7);
  // Hem trim.
  curve(ctx, [-18 - st * 3, hem - 2.4, -11, hem + 0.4, -2, hem - 0.4, 7, hem + 0.6, 13, hem - 2.4], TRIM_D, 1.6);
  // Belt with a lantern buckle.
  blob(ctx, smooth([-10.6, -37, 0, -38.4, 10.8, -37.4, 11, -34.4, 0, -35, -10.6, -34]), { fill: '#3a2c28', shade: '#221816', light: false, lw: 1.3 });
  blob(ctx, poly([4.4, -38.6, 7.4, -38.6, 7.8, -33.4, 4, -33.4]), { fill: TRIM, shade: TRIM_D, light: '#d9c48c', lw: 1, so: [0.5, 0.5] });
  flat(ctx, ellipse(5.9, -36, 0.8, 1.2), VOID, false);
}

function capelet(ctx: Ctx, R: Rig): void {
  const st = R.stream;
  const cape = smooth([-11 - st * 2, -50, -9, -59.4, 0, -62.4, 9.4, -59.4, 12.6, -50.6, 9, -48.4, 4, -50.2, 0, -48, -5, -50, -9, -47.6]);
  blob(ctx, cape, { fill: ROBE, shade: ROBE_D, light: ROBE_L, so: [2, 2.2], lw: 1.6 });
  // Scalloped gold edge.
  curve(ctx, [-11 - st * 2, -50, -9, -47.6, -5, -50, 0, -48, 4, -50.2, 9, -48.4, 12.6, -50.6], TRIM, 1.2);
  // The Lamplighters' sigil, cracked: a little lantern in tarnished gold.
  ctx.save();
  ctx.translate(7.2, -55);
  flat(ctx, poly([-1.6, -2.6, 1.6, -2.6, 2, 2.2, -2, 2.2]), TRIM, INK, 0.8);
  flat(ctx, poly([-0.9, -1.4, 0.9, -1.4, 1.1, 1.3, -1.1, 1.3]), VOID, false);
  stroke(ctx, -1.6, -2.4, 1.2, 1.8, INK, 0.6);
  ctx.restore();
}

function collar(ctx: Ctx, R: Rig): void {
  const st = R.stream;
  // Stiff high collar flaring up behind the head (violet lining facing us).
  const back = smooth([-7, -58, -15 - st * 2, -72, -19 - st * 3, -91, -10, -86, -2, -75, 4, -61]);
  blob(ctx, back, { fill: ROBE, shade: ROBE_D, light: ROBE_L, lw: 1.7, so: [1.6, 1.8] });
  flat(ctx, smooth([-6, -60, -13 - st * 2, -72, -16.8 - st * 3, -87.6, -10, -83, -3.4, -73, 2, -61.4]), LINING, false);
  // Stiff ribs in the lining.
  curve(ctx, [-4, -63, -9 - st, -73, -13 - st * 2, -84], rgba(ROBE_L, 0.9), 0.7);
  curve(ctx, [-19 - st * 3, -91, -15 - st * 2, -72, -7, -58], TRIM, 1.1);
}

function farArm(ctx: Ctx, R: Rig): void {
  const [hx, hy] = R.far;
  limb(ctx, -6, -55, (hx - 6) / 2 - 3, (hy - 55) / 2 + 2, 2.2, { fill: shade(ROBE, 0.2), shade: ROBE_D, light: false, lw: 1.3 });
  limb(ctx, (hx - 6) / 2 - 3, (hy - 55) / 2 + 2, hx, hy, 1.9, { fill: shade(ROBE, 0.2), shade: ROBE_D, light: false, lw: 1.3 });
  // Long bony fingers wrapped round the pole.
  blob(ctx, ellipse(hx, hy, 2, 2.4), { fill: shade(SKIN, 0.2), shade: SKIN_D, lw: 1.1 });
  stroke(ctx, hx + 1, hy - 1, hx + 2.6, hy + 0.4, INK, 0.7);
}

function nearArm(ctx: Ctx, R: Rig): [number, number] {
  const [lx, ly] = R.lant;
  const sx = 6;
  const sy = -55;
  // Elbow bends outward/back.
  const mx = (sx + lx) / 2 - 1.5;
  const my = (sy + ly) / 2 + (ly < sy ? -1 : 3);
  limb(ctx, sx, sy, mx, my, 2.4, { fill: ROBE, shade: ROBE_D, light: ROBE_L, lw: 1.4 });
  limb(ctx, mx, my, lx, ly - 2, 2, { fill: ROBE, shade: ROBE_D, light: ROBE_L, lw: 1.4 });
  // Trimmed cuff.
  flat(ctx, ellipse(lerp(mx, lx, 0.8), lerp(my, ly - 2, 0.8), 2.4, 1.4, Math.atan2(ly - my, lx - mx) + Math.PI / 2), TRIM, INK, 0.8);
  return [lx, ly - 1];
}

function hand(ctx: Ctx, x: number, y: number): void {
  // Long pale fingers hooked through the lantern ring.
  blob(ctx, ellipse(x, y, 2.1, 2), { fill: SKIN, shade: SKIN_D, lw: 1.1 });
  for (let i = 0; i < 3; i++) limb(ctx, x + 0.6, y - 0.4 + i * 0.9, x + 3.4, y + 0.6 + i * 1.1, 0.55, { fill: SKIN, shade: SKIN_D, lw: 0.8 });
}

/** Head in local space; (0, 0) is roughly the centre of the face. */
export function morvaneHead(ctx: Ctx, eyes: number, stream: number, p: number): void {
  // Long white hair swept back and falling behind the shoulders.
  const hb = stream * 3;
  const hair = new Path2D();
  hair.moveTo(-1, -9.8);
  hair.quadraticCurveTo(-9, -9.4, -11 - hb, -3);
  hair.quadraticCurveTo(-12.6 - hb * 1.4, 5, -14.4 - hb * 1.8, 12.6);
  hair.lineTo(-11.6 - hb * 1.4, 9.6);
  hair.lineTo(-11.4 - hb * 1.5, 14.6);
  hair.lineTo(-9 - hb * 1.1, 9.4);
  hair.lineTo(-7.8 - hb, 13);
  hair.quadraticCurveTo(-7.6 - hb * 0.6, 4, -4.6, -1);
  hair.closePath();
  blob(ctx, hair, { fill: HAIR, shade: HAIR_D, light: '#ffffff', lw: 1.3, so: [1.4, 1.4] });
  curve(ctx, [-6.6, -5, -9.4 - hb, 2, -11.4 - hb * 1.4, 11], HAIR_D, 0.7);
  // Gaunt, long face.
  const face = smooth([-5.6, -6.6, 1, -9.6, 6, -7, 7.6, -1.4, 7.4, 3.4, 5.6, 8.2, 4, 12.2, 1.4, 10.4, -2, 6.4, -5, 2.8, -6.4, -1.4]);
  blob(ctx, face, { fill: SKIN, shade: SKIN_D, light: '#f1edf7', so: [2, 2.2], lw: 1.6 });
  ctx.save();
  ctx.clip(face);
  // Hollow cheek and sunken sockets.
  flat(ctx, smooth([0, 0.8, 3.6, 1.6, 5.8, 5, 5, 6.2, 2.6, 3]), rgba(SKIN_D, 0.42), false);
  // Cheekbone highlight.
  curve(ctx, [0.6, 0.4, 3.4, 0.8, 6, 2.4], rgba('#e9e3f4', 0.4), 0.55);
  flat(ctx, ellipse(1.6, -2.4, 2.5, 1.9, -0.1), rgba('#5b4f78', 0.75), false);
  flat(ctx, ellipse(5.6, -2.6, 1.6, 1.7, -0.1), rgba('#5b4f78', 0.75), false);
  ctx.restore();
  // Widow's peak of hair over the brow.
  blob(ctx, smooth([-6, -6, -1, -10.6, 5, -9, 2.4, -7.6, 0.6, -6, -2.6, -7]), { fill: HAIR, shade: HAIR_D, light: '#ffffff', lw: 1.1, so: [0.8, 0.8] });
  // Pale, pupil-less eyes, glowing softly.
  const e = eyes;
  glow(ctx, 1.8, -2.5, 2.6 + e * 0.8, EYE_G, 0.35 + 0.1 * e);
  glow(ctx, 5.9, -2.7, 2.2 + e * 0.7, EYE_G, 0.35 + 0.1 * e);
  flat(ctx, smooth([0, -2, 1.6, -3.4, 3.4, -2.6, 2, -1.4]), EYE, false);
  flat(ctx, smooth([4.8, -2.4, 5.8, -3.4, 7, -2.8, 6, -1.8]), EYE, false);
  if (e > 1.3) {
    glow(ctx, 1.8, -2.4, 3, EYE, 0.6 * (e - 1));
    glow(ctx, 5.9, -2.6, 2.6, EYE, 0.6 * (e - 1));
  }
  // Sad, sloping brows (inner ends raised).
  curve(ctx, [-0.8, -4.4, 1.6, -5, 3.8, -5.8], INK, 1);
  curve(ctx, [4.8, -5.8, 6, -5.2, 7.2, -4.6], INK, 0.9);
  // Long, thin nose.
  blob(ctx, smooth([5.6, -3, 8.6, 1.6, 8.2, 3, 6.4, 2.8]), { fill: SKIN, shade: SKIN_D, light: false, lw: 1, so: [0.5, 0.5] });
  // Thin, downturned mouth.
  curve(ctx, [2.6, 7.4, 4.4, 6.6, 6.4, 7.2], INK, 0.9);
  curve(ctx, [3.2, 8.8, 4.4, 8.6], SKIN_D, 0.6);
  void p;
}

function drawFigure(ctx: Ctx, R: Rig, p: number, withLantern: boolean): void {
  staffPole(ctx, R.far[0] - 0.4, R.far[1], R.staff);
  farArm(ctx, R);
  collar(ctx, R);
  robe(ctx, R, p);
  capelet(ctx, R);
  ctx.save();
  ctx.translate(3.8, -69);
  ctx.rotate(R.headTilt);
  ctx.scale(1.28, 1.28);
  morvaneHead(ctx, R.eyes, R.stream, p);
  ctx.restore();
  const [hx, hy] = nearArm(ctx, R);
  if (withLantern) {
    ctx.save();
    ctx.translate(R.lant[0], R.lant[1]);
    ctx.rotate(-R.lantA);
    ctx.scale(1.35, 1.35);
    lantern(ctx, R.drink, p);
    ctx.restore();
  }
  hand(ctx, hx - 1.2, hy);
}

function pulseRing(ctx: Ctx, R: Rig): void {
  const t = R.pulse;
  if (t <= 0) return;
  const r = 5 + easeOut(t) * 26;
  const g = 8 + easeOut(t) * 36;
  const [x, y] = [R.lant[0], R.lant[1] + 12];
  ctx.save();
  ctx.globalAlpha *= 1 - t;
  ctx.strokeStyle = rgba(GLOOM, 0.9);
  ctx.lineWidth = 6 * (1 - t) + 1;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = rgba(LINING, 0.9);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.92, 0, TAU);
  ctx.stroke();
  // A dark ripple on the ground below as well.
  ctx.strokeStyle = rgba(GLOOM, 0.8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, g, g * 0.3, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  const dying = state === 'death';
  ctx.globalAlpha = 1;
  groundShadow(ctx, 16 - R.hover * 0.3, 5, 0.34);
  // Gloom pooling on the ground beneath him.
  shadowHalo(ctx, 0, -1, 18, GLOOM, 0.28);

  if (!dying) {
    ctx.save();
    ctx.translate(0, -R.hover + 6);
    ctx.translate(0, -30);
    ctx.rotate(R.lean);
    ctx.translate(0, 30);
    drawFigure(ctx, R, p, true);
    ctx.restore();
    if (state === 'cast') pulseRing(ctx, { ...R, lant: [R.lant[0], R.lant[1] - R.hover + 6] });
    return;
  }

  // Death: he crumples down into a small heap of robes and gloom, while the
  // lantern slips, falls and cracks, leaking warm light.
  const c = R.crumple;
  ctx.save();
  ctx.globalAlpha = fade(p, 0.62);
  ctx.translate(0, -R.hover + 6);
  ctx.scale(1 + c * 0.25, 1 - c * 0.68);
  drawFigure(ctx, R, p, false);
  ctx.restore();
  // Gloom wisps rising off him.
  const rnd = prand(7);
  ctx.save();
  ctx.globalAlpha = fade(p, 0.7);
  for (let i = 0; i < 7; i++) {
    const t = seg(p, 0.25 + i * 0.05, 0.9 + i * 0.01);
    if (t <= 0 || t >= 1) continue;
    const x = -12 + rnd() * 24 + Math.sin(t * 6 + i) * 3;
    const y = -20 - rnd() * 20 - t * 26;
    curve(ctx, [x, y + 6, x + 2, y + 3, x - 1, y, x + 1, y - 3], rgba(i % 2 ? LINING : GLOOM, 0.85 * Math.sin(t * Math.PI)), 1.6);
  }
  ctx.restore();
  // The falling lantern.
  const d = R.drop;
  const lx = lerp(17, 21, d);
  const ly = lerp(-40, -24.6, easeIn(d));
  const crackK = seg(p, 0.42, 0.6) * (1 - seg(p, 0.9, 1));
  ctx.save();
  ctx.globalAlpha = fade(p, 0.82);
  ctx.translate(lx, ly);
  ctx.rotate(d * 0.5 + (p > 0.42 ? 0.35 : 0));
  ctx.scale(1.35, 1.35);
  lantern(ctx, 0, p, crackK);
  ctx.restore();
  if (p > 0.42) {
    // Warm rays escaping the cracked glass.
    const k = crackK;
    ctx.save();
    ctx.globalAlpha = fade(p, 0.82) * k;
    ctx.strokeStyle = rgba('#fff2c8', 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i - 2) * 0.45;
      ctx.moveTo(lx + Math.cos(a) * 8, ly + 13 + Math.sin(a) * 8);
      ctx.lineTo(lx + Math.cos(a) * (13 + k * 7), ly + 13 + Math.sin(a) * (13 + k * 7));
    }
    ctx.stroke();
    ctx.restore();
  }
}

registerSprite('enemy:morvane', {
  w: 124,
  h: 126,
  ax: 54,
  ay: 112,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  fps: { idle: 4, walk: 10 },
  paint,
});

// ---------------------------------------------------------------- portrait

function paintPortrait(ctx: Ctx): void {
  // Gloom behind him.
  shadowHalo(ctx, -6, -60, 62, '#1a1030', 0.6);
  const R: Rig = { hover: 0, lean: 0, stream: 0.2, lant: [0, 0], lantA: 0, drink: 1.2, pulse: 0, staff: 0, eyes: 1.4, headTilt: 0, far: [0, 0], crumple: 0, drop: 0 };
  // Shoulders, high collar and capelet, scaled up from the body parts.
  ctx.save();
  ctx.translate(-12, 74);
  ctx.scale(1.7, 1.7);
  collar(ctx, R);
  blob(ctx, smooth([-22, -20, -15, -54, -6, -60.6, 6, -60.6, 15, -54, 22, -20]), { fill: ROBE, shade: ROBE_D, light: ROBE_L, so: [2, 2.2], lw: 1.2 });
  ctx.save();
  ctx.translate(0, 4);
  capelet(ctx, R);
  ctx.restore();
  ctx.restore();
  // Head, turned three-quarters toward the lantern.
  ctx.save();
  ctx.translate(-12, -62);
  ctx.scale(2.7, 2.7);
  morvaneHead(ctx, 1.5, 0.2, 0.1);
  ctx.restore();
  // Sleeve rising from below, then the lantern hanging from his hooked fingers.
  limb(ctx, 22, 4, 26, -24, 6.5, { fill: ROBE, shade: ROBE_D, light: ROBE_L, lw: 1.4 }, 5.2);
  limb(ctx, 26, -24, 30, -84, 4.8, { fill: ROBE, shade: ROBE_D, light: ROBE_L, lw: 1.4 }, 3.8);
  flat(ctx, ellipse(30, -82, 4.6, 2.2), TRIM, INK, 1);
  ctx.save();
  ctx.translate(33, -88);
  ctx.scale(1.8, 1.8);
  lantern(ctx, 1.2, 0.35);
  ctx.restore();
  blob(ctx, ellipse(30.6, -88, 3.6, 3.2), { fill: SKIN, shade: SKIN_D, lw: 1.3 });
  for (let i = 0; i < 3; i++) limb(ctx, 31.4, -90 + i * 1.6, 35.4, -89 + i * 1.9, 0.9, { fill: SKIN, shade: SKIN_D, lw: 0.9 });
}

registerSprite('portrait:morvane', { w: 112, h: 112, ax: 56, ay: 112, frames: { idle: 1 }, paint: (ctx) => paintPortrait(ctx) });
