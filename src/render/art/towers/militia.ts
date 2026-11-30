// Militia towers, tiers 1-3: Militia Post (log hut), Garrison (timber hall),
// Barracks Keep (stone keep). Soldiers are separate units, so these are body
// sprites only; each has a door at the front-bottom where soldiers walk out
// near (0, +6). Idle loops: flags, smoke, torch flicker.

import { registerSprite, registerTowerArt, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, glow, poly, prand, rrect, smooth, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint } from '../palette';
import {
  PI,
  banner,
  barrel,
  clipTo,
  cone,
  conePath,
  crate,
  crownEmblem,
  door,
  drumSide,
  bush,
  fieldstoneBase,
  flagPath,
  fringe,
  ink,
  lampWindow,
  logPost,
  pennant,
  plinth,
  roundShield,
  slit,
  smoke,
  stoneWall,
  strokes,
  thatch,
  tiles,
  torch,
  tuft,
} from './militia-kit';

/** Tower body box shared by every militia / artillery body. */
export const BODY_BOX = { w: 110, h: 130, ax: 55, ay: 104 } as const;

const TIMBER = '#6e4426';
const PLASTER = '#f3e5c5';

// ------------------------------------------------------------ helpers

/** Cylinder of vertical logs (hut walls). */
function logCylinder(ctx: Ctx, cx: number, yb: number, rx: number, ry: number, h: number, fill: string, n = 9): Path2D {
  const side = drumSide(rx, ry, yb, yb - h, cx);
  flat(ctx, side, fill, false);
  clipTo(ctx, side, () => {
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * PI;
      const a1 = ((k + 1) / n) * PI;
      const x0 = cx + Math.cos(a1) * rx;
      const x1 = cx + Math.cos(a0) * rx;
      const col = k % 2 ? fill : mix(fill, C.woodLight, 0.18);
      ctx.fillStyle = col;
      ctx.fillRect(x0, yb - h - ry - 2, x1 - x0, h + ry * 2 + 4);
      // Rounded log: light left edge, dark right edge.
      ctx.fillStyle = rgba(tint(fill, 0.55), 0.6);
      ctx.fillRect(x0 + 0.5, yb - h - ry, Math.max(0.6, (x1 - x0) * 0.22), h + ry * 2);
      ctx.fillStyle = rgba(shade(fill, 0.45), 0.55);
      ctx.fillRect(x1 - Math.max(0.6, (x1 - x0) * 0.25), yb - h - ry, Math.max(0.6, (x1 - x0) * 0.25), h + ry * 2);
      ctx.strokeStyle = shade(fill, 0.5);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(x1, yb - h - ry);
      ctx.lineTo(x1, yb + ry);
      ctx.stroke();
      // A knot here and there.
      if (k % 3 === 1) flat(ctx, ellipse((x0 + x1) / 2, yb - h * 0.45 + Math.sin(a0) * ry, 0.8, 1.1), shade(fill, 0.45), false);
    }
    const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    g.addColorStop(0, 'rgba(43,24,48,0.25)');
    g.addColorStop(0.3, 'rgba(255,246,220,0.08)');
    g.addColorStop(0.7, 'rgba(43,24,48,0.05)');
    g.addColorStop(1, 'rgba(43,24,48,0.38)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - rx, yb - h - ry, rx * 2, h + ry * 2);
  });
  ink(ctx, side, 1.8);
  return side;
}

/** A leaning spear (shaft + steel leaf head). */
function spear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, ribbon?: string): void {
  const a = Math.atan2(y1 - y0, x1 - x0);
  flat(ctx, capsule(x0, y0, x1, y1, 0.95), C.woodShade, INK, 1.1);
  ctx.save();
  ctx.translate(x1, y1);
  ctx.rotate(a + PI / 2);
  blob(ctx, smooth([0, -7.5, 2.1, -3, 1.2, 0.8, 0, 1.6, -1.2, 0.8, -2.1, -3]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.1, so: [0.6, 0.6], lo: [0.5, 0.5] });
  flat(ctx, rrect(-1.4, 1.2, 2.8, 1.6, 0.5), C.leatherShade, INK, 0.8);
  if (ribbon) {
    flat(ctx, smooth([0.8, 2.4, 4.2, 4, 3.6, 6.6, 1.8, 4.8, 0, 3.4]), ribbon, INK, 0.8);
  }
  ctx.restore();
}

/** Hanging iron lantern with a warm glow. */
function lantern(ctx: Ctx, x: number, y: number, flick: number): void {
  strokes(ctx, [[x - 2, y - 4, x, y - 4, x, y - 2]], C.ironShade, 0.9);
  glow(ctx, x, y + 1.5, 7 + flick, '#ffb347', 0.5);
  flat(ctx, rrect(x - 1.8, y - 1.4, 3.6, 5, 0.8), '#ffd27a', INK, 1);
  flat(ctx, rrect(x - 0.7, y - 0.2, 1.4, 2.6, 0.5), '#fff6cf', false);
  flat(ctx, poly([x - 2.4, y - 1.2, x, y - 3, x + 2.4, y - 1.2]), C.ironShade, INK, 0.9);
  flat(ctx, rrect(x - 2, y + 3.4, 4, 1, 0.4), C.ironShade, INK, 0.7);
}

// ------------------------------------------------------------ militia1: Militia Post

function paintMilitia1(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const top = fieldstoneBase(ctx, 31, 12.5, 4, C.dirt, 11);
  const rnd = prand(5);

  // Palisade wing at the back-left.
  for (let i = 0; i < 5; i++) {
    const x = -31 + i * 3.6;
    logPost(ctx, x, top - 4 + i * -0.6, top - 20 - rnd() * 4 + i * -0.6, 2, { pointed: true, fill: mix(C.wood, C.woodShade, 0.25), lw: 1.3 });
  }
  // Pennant pole behind the fence.
  pennant(ctx, -24, top - 6, 76, p, C.blue, { len: 18, w: 8.5, swallow: true, stripe: C.cream, knob: C.woodLight });

  // Hut walls.
  const hy = top;
  logCylinder(ctx, 0, hy, 18, 7, 21, C.wood, 9);
  // Round shield hung by the door, and a lantern.
  roundShield(ctx, -11.5, hy - 10, 4.4, C.blue, C.woodLight, C.steel);
  lantern(ctx, 9.5, hy - 12.5, wave(p, 2) * 0.8);
  // Door with a log lintel.
  door(ctx, 0, hy + 7, 10, 14.5, { fill: C.woodLight, open: 0.55, straps: C.ironShade });
  flat(ctx, capsule(-6.5, hy - 7.6, 6.5, hy - 7.6, 1.4), C.woodShade, INK, 1.2);
  flat(ctx, rrect(-6.5, hy + 6, 13, 2, 0.8), mix(C.stone, C.stoneShade, 0.3), INK, 1);

  // Thatched cone roof.
  const rcx = 0;
  const rcy = hy - 21;
  const roof = conePath(rcx, rcy, 25, 9.5, -1, -62);
  thatch(ctx, roof, -26, -64, 26, rcy + 10, C.thatch, 17, -1, -64);
  ink(ctx, roof, 1.9);
  // Shaggy eaves, then overlapping thatch tiers up the cone, then a rope tie.
  const arc = (t: number, n = 12): number[] => {
    const pts: number[] = [];
    const cy = -62 + (rcy + 62) * t;
    for (let i = 0; i <= n; i++) {
      const a = PI - (i / n) * PI;
      pts.push(rcx - 1 * (1 - t) + Math.cos(a) * 25.6 * t, cy + Math.sin(a) * 9.5 * t);
    }
    return pts;
  };
  fringe(ctx, arc(1), C.thatch, 3.4, 3.2, 2.4);
  fringe(ctx, arc(0.7, 10), tint(C.thatch, 0.06), 2.8, 3, 2);
  fringe(ctx, arc(0.43, 8), tint(C.thatch, 0.12), 2.4, 2.8, 1.8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  const tie = poly(arc(0.2, 6), false);
  ctx.stroke(tie);
  ctx.strokeStyle = C.thatchShade;
  ctx.lineWidth = 1.4;
  ctx.stroke(tie);
  // Top-knot.
  blob(ctx, smooth([-4, -60, -2.5, -67, -0.5, -70, 1.6, -67.5, 2.6, -61]), { fill: tint(C.thatch, 0.1), shade: C.thatchShade, lw: 1.4 });
  flat(ctx, capsule(-3.6, -61.6, 2.6, -61.6, 1), C.woodShade, INK, 0.9);
  strokes(ctx, [[-0.6, -69.5, -2.5, -73], [0.4, -69.8, 1.2, -73.6], [1.4, -68.6, 3.6, -71.4]], C.thatchShade, 1.1);
  // Stubby clay chimney poking through the thatch.
  blob(ctx, poly([8, -38, 8.6, -49, 14.4, -49, 15, -38.5]), { fill: '#b9703f', shade: '#8a4c2a', lw: 1.5 });
  flat(ctx, rrect(7.2, -51, 8.6, 2.6, 1), '#c98450', INK, 1.2);
  strokes(ctx, [[8.6, -44, 14.6, -44]], '#8a4c2a', 0.8);
  flat(ctx, ellipse(11.5, -50.8, 2.8, 0.9), '#3a2418', false);
  fringe(ctx, [7, -38.4, 11.5, -37.4, 16, -38.8], C.thatch, 2.4, 2.2, 1.6);
  smoke(ctx, 11.5, -53, p, { n: 3, rise: 30, drift: 8, r0: 2, r1: 5.6 });

  // Spear rack on the right.
  const rb = top + 9;
  logPost(ctx, 21, rb, rb - 17, 1.4, { fill: C.woodShade, lw: 1.2 });
  logPost(ctx, 33, rb - 1, rb - 18, 1.4, { fill: C.woodShade, lw: 1.2 });
  spear(ctx, 22.4, rb + 0.5, 20.2, rb - 38);
  spear(ctx, 26.6, rb + 0.8, 26.4, rb - 40, C.blue);
  spear(ctx, 30.6, rb, 32.8, rb - 37);
  flat(ctx, capsule(19.5, rb - 13.5, 34.5, rb - 14.5, 1.3), C.wood, INK, 1.2);
  strokes(ctx, [[22, rb - 15.6, 22.4, rb - 12.4], [26.4, rb - 15.8, 26.8, rb - 12.6], [30.8, rb - 15.6, 31, rb - 12.6]], C.thatchShade, 1);

  // Barrel + a sack at the front-left.
  barrel(ctx, -22, top + 10, 7.5, 9, C.wood, C.ironShade);
  blob(ctx, smooth([-15.5, top + 11, -16.5, top + 6, -14, top + 3.4, -11.5, top + 5.4, -11, top + 11]), { fill: C.cream, shade: C.creamShade, lw: 1.3 });
  strokes(ctx, [[-15, top + 5, -12.4, top + 4.4]], C.leatherShade, 1);
  tuft(ctx, -6.5, top + 12.6, 0.8);
  tuft(ctx, 15, top + 12, 0.9);
}

// ------------------------------------------------------------ militia2: Garrison

function halfTimber(ctx: Ctx, x0: number, x1: number, yb: number, yt: number): void {
  const wall = rrect(x0, yt, x1 - x0, yb - yt, 0.5);
  blob(ctx, wall, { fill: PLASTER, shade: C.creamShade, light: '#fffaf0', lw: 1.8, so: [2.2, 1.6] });
}

function paintMilitia2(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const top = plinth(ctx, { rx: 33, ry: 13, h: 6, side: C.stone, top: C.stoneLight, courses: 2, blocks: 9, seed: 4 });
  const yb = top + 10;

  // Banner pole at the back-left.
  const poleTop = -84;
  flat(ctx, capsule(-30, yb - 2, -30, poleTop, 1.3), C.woodShade, INK, 1.2);
  banner(ctx, -30, poleTop + 6, 12, 26, p, C.blue, C.gold, {
    emblem: (cx, cy) => {
      // Gold tower emblem.
      blob(ctx, poly([cx - 3, cy + 4, cx - 3, cy - 2, cx - 3.8, cy - 2, cx - 3.8, cy - 4.4, cx - 2, cy - 4.4, cx - 2, cy - 3, cx - 0.8, cy - 3, cx - 0.8, cy - 4.4, cx + 0.8, cy - 4.4, cx + 0.8, cy - 3, cx + 2, cy - 3, cx + 2, cy - 4.4, cx + 3.8, cy - 4.4, cx + 3.8, cy - 2, cx + 3, cy - 2, cx + 3, cy + 4]), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 0.9, so: [0.5, 0.5], lo: [0.4, 0.4] });
      flat(ctx, rrect(cx - 1, cy + 0.6, 2, 3.4, 1), C.navy, false);
    },
  });
  blob(ctx, circle(-30, poleTop - 1, 2), { fill: C.gold, lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  flat(ctx, capsule(-37, poleTop + 6, -23, poleTop + 6, 1.1), C.woodShade, INK, 1);

  // Hall walls: stone sill + half-timbered plaster.
  const x0 = -22;
  const x1 = 22;
  const wt = yb - 30;
  halfTimber(ctx, x0, x1, yb - 6, wt);
  const sill = rrect(x0 - 1, yb - 7, x1 - x0 + 2, 7, 0.8);
  stoneWall(ctx, sill, x0 - 1, yb - 7, x1 + 1, yb, 7, 3.5, C.stone, 9);
  ink(ctx, sill, 1.6);
  // Timber frame.
  const beam = (bx0: number, by0: number, bx1: number, by1: number, r = 1.3) => blob(ctx, capsule(bx0, by0, bx1, by1, r), { fill: TIMBER, shade: shade(TIMBER, 0.3), light: tint(TIMBER, 0.25), lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  beam(x0 + 1.2, wt + 1, x0 + 1.2, yb - 7);
  beam(x1 - 1.2, wt + 1, x1 - 1.2, yb - 7);
  beam(-12.5, wt + 1, -12.5, yb - 7);
  beam(12.5, wt + 1, 12.5, yb - 7);
  beam(x0, yb - 17, x1, yb - 17, 1.2);
  beam(x0 + 1, yb - 7.5, -13, yb - 16);
  beam(x1 - 1, yb - 7.5, 13, yb - 16);
  beam(x0 + 1, yb - 7.8, -12, yb - 7.8, 1);
  beam(12, yb - 7.8, x1 - 1, yb - 7.8, 1);
  // Upper windows with blue shutters.
  lampWindow(ctx, -17.2, yb - 23.5, 4.6, 6, { shutters: C.blue, frame: TIMBER, flick: wave(p, 1) });
  lampWindow(ctx, 17.2, yb - 23.5, 4.6, 6, { shutters: C.blue, frame: TIMBER, flick: wave(p, 1, 0.3) });
  // Door: stone arch + double plank doors.
  const archP = new Path2D();
  archP.moveTo(-8.5, yb);
  archP.lineTo(-8.5, yb - 12);
  archP.arc(0, yb - 12, 8.5, PI, 0);
  archP.lineTo(8.5, yb);
  archP.closePath();
  blob(ctx, archP, { fill: C.stoneLight, shade: C.stone, lw: 1.6 });
  door(ctx, 0, yb, 12.5, 18.5, { arch: true, double: true, fill: C.wood, open: 0.5, straps: C.ironShade });
  flat(ctx, rrect(-1.4, yb - 21.2, 2.8, 3.4, 0.6), C.gold, INK, 0.9);
  lantern(ctx, 11, yb - 18, wave(p, 2) * 0.8);
  flagPath(ctx, 0, yb + 1.6, yb + 8.4, 9, C.stoneLight, 7);
  bush(ctx, -13.5, yb + 4.6, 3.2, C.gold);

  // Main hipped roof (blue tiles).
  const ey = wt + 2;
  const ry = -58;
  const front = poly([-29, ey, -15, ry, 15, ry, 29, ey]);
  tiles(ctx, front, -29, ry, 29, ey, 4.2, 5, C.roofBlue, 21);
  const hipL = poly([-29, ey, -29.5, ey - 9, -15, ry]);
  flat(ctx, hipL, tint(C.roofBlue, 0.22), INK, 1.6);
  const hipR = poly([29, ey, 29.5, ey - 9, 15, ry]);
  flat(ctx, hipR, C.roofBlueShade, INK, 1.6);
  // Eave fascia.
  blob(ctx, rrect(-30, ey - 1, 60, 3.4, 1.2), { fill: C.roofBlueShade, shade: shade(C.roofBlueShade, 0.3), lw: 1.5, so: [0.6, 1], lo: [0.4, 0.6] });
  // Ridge cap.
  blob(ctx, capsule(-15.5, ry, 15.5, ry, 1.8), { fill: C.navy, lw: 1.4, so: [0.6, 0.9], lo: [0.4, 0.6] });

  // Chimney + smoke.
  const chim = rrect(7, ry - 12, 8, 16, 1);
  stoneWall(ctx, chim, 7, ry - 12, 15, ry + 4, 4, 3, C.stone, 12);
  ink(ctx, chim, 1.6);
  flat(ctx, rrect(6, ry - 14, 10, 3, 1), C.stoneLight, INK, 1.3);
  smoke(ctx, 11, ry - 16, p, { n: 3, rise: 19, drift: 8, r0: 2.2, r1: 5.4 });

  // Front cross-gable over the door: half-timbered triangle + tiled rakes.
  const gb = wt + 1;
  const gp = -50;
  const tri = poly([-12, gb, 0, gp, 12, gb]);
  blob(ctx, tri, { fill: PLASTER, shade: C.creamShade, light: '#fffaf0', lw: 1.4 });
  clipTo(ctx, tri, () => {
    beam(0, gp, 0, gb, 1.2);
    beam(-6, gb, 0, gp + 10, 1);
    beam(6, gb, 0, gp + 10, 1);
  });
  lampWindow(ctx, 0, gb - 9, 5.4, 5.4, { round: true, frame: TIMBER, flick: wave(p, 1, 0.6) });
  const rake = (s: number) => {
    const r = poly([s * 15, gb + 3, 0, gp - 4.5, 0, gp + 0.5, s * 12, gb + 3.5]);
    tiles(ctx, r, Math.min(0, s * 15) - 1, gp - 5, Math.max(0, s * 15) + 1, gb + 4, 3, 4, s < 0 ? C.roofBlue : C.roofBlueShade, 30 + s);
  };
  rake(-1);
  rake(1);
  blob(ctx, circle(0, gp - 5, 2), { fill: C.gold, lw: 1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  beam(-12.5, gb, 12.5, gb, 1.3);

  // Props: crates + barrel on the right, grass tufts.
  crate(ctx, 27, yb + 2.5, 8, C.woodLight);
  crate(ctx, 26, yb - 5.5, 6.5, C.wood);
  barrel(ctx, -20, yb + 4, 6.5, 7.5, C.wood, C.ironShade);
  tuft(ctx, -26, yb + 6, 0.9);
  tuft(ctx, 18, yb + 7, 0.8);
}

// ------------------------------------------------------------ militia3: Barracks Keep

function turret(ctx: Ctx, cx: number, yb: number, r: number, h: number, p: number, seed: number, phase: number): void {
  const ry = r * 0.4;
  const yt = yb - h;
  const side = drumSide(r, ry, yb, yt, cx);
  stoneWall(ctx, side, cx - r, yt - ry, cx + r, yb + ry, 5.4, 4, C.stone, seed);
  clipTo(ctx, side, () => {
    const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.25)');
    g.addColorStop(0.4, 'rgba(255,246,220,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.45)');
    ctx.fillStyle = g;
    ctx.fill(side);
  });
  ink(ctx, side, 1.8);
  lampWindow(ctx, cx - r * 0.12, yb - h * 0.52, 3.6, 7, { arch: true, frame: C.stoneDark, flick: wave(p, 1, phase) });
  // Corbelled rim + blue cone with a gold finial and pennant.
  const rim = drumSide(r + 1.8, ry + 0.8, yt + 2.5, yt - 0.5, cx);
  blob(ctx, rim, { fill: C.stoneLight, shade: C.stone, lw: 1.5, so: [1, 0.8] });
  strokes(ctx, [[cx - r * 0.7, yt + 2.6 + ry * 0.7, cx - r * 0.7, yt + 4.4 + ry * 0.7], [cx, yt + 3.3 + ry, cx, yt + 5 + ry], [cx + r * 0.7, yt + 2.6 + ry * 0.7, cx + r * 0.7, yt + 4.4 + ry * 0.7]], C.stoneShade, 1.4);
  cone(ctx, cx, yt - 1, r + 2.6, ry + 1.2, yt - 26, C.roofBlue, C.gold, seed);
  // Gold trim ring along the cone's eave.
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(cx, yt - 1, r + 2.2, ry + 0.9, 0, 0.1, PI - 0.1);
  ctx.stroke();
  pennant(ctx, cx, yt - 32, 10, p, C.blue, { len: 10, w: 5, phase, knob: C.gold, pole: C.goldShade, amp: 1.6 });
}

function paintMilitia3(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  const top = plinth(ctx, { rx: 34, ry: 13.5, h: 7, side: C.stone, top: C.stoneLight, courses: 2, blocks: 10, seed: 6, trim: C.gold });
  const yb = top + 10;

  // Flagpole from the keep roof.
  pennant(ctx, 0, -66, 34, p, C.blue, { len: 20, w: 9, swallow: true, stripe: C.gold, knob: C.gold, pole: C.woodShade });

  // Keep: back parapet, front face, corbel band, merlons.
  const kx0 = -18;
  const kx1 = 18;
  const kt = -60;
  blob(ctx, rrect(kx0, kt - 12, kx1 - kx0, 12, 0.5), { fill: C.stoneShade, shade: shade(C.stoneShade, 0.25), lw: 1.6 });
  for (let i = 0; i < 5; i++) blob(ctx, rrect(kx0 + 0.5 + i * 7.4, kt - 15, 5, 4, 0.6), { fill: C.stoneShade, lw: 1.3, so: [0.6, 0.6], light: false });
  const face = rrect(kx0, kt, kx1 - kx0, yb - kt, 0.5);
  stoneWall(ctx, face, kx0, kt, kx1, yb, 7, 4.2, C.stone, 3);
  clipTo(ctx, face, () => {
    const g = ctx.createLinearGradient(kx0, 0, kx1, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.18)');
    g.addColorStop(0.6, 'rgba(43,24,48,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.25)');
    ctx.fillStyle = g;
    ctx.fill(face);
  });
  ink(ctx, face, 1.9);
  // Corbels + parapet band.
  for (let i = 0; i < 6; i++) {
    const cx = kx0 + 2.4 + i * 6.25;
    blob(ctx, poly([cx - 1.8, kt + 0.5, cx + 1.8, kt + 0.5, cx + 1, kt + 3.6, cx - 1, kt + 3.6]), { fill: C.stoneLight, shade: C.stoneShade, lw: 1, so: [0.5, 0.5], lo: [0.4, 0.4] });
  }
  const band = rrect(kx0 - 2.5, kt - 5, kx1 - kx0 + 5, 5.5, 0.8);
  stoneWall(ctx, band, kx0 - 2.5, kt - 5, kx1 + 2.5, kt + 0.5, 6, 5.5, C.stoneLight, 8);
  ink(ctx, band, 1.6);
  ctx.fillStyle = C.gold;
  ctx.fillRect(kx0 - 2, kt - 1.4, kx1 - kx0 + 4, 1.1);
  for (let i = 0; i < 5; i++) {
    const mx = kx0 - 2.5 + i * 9.4;
    const m = rrect(mx, kt - 12, 5.4, 7.4, 0.8);
    blob(ctx, m, { fill: C.stoneLight, shade: C.stone, lw: 1.5, so: [1, 0.8], lo: [0.8, 0.8] });
  }

  // Big banner below the parapet.
  banner(ctx, 0, kt + 1, 15, 31, p, C.blue, C.gold, { emblem: (cx, cy) => crownEmblem(ctx, cx, cy, 1.05), amp: 1.1, rod: C.goldShade });
  slit(ctx, -13.2, -40, 7);
  slit(ctx, 13.2, -40, 7);

  // Gate: voussoir arch, lit interior, raised portcullis.
  const gw = 15;
  const gh = 21;
  const ring = new Path2D();
  ring.moveTo(-gw / 2 - 3, yb);
  ring.lineTo(-gw / 2 - 3, yb - gh + gw / 2);
  ring.arc(0, yb - gh + gw / 2, gw / 2 + 3, PI, 0);
  ring.lineTo(gw / 2 + 3, yb);
  ring.closePath();
  blob(ctx, ring, { fill: C.stoneLight, shade: C.stone, lw: 1.6 });
  for (let i = 0; i <= 6; i++) {
    const a = PI + (i / 6) * PI;
    const cx = Math.cos(a);
    const cy = Math.sin(a);
    strokes(ctx, [[cx * (gw / 2), yb - gh + gw / 2 + cy * (gw / 2), cx * (gw / 2 + 3), yb - gh + gw / 2 + cy * (gw / 2 + 3)]], C.stoneShade, 1);
  }
  const gate = door(ctx, 0, yb, gw, gh, { arch: true, open: 1 });
  clipTo(ctx, gate, () => {
    // Portcullis teeth hanging from the arch.
    ctx.strokeStyle = C.ironShade;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let x = -6; x <= 6; x += 3) {
      ctx.moveTo(x, yb - gh - 2);
      ctx.lineTo(x, yb - gh + 9);
    }
    ctx.moveTo(-8, yb - gh + 3.5);
    ctx.lineTo(8, yb - gh + 3.5);
    ctx.moveTo(-8, yb - gh + 7);
    ctx.lineTo(8, yb - gh + 7);
    ctx.stroke();
    ctx.fillStyle = C.iron;
    for (let x = -6; x <= 6; x += 3) {
      ctx.beginPath();
      ctx.moveTo(x - 0.9, yb - gh + 8.6);
      ctx.lineTo(x + 0.9, yb - gh + 8.6);
      ctx.lineTo(x, yb - gh + 11);
      ctx.closePath();
      ctx.fill();
    }
  });
  ink(ctx, gate, 1.6);
  blob(ctx, poly([-2, yb - gh - 3.2, 2, yb - gh - 3.2, 1.4, yb - gh + 1, -1.4, yb - gh + 1]), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1, so: [0.5, 0.5], lo: [0.4, 0.4] });
  torch(ctx, -12.4, yb - 17, p, 5);
  torch(ctx, 12.4, yb - 17, (p + 0.4) % 1, 5);
  // Steps.
  blob(ctx, rrect(-10, yb - 0.5, 20, 3, 1), { fill: C.stoneLight, shade: C.stone, lw: 1.3, so: [0.6, 0.8] });

  // Corner turrets (in front of the keep's flanks).
  turret(ctx, -25, yb - 1, 8.5, 43, p, 31, 0.15);
  turret(ctx, 25, yb - 1, 8.5, 43, p, 32, 0.55);

  flagPath(ctx, 0, yb + 3, yb + 9.4, 12, C.stoneLight, 8);
  bush(ctx, -15.5, yb + 5.2, 3, '#f06a8a');
  bush(ctx, 15.5, yb + 5.4, 3, C.gold);
  tuft(ctx, 34, yb + 0.5, 0.8);
}

// ------------------------------------------------------------ registration

const militia = (art: string, paint: (ctx: Ctx, pose: Pose) => void) => {
  registerSprite(`tower:${art}`, { ...BODY_BOX, frames: { idle: 6 }, fps: { idle: 6 }, paint });
  registerTowerArt(art, { body: `tower:${art}` });
};

militia('militia1', paintMilitia1);
militia('militia2', paintMilitia2);
militia('militia3', paintMilitia3);

export { militia as registerMilitia };
