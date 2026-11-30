// BOSS — Grubnak the Goblin King, riding the war-boar Mildred.
// Grubnak: an enormous-bellied goblin in a straining leather vest, an ermine-
// trimmed scarlet cape and a too-small lopsided crown, with a smug grin, a gold
// tooth, huge droopy ears and a gold-capped sceptre-club. Mildred: a bristly
// war-boar with a spiked iron chanfron, big curling tusks, a dagged maroon
// caparison with a gold tooth sigil, and a curly tail. ~82px to the crown tip
// (the renderer adds def.scale 1.5). Faces right.
//
//   walk   = Mildred's choppy trot; Grubnak bounces a beat behind, belly jiggling
//   attack = Grubnak bonks with the sceptre while Mildred tosses her tusks
//   cast   = two fingers in his mouth, cheeks puffed: a piercing whistle
//   death  = Mildred buckles; Grubnak is flung off backwards, crown spinning away
//
// Also registers `portrait:grubnak` (112x112, anchor (56, 112)).

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, fade, flat, glow, groundShadow, limb, poly, rrect, smooth, swing, TAU, wave, type Ctx } from '../kit';
import { C, INK, mix, shade, tint } from '../palette';
import { brow, curve, ease, fadeOut, ik, lerp, meanEye, pivot, puff, rivet, smear, span, sparkle, spec, stitches, stride, teeth, tufted, tusk } from './_rig1';

// ------------------------------------------------------------ palette
const SKIN = '#8fc04a';
const SKIN_D = '#5f8d2c';
const SKIN_L = '#c2e07c';
const BELLY = '#b9d97a';
const CAPE = '#cf3b31';
const CAPE_D = '#8e2622';
const CAPE_L = '#f07a5e';
const ERMINE = '#f8f1dc';
const VEST = '#8a5a34';
const GOLD = C.gold;
const GOLD_D = C.goldShade;
const GOLD_L = C.goldLight;
const RUBY = '#e0364a';
const SAPPH = '#3f8fe0';

const HIDE = '#6e4c3c';
const HIDE_D = '#452c24';
const HIDE_L = '#9a7460';
const BRISTLE = '#3d2a24';
const SNOUT = '#e7a09a';
const SNOUT_D = '#b86e6c';
const CAPAR = '#7a2f3e';
const CAPAR_D = '#4e1a28';
const CAPAR_L = '#a8506a';
const MUSTARD = '#e2b443';
const IRON = '#7c818d';
const IRON_D = '#4b4f5a';
const IRON_L = '#b9bfca';
const TUSK = '#f6ecd2';

// ------------------------------------------------------------ rig
interface M {
  cx: number;
  cy: number;
  pitch: number;
  feet: [number, number][]; // hind far, hind near, fore far, fore near (world)
  lift: number[];
  headA: number;
  jaw: number;
  ear: number;
  tail: number;
  snort: number;
  eye: 'mean' | 'shut' | 'x';
  tongue: number;
  /** death: 0 standing .. 1 collapsed */
  down: number;
}

interface G {
  /** Seat offset from the saddle + extra transform. */
  dx: number;
  dy: number;
  rot: number;
  belly: number; // jiggle (y scale delta)
  headTilt: number;
  /** Sceptre arm: angle from down, + forward/up, and sceptre direction. */
  arm: number;
  sceptre: number;
  whistle: number; // 0..1 hand to mouth
  puff: number; // cheek puff
  eyes: 'smug' | 'shut' | 'shock' | 'angry';
  mouth: 'grin' | 'shout' | 'whistle' | 'wail';
  cape: number;
  crownTilt: number;
  crown: boolean;
  legKick: number;
}

const BODY_CX = -4;
const BODY_CY = -25;
const ROOTS: [number, number][] = [
  [-18, 6.5],
  [-14.5, 8.5],
  [10.5, 7],
  [14, 9],
];

function trot(p: number, i: number): [number, number] {
  // Diagonal pairs: hind-near + fore-far, then hind-far + fore-near.
  const ph = [0.5, 0, 0, 0.5][i];
  const [dx, lift] = stride(p + ph, 4, 3.4);
  return [dx, lift];
}

function rigs(pose: Pose): { m: M; g: G; fx: { smear: number; impact: number; whistle: number; crown: [number, number, number] | null; stamp: number } } {
  const { state, p } = pose;
  const m: M = {
    cx: BODY_CX,
    cy: BODY_CY,
    pitch: 0,
    feet: ROOTS.map(([x], i) => [BODY_CX + x + [-0.5, 0.8, 0.4, 1.4][i], 0] as [number, number]),
    lift: [0, 0, 0, 0],
    headA: 0.08,
    jaw: 0.1,
    ear: 0,
    tail: 0,
    snort: 0,
    eye: 'mean',
    tongue: 0,
    down: 0,
  };
  const g: G = {
    dx: 0,
    dy: 0,
    rot: 0,
    belly: 0,
    headTilt: 0,
    arm: 1.95,
    sceptre: 2.75,
    whistle: 0,
    puff: 0,
    eyes: 'smug',
    mouth: 'grin',
    cape: 0,
    crownTilt: -0.28,
    crown: true,
    legKick: 0,
  };
  const fx = { smear: 0, impact: 0, whistle: 0, crown: null as [number, number, number] | null, stamp: 0 };

  if (state === 'idle') {
    m.cy = BODY_CY + wave(p) * 0.5;
    m.headA = 0.08 + wave(p, 1, 0.2) * 0.03;
    m.snort = pose.f === 2 ? 1 : 0;
    m.ear = pose.f === 3 ? 1 : 0;
    m.tail = wave(p) * 0.5;
    g.dy = wave(p, 1, 0.12) * 0.7;
    g.belly = wave(p, 1, 0.15) * 0.04;
    g.headTilt = wave(p, 1, 0.3) * 0.04;
    g.sceptre = 2.75 + wave(p) * 0.06;
    g.cape = wave(p) * 0.5;
  } else if (state === 'walk') {
    for (let i = 0; i < 4; i++) {
      const [dx, lift] = trot(p, i);
      m.feet[i] = [BODY_CX + ROOTS[i][0] + dx + 0.5, -lift];
      m.lift[i] = lift / 3.4;
    }
    const c = Math.cos(p * 4 * Math.PI);
    m.cy = BODY_CY - (1 - c) * 0.6;
    m.pitch = wave(p, 2, 0.1) * 0.015;
    m.headA = 0.08 + wave(p, 2, 0.15) * 0.06;
    m.ear = wave(p, 2) * 0.6;
    m.tail = wave(p, 2) * 0.7;
    m.jaw = 0.15;
    // Grubnak lands a beat after Mildred: the bounce lags.
    const lag = Math.cos((p - 0.1) * 4 * Math.PI);
    g.dy = -(1 - lag) * 1.1;
    g.belly = -lag * 0.06;
    g.headTilt = wave(p, 2, 0.3) * 0.05;
    g.crownTilt = -0.28 + wave(p, 2, 0.35) * 0.08;
    g.cape = 1 + wave(p, 2, 0.2) * 0.7;
    g.sceptre = 2.75 + wave(p, 2, 0.25) * 0.08;
    g.legKick = wave(p, 2, 0.3) * 0.15;
  } else if (state === 'attack') {
    const s = swing(p);
    const up = Math.max(0, -s);
    const hit = Math.max(0, s);
    if (p < 0.35) {
      g.arm = lerp(1.95, 3.25, up);
      g.sceptre = lerp(2.75, 3.9, up);
    } else if (p < 0.55) {
      const t = (s + 1) / 2;
      g.arm = lerp(3.25, 1.2, t);
      g.sceptre = lerp(3.9, 1.35, t);
    } else {
      const t = ease(1 - s);
      g.arm = lerp(1.2, 1.95, t);
      g.sceptre = lerp(1.35, 2.75, t);
    }
    g.rot = -up * 0.12 + hit * 0.14;
    g.headTilt = -up * 0.12 + hit * 0.08;
    g.eyes = 'angry';
    g.mouth = 'shout';
    g.cape = hit * 1.2;
    g.crownTilt = -0.28 - up * 0.2 + hit * 0.25;
    m.headA = 0.08 - up * 0.3 + hit * 0.22;
    m.jaw = 0.3 + up * 0.6;
    m.pitch = -up * 0.04 + hit * 0.03;
    m.feet[3] = [BODY_CX + ROOTS[3][0] + 1.4 + up * 2, -up * 3];
    m.lift[3] = up;
    fx.smear = p > 0.36 && p < 0.68 ? 1 - Math.abs(p - 0.5) / 0.18 : 0;
    fx.impact = p >= 0.5 && p < 0.85 ? 1 - span(p, 0.5, 0.85) : 0;
  } else if (state === 'cast') {
    const inT = ease(span(p, 0, 0.3));
    const outT = ease(span(p, 0.82, 1));
    const w = inT * (1 - outT);
    g.whistle = w;
    g.puff = w * (0.7 + 0.3 * Math.abs(wave(p, 3)));
    g.eyes = w > 0.5 ? 'shut' : 'smug';
    g.mouth = w > 0.5 ? 'whistle' : 'grin';
    g.headTilt = -w * 0.14;
    g.rot = -w * 0.05;
    g.dy = -w * 1.2;
    g.crownTilt = -0.28 - w * 0.12;
    fx.whistle = span(p, 0.3, 0.85);
    // Mildred stamps and squeals along.
    const st = Math.sin(span(p, 0.35, 0.75) * Math.PI);
    m.feet[3] = [BODY_CX + ROOTS[3][0] + 1.6, -st * 4];
    m.lift[3] = st;
    m.headA = 0.08 - st * 0.18;
    m.jaw = 0.2 + st * 0.6;
    m.ear = st;
    fx.stamp = p > 0.72 && p < 0.9 ? 1 : 0;
  } else if (state === 'death') {
    // Mildred rears and squeals, then buckles belly-down with her legs splayed.
    const rear = Math.sin(span(p, 0, 0.28) * Math.PI);
    const d = ease(span(p, 0.2, 0.55));
    m.down = d;
    m.cy = lerp(BODY_CY - rear * 2, -15, d);
    m.pitch = -rear * 0.12 + d * 0.04;
    m.headA = lerp(-0.35 * rear, 0.4, d);
    m.jaw = 0.8 * rear + d * 0.3;
    m.tongue = d;
    m.eye = p > 0.4 ? 'x' : 'mean';
    m.tail = -d * 0.8;
    m.ear = -d;
    m.feet = [
      [lerp(m.feet[0][0], -38, d), 0],
      [lerp(m.feet[1][0], -34, d), 0],
      [lerp(m.feet[2][0], 22, d), 0],
      [lerp(m.feet[3][0], 26, d), 0],
    ];
    // Grubnak is flung off backwards in a tumble and lands on his back.
    const t = ease(span(p, 0.12, 0.56));
    const land = span(p, 0.56, 0.72);
    g.dx = lerp(0, -27, t);
    g.dy = lerp(0, 18.4, t) - Math.sin(t * Math.PI) * 16 - Math.sin(land * Math.PI) * 2;
    g.rot = lerp(0, -1.62, t) + Math.sin(land * Math.PI) * 0.08;
    g.eyes = 'shock';
    g.mouth = 'wail';
    g.arm = lerp(1.95, 1.65, t);
    g.sceptre = lerp(2.75, 1.25, t);
    g.legKick = Math.sin(p * 18) * 0.4 * t;
    g.cape = -1;
    g.crown = false;
    // The crown pops off, spins, and lands in the dirt.
    const ct = span(p, 0.12, 0.62);
    const cx = lerp(BODY_CX + 2, -18, ct);
    const cy = lerp(-80, -2.4, ct) - Math.sin(ct * Math.PI) * 18;
    fx.crown = [cx, Math.min(-2.4, cy), ct < 1 ? ct * 9 : 0.4];
  }
  return { m, g, fx };
}

// ------------------------------------------------------------ Mildred

function hoof(ctx: Ctx, x: number, y: number, far: boolean): void {
  blob(ctx, smooth([x - 2.4, y - 2.2, x + 2.2, y - 2.4, x + 3, y + 0.8, x - 2.8, y + 0.8]), { fill: far ? '#2a1c18' : '#3e2a22', shade: '#1a100c', light: '#6a5048', lw: 1.1, so: [0.4, 0.5] });
  ctx.strokeStyle = '#1a100c';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x + 0.4, y - 1.4);
  ctx.lineTo(x + 0.6, y + 0.8);
  ctx.stroke();
}

function boarLeg(ctx: Ctx, rx: number, ry: number, f: [number, number], lift: number, hind: boolean, far: boolean, down: number): void {
  const col = far ? shade(HIDE, 0.3) : HIDE;
  const dk = far ? shade(HIDE_D, 0.2) : HIDE_D;
  const fx = f[0];
  const fy = f[1] - 1.4;
  const [jx, jy] = ik(rx, ry, fx, fy, 8.4, 8.2, hind ? -1 : 1);
  const thick = down > 0 ? 1 - down * 0.2 : 1;
  limb(ctx, jx, jy, fx, fy, 2.2 * thick, { fill: col, shade: dk }, 1.8 * thick);
  limb(ctx, rx, ry, jx, jy, 4 * thick, { fill: col, shade: dk }, 2.6 * thick);
  ctx.save();
  pivot(ctx, fx, fy, lift * (hind ? 0.5 : -0.5));
  hoof(ctx, fx, fy + 0.6, far);
  ctx.restore();
}

function mildredBody(ctx: Ctx, m: M, pose: Pose): void {
  // Curly tail with a tuft.
  const tb: [number, number] = [-28, -2];
  const ta = m.tail;
  const tail = new Path2D();
  tail.moveTo(tb[0], tb[1]);
  tail.bezierCurveTo(tb[0] - 6, tb[1] - 4 - ta * 2, tb[0] - 9, tb[1] + 3 - ta * 3, tb[0] - 5.4, tb[1] + 2.4 - ta * 2);
  tail.bezierCurveTo(tb[0] - 3, tb[1] + 1.4 - ta, tb[0] - 5, tb[1] - 2 - ta, tb[0] - 7.4, tb[1] - 0.6 - ta * 2.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke(tail);
  ctx.strokeStyle = HIDE;
  ctx.lineWidth = 1.7;
  ctx.stroke(tail);
  blob(ctx, tufted([tb[0] - 7.4, tb[1] - 2.6 - ta * 2.6, tb[0] - 6, tb[1] - 0.4 - ta * 2.6, tb[0] - 8.8, tb[1] + 0.6 - ta * 2.6, tb[0] - 9.6, tb[1] - 1.2 - ta * 2.6], 0.9, 1, 3), { fill: BRISTLE, shade: false, light: HIDE_L, lw: 0.9 });

  const bodyPts = [-27, -3, -28.6, 4, -23, 11, -12, 13.6, 4, 14, 15, 12, 22, 5, 22.6, -6, 13, -14.6, 0, -12.4, -15, -10.6];
  const body = smooth(bodyPts);
  blob(ctx, body, { fill: HIDE, shade: HIDE_D, light: HIDE_L, lw: 1.8, so: [2.6, 3], lo: [2, 2] });
  ctx.save();
  ctx.clip(body);
  // Paler belly + bristle strokes on the haunch.
  flat(ctx, ellipse(-2, 15, 20, 5), mix(HIDE, '#c8a890', 0.35), false);
  ctx.strokeStyle = HIDE_D;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 5; i++) {
    const x = -25 + i * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, -2 + i * 0.8);
    ctx.lineTo(x - 1.6, 1.6 + i * 0.8);
    ctx.stroke();
  }
  ctx.restore();
  // Bristle ridge along the withers.
  const ridge = tufted([-2, -12.8, 4, -15.6, 12, -18, 19, -14.6, 23, -7.4, 19.6, -6.4, 13, -11.6, 4, -11.4], 1.8, 2, 41);
  blob(ctx, ridge, { fill: BRISTLE, shade: '#24160f', light: '#6a5048', lw: 1.2, so: [0.8, 1] });

  // Dagged maroon caparison with a mustard trim and a gold tooth sigil.
  const hem: number[] = [];
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const x = lerp(12, -17, i / n);
    const y = 6 + Math.sin(i * 1.3) * 0.6;
    hem.push(x, y);
    if (i < n) hem.push(lerp(12, -17, (i + 0.5) / n), y + 3.4);
  }
  const capPts = [-17.6, -10.6, -10, -11.6, -4, -12.6, 3, -13.6, 8, -14.2, 13, -12.8, 14.4, -4, 13.4, 6, ...hem, -18.4, 0];
  const cap = poly(capPts);
  blob(ctx, cap, { fill: CAPAR, shade: CAPAR_D, light: CAPAR_L, lw: 1.5, so: [1.4, 1.8] });
  ctx.save();
  ctx.clip(cap);
  ctx.strokeStyle = MUSTARD;
  ctx.lineWidth = 2;
  ctx.stroke(poly(hem, false));
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  ctx.stroke(poly(hem.map((v, i) => (i % 2 ? v - 1.6 : v)), false));
  // Sigil.
  // Grubnak's crest: a fat gold crown over a pair of crossed tusks.
  tusk(ctx, -5.4, 2.4, 6, 1, 0.8, TUSK, 0.8);
  tusk(ctx, 2.2, 2.4, 6, 1, -0.8, TUSK, 0.8);
  blob(ctx, poly([-6, 1, -6.4, -5, -3.8, -2.4, -1.6, -6.4, 0.6, -2.4, 3.2, -5, 2.8, 1]), { fill: GOLD, shade: GOLD_D, light: GOLD_L, lw: 1.1, so: [0.6, 0.7] });
  flat(ctx, circle(-1.6, -1.4, 1), RUBY, INK, 0.6);
  spec(ctx, -4.6, -1, 0.5);

  // Saddle with a high gold-capped pommel and cantle.
  blob(ctx, smooth([-11, -12.4, -4, -11, 6, -12, 9.4, -13.4, 8.6, -8.6, -10, -7.6]), { fill: C.leather, shade: C.leatherShade, light: tint(C.leather, 0.3), lw: 1.3 });
  stitches(ctx, [-9, -9, -3, -8.6, 3, -8.8, 7.6, -9.4], '#e8cf9a', 0.5, 0.6);
  blob(ctx, smooth([7, -11.6, 9.4, -17, 12, -16.4, 11, -11.6]), { fill: C.leather, shade: C.leatherShade, lw: 1.1 });
  flat(ctx, circle(10.6, -16.8, 1.5), GOLD, INK, 0.8);
  // Stirrup strap + gold stirrup ring down the flank.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(2.4, -9);
  ctx.lineTo(3.4, 4);
  ctx.stroke();
  ctx.strokeStyle = C.leatherShade;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  void pose;
}

function mildredHead(ctx: Ctx, m: M): void {
  // Local: origin at the neck, facing right.
  const jaw = m.jaw;
  // Far ear.
  blob(ctx, smooth([0.6, -8, -2.6, -15.6 - m.ear * 1.6, 3.6, -9.4]), { fill: shade(HIDE, 0.3), shade: HIDE_D, lw: 1.2 });
  // Far tusk (behind the snout).
  tusk(ctx, 16.6, 7, 6.4, 1.3, -0.35, shade(TUSK, 0.18), 1);
  // Lower jaw.
  ctx.save();
  pivot(ctx, 9, 8.4, jaw * 0.35);
  if (jaw > 0.2) flat(ctx, smooth([9, 6.6, 18, 5.6, 17.4, 9, 10, 9.6]), '#6a1f2c', false);
  blob(ctx, smooth([8, 7.6, 17.6, 7, 17, 10.4, 10.4, 11.6, 6, 10]), { fill: HIDE, shade: HIDE_D, light: HIDE_L, lw: 1.3, so: [0.6, 0.8] });
  if (m.tongue > 0.1) blob(ctx, smooth([13, 8.6, 18 + m.tongue * 2, 9.4, 18.6 + m.tongue * 2, 12 + m.tongue * 2, 15.4, 11]), { fill: '#e8798a', shade: '#b94a62', lw: 0.9, so: [0.4, 0.5] });
  ctx.restore();
  // Wedge head.
  const hd = smooth([-3, -8.6, 5, -10.4, 12.6, -7.4, 18.6, -2.6, 21.4, 1.6, 19, 7.4, 11, 9.6, 3, 9.6, -3.6, 5]);
  blob(ctx, hd, { fill: HIDE, shade: HIDE_D, light: HIDE_L, lw: 1.6, so: [1.8, 2.2] });
  ctx.save();
  ctx.clip(hd);
  flat(ctx, ellipse(14, 8.6, 8, 3), mix(HIDE, '#c8a890', 0.3), false);
  // Snout wrinkles.
  ctx.strokeStyle = HIDE_D;
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(14.4 + i * 1.6, -4.4 + i * 0.4);
    ctx.quadraticCurveTo(15.2 + i * 1.6, -2.6 + i * 0.4, 14.6 + i * 1.6, -1 + i * 0.4);
    ctx.stroke();
  }
  ctx.restore();
  // Flat pink snout disc.
  const sn = m.snort;
  blob(ctx, ellipse(21.4 + sn * 0.5, 1.8, 2.6, 3.8, 0.1), { fill: SNOUT, shade: SNOUT_D, light: '#ffd6cc', lw: 1.3, so: [0.6, 0.8] });
  flat(ctx, ellipse(21.8 + sn * 0.5, 0.4, 0.6, 1, 0.1), '#5a2a2a', false);
  flat(ctx, ellipse(22 + sn * 0.5, 3.2, 0.6, 1, 0.1), '#5a2a2a', false);
  if (sn) {
    puff(ctx, 26, 0.4, 3, '#f4ece0', 0.7);
    puff(ctx, 27.6, 3.6, 2.4, '#f4ece0', 0.6);
  }
  // Near tusk: big, curling up and back.
  tusk(ctx, 14.6, 8, 9.4, 1.9, -0.4, TUSK, 1.2);
  // Iron chanfron with a spike.
  blob(ctx, poly([5.4, -12.6, 6.4, -17.4, 8.4, -11.4]), { fill: IRON_L, shade: IRON, light: false, lw: 1, so: [0.5, 0.5] });
  const ch = smooth([1.8, -9.4, 7, -11.4, 13.2, -8, 14.4, -5.6, 8.6, -6, 2.4, -6.4]);
  blob(ctx, ch, { fill: IRON, shade: IRON_D, light: IRON_L, lw: 1.2, so: [0.7, 0.9] });
  rivet(ctx, 4.4, -8.4, 0.7, IRON_L);
  rivet(ctx, 11, -7.4, 0.7, IRON_L);
  // Eye.
  if (m.eye === 'mean') {
    meanEye(ctx, 10, -3.2, 1.8, 1.6, { iris: '#ff6a3a', lid: 0.38, tilt: 0.45, lidCol: HIDE, look: 0.7, ps: 0.5, lw: 0.9 });
    brow(ctx, 7, -5.4, 12.6, -3.8, 1.4);
  } else {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8.6, -4.6);
    ctx.lineTo(11.4, -1.8);
    ctx.moveTo(11.4, -4.6);
    ctx.lineTo(8.6, -1.8);
    ctx.stroke();
  }
  // Near ear (flicks / flops).
  ctx.save();
  pivot(ctx, 1, -6.6, -m.ear * 0.3);
  const ear = smooth([-2.6, -6, -6.6, -14.6, 1, -10.4, 3.4, -7]);
  blob(ctx, ear, { fill: HIDE, shade: HIDE_D, light: HIDE_L, lw: 1.3, so: [0.6, 0.8] });
  flat(ctx, smooth([-1.6, -7, -5, -12.6, 0.4, -9.4]), '#c98a84', false);
  // Notch.
  flat(ctx, circle(-4.4, -10.6, 0.9), mix(C.grass, HIDE, 0), false);
  ctx.restore();
  // Bristle tuft on the crown of the head.
  blob(ctx, tufted([-3, -7.6, 1, -11.6, 4.6, -10.4, 2, -7], 1.2, 1, 9), { fill: BRISTLE, shade: false, light: '#6a5048', lw: 1 });
  // Brass nose-ring for the reins.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(19.4, 7.4, 1.8, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1;
  ctx.stroke();
}

// ------------------------------------------------------------ Grubnak

function crown(ctx: Ctx, x: number, y: number, rot: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  // Velvet cap peeking above the band.
  blob(ctx, ellipse(0, -3.4, 4.4, 3), { fill: CAPE, shade: CAPE_D, light: CAPE_L, lw: 1 });
  // Prongs: four, the third bent over.
  const prongs: [number, number, number, string][] = [
    [-4.2, -0.2, 6, RUBY],
    [-1.4, 0, 7.4, SAPPH],
    [1.4, 0.7, 6, RUBY],
    [4.2, 0, 6.6, SAPPH],
  ];
  for (const [px, bend, h, gem] of prongs) {
    const tx = px + Math.sin(bend) * h;
    const ty = -Math.cos(bend) * h;
    blob(ctx, poly([px - 1.4, 0, tx, ty, px + 1.4, 0]), { fill: GOLD, shade: GOLD_D, light: GOLD_L, lw: 1, so: [0.4, 0.5] });
    flat(ctx, circle(tx, ty, 1.15), gem, INK, 0.7);
    spec(ctx, tx - 0.4, ty - 0.4, 0.35);
  }
  // Band.
  const band = rrect(-5.8, -1.4, 11.6, 4, 1);
  blob(ctx, band, { fill: GOLD, shade: GOLD_D, light: GOLD_L, lw: 1.2, so: [0.6, 0.8] });
  flat(ctx, ellipse(0, 0.6, 1.4, 1.1), RUBY, INK, 0.6);
  flat(ctx, circle(-3.6, 0.6, 0.7), SAPPH, INK, 0.5);
  flat(ctx, circle(3.6, 0.6, 0.7), SAPPH, INK, 0.5);
  spec(ctx, -0.4, 0.1, 0.4);
  ctx.restore();
}

/** Grubnak's head in local space (origin = head centre). Shared with the portrait. */
export function grubnakHead(ctx: Ctx, g: Pick<G, 'eyes' | 'mouth' | 'puff' | 'crown' | 'crownTilt'>, opts: { earSwing?: number } = {}): void {
  const es = opts.earSwing ?? 0;
  // Far ear sticking up behind.
  blob(ctx, smooth([-2, -6, -9, -12 - es, -12.6, -11, -5.4, -3]), { fill: shade(SKIN, 0.22), shade: SKIN_D, lw: 1.3 });
  // Big jowly head.
  const pf = g.puff;
  const hd = smooth([-8.6, -1.6, -6.4, -7.6, 0, -9.4, 6.4, -7.8, 9.6, -3, 10.4 + pf * 1.4, 2.4, 8.6 + pf * 1.6, 7, 2, 9.8, -5, 8.2, -9.4, 3.4]);
  blob(ctx, hd, { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.7, so: [2, 2.4] });
  ctx.save();
  ctx.clip(hd);
  // Double chin + rosy cheek.
  curve(ctx, -2, 8.4, 3, 10.4, 7.6, 7.2, SKIN_D, 1);
  flat(ctx, ellipse(4.6, 3.6, 2.6 + pf, 1.8 + pf * 0.6), mix(SKIN, '#e8786a', 0.35), false);
  ctx.restore();
  // Warts.
  flat(ctx, circle(-3.4, 1.6, 0.8), SKIN_D, INK, 0.5);
  flat(ctx, circle(-5, -1, 0.55), SKIN_D, INK, 0.5);
  // Near ear: enormous, droopy, gold hoops.
  const ear = smooth([-6, -2, -19.6, 1.4 + es, -18.4, 4 + es, -8, 4.8]);
  blob(ctx, ear, { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.4 });
  flat(ctx, smooth([-8, -0.4, -17.4, 2 + es, -8.6, 3.2]), '#d98f7a', false);
  for (const [ex, er] of [
    [-16.6, 1.5],
    [-14, 1.2],
  ] as [number, number][]) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(ex, 4.4 + es + er, er, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }
  // Eyes.
  if (g.eyes === 'smug') {
    meanEye(ctx, 4.8, -3.2, 2.1, 2, { iris: '#ffe24a', lid: 0.52, tilt: -0.15, lidCol: SKIN, look: 0.4, ps: 0.45, lw: 1 });
    meanEye(ctx, 0.2, -3.4, 1.6, 1.8, { iris: '#f2cf3c', lid: 0.55, tilt: -0.1, lidCol: SKIN, look: 0.5, ps: 0.48, lw: 0.9 });
    // Haughty raised brows.
    curve(ctx, 2.4, -6.6, 5, -8.4, 7.6, -6.4, INK, 1.4);
    curve(ctx, -1.6, -6.6, 0.2, -7.8, 1.8, -6.6, INK, 1.2);
  } else if (g.eyes === 'angry') {
    meanEye(ctx, 4.8, -3.2, 2.1, 2, { iris: '#ffe24a', lid: 0.35, tilt: 0.45, lidCol: SKIN, look: 0.7, ps: 0.45, lw: 1 });
    meanEye(ctx, 0.2, -3.4, 1.6, 1.8, { iris: '#f2cf3c', lid: 0.35, tilt: 0.35, lidCol: SKIN, look: 0.7, ps: 0.48, lw: 0.9 });
    brow(ctx, -1.6, -6.6, 7.6, -4.4, 1.6);
  } else if (g.eyes === 'shut') {
    curve(ctx, 2.6, -3, 4.8, -4.8, 7, -3, INK, 1.2);
    curve(ctx, -1.4, -3.2, 0.2, -4.6, 1.8, -3.2, INK, 1.1);
    brow(ctx, 7.4, -6.4, 2, -6.6, 1.2);
  } else {
    // Shock: wide whites, tiny pupils.
    flat(ctx, ellipse(4.8, -3.6, 2.6, 2.8), '#ffffff', INK, 1);
    flat(ctx, circle(5.2, -3.4, 0.7), INK, false);
    flat(ctx, ellipse(0.2, -3.8, 2, 2.4), '#ffffff', INK, 0.9);
    flat(ctx, circle(0.6, -3.6, 0.6), INK, false);
    curve(ctx, 2.6, -7.6, 4.8, -8.8, 7.4, -7.4, INK, 1.2);
  }
  // Mouth.
  if (g.mouth === 'grin') {
    const m = smooth([-0.6, 3.2, 4, 4.4, 9.4, 2.4, 8.4, 5.6, 4, 7.4, 0.4, 5.6]);
    flat(ctx, m, '#5a1e1a', INK, 1.1);
    ctx.save();
    ctx.clip(m);
    teeth(ctx, 0, 3.4, 9.4, 3, 6, 1.8, 1, '#fff4d6');
    // The gold tooth.
    flat(ctx, poly([5.2, 3.4, 6.8, 3.3, 6, 5.2]), GOLD, false);
    ctx.restore();
    flat(ctx, ellipse(4.4, 6.6, 2, 0.8), '#c0505a', false);
    curve(ctx, 8.6, 2.2, 9.8, 1.6, 10.4, 2.8, INK, 0.9);
  } else if (g.mouth === 'shout' || g.mouth === 'wail') {
    const open = g.mouth === 'wail' ? 1.2 : 1;
    const m = smooth([0, 2.8, 4.6, 3.2, 9, 2.4, 8.4, 6.4 * open, 4, 8.6 * open, 0.6, 6.4]);
    flat(ctx, m, '#5a1e1a', INK, 1.1);
    ctx.save();
    ctx.clip(m);
    teeth(ctx, 0.4, 2.8, 9, 2.4, 5, 1.6, 1, '#fff4d6');
    flat(ctx, poly([5.4, 3, 7, 2.9, 6.2, 4.8]), GOLD, false);
    flat(ctx, ellipse(4.4, 7.6 * open, 2.4, 1.4), '#c0505a', false);
    ctx.restore();
  } else {
    // Whistle: pursed lips around two fingers (fingers drawn by the arm).
    flat(ctx, ellipse(8, 4.2, 2, 1.8), '#7a3030', INK, 1);
  }
  // Big warty nose.
  const nose = smooth([5.4, -2.4, 11.6, -0.6, 14, 2.4, 11.4, 3.8, 7, 2]);
  blob(ctx, nose, { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.3, so: [0.8, 1] });
  flat(ctx, ellipse(11.6, 2.6, 0.9, 0.5, 0.3), '#3f5a20', false);
  flat(ctx, circle(10.6, -0.6, 0.65), SKIN_D, INK, 0.5);
  if (g.crown) crown(ctx, -1.6, -8.6, g.crownTilt);
}

function sceptre(ctx: Ctx): void {
  // Local: grip at (0, 0), shaft along +y, gold head at the far end.
  blob(ctx, rrect(-1.3, -4, 2.6, 20, 1.2), { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.2, so: [0.6, 0.4] });
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-1.3, 2);
  ctx.lineTo(1.3, 3.2);
  ctx.moveTo(-1.3, 9);
  ctx.lineTo(1.3, 10.2);
  ctx.stroke();
  flat(ctx, circle(0, -4.4, 1.8), GOLD, INK, 0.9);
  // Gold crown-shaped knob with a big ruby + studs.
  const head = smooth([-4.6, 15, 4.6, 15, 5.6, 19.6, 4.4, 24.4, 0, 26.6, -4.4, 24.4, -5.6, 19.6]);
  blob(ctx, head, { fill: GOLD, shade: GOLD_D, light: GOLD_L, lw: 1.4, so: [1, 1.2] });
  for (const a of [-0.9, 0, 0.9]) {
    const tx = Math.sin(a) * 6.4;
    const ty = 20.6 + Math.cos(a) * 6.4;
    blob(ctx, poly([tx - 1.3, ty - 1.4, tx + Math.sin(a) * 2.4, ty + Math.cos(a) * 2.4, tx + 1.3, ty - 1.4]), { fill: GOLD, shade: GOLD_D, light: false, lw: 0.9, so: [0.3, 0.4] });
  }
  flat(ctx, ellipse(0, 20.4, 2.4, 2.6), RUBY, INK, 0.9);
  spec(ctx, -0.8, 19.4, 0.7);
}

function grubnak(ctx: Ctx, g: G, sx: number, sy: number, pose: Pose): void {
  const { state, p } = pose;
  ctx.save();
  ctx.translate(sx + g.dx, sy + g.dy);
  ctx.rotate(g.rot);
  ctx.scale(1.1, 1.1);
  // Local origin: the seat. Belly centre (3, -10). Head centre (6, -27).

  // Cape streaming back.
  const cf = g.cape;
  const capeP = smooth([-4, -19, -10, -15, -15 - cf * 3, -6 + cf, -20 - cf * 4, 3 + cf * 1.4, -16 - cf * 2, 4.4, -12 - cf, 1.6, -9, 4.4, -4, 0]);
  blob(ctx, capeP, { fill: CAPE, shade: CAPE_D, light: CAPE_L, lw: 1.5, so: [1.4, 1.8] });

  // Far arm: holds the reins down in front of the belly.
  const farHand: [number, number] = [12.4, -6.6];
  limb(ctx, -1, -17, 6, -12, 2.4, { fill: shade(SKIN, 0.25), shade: SKIN_D });
  limb(ctx, 6, -12, farHand[0], farHand[1], 2.2, { fill: shade(SKIN, 0.25), shade: SKIN_D });
  flat(ctx, circle(farHand[0], farHand[1], 2.2), shade(SKIN, 0.25), INK, 1.1);

  // Near leg dangling down Mildred's flank, curly-toed shoe in the stirrup.
  ctx.save();
  pivot(ctx, 5, -2, g.legKick);
  limb(ctx, 5, -2, 11, 2.6, 3.2, { fill: SKIN, shade: SKIN_D });
  limb(ctx, 11, 2.6, 10, 10.6, 2.6, { fill: SKIN, shade: SKIN_D });
  blob(ctx, smooth([7, 9.4, 12, 9, 16.4, 9.6, 17.4, 7.4, 18, 9.6, 16, 12, 7.4, 12.4]), { fill: '#7a3a6a', shade: '#4e2246', light: '#a8649a', lw: 1.2, so: [0.6, 0.8] });
  flat(ctx, circle(17.6, 7.4, 0.9), GOLD, INK, 0.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(10.4, 12.2, 2.6, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Enormous belly (jiggles), straining leather vest with popping buttons.
  ctx.save();
  pivot(ctx, 3, 0, 0);
  ctx.translate(3, 0);
  ctx.scale(1 - g.belly * 0.5, 1 + g.belly);
  ctx.translate(-3, 0);
  const belly = smooth([-6, -1, -8.4, -10, -5, -19, 5, -20, 12.4, -13, 14, -4, 9, 1.4, 2, 2.2]);
  blob(ctx, belly, { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.7, so: [2.4, 2.6] });
  ctx.save();
  ctx.clip(belly);
  flat(ctx, ellipse(7, -6, 7.4, 7), BELLY, false);
  flat(ctx, ellipse(9.6, -4.4, 1, 1.3), SKIN_D, false);
  curve(ctx, 3, -1, 7, 0.6, 12, -2, SKIN_D, 0.9);
  // Vest: two panels that can't close over the belly.
  const vest = smooth([-10, -22, 7.6, -22, 6.6, -16, 2.4, -11, 0.4, -5, -10, -2]);
  blob(ctx, vest, { fill: VEST, shade: shade(VEST, 0.35), light: tint(VEST, 0.3), lw: 1.3 });
  stitches(ctx, [-7, -4, -7.4, -10, -7, -16], '#e8cf9a', 0.5, 0.7);
  ctx.restore();
  // Lacing straining across the gap + one popped button flying.
  ctx.strokeStyle = '#e8cf9a';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(4.4, -14);
  ctx.lineTo(9.6, -13);
  ctx.moveTo(2.6, -10.4);
  ctx.lineTo(10.6, -9);
  ctx.stroke();
  flat(ctx, circle(4.4, -14, 0.9), GOLD, INK, 0.5);
  flat(ctx, circle(2.6, -10.4, 0.9), GOLD, INK, 0.5);
  ctx.restore();

  // Ermine collar.
  const col = tufted([-8, -19.6, -2, -22.6, 6, -21.6, 9.4, -18.4, 3, -17, -4, -16.4], 0.9, 2, 23);
  blob(ctx, col, { fill: ERMINE, shade: '#d6caa8', light: false, lw: 1.3, so: [0.6, 0.8] });
  for (const [ex, ey] of [
    [-4, -19.4],
    [1.6, -20.2],
    [6, -19],
  ] as [number, number][]) {
    flat(ctx, smooth([ex - 0.5, ey - 0.8, ex + 0.5, ey - 0.8, ex, ey + 1.2]), INK, false);
  }

  // Sceptre tucked back against the shoulder while he whistles (behind the head).
  if (g.whistle > 0.02) {
    ctx.save();
    ctx.translate(4, -15);
    ctx.rotate(-4.05);
    sceptre(ctx);
    ctx.restore();
  }

  // Head.
  ctx.save();
  const hx = 6;
  const hy = -28;
  pivot(ctx, hx - 2, hy + 8, g.headTilt);
  ctx.translate(hx, hy);
  ctx.scale(1.12, 1.12);
  grubnakHead(ctx, g, { earSwing: state === 'walk' ? wave(p, 2, 0.3) * 1.2 : 0 });
  ctx.restore();

  // Near arm + sceptre (or whistle fingers).
  const shx = 7.6;
  const shy = -17;
  if (g.whistle > 0.02) {
    const restH: [number, number] = [shx + Math.sin(1.75) * 9, shy + Math.cos(1.75) * 9];
    const mouth: [number, number] = [hx + 9 + Math.sin(g.headTilt) * 2, hy + 4];
    const t = g.whistle;
    const hX = lerp(restH[0], mouth[0] + 1, t);
    const hY = lerp(restH[1], mouth[1] + 1.6, t);
    const [ex, ey] = ik(shx, shy, hX, hY, 6, 6.4, -1);
    limb(ctx, shx, shy, ex, ey, 2.6, { fill: SKIN, shade: SKIN_D });
    limb(ctx, ex, ey, hX, hY, 2.4, { fill: SKIN, shade: SKIN_D });
    flat(ctx, circle(hX, hY, 2.4), SKIN, INK, 1.1);
    if (t > 0.6) {
      // Two fingers up to the lips.
      limb(ctx, hX, hY - 0.6, mouth[0] - 0.4, mouth[1] + 0.2, 0.75, { fill: SKIN, shade: SKIN_D, lw: 0.9 });
      limb(ctx, hX + 0.6, hY + 0.2, mouth[0] + 0.4, mouth[1] + 0.8, 0.75, { fill: SKIN, shade: SKIN_D, lw: 0.9 });
    }
  } else {
    const hX = shx + Math.sin(g.arm) * 9;
    const hY = shy + Math.cos(g.arm) * 9;
    const [ex, ey] = ik(shx, shy, hX, hY, 5.4, 5.4, -1);
    ctx.save();
    ctx.translate(hX, hY);
    ctx.rotate(-g.sceptre);
    sceptre(ctx);
    ctx.restore();
    limb(ctx, shx, shy, ex, ey, 2.8, { fill: SKIN, shade: SKIN_D });
    // Ermine cuff.
    limb(ctx, ex, ey, hX, hY, 2.5, { fill: SKIN, shade: SKIN_D });
    flat(ctx, capsule(ex + (hX - ex) * 0.55 - 0.9, ey + (hY - ey) * 0.55 - 1.4, ex + (hX - ex) * 0.55 + 0.9, ey + (hY - ey) * 0.55 + 1.4, 1.2), ERMINE, INK, 0.8);
    flat(ctx, circle(hX, hY, 2.5), SKIN, INK, 1.1);
    // Fat gold ring.
    flat(ctx, circle(hX + 1.4, hY - 1, 0.8), GOLD, INK, 0.5);
  }
  ctx.restore();
}

// ------------------------------------------------------------ paint

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const { m, g, fx } = rigs(pose);
  groundShadow(ctx, 36, 9, 0.36, -2, 0);

  const cp = Math.cos(m.pitch);
  const sp = Math.sin(m.pitch);
  const W = (lx: number, ly: number): [number, number] => [m.cx + lx * cp - ly * sp, m.cy + lx * sp + ly * cp];

  // Far legs, then near legs; their roots are tucked under the body.
  for (const i of [0, 2]) {
    const [rx, ry] = W(ROOTS[i][0], ROOTS[i][1] - 3);
    boarLeg(ctx, rx, ry, m.feet[i], m.lift[i], i < 2, true, m.down);
  }
  for (const i of [1, 3]) {
    const [rx, ry] = W(ROOTS[i][0], ROOTS[i][1] - 3);
    boarLeg(ctx, rx, ry, m.feet[i], m.lift[i], i < 2, false, m.down);
  }

  ctx.save();
  ctx.translate(m.cx, m.cy);
  ctx.rotate(m.pitch);
  mildredBody(ctx, m, pose);
  ctx.save();
  ctx.translate(20.6, -2.6);
  ctx.rotate(m.headA);
  mildredHead(ctx, m);
  ctx.restore();
  ctx.restore();

  // Grubnak sits on the saddle (seat point follows Mildred's back).
  const [seatX, seatY] = W(-1.4, -12.6);
  if (state === 'death') {
    // Drawn after Mildred so his tumble reads over her.
    grubnak(ctx, g, seatX, seatY, pose);
  } else {
    grubnak(ctx, g, seatX, seatY, pose);
    // Reins from his fist to Mildred's nose-ring.
    const hx = seatX + 12.4;
    const hy = seatY - 6.6;
    const [ringX, ringY] = W(20.6 + Math.cos(m.headA) * 19.4 - Math.sin(m.headA) * 7.4, -2.6 + Math.sin(m.headA) * 19.4 + Math.cos(m.headA) * 7.4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.quadraticCurveTo((hx + ringX) / 2, Math.max(hy, ringY) + 4, ringX, ringY);
    ctx.stroke();
    ctx.strokeStyle = C.leather;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // FX.
  if (fx.smear > 0) smear(ctx, seatX + 8, seatY - 17, 28, -1.9, 0.5, fx.smear * 0.75, '#fff6dc', 3);
  if (fx.impact > 0) {
    const ix = seatX + 34;
    const iy = seatY - 4;
    const t = 1 - fx.impact;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      const r0 = 3 + t * 6;
      const r1 = r0 + 3 * fx.impact;
      ctx.strokeStyle = `rgba(255,236,150,${fx.impact})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ix + Math.cos(a) * r0, iy + Math.sin(a) * r0);
      ctx.lineTo(ix + Math.cos(a) * r1, iy + Math.sin(a) * r1);
      ctx.stroke();
    }
    sparkle(ctx, ix, iy, 4 * fx.impact, '#fff6c0', fx.impact);
  }
  if (fx.whistle > 0) {
    // Piercing whistle: arcs + little notes flying off.
    const mx = seatX + 16;
    const my = seatY - 24;
    for (let i = 0; i < 3; i++) {
      const t = (fx.whistle * 1.6 + i / 3) % 1;
      const r = 4 + t * 16;
      ctx.strokeStyle = `rgba(255,250,225,${(1 - t) * 0.95})`;
      ctx.lineWidth = 1.8 - t;
      ctx.beginPath();
      ctx.arc(mx, my, r, -0.9, 0.5);
      ctx.stroke();
      ctx.strokeStyle = `rgba(43,26,18,${(1 - t) * 0.5})`;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.arc(mx, my, r + 1.2, -0.9, 0.5);
      ctx.stroke();
    }
    for (let i = 0; i < 2; i++) {
      const t = (fx.whistle + i * 0.5) % 1;
      const nx = mx + 6 + t * 16;
      const ny = my - 6 - t * 12 + Math.sin(t * 9 + i) * 2;
      ctx.globalAlpha = 1 - t;
      flat(ctx, ellipse(nx, ny, 1.6, 1.2, -0.4), '#fff6dc', INK, 0.8);
      line(ctx, nx + 1.4, ny, nx + 1.4, ny - 5);
      ctx.globalAlpha = 1;
    }
  }
  if (fx.stamp) {
    const [fxp] = m.feet[3];
    for (let i = 0; i < 3; i++) puff(ctx, fxp - 3 + i * 3, -2, 3, '#d8c49a', 0.7);
  }
  if (fx.crown) {
    const [cx, cy, rot] = fx.crown;
    crown(ctx, cx, cy, rot);
  }
  if (state === 'death') {
    if (p > 0.52) {
      const t = span(p, 0.52, 1);
      for (let i = 0; i < 5; i++) puff(ctx, -46 + i * 6, -3 - t * 5, 3 + t * 4, '#d8c49a', 0.6 * (1 - t));
    }
    fadeOut(ctx, fade(p, 0.64));
  }
}

function line(ctx: Ctx, x0: number, y0: number, x1: number, y1: number): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

registerSprite('enemy:grubnak', {
  w: 176,
  h: 132,
  ax: 86,
  ay: 110,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  fps: { walk: 10 },
  paint,
});

// ------------------------------------------------------------ portrait

function paintPortrait(ctx: Ctx): void {
  // Bust: belly + cape + head, big and smug, filling the 112x112 frame.
  ctx.save();
  ctx.translate(0, -2);
  // Warm backdrop glow behind the crown.
  glow(ctx, 0, -62, 46, '#ffd27a', 0.35);
  // Cape shoulders.
  blob(ctx, smooth([-54, 4, -50, -30, -30, -48, 0, -50, 30, -48, 52, -30, 56, 4]), { fill: CAPE, shade: CAPE_D, light: CAPE_L, lw: 2.2, so: [3, 3.4], lo: [2.4, 2.4] });
  // Belly + vest.
  const belly = smooth([-30, 4, -34, -22, -18, -42, 18, -42, 36, -22, 32, 4]);
  blob(ctx, belly, { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 2.2, so: [3, 3.4] });
  ctx.save();
  ctx.clip(belly);
  flat(ctx, ellipse(6, -8, 22, 18), BELLY, false);
  blob(ctx, smooth([-40, -46, -4, -46, -6, -30, -14, -16, -16, 6, -40, 6]), { fill: VEST, shade: shade(VEST, 0.35), light: tint(VEST, 0.3), lw: 1.8 });
  blob(ctx, smooth([40, -46, 14, -46, 18, -30, 26, -14, 30, 6, 40, 6]), { fill: VEST, shade: shade(VEST, 0.35), light: tint(VEST, 0.3), lw: 1.8 });
  ctx.restore();
  for (const [bx, by] of [
    [-12, -26],
    [-15, -12],
    [18, -26],
    [22, -12],
  ] as [number, number][]) {
    flat(ctx, circle(bx, by, 2), GOLD, INK, 1);
    spec(ctx, bx - 0.6, by - 0.6, 0.6);
  }
  // Ermine collar.
  const col = tufted([-40, -40, -20, -52, 0, -54, 22, -52, 42, -40, 20, -38, 0, -40, -20, -38], 2.2, 2, 5);
  blob(ctx, col, { fill: ERMINE, shade: '#d6caa8', light: false, lw: 2, so: [1.2, 1.4] });
  for (const [ex, ey] of [
    [-28, -44],
    [-10, -48],
    [10, -48],
    [28, -44],
  ] as [number, number][]) {
    flat(ctx, smooth([ex - 1.2, ey - 2, ex + 1.2, ey - 2, ex, ey + 2.8]), INK, false);
  }
  // Head, scaled up, slightly turned toward the viewer (faces right).
  ctx.save();
  ctx.translate(-2, -65);
  ctx.scale(2.45, 2.45);
  grubnakHead(ctx, { eyes: 'smug', mouth: 'grin', puff: 0, crown: true, crownTilt: -0.3 });
  ctx.restore();
  // A chicken leg in the fist, of course.
  ctx.save();
  ctx.translate(36, -18);
  ctx.rotate(-0.5);
  blob(ctx, ellipse(0, -10, 6.4, 8), { fill: '#c9783a', shade: '#8f4a1e', light: '#f0b070', lw: 1.8 });
  flat(ctx, capsule(0, -2, 0, 6, 2), '#f6ecd2', INK, 1.4);
  flat(ctx, circle(-1.8, 7, 2), '#f6ecd2', INK, 1.2);
  flat(ctx, circle(1.8, 7, 2), '#f6ecd2', INK, 1.2);
  ctx.restore();
  blob(ctx, ellipse(34, -8, 7, 6), { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.8 });
  flat(ctx, circle(38, -11, 1.8), GOLD, INK, 1);
  ctx.restore();
}

registerSprite('portrait:grubnak', {
  w: 112,
  h: 112,
  ax: 56,
  ay: 112,
  frames: { idle: 1 },
  paint: paintPortrait,
});
