// Boar Rider: a burly ginger rider in a crested cap-helm on an armoured
// war-boar (iron chamfron, blue caparison with the gold beacon flame).
// ~47px tall. Walk = the boar trotting on diagonal leg pairs; attack = the
// boar dips and gores upward with its tusks while the rider chops his axe.
// Death: the boar's legs fold, it slumps, and the rider tumbles off the back.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, groundShadow, limb, rrect, smooth, TAU, wave, type Ctx, type Look } from '../kit';
import { C, INK, shade } from '../palette';
import {
  arm,
  beaconFlame,
  boot,
  clamp,
  dust,
  easeIn,
  fadeLayer,
  hand,
  humanHead,
  impact,
  kf,
  leanAt,
  pick,
  polar,
  rivets,
  smear,
  type Mood,
  type V,
} from './rig';

const FUR = '#6e4a37';
const FUR_D = '#47301f';
const FUR_L = '#93684d';
const SNOUT = '#d9978a';
const TUSK = '#f7edd2';
const HOOF = '#3a2822';

function boarLeg(ctx: Ctx, x: number, y: number, a: number, bend: number, front: boolean, far: boolean): void {
  const l1 = 4.9;
  const l2 = 4.7;
  const kx = x + Math.sin(a) * l1;
  const ky = y + Math.cos(a) * l1;
  const a2 = a + (front ? -bend : bend);
  const fx = kx + Math.sin(a2) * l2;
  const fy = ky + Math.cos(a2) * l2;
  const look: Look = far ? { fill: shade(FUR, 0.3), shade: shade(FUR_D, 0.3) } : { fill: FUR, shade: FUR_D };
  limb(ctx, kx, ky, fx, fy, 1.75, look, 1.6);
  blob(ctx, smooth([fx - 2, fy - 0.6, fx + 1.6, fy - 1.2, fx + 2.6, fy + 1.4, fx - 2.2, fy + 1.4]), { fill: far ? shade(HOOF, 0.25) : HOOF, lw: 1.1, so: [0.4, 0.5], lo: [0.4, 0.4] });
  limb(ctx, x, y, kx, ky, 2.9, look, 2.1);
}

/** Boar head in its own frame: neck pivot at (0, 0), snout toward +x. */
function boarHead(ctx: Ctx, mood: Mood, jaw: number): void {
  // Far ear.
  blob(ctx, smooth([0.4, -5.6, -1.6, -10.4, 2.6, -7.2]), { fill: shade(FUR, 0.3), lw: 1.1 });
  // Lower jaw (opens on the gore).
  ctx.save();
  ctx.translate(3, 2);
  ctx.rotate(jaw);
  blob(ctx, smooth([-2, -1, 8, -0.6, 10.4, 1.6, 6, 3.6, -1, 3]), { fill: FUR, shade: FUR_D, lw: 1.3 });
  // Tusks curling up out of the jaw.
  for (const [tx, s] of [
    [6.6, 1],
    [4.4, 0.75],
  ] as const) {
    blob(ctx, smooth([tx - 1, 0.6, tx + 0.6, -0.2, tx + 3.8 * s, -4.6 * s, tx + 4.6 * s, -7.6 * s, tx + 2.4 * s, -4.4 * s, tx - 0.6, 1.8]), { fill: TUSK, shade: '#cdbd94', lw: 1.1 });
  }
  ctx.restore();
  // Skull: a long wedge.
  const head = smooth([-3, -5.6, 3, -7.4, 9, -5.4, 12.6, -2.8, 13, 1.6, 8, 3.2, 1, 3.6, -3.4, 2]);
  blob(ctx, head, { fill: FUR, shade: FUR_D, light: FUR_L, lw: 1.5 });
  // Snout disc.
  blob(ctx, ellipse(13, -0.6, 2.2, 3.1, 0.1), { fill: SNOUT, shade: shade(SNOUT, 0.25), lw: 1.3 });
  flat(ctx, ellipse(13.3, -1.7, 0.55, 0.8), '#5a2a26', false);
  flat(ctx, ellipse(13.4, 0.6, 0.55, 0.8), '#5a2a26', false);
  // Iron chamfron along the brow and nose ridge, with a short spike.
  const plate = smooth([-1.4, -6.2, 4, -8, 9.6, -5.6, 11.2, -3.4, 7.8, -3.4, 2.6, -4, -1.2, -3.4]);
  blob(ctx, plate, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2 });
  blob(ctx, smooth([2.6, -7.6, 3.4, -11.4, 5.2, -7.6]), { fill: C.steel, shade: C.steelShade, lw: 1 });
  rivets(ctx, [1, -5.2, 5, -6.2, 8.6, -4.6], 0.5, C.goldLight);
  flat(ctx, ellipse(4.4, -6.8, 1.6, 0.5, -0.2), '#ffffff', false);
  // Determined little eye under the plate.
  const ko = mood === 'ko';
  if (ko) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(6, -3.6);
    ctx.lineTo(8, -1.6);
    ctx.moveTo(8, -3.6);
    ctx.lineTo(6, -1.6);
    ctx.stroke();
  } else {
    flat(ctx, ellipse(7, -2.4, 1.3, 1.25), '#fff6dc', INK, 0.8);
    flat(ctx, circle(7.4, -2.3, 0.75), INK, false);
    flat(ctx, circle(7.1, -2.7, 0.3), '#ffffff', false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(5, -4.2);
    ctx.lineTo(9, mood === 'fierce' || mood === 'shout' ? -2.8 : -3.6);
    ctx.stroke();
  }
  // Near ear, swept back.
  blob(ctx, smooth([-1, -4.8, -5.6, -8.6, -4.6, -4.6, -1.6, -2.2]), { fill: FUR, shade: FUR_D, lw: 1.2 });
  flat(ctx, smooth([-1.8, -4.4, -4.6, -7.2, -3.8, -4.6]), shade(SNOUT, 0.15), false);
}

/** Broad axe in local space: grip at (0, 0), haft along +x, blade edge toward +y. */
function axeLocal(ctx: Ctx): void {
  blob(ctx, capsule(-2.4, 0, 12, 0, 0.95), { fill: C.wood, shade: C.woodShade, lw: 1.05, so: [0, 0.7], lo: [0, -0.5] });
  flat(ctx, circle(-2.8, 0, 1.1), C.iron, INK, 0.9);
  const blade = smooth([8, -1, 8.6, 2.6, 7, 6.4, 11, 6.6, 14.6, 5.2, 13.2, 2.6, 12.4, -1]);
  blob(ctx, blade, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2 });
  ctx.strokeStyle = C.steelLight;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(7.6, 5.8);
  ctx.quadraticCurveTo(11, 6.4, 14, 5);
  ctx.stroke();
  flat(ctx, rrect(7.6, -1.6, 5.2, 3.2, 0.8), C.iron, INK, 0.9);
  flat(ctx, circle(10.2, 0, 0.55), C.goldLight, false);
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p, f } = pose;
  const a = p * TAU;
  // Boar pose.
  let bx = 0;
  let by = 0;
  let tilt = 0;
  let headA = 0;
  let jaw = 0;
  let tail = wave(p) * 0.3;
  const legs = [0, 0, 0, 0]; // swing angles: front-near, front-far, back-near, back-far
  const bends = [0.15, 0.15, 0.15, 0.15];
  // Rider pose.
  let rLean = 0.02;
  let rBob = 0;
  let armA = 0.95;
  let reach = 6.2;
  let axe = -0.75;
  let mood: Mood = 'grin';
  let bMood: Mood = 'calm';
  let chop = 0;
  if (state === 'idle') {
    by = wave(p) * 0.35;
    headA = wave(p, 1, 0.25) * 0.05;
    rBob = wave(p, 1, -0.1) * 0.4;
    tail = wave(p, 2) * 0.4;
  } else if (state === 'walk') {
    const s = Math.sin(a);
    const c = Math.cos(a);
    legs[0] = s * 0.5;
    legs[3] = s * 0.5;
    legs[1] = -s * 0.5;
    legs[2] = -s * 0.5;
    bends[0] = bends[3] = 0.15 + Math.max(0, c) * 1.1;
    bends[1] = bends[2] = 0.15 + Math.max(0, -c) * 1.1;
    by = -Math.abs(c) * 1.3 + 0.5;
    tilt = Math.sin(a * 2) * 0.025;
    headA = Math.sin(a * 2 + 0.6) * 0.06;
    rBob = -Math.abs(Math.cos(a - 0.7)) * 1.2 + 0.5;
    rLean = 0.06;
    armA = 0.95 + Math.sin(a * 2) * 0.12;
    axe = -0.8 + Math.sin(a * 2) * 0.1;
    tail = Math.sin(a * 2) * 0.6;
    mood = 'smile';
  } else if (state === 'attack') {
    bx = kf(p, [0, -1, -2, 3.2, 2.6, 0.6]);
    by = kf(p, [0, 0.8, 1.5, -1.2, -0.6, 0]);
    tilt = kf(p, [0, 0.05, 0.08, -0.08, -0.05, 0]);
    headA = kf(p, [0, 0.3, 0.38, -0.5, -0.32, -0.05]);
    jaw = kf(p, [0, 0.1, 0.15, 0.35, 0.2, 0]);
    legs[2] = legs[3] = kf(p, [0, -0.15, -0.3, -0.45, -0.3, 0]);
    legs[0] = legs[1] = kf(p, [0, 0.15, 0.25, 0.2, 0.15, 0]);
    bends[2] = bends[3] = kf(p, [0.15, 0.4, 0.7, 0.15, 0.2, 0.15]);
    rLean = kf(p, [0.02, -0.12, -0.18, 0.28, 0.2, 0.05]);
    armA = kf(p, [0.95, -1.2, -2.05, 0.35, 0.65, 0.95]);
    reach = kf(p, [6.2, 6.8, 7.3, 7.5, 7.2, 6.4]);
    axe = kf(p, [-0.75, -2.3, -2.95, 0.4, 0.8, -0.5]);
    mood = pick<Mood>(p, ['grin', 'fierce', 'fierce', 'shout', 'shout', 'grin']);
    bMood = pick<Mood>(p, ['calm', 'fierce', 'fierce', 'shout', 'fierce', 'calm']);
    chop = pick(p, [0, 0, 0, 1, 0.45, 0]);
    tail = kf(p, [0, 0.4, 0.6, -0.5, -0.3, 0]);
  }
  // Death: legs fold, boar slumps onto its belly; rider is thrown off the back.
  let fold = 0;
  let throwT = 0;
  let alpha = 1;
  if (state === 'death') {
    fold = easeIn(clamp(p / 0.5));
    throwT = clamp((p - 0.05) / 0.5);
    alpha = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4);
    by = fold * 6.5;
    tilt = Math.sin(clamp(p / 0.5) * Math.PI) * 0.1;
    headA = fold * 0.45;
    legs[0] = legs[1] = fold * 1.3;
    legs[2] = legs[3] = -fold * 1.3;
    bends[0] = bends[1] = bends[2] = bends[3] = 0.15 + fold * 1.6;
    mood = p < 0.12 ? 'hurt' : 'ko';
    bMood = p < 0.15 ? 'fierce' : 'ko';
  }

  groundShadow(ctx, 20 + fold * 2, 6, 0.32, 1 + bx * 0.5, 0);
  fadeLayer(ctx, alpha, (ctx) => {
    const BY = -15 + by;
    ctx.save();
    ctx.translate(bx, 0);
    // Body frame: tilt around the middle of the boar.
    ctx.translate(0, BY);
    ctx.rotate(tilt);
    ctx.translate(0, -BY);
    // Far legs (behind the body).
    boarLeg(ctx, 9.6, BY + 4.4, legs[1], bends[1], true, true);
    boarLeg(ctx, -8, BY + 4.6, legs[3], bends[3], false, true);
    // Curly tail.
    ctx.save();
    ctx.translate(-15.6, BY - 3);
    ctx.rotate(tail);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-4, -1, -3.6, -3.6);
    ctx.quadraticCurveTo(-3, -5.4, -1.6, -4);
    ctx.stroke();
    ctx.strokeStyle = FUR;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
    // Bristly mane along the spine.
    ctx.fillStyle = FUR_D;
    const mane = new Path2D();
    mane.moveTo(-13, BY - 6);
    for (let i = 0; i <= 8; i++) {
      const x = -13 + i * 3;
      const y = BY - 8.4 - Math.sin((i / 8) * Math.PI) * 2.4;
      mane.lineTo(x + 1.5, y - 2.8 - (i % 2) * 0.8);
      mane.lineTo(x + 3, y + 0.4);
    }
    mane.lineTo(11, BY - 4);
    mane.closePath();
    flat(ctx, mane, FUR_D, INK, 1.1);
    // Barrel body.
    const body = smooth([-16.4, BY + 1, -15.4, BY - 6.6, -6, BY - 9.6, 6, BY - 9.6, 13.6, BY - 6.4, 14.6, BY + 1.6, 10, BY + 7.6, -2, BY + 8.6, -13, BY + 7]);
    blob(ctx, body, { fill: FUR, shade: FUR_D, light: FUR_L, so: [2.4, 2.6], lw: 1.6 });
    // Fur tufts.
    ctx.strokeStyle = FUR_D;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (const [x, y] of [
      [-11, 3],
      [8, 4],
      [11, -1],
      [-13, -2],
    ]) {
      ctx.moveTo(x, BY + y);
      ctx.lineTo(x + 1.2, BY + y + 1.6);
      ctx.lineTo(x + 2.2, BY + y);
    }
    ctx.stroke();
    // Blue caparison over the back with gold trim and the beacon flame.
    const cap = smooth([-12.4, BY - 7.6, -3, BY - 10, 6, BY - 9.6, 7.4, BY - 2, 7, BY + 4.8, 4.6, BY + 3.6, 2.2, BY + 5.4, -0.4, BY + 3.8, -3, BY + 5.4, -5.6, BY + 3.8, -8.2, BY + 5.2, -10.6, BY + 3.4, -13.4, BY + 3]);
    blob(ctx, cap, { fill: C.blue, shade: C.blueShade, lw: 1.4 });
    ctx.save();
    ctx.clip(cap);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke(cap);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke(cap);
    beaconFlame(ctx, -3, BY - 1.6, 2.4, C.gold, C.goldLight, 0.8);
    // Saddle.
    blob(ctx, smooth([-7.6, BY - 9.4, -6.4, BY - 12.2, -4, BY - 10.4, 2, BY - 10.6, 3.6, BY - 13, 4.8, BY - 9.2, -1, BY - 8.2]), { fill: C.leather, shade: C.leatherShade, lw: 1.2 });
    // Head on the neck pivot.
    ctx.save();
    ctx.translate(12, BY - 1);
    ctx.rotate(headA);
    boarHead(ctx, bMood, jaw);
    if (chop && f === 3) smear(ctx, 8, 0, 11, 1, -1.1, 4.5, '#fff6dc', 0.7);
    ctx.restore();
    // Near legs.
    boarLeg(ctx, 8.2, BY + 5, legs[0], bends[0], true, false);
    boarLeg(ctx, -9.6, BY + 5, legs[2], bends[2], false, false);

    // ---- rider
    const RH = BY - 10.2 + rBob;
    ctx.save();
    if (throwT > 0) {
      const t = throwT;
      ctx.translate(-t * 17, Math.sin(t * Math.PI) * -7 + t * t * 15.5);
      ctx.translate(-1, RH);
      ctx.rotate(-t * 1.5);
      ctx.translate(1, -RH);
    }
    const shN: V = [1.6, RH - 8.6];
    const shF: V = [-2.6, RH - 9];
    // Reins hand (far).
    const rein: V = [6.6, RH - 4];
    arm(ctx, shF[0], shF[1], rein[0], rein[1], { l1: 4, l2: 4, r: 1.8, upper: { fill: shade(C.blue, 0.3) }, hand: { fill: shade(C.leather, 0.25) }, hr: 2 });
    if (!throwT) {
      ctx.strokeStyle = C.leatherShade;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(rein[0], rein[1]);
      ctx.quadraticCurveTo(14, BY + 2, 20 + Math.cos(headA) * 2, BY - 2 + headA * 8);
      ctx.stroke();
    }
    ctx.save();
    leanAt(ctx, -1, RH, rLean);
    // Torso: steel cuirass over a blue gambeson.
    const torso = smooth([-5.4, RH + 1.4, -6, RH - 4, -4.6, RH - 9.6, 0, RH - 10.8, 4.6, RH - 9.6, 6, RH - 4, 5.4, RH + 1.4, 0, RH + 2.4]);
    blob(ctx, torso, { fill: C.blue, shade: C.blueShade, lw: 1.5 });
    const plate = smooth([-4.4, RH - 1.2, -5, RH - 5, -3.6, RH - 9.2, 1, RH - 10, 4.4, RH - 8.6, 5.4, RH - 4.4, 4.6, RH - 1, 0, RH]);
    blob(ctx, plate, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2 });
    flat(ctx, capsule(-5.2, RH - 0.4, 5.4, RH - 0.6, 1), C.leatherShade, INK, 0.9);
    flat(ctx, rrect(1.6, RH - 1.6, 2.2, 2, 0.5), C.gold, INK, 0.7);
    // Head: ginger braided beard, crested cap-helm with cheek guards.
    const hx = 1.6;
    const hy = RH - 16;
    humanHead(ctx, hx, hy, 6, { dots: true, mood, nose: 1.4, look: 0.5, blush: 0.7, mouth: mood === 'shout' || mood === 'ko', noEar: true });
    if (mood !== 'shout' && mood !== 'ko') {
      blob(ctx, smooth([hx - 1.4, hy + 1.6, hx + 2.6, hy + 2.8, hx + 6.6, hy + 2, hx + 6, hy + 5.4, hx + 3.4, hy + 6.6, hx + 2.4, hy + 9.4, hx + 0.6, hy + 6.4, hx - 1.6, hy + 4.6]), { fill: '#c9652c', shade: '#8f4420', lw: 1 });
      flat(ctx, circle(hx + 2.4, hy + 7.4, 0.8), C.gold, INK, 0.6);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(hx + 3, hy + 3.6);
      ctx.quadraticCurveTo(hx + 4.6, hy + 4.6, hx + 5.8, hy + 3.2);
      ctx.stroke();
    } else {
      blob(ctx, smooth([hx - 1.4, hy + 3, hx + 1.6, hy + 6, hx + 2.6, hy + 9.2, hx + 0.6, hy + 6.8, hx - 1.6, hy + 5]), { fill: '#c9652c', shade: '#8f4420', lw: 1 });
    }
    // Helm.
    blob(ctx, smooth([hx - 6.6, hy + 4, hx - 6.6, hy - 1.6, hx - 5.6, hy - 7, hx, hy - 8.4, hx + 5.6, hy - 6.6, hx + 6.6, hy - 2, hx + 1.6, hy - 2.6, hx - 1.2, hy - 1, hx - 2, hy + 4]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.4 });
    blob(ctx, capsule(hx - 6.4, hy - 2.4, hx + 6.6, hy - 2.4, 1), { fill: C.gold, shade: C.goldShade, lw: 1 });
    // Brush crest, blue with a gold base.
    const crest = smooth([hx - 4.6, hy - 6.6, hx - 3.6, hy - 11.4, hx + 1, hy - 12.6, hx + 4.4, hy - 10, hx + 3.4, hy - 7.4]);
    blob(ctx, crest, { fill: C.blue, shade: C.blueShade, lw: 1.2 });
    ctx.strokeStyle = C.blueShade;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(hx - 2.6, hy - 7.4);
    ctx.lineTo(hx - 2.4, hy - 11);
    ctx.moveTo(hx, hy - 7.6);
    ctx.lineTo(hx + 0.6, hy - 11.6);
    ctx.moveTo(hx + 2.4, hy - 7.6);
    ctx.lineTo(hx + 3, hy - 10);
    ctx.stroke();
    flat(ctx, ellipse(hx - 2.6, hy - 5, 1.4, 0.7, -0.4), '#ffffff', false);
    // Near leg in the stirrup (over the caparison).
    ctx.restore();
    const kx = 4.6;
    const ky = RH + 4.6;
    const ax = 3.6;
    const ay = RH + 9.4;
    limb(ctx, kx, ky, ax, ay, 1.75, { fill: C.navy, shade: shade(C.navy, 0.3) });
    boot(ctx, ax, ay, { fill: C.leather }, 1, 0, C.leatherShade);
    limb(ctx, -0.6, RH, kx, ky, 2.1, { fill: C.navy, shade: shade(C.navy, 0.3) });
    if (!throwT) {
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(ax - 1.4, ay + 2.2);
      ctx.lineTo(ax + 3.2, ay + 2.2);
      ctx.moveTo(ax + 0.6, ay + 2.2);
      ctx.lineTo(1, BY - 8);
      ctx.stroke();
    }
    // Axe arm.
    ctx.save();
    leanAt(ctx, -1, RH, rLean);
    const hp = polar(shN[0], shN[1], armA, reach);
    if (chop) smear(ctx, shN[0], shN[1], reach + 11.5, -1.8, armA + 0.35, 6 * chop, '#fff6dc', 0.72 * chop);
    arm(ctx, shN[0], shN[1], hp[0], hp[1], { l1: 4, l2: 4, r: 1.85, upper: { fill: C.blue, shade: C.blueShade }, hand: false });
    // Pauldron.
    blob(ctx, smooth([shN[0] - 3.4, shN[1] + 1.4, shN[0] - 2.6, shN[1] - 2.4, shN[0] + 1.4, shN[1] - 2.8, shN[0] + 3.4, shN[1] + 1.6, shN[0], shN[1] + 2.4]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2 });
    ctx.save();
    ctx.translate(hp[0], hp[1]);
    ctx.rotate(axe);
    axeLocal(ctx);
    ctx.restore();
    hand(ctx, hp[0], hp[1], 2.1, { fill: C.leather, shade: C.leatherShade });
    if (chop) {
      const tip = polar(hp[0], hp[1], axe + 0.35, 12);
      impact(ctx, tip[0], tip[1], 5 * chop, C.goldLight, chop);
    }
    ctx.restore();
    ctx.restore();
    ctx.restore();
    if (chop) dust(ctx, 20, 0, pick(p, [0, 0, 0, 0.3, 0.65, 0.9]), 8);
    if (state === 'death') dust(ctx, 0, 0, clamp((p - 0.35) / 0.4), 16);
    if (state === 'walk' && (f === 0 || f === 4)) dust(ctx, f === 0 ? -12 : 10, 0, 0.35, 4);
  });
}

registerSprite('unit:boarrider', {
  w: 104,
  h: 76,
  ax: 50,
  ay: 64,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  fps: { walk: 12, attack: 11 },
  paint,
});
