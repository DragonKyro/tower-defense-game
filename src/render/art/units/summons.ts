// Summoned allies.
//   levy     — a farmhand called up by "Muster the Levy": straw hat, blue
//              braces, wooden clogs and a pitchfork. Squeezes his eyes shut
//              when he jabs.
//   skeleton — raised by the Gravewarden Crypt: green eye-glow, a rattling
//              jaw, a rusty notched sword and a dented pot of a helmet.
//              `cast` = clawing up out of the ground (it spawns in cast);
//              `death` = collapsing into a pile of bones.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, glow, groundShadow, limb, rrect, smooth, wave, type Ctx, type Look } from '../kit';
import { C, INK, rgba, shade, tint } from '../palette';
import { deathSetup, footFrame, HEAD_R, S_ARM, SOLDIER_GAIT, swordAnim } from './militia';
import {
  arm,
  clamp,
  easeIn,
  fadeLayer,
  gait,
  gripOnShaft,
  hand,
  humanHead,
  ik,
  kf,
  leanAt,
  leg,
  lerp,
  pick,
  polar,
  smear,
  streaks,
  swordLocal,
  type Gait,
  type LegStyle,
  type Mood,
  type V,
} from './rig';

// ================================================================== levy

const SHIRT = '#f4e6c4';
const SHIRT_D = '#d1bb8c';
const TROUS = '#8a6a44';
const STRAW = C.thatch;
const STRAW_D = C.thatchShade;
const CLOG = '#c58e52';

const legsL: LegStyle = { l1: 4.1, l2: 4, r: 1.85, thigh: { fill: TROUS }, boot: { fill: CLOG, shade: shade(CLOG, 0.3) } };
const legsLF: LegStyle = { ...legsL, thigh: { fill: shade(TROUS, 0.25) }, boot: { fill: shade(CLOG, 0.28) } };

function strawHat(ctx: Ctx, hx: number, hy: number): void {
  ctx.save();
  ctx.translate(hx + 0.3, hy - 5.2);
  ctx.rotate(-0.05);
  // Ragged wide brim.
  const brim = new Path2D();
  const n = 18;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (i / n) * 2;
    const r = i % 2 ? 1 : 0.9;
    const x = Math.cos(a) * 11 * r;
    const y = Math.sin(a) * 2.9 * r + 0.6;
    if (i === 0) brim.moveTo(x, y);
    else brim.lineTo(x, y);
  }
  brim.closePath();
  blob(ctx, brim, { fill: STRAW, shade: STRAW_D, lw: 1.3, so: [0.8, 1.2], lo: [0.4, 0.6] });
  // Weave lines on the brim.
  ctx.strokeStyle = STRAW_D;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.ellipse(0, 0.6, 8, 2, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Crown with a blue band.
  blob(ctx, smooth([-5.4, 0.4, -5, -4.6, -1, -6.4, 3.4, -6, 5.6, -4, 5.8, 0.4]), { fill: STRAW, shade: STRAW_D, lw: 1.3 });
  flat(ctx, rrect(-5.4, -1.8, 11.2, 1.8, 0.6), C.blue, INK, 0.8);
  // A hole and a few loose straws.
  flat(ctx, ellipse(1.6, -4.2, 1, 0.6), '#5e4220', false);
  ctx.strokeStyle = STRAW_D;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-9.6, 1.4);
  ctx.lineTo(-12.2, 2.6);
  ctx.moveTo(10.4, 1.4);
  ctx.lineTo(12.4, 3.2);
  ctx.moveTo(2, -6);
  ctx.lineTo(3.4, -8.2);
  ctx.stroke();
  ctx.restore();
}

/** Pitchfork in local space: butt at (0, 0) along +x. */
function forkLocal(ctx: Ctx, len: number): void {
  blob(ctx, capsule(0, 0, len - 6, 0, 0.8), { fill: C.woodLight, shade: C.woodShade, lw: 1.05, so: [0, 0.7], lo: [0, -0.5] });
  const b = len - 6.5;
  blob(ctx, capsule(b, -2.6, b, 2.6, 0.75), { fill: C.iron, shade: C.ironShade, lw: 0.9 });
  for (const o of [-2.4, 0, 2.4]) {
    blob(ctx, smooth([b, o - 0.6, b + 6.4, o - 0.3, b + 7.6, o, b + 6.4, o + 0.3, b, o + 0.6]), { fill: C.iron, shade: C.ironShade, lw: 0.85, so: [0, 0.4], lo: [0, -0.3] });
  }
}

function paintLevy(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const g = gait(state, p, SOLDIER_GAIT);
  let lean = 0.06;
  let mood: Mood = 'smile';
  let G: V = [6, -10.4];
  let th = -1.15;
  let two = 0;
  let fh: V = [-3, -10];
  let jab = 0;
  if (state === 'idle') {
    th = -1.15 + wave(p) * 0.04;
  } else if (state === 'walk') {
    lean = 0.12;
    th = -1.28 + g.sw * 0.08;
    G = [4.4 + g.sw, -11.4];
    fh = [-2.4 - g.sw * 3.2, -10.8];
    mood = 'grin';
  } else if (state === 'attack') {
    two = kf(p, [0, 1, 1, 1, 1, 0.3]);
    th = kf(p, [-1.15, -0.4, -0.25, 0.05, 0.02, -0.8]);
    G = [kf(p, [5, 0, -2.4, 7.4, 6.4, 4]), kf(p, [-11, -13.6, -14.4, -11.4, -11.6, -11.4])];
    lean = kf(p, [0.06, -0.12, -0.2, 0.3, 0.22, 0.08]);
    g.fN[0] += kf(p, [0, -0.6, -1, 3.2, 3.2, 1]);
    g.fN[1] -= kf(p, [0, 0.8, 1.6, 0, 0, 0]);
    mood = pick<Mood>(p, ['smile', 'worry', 'fierce', 'hurt', 'hurt', 'grin']);
    jab = pick(p, [0, 0, 0, 1, 0.4, 0]);
  }
  const dm = deathSetup(ctx, state, p);
  if (dm.mood) mood = dm.mood;
  fadeLayer(ctx, dm.alpha, (ctx) => {
    const F = footFrame(g);
    const Gb: V = [G[0], G[1] + g.br];
    leg(ctx, -1.6, F.H, g.fF[0], g.fF[1], legsLF, g.tF);
    ctx.save();
    leanAt(ctx, 0, F.H, lean);
    const shF: V = [lerp(F.shF[0], 0.6, two), F.shF[1]];
    const fT = gripOnShaft(shF[0], shF[1], Gb[0], Gb[1], th, 5.5, 7.6);
    const fH: V = [lerp(fh[0], fT[0], two), lerp(fh[1] + g.br, fT[1], two)];
    arm(ctx, shF[0], shF[1], fH[0], fH[1], { ...S_ARM, upper: { fill: shade(SHIRT, 0.25) }, fore: { fill: shade(C.skin, 0.22) }, hand: { fill: shade(C.skin, 0.22) } });
    ctx.restore();
    leg(ctx, 1.4, F.H, g.fN[0], g.fN[1], legsL, g.tN);
    // Knee patch.
    ctx.save();
    leanAt(ctx, 0, F.H, lean);
    // Shirt tucked into baggy trousers.
    blob(ctx, smooth([-5, F.U - 1.4, 5.4, F.U - 1.4, 6, F.U + 2.4, 0.5, F.U + 3, -5, F.U + 2.4]), { fill: TROUS, shade: shade(TROUS, 0.3), lw: 1.3 });
    flat(ctx, rrect(1.6, F.U, 2.6, 2.2, 0.4), tint(TROUS, 0.3), INK, 0.6);
    // Shirt: the torso cut off at the waistband.
    blob(ctx, smooth([-4.4, F.U - 0.6, -5.3, F.U - 3.5, -4.2, F.U - 8.4, 0, F.U - 9.8, 4.2, F.U - 8.6, 5.6, F.U - 4, 5.4, F.U - 0.8, 0.5, F.U - 0.2]), { fill: SHIRT, shade: SHIRT_D, so: [2, 2.2] });
    // Blue braces.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-2.6, F.U - 9.2);
    ctx.lineTo(-1.8, F.U - 1);
    ctx.moveTo(2.8, F.U - 9.4);
    ctx.lineTo(3.8, F.U - 1);
    ctx.stroke();
    ctx.strokeStyle = C.blue;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    flat(ctx, circle(-1.8, F.U - 1.4, 0.6), C.gold, false);
    flat(ctx, circle(3.8, F.U - 1.4, 0.6), C.gold, false);
    // Red neckerchief.
    blob(ctx, smooth([-3.4, F.U - 9.4, 0.6, F.U - 10.2, 4.4, F.U - 9.2, 1.6, F.U - 6.4]), { fill: C.red, shade: C.redShade, lw: 1 });
    flat(ctx, circle(1, F.U - 8.6, 0.4), '#fff6dc', false);
    flat(ctx, circle(2.6, F.U - 8.8, 0.4), '#fff6dc', false);
    const [hx, hy] = F.head;
    humanHead(ctx, hx, hy, HEAD_R, { dots: true, mood, nose: 1.15, look: 0.5, blush: 1, mouth: false, brow: mood === 'smile' ? -0.35 : undefined });
    // Freckles.
    ctx.fillStyle = '#c0703c';
    for (const [x, y] of [
      [hx + 1.4, hy + 2],
      [hx + 2.4, hy + 2.6],
      [hx + 3.4, hy + 2],
      [hx + 6.2, hy + 2.2],
    ]) ctx.fillRect(x, y, 0.55, 0.55);
    // Mouth: buck-toothed grin, or a tight wince when jabbing.
    const mx = hx + 3.4;
    const my = hy + 4.2;
    if (mood === 'hurt' || mood === 'fierce') {
      flat(ctx, smooth([mx - 1.6, my - 0.2, mx + 2.2, my - 0.6, mx + 1.8, my + 1.2, mx - 1.2, my + 1]), '#6a1f22', INK, 0.8);
      flat(ctx, rrect(mx - 0.4, my - 0.5, 1.6, 1, 0.2), '#fffaf0', false);
    } else if (mood === 'ko' || mood === 'worry') {
      flat(ctx, ellipse(mx + 0.4, my + 0.4, 1.1, 1), '#6a1f22', INK, 0.8);
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(mx - 1.8, my - 0.6);
      ctx.quadraticCurveTo(mx + 0.4, my + 1.6, mx + 2.6, my - 0.6);
      ctx.stroke();
      flat(ctx, rrect(mx - 0.1, my + 0.1, 1.5, 1.4, 0.3), '#fffaf0', INK, 0.6);
      // Straw stalk in the mouth corner.
      ctx.strokeStyle = STRAW_D;
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(mx + 2.2, my - 0.2);
      ctx.lineTo(mx + 6.6, my - 2.2 + wave(p) * 0.5);
      ctx.stroke();
    }
    strawHat(ctx, hx, hy);
    // Pitchfork + near arm.
    const L = 31;
    const butt = polar(Gb[0], Gb[1], th + Math.PI, 10);
    ctx.save();
    ctx.translate(butt[0], butt[1]);
    ctx.rotate(th);
    forkLocal(ctx, L);
    ctx.restore();
    if (jab) {
      const tip = polar(butt[0], butt[1], th, L + 1.5);
      streaks(ctx, tip[0] - 5, tip[1], th, 11 * jab);
    }
    arm(ctx, F.shN[0], F.shN[1], Gb[0], Gb[1], { ...S_ARM, upper: { fill: SHIRT, shade: SHIRT_D }, fore: { fill: C.skin, shade: C.skinShade }, hand: false });
    hand(ctx, Gb[0], Gb[1], S_ARM.hr, { fill: C.skin, shade: C.skinShade });
    ctx.restore();
  });
}

// ============================================================== skeleton

const BONE = '#efe4c8';
const BONE_D = '#b5a27e';
const BONE_F = '#cbbd9c';
const RAG = '#5e6c80';
const GREEN = C.necro;

interface Skel {
  g: Gait;
  lean: number;
  armA: number;
  reach: number;
  blade: number;
  farHand: V;
  jaw: number;
  tilt: number;
  mood: Mood;
  smear: number;
}

function bone(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, far: boolean, r = 0.9): void {
  const look: Look = { fill: far ? BONE_F : BONE, shade: BONE_D, lw: 1.1 };
  limb(ctx, x1, y1, x2, y2, r, look);
  flat(ctx, circle(x2, y2, r * 1.35), far ? BONE_F : BONE, INK, 0.9);
}

function boneLeg(ctx: Ctx, hx: number, hy: number, ax: number, ay: number, far: boolean): void {
  const [kx, ky] = ik(hx, hy, ax, ay, 4.3, 4.3, -1);
  limb(ctx, kx, ky, ax, ay, 0.8, { fill: far ? BONE_F : BONE, shade: BONE_D, lw: 1.1 });
  // Bony foot.
  blob(ctx, smooth([ax - 1.4, ay - 0.6, ax + 1.2, ay - 0.9, ax + 3.8, ay + 0.8, ax + 3.6, ay + 1.9, ax - 1.6, ay + 1.8]), { fill: far ? BONE_F : BONE, shade: BONE_D, lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  limb(ctx, hx, hy, kx, ky, 0.95, { fill: far ? BONE_F : BONE, shade: BONE_D, lw: 1.1 });
  flat(ctx, circle(kx, ky, 1.3), far ? BONE_F : BONE, INK, 0.9);
}

function boneHand(ctx: Ctx, x: number, y: number, a: number, far: boolean): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (const o of [-0.9, 0, 0.9]) {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(1.6, o * 1.2, 2.6, o * 1.6 + 0.6);
  }
  ctx.stroke();
  ctx.strokeStyle = far ? BONE_F : BONE;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  flat(ctx, circle(0, 0, 1.2), far ? BONE_F : BONE, INK, 0.9);
  ctx.restore();
}

function skull(ctx: Ctx, x: number, y: number, jaw: number, mood: Mood): void {
  // Jaw first (hinged under the cheek).
  ctx.save();
  ctx.translate(x + 1.2, y + 2.6);
  ctx.rotate(jaw);
  blob(ctx, smooth([-1.6, -0.4, 5.4, -0.6, 5.8, 1.6, 4.6, 3, -0.4, 2.6]), { fill: BONE, shade: BONE_D, lw: 1.2 });
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 4; i++) {
    const tx = 0.6 + i * 1.25;
    ctx.beginPath();
    ctx.rect(tx, -1.4, 1.05, 1.4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
  // Cranium.
  const c = smooth([x - 6, y + 1, x - 5.4, y - 4.8, x, y - 7, x + 5.2, y - 5.4, x + 6.6, y - 0.6, x + 6.4, y + 2.4, x + 4.6, y + 3.4, x + 1, y + 3.8, x - 3, y + 4]);
  blob(ctx, c, { fill: BONE, shade: BONE_D, light: '#fffaf0', lw: 1.5, so: [1.8, 1.8] });
  // Crack.
  ctx.strokeStyle = BONE_D;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(x - 2, y - 6.4);
  ctx.lineTo(x - 1.2, y - 4.4);
  ctx.lineTo(x - 2.4, y - 3);
  ctx.stroke();
  // Eye sockets with green glow.
  const dead = mood === 'ko';
  for (const [ex, ey, r] of [
    [x + 3.6, y - 0.4, 1.7],
    [x + 0, y - 0.2, 1.45],
  ] as const) {
    flat(ctx, ellipse(ex, ey, r, r * 1.08), '#2a1a22', INK, 0.8);
    if (!dead) {
      glow(ctx, ex + 0.2, ey, r * 2, GREEN, 0.5);
      const fierce = mood === 'fierce' || mood === 'shout';
      flat(ctx, ellipse(ex + 0.3, ey + (fierce ? 0.2 : 0), r * 0.42, r * (fierce ? 0.3 : 0.48)), tint(GREEN, 0.7), false);
    }
  }
  // Nose hole.
  flat(ctx, smooth([x + 5.6, y + 0.8, x + 6.4, y + 2.4, x + 5, y + 2.2]), '#2a1a22', false);
  // Brow ridge for expression.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  const t = mood === 'fierce' || mood === 'shout' ? 0.9 : 0;
  ctx.moveTo(x + 1.8, y - 2.4 + t * 0.6);
  ctx.lineTo(x + 5.4, y - 2.6 - t * 0.4);
  ctx.stroke();
}

function skelPose(state: string, p: number, f: number): Skel {
  const g = gait(state, p, { ...SOLDIER_GAIT, stride: 3.2, lift: 1.8 });
  const a = swordAnim(state, p, g, 'calm');
  const s: Skel = { g, lean: a.lean + 0.04, armA: a.armA, reach: a.reach, blade: a.blade, farHand: [-3.6, -10.4], jaw: 0, tilt: 0, mood: a.mood, smear: a.smear };
  if (state === 'idle') {
    s.jaw = f === 1 ? 0.25 : 0;
    s.tilt = wave(p) * 0.06;
    s.farHand = [-3.4, -10 + wave(p) * 0.4];
  } else if (state === 'walk') {
    // Jerky shamble: head lolls, jaw clacks.
    s.g.hipY += 0.5;
    s.tilt = (f % 2 ? 1 : -1) * 0.08;
    s.jaw = f % 2 ? 0.3 : 0.05;
    s.farHand = [-3 - g.sw * 3, -10.2];
    s.lean = 0.16;
  } else if (state === 'attack') {
    s.jaw = kf(p, [0, 0.35, 0.4, 0.5, 0.3, 0.1]);
    s.farHand = [kf(p, [-3.6, -5, -5.4, -1, -1.4, -3]), kf(p, [-10.4, -12, -13, -11, -10.6, -10.4])];
  }
  return s;
}

function drawSkeleton(ctx: Ctx, s: Skel): void {
  const F = footFrame(s.g);
  const g = s.g;
  boneLeg(ctx, -1.4, F.H, g.fF[0], g.fF[1], true);
  ctx.save();
  leanAt(ctx, 0, F.H, s.lean);
  const [efx, efy] = ik(F.shF[0], F.shF[1], s.farHand[0], s.farHand[1] + g.br, 3.9, 3.9, 1);
  bone(ctx, F.shF[0], F.shF[1], efx, efy, true);
  bone(ctx, efx, efy, s.farHand[0], s.farHand[1] + g.br, true, 0.8);
  boneHand(ctx, s.farHand[0], s.farHand[1] + g.br, 1.6, true);
  ctx.restore();
  boneLeg(ctx, 1.2, F.H, g.fN[0], g.fN[1], false);
  ctx.save();
  leanAt(ctx, 0, F.H, s.lean);
  const U = F.U;
  // Tattered rag around the hips.
  blob(ctx, smooth([-4.6, U - 1.6, 4.8, U - 1.8, 5.2, U + 1.6, 3.6, U + 4.6, 2.4, U + 2.2, 0.6, U + 4.2, -1.2, U + 2, -3, U + 4.4, -4.8, U + 1.8]), { fill: RAG, shade: shade(RAG, 0.35), lw: 1.2 });
  // Pelvis.
  blob(ctx, smooth([-3.4, U - 1.2, 0.2, U - 2.8, 3.8, U - 1.2, 2.6, U + 0.8, 0, U - 0.2, -2.4, U + 0.8]), { fill: BONE, shade: BONE_D, lw: 1.1 });
  // Spine.
  for (let i = 0; i < 4; i++) flat(ctx, ellipse(-0.6 + i * 0.25, U - 3 - i * 1.6, 1.1, 0.75), BONE, INK, 0.8);
  // Ribcage with dark gaps.
  const cage = smooth([-3.6, U - 6.2, -4.2, U - 9.6, -1.4, U - 12, 2.6, U - 11.6, 4.6, U - 9, 3.8, U - 5.6, 0.6, U - 4.8]);
  blob(ctx, cage, { fill: BONE, shade: BONE_D, light: '#fffaf0', lw: 1.3 });
  ctx.save();
  ctx.clip(cage);
  ctx.strokeStyle = '#3a2a2a';
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) {
    const y = U - 10 + i * 1.8;
    ctx.beginPath();
    ctx.moveTo(-0.6, y);
    ctx.quadraticCurveTo(2.2, y + 0.9, 4.8, y - 0.2);
    ctx.stroke();
  }
  ctx.restore();
  // Skull, tilted, with a rusty helm on askew.
  const [hx, hy] = F.head;
  ctx.save();
  ctx.translate(hx, hy + 3);
  ctx.rotate(s.tilt);
  ctx.translate(-hx, -hy - 3);
  skull(ctx, hx, hy + 0.6, s.jaw, s.mood);
  ctx.restore();
  // Sword arm.
  const [shx, shy] = F.shN;
  const hp = polar(shx, shy, s.armA, s.reach);
  if (s.smear) smear(ctx, shx, shy, s.reach + 9, -1.75, s.armA + 0.25, 5.5 * s.smear, '#dff5c0', 0.7 * s.smear);
  const [ex, ey] = ik(shx, shy, hp[0], hp[1], 3.9, 3.9, 1);
  bone(ctx, shx, shy, ex, ey, false);
  bone(ctx, ex, ey, hp[0], hp[1], false, 0.8);
  ctx.save();
  ctx.translate(hp[0], hp[1]);
  ctx.rotate(s.blade);
  swordLocal(ctx, 10.5, { w: 1.5, blade: '#aaa49a', guard: C.iron, grip: '#5e3422', pommel: C.iron, rust: true });
  ctx.restore();
  boneHand(ctx, hp[0], hp[1], s.blade + 0.4, false);
  ctx.restore();
}

function paintSkeleton(ctx: Ctx, pose: Pose): void {
  const { state, p, f } = pose;
  if (state === 'death') {
    paintSkeletonDeath(ctx, p);
    return;
  }
  if (state === 'cast') {
    paintSkeletonRise(ctx, f);
    return;
  }
  const s = skelPose(state, p, f);
  groundShadow(ctx, 8.5, 3.1);
  drawSkeleton(ctx, s);
}

/** Bones clatter into a heap; a green wisp escapes. */
function paintSkeletonDeath(ctx: Ctx, p: number): void {
  const alpha = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4);
  groundShadow(ctx, 9 + clamp(p * 2) * 3, 3.2);
  if (p < 0.12) {
    // Recoil: a jolt backward, eyes flare.
    const s = skelPose('idle', 0, 0);
    s.lean = -0.18;
    s.jaw = 0.45;
    s.mood = 'shout';
    drawSkeleton(ctx, s);
    return;
  }
  const t = clamp((p - 0.1) / 0.38);
  const fall = easeIn(t);
  fadeLayer(ctx, alpha, (ctx) => {
    const drop = (y0: number, yg: number) => lerp(y0, yg, fall);
    // Leg and arm bones settle flat.
    const piece = (x0: number, y0: number, x1: number, yg: number, a0: number, a1: number, len: number, far: boolean) => {
      const x = lerp(x0, x1, t);
      const y = drop(y0, yg);
      const a = lerp(a0, a1, fall);
      const dx = Math.cos(a) * len * 0.5;
      const dy = Math.sin(a) * len * 0.5;
      bone(ctx, x - dx, y - dy, x + dx, y + dy, far);
      flat(ctx, circle(x - dx, y - dy, 1.15), far ? BONE_F : BONE, INK, 0.9);
    };
    piece(-1.5, -5, -7, -1.4, 1.5, 0.2, 7.4, true);
    piece(1.5, -5, 6, -1.2, 1.6, -0.15, 7.4, false);
    piece(-3, -13, -11, -1.4, 1.2, 2.9, 7, true);
    // Sword drops flat.
    ctx.save();
    ctx.translate(lerp(8, 10, t), drop(-12, -1.6));
    ctx.rotate(lerp(-1, 0.06, fall));
    swordLocal(ctx, 10.5, { w: 1.5, blade: '#aaa49a', guard: C.iron, grip: '#5e3422', pommel: C.iron, rust: true });
    ctx.restore();
    // Pelvis + rag.
    blob(ctx, smooth([-4, drop(-9, -2.6), 4.2, drop(-9.4, -2.8), 4.4, drop(-6, -0.4), -4.4, drop(-6, -0.4)]), { fill: RAG, shade: shade(RAG, 0.35), lw: 1.2 });
    // Ribcage tips onto its back.
    ctx.save();
    ctx.translate(lerp(0.4, -3.4, t), drop(-14.6, -3.6));
    ctx.rotate(lerp(0, -1.3, fall));
    const cage = smooth([-3.6, 2.8, -4.2, -0.6, -1.4, -3, 2.6, -2.6, 4.6, 0, 3.8, 3.4, 0.6, 4.2]);
    blob(ctx, cage, { fill: BONE, shade: BONE_D, light: '#fffaf0', lw: 1.3 });
    ctx.save();
    ctx.clip(cage);
    ctx.strokeStyle = '#3a2a2a';
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.6, -1 + i * 1.8);
      ctx.quadraticCurveTo(2.2, -0.1 + i * 1.8, 4.8, -1.2 + i * 1.8);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    piece(2.6, -14, 4.4, -1.6, 1.2, 0.35, 7, false);
    // Skull drops, bounces once and rolls forward.
    const st = clamp((p - 0.1) / 0.6);
    const bounce = st > 0.55 ? Math.sin(((st - 0.55) / 0.45) * Math.PI) * 4 : 0;
    const sy = st < 0.55 ? lerp(-23, -5, easeIn(st / 0.55)) : -5 - bounce;
    const sx = lerp(2, 12, st);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(st * 1.6);
    skull(ctx, 0, 0, 0.35 * (1 - st), st > 0.5 ? 'ko' : 'shout');
    ctx.restore();
  });
  // A green wisp leaves.
  const w = clamp((p - 0.3) / 0.7);
  if (w > 0 && w < 1) {
    const y = -12 - w * 26;
    glow(ctx, 4 + wave(w, 1) * 3, y, 7, GREEN, 0.5 * (1 - w));
    flat(ctx, ellipse(4 + wave(w, 1) * 3, y, 1.6, 2.4), rgba(tint(GREEN, 0.5), 0.8 * (1 - w)), false);
  }
}

/** Clawing up out of the earth: hand, then skull, then the rest. */
function paintSkeletonRise(ctx: Ctx, f: number): void {
  const sink = [40, 23, 15, 8, 2.6, 0][f] ?? 0;
  // Freshly turned grave dirt.
  groundShadow(ctx, 12, 4.2, 0.3);
  flat(ctx, ellipse(0.5, 0.4, 9.6, 3.2), '#3b2618', false);
  const s = skelPose('idle', 0, 0);
  s.mood = f < 4 ? 'fierce' : 'calm';
  s.jaw = f % 2 ? 0.4 : 0.15;
  // Hands claw at the ground (world y ≈ -0.8), converted into the sunk frame.
  const nearGrip: V = [[7, 7.6, 8.2, 7.4, 6.4, 6][f], -0.8 - sink];
  const farGrip: V = [[-5, -5.4, -6, -5.6, -4.8, -3.6][f], -0.8 - sink];
  if (f >= 4) {
    s.armA = 1.2;
    s.reach = 6.3;
    s.blade = -1;
    s.farHand = [-3.6, -10.4];
  } else {
    s.armA = Math.atan2(nearGrip[1] - (-16.4), nearGrip[0] - 1.6);
    s.reach = Math.min(7.6, Math.hypot(nearGrip[0] - 1.6, nearGrip[1] + 16.4));
    s.blade = -1.2;
    s.farHand = f >= 2 ? farGrip : [-3.6, -10.4];
  }
  s.lean = [0.2, 0.32, 0.3, 0.2, 0.08, 0.04][f];
  if (f === 4) {
    s.g.fN = [4.6, -4.4];
    s.g.fF = [-2.6, -1.8];
  }
  ctx.save();
  // Only what is above ground shows.
  ctx.beginPath();
  ctx.rect(-60, -90, 120, 90.4);
  ctx.clip();
  ctx.translate(0, sink);
  if (f >= 1) drawSkeleton(ctx, s);
  ctx.restore();
  if (f <= 1) {
    // A lone bony claw bursting up first.
    const x = 7;
    const up = f === 0 ? 4.6 : 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-60, -90, 120, 90.4);
    ctx.clip();
    bone(ctx, x - 1, 4, x, -up, false, 0.85);
    boneHand(ctx, x, -up, -1.3, false);
    ctx.restore();
    glow(ctx, x, -2, 7, GREEN, 0.45);
  }
  // Mound lip in front + flying clods.
  const lip = smooth([-11, 1.2, -8.6, -1.8, -4, -1, 0, -2.4, 4, -1.2, 9, -2.2, 11.6, 1.2, 0, 3]);
  blob(ctx, lip, { fill: '#7a5232', shade: '#4e3220', light: '#a07048', lw: 1.3 });
  const clods: [number, number, number][] = [
    [-7, -6, 1.4],
    [6, -9, 1.2],
    [10, -4, 1],
    [-3, -11, 0.9],
  ];
  const k = [0.4, 1, 0.9, 0.7, 0.4, 0.1][f];
  if (k > 0.15) {
    for (const [x, y, r] of clods) blob(ctx, circle(x * (0.6 + k * 0.4), y * k, r), { fill: '#7a5232', shade: '#4e3220', lw: 0.9 });
  }
  // Necromantic sparkle.
  glow(ctx, 0, -6, 16, GREEN, [0.15, 0.3, 0.35, 0.3, 0.2, 0.08][f]);
}

registerSprite('unit:levy', { w: 84, h: 64, ax: 44, ay: 56, frames: { idle: 4, walk: 8, attack: 6, death: 8 }, paint: paintLevy });
registerSprite('unit:skeleton', { w: 84, h: 64, ax: 44, ay: 56, frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 }, fps: { cast: 9 }, paint: paintSkeleton });
