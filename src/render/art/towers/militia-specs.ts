// Militia specialisations (tier 4). Each is a distinct landmark with its own
// accent colour: Bastion Hall (steel + royal blue), Duelists' Hall (crimson +
// white), Pikewall Barracks (ochre + orange), Boar Rider Lodge (brown + moss).
// Body sprites only; soldiers walk out of the front door near (0, +6).

import { type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, poly, prand, rrect, smooth, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint } from '../palette';
import { registerMilitia } from './militia';
import {
  PI,
  banner,

  bunting,
  clipTo,
  door,
  drumSide,
  fringe,
  ink,
  lampWindow,
  logBeam,
  logPost,
  pennant,
  plinth,
  slit,
  smoke,
  stoneWall,
  strokes,
  thatch,
  tiles,
  torch,
  tuft,
} from './militia-kit';

// ------------------------------------------------------------ Bastion Hall

const ROYAL = '#2c55c2';
const ROYAL_D = '#1d3a8c';
const COOL = '#a9b0bd';
const COOL_L = '#ccd2dc';

/** Tall steel-rimmed tower shield, front view, set into a dark niche. */
function towerShield(ctx: Ctx, x: number, y: number, w: number, h: number, niche = true): void {
  if (niche) flat(ctx, rrect(x - w / 2 - 1.6, y - h / 2 - 1.6, w + 3.2, h + 3.2, 2.4), '#3b3f4f', INK, 1.2);
  const s = new Path2D();
  s.moveTo(x - w / 2, y - h / 2 + 2);
  s.quadraticCurveTo(x, y - h / 2 - 2, x + w / 2, y - h / 2 + 2);
  s.lineTo(x + w / 2, y + h / 2 - 3);
  s.quadraticCurveTo(x, y + h / 2 + 2.5, x - w / 2, y + h / 2 - 3);
  s.closePath();
  blob(ctx, s, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.4, so: [1, 1], lo: [0.8, 0.8] });
  const inner = new Path2D();
  inner.moveTo(x - w / 2 + 1.5, y - h / 2 + 2.8);
  inner.quadraticCurveTo(x, y - h / 2 - 0.4, x + w / 2 - 1.5, y - h / 2 + 2.8);
  inner.lineTo(x + w / 2 - 1.5, y + h / 2 - 3.4);
  inner.quadraticCurveTo(x, y + h / 2 + 0.6, x - w / 2 + 1.5, y + h / 2 - 3.4);
  inner.closePath();
  blob(ctx, inner, { fill: ROYAL, shade: ROYAL_D, light: tint(ROYAL, 0.35), lw: 0.9, so: [0.8, 0.9], lo: [0.6, 0.6] });
  // Steel cross bands + boss.
  clipTo(ctx, inner, () => {
    ctx.fillStyle = C.steel;
    ctx.fillRect(x - 0.9, y - h, 1.8, h * 2);
    ctx.fillRect(x - w, y - h * 0.12 - 0.8, w * 2, 1.6);
    ctx.fillStyle = C.steelLight;
    ctx.fillRect(x - 0.9, y - h, 0.6, h * 2);
  });
  blob(ctx, circle(x, y - h * 0.12, w * 0.2), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 0.9, so: [0.4, 0.4], lo: [0.3, 0.3] });
  flat(ctx, circle(x - w * 0.06, y - h * 0.15, w * 0.06), '#ffffff', false);
}

function rivetRow(ctx: Ctx, x0: number, x1: number, y: number, step = 3.2): void {
  for (let x = x0; x <= x1; x += step) {
    flat(ctx, circle(x, y, 0.65), C.steelLight, false);
    flat(ctx, circle(x + 0.25, y + 0.25, 0.4), C.steelShade, false);
  }
}

function squatTower(ctx: Ctx, cx: number, yb: number, r: number, h: number, seed: number, p: number, phase: number): void {
  const ry = r * 0.4;
  const yt = yb - h;
  const side = drumSide(r, ry, yb, yt, cx);
  stoneWall(ctx, side, cx - r, yt - ry, cx + r, yb + ry, 6, 4.4, COOL, seed);
  clipTo(ctx, side, () => {
    const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.25)');
    g.addColorStop(0.45, 'rgba(255,246,220,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.45)');
    ctx.fillStyle = g;
    ctx.fill(side);
  });
  ink(ctx, side, 1.9);
  // Steel band near the top.
  const bandP = drumSide(r + 0.3, ry, yt + 6, yt + 3.6, cx);
  blob(ctx, bandP, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.1, so: [0.6, 0.6], lo: [0.4, 0.4] });
  for (let i = 1; i < 6; i++) {
    const a = (i / 6) * PI;
    flat(ctx, circle(cx + Math.cos(a) * r, yt + 4.8 + Math.sin(a) * ry, 0.6), C.steelLight, false);
  }
  // Crenellated top: floor, back merlons, rim, steel-capped front merlons.
  const R = r + 2;
  const RY = ry + 1;
  const yt2 = yt - 1.5;
  blob(ctx, ellipse(cx, yt2, R, RY), { fill: shade(COOL, 0.35), light: false, lw: 1.4 });
  for (let i = 0; i < 4; i++) {
    const a = PI + ((i + 0.5) / 4) * PI;
    const mx = cx + Math.cos(a) * (R - 1.2);
    const my = yt2 + Math.sin(a) * (RY - 0.4);
    blob(ctx, rrect(mx - 2, my - 4.6, 4, 4.6, 0.5), { fill: COOL, light: false, lw: 1.1, so: [0.5, 0.5] });
  }
  const rim = drumSide(R, RY, yt + 2, yt2, cx);
  blob(ctx, rim, { fill: COOL_L, shade: COOL, lw: 1.5, so: [0.8, 0.8] });
  for (let i = 0; i < 5; i++) {
    const a = ((i + 0.5) / 5) * PI;
    const mx = cx + Math.cos(a) * (R - 0.6);
    const my = yt2 + Math.sin(a) * RY;
    const mw = 2.6 + Math.sin(a) * 2.2;
    blob(ctx, rrect(mx - mw / 2, my - 6, mw, 6.4, 0.5), { fill: COOL_L, shade: COOL, lw: 1.2, so: [0.6, 0.6], lo: [0.5, 0.5] });
    blob(ctx, rrect(mx - mw / 2 - 0.5, my - 7, mw + 1, 1.9, 0.8), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 0.9, so: [0.3, 0.5], lo: [0.2, 0.3] });
  }
  towerShield(ctx, cx - r * 0.1, yb - h * 0.46, 8.5, 16);
  // A small royal pennant on a spike.
  pennant(ctx, cx + (cx < 0 ? -R * 0.55 : R * 0.55), yt2 - 2, 14, p, ROYAL, { len: 10, w: 5, phase, knob: C.steel, pole: C.ironShade, amp: 1.5 });
}

/** The keep's great-helm dome: riveted steel, eye slits, crest and a royal plume. */
function helmDome(ctx: Ctx, cx: number, yb: number, rx: number, ry: number, p: number): void {
  // Plume behind the crest, swaying.
  const sw = wave(p) * 1.4;
  const plume = smooth([cx + 1, yb - ry - 2, cx - 3, yb - ry - 10 + sw * 0.3, cx - 11 + sw, yb - ry - 12 + sw, cx - 18 + sw * 1.5, yb - ry - 6 + sw, cx - 15 + sw, yb - ry - 3, cx - 8, yb - ry - 4, cx - 2, yb - ry + 2]);
  blob(ctx, plume, { fill: ROYAL, shade: ROYAL_D, light: tint(ROYAL, 0.4), lw: 1.5, so: [1, 1.4], lo: [0.8, 0.8] });
  strokes(ctx, [[cx - 3, yb - ry - 4, cx - 13 + sw, yb - ry - 7.5 + sw * 0.6]], tint(ROYAL, 0.45), 1);
  const d = new Path2D();
  d.moveTo(cx - rx, yb);
  d.ellipse(cx, yb, rx, ry, 0, PI, 0);
  d.closePath();
  blob(ctx, d, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.9, so: [2.4, 2], lo: [2, 2] });
  clipTo(ctx, d, () => {
    // Riveted band near the base and around the brow.
    ctx.fillStyle = C.steelShade;
    ctx.fillRect(cx - rx, yb - 4.2, rx * 2, 1.2);
    ctx.fillRect(cx - rx, yb - ry * 0.52, rx * 2, 1.1);
  });
  rivetRow(ctx, cx - rx + 2, cx + rx - 2, yb - 2.2, 3.6);
  // Eye slits either side of the crest + breaths on the right.
  for (const s of [-1, 1]) flat(ctx, rrect(cx + s * 2.2 - (s < 0 ? rx * 0.62 : 0), yb - ry * 0.42, rx * 0.62, 2.4, 1.2), '#2e2633', INK, 1);
  for (let i = 0; i < 3; i++) flat(ctx, circle(cx + rx * 0.45 + (i % 2) * 2, yb - ry * 0.18 + Math.floor(i / 2) * 2.2, 0.7), '#2e2633', false);
  // Crest ridge.
  const crest = smooth([cx - 1.6, yb - 1, cx - 1.8, yb - ry * 0.7, cx, yb - ry - 1.5, cx + 1.8, yb - ry * 0.7, cx + 1.6, yb - 1]);
  blob(ctx, crest, { fill: C.steelLight, shade: C.steelShade, lw: 1.2, so: [0.6, 0.6], lo: [0.4, 0.4] });
  flat(ctx, ellipse(cx - rx * 0.45, yb - ry * 0.72, 2.6, 1.4, -0.6), '#ffffff', false);
}

function paintBastion(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const top = plinth(ctx, { rx: 37, ry: 14, h: 7, side: COOL, top: COOL_L, courses: 2, blocks: 11, seed: 41, trim: C.steel });
  const yb = top + 12;

  // Central keep behind the curtain wall: wide stone block under a great-helm dome.
  const keep = rrect(-18, -52, 36, 26, 0.5);
  stoneWall(ctx, keep, -18, -52, 18, -26, 6.5, 4.4, COOL, 44);
  clipTo(ctx, keep, () => {
    const g = ctx.createLinearGradient(-18, 0, 18, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.15)');
    g.addColorStop(0.6, 'rgba(43,24,48,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.28)');
    ctx.fillStyle = g;
    ctx.fill(keep);
  });
  ink(ctx, keep, 1.8);
  helmDome(ctx, 0, -51, 17, 19, p);
  blob(ctx, rrect(-19.5, -53, 39, 3.2, 1), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3, so: [0.5, 0.8], lo: [0.3, 0.5] });
  rivetRow(ctx, -17, 17, -51.4, 3.6);
  // Royal banner on the keep face.
  banner(ctx, 0, -50, 12, 20, p, ROYAL, C.steel, {
    emblem: (cx, cy) => {
      const s = new Path2D();
      s.moveTo(cx - 3.2, cy - 3.6);
      s.lineTo(cx + 3.2, cy - 3.6);
      s.lineTo(cx + 3.2, cy + 1);
      s.quadraticCurveTo(cx, cy + 4.8, cx - 3.2, cy + 1);
      s.closePath();
      blob(ctx, s, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 0.9, so: [0.5, 0.5], lo: [0.4, 0.4] });
      flat(ctx, rrect(cx - 0.6, cy - 3, 1.2, 6, 0.4), ROYAL_D, false);
    },
    rod: C.ironShade,
  });
  slit(ctx, -13, -42, 7);
  slit(ctx, 13, -42, 7);

  // Curtain wall, battered, with steel-capped merlons.
  const wt = -30;
  const wall = poly([-31, yb, -28, wt, 28, wt, 31, yb]);
  stoneWall(ctx, wall, -31, wt, 31, yb, 7.5, 4.8, COOL, 42);
  clipTo(ctx, wall, () => {
    const g = ctx.createLinearGradient(0, wt, 0, yb);
    g.addColorStop(0, 'rgba(255,246,220,0.15)');
    g.addColorStop(1, 'rgba(43,24,48,0.2)');
    ctx.fillStyle = g;
    ctx.fill(wall);
  });
  ink(ctx, wall, 2);
  for (let i = 0; i < 7; i++) {
    const mx = -26 + i * 8;
    blob(ctx, rrect(mx, wt - 7, 5.6, 7.5, 0.6), { fill: COOL_L, shade: COOL, lw: 1.5, so: [1, 0.8], lo: [0.7, 0.7] });
    blob(ctx, rrect(mx - 0.6, wt - 8.4, 6.8, 2.4, 1), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.1, so: [0.4, 0.6], lo: [0.3, 0.4] });
  }
  blob(ctx, rrect(-29, wt - 0.5, 58, 3.2, 0.8), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3, so: [0.5, 0.8], lo: [0.3, 0.5] });
  rivetRow(ctx, -26, 26, wt + 1.1, 3.4);

  // Tower shields set into the wall.
  towerShield(ctx, -14, yb - 17, 8, 17);
  towerShield(ctx, 14, yb - 17, 8, 17);

  // Riveted steel-and-blue gate.
  const gw = 18;
  const gh = 23;
  const hood = new Path2D();
  hood.moveTo(-gw / 2 - 2.8, yb);
  hood.lineTo(-gw / 2 - 2.8, yb - gh + 6);
  hood.quadraticCurveTo(0, yb - gh - 6.5, gw / 2 + 2.8, yb - gh + 6);
  hood.lineTo(gw / 2 + 2.8, yb);
  hood.closePath();
  blob(ctx, hood, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.6, so: [1, 1], lo: [0.7, 0.7] });
  const gate = new Path2D();
  gate.moveTo(-gw / 2, yb);
  gate.lineTo(-gw / 2, yb - gh + 6);
  gate.quadraticCurveTo(0, yb - gh - 3, gw / 2, yb - gh + 6);
  gate.lineTo(gw / 2, yb);
  gate.closePath();
  flat(ctx, gate, '#3a2418', false);
  clipTo(ctx, gate, () => {
    const g = ctx.createRadialGradient(0, yb, 0, 0, yb, 14);
    g.addColorStop(0, rgba('#ffcf73', 0.9));
    g.addColorStop(1, rgba('#ffcf73', 0));
    ctx.fillStyle = g;
    ctx.fillRect(-gw / 2, yb - gh, gw, gh);
    for (const s of [-1, 1]) {
      const lx = s < 0 ? -gw / 2 : 2.2;
      const lw2 = gw / 2 - 2.2;
      const leaf = rrect(lx, yb - gh - 4, lw2, gh + 4, 0.4);
      blob(ctx, leaf, { fill: ROYAL, shade: ROYAL_D, light: tint(ROYAL, 0.3), ink: false, so: [1, 0.6], lo: [0.8, 0.6] });
      ctx.fillStyle = C.steel;
      for (const fy of [0.18, 0.5, 0.82]) ctx.fillRect(lx, yb - gh * fy - 1.2, lw2, 2.4);
      ctx.fillStyle = C.steelLight;
      for (const fy of [0.18, 0.5, 0.82]) ctx.fillRect(lx, yb - gh * fy - 1.2, lw2, 0.6);
      for (const fy of [0.18, 0.5, 0.82]) rivetRow(ctx, lx + 1.2, lx + lw2 - 1, yb - gh * fy, 2.6);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx, yb - gh - 4, lw2, gh + 4);
    }
  });
  ink(ctx, gate, 1.6);
  blob(ctx, rrect(-11, yb - 0.6, 22, 3, 1), { fill: COOL_L, shade: COOL, lw: 1.3, so: [0.6, 0.8] });

  // Squat corner towers.
  squatTower(ctx, -29, yb + 1, 10, 41, 46, p, 0);
  squatTower(ctx, 29, yb + 1, 10, 41, 47, p, 0.5);
  tuft(ctx, -20, yb + 5.5, 0.8);
  tuft(ctx, 22, yb + 6, 0.8);
}

// ------------------------------------------------------------ Duelists' Hall

const CRIMSON = '#b8243c';
const CRIMSON_D = '#7e1428';
const WHITE = '#fbf6ec';
const WHITE_S = '#d9cfc0';
const MARBLE = '#ddd6c9';

function rapier(ctx: Ctx, x: number, y: number, a: number, len: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  flat(ctx, poly([0, -0.7, len, -0.15, len + 1.2, 0, len, 0.15, 0, 0.7]), C.steelLight, INK, 0.7);
  // Swept gold hilt.
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(-0.4, 0, 2, -PI * 0.55, PI * 0.55);
  ctx.stroke();
  flat(ctx, capsule(-0.2, -2.4, -0.2, 2.4, 0.6), C.goldShade, INK, 0.5);
  flat(ctx, capsule(-1, 0, -3.6, 0, 0.7), CRIMSON_D, INK, 0.5);
  flat(ctx, circle(-4.2, 0, 0.9), C.gold, INK, 0.5);
  ctx.restore();
}

function topiary(ctx: Ctx, x: number, yb: number): void {
  blob(ctx, poly([x - 2.8, yb - 4.5, x + 2.8, yb - 4.5, x + 2, yb, x - 2, yb]), { fill: CRIMSON, shade: CRIMSON_D, lw: 1.1, so: [0.6, 0.6], lo: [0.4, 0.4] });
  flat(ctx, rrect(x - 3.2, yb - 5.4, 6.4, 1.6, 0.6), WHITE, INK, 0.8);
  flat(ctx, capsule(x, yb - 5, x, yb - 8, 0.5), C.woodShade, false);
  blob(ctx, circle(x, yb - 10.5, 3.6), { fill: C.leaf, shade: C.leafShade, light: C.leafLight, lw: 1.1, so: [0.9, 0.9], lo: [0.7, 0.7] });
}

function paintDuelist(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const top = plinth(ctx, { rx: 33, ry: 13, h: 6, side: MARBLE, top: '#f0ebe1', courses: 2, blocks: 9, seed: 51, trim: CRIMSON });
  const yb = top + 10;

  // Slender spire tower behind the right of the hall.
  pennant(ctx, 18, -88, 12, p, CRIMSON, { len: 20, w: 8, swallow: true, stripe: WHITE, knob: C.gold, pole: C.goldShade });
  const tw = rrect(10, -62, 16, 40, 0.5);
  blob(ctx, tw, { fill: WHITE, shade: WHITE_S, light: '#ffffff', lw: 1.8, so: [2.4, 1.2] });
  for (let i = 0; i < 6; i++) {
    const qy = -60 + i * 6.4;
    const wq = i % 2 ? 3 : 4.4;
    flat(ctx, rrect(10, qy, wq, 3.6, 0.5), CRIMSON, INK, 0.9);
    flat(ctx, rrect(26 - wq, qy + (i % 2 ? 0 : 3.2) - (i % 2 ? 0 : 3.2), wq, 3.6, 0.5), CRIMSON_D, INK, 0.9);
  }
  lampWindow(ctx, 18, -48, 4.6, 9, { arch: true, frame: CRIMSON_D, flick: wave(p, 1, 0.2) });
  blob(ctx, rrect(8.5, -65, 19, 4, 1), { fill: WHITE, shade: WHITE_S, lw: 1.4, so: [0.6, 0.8] });
  ctx.fillStyle = C.gold;
  ctx.fillRect(9, -62.4, 18, 0.9);
  const spire = poly([8.5, -64, 18, -92, 27.5, -64]);
  tiles(ctx, spire, 8, -92, 28, -64, 3.4, 3.6, CRIMSON, 52);
  flat(ctx, poly([18, -92, 27.5, -64, 22, -64]), rgba(CRIMSON_D, 0.6), false);
  ink(ctx, spire, 1.7);

  // Main hall: white walls, crimson wainscot, pilasters.
  const x0 = -24;
  const x1 = 24;
  const wt = yb - 30;
  const wall = rrect(x0, wt, x1 - x0, yb - wt, 0.6);
  blob(ctx, wall, { fill: WHITE, shade: WHITE_S, light: '#ffffff', lw: 1.9, so: [2.4, 1.4] });
  const wains = rrect(x0, yb - 5, x1 - x0, 5, 0.6);
  stoneWall(ctx, wains, x0, yb - 5, x1, yb, 6, 2.5, MARBLE, 53);
  ink(ctx, wains, 1.4);
  ctx.fillStyle = CRIMSON;
  ctx.fillRect(x0 + 1, yb - 6.2, x1 - x0 - 2, 1.4);
  for (const px of [x0 + 1.8, -9.5, 9.5, x1 - 1.8]) {
    blob(ctx, rrect(px - 1.8, wt + 1, 3.6, yb - wt - 6, 0.6), { fill: WHITE, shade: WHITE_S, light: '#ffffff', lw: 1, so: [0.8, 0.5], lo: [0.5, 0.5] });
    flat(ctx, rrect(px - 2.4, wt + 0.5, 4.8, 2, 0.6), WHITE_S, INK, 0.8);
  }
  // Tall arched windows.
  lampWindow(ctx, -16.5, yb - 15.5, 6, 13, { arch: true, frame: CRIMSON_D, flick: wave(p, 1) });
  lampWindow(ctx, 16.5, yb - 15.5, 6, 13, { arch: true, frame: CRIMSON_D, flick: wave(p, 1, 0.5) });
  for (const wx of [-16.5, 16.5]) blob(ctx, poly([wx - 1.4, yb - 25, wx + 1.4, yb - 25, wx + 1, yb - 22.4, wx - 1, yb - 22.4]), { fill: C.gold, shade: C.goldShade, lw: 0.8, so: [0.4, 0.4], lo: [0.3, 0.3] });

  // Door in a striped crimson/white arch.
  const dw = 12;
  const dh = 18;
  for (let i = 0; i < 9; i++) {
    const a0 = PI + (i / 9) * PI;
    const a1 = PI + ((i + 1) / 9) * PI;
    const cy = yb - dh + dw / 2;
    const v = new Path2D();
    v.arc(0, cy, dw / 2 + 3.4, a0, a1);
    v.arc(0, cy, dw / 2, a1, a0, true);
    v.closePath();
    flat(ctx, v, i % 2 ? WHITE : CRIMSON, INK, 0.9);
  }
  flat(ctx, rrect(-dw / 2 - 3.4, yb - dh + dw / 2, 3.4, dh - dw / 2, 0.4), WHITE_S, INK, 1);
  flat(ctx, rrect(dw / 2, yb - dh + dw / 2, 3.4, dh - dw / 2, 0.4), WHITE_S, INK, 1);
  door(ctx, 0, yb, dw, dh, { arch: true, double: true, fill: CRIMSON, open: 0.5, straps: C.gold });
  topiary(ctx, -11.5, yb + 1.5);
  topiary(ctx, 11.5, yb + 1.5);

  // Crimson hipped roof with a round dormer.
  const ey = wt + 2;
  const ry = -50;
  const roof = poly([-30, ey, -13, ry, 13, ry, 30, ey]);
  tiles(ctx, roof, -30, ry, 30, ey, 4, 4.6, CRIMSON, 54);
  flat(ctx, poly([-30, ey, -30.5, ey - 8, -13, ry]), tint(CRIMSON, 0.25), INK, 1.5);
  flat(ctx, poly([30, ey, 30.5, ey - 8, 13, ry]), CRIMSON_D, INK, 1.5);
  blob(ctx, rrect(-31, ey - 1, 62, 3.2, 1.2), { fill: WHITE, shade: WHITE_S, lw: 1.4, so: [0.5, 1], lo: [0.3, 0.5] });
  ctx.fillStyle = C.gold;
  ctx.fillRect(-30, ey + 1, 60, 0.8);
  blob(ctx, capsule(-13.5, ry, 13.5, ry, 1.7), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.3, so: [0.5, 0.8], lo: [0.3, 0.5] });
  // Dormer with oculus.
  const dorm = new Path2D();
  dorm.moveTo(-6, ey - 3);
  dorm.lineTo(-6, ey - 12);
  dorm.arc(0, ey - 12, 6, PI, 0);
  dorm.lineTo(6, ey - 3);
  dorm.closePath();
  blob(ctx, dorm, { fill: WHITE, shade: WHITE_S, lw: 1.5, so: [1.2, 0.8] });
  lampWindow(ctx, 0, ey - 11, 6, 6, { round: true, frame: CRIMSON_D, flick: wave(p, 1, 0.7) });
  const hoodP = new Path2D();
  hoodP.arc(0, ey - 12, 8, PI * 1.02, PI * 1.98);
  hoodP.arc(0, ey - 12, 6, PI * 1.98, PI * 1.02, true);
  hoodP.closePath();
  flat(ctx, hoodP, CRIMSON, INK, 1.2);
  // Ridge pennants.
  pennant(ctx, -13, ry, 10, p, WHITE, { len: 9, w: 5, stripe: CRIMSON, phase: 0.3, knob: C.gold, amp: 1.4 });
  pennant(ctx, 13, ry, 10, p, WHITE, { len: 9, w: 5, stripe: CRIMSON, phase: 0.6, knob: C.gold, amp: 1.4 });
  bunting(ctx, -29, ey + 3, 29, ey + 3, 3.4, [CRIMSON, WHITE], p, 9);

  // Crossed-rapier sign on a scrolled iron bracket at the left corner.
  const bx = -24;
  const by = wt + 6;
  strokes(ctx, [[bx, by, bx - 13, by]], INK, 2.2);
  strokes(ctx, [[bx, by, bx - 13, by]], C.iron, 1.1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(bx - 4, by + 3, 3, -PI / 2, PI * 0.6);
  ctx.stroke();
  const sw = wave(p, 1, 0.1) * 0.06;
  ctx.save();
  ctx.translate(bx - 8.5, by);
  ctx.rotate(sw);
  strokes(ctx, [[-4, 0, -4, 3.5], [4, 0, 4, 3.5]], C.ironShade, 0.8);
  blob(ctx, circle(0, 9.5, 6.6), { fill: CRIMSON, shade: CRIMSON_D, lw: 1.3, so: [0.8, 0.8], lo: [0.6, 0.6] });
  blob(ctx, circle(0, 9.5, 5.2), { fill: WHITE, shade: WHITE_S, lw: 0.9, so: [0.6, 0.6], lo: [0.4, 0.4] });
  rapier(ctx, -3.4, 13.2, -PI / 4, 9);
  rapier(ctx, 3.4, 13.2, -PI * 0.75, 9);
  ctx.restore();
  tuft(ctx, -28, yb + 4, 0.8);
  // Straw fencing dummy with a rapier stuck in it.
  const dx = 27;
  const dy = yb + 3;
  flat(ctx, capsule(dx, dy, dx, dy - 18, 1), C.woodShade, INK, 1);
  flat(ctx, capsule(dx - 5.4, dy - 12, dx + 5.4, dy - 12, 0.9), C.wood, INK, 1);
  blob(ctx, ellipse(dx, dy - 8.6, 3.6, 5), { fill: C.thatch, shade: C.thatchShade, lw: 1.2, so: [0.8, 0.9], lo: [0.6, 0.6] });
  flat(ctx, circle(dx + 0.3, dy - 9, 2.2), WHITE, INK, 0.8);
  flat(ctx, circle(dx + 0.3, dy - 9, 1.2), CRIMSON, false);
  blob(ctx, circle(dx, dy - 16, 2.6), { fill: C.thatch, shade: C.thatchShade, lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  strokes(ctx, [[dx - 2.4, dy - 4.4, dx - 1, dy - 3.2], [dx + 2.6, dy - 4.4, dx + 1.4, dy - 3.4]], C.thatchShade, 0.8);
  rapier(ctx, dx + 7.5, dy - 14.5, PI * 0.78, 7.4);
  tuft(ctx, 22, yb + 6, 0.8);
}

// ------------------------------------------------------------ Pikewall Barracks

const OCHRE = '#c8902e';
const OCHRE_D = '#8f5f1c';
const ORANGE = '#ec7424';
const ORANGE_D = '#b24c14';

function halberd(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, tassel?: string): void {
  const a = Math.atan2(y1 - y0, x1 - x0);
  flat(ctx, capsule(x0, y0, x1, y1, 1), C.woodShade, INK, 1.1);
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(a + PI / 2);
  // Top spike, crescent axe (right), back hook (left).
  blob(ctx, poly([-1, 0.5, 0, -8, 1, 0.5]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1, so: [0.4, 0.4], lo: [0.3, 0.3] });
  blob(ctx, smooth([0.6, -1.6, 5.4, -4.6, 7.2, 0.8, 5.4, 6, 0.6, 3.6]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.1, so: [0.7, 0.7], lo: [0.5, 0.5] });
  flat(ctx, poly([-0.6, -0.4, -4.4, 1.4, -0.6, 2.6]), C.steelShade, INK, 0.9);
  flat(ctx, rrect(-1.3, 3.4, 2.6, 2, 0.5), C.ironShade, INK, 0.7);
  if (tassel) flat(ctx, smooth([0, 5.4, 1.8, 8, 0.6, 10.6, -1.4, 8]), tassel, INK, 0.8);
  ctx.restore();
}

function paintPike(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const rnd = prand(61);
  // Earth rampart with a stone toe.
  const top = plinth(ctx, { rx: 33, ry: 13, h: 5, side: '#a8794a', top: '#d3ad73', courses: 1, blocks: 12, seed: 62 });
  flat(ctx, ellipse(0, top, 27, 10), rgba('#b48a56', 0.6), false);
  const cy = top;
  const rx = 28.5;
  const ry = 10.5;

  // Back palisade arc.
  const back: [number, number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const a = PI + 0.04 * PI + (i / 14) * 0.92 * PI;
    back.push([Math.cos(a) * rx, cy + Math.sin(a) * ry + 1, 15 + rnd() * 4]);
  }
  back.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h] of back) logPost(ctx, x, y, y - h, 2.2, { pointed: true, fill: mix(OCHRE, OCHRE_D, 0.35), lw: 1.3 });

  // Watch platform at the back-left.
  const wx = -19;
  const deck = -46;
  for (const [sx, sy] of [[-27, -13], [-11, -13]] as const) logPost(ctx, sx, sy, deck + 2, 1.5, { fill: OCHRE_D, lw: 1.2 });
  strokes(ctx, [[-26, -16, -12, -38], [-12, -16, -26, -38]], OCHRE_D, 1.6);
  for (const [sx, sy] of [[-28, -9], [-10, -9]] as const) logPost(ctx, sx, sy, deck + 2, 1.7, { fill: OCHRE, lw: 1.3 });
  strokes(ctx, [[-27, -13, -11, -34], [-11, -13, -27, -34]], INK, 2.2);
  strokes(ctx, [[-27, -13, -11, -34], [-11, -13, -27, -34]], OCHRE, 1.2);
  blob(ctx, rrect(wx - 12, deck - 1, 24, 5, 1.2), { fill: tint(OCHRE, 0.2), shade: OCHRE_D, lw: 1.5, so: [0.6, 1.2] });
  strokes(ctx, [[wx - 6, deck - 0.5, wx - 6, deck + 3.6], [wx, deck - 0.5, wx, deck + 3.6], [wx + 6, deck - 0.5, wx + 6, deck + 3.6]], OCHRE_D, 0.8);
  // Railing + canopy posts.
  for (const rx2 of [wx - 11, wx - 4, wx + 4, wx + 11]) flat(ctx, capsule(rx2, deck - 1, rx2, deck - 7, 0.8), OCHRE_D, INK, 0.9);
  flat(ctx, capsule(wx - 11.5, deck - 6.5, wx + 11.5, deck - 6.5, 1.1), OCHRE, INK, 1.1);
  for (const rx2 of [wx - 10.5, wx + 10.5]) flat(ctx, capsule(rx2, deck - 7, rx2, deck - 15, 0.8), OCHRE_D, INK, 0.9);
  // Horn hanging from the rail.
  blob(ctx, smooth([wx + 2, deck - 6, wx + 7, deck - 3.6, wx + 9, deck - 6.4, wx + 7.6, deck - 4.4]), { fill: C.cream, shade: C.creamShade, lw: 0.9, so: [0.4, 0.4], lo: [0.3, 0.3] });
  // Orange canvas canopy with a scalloped hem.
  const cTop = deck - 32;
  const canopy = poly([wx - 14, deck - 14, wx, cTop, wx + 14, deck - 14]);
  blob(ctx, canopy, { fill: ORANGE, shade: ORANGE_D, light: tint(ORANGE, 0.35), lw: 1.6, so: [2, 1], lo: [1.4, 1] });
  clipTo(ctx, canopy, () => {
    ctx.fillStyle = rgba(tint(ORANGE, 0.45), 0.9);
    ctx.beginPath();
    ctx.moveTo(wx, cTop);
    ctx.lineTo(wx - 5, deck - 14);
    ctx.lineTo(wx + 1, deck - 14);
    ctx.closePath();
    ctx.fill();
  });
  ink(ctx, canopy, 1.6);
  for (let i = 0; i < 5; i++) {
    const sx = wx - 14 + i * 5.6;
    flat(ctx, ellipse(sx + 2.8, deck - 14, 2.8, 2.2), i % 2 ? ORANGE : OCHRE, INK, 1);
  }
  flat(ctx, rrect(wx - 14.5, deck - 15.4, 29, 2.2, 1), ORANGE_D, INK, 1);
  pennant(ctx, wx, cTop, 12, p, ORANGE, { len: 15, w: 7, swallow: true, stripe: OCHRE, knob: C.gold, pole: C.woodShade });

  // Halberds bristling behind the front wall.
  flat(ctx, capsule(-6, -30, 30, -27, 1.2), OCHRE_D, INK, 1.1);
  halberd(ctx, -4, -8, -6, -54, ORANGE);
  halberd(ctx, 3, -6, 3.5, -60);
  halberd(ctx, 10, -6, 12, -55, ORANGE);
  halberd(ctx, 17, -8, 19.5, -58);
  halberd(ctx, 24, -8, 27.5, -50, ORANGE);

  // Front palisade arc (gate gap in the middle).
  const front: [number, number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const a = 0.04 * PI + (i / 16) * 0.92 * PI;
    const x = Math.cos(a) * rx;
    if (Math.abs(x) < 8) continue;
    front.push([x, cy + Math.sin(a) * ry + 2, 19 + rnd() * 4]);
  }
  front.sort((a, b) => a[1] - b[1]);
  for (const [x, y, h] of front) {
    logPost(ctx, x, y, y - h, 2.4, { pointed: true, fill: OCHRE, lw: 1.4 });
    // Painted orange band.
    flat(ctx, rrect(x - 2.4, y - h + 6.2, 4.8, 2, 0.4), ORANGE, INK, 0.8);
  }
  // Cross rail binding the front logs.
  strokes(ctx, [[-28, cy - 3, -9, cy + 4], [9, cy + 4, 28, cy - 3]], INK, 2.6);
  strokes(ctx, [[-28, cy - 3, -9, cy + 4], [9, cy + 4, 28, cy - 3]], OCHRE_D, 1.4);

  // Orange banners on the wall.
  banner(ctx, -18, cy - 13, 7, 13, p, ORANGE, OCHRE, { amp: 0.8, tail: 'point', rod: OCHRE_D });
  banner(ctx, 18, cy - 13, 7, 13, p, ORANGE, OCHRE, { amp: 0.8, tail: 'point', rod: OCHRE_D, phase: 0.4 });

  // Gate: heavy posts, a lintel with crossed halberd heads, open doors.
  const gyb = cy + ry + 2;
  door(ctx, 0, gyb, 13, 17, { double: true, fill: OCHRE, open: 0.85, straps: C.ironShade });
  logPost(ctx, -8.8, gyb + 0.5, gyb - 29, 2.8, { pointed: true, fill: OCHRE, lw: 1.5 });
  logPost(ctx, 8.8, gyb + 0.5, gyb - 29, 2.8, { pointed: true, fill: OCHRE, lw: 1.5 });
  flat(ctx, rrect(-11.4, gyb - 22.5, 5.2, 2.2, 0.4), ORANGE, INK, 0.8);
  flat(ctx, rrect(6.2, gyb - 22.5, 5.2, 2.2, 0.4), ORANGE, INK, 0.8);
  logBeam(ctx, -11, gyb - 18.5, 11, gyb - 18.5, 2, OCHRE, false);
  // Crossed halberd plaque.
  blob(ctx, rrect(-4.4, gyb - 24.2, 8.8, 6, 1.4), { fill: ORANGE, shade: ORANGE_D, lw: 1.2, so: [0.6, 0.6], lo: [0.4, 0.4] });
  strokes(ctx, [[-3, gyb - 19, 3, gyb - 23.6], [3, gyb - 19, -3, gyb - 23.6]], INK, 1.6);
  strokes(ctx, [[-3, gyb - 19, 3, gyb - 23.6], [3, gyb - 19, -3, gyb - 23.6]], C.steelLight, 0.7);
  torch(ctx, -8.8, gyb - 33.5, p, 4.6);
  torch(ctx, 8.8, gyb - 33.5, (p + 0.5) % 1, 4.6);
  tuft(ctx, -14, gyb + 1.5, 0.8);
  tuft(ctx, 20, gyb - 1, 0.8);
}

// ------------------------------------------------------------ Boar Rider Lodge

const MOSS = '#6f8f37';
const MOSS_D = '#4a6526';
const BARK = '#7a4e2c';
const BONE = '#efe3c4';
const MUD = '#6e4a2c';

function boarSkull(ctx: Ctx, x: number, y: number): void {
  // Tusks first (behind the snout), curving up and out.
  for (const s of [-1, 1]) {
    const tusk = smooth([x + s * 2.2, y + 3.4, x + s * 6.8, y + 3.6, x + s * 9.8, y - 1.6, x + s * 9.6, y - 5.8, x + s * 8.4, y - 1.8, x + s * 5.8, y + 1, x + s * 2.4, y + 1.6]);
    blob(ctx, tusk, { fill: '#fff6e0', shade: '#cdbb95', light: '#ffffff', lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  }
  // Cranium + brow.
  blob(ctx, smooth([x - 6, y - 3, x - 5, y - 7, x, y - 8.4, x + 5, y - 7, x + 6, y - 3, x + 3.6, y + 0.6, x - 3.6, y + 0.6]), { fill: BONE, shade: '#c9b68c', light: '#fffaf0', lw: 1.3, so: [0.9, 0.9], lo: [0.7, 0.7] });
  // Snout.
  blob(ctx, smooth([x - 3.2, y - 1, x + 3.2, y - 1, x + 3.6, y + 4.6, x, y + 5.6, x - 3.6, y + 4.6]), { fill: BONE, shade: '#c9b68c', light: '#fffaf0', lw: 1.2, so: [0.7, 0.8], lo: [0.5, 0.5] });
  flat(ctx, ellipse(x - 1.3, y + 3.6, 0.8, 1), '#3a2418', false);
  flat(ctx, ellipse(x + 1.3, y + 3.6, 0.8, 1), '#3a2418', false);
  // Eye sockets + crack.
  flat(ctx, ellipse(x - 2.7, y - 3.6, 1.7, 1.3, 0.3), '#3a2418', false);
  flat(ctx, ellipse(x + 2.7, y - 3.6, 1.7, 1.3, -0.3), '#3a2418', false);
  strokes(ctx, [[x + 1, y - 8, x + 1.8, y - 6.4, x + 1, y - 5.4]], '#a8946a', 0.7);
  // Leather thong + feathers.
  strokes(ctx, [[x - 6, y - 3.6, x - 8.4, y + 1.6]], C.leatherShade, 1);
  blob(ctx, smooth([x - 8.6, y + 1.2, x - 10, y + 5, x - 8.8, y + 7.6, x - 7.8, y + 4.4]), { fill: MOSS, shade: MOSS_D, lw: 0.8, so: [0.4, 0.4], lo: [0.3, 0.3] });
}

function paintBoar(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const rnd = prand(71);
  // Muddy earth mound with a few stones.
  const top = plinth(ctx, { rx: 33, ry: 13, h: 5, side: '#8f6440', top: '#b88a58', courses: 1, blocks: 10, seed: 72 });
  for (let i = 0; i < 6; i++) flat(ctx, ellipse(-24 + rnd() * 30, top - 4 + rnd() * 9, 2.6 + rnd() * 2, 1.2 + rnd() * 0.6), rgba(MUD, 0.35), false);
  const yb = top + 8;

  // Moss-green banner pole at the back-left.
  const poleTop = -80;
  flat(ctx, capsule(-29, top + 2, -29, poleTop, 1.3), BARK, INK, 1.2);
  banner(ctx, -29, poleTop + 6, 11, 24, p, MOSS, C.leather, {
    emblem: (cx, cy) => {
      // A single curved tusk.
      blob(ctx, smooth([cx - 3.4, cy + 4.4, cx + 1.6, cy + 3.6, cx + 3.8, cy - 1, cx + 2.6, cy - 5.4, cx + 1.8, cy - 1.4, cx - 0.6, cy + 1.6, cx - 3.6, cy + 2.2]), { fill: BONE, shade: '#c9b68c', light: '#fffaf0', lw: 0.9, so: [0.5, 0.5], lo: [0.3, 0.3] });
      strokes(ctx, [[cx - 2.6, cy + 2.4, cx - 2, cy + 4.2]], C.leatherShade, 0.8);
    },
    rod: BARK,
  });
  blob(ctx, smooth([-31, poleTop + 1, -29, poleTop - 4, -27, poleTop + 1]), { fill: BONE, lw: 1, so: [0.4, 0.4], lo: [0.3, 0.3] });

  // Lodge walls: stacked horizontal logs with notched corners.
  const lx0 = -25;
  const lx1 = 19;
  const wt = yb - 22;
  flat(ctx, rrect(lx0, wt, lx1 - lx0, yb - wt, 0.5), shade(BARK, 0.3), INK, 1.8);
  for (let i = 0; i < 5; i++) {
    const ly = yb - 2.2 - i * 4.3;
    logBeam(ctx, lx0 - 1.5 - (i % 2) * 1.5, ly, lx1 + 1.5 + (i % 2) * 1.5, ly, 2.15, i % 2 ? BARK : mix(BARK, C.wood, 0.3), true);
  }
  // Little window with a moss shutter.
  lampWindow(ctx, -15, yb - 11, 5, 5, { shutters: MOSS, frame: BARK, flick: wave(p, 1) });
  // Door + log frame.
  door(ctx, 0, yb, 11, 15.5, { fill: C.wood, open: 0.5, straps: C.ironShade });
  logPost(ctx, -6.4, yb + 0.5, yb - 16.5, 1.4, { fill: BARK, lw: 1.2 });
  logPost(ctx, 6.4, yb + 0.5, yb - 16.5, 1.4, { fill: BARK, lw: 1.2 });

  // Big mossy thatch roof.
  const ey = wt + 4;
  const ry = -47;
  const roof = smooth([-35, ey + 1, -33, ey - 6, -18, ry, 10, ry, 26, ey - 6, 29, ey + 1]);
  thatch(ctx, roof, -34, ry - 2, 28, ey + 2, mix(C.thatch, C.thatchShade, 0.3), 73, -4, ry - 20, MOSS);
  ink(ctx, roof, 1.9);
  // Ridge log with crossed horn-boards at the ends.
  logBeam(ctx, -18, ry + 1.5, 10, ry + 1.5, 2, BARK, false);
  for (const [sx, s] of [[-18, -1], [10, 1]] as const) {
    strokes(ctx, [[sx - s * 1, ry + 2.5, sx + s * 3, ry - 3.5], [sx + s * 2, ry + 2.5, sx - s * 2, ry - 3.5]], INK, 2.8);
    strokes(ctx, [[sx - s * 1, ry + 2.5, sx + s * 3, ry - 3.5], [sx + s * 2, ry + 2.5, sx - s * 2, ry - 3.5]], BARK, 1.6);
  }
  fringe(ctx, [-34, ey + 1, -12, ey + 2.5, 8, ey + 2.5, 28, ey + 1], mix(C.thatch, C.thatchShade, 0.35), 3.6, 3.2, 2.6);
  // Overlapping thatch tiers up the roof.
  const ty1 = ey - 11;
  fringe(ctx, [-28.5, ty1, -10, ty1 + 1.6, 6, ty1 + 1.6, 22, ty1], mix(C.thatch, C.thatchShade, 0.22), 3, 3, 2);
  const ty2 = ey - 22;
  fringe(ctx, [-23, ty2, -8, ty2 + 1.2, 4, ty2 + 1.2, 16, ty2], mix(C.thatch, C.thatchShade, 0.12), 2.6, 2.8, 1.8);
  for (const [mx, my, mr] of [[-20, ty1 - 2, 3.4], [12, ty2 - 1, 2.6], [-6, ey - 3, 2.8]] as const) {
    blob(ctx, smooth([mx - mr, my + 1, mx - mr * 0.6, my - mr * 0.6, mx + mr * 0.5, my - mr * 0.7, mx + mr * 1.2, my + 0.6, mx, my + mr * 0.5]), { fill: MOSS, shade: MOSS_D, light: tint(MOSS, 0.35), lw: 0.9, so: [0.6, 0.7], lo: [0.5, 0.5] });
  }
  // Smoke hole with smoke.
  blob(ctx, ellipse(-5, ry + 6, 3.6, 1.6), { fill: '#3a2418', light: false, shade: false, lw: 1.2 });
  smoke(ctx, -5, ry + 3, p, { n: 3, rise: 28, drift: 7, r0: 2.2, r1: 6.2, col: '#e4dccd' });

  // Boar skull trophy over the door.
  boarSkull(ctx, 0, ey + 3.5);

  // Log pile at the front-left.
  for (const [lx, ly] of [[-24, yb + 3.5], [-19.4, yb + 3.8], [-21.8, yb - 0.4]] as const) {
    flat(ctx, circle(lx, ly, 2.4), BARK, INK, 1.2);
    flat(ctx, circle(lx, ly, 1.6), tint(C.wood, 0.4), false);
    flat(ctx, circle(lx, ly, 0.6), C.woodShade, false);
  }

  // Muddy pen with a split-rail fence at the front-right.
  const mud = smooth([14, yb + 2, 18, yb - 4, 30, yb - 6, 39, yb - 2, 38, yb + 5, 27, yb + 8, 17, yb + 7]);
  blob(ctx, mud, { fill: MUD, shade: shade(MUD, 0.3), light: mix(MUD, C.dirt, 0.4), lw: 1.3, so: [1, 1.2], lo: [1, 1] });
  flat(ctx, ellipse(27, yb + 1, 5, 1.7), rgba('#c4a27a', 0.75), false);
  flat(ctx, ellipse(25.5, yb + 0.5, 2, 0.6), rgba('#ffffff', 0.6), false);
  for (const [hx, hy] of [[20, yb + 4], [33, yb - 1], [31, yb + 5]] as const) {
    flat(ctx, ellipse(hx, hy, 0.7, 0.5), shade(MUD, 0.4), false);
    flat(ctx, ellipse(hx + 1.4, hy, 0.7, 0.5), shade(MUD, 0.4), false);
  }
  // Trough.
  blob(ctx, poly([24, yb - 7, 34, yb - 7, 33, yb - 3.6, 25, yb - 3.6]), { fill: C.wood, lw: 1.2, so: [0.6, 0.6] });
  flat(ctx, rrect(25, yb - 7.4, 8, 1.4, 0.6), C.water, INK, 0.8);
  // Fence.
  const posts: [number, number][] = [[14.5, yb + 8], [22, yb + 10.5], [30, yb + 9.8], [37.5, yb + 6], [39.5, yb - 1]];
  for (let i = 0; i < posts.length - 1; i++) {
    const [ax, ay] = posts[i];
    const [bx, by] = posts[i + 1];
    for (const h of [3.4, 7]) {
      strokes(ctx, [[ax, ay - h, bx, by - h]], INK, 2.6);
      strokes(ctx, [[ax, ay - h, bx, by - h]], mix(BARK, C.wood, 0.4), 1.4);
    }
  }
  for (const [fx, fy] of posts) logPost(ctx, fx, fy, fy - 9.5, 1.3, { fill: BARK, lw: 1.1 });
  // Moss tufts.
  tuft(ctx, -10, yb + 5.5, 0.9, MOSS_D);
  tuft(ctx, 11, yb + 6, 0.8, MOSS_D);

}

registerMilitia('militia_bastion', paintBastion);
registerMilitia('militia_duelist', paintDuelist);
registerMilitia('militia_pike', paintPike);
registerMilitia('militia_boar', paintBoar);

