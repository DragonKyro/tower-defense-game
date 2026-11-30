// Militia line: the barracks soldiers of tiers 1-3.
//   militia1 — a villager in a padded jerkin and a (literal) cooking-pot
//              helmet, with a spear and a blue ribbon.
//   militia2 — a man-at-arms: gambeson, kettle hat, sword, round shield and
//              a blue tabard. Big moustache.
//   militia3 — mail, a blue-and-gold tabard with the beacon flame, a nasal
//              helm, sword and heater shield. Neat beard.
// Soldiers are ~32px tall, face right, anchor at the feet.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, poly, smooth, wave, type Ctx } from '../kit';
import { C, INK, shade, tint, type Hex } from '../palette';
import {
  applyFall,
  arm,
  fadeLayer,
  beaconFlame,
  fallBack,
  fallShadow,
  gait,
  gripOnShaft,
  hand,
  humanHead,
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
  swordLocal,
  twinkle,
  type Gait,
  type LegStyle,
  type Mood,
  type V,
} from './rig';

export const SOLDIER_GAIT = { hip: -9, stride: 3.4, lift: 2, nx: 2, fx: -2.2, ank: 1.8 };
export const S_ARM = { l1: 3.9, l2: 3.9, r: 1.65, hr: 1.95 };
export const HEAD_R = 6.4;

/** Footman torso: a chunky barrel from just below the hip (H) up to the shoulders. */
export function footTorso(H: number, flare = 0): Path2D {
  return smooth([-4.4 - flare, H + 2.2, -5.3, H - 3.5, -4.2, H - 8.4, 0, H - 9.8, 4.2, H - 8.6, 5.6, H - 4, 5.4 + flare, H + 1.4, 0.5, H + 2.8 + flare * 0.5]);
}

/** Shared skeleton numbers for a footman given the gait. */
export function footFrame(g: Gait) {
  const H = g.hipY;
  const U = H + g.br; // upper body breathes
  return {
    H,
    U,
    shN: [1.6, U - 7.4] as V,
    shF: [-2.4, U - 7.8] as V,
    head: [1.9, U - 15.2] as V,
  };
}

/**
 * Death wrapper shared by every footman: draws the (stretching) shadow,
 * applies the fall to ctx and returns the mood override + fade alpha.
 * Draw the body inside fadeLayer(ctx, alpha, ...).
 */
export function deathSetup(ctx: Ctx, state: string, p: number, rx = 9): { mood: Mood | null; alpha: number } {
  if (state !== 'death') {
    fallShadow(ctx, rx, rx * 0.36, 0);
    return { mood: null, alpha: 1 };
  }
  const f = fallBack(p);
  fallShadow(ctx, rx, rx * 0.36, f.fall);
  applyFall(ctx, f, -3.5);
  return { mood: p < 0.12 ? 'hurt' : 'ko', alpha: f.alpha };
}

// ================================================================ militia1

const JERKIN = '#ecd6a4';
const JERKIN_D = '#c3a26c';
const TROUSER = '#7c5a3a';
const POT = '#7c8392';

const legsM1: LegStyle = { l1: 4.1, l2: 4, r: 1.85, thigh: { fill: TROUSER }, boot: { fill: C.leather } };
const legsM1F: LegStyle = { ...legsM1, thigh: { fill: shade(TROUSER, 0.25) }, boot: { fill: shade(C.leather, 0.28) } };

function potHelmet(ctx: Ctx, hx: number, hy: number): void {
  // Pan handle sticking out the back.
  blob(ctx, capsule(hx - 6.2, hy - 4.4, hx - 10.6, hy - 6.4, 0.95), { fill: shade(POT, 0.15), lw: 1.1 });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(hx - 10.9, hy - 6.6, 0.6, 0, Math.PI * 2);
  ctx.stroke();
  // Bowl.
  const bowl = smooth([hx - 6.9, hy - 3.2, hx - 6.6, hy - 8.6, hx - 2, hy - 10.6, hx + 3.4, hy - 10.4, hx + 6.8, hy - 8, hx + 7.2, hy - 3.2]);
  blob(ctx, bowl, { fill: POT, shade: shade(POT, 0.35), lw: 1.5, so: [1.6, 1.4] });
  // A dent and a rust patch.
  ctx.strokeStyle = shade(POT, 0.4);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.arc(hx + 2.6, hy - 7.6, 1.5, 0.3, 2.4);
  ctx.stroke();
  flat(ctx, ellipse(hx - 3.4, hy - 5.4, 1.4, 0.9), '#a4643a', false);
  flat(ctx, circle(hx - 1.8, hy - 4.6, 0.5), '#a4643a', false);
  // Rolled rim.
  blob(ctx, capsule(hx - 7.6, hy - 3, hx + 8, hy - 3.2, 1.25), { fill: tint(POT, 0.12), shade: shade(POT, 0.3), lw: 1.3 });
  // Shine.
  flat(ctx, ellipse(hx - 2.4, hy - 9, 1.6, 0.8, -0.3), tint(POT, 0.7), false);
  flat(ctx, circle(hx + 1, hy - 9.8, 0.5), '#ffffff', false);
}

/** Spear in local space: butt at (0, 0) pointing +x. */
function spearLocal(ctx: Ctx, len: number, flutter: number): void {
  blob(ctx, capsule(0, 0, len - 4, 0, 0.8), { fill: C.wood, shade: C.woodShade, lw: 1.05, so: [0, 0.7], lo: [0, -0.5] });
  flat(ctx, capsule(-0.6, 0, 1.2, 0, 1), C.iron, INK, 0.9);
  // Leaf blade.
  blob(ctx, smooth([len - 5.2, 0, len - 3.6, -1.9, len + 1.5, 0, len - 3.6, 1.9]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.1, so: [0, 0.8], lo: [0, -0.6] });
  flat(ctx, capsule(len - 5.6, 0, len - 4.4, 0, 1.05), C.iron, INK, 0.8);
  // Blue ribbon tied under the blade.
  const fl = flutter;
  blob(ctx, smooth([len - 6.5, -0.4, len - 10, 2.5 + fl, len - 12.5, 1.5 + fl * 1.4, len - 9.5, 0.6 + fl * 0.5, len - 11.5, 3.6 + fl * 1.2, len - 7, 0.8]), { fill: C.blue, shade: C.blueShade, lw: 0.9, so: [0.4, 0.5], lo: [0.3, 0.3] });
}

function paintMilitia1(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const g = gait(state, p, SOLDIER_GAIT);
  let lean = 0.04;
  let mood: Mood = 'calm';
  let G: V = [5.8, -10.8];
  let th = -1.22;
  let two = 0;
  let fh: V = [-3.2, -10.4];
  let thrust = 0;
  let flutter = wave(p, 1) * 0.8;
  if (state === 'walk') {
    lean = 0.09;
    th = -1.3 + g.sw * 0.05;
    G = [4.6 + g.sw * 0.9, -11.6];
    fh = [-2.6 - g.sw * 3, -10.8 + Math.abs(g.sw) * 0.4];
    flutter = wave(p, 2) * 1.2 - 0.5;
  } else if (state === 'attack') {
    two = kf(p, [0, 1, 1, 1, 1, 0.2]);
    th = kf(p, [-1.22, -0.22, -0.12, -0.06, -0.1, -0.95]);
    G = [kf(p, [5.8, 1.5, -1, 8, 6.4, 4.8]), kf(p, [-10.8, -12.6, -12.8, -13.2, -13, -11.4])];
    lean = kf(p, [0.04, -0.06, -0.14, 0.26, 0.16, 0.06]);
    g.fN[0] += kf(p, [0, 0, -0.6, 3, 3, 1]);
    mood = pick<Mood>(p, ['calm', 'fierce', 'fierce', 'shout', 'shout', 'fierce']);
    thrust = pick(p, [0, 0, 0, 1, 0.35, 0]);
    flutter = kf(p, [0, 1, 1.6, -1.6, -0.8, 0]);
  }
  const dm = deathSetup(ctx, state, p);
  if (dm.mood) mood = dm.mood;
  fadeLayer(ctx, dm.alpha, (ctx) => {
    const F = footFrame(g);
    G = [G[0], G[1] + g.br];
    // Far leg, then far arm behind the body.
    leg(ctx, -1.6, F.H, g.fF[0], g.fF[1], legsM1F, g.tF);
    ctx.save();
    leanAt(ctx, 0, F.H, lean);
    const shF: V = [lerp(F.shF[0], 0.6, two), F.shF[1]];
    const dir = th;
    const fhT = gripOnShaft(shF[0], shF[1], G[0], G[1], dir, 5, 7.6);
    const fH: V = [lerp(fh[0], fhT[0], two), lerp(fh[1] + g.br, fhT[1], two)];
    arm(ctx, shF[0], shF[1], fH[0], fH[1], { ...S_ARM, upper: { fill: shade(JERKIN, 0.25), shade: JERKIN_D }, hand: { fill: shade(C.skin, 0.2) } });
    ctx.restore();
    leg(ctx, 1.4, F.H, g.fN[0], g.fN[1], legsM1, g.tN);

    ctx.save();
    leanAt(ctx, 0, F.H, lean);
    // Padded jerkin with diamond quilting.
    const body = footTorso(F.U, 0.6);
    blob(ctx, body, { fill: JERKIN, shade: JERKIN_D, so: [2, 2.2] });
    ctx.save();
    ctx.clip(body);
    ctx.strokeStyle = shade(JERKIN, 0.18);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let i = -3; i <= 3; i++) {
      ctx.moveTo(i * 3.2 - 6, F.U + 3);
      ctx.lineTo(i * 3.2 + 6, F.U - 11);
      ctx.moveTo(i * 3.2 + 6, F.U + 3);
      ctx.lineTo(i * 3.2 - 6, F.U - 11);
    }
    ctx.stroke();
    ctx.restore();
    // Rope belt with a patch pouch.
    flat(ctx, capsule(-5, F.U - 0.6, 5.6, F.U - 1, 0.95), '#9a6a3c', INK, 0.9);
    blob(ctx, rrectP(-4.6, F.U - 0.4, 3, 3.2), { fill: C.leather, lw: 0.9 });
    // Blue scarf knotted at the neck.
    blob(ctx, smooth([-3.8, F.U - 9, 0, F.U - 10.2, 4.4, F.U - 9, 3.6, F.U - 7.2, 0, F.U - 7.6, -3.6, F.U - 7.6]), { fill: C.blue, shade: C.blueShade, lw: 1.1 });
    blob(ctx, smooth([2.4, F.U - 8, 4.4, F.U - 4.8 + flutter * 0.3, 2.8, F.U - 4.2, 1.6, F.U - 7.2]), { fill: C.blue, shade: C.blueShade, lw: 0.9 });

    const [hx, hy] = F.head;
    humanHead(ctx, hx, hy, HEAD_R, { dots: true, mood, nose: 1.35, look: 0.5, blush: 0.8 });
    // Stubble.
    ctx.fillStyle = shade(C.skin, 0.28);
    for (const [sx, sy] of [
      [hx + 1.6, hy + 4.6],
      [hx + 3, hy + 5.2],
      [hx + 0.4, hy + 5.4],
      [hx + 4.4, hy + 4.4],
    ]) ctx.fillRect(sx, sy, 0.5, 0.5);
    potHelmet(ctx, hx, hy);

    // Spear and the near arm gripping it.
    const L = 32;
    const butt = polar(G[0], G[1], th + Math.PI, 10);
    ctx.save();
    ctx.translate(butt[0], butt[1]);
    ctx.rotate(th);
    spearLocal(ctx, L, flutter);
    ctx.restore();
    if (thrust) {
      const tip = polar(butt[0], butt[1], th, L + 1);
      streaks(ctx, tip[0] - 6, tip[1], th, 12 * thrust);
      twinkle(ctx, tip[0] + 0.5, tip[1], 2.6 * thrust);
    }
    arm(ctx, F.shN[0], F.shN[1], G[0], G[1], { ...S_ARM, upper: { fill: JERKIN, shade: JERKIN_D }, hand: false });
    hand(ctx, G[0], G[1], S_ARM.hr, { fill: C.skin, shade: C.skinShade });
    ctx.restore();
  });
}

function rrectP(x: number, y: number, w: number, h: number): Path2D {
  const p = new Path2D();
  p.roundRect(x, y, w, h, 0.8);
  return p;
}

// ================================================= sword & shield footmen

export interface SwordAnim {
  lean: number;
  /** Sword arm: shoulder → hand angle and reach. */
  armA: number;
  reach: number;
  /** Blade angle. */
  blade: number;
  /** Shield offset (body space). */
  shield: V;
  mood: Mood;
  /** Smear strength on the hit frame. */
  smear: number;
}

/** Overhead chop timing shared by sword-and-shield soldiers. */
export function swordAnim(state: string, p: number, g: Gait, base: Mood = 'calm'): SwordAnim {
  const a: SwordAnim = { lean: 0.04, armA: 1.22, reach: 6.3, blade: -1.0, shield: [5.6, -12.4], mood: base, smear: 0 };
  if (state === 'idle') {
    a.blade = -1.0 + wave(p) * 0.04;
  } else if (state === 'walk') {
    a.lean = 0.09;
    a.armA = 1.25 - g.sw * 0.45;
    a.blade = -1.15 - g.sw * 0.3;
    a.shield = [5.6, -12.6 + Math.abs(g.sw) * 0.3];
  } else if (state === 'attack') {
    a.armA = kf(p, [1.22, -0.9, -1.8, 0.12, 0.5, 1.0]);
    a.reach = kf(p, [6.3, 6.6, 7.4, 7.6, 7.2, 6.5]);
    a.blade = kf(p, [-1.0, -2.0, -2.55, 0.3, 0.95, -0.4]);
    a.lean = kf(p, [0.04, -0.08, -0.14, 0.24, 0.18, 0.08]);
    a.shield = [kf(p, [5.6, 4.6, 4.2, 6.6, 6.4, 5.8]), kf(p, [-12.4, -12.8, -13, -12, -12.2, -12.4])];
    g.fN[0] += kf(p, [0, 0, -0.5, 2.6, 2.6, 1]);
    a.mood = pick<Mood>(p, [base, 'fierce', 'fierce', 'shout', 'shout', 'fierce']);
    a.smear = pick(p, [0, 0, 0, 1, 0.45, 0]);
  }
  return a;
}

export interface FootmanLook {
  legs: LegStyle;
  legsF: LegStyle;
  sleeve: Hex;
  glove: Hex;
  bladeLen: number;
  drawTorso(ctx: Ctx, U: number): void;
  drawHead(ctx: Ctx, hx: number, hy: number, mood: Mood): void;
  drawShield(ctx: Ctx, x: number, y: number): void;
  base: Mood;
}

export function paintFootman(ctx: Ctx, pose: Pose, L: FootmanLook): void {
  const { state, p } = pose;
  const g = gait(state, p, SOLDIER_GAIT);
  const a = swordAnim(state, p, g, L.base);
  const dm = deathSetup(ctx, state, p);
  if (dm.mood) a.mood = dm.mood;
  fadeLayer(ctx, dm.alpha, (ctx) => {
    const F = footFrame(g);
    const sx = a.shield[0];
    const sy = a.shield[1] + g.br;

    leg(ctx, -1.6, F.H, g.fF[0], g.fF[1], L.legsF, g.tF);
    ctx.save();
    leanAt(ctx, 0, F.H, a.lean);
    // Far arm reaches to the back of the shield.
    arm(ctx, F.shF[0], F.shF[1], sx - 1.5, sy + 0.5, { ...S_ARM, upper: { fill: shade(L.sleeve, 0.28) }, hand: { fill: shade(L.glove, 0.25) } });
    ctx.restore();
    leg(ctx, 1.4, F.H, g.fN[0], g.fN[1], L.legs, g.tN);

    ctx.save();
    leanAt(ctx, 0, F.H, a.lean);
    L.drawTorso(ctx, F.U);
    L.drawShield(ctx, sx, sy);
    const [hx, hy] = F.head;
    L.drawHead(ctx, hx, hy, a.mood);

    // Sword arm.
    const [shx, shy] = F.shN;
    const hp = polar(shx, shy, a.armA, a.reach);
    if (a.smear) smear(ctx, shx, shy, a.reach + L.bladeLen * 0.8, -1.75, a.armA + 0.25, 6 * a.smear, '#fff6dc', 0.75 * a.smear);
    arm(ctx, shx, shy, hp[0], hp[1], { ...S_ARM, upper: { fill: L.sleeve }, hand: false });
    ctx.save();
    ctx.translate(hp[0], hp[1]);
    ctx.rotate(a.blade);
    swordLocal(ctx, L.bladeLen, { w: 1.45 });
    if (state === 'idle' && pose.f === 1) twinkle(ctx, L.bladeLen * 0.7, -0.4, 1.8);
    ctx.restore();
    hand(ctx, hp[0], hp[1], S_ARM.hr, { fill: L.glove });
    ctx.restore();
  });
}

// ================================================================ militia2

const GAMB = '#dcc08a';
const GAMB_D = '#b39461';
const KETTLE = '#9aa4b4';

const legsM2: LegStyle = { l1: 4.1, l2: 4, r: 1.85, thigh: { fill: C.navy }, boot: { fill: C.leather }, cuff: C.leatherShade };
const legsM2F: LegStyle = { ...legsM2, thigh: { fill: shade(C.navy, 0.25) }, boot: { fill: shade(C.leather, 0.28) }, cuff: shade(C.leatherShade, 0.25) };

function m2Torso(ctx: Ctx, U: number): void {
  // Gambeson with a skirt that flares over the thighs.
  const body = footTorso(U, 1.4);
  blob(ctx, body, { fill: GAMB, shade: GAMB_D, so: [2, 2.2] });
  ctx.save();
  ctx.clip(body);
  ctx.strokeStyle = shade(GAMB, 0.2);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let x = -4; x <= 6; x += 2.2) {
    ctx.moveTo(x, U - 10);
    ctx.lineTo(x + 0.4, U + 4);
  }
  ctx.stroke();
  ctx.restore();
  // Blue tabard down the front, gold trim.
  const tab = smooth([-0.6, U - 9.4, 4.6, U - 8.6, 5.8, U - 3, 5.2, U + 3.4, 0.2, U + 3.8, -1, U - 3]);
  blob(ctx, tab, { fill: C.blue, shade: C.blueShade, lw: 1.2 });
  ctx.save();
  ctx.clip(tab);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1;
  ctx.stroke(tab);
  ctx.restore();
  // Belt.
  flat(ctx, capsule(-5.4, U - 1, 5.8, U - 1.4, 1), C.leatherShade, INK, 0.9);
  flat(ctx, ellipse(3.6, U - 1.3, 1.1, 1), C.gold, INK, 0.8);
}

function m2Head(ctx: Ctx, hx: number, hy: number, mood: Mood): void {
  humanHead(ctx, hx, hy, HEAD_R, { dots: true, mood, nose: 1.2, look: 0.5, mouth: mood === 'shout' || mood === 'ko' });
  // Bushy moustache.
  if (mood !== 'shout' && mood !== 'ko') {
    blob(ctx, smooth([hx + 1.6, hy + 2.6, hx + 4.8, hy + 1.8, hx + 7.6, hy + 2.6, hx + 7.6, hy + 4.6, hx + 5.6, hy + 3.8, hx + 3.6, hy + 4.8, hx + 1.4, hy + 4]), { fill: '#7a4a26', shade: '#55321a', lw: 1 });
  }
  // Kettle hat: dome + broad brim, tipped a little forward.
  ctx.save();
  ctx.translate(hx + 0.5, hy - 4.6);
  ctx.rotate(0.06);
  blob(ctx, smooth([-6.2, 0, -5.6, -5.2, -1.4, -7.6, 2.6, -7.4, 5.8, -5, 6.4, 0]), { fill: KETTLE, shade: shade(KETTLE, 0.35), lw: 1.4 });
  flat(ctx, capsule(-6.2, -0.6, 6.4, -0.6, 0.9), shade(KETTLE, 0.2), INK, 0.9);
  rivets(ctx, [-4, -0.6, -1, -0.6, 2, -0.6, 5, -0.6], 0.45, tint(KETTLE, 0.6));
  blob(ctx, ellipse(0.4, 0.6, 10.2, 2.3), { fill: KETTLE, shade: shade(KETTLE, 0.35), lw: 1.4, so: [0.8, 1.2], lo: [0.4, 0.6] });
  flat(ctx, ellipse(-2, -5.4, 1.8, 0.8, -0.3), tint(KETTLE, 0.65), false);
  flat(ctx, circle(1, -6.4, 0.5), '#ffffff', false);
  ctx.restore();
}

function roundShield(ctx: Ctx, x: number, y: number): void {
  const rx = 5.4;
  const ry = 6.6;
  // Rim edge seen slightly from the side.
  blob(ctx, ellipse(x - 0.9, y, rx, ry), { fill: C.woodShade, light: false, lw: 1.4 });
  const face = ellipse(x, y, rx, ry);
  blob(ctx, face, { fill: C.blue, shade: C.blueShade, lw: 1.4, so: [1.4, 1.6] });
  ctx.save();
  ctx.clip(face);
  // Cream quarters.
  flat(ctx, poly([x, y, x + 8, y - 8, x + 8, y, x, y]), C.cream, false);
  flat(ctx, poly([x, y, x - 8, y + 8, x - 8, y, x, y]), C.cream, false);
  ctx.restore();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.1;
  ctx.stroke(ellipse(x, y, rx - 0.7, ry - 0.7));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke(face);
  // Boss.
  blob(ctx, circle(x + 0.2, y, 1.8), { fill: C.steel, shade: C.steelShade, lw: 1.1, so: [0.6, 0.6], lo: [0.4, 0.4] });
  flat(ctx, circle(x - 0.4, y - 0.6, 0.5), '#ffffff', false);
}

const militia2: FootmanLook = {
  legs: legsM2,
  legsF: legsM2F,
  sleeve: GAMB,
  glove: C.leather,
  bladeLen: 10,
  drawTorso: m2Torso,
  drawHead: m2Head,
  drawShield: roundShield,
  base: 'calm',
};

// ================================================================ militia3

const MAIL = '#a9b3c2';
const MAIL_D = '#76819a';

const legsM3: LegStyle = { l1: 4.1, l2: 4, r: 1.9, thigh: { fill: MAIL, shade: MAIL_D }, boot: { fill: C.brown }, cuff: C.steel };
const legsM3F: LegStyle = { ...legsM3, thigh: { fill: shade(MAIL, 0.28), shade: MAIL_D }, boot: { fill: shade(C.brown, 0.28) }, cuff: C.steelShade };

function m3Torso(ctx: Ctx, U: number): void {
  const body = footTorso(U, 1.2);
  blob(ctx, body, { fill: MAIL, shade: MAIL_D, so: [2, 2.2] });
  mail(ctx, body, -7, U - 11, 8, U + 4, shade(MAIL, 0.3));
  // Blue tabard with gold trim and the beacon flame.
  const tab = smooth([-2.6, U - 9.6, 4.4, U - 9, 5.6, U - 3, 5, U + 4, -0.6, U + 4.4, -3.4, U - 2]);
  blob(ctx, tab, { fill: C.blue, shade: C.blueShade, lw: 1.2 });
  ctx.save();
  ctx.clip(tab);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.3;
  ctx.stroke(tab);
  ctx.restore();
  beaconFlame(ctx, 1.8, U - 4.6, 1.9, C.gold, C.goldLight, 0.7);
  // Belt.
  flat(ctx, capsule(-5.2, U - 0.6, 5.6, U - 1, 1), C.leatherShade, INK, 0.9);
  flat(ctx, rrectP(2.4, U - 1.9, 2.2, 1.9), C.gold, INK, 0.7);
  // Mail shoulder cape.
  const sh = smooth([-4.6, U - 8.2, 0, U - 10.4, 4.6, U - 8.6, 3.4, U - 6.6, 0, U - 7.4, -4, U - 6.4]);
  blob(ctx, sh, { fill: MAIL, shade: MAIL_D, lw: 1.1 });
}

function m3Head(ctx: Ctx, hx: number, hy: number, mood: Mood): void {
  // Mail aventail behind the head.
  blob(ctx, smooth([hx - 6.4, hy - 2, hx - 6.2, hy + 5.4, hx - 1, hy + 7.4, hx + 4.4, hy + 6.4, hx + 2, hy + 3, hx - 2, hy]), { fill: MAIL, shade: MAIL_D, lw: 1.2 });
  humanHead(ctx, hx, hy, HEAD_R, { dots: true, mood: mood === 'calm' ? 'focus' : mood, nose: 1.05, look: 0.55, noEar: true, mouth: mood === 'shout' || mood === 'ko' });
  // Short brown beard.
  if (mood !== 'shout' && mood !== 'ko') {
    blob(ctx, smooth([hx - 1.6, hy + 2.2, hx + 2.4, hy + 3.6, hx + 6.8, hy + 2.8, hx + 6.2, hy + 5.8, hx + 2.6, hy + 7.4, hx - 1.4, hy + 5.6]), { fill: '#8a4f2a', shade: '#5c3219', lw: 1 });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(hx + 2.6, hy + 4.2);
    ctx.lineTo(hx + 5.2, hy + 4);
    ctx.stroke();
  }
  // Conical nasal helm with a gold brow band.
  const cone = smooth([hx - 6.8, hy - 1.8, hx - 5.8, hy - 7.6, hx - 0.6, hy - 12.2, hx + 0.4, hy - 12.6, hx + 5.8, hy - 8, hx + 7.2, hy - 1.8]);
  blob(ctx, cone, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.45, so: [1.6, 1.4] });
  ctx.strokeStyle = C.steelShade;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(hx + 0.2, hy - 12);
  ctx.quadraticCurveTo(hx + 2.4, hy - 6, hx + 2.2, hy - 2.4);
  ctx.stroke();
  blob(ctx, capsule(hx - 6.8, hy - 2.4, hx + 7.4, hy - 2.4, 1.15), { fill: C.gold, shade: C.goldShade, lw: 1.1 });
  rivets(ctx, [hx - 4, hy - 2.4, hx, hy - 2.4, hx + 4, hy - 2.4], 0.4, C.goldLight);
  // Nose guard.
  blob(ctx, capsule(hx + 6.2, hy - 2.6, hx + 6.6, hy + 2.6, 0.85, 0.7), { fill: C.steel, shade: C.steelShade, lw: 1 });
  flat(ctx, ellipse(hx - 2.4, hy - 8.4, 1.4, 0.7, -0.6), '#ffffff', false);
}

function heaterShield(ctx: Ctx, x: number, y: number): void {
  const pts = (o: number) => smooth([x - 4.8 + o, y - 6.6, x + 4.8 + o, y - 6.6, x + 5 + o, y - 6.6, x + 5 + o, y - 1, x + 3.4 + o, y + 4, x + o, y + 7.4, x - 3.4 + o, y + 4, x - 5 + o, y - 1, x - 5 + o, y - 6.6]);
  blob(ctx, pts(-0.9), { fill: C.goldShade, light: false, lw: 1.4 });
  const face = pts(0);
  blob(ctx, face, { fill: C.blue, shade: C.blueShade, lw: 1.4, so: [1.4, 1.6] });
  ctx.save();
  ctx.clip(face);
  // Gold chevron.
  flat(ctx, poly([x - 6, y + 2.4, x, y - 2.6, x + 6, y + 2.4, x + 6, y + 5, x, y, x - 6, y + 5]), C.gold, false);
  ctx.restore();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.2;
  ctx.stroke(pts(0));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke(face);
  beaconFlame(ctx, x, y - 3.2, 1.35, C.gold, C.goldLight, 0.7);
  flat(ctx, ellipse(x - 2.6, y - 4.6, 1.2, 0.6, -0.4), tint(C.blue, 0.6), false);
}

const militia3: FootmanLook = {
  legs: legsM3,
  legsF: legsM3F,
  sleeve: MAIL,
  glove: C.brown,
  bladeLen: 11.5,
  drawTorso: m3Torso,
  drawHead: m3Head,
  drawShield: heaterShield,
  base: 'calm',
};

// ================================================================ register

const BOX = { w: 84, h: 64, ax: 44, ay: 56 };
const FRAMES = { idle: 4, walk: 8, attack: 6, death: 8 };

registerSprite('unit:militia1', { ...BOX, frames: FRAMES, paint: paintMilitia1 });
registerSprite('unit:militia2', { ...BOX, frames: FRAMES, paint: (ctx, pose) => paintFootman(ctx, pose, militia2) });
registerSprite('unit:militia3', { ...BOX, frames: FRAMES, paint: (ctx, pose) => paintFootman(ctx, pose, militia3) });
