// Tier-4 militia specialisations, each with one strong accent:
//   bastion — full plate, a great helm with a big blue plume and a tower
//             shield taller than he is. Slow, heavy mace slam.
//   duelist — red-and-white doublet, a feathered cavalier hat and a rapier.
//             Springy en-garde idle and a fast, long lunge.
//   pikeman — ochre brigandine, a crested morion and a halberd. Wide,
//             sweeping overhead arc.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, rrect, smooth, wave, type Ctx } from '../kit';
import { C, INK, shade, tint } from '../palette';
import { deathSetup, footFrame, footTorso, HEAD_R, S_ARM, SOLDIER_GAIT } from './militia';
import {
  arm,
  beaconFlame,
  dust,
  fadeLayer,
  fallBack,
  gait,
  gripOnShaft,
  hand,
  humanHead,
  impact,
  kf,
  leanAt,
  leg,
  lerp,
  mail,
  pick,
  polar,
  rivets,
  smear,
  streaks,
  twinkle,
  type LegStyle,
  type Mood,
  type V,
} from './rig';

// ================================================================ bastion

const PLATE = C.steel;
const PLATE_D = C.steelShade;

const legsB: LegStyle = { l1: 4.1, l2: 4, r: 2.15, thigh: { fill: PLATE, shade: PLATE_D, light: C.steelLight }, boot: { fill: PLATE, shade: PLATE_D }, cuff: C.gold, bs: 1.12 };
const legsBF: LegStyle = { ...legsB, thigh: { fill: shade(PLATE, 0.3), shade: shade(PLATE_D, 0.2) }, boot: { fill: shade(PLATE, 0.3) }, cuff: C.goldShade };

function greatHelm(ctx: Ctx, hx: number, hy: number, mood: Mood, sway: number): void {
  // Big blue plume curling back off the crown.
  const t = sway;
  const plume = smooth([hx - 0.5, hy - 9.4, hx - 3, hy - 14.6 + t * 0.4, hx - 9, hy - 17 + t, hx - 15.5, hy - 14 + t * 1.5, hx - 16.5, hy - 9 + t * 1.8, hx - 13, hy - 10.5 + t * 1.2, hx - 9.5, hy - 12 + t * 0.8, hx - 5.5, hy - 9]);
  blob(ctx, plume, { fill: C.blue, shade: C.blueShade, light: tint(C.blue, 0.4), lw: 1.4 });
  ctx.strokeStyle = C.blueShade;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(hx - 2.5, hy - 11);
  ctx.quadraticCurveTo(hx - 9, hy - 15 + t, hx - 14.5, hy - 11 + t * 1.6);
  ctx.moveTo(hx - 4, hy - 9.8);
  ctx.quadraticCurveTo(hx - 9, hy - 12.6 + t, hx - 12.5, hy - 10.6 + t * 1.2);
  ctx.stroke();
  // Bucket helm, slightly tapered with a crowned top.
  const helm = smooth([hx - 6.9, hy + 5.6, hx - 7.4, hy - 2.6, hx - 6.6, hy - 9, hx + 0.4, hy - 10.4, hx + 6.8, hy - 9, hx + 7.9, hy - 2.6, hx + 7.4, hy + 5.6, hx + 0.4, hy + 6.8]);
  blob(ctx, helm, { fill: PLATE, shade: PLATE_D, light: C.steelLight, so: [2.4, 1.8], lw: 1.6 });
  // Gold crown band + cross strip down the face.
  ctx.save();
  ctx.clip(helm);
  flat(ctx, rrect(hx - 9, hy - 8.4, 18, 1.6, 0.6), C.gold, false);
  flat(ctx, rrect(hx + 3.4, hy - 8, 1.7, 14.4, 0.6), C.gold, false);
  ctx.restore();
  // Eye slit with a glint of eyes inside.
  const slit = rrect(hx - 0.8, hy - 2.6, 9.2, 2.5, 1.1);
  flat(ctx, slit, '#1d1420', INK, 1);
  if (mood !== 'ko') {
    const fierce = mood === 'fierce' || mood === 'shout';
    for (const ex of [hx + 2.1, hx + 6.3]) {
      if (fierce) {
        ctx.fillStyle = '#fff6dc';
        ctx.beginPath();
        ctx.moveTo(ex - 1, hy - 2);
        ctx.lineTo(ex + 1.1, hy - 1.4);
        ctx.lineTo(ex - 0.8, hy - 0.8);
        ctx.fill();
      } else flat(ctx, ellipse(ex, hy - 1.35, 0.8, 0.65), '#fff6dc', false);
    }
  }
  // Breath holes.
  for (const [bx, by] of [
    [hx + 5.6, hy + 2],
    [hx + 6.8, hy + 2.2],
    [hx + 5.6, hy + 3.6],
    [hx + 6.8, hy + 3.8],
  ]) flat(ctx, circle(bx, by, 0.42), '#1d1420', false);
  rivets(ctx, [hx - 5.4, hy + 4.4, hx - 2.4, hy + 5.1, hx + 0.6, hy + 5.4], 0.5, C.steelLight);
  flat(ctx, ellipse(hx - 3.4, hy - 5.6, 1.1, 2.4, 0.2), tint(PLATE, 0.8), false);
  flat(ctx, circle(hx - 3.2, hy - 7.2, 0.55), '#ffffff', false);
}

function towerShield(ctx: Ctx, x: number, y: number): void {
  const path = (o: number) => smooth([x - 5.2 + o, y - 11.4, x + 0.2 + o, y - 13, x + 5.6 + o, y - 11.4, x + 5.8 + o, y + 9, x + 5.8 + o, y + 9.8, x + 0.2 + o, y + 10.8, x - 5.4 + o, y + 9.8, x - 5.4 + o, y + 9]);
  // Thick side edge (wood under iron).
  blob(ctx, path(-1.6), { fill: C.woodShade, light: false, lw: 1.5 });
  const face = path(0);
  blob(ctx, face, { fill: C.blue, shade: C.blueShade, light: tint(C.blue, 0.3), lw: 1.6, so: [2, 1.8] });
  ctx.save();
  ctx.clip(face);
  // Vertical cream band behind the emblem + gold rim.
  flat(ctx, rrect(x - 1.6, y - 14, 3.6, 26, 0.5), shade(C.blue, 0.12), false);
  ctx.restore();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.5;
  ctx.stroke(smooth([x - 4.2, y - 10.4, x + 0.2, y - 11.8, x + 4.6, y - 10.4, x + 4.8, y + 8.6, x + 4.8, y + 8.9, x + 0.2, y + 9.7, x - 4.4, y + 8.9, x - 4.4, y + 8.6]));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke(face);
  beaconFlame(ctx, x + 0.2, y - 1.4, 3.2, C.gold, C.goldLight, 1);
  rivets(ctx, [x - 3.4, y - 9.4, x + 3.8, y - 9.4, x - 3.4, y + 7.6, x + 3.8, y + 7.6], 0.65, C.goldLight);
  flat(ctx, ellipse(x - 2.6, y - 6, 0.9, 3, 0.05), tint(C.blue, 0.55), false);
}

/** Flanged mace in local space, grip at (0, 0), head along +x. */
function maceLocal(ctx: Ctx): void {
  blob(ctx, capsule(-2.6, 0, 9, 0, 0.95), { fill: C.woodShade, shade: shade(C.woodShade, 0.3), lw: 1.05, so: [0, 0.7], lo: [0, -0.5] });
  flat(ctx, circle(-3, 0, 1.25), C.gold, INK, 0.9);
  const head = smooth([8.4, -1.8, 9.6, -4.3, 11.2, -2.4, 12.8, -4.1, 13.6, -1.6, 15.6, 0, 13.6, 1.6, 12.8, 4.1, 11.2, 2.4, 9.6, 4.3, 8.4, 1.8]);
  blob(ctx, head, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2, so: [0.6, 1], lo: [0.3, -0.6] });
  flat(ctx, capsule(8, 0, 9, 0, 1.4), C.gold, INK, 0.9);
  flat(ctx, circle(11, -1.2, 0.5), '#ffffff', false);
}

function paintBastion(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const g = gait(state, p, { ...SOLDIER_GAIT, stride: 2.6, lift: 1.5, bob: 1.5, nx: 2.2, fx: -2.4 });
  let lean = 0.02;
  let mood: Mood = 'calm';
  let armA = 1.05;
  let reach = 6;
  let mace = -1.35;
  let shield: V = [7.2, -12.6];
  let hit = 0;
  let sway = wave(p) * 0.6;
  if (state === 'walk') {
    lean = 0.05;
    armA = 1.1 - g.sw * 0.25;
    mace = -1.4 - g.sw * 0.12;
    shield = [7.2, -12.6 + Math.abs(g.sw) * 0.4];
    sway = wave(p, 2) * 1.2;
  } else if (state === 'attack') {
    armA = kf(p, [1.05, -1.2, -2.05, 0.15, 0.25, 0.8]);
    reach = kf(p, [6, 6.8, 7.4, 7.5, 7.4, 6.4]);
    mace = kf(p, [-1.35, -2.4, -3.05, 0.55, 0.65, -0.6]);
    lean = kf(p, [0.02, -0.1, -0.16, 0.2, 0.18, 0.06]);
    shield = [kf(p, [7.2, 6.4, 6, 8.4, 8.4, 7.6]), kf(p, [-12.6, -12.4, -12, -12.8, -12.6, -12.6])];
    g.fN[0] += kf(p, [0, 0, 0, 1.8, 1.8, 0.8]);
    mood = pick<Mood>(p, ['calm', 'fierce', 'fierce', 'shout', 'shout', 'calm']);
    hit = pick(p, [0, 0, 0, 1, 0.55, 0]);
    sway = kf(p, [0, 1.5, 2.4, -2.2, -1, 0]);
  }
  const dm = deathSetup(ctx, state, p, 10.5);
  if (dm.mood) mood = dm.mood;
  fadeLayer(ctx, dm.alpha, (ctx) => {
    const F = footFrame(g);
    const sx = shield[0];
    const sy = shield[1] + g.br;
    leg(ctx, -1.8, F.H, g.fF[0], g.fF[1], legsBF, g.tF);
    leg(ctx, 1.6, F.H, g.fN[0], g.fN[1], legsB, g.tN);
    ctx.save();
    leanAt(ctx, 0, F.H, lean);
    // Blue surcoat skirt under the breastplate.
    const skirt = smooth([-5.6, F.U - 4, 5.8, F.U - 4, 6.4, F.U + 3.6, 3, F.U + 4.4, 0.4, F.U + 3.4, -2.4, F.U + 4.4, -5.8, F.U + 3.4]);
    blob(ctx, skirt, { fill: C.blue, shade: C.blueShade, lw: 1.3 });
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-5.2, F.U + 2.6);
    ctx.lineTo(-2.4, F.U + 3.4);
    ctx.lineTo(0.4, F.U + 2.4);
    ctx.lineTo(3, F.U + 3.4);
    ctx.lineTo(5.8, F.U + 2.6);
    ctx.stroke();
    // Breastplate: broad and barrel-chested.
    const chest = smooth([-5, F.U - 1, -6.2, F.U - 5, -5, F.U - 9, 0, F.U - 10.6, 5.2, F.U - 9.4, 6.8, F.U - 5, 6, F.U - 0.6, 0.6, F.U + 0.6]);
    blob(ctx, chest, { fill: PLATE, shade: PLATE_D, light: C.steelLight, so: [2.2, 2.2] });
    ctx.strokeStyle = PLATE_D;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(2.4, F.U - 9.8);
    ctx.quadraticCurveTo(4.4, F.U - 5, 2.8, F.U);
    ctx.stroke();
    flat(ctx, capsule(-5.6, F.U - 1, 6.2, F.U - 0.8, 1), C.gold, INK, 0.9);
    flat(ctx, ellipse(-2, F.U - 6.4, 1.2, 2.2, 0.3), tint(PLATE, 0.8), false);
    // Far arm hides behind the tower shield.
    arm(ctx, F.shF[0], F.shF[1], sx - 2, sy - 1, { ...S_ARM, r: 1.9, upper: { fill: shade(PLATE, 0.3) }, hand: { fill: shade(PLATE, 0.3) } });
    towerShield(ctx, sx, sy);
    const [hx, hy] = F.head;
    greatHelm(ctx, hx - 0.2, hy + 0.6, mood, sway);
    // Mace arm.
    const [shx, shy] = F.shN;
    const hp = polar(shx, shy, armA, reach);
    if (hit) smear(ctx, shx, shy, reach + 12.5, -1.8, armA + 0.4, 6.5 * hit, '#fff6dc', 0.7 * hit);
    arm(ctx, shx, shy, hp[0], hp[1], { ...S_ARM, r: 1.95, upper: { fill: PLATE, shade: PLATE_D }, hand: false });
    // Big round pauldron.
    blob(ctx, smooth([shx - 3.6, shy + 1.6, shx - 3, shy - 2.6, shx + 1, shy - 3.4, shx + 3.8, shy - 1.6, shx + 3.6, shy + 2.2, shx, shy + 2.8]), { fill: PLATE, shade: PLATE_D, light: C.steelLight, lw: 1.3 });
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(shx - 3.2, shy + 1.4);
    ctx.quadraticCurveTo(shx, shy + 2.6, shx + 3.4, shy + 1.8);
    ctx.stroke();
    ctx.save();
    ctx.translate(hp[0], hp[1]);
    ctx.rotate(mace);
    maceLocal(ctx);
    ctx.restore();
    hand(ctx, hp[0], hp[1], 2.15, { fill: PLATE, shade: PLATE_D });
    if (hit) {
      const tip = polar(hp[0], hp[1], mace, 13);
      impact(ctx, tip[0] + 1, tip[1], 5.5 * hit, C.goldLight, hit);
    }
    ctx.restore();
    if (hit) dust(ctx, 9, 0, pick(p, [0, 0, 0, 0.25, 0.6, 0.9]), 9);
  });
}

// ================================================================ duelist

const DOUBLET = C.red;
const DOUBLET_D = C.redShade;
const WHITE = '#fbf4e4';
const legsD: LegStyle = { l1: 4.4, l2: 4.3, r: 1.6, thigh: { fill: WHITE, shade: '#d7cbb0' }, shin: { fill: C.leather, shade: C.leatherShade }, boot: { fill: C.leather }, cuff: C.leatherShade };
const legsDF: LegStyle = { ...legsD, thigh: { fill: '#cfc3a8' }, shin: { fill: shade(C.leather, 0.28) }, boot: { fill: shade(C.leather, 0.28) }, cuff: shade(C.leatherShade, 0.25) };

function cavalierHat(ctx: Ctx, sway: number): void {
  // Local: hat band centre at (0, 0), sits on the head.
  const t = sway;
  // Big curling plume off the back.
  const plume = smooth([-1, -4.4, -6, -9 + t * 0.4, -13, -9 + t, -17, -4 + t * 1.4, -15, -2.6 + t * 1.2, -12.4, -5 + t, -8.6, -4.4, -12, -2.2 + t * 0.6, -6, -2]);
  blob(ctx, plume, { fill: WHITE, shade: '#d9cdb2', lw: 1.3 });
  blob(ctx, smooth([-4, -4.2, -9, -7.4 + t, -13.6, -6.6 + t * 1.2, -9.4, -4.6]), { fill: C.red, shade: C.redShade, lw: 0.9 });
  // Crown.
  blob(ctx, smooth([-5.6, 0, -5, -5.4, 0.6, -6.6, 5.4, -5, 5.8, 0]), { fill: C.navy, shade: shade(C.navy, 0.35), light: tint(C.navy, 0.3), lw: 1.4 });
  flat(ctx, rrect(-5.6, -2.2, 11.4, 2, 0.6), C.gold, INK, 0.9);
  // Wide brim, cocked up at the back.
  blob(ctx, smooth([-10.6, -2.6, -8, 0.6, 0, 1.8, 9, 1.2, 11, -0.2, 5, -1, -2, -0.8, -8.6, -3.8]), { fill: C.navy, shade: shade(C.navy, 0.35), light: tint(C.navy, 0.35), lw: 1.4 });
}

/** Rapier in local space: grip at (0, 0), blade along +x. */
function rapierLocal(ctx: Ctx, len: number): void {
  flat(ctx, capsule(-2.8, 0, 0, 0, 0.8), C.leatherShade, INK, 0.85);
  flat(ctx, circle(-3.3, 0, 1.1), C.gold, INK, 0.85);
  blob(ctx, smooth([0.8, -0.75, len, -0.15, len + 0.6, 0, len, 0.15, 0.8, 0.75], true), { fill: C.steelLight, shade: C.steelShade, light: false, lw: 0.95, so: [0, 0.4] });
  // Swept hilt: knuckle bow + cup.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(1, -0.4);
  ctx.quadraticCurveTo(-1.2, 3.8, -3, 0.6);
  ctx.stroke();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  blob(ctx, smooth([0.4, -2.6, 2.2, -1.6, 2.2, 1.6, 0.4, 2.6, -0.2, 0]), { fill: C.gold, shade: C.goldShade, lw: 1 });
}

function paintDuelist(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const g = gait(state, p, { ...SOLDIER_GAIT, hip: -9.4, nx: 3.6, fx: -3.4, stride: 4, lift: 2.6 });
  let hipX = 0;
  let lean = 0.06;
  let mood: Mood = 'smug';
  let armA = 0.55;
  let reach = 6.6;
  let blade = -0.35;
  let back: V = [-6.6, -22];
  let sway = wave(p) * 0.6;
  let lunge = 0;
  if (state === 'idle') {
    // Springy en garde: bounce on the balls of the feet.
    const b = Math.abs(wave(p, 1)) * 0.9;
    g.hipY += 0.8 - b;
    blade = -0.35 + wave(p) * 0.08;
    back = [-6.8, -22.4 + b * 0.5];
  } else if (state === 'walk') {
    lean = 0.1;
    armA = 0.75 - g.sw * 0.2;
    blade = -0.6 - g.sw * 0.15;
    back = [-6.2 - g.sw, -21.6];
    sway = wave(p, 2) * 1.2;
  } else if (state === 'attack') {
    hipX = kf(p, [0, -1.6, 2.5, 6.5, 6, 2]);
    g.hipY += kf(p, [0.8, 1.2, 1.8, 3, 2.8, 1.2]);
    g.fN = [kf(p, [3.6, 3, 9, 15, 15, 7]), kf(p, [-1.8, -2.8, -4, -1.8, -1.8, -1.8])];
    g.fF[0] = kf(p, [-3.4, -4, -4.2, -4.8, -4.8, -3.8]);
    lean = kf(p, [0.06, -0.14, 0.14, 0.38, 0.34, 0.12]);
    armA = kf(p, [0.55, 1.15, 0.35, -0.05, 0, 0.4]);
    reach = kf(p, [6.6, 4.6, 7.2, 7.9, 7.9, 6.8]);
    blade = kf(p, [-0.35, -0.6, -0.15, 0.02, 0.04, -0.3]);
    back = [kf(p, [-6.6, -6, -7.4, -8.6, -8.4, -7]), kf(p, [-22, -23, -20, -17, -17.4, -20.4])];
    mood = pick<Mood>(p, ['smug', 'focus', 'focus', 'shout', 'smug', 'smug']);
    lunge = pick(p, [0, 0, 0, 1, 0.4, 0]);
    sway = kf(p, [0, -0.6, 1, 2.6, 2, 0.6]);
  }
  if (state === 'death') {
    const k = fallBack(p).fall;
    armA = lerp(0.55, -1.2, k);
    blade = lerp(-0.35, -1.75, k);
    back = [lerp(-6.6, -3, k), lerp(-22, -12, k)];
  }
  ctx.save();
  const dm = deathSetup(ctx, state, p, 9);
  if (dm.mood) mood = dm.mood;
  const hatOff = state === 'death' && p > 0.08;
  fadeLayer(ctx, dm.alpha, (ctx) => {
    const F = footFrame(g);
    const hx0 = hipX;
    leg(ctx, hx0 - 1.6, F.H, g.fF[0], g.fF[1], legsDF, g.tF);
    ctx.save();
    ctx.translate(hipX, 0);
    leanAt(ctx, 0, F.H, lean);
    // Back hand raised behind, en garde.
    arm(ctx, F.shF[0], F.shF[1], back[0], back[1] + g.br, { ...S_ARM, r: 1.55, upper: { fill: shade(WHITE, 0.22) }, fore: { fill: shade(DOUBLET, 0.25) }, hand: { fill: shade(WHITE, 0.15) }, hr: 1.7 });
    ctx.restore();
    leg(ctx, hx0 + 1.4, F.H, g.fN[0], g.fN[1], legsD, g.tN);
    ctx.save();
    ctx.translate(hipX, 0);
    leanAt(ctx, 0, F.H, lean);
    const U = F.U;
    // Puffed breeches.
    blob(ctx, smooth([-4.4, U - 1, 4.8, U - 1, 5.6, U + 2.6, 2.2, U + 4, 0, U + 2.6, -2.4, U + 4, -5.4, U + 2.6]), { fill: C.navy, shade: shade(C.navy, 0.35), lw: 1.3 });
    // Slim doublet: red with white slashes.
    const body = smooth([-4, U + 0.6, -4.6, U - 4, -3.6, U - 8.6, 0, U - 9.6, 3.8, U - 8.6, 5.2, U - 4, 4.4, U + 0.6, 0.4, U + 1.8]);
    blob(ctx, body, { fill: DOUBLET, shade: DOUBLET_D, so: [1.8, 2] });
    ctx.save();
    ctx.clip(body);
    ctx.fillStyle = WHITE;
    for (let i = 0; i < 4; i++) {
      const x = -3 + i * 2.6;
      ctx.beginPath();
      ctx.ellipse(x, U - 4.6 + (i % 2) * 0.8, 0.55, 2.6, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Blue sash with gold fringe, diagonal.
    blob(ctx, smooth([-3.8, U - 8.4, -2.2, U - 9.4, 5, U - 1.8, 4.4, U - 0.2]), { fill: C.blue, shade: C.blueShade, lw: 1 });
    flat(ctx, ellipse(4.4, U - 0.8, 1.3, 1.1), C.gold, INK, 0.8);
    // Ruff collar.
    blob(ctx, smooth([-3.6, U - 9, 0, U - 11, 4.4, U - 9.2, 3.4, U - 7.8, 0, U - 8.2, -3, U - 7.6]), { fill: WHITE, shade: '#d7cbb0', lw: 1.1 });
    ctx.strokeStyle = '#c9bc9e';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let x = -2.4; x <= 3.4; x += 1.4) {
      ctx.moveTo(x, U - 9.8);
      ctx.lineTo(x + 0.2, U - 8);
    }
    ctx.stroke();
    // Head.
    const [hx, hy] = F.head;
    humanHead(ctx, hx, hy, HEAD_R, { dots: true, mood, nose: 1.1, look: 0.6, mouth: false, brow: mood === 'smug' ? 0.1 : undefined });
    // Twirled moustache + goatee.
    if (mood !== 'ko') {
      ctx.strokeStyle = '#3b2216';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hx + 6.4, hy + 2.6);
      ctx.quadraticCurveTo(hx + 4, hy + 4.4, hx + 2.6, hy + 2.4);
      ctx.moveTo(hx + 6.4, hy + 2.6);
      ctx.quadraticCurveTo(hx + 8.6, hy + 4, hx + 9.2, hy + 1.8);
      ctx.stroke();
    }
    if (mood === 'shout') {
      flat(ctx, ellipse(hx + 4.6, hy + 4.6, 1.3, 1.1), '#6a1f22', INK, 0.8);
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(hx + 3.4, hy + 4.4);
      ctx.quadraticCurveTo(hx + 5, hy + 5, hx + 6.4, hy + 3.8);
      ctx.stroke();
    }
    blob(ctx, smooth([hx + 4.2, hy + 5.6, hx + 6, hy + 5.4, hx + 5.4, hy + 8.4]), { fill: '#3b2216', light: false, lw: 0.8 });
    if (!hatOff) {
      ctx.save();
      ctx.translate(hx + 0.4, hy - 4.6);
      ctx.rotate(-0.12);
      cavalierHat(ctx, sway);
      ctx.restore();
    } else {
      // Short dark hair revealed.
      blob(ctx, smooth([hx - 6, hy - 1, hx - 5, hy - 5.6, hx, hy - 6.8, hx + 5.4, hy - 5, hx + 6, hy - 3, hx + 1, hy - 4, hx - 3, hy - 2]), { fill: '#3b2216', lw: 1.1 });
    }
    // Rapier arm (the near arm, fully extended in the lunge).
    const [shx, shy] = F.shN;
    const hp = polar(shx, shy, armA, reach);
    arm(ctx, shx, shy, hp[0], hp[1], { ...S_ARM, r: 1.55, upper: { fill: WHITE, shade: '#d7cbb0' }, fore: { fill: DOUBLET, shade: DOUBLET_D }, hand: false });
    // Puffed shoulder.
    blob(ctx, ellipse(shx - 0.2, shy + 0.4, 2.6, 2.3), { fill: WHITE, shade: '#d7cbb0', lw: 1.1 });
    flat(ctx, capsule(shx - 0.4, shy - 1.4, shx + 0.2, shy + 2.2, 0.6), DOUBLET, false);
    ctx.save();
    ctx.translate(hp[0], hp[1]);
    ctx.rotate(blade);
    rapierLocal(ctx, 15);
    if (state === 'idle' && pose.f === 2) twinkle(ctx, 12, -0.2, 1.9);
    ctx.restore();
    hand(ctx, hp[0], hp[1], 1.75, { fill: WHITE, shade: '#d7cbb0' });
    if (lunge) {
      const tip = polar(hp[0], hp[1], blade, 15.6);
      streaks(ctx, tip[0] - 4, tip[1], blade, 16 * lunge);
      twinkle(ctx, tip[0] + 0.6, tip[1], 3.2 * lunge, '#ffffff');
    }
    ctx.restore();
  });
  ctx.restore();
  if (hatOff) {
    // The hat flies off backward and lands, spinning.
    const t = Math.min(1, (p - 0.08) / 0.5);
    const x = lerp(1, 19, t);
    const y = -31 - Math.sin(t * Math.PI) * 12 + t * 29;
    fadeLayer(ctx, dm.alpha, (ctx) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-t * Math.PI * 2 - 0.12 * (1 - t));
      cavalierHat(ctx, 0);
      ctx.restore();
    });
  }
}

// ================================================================ pikeman

const OCHRE = '#c8902e';
const OCHRE_D = '#94631d';
const legsP: LegStyle = { l1: 4.1, l2: 4, r: 1.9, thigh: { fill: C.blue, shade: C.blueShade }, boot: { fill: C.brown }, cuff: C.brownShade };
const legsPF: LegStyle = { ...legsP, thigh: { fill: shade(C.blue, 0.28), shade: C.blueShade }, boot: { fill: shade(C.brown, 0.28) }, cuff: shade(C.brownShade, 0.25) };

function morion(ctx: Ctx, hx: number, hy: number): void {
  // Crested comb.
  blob(ctx, smooth([hx - 4.6, hy - 7.4, hx - 3, hy - 13.4, hx + 1.4, hy - 14.6, hx + 4.8, hy - 11.6, hx + 4.6, hy - 7.4]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3 });
  ctx.strokeStyle = C.steelShade;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(hx - 2.6, hy - 9.6);
  ctx.quadraticCurveTo(hx, hy - 13, hx + 3.2, hy - 10);
  ctx.stroke();
  // Dome.
  blob(ctx, smooth([hx - 6.2, hy - 3, hx - 5.6, hy - 8, hx, hy - 9.6, hx + 5.8, hy - 8, hx + 6.6, hy - 3]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.4 });
  // Boat brim with upswept points front and back.
  blob(ctx, smooth([hx - 11.2, hy - 6.6, hx - 8.4, hy - 2.6, hx - 3, hy - 1.4, hx + 3, hy - 1.4, hx + 8.8, hy - 2.6, hx + 11.6, hy - 6.4, hx + 7.6, hy - 4.4, hx, hy - 3.6, hx - 7.4, hy - 4.6]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.35 });
  rivets(ctx, [hx - 4, hy - 4.6, hx, hy - 4.2, hx + 4, hy - 4.6], 0.5, C.goldLight);
  flat(ctx, ellipse(hx - 2.4, hy - 7, 1.6, 0.7, -0.3), '#ffffff', false);
}

/** Halberd in local space: butt at (0, 0), shaft along +x. */
function halberdLocal(ctx: Ctx, len: number, tassel: number): void {
  blob(ctx, capsule(0, 0, len - 3, 0, 0.85), { fill: C.wood, shade: C.woodShade, lw: 1.05, so: [0, 0.7], lo: [0, -0.5] });
  flat(ctx, capsule(-0.5, 0, 1, 0, 1), C.iron, INK, 0.9);
  const b = len - 7;
  // Top spike.
  blob(ctx, smooth([len - 4, -0.9, len + 4, 0, len - 4, 0.9]), { fill: C.steel, shade: C.steelShade, lw: 1 });
  // Axe blade (crescent edge facing -y: forward when the shaft is upright).
  const axe = smooth([b, -0.8, b - 1.5, -4.2, b - 2.4, -7.6, b + 1.4, -6.4, b + 4.8, -7.2, b + 4.2, -3.4, b + 3.2, -0.8]);
  blob(ctx, axe, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2 });
  ctx.strokeStyle = C.steelLight;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(b - 1.6, -6.8);
  ctx.quadraticCurveTo(b + 1.4, -5.8, b + 4.2, -6.6);
  ctx.stroke();
  // Back hook.
  blob(ctx, smooth([b + 0.6, 0.8, b + 1.4, 3.4, b - 1.2, 5.6, b + 2.6, 3.8, b + 2.8, 0.8]), { fill: C.steel, shade: C.steelShade, lw: 1 });
  flat(ctx, capsule(b - 1, 0, b + 4, 0, 1.15), C.iron, INK, 0.9);
  // Blue tassel under the head.
  blob(ctx, smooth([b - 1.6, -0.4, b - 3.4, 1.4 + tassel, b - 6.4, 2.6 + tassel * 1.4, b - 5.4, 0.4 + tassel * 0.6, b - 3.6, -0.6]), { fill: C.blue, shade: C.blueShade, lw: 0.9 });
}

function paintPikeman(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const g = gait(state, p, { ...SOLDIER_GAIT, nx: 2.4, fx: -2.6 });
  let lean = 0.04;
  let mood: Mood = 'smile';
  let G: V = [7.2, -11.8];
  let th = -1.4;
  let two = 0;
  let fh: V = [-3, -10.6];
  let sweep = 0;
  let tassel = wave(p) * 0.6;
  if (state === 'walk') {
    lean = 0.08;
    th = -1.42 + g.sw * 0.08;
    G = [6.8 + g.sw * 0.8, -12];
    fh = [-2.6 - g.sw * 3, -10.8];
    tassel = wave(p, 2) * 1.2;
  } else if (state === 'attack') {
    two = kf(p, [0, 1, 1, 1, 1, 0.3]);
    th = kf(p, [-1.4, -2.35, -2.95, -0.08, 0.28, -1.05]);
    G = [kf(p, [7.2, 1.6, -0.6, 4.6, 4.6, 6]), kf(p, [-11.8, -17.6, -18.4, -14.4, -12.4, -12])];
    lean = kf(p, [0.04, -0.1, -0.18, 0.26, 0.24, 0.08]);
    g.fN[0] += kf(p, [0, -0.4, -0.8, 2.8, 2.8, 1]);
    mood = pick<Mood>(p, ['smile', 'fierce', 'fierce', 'shout', 'shout', 'smile']);
    sweep = pick(p, [0, 0, 0, 1, 0.55, 0]);
    tassel = kf(p, [0, -1.5, -2, 2, 1.5, 0]);
  }
  const dm = deathSetup(ctx, state, p, 9);
  if (dm.mood) mood = dm.mood;
  fadeLayer(ctx, dm.alpha, (ctx) => {
    const F = footFrame(g);
    const Gb: V = [G[0], G[1] + g.br];
    leg(ctx, -1.6, F.H, g.fF[0], g.fF[1], legsPF, g.tF);
    ctx.save();
    leanAt(ctx, 0, F.H, lean);
    const shF: V = [lerp(F.shF[0], 0.4, two), F.shF[1]];
    const fT = gripOnShaft(shF[0], shF[1], Gb[0], Gb[1], th, 6, 7.6);
    const fH: V = [lerp(fh[0], fT[0], two), lerp(fh[1] + g.br, fT[1], two)];
    arm(ctx, shF[0], shF[1], fH[0], fH[1], { ...S_ARM, upper: { fill: shade(C.blue, 0.28) }, hand: { fill: shade(C.skin, 0.2) } });
    ctx.restore();
    leg(ctx, 1.4, F.H, g.fN[0], g.fN[1], legsP, g.tN);
    ctx.save();
    leanAt(ctx, 0, F.H, lean);
    // Ochre brigandine studded with gold rivets.
    const body = footTorso(F.U, 1);
    blob(ctx, body, { fill: OCHRE, shade: OCHRE_D, so: [2, 2.2] });
    const pts: number[] = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) pts.push(-3.2 + c * 2.6 + (r % 2) * 1.3, F.U - 8 + r * 2.4);
    ctx.save();
    ctx.clip(body);
    rivets(ctx, pts, 0.42, C.goldLight);
    ctx.restore();
    flat(ctx, capsule(-5.4, F.U - 0.4, 6, F.U - 0.8, 1), C.leatherShade, INK, 0.9);
    flat(ctx, rrect(2.8, F.U - 1.8, 2.2, 1.9, 0.5), C.gold, INK, 0.7);
    // Mail collar.
    const col = smooth([-3.8, F.U - 9.2, 0, F.U - 10.4, 4.2, F.U - 9.2, 3.8, F.U - 7.4, 0, F.U - 7.8, -3.6, F.U - 7.6]);
    blob(ctx, col, { fill: '#a9b3c2', shade: '#76819a', lw: 1 });
    mail(ctx, col, -5, F.U - 11, 5, F.U - 7, '#76819a', 1.3);
    const [hx, hy] = F.head;
    humanHead(ctx, hx, hy, HEAD_R, { dots: true, mood, nose: 1.4, look: 0.5, blush: 0.6, wide: 1.04 });
    // Ginger mutton-chops.
    blob(ctx, smooth([hx - 2.4, hy - 1.6, hx + 0.4, hy + 1, hx + 2.4, hy + 4.6, hx + 0.2, hy + 6.2, hx - 2.6, hy + 3.4]), { fill: '#c0622c', shade: '#8a4220', lw: 1 });
    morion(ctx, hx, hy - 0.2);
    // Halberd.
    const L = 44;
    const butt = polar(Gb[0], Gb[1], th + Math.PI, 12);
    if (sweep) {
      const pivot: V = [Gb[0] - 1, Gb[1]];
      smear(ctx, pivot[0], pivot[1], L - 10, -1.85, th + 0.22, 11 * sweep, '#fff6dc', 0.75 * sweep);
    }
    ctx.save();
    ctx.translate(butt[0], butt[1]);
    ctx.rotate(th);
    // Flip so the axe blade faces forward for an upright shaft.
    ctx.scale(1, -1);
    halberdLocal(ctx, L, tassel);
    ctx.restore();
    // Blue puffed sleeve + near arm.
    arm(ctx, F.shN[0], F.shN[1], Gb[0], Gb[1], { ...S_ARM, upper: { fill: C.blue, shade: C.blueShade }, hand: false });
    hand(ctx, Gb[0], Gb[1], S_ARM.hr, { fill: C.skin, shade: C.skinShade });
    ctx.restore();
    if (sweep) dust(ctx, 22, 0, pick(p, [0, 0, 0, 0.3, 0.7, 0.9]), 8);
  });
}

const FR = { idle: 4, walk: 8, attack: 6, death: 8 };
registerSprite('unit:bastion', { w: 100, h: 68, ax: 56, ay: 58, frames: FR, fps: { walk: 10, attack: 9 }, paint: paintBastion });
registerSprite('unit:duelist', { w: 100, h: 72, ax: 50, ay: 58, frames: FR, fps: { walk: 13, attack: 16 }, paint: paintDuelist });
registerSprite('unit:pikeman', { w: 116, h: 80, ax: 60, ay: 64, frames: FR, fps: { attack: 12 }, paint: paintPikeman });
