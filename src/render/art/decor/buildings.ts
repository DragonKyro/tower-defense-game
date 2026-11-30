// Village buildings: house, barn, windmill. Oblique 3/4 view: the front face
// looks at the camera, depth runs up-right (so right-hand side walls show, in
// shade). Light from the top-left.

import { blob, capsule, circle, ellipse, flat, groundShadow, poly, rrect, smooth, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint, type Hex } from '../palette';
import { decor, dot, litWindow, masonry, rr, stoneDabs, tuft, type Rnd } from './util';
import { barrel, sack, sigil } from './props';

// ------------------------------------------------------------ helpers

/** Polygon with rounded corners (radius r). */
export function rpoly(pts: number[], r: number): Path2D {
  const p = new Path2D();
  const n = pts.length / 2;
  const X = (i: number) => pts[((i + n) % n) * 2];
  const Y = (i: number) => pts[((i + n) % n) * 2 + 1];
  p.moveTo((X(0) + X(1)) / 2, (Y(0) + Y(1)) / 2);
  for (let i = 1; i <= n; i++) p.arcTo(X(i), Y(i), X(i + 1), Y(i + 1), r);
  p.closePath();
  return p;
}

/** Rows of thatch: lumpy row edges and straw strokes, clipped. */
export function thatch(ctx: Ctx, clip: Path2D, x0: number, x1: number, y0: number, y1: number, rnd: Rnd, col: Hex = C.thatch, rowH = 6.5): void {
  ctx.save();
  ctx.clip(clip);
  const dark = shade(col, 0.3);
  const light = tint(col, 0.4);
  for (let y = y0 + rowH; y < y1 + rowH; y += rowH) {
    // Row edge: a lumpy darker line with a lit lip above it.
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 4) ctx.lineTo(x, y + Math.sin(x * 0.7 + y) * 0.8 + rr(rnd, -0.3, 0.3));
    ctx.stroke();
    ctx.strokeStyle = light;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 4) ctx.lineTo(x, y - 1.6 + Math.sin(x * 0.7 + y) * 0.8);
    ctx.stroke();
    // Straw strokes.
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = x0 + rr(rnd, 0, 3); x < x1; x += rr(rnd, 2.5, 4.5)) {
      const l = rr(rnd, 2, rowH - 1.5);
      ctx.moveTo(x, y - rowH + 1.5);
      ctx.lineTo(x + 0.4, y - rowH + 1.5 + l);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Scalloped roof tiles on a plane: origin + u (along rows) + v (up the
 * slope). Rows are drawn in that skewed space so they follow the plane.
 */
export function tiles(ctx: Ctx, clip: Path2D, o: [number, number], u: [number, number], v: [number, number], uLen: number, vLen: number, col: Hex, rowH = 5, tileW = 6): void {
  ctx.save();
  ctx.clip(clip);
  ctx.transform(u[0], u[1], v[0], v[1], o[0], o[1]);
  const dark = shade(col, 0.32);
  const light = tint(col, 0.3);
  let row = 0;
  for (let y = -2; y < vLen + rowH; y += rowH, row++) {
    const off = row % 2 ? tileW / 2 : 0;
    // Shadow band just above each row's lower edge.
    ctx.fillStyle = rgba(dark, 0.35);
    ctx.fillRect(-tileW, y + rowH * 0.55, uLen + tileW * 2, rowH * 0.45);
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let x = -tileW + off; x < uLen + tileW; x += tileW) {
      ctx.moveTo(x + tileW, y + rowH);
      ctx.arc(x + tileW / 2, y + rowH, tileW / 2, 0, Math.PI, true);
    }
    ctx.stroke();
    ctx.strokeStyle = light;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (let x = -tileW + off; x < uLen + tileW; x += tileW) {
      ctx.moveTo(x + 1.2, y + rowH * 0.9);
      ctx.lineTo(x + tileW * 0.4, y + rowH * 0.25);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Vertical wooden planks inside a clip. */
function planks(ctx: Ctx, clip: Path2D, x0: number, x1: number, y0: number, y1: number, step: number, col: Hex, rnd: Rnd): void {
  ctx.save();
  ctx.clip(clip);
  ctx.strokeStyle = shade(col, 0.35);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let x = x0 + step; x < x1; x += step) {
    ctx.moveTo(x + rr(rnd, -0.3, 0.3), y0);
    ctx.lineTo(x + rr(rnd, -0.3, 0.3), y1);
  }
  ctx.stroke();
  // Knots.
  for (let i = 0; i < 3; i++) dot(ctx, rr(rnd, x0 + 2, x1 - 2), rr(rnd, y0 + 2, y1 - 2), 0.7, shade(col, 0.4));
  ctx.restore();
}

function smoke(ctx: Ctx, x: number, y: number): void {
  for (const [dx, dy, r, a] of [[0, 0, 3.6, 0.55], [3, -6, 4.4, 0.45], [1, -13, 5.2, 0.32], [5, -20, 5.6, 0.2]] as const) {
    flat(ctx, circle(x + dx, y + dy, r), rgba('#f4efe6', a), false);
    flat(ctx, circle(x + dx - r * 0.3, y + dy - r * 0.3, r * 0.5), rgba('#ffffff', a * 0.6), false);
  }
}

/** Plank door with iron straps; (x, y) = bottom-left. */
function door(ctx: Ctx, x: number, y: number, w: number, h: number, col: Hex, rnd: Rnd): void {
  const p = new Path2D();
  p.moveTo(x, y);
  p.lineTo(x, y - h + w / 2);
  p.arc(x + w / 2, y - h + w / 2, w / 2, Math.PI, 0);
  p.lineTo(x + w, y);
  p.closePath();
  // Frame.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.stroke(p);
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 2;
  ctx.stroke(p);
  blob(ctx, p, { fill: col, so: [1.4, 0], lo: [1, 0], lw: 1.2 });
  planks(ctx, p, x, x + w, y - h, y, w / 3, col, rnd);
  ctx.strokeStyle = C.ironShade;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(x, y - h * 0.3);
  ctx.lineTo(x + w * 0.7, y - h * 0.3);
  ctx.moveTo(x, y - h * 0.68);
  ctx.lineTo(x + w * 0.7, y - h * 0.68);
  ctx.stroke();
  dot(ctx, x + w * 0.78, y - h * 0.45, 0.9, C.gold);
  // Step.
  flat(ctx, rrect(x - 1.5, y - 1, w + 3, 2.4, 1), C.stone, INK, 1);
}

function flowerBox(ctx: Ctx, x: number, y: number, w: number, rnd: Rnd): void {
  for (let i = 0; i < 4; i++) {
    const fx = x + 1 + (i / 3) * (w - 2);
    flat(ctx, circle(fx, y - 1.4, 1.6), '#4f9a3a', INK, 0.6);
  }
  for (let i = 0; i < 3; i++) {
    const fx = x + 2 + rr(rnd, 0, w - 4);
    flat(ctx, circle(fx, y - 2.6, 1.2), i % 2 ? '#e8483e' : '#ffd447', INK, 0.5);
  }
  flat(ctx, rrect(x, y - 0.6, w, 2.6, 0.6), C.woodShade, INK, 0.9);
}

// ------------------------------------------------------------ house

const PLASTER = '#f3e4c2';

function paintHouse(ctx: Ctx, v: number, rnd: Rnd): void {
  const H = 26;
  const xl = -34;
  const xr = 20;
  const dx = 14;
  const dy = -10;
  const R = 23;
  const stoneWalls = v === 2 || v === 3;
  const wall = stoneWalls ? '#c9bea8' : PLASTER;
  const roofKind: 'thatch' | 'red' | 'blue' = v === 1 ? 'red' : v === 2 ? 'blue' : 'thatch';
  groundShadow(ctx, 46, 12, 0.34, 6, -2);

  // Side wall + gable (in shade).
  const gx = xr + dx / 2;
  const gy = -H + dy / 2 - R;
  const side = poly([xr, 0, xr + dx, dy, xr + dx, dy - H, gx, gy, xr, -H]);
  const sideCol = shade(wall, 0.3);
  flat(ctx, side, sideCol, false);
  if (stoneWalls) masonry(ctx, side, xr, xr + dx, gy, 0, 6.5, 8, shade(sideCol, 0.3), rnd, 0.8);
  else {
    // Timber frame on the gable.
    ctx.save();
    ctx.clip(side);
    ctx.strokeStyle = C.woodShade;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(xr, -H);
    ctx.lineTo(xr + dx, dy - H);
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx, dy / 2);
    ctx.stroke();
    ctx.restore();
  }
  litWindow(ctx, gx - 2.5, -H + dy / 2 - 10, 5, 6, C.woodShade, true, true);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(side);

  // Front wall.
  const front = poly([xl, 0, xr, 0, xr, -H, xl, -H]);
  blob(ctx, front, { fill: wall, so: [0, 0], lo: [0, 0], shade: false, light: false, lw: 1.8 });
  ctx.save();
  ctx.clip(front);
  const g = ctx.createLinearGradient(xl, -H, xr, 0);
  g.addColorStop(0, rgba('#fff6dc', 0.25));
  g.addColorStop(1, rgba('#2b1830', 0.12));
  ctx.fillStyle = g;
  ctx.fill(front);
  // Eave shadow across the top of the wall.
  ctx.fillStyle = rgba('#2b1830', 0.28);
  ctx.fillRect(xl, -H, xr - xl, 5);
  ctx.restore();
  if (stoneWalls) {
    masonry(ctx, front, xl, xr, -H, 0, 6.5, 10, shade(wall, 0.38), rnd, 0.9);
    stoneDabs(ctx, front, xl, xr, -H, 0, 6.5, 10, tint(wall, 0.45), rnd);
  } else {
    // Half-timbering.
    ctx.save();
    ctx.clip(front);
    const beam = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.strokeStyle = '#7a4a2a';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    };
    beam(xl + 1.5, 0, xl + 1.5, -H);
    beam(xr - 1.5, 0, xr - 1.5, -H);
    beam(xl, -H + 2, xr, -H + 2);
    beam(xl, -10, xl + 10, -10);
    beam(xr - 10, -10, xr, -10);
    beam(-18, 0, -18, -H);
    beam(4, 0, 4, -H);
    beam(xl + 1.5, -10, -18, -H + 2);
    beam(xr - 1.5, -10, 4, -H + 2);
    ctx.restore();
  }
  // Door + windows.
  door(ctx, -13, 0, 10, 18, v === 3 ? '#4a73b8' : C.wood, rnd);
  litWindow(ctx, -29, -19, 8, 8, C.woodShade);
  litWindow(ctx, 8, -19, 8, 8, C.woodShade);
  flowerBox(ctx, -30, -10, 10, rnd);
  flowerBox(ctx, 7, -10, 10, rnd);
  // Lantern by the door.
  flat(ctx, capsule(-1.5, -16, 1, -16, 0.6), C.iron, INK, 0.7);
  flat(ctx, rrect(0, -16, 2.6, 3.6, 0.8), '#ffd76a', INK, 0.8);

  // Roof: front plane + gable edge band.
  const eaveY = -H + 4.5;
  const ridgeY = gy - 1.5;
  const rl = gx - (xr - xl) - 4;
  const roofCol: Hex = roofKind === 'thatch' ? C.thatch : roofKind === 'red' ? C.roofRed : C.roofBlue;
  const roofFront = rpoly([xl - 6, eaveY, xr + 4.5, eaveY, gx + 1.5, ridgeY, rl, ridgeY], roofKind === 'thatch' ? 3.5 : 1.5);
  ctx.fillStyle = roofCol;
  ctx.fill(roofFront);
  ctx.save();
  ctx.clip(roofFront);
  const rg = ctx.createLinearGradient(0, ridgeY, 0, eaveY);
  rg.addColorStop(0, rgba('#fff6dc', 0.22));
  rg.addColorStop(1, rgba('#2b1830', 0.1));
  ctx.fillStyle = rg;
  ctx.fill(roofFront);
  ctx.restore();
  if (roofKind === 'thatch') thatch(ctx, roofFront, xl - 8, xr + 8, ridgeY, eaveY, rnd, roofCol);
  else tiles(ctx, roofFront, [xl - 8, eaveY], [1, 0], [0, -1], xr - xl + 20, eaveY - ridgeY, roofCol, 5, 6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.stroke(roofFront);
  // Chunky eave lip.
  if (roofKind === 'thatch') {
    const lip = rpoly([xl - 7, eaveY - 2.5, xr + 5, eaveY - 2.5, xr + 5.5, eaveY + 2, xl - 7.5, eaveY + 2], 2);
    blob(ctx, lip, { fill: shade(roofCol, 0.12), so: [0.6, 1.2], lw: 1.6 });
  }
  // Gable edge band (roof thickness along the gable).
  const band = poly([xr + 4.5, eaveY, gx + 1.5, ridgeY, xr + dx + 4.5, dy - H + 4.5, xr + dx, dy - H, gx, gy + 1, xr, -H]);
  blob(ctx, band, { fill: roofKind === 'thatch' ? shade(roofCol, 0.15) : tint(roofCol, 0.15), so: [1, 0.8], lw: 1.7 });
  if (roofKind !== 'thatch') {
    // Barge board trim.
    ctx.strokeStyle = C.cream;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(xr + 2, -H + 1.5);
    ctx.lineTo(gx + 0.5, gy - 0.6);
    ctx.lineTo(xr + dx + 2, dy - H + 1.5);
    ctx.stroke();
  }
  // Ridge cap.
  blob(ctx, capsule(rl + 2, ridgeY + 0.5, gx, ridgeY + 0.5, 2.2), { fill: roofKind === 'thatch' ? shade(roofCol, 0.18) : shade(roofCol, 0.2), lw: 1.4, so: [0.5, 1] });

  // Chimney.
  const cx = -14;
  const ch = rrect(cx - 4, ridgeY - 8, 8, 18, 1);
  blob(ctx, ch, { fill: '#c9bea8', shade: '#968b78', so: [2.4, 0], lw: 1.6 });
  masonry(ctx, ch, cx - 4, cx + 4, ridgeY - 8, ridgeY + 10, 4, 4, '#7e7462', rnd, 0.7);
  flat(ctx, rrect(cx - 5, ridgeY - 10, 10, 3, 1), '#ded4c0', INK, 1.3);
  if (roofKind === 'thatch') {
    blob(ctx, smooth([cx - 7, ridgeY + 12, cx - 5, ridgeY + 7, cx + 5, ridgeY + 7, cx + 7, ridgeY + 12]), { fill: shade(roofCol, 0.08), lw: 1.2 });
  }
  smoke(ctx, cx + 1, ridgeY - 15);

  // Yard props.
  if (v === 0 || v === 2) barrel(ctx, xr + 6, 3, 0.62);
  if (v === 1) sack(ctx, xl - 2, 3, 0.65);
  if (v === 3) {
    // Firewood pile.
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) {
      const lx = xl - 4 + j * 4 + i * 2;
      const ly = 1 - i * 3.4;
      flat(ctx, circle(lx, ly, 2), '#e3b37a', INK, 0.9);
      dot(ctx, lx, ly, 0.7, C.woodShade);
    }
  }
  tuft(ctx, xl + 2, 1.5, 1, C.grassShade, rnd);
  tuft(ctx, xr + 12, -2, 0.8, C.grassShade, rnd);
}

decor('house', { w: 104, h: 116, ax: 50, ay: 100 }, 4, paintHouse);

// ------------------------------------------------------------ barn

function paintBarn(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 50, 13, 0.34, 8, -3);
  const wallCol: Hex = v === 1 ? '#a8784a' : v === 2 ? '#e9dcc0' : '#c64a38';
  const trim: Hex = v === 2 ? C.navy : '#f7efdc';
  const roofCol: Hex = v === 1 ? C.roofRed : v === 2 ? C.roofBlue : '#6e7487';
  const xl = -32;
  const xr = 22;
  const H = 28;
  const dx = 20;
  const dy = -14;
  const kx = 8; // gambrel knee inset
  const knee = -H - 20;
  const apex = -H - 32;
  const mx = (xl + xr) / 2;

  // Side wall.
  const side = poly([xr, 0, xr + dx, dy, xr + dx, dy - H, xr, -H]);
  blob(ctx, side, { fill: shade(wallCol, 0.3), shade: false, light: false, lw: 1.8 });
  planks(ctx, side, xr, xr + dx, dy - H - 4, 2, 4, shade(wallCol, 0.3), rnd);
  if (v !== 3) litWindow(ctx, xr + 7, -H + 6, 6, 7, trim, false, false);
  // Lean-to shed against the side wall (v3).
  if (v === 3) {
    const sf = poly([xr + 4, 0, xr + 20, 0, xr + 20, -14, xr + 4, -14]);
    blob(ctx, sf, { fill: C.wood, shade: false, light: false, lw: 1.6 });
    planks(ctx, sf, xr + 4, xr + 20, -14, 0, 3.5, C.wood, rnd);
    flat(ctx, rrect(xr + 9, -10, 6, 10, 0.5), '#3a2418', INK, 1.2);
    const ss = poly([xr + 20, 0, xr + 26, -4, xr + 26, -18, xr + 20, -14]);
    blob(ctx, ss, { fill: shade(C.wood, 0.32), shade: false, light: false, lw: 1.6 });
    const sr = poly([xr + 2, -12.5, xr + 22, -12.5, xr + 28, -24, xr + 8, -24]);
    ctx.fillStyle = shade(roofCol, 0.05);
    ctx.fill(sr);
    tiles(ctx, sr, [xr + 2, -12.5], [1, 0], [0.47, -0.88], 26, 13, shade(roofCol, 0.05), 4.4, 5);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.stroke(sr);
    barrel(ctx, xr + 25, 3, 0.55);
  }

  // Front gable (gambrel).
  const frontPts = [xl, 0, xr, 0, xr, -H, xr - kx, knee, mx, apex, xl + kx, knee, xl, -H];
  const front = poly(frontPts);
  blob(ctx, front, { fill: wallCol, shade: false, light: false, lw: 1.9 });
  ctx.save();
  ctx.clip(front);
  const g = ctx.createLinearGradient(xl, apex, xr, 0);
  g.addColorStop(0, rgba('#fff6dc', 0.25));
  g.addColorStop(1, rgba('#2b1830', 0.16));
  ctx.fillStyle = g;
  ctx.fill(front);
  ctx.restore();
  planks(ctx, front, xl, xr, apex, 0, 4.5, wallCol, rnd);
  // Trim along the gable.
  ctx.strokeStyle = trim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(xl + 1.5, -H);
  ctx.lineTo(xl + kx + 1, knee + 1);
  ctx.lineTo(mx, apex + 2);
  ctx.lineTo(xr - kx - 1, knee + 1);
  ctx.lineTo(xr - 1.5, -H);
  ctx.moveTo(xl + 1.2, -1);
  ctx.lineTo(xl + 1.2, -H);
  ctx.moveTo(xr - 1.2, -1);
  ctx.lineTo(xr - 1.2, -H);
  ctx.stroke();
  // Big double doors with X braces.
  const dw = 26;
  const dh = 22;
  const dx0 = mx - dw / 2;
  const doors = rrect(dx0, -dh, dw, dh, 0.5);
  flat(ctx, doors, shade(wallCol, 0.1), INK, 1.6);
  planks(ctx, doors, dx0, dx0 + dw, -dh, 0, 3.25, wallCol, rnd);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 1.8;
  for (const x of [dx0, mx]) {
    ctx.strokeRect(x + 1, -dh + 1, dw / 2 - 2, dh - 2);
    ctx.beginPath();
    ctx.moveTo(x + 1, -dh + 1);
    ctx.lineTo(x + dw / 2 - 1, -1);
    ctx.moveTo(x + dw / 2 - 1, -dh + 1);
    ctx.lineTo(x + 1, -1);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mx, -dh);
  ctx.lineTo(mx, 0);
  ctx.stroke();
  // Hay-loft door with straw spilling out, and the hoist beam.
  const lw0 = 10;
  const ly0 = knee + 2;
  flat(ctx, rrect(mx - lw0 / 2, ly0, lw0, 11, 0.5), '#3a2418', INK, 1.4);
  ctx.strokeStyle = trim;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(mx - lw0 / 2 - 1, ly0 - 1, lw0 + 2, 13);
  blob(ctx, smooth([mx - 5, ly0 + 11, mx - 4, ly0 + 6, mx, ly0 + 5, mx + 4, ly0 + 6, mx + 5, ly0 + 11, mx + 7, ly0 + 13, mx - 7, ly0 + 13]), { fill: C.thatch, lw: 1.1 });
  blob(ctx, capsule(mx, apex + 5, mx, apex - 1, 1.6), { fill: C.wood, lw: 1.1 });
  blob(ctx, capsule(mx - 1, apex + 2, mx + 9, apex + 2, 1.3), { fill: C.wood, lw: 1.1 });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(mx + 8, apex + 2);
  ctx.lineTo(mx + 8, ly0 + 2);
  ctx.stroke();

  // Roof planes on the right: lower (steep) + upper (shallow).
  const lower = poly([xr + 2, -H + 2, xr - kx + 1, knee - 1, xr - kx + 1 + dx, knee - 1 + dy, xr + 2 + dx, -H + 2 + dy]);
  const upper = poly([xr - kx + 1, knee - 1, mx, apex - 2, mx + dx, apex - 2 + dy, xr - kx + 1 + dx, knee - 1 + dy]);
  const dlen = Math.hypot(dx, dy);
  const u: [number, number] = [dx / dlen, dy / dlen];
  for (const [p, a, b, lit] of [
    [lower, [xr + 2, -H + 2], [xr - kx + 1, knee - 1], 0.0],
    [upper, [xr - kx + 1, knee - 1], [mx, apex - 2], 0.18],
  ] as const) {
    const col = lit ? tint(roofCol, lit) : roofCol;
    ctx.fillStyle = col;
    ctx.fill(p);
    const vx = b[0] - a[0];
    const vy = b[1] - a[1];
    const vl = Math.hypot(vx, vy);
    tiles(ctx, p, [a[0], a[1]], u, [vx / vl, vy / vl], dlen + 4, vl + 2, col, 4.6, 5.5);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke(p);
  }
  // Eave edge on the front gable (roof thickness).
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(xl - 2, -H + 2);
  ctx.lineTo(xl + kx - 1, knee - 1);
  ctx.lineTo(mx, apex - 2);
  ctx.lineTo(xr - kx + 1, knee - 1);
  ctx.lineTo(xr + 2, -H + 2);
  ctx.stroke();
  ctx.strokeStyle = shade(roofCol, 0.15);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Weathervane / cupola on the ridge.
  const rx = mx + dx * 0.5;
  const ry = apex - 2 + dy * 0.5;
  blob(ctx, rrect(rx - 4, ry - 8, 8, 8, 1), { fill: trim, lw: 1.3 });
  flat(ctx, rrect(rx - 2, ry - 6.5, 4, 4, 0.5), '#3a2418', false);
  blob(ctx, poly([rx - 6, ry - 7.5, rx, ry - 13, rx + 6, ry - 7.5]), { fill: roofCol, lw: 1.3 });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(rx, ry - 13);
  ctx.lineTo(rx, ry - 19);
  ctx.stroke();
  // A little rooster vane.
  blob(ctx, smooth([rx - 3, ry - 18, rx + 1, ry - 21, rx + 3, ry - 19, rx + 1, ry - 17]), { fill: C.gold, lw: 0.9 });

  // Yard: hay bale and a pitchfork.
  blob(ctx, rrect(xl - 9, -7, 11, 7, 1.5), { fill: C.thatch, lw: 1.3 });
  ctx.strokeStyle = C.thatchShade;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(xl - 6, -7);
  ctx.lineTo(xl - 6, 0);
  ctx.moveTo(xl - 1, -7);
  ctx.lineTo(xl - 1, 0);
  ctx.stroke();
  if (v === 2) {
    // Realmguard estate: a blue banner by the doors.
    sigil(ctx, mx, knee - 4, 3.2);
  }
  tuft(ctx, xr + 2, 1, 1, C.grassShade, rnd);
  tuft(ctx, xl + 4, 1.5, 0.9, C.grassShade, rnd);
}

decor('barn', { w: 120, h: 104, ax: 54, ay: 90 }, 4, paintBarn);

// ------------------------------------------------------------ windmill

function sail(ctx: Ctx, len: number, furled: boolean): void {
  // In arm-local space: the spar runs from (0, 0) up to (0, -len).
  const r0 = 9;
  // Lattice frame on the trailing side.
  const fw = 10;
  const frame = rrect(1, -len, fw, len - r0, 1);
  ctx.fillStyle = rgba('#3a2418', 0.25);
  ctx.fill(frame);
  if (!furled) {
    const cloth = smooth([1.5, -r0 - 1, fw + 0.5, -r0 - 2, fw + 1.2, -len * 0.6, fw + 0.5, -len + 1, 1.5, -len + 1], true);
    blob(ctx, cloth, { fill: '#f6ecd4', shade: '#d8c49c', so: [1.6, 0], lo: [1, 0], lw: 1.2 });
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.rect(1, -len, fw, len - r0);
  for (let y = -r0 - 7; y > -len + 1; y -= 7) {
    ctx.moveTo(1, y);
    ctx.lineTo(1 + fw, y);
  }
  ctx.moveTo(1 + fw * 0.5, -r0);
  ctx.lineTo(1 + fw * 0.5, -len);
  ctx.stroke();
  ctx.strokeStyle = C.woodLight;
  ctx.lineWidth = 1;
  ctx.stroke();
  // Spar.
  blob(ctx, capsule(0, 0, 0, -len - 2, 1.8, 1.4), { fill: C.wood, so: [0.8, 0], lo: [0.6, 0], lw: 1.4 });
}

function paintWindmill(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 30, 9, 0.36, 6, 0);
  const bodyCol: Hex = v === 1 ? '#c9bea8' : v === 2 ? '#a8784a' : PLASTER;
  const capCol: Hex = v === 0 ? C.thatch : v === 1 ? C.roofRed : v === 2 ? '#6e7487' : C.roofBlue;
  const top = -66;
  const bw = 18;
  const tw = 11.5;
  // Stone base plinth.
  const base = smooth([-bw - 3, 1.5, -bw - 3, -6, -bw, -8, bw, -8, bw + 3, -6, bw + 3, 1.5, 0, 3.5]);
  blob(ctx, base, { fill: C.stone, shade: C.stoneShade, so: [3, 1], lw: 1.7 });
  masonry(ctx, base, -bw - 3, bw + 3, -8, 3, 4.5, 7, C.stoneDark, rnd, 0.8);
  // Tapered body.
  const body = poly([-bw, -6, -tw, top, tw, top, bw, -6]);
  ctx.fillStyle = bodyCol;
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  const g = ctx.createLinearGradient(-bw, 0, bw, 0);
  g.addColorStop(0, tint(bodyCol, 0.15));
  g.addColorStop(0.3, tint(bodyCol, 0.32));
  g.addColorStop(0.62, bodyCol);
  g.addColorStop(1, shade(bodyCol, 0.4));
  ctx.fillStyle = g;
  ctx.fillRect(-bw, top, bw * 2, -top);
  if (v === 1) masonry(ctx, body, -bw, bw, top, -6, 6, 8, shade(bodyCol, 0.38), rnd, 0.8);
  else if (v === 2) planks(ctx, body, -bw, bw, top, -6, 4, bodyCol, rnd);
  else {
    // Plaster cracks + a timber band.
    ctx.strokeStyle = shade(bodyCol, 0.3);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-10, -30);
    ctx.lineTo(-7, -26);
    ctx.lineTo(-8, -22);
    ctx.stroke();
  }
  // Timber band at mid-height (a small gallery).
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.stroke(body);
  const gy = -40;
  const gw = bw - ((bw - tw) * (-gy - 6)) / (-top - 6);
  blob(ctx, rrect(-gw - 4, gy, gw * 2 + 8, 3.2, 1), { fill: C.wood, shade: C.woodShade, lw: 1.4 });
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = -gw - 3; x <= gw + 3; x += 4) {
    ctx.moveTo(x, gy);
    ctx.lineTo(x, gy - 4);
  }
  ctx.stroke();
  flat(ctx, capsule(-gw - 4, gy - 4.5, gw + 4, gy - 4.5, 0.8), C.woodLight, INK, 0.9);
  // Door + windows.
  door(ctx, -5, -6, 10, 16, C.wood, rnd);
  litWindow(ctx, -3, -34, 5.5, 7, C.woodShade, true);
  litWindow(ctx, 1, -58, 5, 6, C.woodShade, true);
  // Cap: a rounded hood.
  const cap = smooth([-tw - 4, top + 2, -tw - 3, top - 8, -7, top - 17, 0, top - 21, 7, top - 17, tw + 3, top - 8, tw + 4, top + 2, 0, top + 4]);
  blob(ctx, cap, { fill: capCol, so: [3, 1.5], lo: [2, 1.6], lw: 1.9 });
  if (v === 0) thatch(ctx, cap, -tw - 5, tw + 5, top - 22, top + 3, rnd, capCol, 5);
  else tiles(ctx, cap, [-tw - 5, top + 3], [1, 0], [0, -1], tw * 2 + 10, 26, capCol, 4.5, 5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.stroke(cap);
  flat(ctx, rrect(-tw - 4.5, top - 0.5, tw * 2 + 9, 3.5, 1.5), shade(capCol, 0.15), INK, 1.4);
  // Finial / pennant.
  blob(ctx, capsule(0, top - 20, 0, top - 30, 0.9), { fill: C.woodShade, lw: 1 });
  if (v === 3) blob(ctx, smooth([0.5, top - 30, 11, top - 28, 7, top - 26.5, 11, top - 25, 0.5, top - 25.5]), { fill: C.gold, shade: C.goldShade, lw: 1 });
  else flat(ctx, circle(0, top - 30, 1.6), C.gold, INK, 0.9);
  // Blades on the front.
  const hx = 0;
  const hy = top - 2;
  const a0 = [0.35, 0.6, 0.15, 0.78][v];
  for (let k = 0; k < 4; k++) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(a0 + (k * Math.PI) / 2);
    sail(ctx, 42, v === 2 && k % 2 === 1);
    ctx.restore();
  }
  blob(ctx, circle(hx, hy, 4.2), { fill: C.wood, lw: 1.5 });
  flat(ctx, circle(hx, hy, 1.8), C.iron, INK, 1);
  dot(ctx, hx - 0.6, hy - 0.6, 0.6, C.steelLight);
  // Grain sacks by the door.
  sack(ctx, 11, 2, 0.6);
  sack(ctx, 16, 3, 0.5, '#d8c090');
  tuft(ctx, -20, 2, 1, C.grassShade, rnd);
  void ellipse;
}

decor('windmill', { w: 112, h: 136, ax: 56, ay: 124 }, 4, paintWindmill);
