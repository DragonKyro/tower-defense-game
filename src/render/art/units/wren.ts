// Hero: Wren Ashfeather, Ranger of the Thistle Marches. ~39px. An autumn
// hooded cloak with a leaf-cut hem, a quiver on her back, a longbow, and
// Pudding (a very round hawk) perched on her shoulder.
//   attack — the bow shot, built to read: raise, draw to the chin with the
//            elbow up, a big V of string, release with a snap and streaks,
//            then reach back to the quiver. Pudding flinches on the twang.
//   cast   — Split Shot: three arrows fanned upward with a gold glint.
//   death  — down on one knee; Pudding flaps up off her shoulder.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, groundShadow, smooth, wave, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint, type Hex } from '../palette';
import {
  arm,
  clamp,
  fadeLayer,
  gait,
  hand,
  humanHead,
  kf,
  kneel,
  leanAt,
  leg,
  lerp,
  pick,
  polar,
  streaks,
  twinkle,
  type LegStyle,
  type Mood,
  type V,
} from './rig';

const CLOAK = '#c8622c';
const CLOAK_D = '#8a3b1b';
const CLOAK_L = '#ec9150';
const LINING = '#e3a948';
const TUNIC = '#5b7f3a';
const TUNIC_D = '#3e5a28';
const HAIR = '#a8442a';
const BOW = '#8f5328';

const HG = { hip: -11, stride: 4.4, lift: 2.6, bob: 1.3, nx: 2.6, fx: -2.6, ank: 2 };
const ARM = { l1: 4.7, l2: 4.6, r: 1.8, hr: 2.1 };
const legN: LegStyle = { l1: 5, l2: 4.9, r: 1.95, thigh: { fill: '#5a3e2a', shade: '#3e2a1c' }, shin: { fill: C.leather, shade: C.leatherShade }, boot: { fill: C.leather }, cuff: C.leatherShade, bs: 1.05 };
const legF: LegStyle = { ...legN, thigh: { fill: shade('#5a3e2a', 0.3) }, shin: { fill: shade(C.leather, 0.3) }, boot: { fill: shade(C.leather, 0.3) }, cuff: shade(C.leatherShade, 0.3) };

// ------------------------------------------------------------- Pudding

const P_BACK = '#8b5a2e';
const P_DARK = '#5a371b';
const P_BELLY = '#f6e4b9';

/** Pudding the hawk: a round little raptor. (x, y) = feet. flap 0..1 raises the wings. */
export function pudding(ctx: Ctx, x: number, y: number, o: { flap?: number; look?: number; perched?: boolean; s?: number; blink?: boolean; flip?: boolean } = {}): void {
  const s = o.s ?? 1;
  const flap = o.flap ?? 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(o.flip ? -s : s, s);
  // Tail.
  blob(ctx, smooth([-2.6, -2.4, -6.6, 0.6, -5.4, 1.6, -1.4, -0.6]), { fill: P_DARK, shade: shade(P_DARK, 0.3), lw: 1.1 });
  ctx.strokeStyle = P_BELLY;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-4.4, -0.6);
  ctx.lineTo(-5.4, 0.4);
  ctx.stroke();
  // Far wing (raised when flapping).
  if (flap > 0.05) {
    blob(ctx, smooth([-1, -5.6, -4.4 - flap * 2, -9 - flap * 6, -0.8, -10 - flap * 7, 2.2, -6.4]), { fill: shade(P_BACK, 0.25), lw: 1.1 });
  }
  // Round body.
  const body = ellipse(0, -4.4, 4.1, 4.5);
  blob(ctx, body, { fill: P_BACK, shade: P_DARK, light: tint(P_BACK, 0.3), lw: 1.3 });
  // Cream belly with speckles.
  blob(ctx, ellipse(1.5, -3.6, 2.6, 3.4, -0.2), { fill: P_BELLY, shade: '#d9c08e', light: false, lw: 0.9 });
  ctx.fillStyle = P_DARK;
  for (const [sx, sy] of [
    [1, -4.6],
    [2.2, -3.4],
    [1.2, -2.4],
    [2.6, -5.2],
  ]) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 0.35, 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Near wing.
  if (flap > 0.05) {
    blob(ctx, smooth([-1.4, -5, -5.6 - flap * 3, -7 - flap * 5, -3.4, -9.6 - flap * 6, 1.2, -6]), { fill: P_BACK, shade: P_DARK, lw: 1.2 });
    ctx.strokeStyle = P_DARK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-2.6, -6.6 - flap * 2);
    ctx.lineTo(-4.4 - flap * 2.4, -8 - flap * 4.4);
    ctx.stroke();
  } else {
    blob(ctx, smooth([-3.4, -6.4, 0.4, -6.6, 1.2, -3.6, -1.6, -0.8, -4.4, -2.4]), { fill: P_BACK, shade: P_DARK, lw: 1.1 });
    ctx.strokeStyle = P_DARK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-2.8, -4.4);
    ctx.lineTo(-0.6, -2.6);
    ctx.stroke();
  }
  // Head.
  const lk = o.look ?? 0.5;
  blob(ctx, ellipse(1.6, -9.4, 2.9, 2.6), { fill: P_BACK, shade: P_DARK, light: tint(P_BACK, 0.35), lw: 1.2 });
  flat(ctx, ellipse(2.6, -8.6, 1.6, 1.3), P_BELLY, false);
  // Hooked beak.
  blob(ctx, smooth([3.6, -10.2, 6.2, -9.6, 5.8, -7.8, 4.8, -8.6, 3.6, -8.4]), { fill: C.gold, shade: C.goldShade, lw: 0.9 });
  flat(ctx, circle(5.8, -8.2, 0.45), INK, false);
  // Big eye with a yellow ring and a stern brow.
  if (o.blink) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(1.6, -9.6);
    ctx.lineTo(3.4, -9.6);
    ctx.stroke();
  } else {
    flat(ctx, circle(2.5, -9.8, 1.15), C.gold, INK, 0.7);
    flat(ctx, circle(2.5 + lk * 0.35, -9.8, 0.6), INK, false);
    flat(ctx, circle(2.3, -10.1, 0.25), '#ffffff', false);
  }
  ctx.strokeStyle = P_DARK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(1, -11.2);
  ctx.lineTo(3.8, -10.8);
  ctx.stroke();
  // Head tuft.
  blob(ctx, smooth([0, -11.4, -1, -13.4, 1.2, -11.8]), { fill: P_DARK, light: false, lw: 0.8 });
  // Yellow feet.
  if (o.perched !== false) {
    ctx.strokeStyle = C.goldShade;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-0.6, -0.4);
    ctx.lineTo(-0.8, 0.6);
    ctx.moveTo(1.2, -0.4);
    ctx.lineTo(1.4, 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------------------------- bow

/**
 * Longbow in a local frame: grip at (0, 0), aiming along +x, limbs along y.
 * d = draw (0..1). Returns the nock point (local) for the string hand.
 */
function bowLocal(ctx: Ctx, d: number, arrows: number, release: number): V {
  const half = 15.5;
  const tipX = -2.2 - d * 2.2;
  const nockX = release > 0 ? tipX : tipX - d * 7;
  // String first (it sits behind the arrow).
  ctx.strokeStyle = '#f4ecd8';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(tipX, -half);
  ctx.lineTo(nockX, 0);
  ctx.lineTo(tipX, half);
  ctx.stroke();
  if (release > 0) {
    // Twang: the string blurs either side.
    ctx.strokeStyle = rgba('#fff6dc', 0.7 * release);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(tipX, -half);
    ctx.lineTo(tipX - 1.6, 0);
    ctx.lineTo(tipX, half);
    ctx.moveTo(tipX, -half);
    ctx.lineTo(tipX + 1.2, 0);
    ctx.lineTo(tipX, half);
    ctx.stroke();
  }
  // The bow stave: a thick ink stroke with a wood core.
  const cx = -tipX;
  const stave = new Path2D();
  stave.moveTo(tipX, -half);
  stave.quadraticCurveTo(cx, 0, tipX, half);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.9;
  ctx.stroke(stave);
  ctx.strokeStyle = BOW;
  ctx.lineWidth = 1.6;
  ctx.stroke(stave);
  ctx.strokeStyle = tint(BOW, 0.4);
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(tipX + 0.4, -half + 1.4);
  ctx.quadraticCurveTo(cx - 0.4, -1, cx * 0.5 - 0.2, -2);
  ctx.stroke();
  // Horn nocks at the tips.
  flat(ctx, circle(tipX, -half, 0.9), '#f4ecd8', INK, 0.7);
  flat(ctx, circle(tipX, half, 0.9), '#f4ecd8', INK, 0.7);
  // Arrows.
  for (let i = 0; i < arrows; i++) {
    const a = arrows > 1 ? (i - (arrows - 1) / 2) * 0.16 : 0;
    ctx.save();
    ctx.translate(nockX, 0);
    ctx.rotate(a);
    arrowLocal(ctx, 18.5);
    ctx.restore();
  }
  return [nockX, 0];
}

/** Arrow: nock at (0, 0), head at (len, 0). */
function arrowLocal(ctx: Ctx, len: number): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(0.6, 0);
  ctx.lineTo(len - 2, 0);
  ctx.stroke();
  ctx.strokeStyle = '#d9b27a';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // Red and white fletching.
  blob(ctx, smooth([0.4, -0.3, 1.4, -2, 4.2, -1.8, 4, -0.2]), { fill: C.red, shade: C.redShade, lw: 0.7, so: [0.2, 0.3], lo: [0.2, 0.2] });
  blob(ctx, smooth([0.4, 0.3, 1.4, 2, 4.2, 1.8, 4, 0.2]), { fill: '#fbf4e4', shade: '#d7cbb0', lw: 0.7, so: [0.2, 0.3], lo: [0.2, 0.2] });
  // Head.
  blob(ctx, smooth([len - 3, -1.5, len + 0.8, 0, len - 3, 1.5, len - 2.2, 0]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 0.8, so: [0.3, 0.4], lo: [0.2, 0.2] });
}

// ------------------------------------------------------------- paint

function cloakBack(ctx: Ctx, U: number, fl: number): void {
  // Long drape behind the body with a leaf-cut hem.
  const pts = [-1, U - 11.8, -6.2, U - 10.6, -8.6 - fl * 0.3, U - 4, -10.4 - fl, -5.4, -11.2 - fl * 1.3, -2.6, -9.4 - fl, -3.8, -8.6 - fl * 1.1, -1.4, -6.8 - fl * 0.8, -3.2, -5.4 - fl * 0.7, -1.8, -4.2 - fl * 0.4, -4, -1, U + 2];
  const p = smooth(pts);
  blob(ctx, p, { fill: CLOAK, shade: CLOAK_D, light: CLOAK_L, lw: 1.5 });
  // Ochre lining peeking at the hem.
  ctx.save();
  ctx.clip(p);
  flat(ctx, ellipse(-6 - fl, -3, 3.6, 1.6, 0.2), LINING, false);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke(p);
}

function quiver(ctx: Ctx, U: number): void {
  ctx.save();
  ctx.translate(-4.6, U - 6.6);
  ctx.rotate(-0.42);
  // Fletchings sticking out of the top.
  for (const [ox, c] of [
    [-1.2, C.red],
    [0.4, '#fbf4e4'],
    [1.8, C.red],
  ] as [number, Hex][]) {
    blob(ctx, smooth([ox - 0.8, -6.2, ox, -9.6, ox + 0.8, -6.2]), { fill: c, shade: shade(c, 0.3), lw: 0.8, so: [0.2, 0.3], lo: [0.2, 0.2] });
  }
  blob(ctx, smooth([-2.6, -6.6, 2.8, -6.6, 2.4, 5, -2.2, 5]), { fill: C.leather, shade: C.leatherShade, lw: 1.2 });
  flat(ctx, capsule(-2.8, -5.6, 3, -5.6, 0.8), C.leatherShade, INK, 0.8);
  flat(ctx, capsule(-2.4, 2.4, 2.6, 2.4, 0.6), C.gold, INK, 0.6);
  ctx.restore();
}

function hoodBack(ctx: Ctx, hx: number, hy: number, R: number, fl: number): void {
  // The drooping hood point and the back of the hood.
  blob(ctx, smooth([hx - R * 0.2, hy - R * 1.26, hx - R * 0.95, hy - R * 1.0, hx - R * 1.3 - fl * 0.5, hy - R * 0.7, hx - R * 1.42 - fl * 0.8, hy - R * 0.1, hx - R * 1.18, hy + R * 0.1, hx - R * 1.1, hy + R * 0.9, hx - R * 0.1, hy + R * 1.1]), {
    fill: CLOAK,
    shade: CLOAK_D,
    light: CLOAK_L,
    lw: 1.5,
  });
}

function hoodFront(ctx: Ctx, hx: number, hy: number, R: number): void {
  // Hood crown + rim framing the face; the face opening is cut out.
  const outer = smooth([hx - R * 1.12, hy + R * 0.3, hx - R * 1.02, hy - R * 0.72, hx - R * 0.2, hy - R * 1.3, hx + R * 0.72, hy - R * 1.08, hx + R * 1.12, hy - R * 0.42, hx + R * 0.92, hy - R * 0.2, hx + R * 0.36, hy - R * 0.56, hx - R * 0.34, hy - R * 0.32, hx - R * 0.48, hy + R * 0.44, hx - R * 0.2, hy + R * 1.04, hx - R * 0.9, hy + R * 1.06]);
  blob(ctx, outer, { fill: CLOAK, shade: CLOAK_D, light: CLOAK_L, lw: 1.5, so: [1.8, 2], lo: [1.1, 1.2] });
  // Seam.
  ctx.strokeStyle = CLOAK_D;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(hx - R * 0.2, hy - R * 1.22);
  ctx.quadraticCurveTo(hx - R * 0.7, hy - R * 0.6, hx - R * 0.8, hy + R * 0.4);
  ctx.stroke();
  // Auburn strands escaping at the brow and cheek.
  blob(ctx, smooth([hx - R * 0.3, hy - R * 0.4, hx + R * 0.5, hy - R * 0.62, hx + R * 0.86, hy - R * 0.32, hx + R * 0.3, hy - R * 0.36, hx, hy - R * 0.1]), { fill: HAIR, shade: shade(HAIR, 0.3), lw: 1 });
  blob(ctx, smooth([hx - R * 0.42, hy - R * 0.2, hx - R * 0.16, hy + R * 0.3, hx - R * 0.36, hy + R * 0.86, hx - R * 0.62, hy + R * 0.3]), { fill: HAIR, shade: shade(HAIR, 0.3), lw: 1 });
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p, f } = pose;
  const g = gait(state, p, HG);
  let lean = 0.03;
  let mood: Mood = 'smug';
  let mouthMood: Mood = 'smug';
  // Bow: grip position (body space), aim angle, draw.
  let B: V = [9.6, -5.4];
  let aim = 0.3;
  let d = 0.06;
  let arrows = 1;
  let release = 0;
  let open = 0; // far shoulder swings forward when aiming
  let sHand: V | null = null; // string hand override
  let flap = 0;
  let pLook = 0.5;
  let fl = wave(p, 1, 0.2) * 0.3;
  let pBob = 0;
  let glint = 0;
  if (state === 'idle') {
    pLook = f === 2 ? -0.6 : 0.5;
    pBob = f === 1 ? -0.4 : 0;
  } else if (state === 'walk') {
    lean = 0.08;
    B = [8.2 + g.sw * 0.6, -5.2 + Math.abs(g.sw) * 0.3];
    aim = 0.55;
    d = 0;
    arrows = 0;
    sHand = [2.2 - g.sw * 2.6, -3.4];
    fl = 1.4 + wave(p, 2) * 0.8;
    pBob = -Math.abs(g.sw) * 0.6;
    mood = 'calm';
    mouthMood = 'calm';
  } else if (state === 'attack' || state === 'cast') {
    const up = state === 'cast' ? -0.42 : 0;
    d = kf(p, [0.06, 0.3, 0.78, 1, 0, 0]);
    B = [kf(p, [9.6, 11.6, 12.8, 13, 13.2, 10.8]), kf(p, [-5.4, -7.6, -8.2, -8.2, -8.2, -6.6])];
    aim = kf(p, [0.3, 0.06 + up, up, up, up - 0.04, 0.16 + up * 0.5]);
    open = kf(p, [0.3, 1.3, 1.5, 1.5, 1.5, 0.8]);
    lean = kf(p, [0.03, 0, -0.06, -0.09, 0.02, 0.03]) + up * 0.2;
    arrows = pick(p, [1, 1, 1, 1, 0, 0]) * (state === 'cast' ? 3 : 1);
    release = pick(p, [0, 0, 0, 0, 1, 0.3]);
    mood = pick<Mood>(p, ['smug', 'focus', 'focus', 'focus', 'smug', 'calm']);
    mouthMood = pick<Mood>(p, ['smug', 'calm', 'fierce', 'fierce', 'smug', 'smug']);
    flap = pick(p, [0, 0, 0.1, 0.2, 1, 0.5]) * (state === 'cast' ? 1 : 0.8);
    if (state === 'cast') flap = Math.max(flap, pick(p, [0, 0.4, 0.8, 1, 1, 0.5]));
    pLook = 0.8;
    fl = kf(p, [0.3, 0.2, 0, 0, 0.8, 0.6]);
    glint = state === 'cast' ? pick(p, [0, 0, 0.5, 1, 0, 0]) : 0;
  }
  let alpha = 1;
  let slump = 0;
  let droop = 0;
  if (state === 'death') {
    const k = kneel(p, HG.hip);
    g.hipY += k.drop;
    g.fN = k.fN;
    g.fF = k.fF;
    lean = k.lean;
    mood = k.mood;
    mouthMood = p < 0.2 ? 'hurt' : 'worry';
    alpha = k.alpha;
    slump = k.slump;
    droop = k.droop;
    B = [9.6 + slump * 2, -5.4 + slump * 3];
    aim = 0.3 + slump * 1.1;
    arrows = 0;
    d = 0;
  }

  groundShadow(ctx, 11, 4.2, 0.32, 0.5);
  const hawkFly = state === 'death' ? clamp((p - 0.05) / 0.7) : 0;
  fadeLayer(ctx, alpha, (ctx) => {
    const H = g.hipY;
    const U = H + g.br;
    const shN: V = [1.6, U - 9];
    const shF: V = [lerp(-2.6, 0.6, open), U - 9.4];
    const hx = 2.2;
    const hy = U - 18.2;
    const R = 7.3;
    ctx.save();
    leanAt(ctx, 0, H, lean * 0.6);
    cloakBack(ctx, U, fl);
    ctx.restore();
    leg(ctx, -1.6, H, g.fF[0], g.fF[1], legF, g.tF);
    ctx.save();
    leanAt(ctx, 0, H, lean);
    quiver(ctx, U);
    const Bb: V = [B[0], U + B[1]];
    // Bow arm (far): behind the torso, reaching forward to the grip.
    arm(ctx, shF[0], shF[1], Bb[0], Bb[1], { ...ARM, upper: { fill: shade(TUNIC, 0.3) }, fore: { fill: shade(C.leather, 0.25) }, hand: false });
    ctx.restore();
    leg(ctx, 1.6, H, g.fN[0], g.fN[1], legN, g.tN);

    ctx.save();
    leanAt(ctx, 0, H, lean);
    // Tunic with a belt, pouch and the quiver strap.
    const body = smooth([-4.8, U + 2.4, -5.8, U - 4, -4.6, U - 10.2, 0, U - 11.6, 4.6, U - 10.2, 6, U - 4.4, 5.6, U + 1.8, 0.4, U + 3]);
    blob(ctx, body, { fill: TUNIC, shade: TUNIC_D, so: [2, 2.2] });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3.8, U - 10);
    ctx.lineTo(5, U - 1.4);
    ctx.stroke();
    ctx.strokeStyle = C.leather;
    ctx.lineWidth = 1;
    ctx.stroke();
    flat(ctx, capsule(-5.2, U - 0.2, 5.8, U - 0.4, 1), C.leatherShade, INK, 0.9);
    blob(ctx, smooth([-4.8, U + 0.4, -1.8, U + 0.4, -2, U + 3.4, -4.6, U + 3.2]), { fill: C.leather, shade: C.leatherShade, lw: 0.9 });
    flat(ctx, circle(2.6, U - 0.4, 0.8), C.gold, INK, 0.6);
    // Cloak mantle over the shoulders, clasped with a gold leaf.
    const mantle = smooth([-5.4, U - 6.4, -5.2, U - 10.4, -0.6, U - 12.2, 4.4, U - 10.8, 5.4, U - 7.6, 2.6, U - 8.6, -0.6, U - 8.2, -3, U - 6]);
    blob(ctx, mantle, { fill: CLOAK, shade: CLOAK_D, light: CLOAK_L, lw: 1.3 });
    blob(ctx, smooth([3, U - 10.2, 4.6, U - 11, 4.4, U - 9.2]), { fill: C.gold, shade: C.goldShade, lw: 0.7 });
    // Head inside the hood.
    ctx.save();
    ctx.translate(hx, hy + R * 0.8);
    ctx.rotate(droop);
    ctx.translate(-hx, -hy - R * 0.8);
    hoodBack(ctx, hx, hy, R, fl);
    humanHead(ctx, hx, hy, R, { mood, mouthMood, nose: 0.85, look: 0.75, blush: 0.6, eye: 1.05, noEar: true, browCol: shade(HAIR, 0.4) });
    // Hood shadow across the brow.
    ctx.save();
    ctx.clip(ellipse(hx, hy, R * 1.02, R * 1.02));
    flat(ctx, ellipse(hx + R * 0.3, hy - R * 0.72, R * 0.95, R * 0.34, 0.08), rgba('#5a2a1a', 0.35), false);
    ctx.restore();
    hoodFront(ctx, hx, hy, R);
    ctx.restore();
    // Pudding perches on her back shoulder, keeping watch behind her.
    if (hawkFly <= 0) pudding(ctx, -5, U - 10.4 + pBob, { flap, look: pLook, blink: state === 'idle' && f === 3, s: 1.15, flip: flap < 0.5 });

    // The bow, then the string hand on the nock, then the bow hand over the grip.
    ctx.save();
    ctx.translate(Bb[0], Bb[1]);
    ctx.rotate(aim);
    const nock = bowLocal(ctx, d, arrows, release);
    ctx.restore();
    const nw: V = [Bb[0] + Math.cos(aim) * nock[0], Bb[1] + Math.sin(aim) * nock[0]];
    hand(ctx, Bb[0], Bb[1], ARM.hr, { fill: C.leather, shade: C.leatherShade });
    if (release) {
      const tip = polar(Bb[0], Bb[1], aim, 12);
      streaks(ctx, tip[0] + 6, tip[1], aim, 14 * release);
      if (state === 'cast') {
        streaks(ctx, tip[0] + 5, tip[1] - 3, aim - 0.16, 10 * release);
        streaks(ctx, tip[0] + 5, tip[1] + 3, aim + 0.16, 10 * release);
      }
    }
    if (glint) twinkle(ctx, Bb[0] + Math.cos(aim) * 10, Bb[1] + Math.sin(aim) * 10, 4 * glint, C.goldLight);
    // String hand: on the nock while drawing, flung back after release, then off to the quiver.
    let sh: V = sHand ? [sHand[0], U + sHand[1]] : nw;
    if (state === 'attack' || state === 'cast') {
      if (f === 4) sh = [nw[0] - 3.4, nw[1] - 1.8];
      if (f === 5) sh = [-3.6, U - 13];
    }
    const bend = state === 'attack' || state === 'cast' ? (f >= 1 && f <= 4 ? -1 : 1) : 1;
    arm(ctx, shN[0], shN[1], sh[0], sh[1], { ...ARM, upper: { fill: TUNIC, shade: TUNIC_D }, fore: { fill: C.leather, shade: C.leatherShade }, hand: { fill: C.skin, shade: C.skinShade }, bend });
    ctx.restore();
  });
  if (hawkFly > 0) {
    // Pudding takes off, flapping, and circles up and away.
    const t = hawkFly;
    const x = lerp(-7, -18, t) + Math.sin(t * 6) * 3;
    const y = lerp(-22, -46, t);
    fadeLayer(ctx, 1 - t * t, (ctx) => pudding(ctx, x, y, { flap: f % 2 ? 1 : 0.2, look: -0.5, perched: false, s: 1.22 }));
  }
}

registerSprite('unit:wren', {
  w: 112,
  h: 86,
  ax: 50,
  ay: 72,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  fps: { attack: 12, cast: 11, death: 10 },
  paint,
});
