// Hero: Brenna Ironvow, Shield-Captain. ~40px. A huge round blue shield
// with the gold beacon flame, a long copper braid, a navy cape and a war
// hammer she rests on her shoulder. Cheerful grin, freckles.
//   attack — hammer overhead, then a big smash.
//   cast   — Shield Slam: hoists the shield high and slams it into the
//            ground (gold shockwave + dust).
//   death  — drops to one knee and slumps; she'll be back.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, groundShadow, rrect, smooth, wave, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint } from '../palette';
import {
  arm,
  beaconFlame,
  dust,
  fadeLayer,
  gait,
  hand,
  humanHead,
  impact,
  kf,
  kneel,
  leanAt,
  leg,
  pick,
  polar,
  rivets,
  shockRing,
  smear,
  twinkle,
  type LegStyle,
  type Mood,
  type V,
} from './rig';

const HAIR = '#cf5229';
const HAIR_D = '#8f3219';
const HAIR_L = '#f08c52';
const CAPE = C.navy;

const HG = { hip: -11, stride: 4.2, lift: 2.6, bob: 1.4, nx: 2.4, fx: -2.6, ank: 2 };
const ARM = { l1: 4.7, l2: 4.6, r: 2, hr: 2.4 };
const legN: LegStyle = { l1: 5, l2: 4.9, r: 2.2, thigh: { fill: C.blue, shade: C.blueShade }, shin: { fill: C.steel, shade: C.steelShade, light: C.steelLight }, boot: { fill: C.brown }, cuff: C.gold, bs: 1.12 };
const legF: LegStyle = { ...legN, thigh: { fill: shade(C.blue, 0.3), shade: C.blueShade }, shin: { fill: shade(C.steel, 0.3), shade: C.steelShade }, boot: { fill: shade(C.brown, 0.3) }, cuff: C.goldShade };

/** War hammer in local space: grip at (0, 0), haft along +x, face toward +y. */
function hammerLocal(ctx: Ctx): void {
  blob(ctx, capsule(-3.4, 0, 13.4, 0, 1.05), { fill: C.wood, shade: C.woodShade, lw: 1.1, so: [0, 0.7], lo: [0, -0.5] });
  // Leather grip wrap.
  ctx.strokeStyle = C.leatherShade;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let x = -2.6; x < 2.6; x += 1.3) {
    ctx.moveTo(x, -1);
    ctx.lineTo(x + 0.8, 1);
  }
  ctx.stroke();
  flat(ctx, circle(-3.9, 0, 1.4), C.gold, INK, 1);
  // Spike on the back.
  blob(ctx, smooth([12.6, -2.4, 14.2, -7, 15.6, -2.4]), { fill: C.steel, shade: C.steelShade, lw: 1.1 });
  // Head block with a striking face.
  blob(ctx, rrect(10.8, -2.8, 6.6, 7.8, 1.2), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3, so: [0.8, 1], lo: [0.6, 0.6] });
  blob(ctx, rrect(10.2, 4.2, 7.8, 2.2, 0.8), { fill: C.steelLight, shade: C.steelShade, lw: 1.1, so: [0.4, 0.6], lo: [0.3, 0.3] });
  flat(ctx, rrect(10.8, 0, 6.6, 1.8, 0.4), C.gold, INK, 0.8);
  flat(ctx, circle(12.4, -1.4, 0.55), '#ffffff', false);
}

function bigShield(ctx: Ctx, x: number, y: number, tiltK = 0): void {
  const rx = 8.8;
  const ry = 10.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltK);
  // Thick rim edge seen from the side.
  blob(ctx, ellipse(-1.6, 0, rx, ry), { fill: C.goldShade, light: false, lw: 1.6 });
  const face = ellipse(0, 0, rx, ry);
  blob(ctx, face, { fill: C.blue, shade: C.blueShade, light: tint(C.blue, 0.3), lw: 1.7, so: [2.2, 2.4], lo: [1.4, 1.6] });
  // Sunburst field behind the emblem.
  ctx.save();
  ctx.clip(face);
  flat(ctx, ellipse(0.3, 0.2, rx * 0.62, ry * 0.62), tint(C.blue, 0.18), false);
  ctx.strokeStyle = rgba(C.goldLight, 0.4);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.moveTo(Math.cos(a) * 3, Math.sin(a) * 3.4);
    ctx.lineTo(Math.cos(a) * rx * 0.62, Math.sin(a) * ry * 0.62);
  }
  ctx.stroke();
  ctx.restore();
  // Gold rim band + rivets.
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2.2;
  ctx.stroke(ellipse(0, 0, rx - 1.3, ry - 1.3));
  ctx.strokeStyle = C.goldShade;
  ctx.lineWidth = 0.6;
  ctx.stroke(ellipse(0, 0, rx - 2.5, ry - 2.5));
  const rv: number[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    rv.push(Math.cos(a) * (rx - 1.3), Math.sin(a) * (ry - 1.3));
  }
  rivets(ctx, rv, 0.6, C.goldLight);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(face);
  beaconFlame(ctx, 0.3, 0.4, 4, C.gold, C.goldLight, 1.1);
  // Sheen.
  flat(ctx, ellipse(-3.8, -5.4, 2.4, 1.1, -0.7), rgba('#ffffff', 0.55), false);
  ctx.restore();
}

function braid(ctx: Ctx, hx: number, hy: number, sway: number): void {
  // A chain of plaits from the back of the head down the back.
  const pts: V[] = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    pts.push([hx - 5.4 - t * 3.2 - sway * t * t * 3, hy + 2 + t * 15]);
  }
  for (let i = pts.length - 1; i >= 1; i--) {
    const [x, y] = pts[i];
    const r = 2.1 - i * 0.12;
    blob(ctx, ellipse(x, y, r, r * 1.3, 0.2 + sway * 0.1), { fill: i % 2 ? HAIR : tint(HAIR, 0.08), shade: HAIR_D, lw: 1.1, so: [0.6, 0.7], lo: [0.4, 0.4] });
  }
  const [ex, ey] = pts[6];
  flat(ctx, rrect(ex - 1.7, ey + 1.6, 3.4, 1.7, 0.6), C.gold, INK, 0.8);
  blob(ctx, smooth([ex - 1.6, ey + 3.2, ex + 1.6, ey + 3.2, ex + 1.2 - sway, ey + 6.6, ex - sway * 1.5, ey + 5.6, ex - 1.8 - sway, ey + 6.4]), { fill: HAIR, shade: HAIR_D, lw: 1 });
}

function hairFront(ctx: Ctx, hx: number, hy: number, r: number): void {
  // Thick copper cap with a side-swept fringe and a tuck behind the ear.
  const cap = smooth([hx - r * 1.04, hy + r * 0.5, hx - r * 1.08, hy - r * 0.4, hx - r * 0.6, hy - r * 1.02, hx + r * 0.2, hy - r * 1.18, hx + r * 0.86, hy - r * 0.8, hx + r * 1.02, hy - r * 0.3, hx + r * 0.62, hy - r * 0.42, hx + r * 0.2, hy - r * 0.2, hx - r * 0.12, hy - r * 0.44, hx - r * 0.3, hy + r * 0.2, hx - r * 0.7, hy + r * 0.62]);
  blob(ctx, cap, { fill: HAIR, shade: HAIR_D, light: HAIR_L, lw: 1.5, so: [1.6, 1.8], lo: [1, 1] });
  ctx.strokeStyle = HAIR_D;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(hx - r * 0.5, hy - r * 0.86);
  ctx.quadraticCurveTo(hx + r * 0.2, hy - r * 0.8, hx + r * 0.7, hy - r * 0.5);
  ctx.moveTo(hx - r * 0.8, hy - r * 0.3);
  ctx.quadraticCurveTo(hx - r * 0.5, hy - r * 0.7, hx, hy - r * 0.95);
  ctx.stroke();
  flat(ctx, ellipse(hx - r * 0.2, hy - r * 0.86, r * 0.3, r * 0.1, -0.2), rgba(HAIR_L, 0.9), false);
  // Small gold beacon pin above the ear.
  beaconFlame(ctx, hx - r * 0.5, hy - r * 0.2, 1.1, C.gold, C.goldLight, 0.6);
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p, f } = pose;
  const g = gait(state, p, HG);
  let lean = 0.03;
  let mood: Mood = 'calm';
  let mouthMood: Mood = 'grin';
  let armA = 1.2;
  let reach = 6;
  let ham = -2.5;
  let sh: V = [7.4, -4.6];
  let shTilt = 0;
  let sway = wave(p) * 0.3;
  let cape = wave(p, 1, 0.2) * 0.4;
  let hit = 0;
  let slam = -1;
  let droop = 0;
  if (state === 'walk') {
    lean = 0.08;
    armA = 1.2 - g.sw * 0.1;
    ham = -2.5 + g.sw * 0.06;
    sh = [7.4, -4.6 + Math.abs(g.sw) * 0.4];
    sway = 0.5 + wave(p, 2) * 0.4;
    cape = 1.4 + wave(p, 2) * 0.8;
    mood = 'calm';
    mouthMood = 'smile';
  } else if (state === 'attack') {
    armA = kf(p, [1.2, -1.0, -1.75, 0.2, 0.55, 1.1]);
    reach = kf(p, [6, 7.6, 8.4, 8.8, 8.4, 6.4]);
    ham = kf(p, [-2.5, -2.6, -2.9, 0.35, 0.95, -1.9]);
    lean = kf(p, [0.03, -0.1, -0.16, 0.26, 0.2, 0.06]);
    sh = [kf(p, [7.4, 6.6, 6.2, 8.4, 8.2, 7.6]), -4.6];
    g.fN[0] += kf(p, [0, 0, -0.4, 2.8, 2.8, 1]);
    mood = pick<Mood>(p, ['calm', 'fierce', 'fierce', 'fierce', 'fierce', 'calm']);
    mouthMood = pick<Mood>(p, ['grin', 'fierce', 'fierce', 'shout', 'shout', 'grin']);
    hit = pick(p, [0, 0, 0, 1, 0.5, 0]);
    sway = kf(p, [0, 0.6, 1, -0.8, -0.5, 0]);
    cape = kf(p, [0.4, 1.2, 1.6, -0.6, 0, 0.4]);
  } else if (state === 'cast') {
    sh = [kf(p, [7.4, 6.4, 5.8, 9.4, 9.4, 7.8]), kf(p, [-4.6, -17, -21.5, -1.2, -1.4, -4])];
    shTilt = kf(p, [0, -0.15, -0.25, 0.08, 0.08, 0]);
    armA = kf(p, [1.2, -0.3, -0.85, 1.5, 1.4, 1.2]);
    ham = kf(p, [-2.5, -2.9, -3.1, -2.2, -2.2, -2.45]);
    g.hipY += kf(p, [0, -0.8, -1.4, 3.4, 3.2, 1]);
    g.fN[0] += kf(p, [0, 0, 0.4, 2.2, 2.2, 1]);
    g.fF[0] -= kf(p, [0, 0, 0, 1.4, 1.4, 0.6]);
    lean = kf(p, [0.03, -0.12, -0.2, 0.34, 0.3, 0.1]);
    mood = pick<Mood>(p, ['calm', 'fierce', 'fierce', 'fierce', 'fierce', 'calm']);
    mouthMood = pick<Mood>(p, ['grin', 'shout', 'shout', 'shout', 'fierce', 'grin']);
    slam = pick(p, [-1, -1, -1, 0.15, 0.5, 0.85]);
    sway = kf(p, [0, -0.6, -1, 1.2, 0.8, 0.2]);
    cape = kf(p, [0.4, -0.4, -0.8, 2.2, 1.6, 0.6]);
  }
  let alpha = 1;
  let slump = 0;
  if (state === 'death') {
    const k = kneel(p, HG.hip);
    g.hipY += k.drop;
    g.fN = k.fN;
    g.fF = k.fF;
    lean = k.lean;
    mood = k.mood;
    mouthMood = p < 0.2 ? 'hurt' : 'worry';
    droop = k.droop;
    alpha = k.alpha;
    slump = k.slump;
    sh = [7.4 - slump * 1.2, -4.6 - slump * 8];
    shTilt = -slump * 0.35;
    armA = 1.2 + slump * 0.4;
    ham = -1.9 + slump * 1.6;
    sway = 0.6;
  }

  groundShadow(ctx, 12, 4.4, 0.32, 0.5);
  fadeLayer(ctx, alpha, (ctx) => {
    const H = g.hipY;
    const U = H + g.br;
    const shN: V = [1.8, U - 9.2];
    const shF: V = [-2.8, U - 9.6];
    const hx = 2.3;
    const hy = U - 18.6;
    const R = 7.6;
    // Cape behind everything.
    ctx.save();
    leanAt(ctx, 0, H, lean * 0.6);
    const fl = cape;
    const capeP = smooth([-1.6, U - 11.4, -5.8, U - 10.4, -8.6 - fl * 0.4, U - 3, -10.8 - fl, -6 + fl * 0.3, -9.6 - fl * 1.2, -2.6, -6.8 - fl * 0.6, -3.6, -4.2 - fl * 0.3, -2.4, -1.4, U + 1]);
    blob(ctx, capeP, { fill: CAPE, shade: shade(CAPE, 0.35), light: tint(CAPE, 0.25), lw: 1.5 });
    ctx.save();
    ctx.clip(capeP);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke(capeP);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke(capeP);
    ctx.restore();

    leg(ctx, -1.8, H, g.fF[0], g.fF[1], legF, g.tF);
    ctx.save();
    leanAt(ctx, 0, H, lean);
    // Far arm holds the shield from behind.
    arm(ctx, shF[0], shF[1], sh[0] - 2, U + sh[1] + 1, { ...ARM, upper: { fill: shade(C.steel, 0.3) }, hand: { fill: shade(C.leather, 0.3) } });
    ctx.restore();
    leg(ctx, 1.8, H, g.fN[0], g.fN[1], legN, g.tN);

    ctx.save();
    leanAt(ctx, 0, H, lean);
    // Mail skirt + blue surcoat.
    blob(ctx, smooth([-6, U - 3, 6.6, U - 3, 7.4, U + 3.6, 3.4, U + 4.8, 0.4, U + 3.6, -2.6, U + 4.8, -6.6, U + 3.6]), { fill: '#a9b3c2', shade: '#76819a', lw: 1.3 });
    const body = smooth([-5.4, U + 1.4, -6.6, U - 4, -5.4, U - 10.6, 0, U - 12.2, 5.4, U - 10.8, 7, U - 5, 6.4, U + 1, 0.6, U + 2.4]);
    blob(ctx, body, { fill: C.blue, shade: C.blueShade, so: [2.2, 2.4] });
    // Steel breastplate with gold edging.
    const plate = smooth([-3.4, U - 1.4, -4.4, U - 5.4, -3.2, U - 10, 1.4, U - 11.4, 5, U - 9.6, 6.2, U - 5, 5.4, U - 1.2, 1, U - 0.2]);
    blob(ctx, plate, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3 });
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 0.9;
    ctx.stroke(smooth([-2.6, U - 1.8, -3.4, U - 5.4, -2.4, U - 9.2, 1.4, U - 10.4, 4.4, U - 9, 5.4, U - 5, 4.8, U - 1.8, 1, U - 1]));
    flat(ctx, ellipse(-0.6, U - 7.4, 1.2, 2.2, 0.3), '#ffffff', false);
    // Belt.
    flat(ctx, capsule(-6, U - 0.4, 6.8, U - 0.6, 1.1), C.leatherShade, INK, 0.9);
    flat(ctx, rrect(2.4, U - 1.8, 2.6, 2.4, 0.5), C.gold, INK, 0.8);
    // Braid down the back, then the head.
    braid(ctx, hx, hy, sway);
    bigShield(ctx, sh[0], U + sh[1], shTilt);
    ctx.save();
    ctx.translate(hx, hy + R * 0.8);
    ctx.rotate(droop);
    ctx.translate(-hx, -hy - R * 0.8);
    humanHead(ctx, hx, hy, R, { mood, mouthMood, nose: 0.95, look: 0.55, blush: 0.9, eye: 1.05, wide: 1.0 });
    // Freckles.
    ctx.fillStyle = '#c0703c';
    for (const [x, y] of [
      [hx + 2, hy + 2.4],
      [hx + 3.2, hy + 3],
      [hx + 1, hy + 3.2],
      [hx + 6.4, hy + 2.6],
      [hx + 5.6, hy + 3.4],
    ]) ctx.fillRect(x, y, 0.6, 0.6);
    hairFront(ctx, hx, hy, R);
    ctx.restore();

    // Hammer arm with a big pauldron.
    const hp = polar(shN[0], shN[1], armA, reach);
    if (hit) smear(ctx, shN[0], shN[1], reach + 14, -1.7, armA + 0.3, 7 * hit, '#fff6dc', 0.72 * hit);
    arm(ctx, shN[0], shN[1], hp[0], hp[1], { ...ARM, upper: { fill: C.blue, shade: C.blueShade }, fore: { fill: C.steel, shade: C.steelShade }, hand: false });
    blob(ctx, smooth([shN[0] - 4, shN[1] + 1.8, shN[0] - 3.2, shN[1] - 2.8, shN[0] + 1.2, shN[1] - 3.8, shN[0] + 4.2, shN[1] - 1.8, shN[0] + 4, shN[1] + 2.4, shN[0], shN[1] + 3.2]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.4 });
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(shN[0] - 3.6, shN[1] + 1.6);
    ctx.quadraticCurveTo(shN[0], shN[1] + 3, shN[0] + 3.8, shN[1] + 2);
    ctx.stroke();
    rivets(ctx, [shN[0] - 1, shN[1] - 1.6, shN[0] + 1.8, shN[1] - 1.2], 0.5, C.goldLight);
    ctx.save();
    ctx.translate(hp[0], hp[1]);
    ctx.rotate(ham);
    hammerLocal(ctx);
    if (state === 'idle' && f === 2) twinkle(ctx, 13, 1, 2.2);
    ctx.restore();
    hand(ctx, hp[0], hp[1], ARM.hr, { fill: C.leather, shade: C.leatherShade });
    if (hit) {
      const head = polar(hp[0], hp[1], ham, 14);
      impact(ctx, head[0], head[1] + 3, 6.5 * hit, C.goldLight, hit);
    }
    ctx.restore();
    if (hit) dust(ctx, 15, 0, pick(p, [0, 0, 0, 0.25, 0.6, 0.9]), 10);
    if (slam >= 0) {
      const sx = sh[0] + 3;
      shockRing(ctx, sx, 0, slam, 30);
      dust(ctx, sx, 0, slam, 14);
      if (f === 3) impact(ctx, sx, -2, 9, C.goldLight, 1);
    }
  });
}

registerSprite('unit:brenna', {
  w: 112,
  h: 86,
  ax: 52,
  ay: 72,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  fps: { attack: 13, cast: 11, death: 10 },
  paint,
});
