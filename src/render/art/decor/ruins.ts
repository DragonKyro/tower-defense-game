// Abbey ruins: ruin (broken wall), pillar, grave.

import { blob, capsule, circle, ellipse, flat, groundShadow, poly, rrect, smooth, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint, type Hex } from '../palette';
import { decor, dot, masonry, rock, rr, stoneDabs, tuft, type Rnd } from './util';

const ABBEY = '#b9b0a0';
const ABBEY_D = shade(ABBEY, 0.3);
const ABBEY_L = tint(ABBEY, 0.35);
const MORTAR = shade(ABBEY, 0.42);

/** Ivy: a wandering stem with chunky leaves. */
export function ivy(ctx: Ctx, rnd: Rnd, pts: number[], leaves = 10): void {
  const stem = smooth(pts, false);
  ctx.strokeStyle = '#3d6a2a';
  ctx.lineWidth = 1.1;
  ctx.stroke(stem);
  const n = pts.length / 2;
  for (let i = 0; i < leaves; i++) {
    const t = rr(rnd, 0, n - 1.001);
    const k = Math.floor(t);
    const f = t - k;
    const x = pts[k * 2] + (pts[k * 2 + 2] - pts[k * 2]) * f + rr(rnd, -2.5, 2.5);
    const y = pts[k * 2 + 1] + (pts[k * 2 + 3] - pts[k * 2 + 1]) * f + rr(rnd, -2, 2);
    const col = i % 3 === 0 ? '#7fb54a' : i % 3 === 1 ? '#5e9a3a' : '#4a8434';
    flat(ctx, ellipse(x, y, 2.3, 1.6, rr(rnd, -1, 1)), col, INK, 0.7);
  }
}

/** Front face + back face (offset by depth) gives a wall with thickness. */
function thickWall(ctx: Ctx, rnd: Rnd, front: number[], d: [number, number], col: Hex, rowH = 7.5, colW = 13): Path2D {
  const fp = poly(front);
  const back = poly(front.map((v, i) => v + d[i % 2]));
  ctx.fillStyle = shade(col, 0.34);
  ctx.fill(back);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(back);
  // Lit top surfaces along roughly-horizontal top edges.
  const n = front.length / 2;
  for (let i = 0; i < n; i++) {
    const x1 = front[i * 2];
    const y1 = front[i * 2 + 1];
    const x2 = front[((i + 1) % n) * 2];
    const y2 = front[((i + 1) % n) * 2 + 1];
    if (y1 > -2 && y2 > -2) continue; // ground edge
    if (x2 <= x1 && Math.abs(y2 - y1) < Math.abs(x2 - x1) * 2) continue;
    if (Math.abs(y2 - y1) > Math.abs(x2 - x1) * 2.2) continue;
    const q = poly([x1, y1, x2, y2, x2 + d[0], y2 + d[1], x1 + d[0], y1 + d[1]]);
    ctx.fillStyle = tint(col, 0.28);
    ctx.fill(q);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke(q);
  }
  ctx.fillStyle = col;
  ctx.fill(fp);
  ctx.save();
  ctx.clip(fp);
  // Soft vertical light falloff: lighter top-left, darker bottom-right.
  const g = ctx.createLinearGradient(-30, -60, 30, 0);
  g.addColorStop(0, rgba('#fff6dc', 0.22));
  g.addColorStop(1, rgba('#2b1830', 0.18));
  ctx.fillStyle = g;
  ctx.fill(fp);
  ctx.restore();
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  for (let i = 0; i < front.length; i += 2) {
    x0 = Math.min(x0, front[i]);
    x1 = Math.max(x1, front[i]);
    y0 = Math.min(y0, front[i + 1]);
  }
  masonry(ctx, fp, x0, x1, y0, 0, rowH, colW, MORTAR, rnd, 0.9);
  stoneDabs(ctx, fp, x0, x1, y0, 0, rowH, colW, ABBEY_L, rnd);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(fp);
  return fp;
}

/** Cut an opening through a thick wall: jamb reveal + see-through hole. */
function opening(ctx: Ctx, hole: Path2D, d: [number, number]): void {
  ctx.save();
  ctx.clip(hole);
  ctx.fillStyle = shade(ABBEY, 0.45);
  ctx.fillRect(-200, -200, 400, 400);
  // Lit sill / soffit band.
  ctx.globalCompositeOperation = 'destination-out';
  const back = new Path2D();
  back.addPath(hole, new DOMMatrix().translate(d[0], d[1]));
  ctx.fill(back);
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke(back);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(hole);
}

function pointedArch(x: number, y: number, w: number, h: number): Path2D {
  const p = new Path2D();
  const r = w * 0.95;
  p.moveTo(x - w / 2, y);
  p.lineTo(x - w / 2, y - h + w * 0.8);
  p.quadraticCurveTo(x - w / 2, y - h + w * 0.1, x, y - h);
  p.quadraticCurveTo(x + w / 2, y - h + w * 0.1, x + w / 2, y - h + w * 0.8);
  p.lineTo(x + w / 2, y);
  p.closePath();
  void r;
  return p;
}

function roundArch(x: number, y: number, w: number, h: number): Path2D {
  const p = new Path2D();
  p.moveTo(x - w / 2, y);
  p.lineTo(x - w / 2, y - h + w / 2);
  p.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
  p.lineTo(x + w / 2, y);
  p.closePath();
  return p;
}

/** Voussoir stones framing an arch. */
function archStones(ctx: Ctx, cx: number, cy: number, r: number, a0: number, a1: number, n: number): void {
  ctx.strokeStyle = MORTAR;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let k = 0; k <= n; k++) {
    const a = a0 + ((a1 - a0) * k) / n;
    ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a) * (r + 4.5), cy + Math.sin(a) * (r + 4.5));
  }
  ctx.stroke();
  ctx.strokeStyle = MORTAR;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4.5, a0, a1);
  ctx.stroke();
}

function rubble(ctx: Ctx, rnd: Rnd, xs: [number, number, number][]): void {
  for (const [x, y, s] of xs) rock(ctx, rnd, x, y, 4 * s, 3.4 * s, rr(rnd, 0, 1) < 0.5 ? ABBEY : shade(ABBEY, 0.1), 1.3);
}

// ------------------------------------------------------------ ruin

function paintRuin(ctx: Ctx, v: number, rnd: Rnd): void {
  const d: [number, number] = [5, -3.5];
  groundShadow(ctx, 40, 9, 0.34, 4, 0);
  if (v === 0) {
    const front = [-30, 0, -30, -44, -27, -50, -22, -48, -18, -58, -12, -56, -8, -66, -2, -62, 4, -64, 9, -56, 14, -58, 18, -46, 22, -44, 25, -36, 27, -36, 27, 0];
    thickWall(ctx, rnd, front, d, ABBEY);
    const hole = pointedArch(-2, -12, 15, 40);
    archStones(ctx, -2, -37, 7.5, Math.PI * 1.02, Math.PI * 1.98, 6);
    opening(ctx, hole, d);
    flat(ctx, rrect(-12, -13, 20, 3.5, 1), ABBEY_L, INK, 1.2);
    ivy(ctx, rnd, [-28, -46, -24, -36, -26, -26, -22, -16, -24, -6], 12);
    ivy(ctx, rnd, [14, -56, 17, -48, 15, -40], 6);
    rubble(ctx, rnd, [[-24, 3, 1], [22, 2, 1.2], [30, 4, 0.8], [-34, 4, 0.7]]);
  } else if (v === 1) {
    // Arcade: two round arches through a wall that slopes down to the right.
    const front = [-34, 0, -34, -50, -28, -54, -22, -52, -16, -48, -10, -50, -4, -44, 4, -42, 10, -36, 16, -34, 22, -26, 30, -24, 30, 0];
    thickWall(ctx, rnd, front, d, ABBEY);
    for (const x of [-19, 10]) {
      const hole = roundArch(x, 0, 16, 30);
      archStones(ctx, x, -22, 8, Math.PI, Math.PI * 2, 6);
      opening(ctx, hole, d);
    }
    ivy(ctx, rnd, [-32, -50, -30, -40, -33, -30, -31, -20], 9);
    rubble(ctx, rnd, [[-38, 3, 1], [26, 3, 0.9], [34, 2, 1.1]]);
  } else if (v === 2) {
    // Gable end with a rose window, its peak broken off.
    const front = [-26, 0, -26, -44, -16, -56, -8, -64, -4, -60, 2, -66, 6, -62, 14, -54, 26, -44, 26, 0];
    thickWall(ctx, rnd, front, d, ABBEY);
    const hole = new Path2D();
    hole.arc(0, -36, 10, 0, Math.PI * 2);
    opening(ctx, hole, d);
    // Tracery: a broken wheel of stone.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      if (k === 4) continue;
      const a = (k / 6) * Math.PI * 2;
      ctx.moveTo(0, -36);
      ctx.lineTo(Math.cos(a) * 10, -36 + Math.sin(a) * 10);
    }
    ctx.stroke();
    ctx.strokeStyle = ABBEY_L;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    flat(ctx, circle(0, -36, 3), ABBEY, INK, 1.2);
    archStones(ctx, 0, -36, 10, 0, Math.PI * 2, 10);
    // Doorway below.
    const door = pointedArch(0, 0, 13, 20);
    opening(ctx, door, d);
    ivy(ctx, rnd, [24, -44, 20, -34, 23, -24, 20, -12, 22, -2], 11);
    rubble(ctx, rnd, [[-30, 3, 1.1], [30, 3, 0.9]]);
  } else {
    // Low broken corner with fallen blocks.
    const front = [-30, 0, -30, -26, -24, -30, -18, -27, -12, -32, -6, -28, 0, -22, 6, -20, 12, -14, 18, -12, 18, 0];
    thickWall(ctx, rnd, front, d, ABBEY);
    // Return wall going back on the right.
    const side = poly([18, 0, 30, -9, 30, -20, 26, -24, 22, -20, 18, -12]);
    blob(ctx, side, { fill: shade(ABBEY, 0.22), lw: 1.8, so: [1, 1] });
    masonry(ctx, side, 18, 30, -24, 0, 6, 7, MORTAR, rnd, 0.8);
    const hole = roundArch(-15, 0, 12, 18);
    opening(ctx, hole, d);
    // Fallen blocks.
    for (const [x, y, w, h, a] of [[24, 4, 10, 6, 0.2], [-36, 3, 9, 6, -0.25], [6, 6, 8, 5, 0.1]] as const) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      blob(ctx, rrect(-w / 2, -h, w, h, 1), { fill: ABBEY, lw: 1.5 });
      ctx.restore();
    }
    ivy(ctx, rnd, [-28, -26, -22, -20, -26, -12, -22, -4], 9);
    // Moss on the top.
    blob(ctx, smooth([-25, -30, -20, -32, -13, -33, -14, -30, -20, -28]), { fill: '#7fae48', lw: 1 });
  }
  tuft(ctx, -30, 1.5, 1, C.grassShade, rnd);
  tuft(ctx, 20, 1.5, 0.9, C.grassShade, rnd);
  void ABBEY_D;
}

decor('ruin', { w: 96, h: 90, ax: 46, ay: 80 }, 4, paintRuin);

// ------------------------------------------------------------ pillar

function plinth(ctx: Ctx, rnd: Rnd, w: number, h: number): void {
  const d: [number, number] = [4, -3];
  thickWall(ctx, rnd, [-w, 0, -w, -h, w, -h, w, 0], d, ABBEY, 5, 8);
}

function shaft(ctx: Ctx, rnd: Rnd, y0: number, y1: number, r: number, topPts: number[] | null): Path2D {
  // y0 = bottom, y1 = top (negative). topPts = jagged broken top (x, y pairs left->right) or null.
  const p = new Path2D();
  p.moveTo(-r, y0);
  if (topPts) {
    p.lineTo(-r, topPts[1]);
    for (let i = 0; i < topPts.length; i += 2) p.lineTo(topPts[i], topPts[i + 1]);
    p.lineTo(r, topPts[topPts.length - 1]);
  } else {
    p.lineTo(-r, y1);
    p.lineTo(r, y1);
  }
  p.lineTo(r, y0);
  p.ellipse(0, y0, r, r * 0.35, 0, 0, Math.PI);
  p.closePath();
  ctx.fillStyle = ABBEY;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  // Cylinder shading + fluting.
  const g = ctx.createLinearGradient(-r, 0, r, 0);
  g.addColorStop(0, tint(ABBEY, 0.2));
  g.addColorStop(0.3, tint(ABBEY, 0.35));
  g.addColorStop(0.65, ABBEY);
  g.addColorStop(1, shade(ABBEY, 0.38));
  ctx.fillStyle = g;
  ctx.fillRect(-r, y1 - 10, r * 2, y0 - y1 + 20);
  ctx.strokeStyle = MORTAR;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (const k of [-0.62, -0.22, 0.2, 0.6]) {
    ctx.moveTo(k * r, y0);
    ctx.lineTo(k * r, y1 - 10);
  }
  ctx.stroke();
  // Drum joints.
  for (let y = y0 - 12; y > y1; y -= 12) {
    ctx.beginPath();
    ctx.ellipse(0, y, r, r * 0.3, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(p);
  void rnd;
  return p;
}

function paintPillar(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 18, 6, 0.34, 3, 1);
  const r = 6.5;
  if (v === 2) {
    // Short stump and a fallen drum.
    plinth(ctx, rnd, 10, 5);
    shaft(ctx, rnd, -5, -18, r, [-r, -15, -3, -19, 0, -16, 3, -20, r, -17]);
    blob(ctx, ellipse(0.5, -17.5, r - 0.6, 1.8), { fill: ABBEY_L, shade: ABBEY, lw: 1 });
    // Fallen drum lying on its side.
    const fx = 16;
    blob(ctx, rrect(fx - 6, -9, 14, 10, 2), { fill: ABBEY, so: [1, 2], lw: 1.5 });
    blob(ctx, ellipse(fx - 6, -4, 3.4, 5), { fill: ABBEY_L, shade: ABBEY, lw: 1.4 });
    rubble(ctx, rnd, [[-13, 3, 0.8]]);
    tuft(ctx, 10, 1.5, 0.9, C.grassShade, rnd);
    return;
  }
  ctx.save();
  if (v === 3) {
    ctx.rotate(0.12);
  }
  plinth(ctx, rnd, 10, 6);
  const top = v === 1 ? -40 : -46;
  if (v === 1) {
    shaft(ctx, rnd, -6, top, r, [-r, -38, -4, -43, -1, -39, 2, -46, 4, -42, r, -44]);
    blob(ctx, smooth([-5, -40, -1, -41, 2, -45, 5, -43, 4, -41, -1, -38.5]), { fill: ABBEY_L, shade: ABBEY, lw: 0.9 });
  } else {
    shaft(ctx, rnd, -6, top, r, null);
    // Capital: a flared block with a scroll on each side.
    const cap = poly([-r - 1, top + 1, -r - 4, top - 4, r + 4, top - 4, r + 1, top + 1]);
    blob(ctx, cap, { fill: ABBEY, lw: 1.5, so: [1, 1] });
    const d: [number, number] = [3.5, -2.6];
    const abacus = [-r - 6, top - 4, -r - 6, top - 8, r + 6, top - 8, r + 6, top - 4];
    thickWall(ctx, rnd, abacus, d, ABBEY, 20, 40);
    for (const s of [-1, 1]) {
      flat(ctx, circle(s * (r + 3), top - 2, 2.2), ABBEY_L, INK, 1.1);
      flat(ctx, circle(s * (r + 3), top - 2, 0.9), MORTAR, false);
    }
  }
  if (v === 3) ivy(ctx, rnd, [-6, -2, -4, -12, -7, -22, -3, -32, -6, -40], 12);
  ctx.restore();
  if (v === 0) ivy(ctx, rnd, [5, -4, 7, -12, 4, -18], 5);
  tuft(ctx, -12, 1.5, 0.9, C.grassShade, rnd);
  tuft(ctx, 12, 1.5, 0.8, C.grassShade, rnd);
}

decor('pillar', { w: 52, h: 72, ax: 24, ay: 62 }, 4, paintPillar);

// ------------------------------------------------------------ grave

function mound(ctx: Ctx): void {
  blob(ctx, smooth([-11, 1.5, -9, -2.5, -2, -3.5, 6, -3.5, 12, -1.5, 13, 2, 3, 4, -6, 4]), { fill: '#8a6c4c', shade: '#664c34', so: [1.2, 1.4], lw: 1.4 });
  ctx.strokeStyle = '#5c9a38';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const x of [-7, -2, 4, 9]) {
    ctx.moveTo(x, -2.5);
    ctx.lineTo(x - 1, -5);
  }
  ctx.stroke();
}

function paintGrave(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 14, 4.5, 0.32, 2, 1);
  const stone: Hex = ['#a9a69d', '#b3ab9c', C.wood, '#9fa09a'][v];
  if (v === 0) {
    const p = smooth([-7, -3, -7.5, -16, -6, -21, 0, -23.5, 6, -21, 7.5, -16, 7, -3]);
    const d: [number, number] = [2.6, -2];
    ctx.fillStyle = shade(stone, 0.35);
    const back = new Path2D();
    back.addPath(p, new DOMMatrix().translate(d[0], d[1]));
    ctx.fill(back);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke(back);
    blob(ctx, p, { fill: stone, so: [1.4, 1], lw: 1.6 });
    // Engraved cross.
    ctx.strokeStyle = shade(stone, 0.45);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.lineTo(0, -8);
    ctx.moveTo(-3.5, -15.5);
    ctx.lineTo(3.5, -15.5);
    ctx.stroke();
    ctx.strokeStyle = tint(stone, 0.4);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0.8, -19);
    ctx.lineTo(0.8, -8);
    ctx.stroke();
    blob(ctx, smooth([-7.4, -10, -6.5, -15, -4, -12, -5, -6]), { fill: '#7fae48', lw: 0.8 });
  } else if (v === 1) {
    // Wheel-headed cross.
    const sx = (x1: number, y1: number, x2: number, y2: number, r: number) => blob(ctx, capsule(x1, y1, x2, y2, r, r), { fill: stone, so: [1.2, 1], lw: 1.5 });
    sx(0, -3, 0, -27, 2.6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.arc(0, -20, 5.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = stone;
    ctx.lineWidth = 2;
    ctx.stroke();
    sx(-8, -20, 8, -20, 2.4);
    sx(0, -3, 0, -27, 2.4);
    flat(ctx, circle(0, -20, 2.4), tint(stone, 0.2), INK, 1);
    blob(ctx, rrect(-5, -5, 10, 5, 1), { fill: shade(stone, 0.1), lw: 1.4 });
  } else if (v === 2) {
    // Wooden marker with a dented helmet hung on it.
    blob(ctx, capsule(0, -1, 0, -24, 1.7), { fill: C.wood, so: [1, 0], lw: 1.4 });
    blob(ctx, capsule(-6, -17, 6, -18, 1.5), { fill: C.wood, so: [0.6, 1], lw: 1.4 });
    ctx.strokeStyle = C.leatherShade;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-1.5, -19);
    ctx.lineTo(1.5, -16);
    ctx.moveTo(1.5, -19);
    ctx.lineTo(-1.5, -16);
    ctx.stroke();
    blob(ctx, smooth([-5.5, -22, -5, -27, 0, -29.5, 5, -27, 5.5, -22]), { fill: C.steel, shade: C.steelShade, lw: 1.3 });
    flat(ctx, capsule(-6, -22, 6, -22, 0.9), C.steelShade, INK, 0.9);
    // A few little flowers left on the grave.
    mound(ctx);
    for (const [x, y, col] of [[-4, -3, '#f6a6c4'], [3, -2.5, '#ffd447']] as const) {
      ctx.strokeStyle = '#3e7e30';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, y);
      ctx.stroke();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        flat(ctx, circle(x + Math.cos(a) * 1.1, y + Math.sin(a) * 1.1, 0.9), col, false);
      }
      dot(ctx, x, y, 0.5, '#fff8e0');
    }
    return;
  } else {
    // Tilted slab, cracked and mossy.
    ctx.save();
    ctx.rotate(-0.18);
    const p = poly([-6.5, -2, -6.5, -19, -4, -21, 4, -21, 6.5, -19, 6.5, -2]);
    const d: [number, number] = [2.6, -2];
    const back = new Path2D();
    back.addPath(p, new DOMMatrix().translate(d[0], d[1]));
    ctx.fillStyle = shade(stone, 0.35);
    ctx.fill(back);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke(back);
    blob(ctx, p, { fill: stone, so: [1.4, 1], lw: 1.6 });
    ctx.strokeStyle = shade(stone, 0.45);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(2, -21);
    ctx.lineTo(0, -15);
    ctx.lineTo(2.5, -11);
    ctx.lineTo(1, -7);
    ctx.moveTo(-3.5, -16);
    ctx.lineTo(-1, -16);
    ctx.moveTo(-3.5, -13);
    ctx.lineTo(-1.5, -13);
    ctx.stroke();
    blob(ctx, smooth([-6.5, -18, -4, -21, 1, -21, -1, -19, -5, -16]), { fill: '#7fae48', lw: 0.8 });
    ctx.restore();
  }
  mound(ctx);
  tuft(ctx, 11, 1.5, 0.7, C.grassShade, rnd);
}

decor('grave', { w: 40, h: 42, ax: 18, ay: 34 }, 4, paintGrave);
