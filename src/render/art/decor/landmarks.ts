// Landmarks: beacon (the Beacon-Lantern), castle (Realmguard keep), bridge.

import { blob, capsule, circle, ellipse, flat, glow, groundShadow, poly, rrect, smooth, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint, type Hex } from '../palette';
import { decor, dot, flame, litWindow, masonry, rock, rr, stoneDabs, tuft, warmGlow, type Rnd } from './util';
import { sigil } from './props';

const STONE = '#c3baa8';
const STONE_D = shade(STONE, 0.32);
const STONE_L = tint(STONE, 0.4);
const MORTAR = shade(STONE, 0.45);

// ------------------------------------------------------------ shared pieces

/** Round masonry tower body from y = 0 up to yTop, centred on cx. */
function roundBody(ctx: Ctx, rnd: Rnd, cx: number, r: number, yTop: number, col: Hex = STONE, rTop = r, y0 = 0): Path2D {
  const ry = r * 0.34;
  const p = new Path2D();
  p.moveTo(cx - r, y0);
  p.lineTo(cx - rTop, yTop);
  p.ellipse(cx, yTop, rTop, rTop * 0.34, 0, Math.PI, 0, false);
  p.lineTo(cx + r, y0);
  p.ellipse(cx, y0, r, ry, 0, 0, Math.PI);
  p.closePath();
  ctx.fillStyle = col;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0);
  g.addColorStop(0, tint(col, 0.1));
  g.addColorStop(0.28, tint(col, 0.38));
  g.addColorStop(0.6, col);
  g.addColorStop(1, shade(col, 0.42));
  ctx.fillStyle = g;
  ctx.fillRect(cx - r - 2, yTop - 10, r * 2 + 4, y0 - yTop + 20);
  // Courses: elliptical rows with staggered joints squeezed toward the edges.
  ctx.strokeStyle = shade(col, 0.42);
  ctx.lineWidth = 0.9;
  const rowH = 7;
  let row = 0;
  for (let y = y0 - rowH; y > yTop - 2; y -= rowH, row++) {
    const t = (y0 - y) / Math.max(1, y0 - yTop);
    const rr2 = r + (rTop - r) * t;
    ctx.beginPath();
    ctx.ellipse(cx, y, rr2, rr2 * 0.34, 0, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    for (let k = row % 2 ? 0.5 : 0; k < 6; k++) {
      const a = (k / 6) * Math.PI;
      const x = cx + Math.cos(a) * rr2;
      const yy = y + Math.sin(a) * rr2 * 0.34;
      ctx.moveTo(x, yy);
      ctx.lineTo(x, yy + rowH);
    }
    ctx.stroke();
  }
  // Lit dabs on the left half.
  ctx.strokeStyle = tint(col, 0.5);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let y = y0 - rowH; y > yTop; y -= rowH) {
    if (rnd() < 0.3) continue;
    const t = (y0 - y) / Math.max(1, y0 - yTop);
    const rr2 = r + (rTop - r) * t;
    const x = cx - rr2 * rr(rnd, 0.35, 0.75);
    ctx.moveTo(x, y + rr2 * 0.3 + 1.5);
    ctx.lineTo(x + 3, y + rr2 * 0.3 + 1.2);
  }
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.stroke(p);
  return p;
}

/** Cone roof (blue by default) with tiles, gold ribs and finial. */
function cone(ctx: Ctx, cx: number, baseY: number, rx: number, h: number, col: Hex = C.roofBlue, flag = true, rnd?: Rnd): void {
  const ry = rx * 0.34;
  const p = new Path2D();
  p.moveTo(cx - rx, baseY);
  p.quadraticCurveTo(cx - rx * 0.45, baseY - h * 0.45, cx, baseY - h);
  p.quadraticCurveTo(cx + rx * 0.45, baseY - h * 0.45, cx + rx, baseY);
  p.ellipse(cx, baseY, rx, ry, 0, 0, Math.PI);
  p.closePath();
  ctx.fillStyle = col;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
  g.addColorStop(0, tint(col, 0.15));
  g.addColorStop(0.3, tint(col, 0.32));
  g.addColorStop(0.62, col);
  g.addColorStop(1, shade(col, 0.42));
  ctx.fillStyle = g;
  ctx.fillRect(cx - rx - 2, baseY - h - 2, rx * 2 + 4, h + ry + 4);
  // Tile rows: ellipse arcs shrinking toward the apex, scalloped.
  ctx.strokeStyle = shade(col, 0.4);
  ctx.lineWidth = 0.85;
  for (let t = 0.2; t < 1.05; t += 0.14) {
    const yy = baseY - h * (1 - t) * 0.98;
    const w = rx * t * (1 - 0.1 * (1 - t));
    ctx.beginPath();
    ctx.ellipse(cx, yy, w, w * 0.34, 0, 0.05, Math.PI - 0.05);
    ctx.stroke();
  }
  // Gold ribs.
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const k of [-0.55, 0.1, 0.7]) {
    ctx.moveTo(cx + k * rx, baseY + Math.sqrt(1 - k * k) * ry);
    ctx.quadraticCurveTo(cx + k * rx * 0.45, baseY - h * 0.45, cx, baseY - h);
  }
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.stroke(p);
  // Eave lip.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.ellipse(cx, baseY, rx, ry, 0, 0.05, Math.PI - 0.05);
  ctx.stroke();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Finial.
  blob(ctx, smooth([cx, baseY - h - 7, cx + 2.2, baseY - h - 2, cx, baseY - h + 1, cx - 2.2, baseY - h - 2]), { fill: C.gold, shade: C.goldShade, lw: 1.2 });
  if (flag) {
    blob(ctx, capsule(cx, baseY - h - 5, cx, baseY - h - 17, 0.8), { fill: C.woodShade, lw: 0.9 });
    const fy = baseY - h - 17;
    const wv = rnd ? rr(rnd, -1, 1) : 0;
    blob(ctx, smooth([cx + 0.6, fy, cx + 8, fy + 1 + wv, cx + 15, fy - 0.5, cx + 11, fy + 3.5, cx + 15, fy + 6.5, cx + 7, fy + 6 + wv, cx + 0.6, fy + 6]), { fill: C.blue, shade: C.blueShade, lw: 1.2 });
    flat(ctx, capsule(cx + 1, fy + 3, cx + 8, fy + 3.2, 0.7), C.gold, false);
  }
}

/** Hanging Realmguard banner; (x, y) = top centre. */
function hangBanner(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  const pts = [x - w / 2, y, x + w / 2, y, x + w / 2, y + h - 3, x + w / 4, y + h + 2, x, y + h - 4, x - w / 4, y + h + 2, x - w / 2, y + h - 3];
  const p = poly(pts);
  blob(ctx, p, { fill: C.blue, shade: C.blueShade, so: [2, 0.6], lo: [1.2, 0.4], lw: 1.4 });
  ctx.save();
  ctx.clip(p);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2;
  ctx.stroke(p);
  ctx.fillStyle = rgba('#1a1840', 0.2);
  ctx.fillRect(x + w * 0.12, y, w * 0.18, h + 4);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke(p);
  sigil(ctx, x, y + h * 0.36, Math.min(w * 0.36, 4.6));
  blob(ctx, capsule(x - w / 2 - 1.5, y, x + w / 2 + 1.5, y, 1), { fill: C.gold, shade: C.goldShade, lw: 1 });
}

// ------------------------------------------------------------ beacon

/** Stone drum: a short cylinder from y0 up to y0 - h. */
function drum(ctx: Ctx, rnd: Rnd, rx: number, ry: number, y0: number, h: number, col: Hex): void {
  const p = new Path2D();
  p.ellipse(0, y0, rx, ry, 0, 0, Math.PI);
  p.lineTo(-rx, y0 - h);
  p.ellipse(0, y0 - h, rx, ry, 0, Math.PI, 0, true);
  p.closePath();
  ctx.fillStyle = col;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  const g = ctx.createLinearGradient(-rx, 0, rx, 0);
  g.addColorStop(0, tint(col, 0.15));
  g.addColorStop(0.3, tint(col, 0.3));
  g.addColorStop(0.65, col);
  g.addColorStop(1, shade(col, 0.4));
  ctx.fillStyle = g;
  ctx.fillRect(-rx, y0 - h - ry, rx * 2, h + ry * 2);
  ctx.strokeStyle = shade(col, 0.42);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let k = 0; k < 9; k++) {
    const a = ((k + 0.5) / 9) * Math.PI;
    const x = Math.cos(a) * rx;
    const yy = y0 + Math.sin(a) * ry;
    ctx.moveTo(x, yy);
    ctx.lineTo(x, yy - h);
  }
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(p);
  blob(ctx, ellipse(0, y0 - h, rx, ry), { fill: tint(col, 0.25), shade: col, so: [0.8, 1.2], lw: 1.6 });
  void rnd;
}

function paintBeacon(ctx: Ctx, _v: number, rnd: Rnd): void {
  const fy = -68; // flame base (brazier rim)
  // Big warm aura, painted first so the tower sits inside it.
  glow(ctx, 0, fy - 6, 66, '#ffb347', 0.36);
  glow(ctx, 0, fy - 6, 38, '#ffd27a', 0.4);
  // Light rays fanning out.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + 0.15;
    const w = 0.11;
    const len = k % 2 ? 50 : 62;
    const g = ctx.createRadialGradient(0, fy - 8, 6, 0, fy - 8, len);
    g.addColorStop(0, rgba('#fff0b0', 0.34));
    g.addColorStop(1, rgba('#ffb347', 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, fy - 8);
    ctx.arc(0, fy - 8, len, a - w, a + w);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  groundShadow(ctx, 40, 12, 0.38, 4, 2);

  // Stepped plinth.
  drum(ctx, rnd, 31, 11, 2, 6, '#b8af9c');
  drum(ctx, rnd, 24, 8.5, -4, 6, STONE);
  // Steps up to the door.
  for (let i = 0; i < 2; i++) blob(ctx, rrect(-8 + i * 1.5, 4 - i * 4 - 3.5, 16 - i * 3, 4, 1), { fill: STONE_L, shade: STONE_D, so: [0.8, 1], lw: 1.3 });

  // Tower shaft (tapered) with warm light spilling down its top.
  const tTop = -60;
  const body = roundBody(ctx, rnd, 0, 15, tTop, STONE, 11.5, -10);
  ctx.save();
  ctx.clip(body);
  const warm = ctx.createLinearGradient(0, tTop, 0, tTop + 34);
  warm.addColorStop(0, rgba('#ffb347', 0.45));
  warm.addColorStop(1, rgba('#ffb347', 0));
  ctx.fillStyle = warm;
  ctx.fillRect(-20, tTop - 4, 40, 40);
  ctx.restore();
  // Gold band at mid height.
  const band = (y: number, r: number) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(0, y, r, r * 0.34, 0, 0.05, Math.PI - 0.05);
    ctx.stroke();
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.strokeStyle = C.goldLight;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, y - 0.6, r, r * 0.34, 0, 0.55 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();
  };
  band(-36, 13.5);
  // Door: arched, blue with a gold sun.
  const dp = new Path2D();
  dp.moveTo(-5.5, -10);
  dp.lineTo(-5.5, -21);
  dp.arc(0, -21, 5.5, Math.PI, 0);
  dp.lineTo(5.5, -10);
  dp.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.2;
  ctx.stroke(dp);
  ctx.strokeStyle = STONE_L;
  ctx.lineWidth = 2.6;
  ctx.stroke(dp);
  blob(ctx, dp, { fill: C.blue, shade: C.blueShade, so: [1.5, 0], lw: 1.3 });
  ctx.strokeStyle = C.navy;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, -10);
  ctx.stroke();
  sigil(ctx, 0, -20, 3);
  // Arrow-slit windows glowing.
  litWindow(ctx, -2, -50, 4, 8, STONE_D, true);
  // Banners hanging from the gold band.
  hangBanner(ctx, -9, -36, 6.5, 19);
  hangBanner(ctx, 9, -36, 6.5, 19);

  // Lantern chamber: platform with a gold-trimmed lip.
  const py = tTop;
  blob(ctx, ellipse(0, py + 1, 20, 7), { fill: STONE_D, light: false, lw: 1.7 });
  blob(ctx, ellipse(0, py - 1.5, 19, 6.2), { fill: STONE_L, shade: STONE, so: [1, 1.4], lw: 1.6 });
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(0, py + 0.2, 19.6, 6.6, 0, 0.1, Math.PI - 0.1);
  ctx.stroke();
  // Corbels under the platform.
  for (const x of [-15, -8, 0, 8, 15]) {
    blob(ctx, smooth([x - 2, py + 3.5, x + 2, py + 3.5, x + 1, py + 8, x - 1, py + 8]), { fill: x < 0 ? STONE : STONE_D, lw: 1.1 });
  }
  const roofY = py - 40;
  // Back pillars.
  const pillar = (x: number, yb: number, front: boolean) => {
    const col = front ? STONE : shade(STONE, 0.25);
    blob(ctx, rrect(x - 2.2, roofY, 4.4, yb - roofY, 1), { fill: col, so: [1.2, 0], lo: [0.8, 0], lw: 1.4 });
    flat(ctx, rrect(x - 3, yb - 2.2, 6, 2.6, 0.8), C.gold, INK, 1);
    flat(ctx, rrect(x - 3, roofY, 6, 2.6, 0.8), C.gold, INK, 1);
  };
  // Fire-lit back wall of the lantern room.
  const back = rrect(-15, roofY + 3, 30, py - 4 - roofY - 3, 2);
  ctx.fillStyle = (() => {
    const g = ctx.createRadialGradient(0, fy - 10, 2, 0, fy - 10, 22);
    g.addColorStop(0, '#ffe7a0');
    g.addColorStop(0.5, '#f0903a');
    g.addColorStop(1, '#8a3a1e');
    return g;
  })();
  ctx.fill(back);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke(back);
  pillar(-9, py - 4, false);
  pillar(9, py - 4, false);
  // Brazier bowl + the great flame.
  warmGlow(ctx, 0, fy - 8, 30, '#ffb347', 0.7);
  flame(ctx, 0, fy + 1, 29, 12, rnd);
  // Extra flicker tongues for a grander flame.
  flame(ctx, -6, fy + 1, 14, 5, rnd, true);
  flame(ctx, 6.5, fy + 1, 16, 5, rnd, true);
  flat(ctx, smooth([-3.2, fy - 2, -2.6, fy - 8, 0, fy - 15, 2.6, fy - 8, 3.2, fy - 2, 0, fy - 0.5]), rgba('#fffbe8', 0.8), false);
  const bowl = smooth([-11, fy - 1, 11, fy - 1, 9, fy + 4, 4, fy + 6.5, -4, fy + 6.5, -9, fy + 4]);
  blob(ctx, bowl, { fill: C.gold, shade: C.goldShade, light: C.goldLight, so: [1.4, 1.4], lw: 1.6 });
  flat(ctx, capsule(-3, fy + 6.5, 3, fy + 6.5, 1.4), C.goldShade, INK, 1);
  // Front pillars.
  pillar(-17, py - 1, true);
  pillar(17, py - 1, true);
  // Roof: a blue dome cap with a gold sun finial.
  const rp = smooth([-23, roofY + 3, -22, roofY - 4, -14, roofY - 14, 0, roofY - 21, 14, roofY - 14, 22, roofY - 4, 23, roofY + 3, 0, roofY + 6]);
  blob(ctx, rp, { fill: C.roofBlue, shade: C.roofBlueShade, so: [3, 2], lo: [2, 2], lw: 1.9 });
  ctx.save();
  ctx.clip(rp);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const k of [-0.62, -0.2, 0.2, 0.62]) {
    ctx.moveTo(k * 26, roofY + 5);
    ctx.quadraticCurveTo(k * 18, roofY - 10, 0, roofY - 21);
  }
  ctx.stroke();
  // Warm underglow on the roof's rim.
  ctx.fillStyle = rgba('#ffb347', 0.45);
  ctx.fill(ellipse(0, roofY + 5, 22, 4.5));
  ctx.restore();
  blob(ctx, rrect(-24, roofY + 1, 48, 4.5, 2), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.5 });
  // Finial: spire and a gold star.
  blob(ctx, capsule(0, roofY - 20, 0, roofY - 30, 1.1), { fill: C.goldShade, lw: 1 });
  glow(ctx, 0, roofY - 33, 10, '#fff0b0', 0.6);
  sigil(ctx, 0, roofY - 33, 5.5);
  // Sparks drifting up.
  for (let i = 0; i < 6; i++) dot(ctx, rr(rnd, -14, 14), rr(rnd, roofY - 30, roofY - 6), rr(rnd, 0.7, 1.3), i % 2 ? '#ffe08a' : '#ffffff');
  tuft(ctx, -30, 3, 1, C.grassShade, rnd);
  tuft(ctx, 28, 4, 0.9, C.grassShade, rnd);
  rock(ctx, rnd, 30, 6, 4, 3, STONE, 1.3);
}

decor('beacon', { w: 150, h: 180, ax: 75, ay: 150 }, 1, paintBeacon);

// ------------------------------------------------------------ castle

/** Flat wall face with a visible top walkway and a merlon row. */
function curtain(ctx: Ctx, rnd: Rnd, x0: number, x1: number, yTop: number, d: [number, number], merlonW = 5.5): void {
  // Walkway (top surface).
  const walk = poly([x0, yTop, x1, yTop, x1 + d[0], yTop + d[1], x0 + d[0], yTop + d[1]]);
  blob(ctx, walk, { fill: STONE_L, shade: false, light: false, lw: 1.5 });
  // Back parapet (low, in shade).
  ctx.fillStyle = STONE_D;
  ctx.fillRect(x0 + d[0], yTop + d[1] - 3, x1 - x0, 3);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x0 + d[0], yTop + d[1] - 3, x1 - x0, 3);
  // Front face.
  const face = poly([x0, 0, x1, 0, x1, yTop, x0, yTop]);
  ctx.fillStyle = STONE;
  ctx.fill(face);
  ctx.save();
  ctx.clip(face);
  const g = ctx.createLinearGradient(0, yTop, 0, 0);
  g.addColorStop(0, rgba('#fff6dc', 0.18));
  g.addColorStop(1, rgba('#2b1830', 0.16));
  ctx.fillStyle = g;
  ctx.fill(face);
  ctx.restore();
  masonry(ctx, face, x0, x1, yTop, 0, 7, 12, MORTAR, rnd, 0.9);
  stoneDabs(ctx, face, x0, x1, yTop, 0, 7, 12, STONE_L, rnd);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(face);
  // Merlons along the front edge.
  for (let x = x0; x + merlonW <= x1 + 0.1; x += merlonW * 2) {
    const m = poly([x, yTop, x, yTop - 6, x + merlonW, yTop - 6, x + merlonW, yTop]);
    const top = poly([x, yTop - 6, x + merlonW, yTop - 6, x + merlonW + d[0] * 0.35, yTop - 6 + d[1] * 0.35, x + d[0] * 0.35, yTop - 6 + d[1] * 0.35]);
    flat(ctx, top, STONE_L, INK, 1.1);
    blob(ctx, m, { fill: STONE, so: [1, 0], lo: [0.8, 0.8], lw: 1.4 });
  }
}

function paintCastle(ctx: Ctx, _v: number, rnd: Rnd): void {
  groundShadow(ctx, 82, 20, 0.38, 6, -4);
  const d: [number, number] = [8, -5];

  // ---- Keep (behind the curtain wall).
  const kx0 = -24;
  const kx1 = 20;
  const kTop = -88;
  const kd: [number, number] = [12, -8];
  const kSide = poly([kx1, -20, kx1 + kd[0], -20 + kd[1], kx1 + kd[0], kTop + kd[1], kx1, kTop]);
  blob(ctx, kSide, { fill: shade(STONE, 0.3), shade: false, light: false, lw: 1.8 });
  masonry(ctx, kSide, kx1, kx1 + kd[0], kTop + kd[1], -20, 7, 6, shade(STONE, 0.5), rnd, 0.8);
  litWindow(ctx, kx1 + 4, -72, 4, 7, STONE_D, true);
  const kFront = poly([kx0, -20, kx1, -20, kx1, kTop, kx0, kTop]);
  ctx.fillStyle = STONE;
  ctx.fill(kFront);
  ctx.save();
  ctx.clip(kFront);
  const kg = ctx.createLinearGradient(kx0, kTop, kx1, -20);
  kg.addColorStop(0, rgba('#fff6dc', 0.24));
  kg.addColorStop(1, rgba('#2b1830', 0.14));
  ctx.fillStyle = kg;
  ctx.fill(kFront);
  ctx.fillStyle = rgba('#2b1830', 0.25);
  ctx.fillRect(kx0, kTop, kx1 - kx0, 5);
  ctx.restore();
  masonry(ctx, kFront, kx0, kx1, kTop, -20, 7, 11, MORTAR, rnd, 0.9);
  stoneDabs(ctx, kFront, kx0, kx1, kTop, -20, 7, 11, STONE_L, rnd);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.stroke(kFront);
  // Keep windows + banners.
  litWindow(ctx, -6, -76, 8, 12, STONE_D, true);
  litWindow(ctx, -13, -54, 5, 8, STONE_D, true);
  litWindow(ctx, 5, -54, 5, 8, STONE_D, true);
  hangBanner(ctx, -17, -84, 8, 30);
  hangBanner(ctx, 13, -84, 8, 30);
  // Keep roof: a tall hip roof in Realmguard blue.
  const ax = (kx0 + kx1) / 2 + kd[0] / 2;
  const ay = kTop + kd[1] / 2 - 36;
  const rFront = poly([kx0 - 4, kTop + 3, kx1 + 4, kTop + 3, ax, ay]);
  const rSide = poly([kx1 + 4, kTop + 3, kx1 + kd[0] + 3, kTop + kd[1] + 2, ax, ay]);
  blob(ctx, rSide, { fill: C.roofBlueShade, shade: false, light: false, lw: 1.8 });
  ctx.fillStyle = C.roofBlue;
  ctx.fill(rFront);
  ctx.save();
  ctx.clip(rFront);
  const rg = ctx.createLinearGradient(kx0, ay, kx1, kTop);
  rg.addColorStop(0, tint(C.roofBlue, 0.3));
  rg.addColorStop(1, C.roofBlue);
  ctx.fillStyle = rg;
  ctx.fill(rFront);
  ctx.restore();
  // Tile rows on the front roof plane.
  ctx.save();
  ctx.clip(rFront);
  ctx.strokeStyle = C.roofBlueShade;
  ctx.lineWidth = 0.9;
  for (let y = kTop + 3; y > ay; y -= 5) {
    ctx.beginPath();
    for (let x = kx0 - 6; x < kx1 + 6; x += 6) {
      ctx.moveTo(x + 6, y);
      ctx.arc(x + 3, y, 3, 0, Math.PI, true);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.stroke(rFront);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(kx1 + 4, kTop + 3);
  ctx.lineTo(ax, ay);
  ctx.stroke();
  blob(ctx, rrect(kx0 - 5, kTop + 1.5, kx1 - kx0 + 10, 3.5, 1.5), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.4 });
  // Dormer with a lit window.
  blob(ctx, poly([ax - 9, kTop - 6, ax - 2, kTop - 6, ax - 5.5, kTop - 16]), { fill: STONE, lw: 1.4 });
  litWindow(ctx, ax - 7, kTop - 11, 3, 4, STONE_D, true);
  // Apex finial + big flag.
  blob(ctx, capsule(ax, ay + 2, ax, ay - 16, 1), { fill: C.woodShade, lw: 1 });
  blob(ctx, smooth([ax + 0.8, ay - 16, ax + 10, ay - 14, ax + 19, ay - 16, ax + 15, ay - 11, ax + 19, ay - 6, ax + 9, ay - 8, ax + 0.8, ay - 7]), { fill: C.blue, shade: C.blueShade, lw: 1.3 });
  sigil(ctx, ax + 8, ay - 11.5, 2.8);
  flat(ctx, circle(ax, ay - 17, 1.8), C.gold, INK, 1);

  // ---- Left turret hugging the keep.
  roundBody(ctx, rnd, -26, 8.5, -100, STONE, 8.5, -22);
  litWindow(ctx, -28, -84, 4, 7, STONE_D, true);
  cone(ctx, -26, -100, 12, 28, C.roofBlue, true, rnd);

  // ---- Curtain wall + gatehouse.
  curtain(ctx, rnd, -48, 48, -30, d);
  // Small banners on the wall.
  hangBanner(ctx, -32, -28, 7, 15);
  hangBanner(ctx, 32, -28, 7, 15);
  // Gatehouse block, slightly taller and in front.
  const gd: [number, number] = [6, -4];
  curtain(ctx, rnd, -17, 17, -42, gd, 4.5);
  // Gate: arched opening with portcullis.
  const gp = new Path2D();
  gp.moveTo(-9, 0);
  gp.lineTo(-9, -17);
  gp.arc(0, -17, 9, Math.PI, 0);
  gp.lineTo(9, 0);
  gp.closePath();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6.4;
  ctx.stroke(gp);
  ctx.strokeStyle = STONE_L;
  ctx.lineWidth = 3.4;
  ctx.stroke(gp);
  flat(ctx, gp, '#2a1c20', false);
  ctx.save();
  ctx.clip(gp);
  // Warm light from the courtyard beyond.
  const cg = ctx.createLinearGradient(0, -26, 0, 0);
  cg.addColorStop(0, rgba('#ffb347', 0.0));
  cg.addColorStop(1, rgba('#ffb347', 0.45));
  ctx.fillStyle = cg;
  ctx.fill(gp);
  ctx.strokeStyle = '#3d3a44';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = -7; x <= 7; x += 3.5) {
    ctx.moveTo(x, -27);
    ctx.lineTo(x, -6);
  }
  for (let y = -22; y <= -8; y += 4) {
    ctx.moveTo(-10, y);
    ctx.lineTo(10, y);
  }
  ctx.stroke();
  ctx.fillStyle = '#3d3a44';
  for (let x = -7; x <= 7; x += 3.5) ctx.fill(poly([x - 1, -6, x + 1, -6, x, -3.5]));
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke(gp);
  // Keystone + shield above the gate.
  flat(ctx, poly([-2.2, -27.5, 2.2, -27.5, 1.6, -23, -1.6, -23]), STONE_L, INK, 1);
  const sh = smooth([-6, -40, 6, -40, 6, -34, 0, -29.5, -6, -34]);
  blob(ctx, sh, { fill: C.blue, shade: C.blueShade, lw: 1.4 });
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1;
  ctx.stroke(sh);
  sigil(ctx, 0, -35.5, 3.2);
  // Gate torches.
  for (const s of [-1, 1]) {
    const tx = s * 13;
    warmGlow(ctx, tx, -24, 12, '#ffb347', 0.5);
    flat(ctx, capsule(tx, -18, tx, -22, 0.9), C.iron, INK, 0.8);
    flame(ctx, tx, -22, 6, 2.2, rnd);
  }

  // ---- Corner towers with cone roofs.
  for (const s of [-1, 1]) {
    const cx = s * 54;
    roundBody(ctx, rnd, cx, 14, -52, STONE, 13);
    litWindow(ctx, cx - 2 + s * 2, -36, 4, 8, STONE_D, true);
    blob(ctx, ellipse(cx, -52, 15, 5.2), { fill: STONE_L, shade: STONE_D, so: [0.8, 1], lw: 1.6 });
    // Corbel ring.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 1; k < 8; k++) {
      const a = (k / 8) * Math.PI;
      const x = cx + Math.cos(a) * 14;
      const y = -52 + Math.sin(a) * 4.8;
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 3.5);
    }
    ctx.stroke();
    cone(ctx, cx, -53, 18, 34, C.roofBlue, true, rnd);
  }
  // Rubble + tufts at the foot.
  tuft(ctx, -70, 3, 1, C.grassShade, rnd);
  tuft(ctx, 40, 4, 1, C.grassShade, rnd);
  tuft(ctx, -30, 3, 0.9, C.grassShade, rnd);
  rock(ctx, rnd, 70, 4, 4.5, 3.5, STONE, 1.3);
}

decor('castle', { w: 176, h: 172, ax: 86, ay: 150 }, 1, paintCastle);

// ------------------------------------------------------------ bridge (horizontal, anchor at centre)

function paintBridge(ctx: Ctx, v: number, rnd: Rnd): void {
  const L = 54; // half length of the deck
  const W = 21.5; // half width of the deck
  const rh = 6; // railing height (drawn upward)
  // Shadow on the water under the deck.
  flat(ctx, rrect(-L + 4, -W + 8, L * 2 - 8, W * 2 + 2, 6), rgba('#0c2430', 0.3), false);
  if (v === 1) {
    // ---- Stone bridge: flagstone deck, parapets, an arch face on the near side.
    // Near face with arches (below the deck edge).
    const face = poly([-L, W, L, W, L, W + 9, -L, W + 9]);
    ctx.fillStyle = STONE_D;
    ctx.fill(face);
    masonry(ctx, face, -L, L, W, W + 9, 4.5, 8, shade(STONE_D, 0.3), rnd, 0.8);
    for (const x of [-26, 0, 26]) {
      const a = new Path2D();
      a.moveTo(x - 9, W + 9.5);
      a.lineTo(x - 9, W + 7);
      a.arc(x, W + 7, 9, Math.PI, 0);
      a.lineTo(x + 9, W + 9.5);
      a.closePath();
      flat(ctx, a, '#1d3a48', INK, 1.3);
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.stroke(face);
    // Deck.
    const deck = rrect(-L, -W, L * 2, W * 2, 2);
    blob(ctx, deck, { fill: '#c9bfa9', shade: '#a49a85', so: [0, 1.5], lo: [0, 1], lw: 1.8 });
    ctx.save();
    ctx.clip(deck);
    ctx.strokeStyle = '#8f846f';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    let row = 0;
    for (let y = -W; y < W; y += 7.6, row++) {
      ctx.moveTo(-L, y);
      ctx.lineTo(L, y);
      for (let x = -L + (row % 2 ? 6 : 0) + rr(rnd, 0, 2); x < L; x += rr(rnd, 9, 13)) {
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 7.6);
      }
    }
    ctx.stroke();
    // Worn centre track.
    ctx.fillStyle = rgba('#efe4c8', 0.35);
    ctx.fillRect(-L, -6, L * 2, 12);
    ctx.restore();
    // Parapets: low walls along both edges with a lit top.
    for (const y of [-W, W]) {
      const near = y > 0;
      const wall = rrect(-L - 2, y - 3 - rh * (near ? 1 : 0.6), L * 2 + 4, 6 + rh * (near ? 1 : 0.6), 1.5);
      blob(ctx, wall, { fill: near ? STONE : shade(STONE, 0.12), shade: STONE_D, so: [0, 2], lo: [0, 1], lw: 1.7 });
      masonry(ctx, wall, -L - 2, L + 2, y - 3 - rh, y + 3, 10, 9, MORTAR, rnd, 0.8);
      flat(ctx, rrect(-L - 2, y - 3 - rh * (near ? 1 : 0.6), L * 2 + 4, 2.4, 1), STONE_L, INK, 1);
    }
    // End posts with gold caps.
    for (const x of [-L - 1, L + 1]) {
      for (const y of [-W, W]) {
        blob(ctx, rrect(x - 4, y - 4 - rh * 1.2, 8, 8 + rh * 1.2, 1.5), { fill: STONE, shade: STONE_D, so: [1.4, 1], lw: 1.6 });
        flat(ctx, circle(x, y - 4 - rh * 1.2, 2.2), C.gold, INK, 1);
      }
    }
    return;
  }
  // ---- Wooden bridge with stone abutments at both ends.
  for (const s of [-1, 1]) {
    const ab = rrect(s > 0 ? L - 6 : -L - 8, -W - 3, 14, W * 2 + 6, 3);
    blob(ctx, ab, { fill: STONE, shade: STONE_D, so: [1.2, 2], lw: 1.7 });
    masonry(ctx, ab, -L - 10, L + 10, -W - 4, W + 4, 6.5, 6, MORTAR, rnd, 0.8);
  }
  // Pilings poking out under the near edge.
  for (const x of [-34, -12, 12, 34]) {
    blob(ctx, rrect(x - 2.4, W - 1, 4.8, 8, 1.5), { fill: C.woodShade, lw: 1.3 });
    flat(ctx, ellipse(x, W + 7.5, 4, 1.4), rgba('#e8fbff', 0.6), false);
  }
  // Beams under the deck (visible edge).
  flat(ctx, rrect(-L + 2, W - 1, L * 2 - 4, 4, 1), C.woodShade, INK, 1.4);
  // Deck planks across the bridge.
  const deck = rrect(-L + 2, -W, L * 2 - 4, W * 2, 1.5);
  ctx.fillStyle = C.wood;
  ctx.fill(deck);
  ctx.save();
  ctx.clip(deck);
  for (let x = -L + 2, i = 0; x < L - 2; x += 5.4, i++) {
    const col = [C.woodLight, tint(C.wood, 0.15), C.wood, tint(C.wood, 0.28)][Math.floor(rnd() * 4)];
    const jy = rr(rnd, -1, 1);
    const pl = rrect(x + 0.3, -W - 2 + jy, 4.8, W * 2 + 4, 0.8);
    ctx.fillStyle = col;
    ctx.fill(pl);
    // Grain + highlight edge.
    ctx.strokeStyle = shade(col, 0.22);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(x + 2.4, -W + rr(rnd, 2, 8));
    ctx.lineTo(x + 2.6, -W + rr(rnd, 14, 22));
    ctx.stroke();
    ctx.fillStyle = rgba('#fff6dc', 0.25);
    ctx.fillRect(x + 0.4, -W - 2, 1, W * 2 + 4);
    // Nails near both ends.
    dot(ctx, x + 2.6, -W + 4, 0.55, INK);
    dot(ctx, x + 2.6, W - 4, 0.55, INK);
    ctx.strokeStyle = shade(C.wood, 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 5.3, -W - 2);
    ctx.lineTo(x + 5.3, W + 2);
    ctx.stroke();
    void i;
  }
  // Darker worn track down the middle, and shade toward the near edge.
  ctx.fillStyle = rgba('#5e3b21', 0.16);
  ctx.fillRect(-L, -7, L * 2, 3);
  ctx.fillRect(-L, 4, L * 2, 3);
  ctx.fillStyle = rgba('#2b1830', 0.18);
  ctx.fillRect(-L, W - 6, L * 2, 6);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(deck);
  // Railings: far rail first, then the near rail (posts rise upward).
  for (const y of [-W, W]) {
    const near = y > 0;
    const h = near ? rh : rh * 0.75;
    const col = near ? C.wood : shade(C.wood, 0.12);
    for (let x = -L + 4; x <= L - 4; x += 21.3) {
      blob(ctx, rrect(x - 2.2, y - h - 2, 4.4, h + 3.5, 1), { fill: col, shade: C.woodShade, so: [1.2, 0], lo: [0.6, 0], lw: 1.4 });
    }
    blob(ctx, capsule(-L + 2, y - h - 1, L - 2, y - h - 1, 2), { fill: near ? C.woodLight : C.wood, shade: C.woodShade, so: [0, 1.2], lo: [0, 0.6], lw: 1.5 });
    if (near) blob(ctx, capsule(-L + 3, y - h * 0.35, L - 3, y - h * 0.35, 1.2), { fill: C.wood, shade: C.woodShade, so: [0, 0.8], lw: 1.2 });
    // Post caps.
    for (let x = -L + 4; x <= L - 4; x += 21.3) flat(ctx, rrect(x - 2.8, y - h - 3.4, 5.6, 2.6, 1), C.woodLight, INK, 1);
  }
  // Lanterns on the two near end posts.
  for (const x of [-L + 4, L - 4]) {
    warmGlow(ctx, x, W - rh - 9, 10, '#ffb347', 0.5);
    flat(ctx, rrect(x - 2, W - rh - 11, 4, 5, 1), '#ffd76a', INK, 1);
    flat(ctx, poly([x - 2.8, W - rh - 11, x, W - rh - 13.5, x + 2.8, W - rh - 11]), C.iron, INK, 0.9);
  }
}

decor('bridge', { w: 136, h: 76, ax: 68, ay: 37 }, 2, paintBridge);

void ellipse;
