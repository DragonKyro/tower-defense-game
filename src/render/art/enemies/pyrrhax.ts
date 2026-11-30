// Pyrrhax the Forge-Wyrm (BOSS, Act III): an ancient cinder drake on all fours.
// Basalt scales and ember-tipped dorsal plates, a molten glowing belly and
// throat, swept-back horns, a heavy-lidded contemptuous eye, and the broken
// iron shackles he wore under the forge for a thousand years (cuffs on the
// forelegs and a collar, with snapped chains swinging).
// Base ~74px to the horn tips (def.scale 1.6 is applied on top).
// walk = diagonal-pair quadruped gait, attack = rear back and snap,
// cast = inhale (throat and belly blaze) then a jet of fire forward,
// death = rear up roaring, collapse onto the belly, the glow goes out.
// Also registers portrait:pyrrhax.

import { registerSprite, type Pose } from '../../sprites';
import { TAU, circle, ellipse, fade, flat, glow, groundShadow, poly, smooth, swing, wave, type Ctx } from '../kit';
import { INK, mix, rgba, shade } from '../palette';
import { blob, bump, chain, crack, curve, easeIn, easeOut, fadeAll, fangs, flamePath, lerp, lgrad, puff, seg, sparks } from './_rig2';

const BAS = '#40353f';
const BAS_D = '#221b25';
const BAS_L = '#6f606e';
const SCALE = '#2b2230';
const HORN = '#2e2529';
const HORN_L = '#5d4c52';
const MOLT = '#ff8a2a';
const MOLT_L = '#ffd36a';
const MOLT_D = '#c2441c';
const CORE = '#fff1b0';
const IRON = '#72767f';
const IRON_D = '#45484f';
const EYE = '#ffd23f';

const bas = (far = false, lw = 1.8) => ({ fill: far ? shade(BAS, 0.28) : BAS, shade: BAS_D, light: far ? shade(BAS_L, 0.3) : BAS_L, so: [2.4, 2.6] as [number, number], lw });

type V = [number, number];

interface Rig {
  b: number; // body bob
  bx: number;
  feet: { nf: V; ff: V; nr: V; fr: V }; // foot offset x, lift
  H: V; // head hinge position
  rot: number; // head rotation
  jaw: number; // 0 closed .. 1 wide
  lid: number; // 0 open .. 1 shut (0.45 = contemptuous half-lid)
  heat: number; // belly / throat glow
  tail: number; // tail sway
  swingC: number; // chain swing
  jet: number; // fire breath length 0..1
  splay: number; // death collapse 0..1
  smoke: number;
}

const H0: V = [34, -60];
/** Head scale on the body sprite. */
const HSC = 1.38;

function rig(pose: Pose): Rig {
  const { state, p } = pose;
  const r: Rig = {
    b: 0,
    bx: 0,
    feet: { nf: [0, 0], ff: [0, 0], nr: [0, 0], fr: [0, 0] },
    H: [H0[0], H0[1]],
    rot: 0.08,
    jaw: 0.08,
    lid: 0.45,
    heat: 0.8 + 0.2 * wave(p),
    tail: wave(p) * 0.6,
    swingC: wave(p, 1, 0.2) * 0.12,
    jet: 0,
    splay: 0,
    smoke: 1,
  };
  if (state === 'idle') {
    r.b = wave(p) * 0.8;
    r.H = [H0[0], H0[1] + wave(p, 1, 0.15) * 1.2];
    r.jaw = 0.06 + Math.max(0, wave(p)) * 0.08;
    r.lid = pose.f === 3 ? 0.85 : 0.45;
  } else if (state === 'walk') {
    const leg = (ph: number): V => [Math.sin(ph * TAU) * 6.5, Math.max(0, Math.cos(ph * TAU)) * 4];
    r.feet = { nf: leg(p), fr: leg(p), ff: leg(p + 0.5), nr: leg(p + 0.5) };
    r.b = -Math.abs(Math.cos(p * TAU * 2)) * 1.6 + 0.8;
    r.H = [H0[0] + wave(p, 2) * 1, H0[1] + wave(p, 2, 0.25) * 1.8];
    r.rot = 0.08 + wave(p, 2, 0.1) * 0.04;
    r.tail = wave(p, 1, 0.3) * 1.6;
    r.swingC = -wave(p, 2, 0.15) * 0.5;
  } else if (state === 'attack') {
    const s = swing(p);
    r.H = s < 0 ? [H0[0] - 7 * -s, H0[1] - 7 * -s] : [H0[0] + 11 * s, H0[1] + 8 * s];
    r.rot = s < 0 ? 0.08 - 0.38 * -s : 0.08 + 0.32 * s;
    r.jaw = s < 0 ? 0.08 + 0.9 * -s : p < 0.62 ? 0 : 0.1;
    r.lid = 0.05;
    r.b = Math.max(0, s) * 1.4;
    r.bx = s * 2;
    r.heat = 1 + Math.max(0, -s) * 0.3;
    r.swingC = -s * 0.5;
  } else if (state === 'cast') {
    const inh = easeOut(seg(p, 0, 0.3));
    const out = easeOut(seg(p, 0.3, 0.42));
    const done = seg(p, 0.84, 1);
    r.H = [lerp(lerp(H0[0], H0[0] - 6, inh), H0[0] + 6, out), lerp(lerp(H0[1], H0[1] - 8, inh), H0[1] + 2, out)];
    r.H = [lerp(r.H[0], H0[0], done), lerp(r.H[1], H0[1], done)];
    r.rot = lerp(lerp(0.08, -0.4, inh), 0.22, out) * (1 - done) + 0.08 * done;
    r.jaw = lerp(lerp(0.1, 0.25, inh), 0.95, out) * (1 - done) + 0.1 * done;
    r.lid = 0;
    r.heat = 1 + inh * 0.8 - out * 0.3 - done * 0.4;
    r.b = -inh * 1.5 + out * 1.5;
    r.jet = p >= 0.32 ? seg(p, 0.32, 0.46) * (1 - seg(p, 0.8, 0.95)) : 0;
    r.swingC = out * 0.6;
  } else if (state === 'death') {
    const rear = bump(p, 0, 0.4);
    const fall = easeIn(seg(p, 0.25, 0.62));
    r.H = [lerp(H0[0] - 4 * rear, 44, fall), lerp(H0[1] - 12 * rear, -12, fall)];
    r.rot = lerp(-0.55 * rear, 0.26, fall);
    r.jaw = rear > 0.1 ? 0.95 * (1 - fall) + 0.25 * fall : 0.3;
    r.lid = fall > 0.5 ? 1 : 0;
    r.heat = 1.3 * (1 - seg(p, 0.45, 0.95));
    r.splay = fall;
    r.b = fall * 13 - rear * 2;
    r.swingC = fall * 0.6 + Math.sin(p * 20) * 0.2 * (1 - p);
    r.tail = -fall * 1;
    r.smoke = 1 + fall;
  }
  return r;
}

// ---------------------------------------------------------------- geometry

function cubic(a: V, b: V, c: V, d: V, t: number): V {
  const u = 1 - t;
  return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]];
}

/** Two-bone IK: returns the knee/elbow. bend = +1 / -1 picks the side. */
function ik(h: V, f: V, l1: number, l2: number, bend: number): V {
  const dx = f[0] - h[0];
  const dy = f[1] - h[1];
  const d = Math.max(Math.abs(l1 - l2) + 0.5, Math.min(l1 + l2 - 0.01, Math.hypot(dx, dy)));
  const a = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  const th = Math.atan2(dy, dx) + a * bend;
  return [h[0] + Math.cos(th) * l1, h[1] + Math.sin(th) * l1];
}

/** Tapered tube along a cubic; returns outline + both edges. */
function tube(a: V, b: V, c: V, d: V, r0: number, r1: number, n = 10): { path: Path2D; top: V[]; under: V[]; mid: V[] } {
  const top: V[] = [];
  const under: V[] = [];
  const mid: V[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = cubic(a, b, c, d, t);
    const q = cubic(a, b, c, d, Math.min(1, t + 0.02));
    const o = cubic(a, b, c, d, Math.max(0, t - 0.02));
    let tx = q[0] - o[0];
    let ty = q[1] - o[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const r = lerp(r0, r1, t);
    under.push([p[0] - ty * r, p[1] + tx * r]);
    top.push([p[0] + ty * r, p[1] - tx * r]);
    mid.push(p);
  }
  const pts: number[] = [];
  for (const v of top) pts.push(v[0], v[1]);
  for (let i = under.length - 1; i >= 0; i--) pts.push(under[i][0], under[i][1]);
  return { path: smooth(pts), top, under, mid };
}

// ---------------------------------------------------------------- parts

function claws(ctx: Ctx, x: number, y: number, far: boolean, s = 1): void {
  for (let i = 0; i < 3; i++) {
    const cx = x + (2 + i * 2.6) * s;
    flat(ctx, smooth([cx - 1.2 * s, y - 1.6 * s, cx + 1.6 * s, y - 1.2 * s, cx + 2.6 * s, y + 0.2, cx, y + 0.2]), far ? '#b9a98f' : '#efe1c4', INK, 0.9);
  }
}

function frontLeg(ctx: Ctx, R: Rig, sh: V, foot: V, far: boolean): void {
  const kn = ik(sh, foot, 14, 14, 1);
  const look = bas(far, 1.6);
  blob(ctx, smooth([kn[0] - 5.8, kn[1], kn[0] + 5.4, kn[1] - 1, foot[0] + 4.4, foot[1] - 3, foot[0] - 4.4, foot[1] - 2.6]), look);
  // Paw.
  blob(ctx, smooth([foot[0] - 5.4, foot[1], foot[0] - 4.6, foot[1] - 4.6, foot[0] + 3.6, foot[1] - 5, foot[0] + 6.4, foot[1] - 1.4, foot[0] + 5, foot[1] + 0.4]), { ...look, so: [1.4, 1.4] });
  claws(ctx, foot[0] + 1, foot[1], far);
  // Shackle cuff with a snapped chain.
  const cx = lerp(kn[0], foot[0], 0.55);
  const cy = lerp(kn[1], foot[1], 0.55);
  blob(ctx, smooth([cx - 5.2, cy - 2.2, cx + 4.8, cy - 3, cx + 5.2, cy + 1.6, cx - 5, cy + 2.4]), { fill: far ? IRON_D : IRON, shade: IRON_D, light: far ? false : '#a9adb6', lw: 1.3, so: [1, 1] });
  flat(ctx, circle(cx - 2.5, cy - 0.2, 0.7), IRON_D, false);
  flat(ctx, circle(cx + 2.2, cy - 0.5, 0.7), IRON_D, false);
  // Chafed glow under the cuff.
  if (!far) crack(ctx, [cx - 4.4, cy + 3, cx + 4.4, cy + 2.2], R.heat * 0.6, MOLT, MOLT_L, 0.9);
  chain(ctx, cx - 4.8, cy + 0.8, 0.5 + R.swingC, far ? 3 : 4, 3, far ? IRON_D : IRON, 0.08);
  // Upper leg / shoulder mass.
  blob(ctx, smooth([sh[0] - 8, sh[1] - 4, sh[0] + 3, sh[1] - 10, sh[0] + 9, sh[1] - 1, kn[0] + 5.8, kn[1] + 1, kn[0] - 5.8, kn[1] + 1.4]), look);
  crack(ctx, [kn[0] - 3, kn[1] - 3, kn[0] + 1, kn[1] - 1, kn[0] + 3.6, kn[1] - 4], R.heat * (far ? 0.4 : 0.7), MOLT, MOLT_L, 0.9);
}

function rearLeg(ctx: Ctx, hip: V, foot: V, far: boolean): void {
  const kn = ik(hip, foot, 13, 15, 1);
  const look = bas(far, 1.6);
  // Shin down to the foot.
  blob(ctx, smooth([kn[0] - 4.2, kn[1] - 1, kn[0] + 4.4, kn[1] + 1, foot[0] + 3.4, foot[1] - 3, foot[0] - 3.6, foot[1] - 3]), look);
  blob(ctx, smooth([foot[0] - 6, foot[1], foot[0] - 5, foot[1] - 4.6, foot[0] + 3.4, foot[1] - 5, foot[0] + 6.4, foot[1] - 1.4, foot[0] + 5, foot[1] + 0.4]), { ...look, so: [1.4, 1.4] });
  claws(ctx, foot[0] + 0.6, foot[1], far);
  // Big haunch.
  const [hx, hy] = hip;
  const haunch = smooth([hx - 10, hy - 5, hx + 1, hy - 10, hx + 10, hy - 4, hx + 9, hy + 6, hx + 3, hy + 12, hx - 4, hy + 9, hx - 9, hy + 3]);
  blob(ctx, haunch, { ...look, so: [2.6, 2.8] });
  // Scallop scales on the haunch.
  ctx.save();
  ctx.clip(haunch);
  ctx.strokeStyle = rgba(SCALE, 0.9);
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3; i++) {
      const x = hx - 6 + i * 4.6 + (row % 2) * 2.3;
      const y = hy - 5 + row * 4.4;
      ctx.moveTo(x - 2.2, y);
      ctx.quadraticCurveTo(x, y + 2.4, x + 2.2, y);
    }
  }
  ctx.stroke();
  ctx.restore();
}

function spine(ctx: Ctx, x: number, y: number, a: number, len: number, w: number, heat: number): void {
  const tx = x + Math.cos(a) * len;
  const ty = y + Math.sin(a) * len;
  const nx = -Math.sin(a) * w;
  const ny = Math.cos(a) * w;
  // Back-swept plate: the trailing edge curves.
  const p = new Path2D();
  p.moveTo(x + nx, y + ny);
  p.quadraticCurveTo(lerp(x, tx, 0.5) + nx * 0.6, lerp(y, ty, 0.5) + ny * 0.6, tx, ty);
  p.quadraticCurveTo(lerp(x, tx, 0.4) - nx * 0.2, lerp(y, ty, 0.4) - ny * 0.2, x - nx, y - ny);
  p.closePath();
  blob(ctx, p, { fill: BAS, shade: BAS_D, light: BAS_L, lw: 1.3, so: [1, 1] });
  // Ember-lit edge + tip.
  ctx.strokeStyle = rgba(MOLT, 0.55 + 0.4 * Math.min(1, heat));
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(lerp(x + nx, tx, 0.3), lerp(y + ny, ty, 0.3));
  ctx.quadraticCurveTo(lerp(x, tx, 0.6) + nx * 0.5, lerp(y, ty, 0.6) + ny * 0.5, tx, ty);
  ctx.stroke();
  glow(ctx, tx, ty, 3.2, MOLT, 0.5 * Math.min(1, heat));
}

function torso(ctx: Ctx, R: Rig): void {
  const b = R.b;
  const body = smooth([-34, -30 + b, -29, -42 + b, -10, -47 + b, 10, -45 + b, 21, -36 + b, 18, -21 + b, 0, -15.5 + b, -22, -17 + b, -32, -22 + b]);
  blob(ctx, body, { ...bas(), so: [3, 3.4], lo: [2.2, 2.4], lw: 2 });
  ctx.save();
  ctx.clip(body);
  // Overlapping scale rows.
  ctx.strokeStyle = rgba(SCALE, 0.85);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let row = 0; row < 3; row++) {
    const y = -41 + row * 5 + b;
    for (let i = 0; i < 9; i++) {
      const x = -28 + i * 5.4 + (row % 2) * 2.7;
      ctx.moveTo(x - 2.6, y);
      ctx.quadraticCurveTo(x, y + 2.6, x + 2.6, y);
    }
  }
  ctx.stroke();
  // Molten belly: banded plates glowing from within.
  const belly = lgrad(ctx, 0, -27 + b, 0, -15 + b, [
    [0, rgba(MOLT_D, 0)],
    [0.35, rgba(MOLT, 0.9 * Math.min(1, R.heat))],
    [1, rgba(MOLT_L, Math.min(1, R.heat))],
  ]);
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.moveTo(-34, -24 + b);
  ctx.quadraticCurveTo(-8, -30 + b, 22, -30 + b);
  ctx.lineTo(22, -10 + b);
  ctx.lineTo(-34, -10 + b);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = rgba(MOLT_D, 0.9);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const x = -24 + i * 5.6;
    ctx.moveTo(x, -26 + b + Math.abs(i - 4) * 0.3);
    ctx.quadraticCurveTo(x + 1.6, -20 + b, x + 0.4, -14 + b);
  }
  ctx.stroke();
  ctx.restore();
  if (R.heat > 0.1) glow(ctx, -4, -20 + b, 22, MOLT, 0.22 * Math.min(1.4, R.heat));
  // Lava seams between the plates on the flank.
  crack(ctx, [-26, -33 + b, -20, -31 + b, -16, -34 + b, -10, -32 + b], R.heat * 0.7, MOLT, MOLT_L, 1);
  crack(ctx, [2, -36 + b, 7, -33 + b, 12, -35 + b], R.heat * 0.6, MOLT, MOLT_L, 0.9);
  // Dorsal plates along the back.
  const sp: [number, number, number, number][] = [
    [-28, -41.5, -2.5, 6],
    [-20, -45, -2.25, 8],
    [-11, -47, -2.05, 9.5],
    [-2, -47, -1.9, 9],
    [6.5, -45.6, -1.75, 7.5],
  ];
  for (const [x, y, a, l] of sp) spine(ctx, x, y + b, a, l, 2.8, R.heat);
}

function tail(ctx: Ctx, R: Rig): void {
  const b = R.b;
  const s = R.tail;
  const a: V = [-28, -33 + b];
  const t = tube(a, [-42, -26 + b], [-52, -26 + b + s * 2], [-60, -38 + b + s * 3], 8, 2, 10);
  blob(ctx, t.path, { ...bas(), so: [2, 2.4], lw: 1.8 });
  // Glowing underside seam.
  const und: number[] = [];
  for (let i = 1; i < t.under.length - 2; i++) und.push(t.under[i][0], t.under[i][1] - 1.2);
  ctx.save();
  ctx.globalAlpha *= Math.min(1, R.heat);
  curve(ctx, und, MOLT, 1.4);
  ctx.restore();
  // Small tail spikes along the top.
  for (const i of [3, 6]) spine(ctx, t.top[i][0], t.top[i][1] + 0.8, -2.4 - i * 0.05, 5 - i * 0.3, 1.8, R.heat);
  // Spade tip.
  const e = t.mid[t.mid.length - 1];
  blob(ctx, poly([e[0] + 2, e[1] + 1.6, e[0] - 5, e[1] - 6, e[0] - 2, e[1] + 0.6, e[0] - 6.6, e[1] + 3.6]), { fill: HORN, shade: BAS_D, light: HORN_L, lw: 1.4, so: [0.8, 0.8] });
  glow(ctx, e[0] - 5, e[1] - 6, 3.5, MOLT, 0.5 * Math.min(1, R.heat));
}

/**
 * The head in local space: (0, 0) is the jaw hinge, snout points to +x.
 * Shared with the portrait.
 */
export function pyrrhaxHead(ctx: Ctx, jaw: number, lid: number, heat: number, p: number): void {
  const ja = jaw * 0.55;
  // Far horn behind the skull.
  blob(ctx, smooth([0, -8, -6, -12.6, -13, -15, -19, -19.6, -16.4, -13.4, -9, -10, -3, -5.4]), { fill: shade(HORN, 0.25), shade: BAS_D, light: false, lw: 1.4 });
  // Lower jaw (rotates open around the hinge).
  ctx.save();
  ctx.rotate(ja);
  const lower = smooth([-2, 0.4, 8, 1.4, 19, 1.8, 19.6, 3.8, 14, 6.4, 4, 7.6, -2.6, 5]);
  blob(ctx, lower, { fill: BAS, shade: BAS_D, light: BAS_L, lw: 1.6, so: [1.4, 1.6] });
  // Molten throat plates under the jaw.
  ctx.save();
  ctx.clip(lower);
  flat(ctx, ellipse(6, 8, 10, 3.2), rgba(MOLT, Math.min(1, heat)), false);
  ctx.restore();
  if (jaw > 0.12) fangs(ctx, 4, 1.6, 18, 2, 5, 2.4, -1);
  ctx.restore();
  // Mouth interior glow when open.
  if (jaw > 0.05) {
    const m = new Path2D();
    m.moveTo(-1, 0.6);
    m.lineTo(19, 1.2);
    m.lineTo(Math.cos(ja) * 19 - Math.sin(ja) * 2, Math.sin(ja) * 19 + Math.cos(ja) * 2);
    m.closePath();
    flat(ctx, m, '#5a160e', INK, 1);
    ctx.save();
    ctx.clip(m);
    glow(ctx, 4, 2, 10, MOLT_L, 0.9 * Math.min(1.3, heat));
    ctx.restore();
  }
  // Upper skull + snout.
  const skull = smooth([-5, -1, -3, -7, 4, -9.6, 11, -8.6, 18, -6.4, 22.6, -3.6, 22.4, -0.4, 19, 1.4, 8, 1.6, -1, 1.8, -4, 2.6]);
  blob(ctx, skull, { fill: BAS, shade: BAS_D, light: BAS_L, lw: 1.8, so: [1.8, 2] });
  ctx.save();
  ctx.clip(skull);
  // Snout scales.
  ctx.strokeStyle = rgba(SCALE, 0.9);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const x = 11 + i * 2.8;
    ctx.moveTo(x - 1.4, -7.6 + i * 0.9);
    ctx.quadraticCurveTo(x, -6 + i * 0.9, x + 1.4, -7.4 + i * 0.9);
  }
  ctx.stroke();
  ctx.restore();
  fangs(ctx, 6, 1.6, 20, 1.2, 6, 2.2 + jaw * 0.6, 1);
  // A big fang hanging over the lip.
  flat(ctx, poly([14.6, 1, 16.4, 1.2, 15.4, 5]), '#fff6dc', INK, 0.8);
  // Nostril with a curl of smoke.
  flat(ctx, ellipse(20.4, -3, 1.2, 0.7, -0.3), '#1a1216', false);
  glow(ctx, 20.4, -3, 2.4, MOLT, 0.5 * Math.min(1, heat));
  const sp = (p * 2) % 1;
  puff(ctx, 21 + sp * 3, -8 - sp * 7, 1 + sp * 2.4, '#7a6e72', 0.55 * (1 - sp) * sp * 3 > 0.55 ? 0.55 : 0.55 * (1 - sp) * Math.min(1, sp * 3), 3);
  // Cheek frill spikes.
  blob(ctx, poly([-3, 2, -9, 5.4, -4, -0.6]), { fill: BAS, shade: BAS_D, light: false, lw: 1.2 });
  blob(ctx, poly([-2, -3, -9.4, -1, -3.6, -5.6]), { fill: BAS, shade: BAS_D, light: false, lw: 1.2 });
  // The eye: molten gold, slit pupil, a heavy contemptuous lid.
  const ex = 7.6;
  const ey = -4.6;
  glow(ctx, ex, ey, 6, EYE, 0.5 * (1 - lid * 0.7));
  const eyeP = ellipse(ex, ey, 2.7, 2.1, -0.15);
  flat(ctx, eyeP, EYE, INK, 1);
  flat(ctx, ellipse(ex + 0.6, ey + 0.1, 0.55, 1.6), INK, false);
  flat(ctx, circle(ex - 0.6, ey - 0.6, 0.5), CORE, false);
  if (lid > 0.02) {
    ctx.save();
    ctx.clip(eyeP);
    flat(ctx, ellipse(ex, ey - 2.1 - 0.2 + lid * 4.2 - 2.1, 3.2, 2.6), BAS_L, false);
    ctx.restore();
    curve(ctx, [ex - 2.8, ey - 2.1 + lid * 3.2 - 1.2, ex, ey - 2.4 + lid * 3.2 - 0.9, ex + 2.8, ey - 2.2 + lid * 3.2 - 1.4], INK, 1.1);
  }
  // Heavy brow ridge, angled down toward the snout.
  blob(ctx, smooth([2.4, -7.6, 7, -9.8, 12.6, -8.2, 11.4, -6.4, 6, -6.6]), { fill: BAS_L, shade: BAS, light: '#9a8a96', lw: 1.3, so: [0.8, 1] });
  // Near horn: big, swept back and up, ridged.
  const horn = smooth([3, -8.6, -3, -12.8, -11, -14.6, -19, -14.4, -25.6, -18.4, -22.4, -10.6, -14, -8.2, -6, -4.6, -1, -2.6]);
  blob(ctx, horn, { fill: HORN, shade: BAS_D, light: HORN_L, lw: 1.6, so: [1, 1.2] });
  ctx.strokeStyle = HORN_L;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const t = i / 4;
    const x = lerp(-3, -18, t);
    const y = lerp(-7.6, -12.4, t);
    ctx.moveTo(x + 0.4, y - 2.4 + t * 0.6);
    ctx.lineTo(x - 0.6, y + 2.2 - t * 0.6);
  }
  ctx.stroke();
  glow(ctx, -25, -17.6, 3.4, MOLT, 0.5 * Math.min(1, heat));
}

function neck(ctx: Ctx, R: Rig): V[] {
  const b = R.b;
  const base: V = [12, -37 + b];
  const H = R.H;
  const t = tube(base, [base[0] + 10, base[1] - 4], [H[0] - 9, H[1] + 9], [H[0] - 1, H[1] + 2], 11.5, 7.4, 10);
  blob(ctx, t.path, { ...bas(), so: [2.4, 2.6], lw: 1.9 });
  // Molten throat band along the underside.
  ctx.save();
  ctx.clip(t.path);
  const band: number[] = [];
  for (const v of t.under) band.push(v[0], v[1]);
  for (let i = t.mid.length - 1; i >= 0; i--) band.push(lerp(t.under[i][0], t.mid[i][0], 0.7), lerp(t.under[i][1], t.mid[i][1], 0.7));
  flat(ctx, poly(band), mix(BAS, MOLT, Math.min(1, R.heat)), false);
  ctx.strokeStyle = rgba(MOLT_D, 0.95);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let i = 1; i < t.under.length; i += 2) {
    ctx.moveTo(t.under[i][0], t.under[i][1]);
    ctx.lineTo(t.mid[i][0], t.mid[i][1]);
  }
  ctx.stroke();
  ctx.restore();
  if (R.heat > 1) glow(ctx, lerp(base[0], H[0], 0.5) + 4, lerp(base[1], H[1], 0.5) + 4, 12, MOLT_L, 0.5 * (R.heat - 1));
  // Neck spines.
  for (const i of [2, 5, 8]) spine(ctx, t.top[i][0], t.top[i][1] + 1, Math.atan2(t.top[i + 1][1] - t.top[i - 1][1], t.top[i + 1][0] - t.top[i - 1][0]) - 2.5, 6 - i * 0.25, 2.2, R.heat);
  return t.mid;
}

function collar(ctx: Ctx, R: Rig, mid: V[]): void {
  const c = mid[3];
  const n = mid[4];
  const a = Math.atan2(n[1] - c[1], n[0] - c[0]);
  ctx.save();
  ctx.translate(c[0], c[1]);
  ctx.rotate(a);
  blob(ctx, smooth([-2.2, -10.4, 2.4, -10.4, 3, 10.4, -2.6, 10.4]), { fill: IRON, shade: IRON_D, light: '#a9adb6', lw: 1.4, so: [1, 1] });
  for (let i = -2; i <= 2; i++) flat(ctx, circle(0.2, i * 4, 0.7), IRON_D, false);
  // Snapped chain hanging from the ring at the bottom.
  flat(ctx, ellipse(0, 11.4, 1.8, 1.4), IRON, INK, 1);
  ctx.restore();
  const rx = c[0] - Math.sin(a) * 11.4;
  const ry = c[1] + Math.cos(a) * 11.4;
  chain(ctx, rx, ry, R.swingC - 0.2, 5, 3.2, IRON, 0.05);
}

function jetOrigin(R: Rig): { x: number; y: number; a: number } {
  const s = HSC;
  const lx = 20 * s;
  const ly = 2 * s;
  const c = Math.cos(R.rot);
  const sn = Math.sin(R.rot);
  return { x: R.H[0] + lx * c - ly * sn, y: R.H[1] + lx * sn + ly * c, a: R.rot + 0.12 };
}

function fireJet(ctx: Ctx, R: Rig, p: number): void {
  const k = R.jet;
  if (k <= 0.01) return;
  const { x, y, a } = jetOrigin(R);
  const L = 50 * easeOut(k);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  glow(ctx, L * 0.55, 0, L * 0.6 + 8, MOLT, 0.5);
  const layer = (wk: number, col: string, ink: boolean, ph: number) => {
    const top: number[] = [];
    const bot: number[] = [];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const xx = t * L;
      const w = (1.6 + xx * 0.24) * wk * (1 + 0.16 * Math.sin(t * 9 + p * TAU * 3 + ph));
      top.push(xx, -w);
      bot.push(xx, w * 0.9);
    }
    const pts = [...top];
    // Round billowing front.
    const wEnd = (1.6 + L * 0.24) * wk;
    pts.push(L + wEnd * 0.8, -wEnd * 0.3, L + wEnd * 0.8, wEnd * 0.4);
    for (let i = bot.length / 2 - 1; i >= 0; i--) pts.push(bot[i * 2], bot[i * 2 + 1]);
    flat(ctx, smooth(pts), col, ink ? INK : false, 1.2);
  };
  layer(1, '#ff6a1f', true, 0);
  layer(0.68, '#ffb238', false, 1.3);
  layer(0.36, '#fff1a8', false, 2.1);
  // Flame licks peeling off the jet.
  for (let i = 0; i < 4; i++) {
    const t = ((p * 2 + i * 0.27) % 1) * 0.8 + 0.2;
    const xx = t * L;
    const w = 1.6 + xx * 0.24;
    flat(ctx, flamePath(xx, -w * 0.6, w * 0.6, w * 1.1, -w * 0.7), '#ff8a2a', INK, 0.9);
  }
  ctx.restore();
  // Smoke curling above the far end.
  puff(ctx, x + Math.cos(a) * L * 0.9, y + Math.sin(a) * L * 0.9 - 12, 5 + k * 3, '#4b3f45', 0.55 * k, 7);
}

function drawWyrm(ctx: Ctx, R: Rig, p: number): void {
  const b = R.b;
  const sp = R.splay;
  // Feet positions (splay outward and flat when collapsing).
  const F = (base: number, off: V, out: number): V => [base + off[0] + out * sp, -off[1]];
  const fNF = F(17, R.feet.nf, 7);
  const fFF = F(10, R.feet.ff, 4);
  const fNR = F(-19, R.feet.nr, -6);
  const fFR = F(-26, R.feet.fr, -4);
  // Far legs.
  frontLeg(ctx, R, [8, -32 + b], fFF, true);
  rearLeg(ctx, [-25, -32 + b], fFR, true);
  tail(ctx, R);
  torso(ctx, R);
  rearLeg(ctx, [-20, -30 + b], fNR, false);
  const mid = neck(ctx, R);
  collar(ctx, R, mid);
  ctx.save();
  ctx.translate(R.H[0], R.H[1]);
  ctx.rotate(R.rot);
  ctx.scale(HSC, HSC);
  pyrrhaxHead(ctx, R.jaw, R.lid, R.heat, p);
  ctx.restore();
  frontLeg(ctx, R, [13, -31 + b], fNF, false);
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  const dying = state === 'death';
  ctx.globalAlpha = 1;
  groundShadow(ctx, 50, 11, 0.38, -6, 0);
  glow(ctx, -2, -2, 30, MOLT, 0.12 * Math.min(1, R.heat));
  ctx.save();
  ctx.translate(R.bx, 0);
  drawWyrm(ctx, R, p);
  ctx.restore();
  if (state === 'cast') fireJet(ctx, R, p);
  // Embers drifting off the back plates.
  if (!dying) sparks(ctx, -10, -48 + R.b, 30, 20, p, 5, MOLT, 21, 0.9);
  if (dying) {
    // Dust when the body slams down, then smoke as the fire inside goes out.
    const d = seg(p, 0.55, 0.9);
    if (d > 0) for (let i = 0; i < 5; i++) puff(ctx, -36 + i * 18, -3 - d * 4, 4 + d * 5, '#6a5a52', 0.75 * (1 - d), 40 + i);
    const s = seg(p, 0.5, 1);
    if (s > 0) for (let i = 0; i < 3; i++) puff(ctx, -20 + i * 14, -24 - s * 20, 3 + s * 5, '#4b3f45', 0.6 * (1 - s), 50 + i);
  }
}

registerSprite('enemy:pyrrhax', {
  w: 200,
  h: 118,
  ax: 72,
  ay: 102,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  fps: { idle: 4, walk: 10 },
  paint: (ctx, pose) => {
    paint(ctx, pose);
    if (pose.state === 'death') fadeAll(ctx, fade(pose.p, 0.66));
  },
});

// ---------------------------------------------------------------- portrait

function paintPortrait(ctx: Ctx): void {
  // Forge-glow behind the bust.
  glow(ctx, 0, -56, 58, MOLT, 0.35);
  glow(ctx, 8, -50, 30, MOLT_L, 0.22);
  const R: Rig = { b: 0, bx: 0, feet: { nf: [0, 0], ff: [0, 0], nr: [0, 0], fr: [0, 0] }, H: [0, 0], rot: 0, jaw: 0.3, lid: 0.45, heat: 1.1, tail: 0, swingC: 0.1, jet: 0, splay: 0, smoke: 1 };
  // Neck rising from the bottom edge, collar and all.
  ctx.save();
  ctx.translate(-34, 14);
  ctx.scale(2, 2);
  const t = tube([-4, 4], [2, -10], [8, -24], [16, -29], 15, 9, 10);
  blob(ctx, t.path, { ...bas(), so: [2.4, 2.6], lw: 1.4 });
  ctx.save();
  ctx.clip(t.path);
  const band: number[] = [];
  for (const v of t.under) band.push(v[0], v[1]);
  for (let i = t.mid.length - 1; i >= 0; i--) band.push(lerp(t.under[i][0], t.mid[i][0], 0.6), lerp(t.under[i][1], t.mid[i][1], 0.6));
  flat(ctx, poly(band), MOLT, false);
  ctx.strokeStyle = MOLT_D;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let i = 1; i < t.under.length; i += 2) {
    ctx.moveTo(t.under[i][0], t.under[i][1]);
    ctx.lineTo(lerp(t.under[i][0], t.mid[i][0], 0.6), lerp(t.under[i][1], t.mid[i][1], 0.6));
  }
  ctx.stroke();
  ctx.restore();
  for (const i of [2, 5]) spine(ctx, t.top[i][0], t.top[i][1] + 1, -2.7, 7, 2.6, 1);
  collar(ctx, R, t.mid);
  ctx.restore();
  // Head: three-quarter size so the horns and snout fit the frame.
  ctx.save();
  ctx.translate(-4, -50);
  ctx.rotate(0.05);
  ctx.scale(2.05, 2.05);
  pyrrhaxHead(ctx, 0.3, 0.45, 1.2, 0.6);
  ctx.restore();
  sparks(ctx, -16, -66, 50, 30, 0.3, 6, MOLT, 33, 1.1);
}

registerSprite('portrait:pyrrhax', { w: 112, h: 112, ax: 56, ay: 112, frames: { idle: 1 }, paint: (ctx) => paintPortrait(ctx) });
