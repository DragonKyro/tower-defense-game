// Fen Witch (Act II): a hunched swamp crone in a floppy reed hat (with a frog
// squatting on the brim), a dripping moss shawl and a little cauldron-lantern
// swinging from a driftwood stick. Medium enemy, ~46px to the hat tip.
// cast = a hex gesture: claw raised, a green sigil blooms, then she pinches it
// shut and a tower goes dark.

import { registerSprite, type Pose } from '../../sprites';
import { at, capsule, circle, ellipse, fade, flat, glow, groundShadow, rrect, smooth, swing, wave, type Ctx } from '../kit';
import { INK, mix, rgba, shade } from '../palette';
import { blob, bump, clamp01, curve, easeOut, fadeAll, lerp, limb, puff, seg, stroke } from './_rig2';

const SKIN = '#a9c49a';
const SKIN_D = '#6c8c69';
const DRESS = '#2f5f66';
const DRESS_D = '#1c3b45';
const SHAWL = '#7f9f43';
const SHAWL_D = '#4c6b28';
const HAT = '#cdb86a';
const HAT_D = '#8f7a37';
const HAIR = '#dfe3d2';
const HAIR_D = '#a3ab9e';
const GLOW = '#9dff6e';
const GLOW_L = '#eaffd2';
const IRON = '#4a505c';
const STICK = '#8e7856';
const WATER = '#9fdcf0';
const FROG = '#6fbf3c';
// Head placement (relative to the hip) and scale.
const HX = 8;
const HY = 16.4;
const HS = 1.28;
// Raised claw position for the hex gesture.
const UPX = 17;
const UPY = 32;

interface Rig {
  bob: number;
  lean: number;
  sway: number;
  fN: number;
  fF: number;
  stickA: number; // angle of the lantern stick (radians, 0 = pointing forward, negative = up)
  potA: number; // pendulum angle of the pot relative to straight down
  armF: number; // far arm raise 0..1 (cast)
  fist: number; // far hand closing 0..1
  sigil: number; // hex sigil size 0..1
  snuff: number; // smoke puff 0..1
  mouth: number; // 0 closed .. 1 open shriek
  eyeWide: number;
  potGlow: number;
  blink: boolean;
  hatLift: number;
}

function rig(pose: Pose): Rig {
  const { state, p, f } = pose;
  const r: Rig = { bob: 0, lean: 0, sway: 0, fN: 0, fF: 0, stickA: -0.32, potA: 0, armF: 0, fist: 0, sigil: 0, snuff: 0, mouth: 0, eyeWide: 0, potGlow: 1, blink: false, hatLift: 0 };
  if (state === 'idle') {
    r.bob = wave(p) * 0.5;
    r.potA = wave(p, 1, 0.25) * 0.12;
    r.stickA = -0.32 + wave(p) * 0.05;
    r.potGlow = 0.85 + 0.15 * wave(p, 2);
    r.blink = f === 3;
  } else if (state === 'walk') {
    const w = wave(p);
    r.bob = -Math.abs(w) * 1.5;
    r.lean = 0.06 + Math.abs(w) * 0.04;
    r.sway = -w * 1.2;
    r.fN = w * 3.6;
    r.fF = -w * 3.6;
    r.stickA = -0.3 - w * 0.08;
    r.potA = -wave(p, 1, 0.12) * 0.42;
    r.potGlow = 0.9;
  } else if (state === 'attack') {
    const s = swing(p);
    r.lean = s * 0.14;
    r.stickA = s < 0 ? -0.55 + s * 1.5 : -0.55 + s * 0.95;
    r.potA = s < 0 ? -s * 0.9 : -s * 1.1;
    r.mouth = Math.max(0, s);
    r.eyeWide = Math.max(0, s);
    r.potGlow = 1 + Math.max(0, s) * 0.5;
  } else if (state === 'cast') {
    const up = easeOut(seg(p, 0, 0.3));
    const close = seg(p, 0.62, 0.76);
    const down = seg(p, 0.82, 1);
    r.armF = up * (1 - down * 0.85);
    r.fist = close;
    r.sigil = seg(p, 0.15, 0.55) * (1 - close);
    r.snuff = p >= 0.68 ? seg(p, 0.68, 1) : 0;
    r.mouth = bump(p, 0.25, 0.7) * 0.7;
    r.eyeWide = bump(p, 0.2, 0.8);
    r.lean = -0.08 * up + 0.08 * close;
    r.potGlow = 1 + bump(p, 0.2, 0.7) * 0.7 - close * 0.4;
    r.potA = wave(p) * 0.1;
    r.bob = -up * 0.8;
  } else if (state === 'death') {
    const rec = seg(p, 0, 0.22);
    r.lean = -0.3 * bump(p, 0, 0.45);
    r.armF = 0.7 * bump(p, 0, 0.4);
    r.mouth = rec > 0 ? 1 : 0;
    r.eyeWide = 1;
    r.stickA = -0.55 - bump(p, 0, 0.35) * 0.9;
    r.potA = 0.4 * bump(p, 0, 0.4);
    r.potGlow = 1 - seg(p, 0.3, 0.9);
  }
  return r;
}

function foot(ctx: Ctx, x: number, y: number, far: boolean): void {
  const col = far ? shade(SKIN, 0.25) : SKIN;
  blob(ctx, ellipse(x, y - 1.2, 3.1, 1.6), { fill: col, shade: SKIN_D, lw: 1.2 });
  // Long knobbly toes.
  for (let i = 0; i < 3; i++) flat(ctx, ellipse(x + 2.6 + i * 0.2, y - 0.4 - i * 0.9, 1.1, 0.7), col, INK, 0.8);
}

function skirt(ctx: Ctx, R: Rig, hipY: number): void {
  const sw = R.sway;
  const hem: number[] = [];
  const n = 7;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    hem.push(lerp(-10.5 + sw, 9.2 + sw * 0.6, t), i % 2 === 0 ? -1.4 : -4.2 + (i === 3 ? 1 : 0));
  }
  const path = new Path2D();
  path.moveTo(-5, hipY - 2);
  path.quadraticCurveTo(-8.5, hipY + 4, hem[0], hem[1]);
  for (let i = 2; i < hem.length; i += 2) path.lineTo(hem[i], hem[i + 1]);
  path.quadraticCurveTo(7.5, hipY + 3, 5.8, hipY - 2);
  path.closePath();
  blob(ctx, path, { fill: DRESS, shade: DRESS_D, so: [2.4, 1.6] });
  // Moss patch with stitches.
  ctx.save();
  ctx.translate(1.5, hipY + 6);
  ctx.rotate(0.15);
  blob(ctx, rrect(-2.3, -2, 4.6, 4, 0.8), { fill: SHAWL, shade: SHAWL_D, lw: 1, so: [0.6, 0.6] });
  ctx.strokeStyle = '#e8d9a8';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let i = -1; i <= 1; i++) {
    ctx.moveTo(-2.8, i * 1.3);
    ctx.lineTo(-1.8, i * 1.3 + 0.4);
  }
  ctx.stroke();
  ctx.restore();
  // Darker wet hem band.
  ctx.save();
  ctx.clip(path);
  flat(ctx, rrect(-14, -4.5, 28, 6, 0), rgba(DRESS_D, 0.7), false);
  ctx.restore();
}

function shawl(ctx: Ctx, R: Rig, hipY: number, p: number): void {
  const y = hipY;
  // Drapes over the hump, wraps forward across the chest, ends in a long point at the back.
  const body = smooth([-3, y - 14.8, 3.8, y - 14.4, 8, y - 11, 8.8, y - 6.4, 6.6, y - 3.6, 2.5, y - 3.2, -1.5, y - 1.8, -5.5, y - 0.2, -9.8, y + 2.6, -10.6, y - 5, -8.6, y - 10.6]);
  // Fringe tassels with water drops along the hem (drawn under the shawl body).
  const tas = [-9.4, y + 3.2, -6.4, y + 0.8, -3.2, y - 0.4, 0.2, y - 1.6, 3.6, y - 2.4, 6.6, y - 2.8];
  for (let i = 0; i < tas.length; i += 2) {
    const tx = tas[i] + R.sway * 0.25;
    const ty = tas[i + 1];
    flat(ctx, smooth([tx - 1.1, ty - 2.6, tx + 1.1, ty - 2.6, tx + 0.35, ty + 1.6, tx - 0.35, ty + 1.6]), '#b9c95e', INK, 0.85);
    // Drip grows and falls on a stagger.
    const dp = (p + i * 0.13) % 1;
    if (i % 4 === 2) continue;
    if (dp < 0.55) {
      const g = dp / 0.55;
      flat(ctx, ellipse(tx, ty + 2 + g * 0.8, 0.55 + g * 0.35, 0.7 + g * 0.6), WATER, INK, 0.6);
    } else {
      const g = (dp - 0.55) / 0.45;
      flat(ctx, ellipse(tx, ty + 3.4 + g * 7, 0.6, 0.9), rgba(WATER, 1 - g), false);
    }
  }
  blob(ctx, body, { fill: SHAWL, shade: SHAWL_D, so: [2, 2.2] });
  ctx.save();
  ctx.clip(body);
  // A pale knitted band along the hem + zigzag stitches.
  curve(ctx, [9.5, y - 5.6, 2.5, y - 4.4, -2, y - 3, -6, y - 1.4, -11, y + 1.4], '#c4d56a', 1.6);
  ctx.strokeStyle = rgba(SHAWL_D, 0.95);
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  for (let r = 0; r < 2; r++) {
    for (let i = 0; i < 7; i++) {
      const x = 7 - i * 2.3;
      const yy = y - 9.6 + r * 3 + i * 0.75;
      ctx.moveTo(x, yy);
      ctx.lineTo(x - 1.15, yy + 1);
      ctx.lineTo(x - 2.3, yy);
    }
  }
  ctx.stroke();
  ctx.restore();
  // Pond weed strand caught on the shoulder.
  curve(ctx, [-6.5, y - 12, -8.6, y - 7, -7.6, y - 3.5, -9.4, y + 1.5], '#3f7a30', 1.1);
  // Bone brooch pinning it shut.
  flat(ctx, ellipse(6.4, y - 9.6, 1.7, 1.4), '#efe4c4', INK, 0.9);
  flat(ctx, circle(6.4, y - 9.6, 0.55), '#8b6b4a', false);
}

function farArm(ctx: Ctx, R: Rig, hipY: number): void {
  const sx = -2;
  const sy = hipY - 10.5;
  const rest: [number, number] = [2.5, hipY - 4];
  const up: [number, number] = [UPX, hipY - UPY];
  const hx = lerp(rest[0], up[0], R.armF);
  const hy = lerp(rest[1], up[1], R.armF);
  const ex = lerp(sx - 1.5, sx + 8, R.armF);
  const ey = lerp(sy + 4, sy - 11, R.armF);
  const col = shade(SKIN, 0.18);
  const sleeve = shade(DRESS, 0.15);
  limb(ctx, sx, sy, ex, ey, 2, { fill: sleeve, shade: DRESS_D, lw: 1.2 });
  limb(ctx, ex, ey, hx, hy, 1.6, { fill: sleeve, shade: DRESS_D, lw: 1.2 });
  hand(ctx, hx, hy, R.armF, R.fist, col);
}

/** Bony claw hand. open: fingers fan upward; fist: knuckled ball. */
function hand(ctx: Ctx, x: number, y: number, open: number, fist: number, col: string): void {
  if (open > 0.25 && fist < 0.6) {
    const spread = 0.42 * (1 - fist);
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + (i - 1.2) * spread + 0.25;
      const l = 3.6 - Math.abs(i - 1.4) * 0.4;
      limb(ctx, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 0.65, { fill: col, shade: SKIN_D, lw: 0.9 }, 0.45);
      flat(ctx, circle(x + Math.cos(a) * (l + 0.5), y + Math.sin(a) * (l + 0.5), 0.45), '#3a2a1f', false);
    }
    // Thumb.
    limb(ctx, x, y, x - 2.4, y - 0.6, 0.65, { fill: col, shade: SKIN_D, lw: 0.9 }, 0.5);
    blob(ctx, circle(x, y + 0.4, 1.7), { fill: col, shade: SKIN_D, lw: 1 });
  } else {
    blob(ctx, circle(x, y, 1.9), { fill: col, shade: SKIN_D, lw: 1.1 });
    stroke(ctx, x - 0.6, y - 1.6, x + 1.4, y - 0.8, INK, 0.6);
  }
}

function sigil(ctx: Ctx, x: number, y: number, s: number, p: number): void {
  if (s <= 0.02) return;
  const r = 2 + s * 6.5;
  glow(ctx, x, y, r * 2.2, GLOW, 0.35 + s * 0.25);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(p * 4);
  ctx.strokeStyle = rgba(GLOW, 0.9);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rgba(GLOW_L, 0.95);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
  // Rune ticks + an eye-of-the-fen triangle.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.moveTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66);
    ctx.lineTo(Math.cos(a) * r * 1.0, Math.sin(a) * r * 1.0);
  }
  for (let i = 0; i <= 3; i++) {
    const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
    else ctx.lineTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
  }
  ctx.stroke();
  ctx.restore();
  flat(ctx, circle(x, y, 0.9 + s), GLOW_L, false);
}

function head(ctx: Ctx, R: Rig, hx: number, hy: number): void {
  // Stringy hair hanging behind the head.
  blob(ctx, smooth([hx - 4, hy - 4, hx - 8.6, hy - 1, hx - 9.4, hy + 6, hx - 7.5, hy + 10.5, hx - 5, hy + 7, hx - 2.5, hy + 3]), { fill: HAIR, shade: HAIR_D, lw: 1.2 });
  curve(ctx, [hx - 7.5, hy + 1, hx - 8.4, hy + 6, hx - 7.2, hy + 9], HAIR_D, 0.6);
  // Head: long jaw with a jutting chin.
  const face = smooth([hx - 6, hy - 4.6, hx + 1, hy - 6.8, hx + 6.2, hy - 4.4, hx + 7.6, hy + 0.8, hx + 7.4, hy + 5.6, hx + 5.2, hy + 7.4, hx + 1.5, hy + 5.6, hx - 4, hy + 5.2, hx - 7, hy + 1]);
  blob(ctx, face, { fill: SKIN, shade: SKIN_D, so: [2.2, 2.4] });
  // Sunken cheek + wrinkles.
  curve(ctx, [hx + 0.2, hy + 1.2, hx + 1.6, hy + 3.4, hx + 3.4, hy + 4.2], SKIN_D, 0.7);
  // Far eye: a squinting slit with a bag.
  curve(ctx, [hx - 1.6, hy - 1.8, hx - 0.2, hy - 2.6, hx + 1, hy - 1.9], INK, 1);
  curve(ctx, [hx - 1.4, hy - 0.6, hx - 0.1, hy - 0.1, hx + 0.9, hy - 0.6], SKIN_D, 0.6);
  // Near eye: a big bulging yellow eye with a glowing green iris.
  const er = 2.3 + R.eyeWide * 0.4;
  const ex = hx + 4.1;
  const ey = hy - 1.9;
  if (R.blink) {
    curve(ctx, [ex - er, ey + 0.2, ex, ey + 1, ex + er, ey + 0.2], INK, 1.1);
  } else {
    flat(ctx, ellipse(ex, ey, er, er * 1.05), '#f7f1b4', INK, 0.95);
    glow(ctx, ex + 0.5, ey + 0.2, 3.2, GLOW, 0.35);
    flat(ctx, circle(ex + 0.5, ey + 0.2, 1.2 - R.eyeWide * 0.3), '#5ed84a', false);
    flat(ctx, circle(ex + 0.6, ey + 0.2, 0.55 - R.eyeWide * 0.15), INK, false);
    flat(ctx, circle(ex - 0.4, ey - 0.8, 0.45), '#ffffff', false);
  }
  // Bushy brows: the near one hitched up, the far one scowling.
  const browLift = R.eyeWide * 0.8;
  blob(ctx, smooth([ex - 2.8, hy - 4.3 - browLift, ex + 0.4, hy - 6.2 - browLift, ex + 3, hy - 5.3 - browLift, ex + 0.4, hy - 4.8 - browLift]), { fill: HAIR, shade: HAIR_D, lw: 0.9 });
  stroke(ctx, hx - 2.4, hy - 3.6, hx + 1.1, hy - 3.1, INK, 1.2);
  // Hooked nose with a wart.
  blob(ctx, smooth([hx + 4.6, hy - 1.4, hx + 8.4, hy - 0.6, hx + 11.4, hy + 1.6, hx + 11, hy + 4, hx + 9.4, hy + 3.2, hx + 6.6, hy + 2.6, hx + 5.2, hy + 1.6]), { fill: SKIN, shade: SKIN_D, so: [0.8, 1.1], lw: 1.2 });
  flat(ctx, circle(hx + 8.2, hy + 0.1, 0.75), '#8aa86f', INK, 0.6);
  // Mouth: a crooked grin with one snaggle tooth, or a cackle.
  const mo = R.mouth;
  if (mo > 0.15) {
    flat(ctx, smooth([hx + 2.2, hy + 3.4, hx + 7.6, hy + 3.9, hx + 6, hy + 4.4 + mo * 2.6, hx + 3.2, hy + 4 + mo * 2]), '#3a1a22', INK, 0.9);
    flat(ctx, ellipse(hx + 4.8, hy + 4.6 + mo * 1.6, 1.3, 0.7 * mo), '#c9566a', false);
  } else {
    curve(ctx, [hx + 2.2, hy + 3.6, hx + 4.6, hy + 4.6, hx + 7.4, hy + 3.7], INK, 1.05);
  }
  ctx.fillStyle = '#f4ecc6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(hx + 5.1, hy + 4.1);
  ctx.lineTo(hx + 5.6, hy + 6);
  ctx.lineTo(hx + 6.4, hy + 3.9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/** Reed hat drawn around its brim centre. frog: -1 none, 0 sitting, 1 croaking. */
function hat(ctx: Ctx, frog: number): void {
  // A single bent cattail stuck in the band (behind the crown).
  limb(ctx, -3, -2, -10, -12, 0.45, { fill: '#6e8a3a', light: false, lw: 0.8 });
  blob(ctx, capsule(-8.6, -10.4, -10.8, -13.4, 1.3), { fill: '#7a4a28', shade: '#4f2e18', lw: 0.9 });
  // Crown: a woven cone whose tip flops backward.
  const crown = smooth([-6.2, -1, -5.4, -6, -3.8, -10.6, -5, -14, -9, -15.2, -12.4, -13, -9.8, -12.6, -6.8, -12.2, -1.4, -9.4, 3.4, -4.6, 5.4, -1]);
  blob(ctx, crown, { fill: HAT, shade: HAT_D, so: [1.8, 1.6] });
  ctx.save();
  ctx.clip(crown);
  ctx.strokeStyle = rgba(HAT_D, 0.95);
  ctx.lineWidth = 0.65;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const yy = -2.4 - i * 2.4;
    ctx.moveTo(-9, yy + 1);
    ctx.quadraticCurveTo(-1, yy - 1.2, 6, yy + 1.2);
  }
  for (let i = 0; i < 6; i++) {
    const x = -5 + i * 1.9;
    ctx.moveTo(x, -1);
    ctx.lineTo(x * 0.55 - 2.4, -12);
  }
  ctx.stroke();
  ctx.restore();
  // Teal band.
  flat(ctx, smooth([-6.2, -3.6, 0, -4.8, 5.6, -3.4, 5.6, -1.4, 0, -2.4, -6.2, -1.4]), '#3e7f84', INK, 0.9);
  // Wide floppy brim.
  const brim = smooth([-12, 0.2, -8, -2.4, 0, -2.6, 8.5, -1.6, 12.4, 0.8, 9, 2.4, 0, 2.8, -9, 2.4]);
  blob(ctx, brim, { fill: HAT, shade: HAT_D, so: [1, 1.6], lw: 1.4 });
  ctx.strokeStyle = rgba(HAT_D, 0.9);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let i = -4; i <= 4; i++) {
    ctx.moveTo(i * 2.3, -1.6 + Math.abs(i) * 0.1);
    ctx.lineTo(i * 2.9, 2.2 - Math.abs(i) * 0.15);
  }
  ctx.stroke();
  // Frayed reed ends poking out of the brim.
  stroke(ctx, 12.2, 0.6, 14.2, 1.6, HAT_D, 0.8);
  stroke(ctx, 11.6, 1.6, 13.2, 2.8, HAT_D, 0.7);
  stroke(ctx, -11.6, 0.6, -13.6, 1.6, HAT_D, 0.8);
  // Frog squatting on the back of the brim (puffs its throat now and then).
  if (frog >= 0) {
    ctx.save();
    ctx.translate(-8.2, -1.8);
    ctx.scale(1.25, 1.25);
    blob(ctx, smooth([-3, 1.4, -2.4, -1.6, 0.2, -2.6, 2.6, -1.2, 2.8, 1.4]), { fill: FROG, shade: '#3f8a2a', lw: 0.9 });
    if (frog > 0.5) flat(ctx, ellipse(2.2, 0.6, 1.7, 1.3), '#f2e6a0', INK, 0.6);
    flat(ctx, circle(-1.2, -2.4, 1.15), FROG, INK, 0.7);
    flat(ctx, circle(1, -2.6, 1.15), FROG, INK, 0.7);
    flat(ctx, circle(-1.0, -2.5, 0.5), INK, false);
    flat(ctx, circle(1.2, -2.7, 0.5), INK, false);
    // Back leg.
    flat(ctx, ellipse(-2.4, 1, 1.6, 0.9), '#58a432', INK, 0.6);
    ctx.restore();
  }
}

function lantern(ctx: Ctx, R: Rig, hipY: number, p: number): void {
  const sx = 2.8;
  const sy = hipY - 10;
  const hx = 9.2;
  const hy = hipY - 4.2 + (R.stickA < -0.9 ? (R.stickA + 0.9) * 5 : 0);
  // Stick from the hand.
  const L = 12;
  const tx = hx + Math.cos(R.stickA) * L;
  const ty = hy + Math.sin(R.stickA) * L;
  limb(ctx, hx - Math.cos(R.stickA) * 2.5, hy - Math.sin(R.stickA) * 2.5, tx, ty, 1.05, { fill: STICK, shade: '#5e4b33', lw: 1.1 }, 0.8);
  flat(ctx, circle(lerp(hx, tx, 0.55), lerp(hy, ty, 0.55) - 0.8, 0.8), STICK, INK, 0.7);
  // Chain + pot.
  const ca = R.potA;
  const cx = tx + Math.sin(ca) * 4.5;
  const cy = ty + Math.cos(ca) * 4.5;
  stroke(ctx, tx, ty, cx, cy, INK, 1.6);
  stroke(ctx, tx, ty, cx, cy, '#7d818c', 0.7);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-ca);
  const g = R.potGlow;
  glow(ctx, 0, 1.5, 9 * clamp01(g), GLOW, 0.45 * clamp01(g));
  // Handle.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(0, 1.6, 3.6, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = '#7d818c';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  // Bowl.
  blob(ctx, smooth([-4.4, 1.6, 4.4, 1.6, 4.2, 4.6, 2.4, 6.8, -2.4, 6.8, -4.2, 4.6]), { fill: IRON, shade: '#2c2f38', light: '#757c8a', lw: 1.3 });
  // Little legs.
  flat(ctx, rrect(-3.2, 6.2, 1.2, 1.6, 0.4), '#2c2f38', INK, 0.7);
  flat(ctx, rrect(2, 6.2, 1.2, 1.6, 0.4), '#2c2f38', INK, 0.7);
  // Glowing brew.
  flat(ctx, ellipse(0, 1.6, 4.4, 1.3), '#2c2f38', INK, 1.1);
  flat(ctx, ellipse(0, 1.7, 3.5, 0.9), mix(GLOW, '#3e8a3a', 1 - clamp01(g)), false);
  flat(ctx, ellipse(-0.8, 1.5, 1.4, 0.4), GLOW_L, false);
  // Bubbles rising.
  if (g > 0.3) {
    for (let i = 0; i < 3; i++) {
      const bp = (p * 2 + i / 3) % 1;
      const bx = -1.6 + i * 1.6 + Math.sin(bp * 6 + i) * 0.6;
      const by = 1 - bp * 7 * g;
      const br = 0.5 + (1 - bp) * 0.5;
      ctx.strokeStyle = rgba(GLOW_L, 1 - bp);
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Near arm holding the stick.
  limb(ctx, sx, sy, (sx + hx) / 2 + 0.5, sy + 5.5, 2.1, { fill: DRESS, shade: DRESS_D, lw: 1.3 });
  limb(ctx, (sx + hx) / 2 + 0.5, sy + 5.5, hx, hy, 1.7, { fill: DRESS, shade: DRESS_D, lw: 1.3 });
  blob(ctx, circle(hx, hy, 1.9), { fill: SKIN, shade: SKIN_D, lw: 1.1 });
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const R = rig(pose);
  const dying = state === 'death';
  const melt = dying ? easeOut(seg(p, 0.22, 0.78)) : 0;
  ctx.globalAlpha = 1;
  groundShadow(ctx, 12 + melt * 5, 4.5 + melt * 1.2);

  if (dying && melt > 0) {
    // Murky puddle spreading where she melts.
    const pr = 3 + melt * 13;
    blob(ctx, smooth([-pr, 0.2, -pr * 0.6, -pr * 0.24, 0, -pr * 0.3, pr * 0.7, -pr * 0.22, pr * 1.05, 0.4, pr * 0.5, pr * 0.26, -pr * 0.4, pr * 0.28]), { fill: DRESS, shade: DRESS_D, light: '#4f8a8e', lw: 1.3, so: [1, 1] });
    flat(ctx, ellipse(-pr * 0.25, -pr * 0.06, pr * 0.32, pr * 0.07), rgba(GLOW_L, 0.5), false);
    glow(ctx, 4, -1, 6 + melt * 6, GLOW, 0.25 * (1 - seg(p, 0.6, 1)));
  }

  ctx.save();
  if (dying) {
    // Squash down into the puddle, sinking out of sight as it spreads.
    ctx.globalAlpha *= 1 - seg(melt, 0.55, 0.92);
    ctx.scale(1 + melt * 0.45, Math.max(0.12, 1 - melt * 0.85));
  }
  const hipY = -12 + R.bob;
  foot(ctx, -2 + R.fF, 0, true);
  // Far arm behind everything else of the upper body.
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(R.lean);
  ctx.translate(0, -hipY);
  farArm(ctx, R, hipY);
  ctx.restore();
  skirt(ctx, R, hipY);
  foot(ctx, 3.5 + R.fN, 0.4, false);

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(R.lean);
  ctx.translate(0, -hipY);
  // Hunched torso.
  blob(ctx, smooth([-5.6, hipY + 1, -7.2, hipY - 6, -5, hipY - 11.5, 1, hipY - 12.8, 5.8, hipY - 9, 6.2, hipY - 1]), { fill: DRESS, shade: DRESS_D });
  shawl(ctx, R, hipY, p);
  const hx = HX;
  const hy = hipY - HY;
  at(ctx, hx, hy, 0, () => head(ctx, R, 0, 0), HS);
  if (!dying) at(ctx, hx - 1.4, hy - 7.6 - R.hatLift, -0.2, () => hat(ctx, pose.state === 'idle' && pose.f === 1 ? 1 : 0), 1.12);
  if (!dying || p < 0.35) lantern(ctx, R, hipY, p);
  ctx.restore();
  ctx.restore();

  if (state === 'cast') {
    // The hex sigil blooms at her raised claw, then snaps shut into smoke.
    const hx2 = lerp(2.5, UPX, R.armF) + 1;
    const hy2 = lerp(hipY - 4, hipY - UPY, R.armF) - 7;
    sigil(ctx, hx2, hy2, R.sigil, p);
    if (R.snuff > 0) {
      const s = R.snuff;
      puff(ctx, hx2 + s * 2, hy2 - s * 9, 2 + s * 4, '#3b3448', 0.85 * (1 - s), 11);
      puff(ctx, hx2 - 1 + s * 3, hy2 - 2 - s * 5, 1.5 + s * 3, '#5d5470', 0.7 * (1 - s), 5);
      if (s < 0.35) glow(ctx, hx2, hy2, 6, GLOW_L, 0.7 * (1 - s / 0.35));
    }
  }

  if (dying) {
    // The hat pops up, then settles on the puddle; the pot tumbles and spills.
    const up = bump(p, 0, 0.5) * 12;
    const land = seg(p, 0.35, 0.8);
    const hxh = lerp(HX - 1.4, 1.5, land);
    const hyh = lerp(-12 - HY - 7.6, -4, easeOut(land)) - up;
    at(ctx, hxh, hyh, lerp(-0.2, -0.45, land) + Math.sin(p * 9) * 0.2 * (1 - land), () => hat(ctx, p < 0.5 ? 0 : -1), 1.12);
    if (p >= 0.35) {
      const t = seg(p, 0.35, 0.6);
      ctx.save();
      ctx.translate(lerp(16, 15, t), lerp(-12, -3, easeOut(t)));
      ctx.rotate(t * 1.6);
      blob(ctx, smooth([-4.4, -2, 4.4, -2, 4.2, 1, 2.4, 3.2, -2.4, 3.2, -4.2, 1]), { fill: IRON, shade: '#2c2f38', light: '#757c8a', lw: 1.3 });
      flat(ctx, ellipse(0, -2, 4.4, 1.3), '#2c2f38', INK, 1.1);
      ctx.restore();
      const spill = seg(p, 0.5, 0.85);
      if (spill > 0) {
        flat(ctx, ellipse(20, -0.5, 1 + spill * 5, 0.6 + spill * 1.4), rgba(GLOW, 0.85), INK, 0.8);
        glow(ctx, 20, -1, 5 + spill * 4, GLOW, 0.4);
      }
    }
  }
}

registerSprite('enemy:fenwitch', {
  w: 96,
  h: 80,
  ax: 44,
  ay: 70,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  paint: (ctx, pose) => {
    paint(ctx, pose);
    if (pose.state === 'death') fadeAll(ctx, fade(pose.p, 0.6));
  },
});
