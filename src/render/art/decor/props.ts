// Farm, camp and roadside props: haystack, crate, skull, campfire, cart, well,
// tent, fence, banner, lantern.

import { blob, capsule, circle, ellipse, flat, groundShadow, poly, rrect, smooth, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint, type Hex } from '../palette';
import { decor, dot, flame, inkLine, masonry, rock, rr, stoneDabs, tuft, warmGlow, type Rnd } from './util';

// ------------------------------------------------------------ shared bits

/** Straw strokes inside a clip: dark grooves plus a few lit strands. */
function straw(ctx: Ctx, clip: Path2D, x0: number, x1: number, y0: number, y1: number, rnd: Rnd, dark: Hex, light: Hex, n = 14): void {
  ctx.save();
  ctx.clip(clip);
  ctx.lineWidth = 0.9;
  for (let i = 0; i < n; i++) {
    const x = rr(rnd, x0, x1);
    const y = rr(rnd, y0, y1);
    const l = rr(rnd, 4, 8);
    const lean = (x / Math.max(1, Math.abs(x1 - x0))) * 3;
    ctx.strokeStyle = i % 3 === 0 ? light : dark;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + lean * 0.5, y + l * 0.5, x + lean, y + l);
    ctx.stroke();
  }
  ctx.restore();
}

/** A wooden crate in 3/4 view; (x, y) = bottom-front centre. */
export function crate(ctx: Ctx, x: number, y: number, s: number): void {
  const w = 7.5 * s;
  const h = 14 * s;
  const dx = 5.5 * s;
  const dy = -4.2 * s;
  const wood = C.woodLight;
  const front = poly([x - w, y, x + w, y, x + w, y - h, x - w, y - h]);
  const side = poly([x + w, y, x + w + dx, y + dy, x + w + dx, y + dy - h, x + w, y - h]);
  const top = poly([x - w, y - h, x + w, y - h, x + w + dx, y + dy - h, x - w + dx, y + dy - h]);
  flat(ctx, side, shade(wood, 0.32), false);
  flat(ctx, top, tint(wood, 0.25), false);
  flat(ctx, front, wood, false);
  // Frame boards and brace on the front.
  ctx.save();
  ctx.clip(front);
  ctx.strokeStyle = C.wood;
  ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(x - w + 1.2 * s, y - h + 1.2 * s, 2 * w - 2.4 * s, h - 2.4 * s);
  ctx.beginPath();
  ctx.moveTo(x - w + 1.5 * s, y - 1.5 * s);
  ctx.lineTo(x + w - 1.5 * s, y - h + 1.5 * s);
  ctx.stroke();
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - w, y - h / 2);
  ctx.lineTo(x + w, y - h / 2);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x + w + dx * 0.5, y + dy * 0.5);
  ctx.lineTo(x + w + dx * 0.5, y + dy * 0.5 - h);
  ctx.moveTo(x - w + dx * 0.5 + 1, y - h + dy * 0.5);
  ctx.lineTo(x + w + dx * 0.5 - 1, y - h + dy * 0.5);
  ctx.stroke();
  // Nails.
  for (const [nx, ny] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) dot(ctx, x + nx * (w - 1.3 * s), y - h / 2 + ny * (h / 2 - 1.3 * s), 0.55 * s, INK);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke(poly([x - w, y, x + w, y, x + w + dx, y + dy, x + w + dx, y + dy - h, x - w + dx, y + dy - h, x - w, y - h]));
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - w, y - h);
  ctx.lineTo(x + w, y - h);
  ctx.lineTo(x + w + dx, y + dy - h);
  ctx.moveTo(x + w, y - h);
  ctx.lineTo(x + w, y);
  ctx.stroke();
}

/** Barrel; (x, y) = bottom centre. */
export function barrel(ctx: Ctx, x: number, y: number, s: number, wood: Hex = C.wood): void {
  const w = 6.4 * s;
  const h = 15 * s;
  const ry = 2.4 * s;
  const body = smooth([x - w * 0.85, y, x - w * 1.08, y - h * 0.5, x - w * 0.85, y - h, x + w * 0.85, y - h, x + w * 1.08, y - h * 0.5, x + w * 0.85, y, x, y + ry]);
  blob(ctx, body, { fill: wood, so: [2.4 * s, 0], lo: [1.4 * s, 0], lw: 1.4 });
  ctx.save();
  ctx.clip(body);
  ctx.strokeStyle = shade(wood, 0.38);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (const k of [-0.55, -0.15, 0.25, 0.62]) {
    ctx.moveTo(x + k * w * 0.85, y + 1);
    ctx.quadraticCurveTo(x + k * w * 1.15, y - h * 0.5, x + k * w * 0.85, y - h);
  }
  ctx.stroke();
  // Iron hoops.
  for (const hy of [0.2, 0.8]) {
    const yy = y - h * hy;
    const ww = w * (hy === 0.2 || hy === 0.8 ? 1.02 : 1.08);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.ellipse(x, yy, ww, ry, 0, 0, Math.PI);
    ctx.stroke();
    ctx.strokeStyle = C.iron;
    ctx.lineWidth = 1.4 * s;
    ctx.stroke();
  }
  ctx.restore();
  blob(ctx, ellipse(x, y - h, w * 0.85, ry), { fill: tint(wood, 0.2), shade: shade(wood, 0.2), so: [0.5, 0.8], lw: 1.2 });
  ctx.strokeStyle = shade(wood, 0.3);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y - h - 0.6);
  ctx.lineTo(x + w * 0.55, y - h + 0.6);
  ctx.stroke();
}

/** Grain sack; (x, y) = bottom centre. */
export function sack(ctx: Ctx, x: number, y: number, s: number, col: Hex = '#e6d3a4'): void {
  const p = smooth([x - 6 * s, y, x - 7 * s, y - 6 * s, x - 4 * s, y - 11 * s, x - 1.5 * s, y - 12 * s, x - 2.5 * s, y - 14 * s, x + 2.5 * s, y - 14.5 * s, x + 1.5 * s, y - 12 * s, x + 5 * s, y - 10 * s, x + 7 * s, y - 5 * s, x + 6 * s, y + 0.6]);
  blob(ctx, p, { fill: col, lw: 1.3, so: [1.6, 1], lo: [1.2, 1] });
  flat(ctx, capsule(x - 2.4 * s, y - 12 * s, x + 2.4 * s, y - 12.2 * s, 0.9 * s), C.leather, INK, 0.8);
  ctx.strokeStyle = shade(col, 0.3);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - 3 * s, y - 9 * s);
  ctx.quadraticCurveTo(x - 1 * s, y - 5 * s, x - 2 * s, y - 2 * s);
  ctx.moveTo(x + 2.5 * s, y - 9 * s);
  ctx.quadraticCurveTo(x + 4 * s, y - 6 * s, x + 3.5 * s, y - 3 * s);
  ctx.stroke();
}

/** A gold-and-blue Realmguard sigil: a little lantern-star. */
export function sigil(ctx: Ctx, x: number, y: number, r: number, col: Hex = C.gold): void {
  const pts: number[] = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2 - Math.PI / 2;
    const rr2 = k % 2 ? r * 0.42 : r;
    pts.push(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
  }
  flat(ctx, poly(pts), col, INK, Math.max(0.7, r * 0.16));
  flat(ctx, circle(x, y, r * 0.32), C.goldLight, false);
}

// ------------------------------------------------------------ haystack

function paintHaystack(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 19, 6, 0.32, 2, 1);
  const hay = C.thatch;
  const dark = C.thatchShade;
  if (v === 2) {
    // Two round bales.
    for (const [bx, by, s] of [[7, -2, 0.85], [-5, 0, 1]] as const) {
      const r = 9 * s;
      const body = rrect(bx - r * 0.2, by - r * 2, r * 1.6, r * 2, r * 0.5);
      blob(ctx, body, { fill: shade(hay, 0.12), lw: 1.4 });
      straw(ctx, body, bx, bx + r * 1.4, by - r * 2, by - 2, rnd, dark, tint(hay, 0.3), 6);
      blob(ctx, ellipse(bx - r * 0.2, by - r, r * 0.62, r), { fill: hay, so: [1.4, 1.6], lw: 1.5 });
      ctx.strokeStyle = dark;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let k = 0; k < 14; k++) {
        const a = k * 0.9;
        const rad = (k / 14) * r * 0.85;
        ctx.lineTo(bx - r * 0.2 + Math.cos(a) * rad * 0.62, by - r + Math.sin(a) * rad);
      }
      ctx.stroke();
    }
    return;
  }
  if (v === 3) {
    // Stack of square bales.
    const bale = (x: number, y: number, w: number, h: number) => {
      const p = rrect(x, y - h, w, h, 1.5);
      blob(ctx, p, { fill: hay, lw: 1.4 });
      straw(ctx, p, x, x + w, y - h, y - 2, rnd, dark, tint(hay, 0.3), 5);
      ctx.strokeStyle = C.leatherShade;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.3, y - h);
      ctx.lineTo(x + w * 0.3, y);
      ctx.moveTo(x + w * 0.7, y - h);
      ctx.lineTo(x + w * 0.7, y);
      ctx.stroke();
    };
    bale(-15, 0.5, 15, 9);
    bale(0, 0.5, 15, 9);
    bale(-8, -8.5, 15, 9);
    tuft(ctx, 14, 1, 0.7, C.grassShade, rnd);
    return;
  }
  const body = smooth([-16, 1, -15, -8, -10, -19, -2, -25, 6, -24, 12, -17, 16, -8, 16.5, 1, 6, 2.5, -6, 2.5]);
  blob(ctx, body, { fill: hay, so: [3, 2.6], lo: [2, 2], lw: 1.7 });
  straw(ctx, body, -15, 15, -24, -2, rnd, dark, tint(hay, 0.4), 22);
  // Ragged straw fringe at the bottom and top.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = -14; x <= 14; x += 3.2) {
    ctx.moveTo(x, 1.5);
    ctx.lineTo(x + rr(rnd, -1.5, 1.5), 4);
  }
  ctx.stroke();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let k = 0; k < 5; k++) {
    ctx.moveTo(1 + k, -24);
    ctx.lineTo(-2 + k * 2.2, -28 - rr(rnd, 0, 2));
  }
  ctx.stroke();
  // Rope tie around the middle.
  ctx.strokeStyle = C.leatherShade;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-15, -9);
  ctx.quadraticCurveTo(0, -5, 16, -9.5);
  ctx.stroke();
  if (v === 1) {
    // Pitchfork stuck in the stack.
    blob(ctx, capsule(4, -18, 17, -40, 1.1), { fill: C.woodLight, lw: 1.1 });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (const o of [-2.4, 0, 2.4]) {
      ctx.moveTo(4 + o * 0.86, -18 + o * 0.5);
      ctx.lineTo(1 + o * 0.86, -13 + o * 0.5);
    }
    ctx.stroke();
    ctx.strokeStyle = C.steel;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  tuft(ctx, -15, 1.5, 0.8, C.grassShade, rnd);
}

decor('haystack', { w: 44, h: 50, ax: 22, ay: 42 }, 4, paintHaystack);

// ------------------------------------------------------------ crate

function paintCrate(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 16, 5, 0.32, 2, 0.5);
  if (v === 0) {
    crate(ctx, -1, 0, 1);
  } else if (v === 1) {
    crate(ctx, -5, 0, 0.9);
    crate(ctx, 8, 1.5, 0.75);
    crate(ctx, -2, -12.6, 0.75);
  } else if (v === 2) {
    barrel(ctx, -5, 0, 1);
    barrel(ctx, 7, 1.5, 0.8, shade(C.wood, 0.08));
  } else {
    crate(ctx, -4, 0, 0.95);
    sack(ctx, 9, 1.5, 0.9);
  }
  tuft(ctx, -12, 1, 0.7, C.grassShade, rnd);
}

decor('crate', { w: 40, h: 42, ax: 18, ay: 34 }, 4, paintCrate);

// ------------------------------------------------------------ skull (big beast skull)

const BONE = '#efe3c4';
const BONE_D = '#c3ad84';

function horn(ctx: Ctx, side: 1 | -1, cx: number, cy: number, broken: boolean): void {
  const s = side;
  const pts = broken
    ? [cx + s * 7, cy - 4, cx + s * 14, cy - 8, cx + s * 17, cy - 13, cx + s * 15, cy - 14, cx + s * 12, cy - 11, cx + s * 6, cy - 9]
    : [cx + s * 7, cy - 4, cx + s * 15, cy - 7, cx + s * 21, cy - 14, cx + s * 22, cy - 22, cx + s * 19, cy - 27, cx + s * 19.5, cy - 20, cx + s * 16, cy - 14, cx + s * 9, cy - 10];
  blob(ctx, smooth(pts), { fill: '#e6d6b0', shade: '#b39a6c', lw: 1.5 });
  // Ridges.
  ctx.strokeStyle = '#b39a6c';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const t = 0.25 + k * 0.2;
    ctx.moveTo(cx + s * (8 + t * 12), cy - 4 - t * 6);
    ctx.lineTo(cx + s * (9 + t * 12), cy - 9 - t * 7);
  }
  ctx.stroke();
}

function paintSkull(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 22, 6, 0.34, 1, 1);
  // Dirt mound it is half-buried in.
  blob(ctx, smooth([-22, 2, -16, -3, -6, -4, 6, -4, 16, -3, 23, 2, 8, 4, -8, 4]), { fill: '#8f7458', lw: 1.3 });
  if (v === 3) {
    // A ribcage arching out of the ground behind a small skull.
    for (let k = 0; k < 4; k++) {
      const x = -14 + k * 7;
      inkLine(ctx, smooth([x, 0, x - 1, -9 - k, x + 4, -15 - k * 0.5, x + 8, -12, x + 7, -4], false), BONE, 2.2, 1.2);
    }
    inkLine(ctx, smooth([-16, -2, -4, -5, 10, -3], false), BONE_D, 2.4, 1.2);
  }
  const cx = v === 3 ? 10 : 0;
  const sc = v === 3 ? 0.62 : 1;
  ctx.save();
  ctx.translate(cx, 0);
  ctx.scale(sc, sc);
  if (v !== 3) {
    horn(ctx, -1, 0, -10, false);
    horn(ctx, 1, 0, -10, v === 1);
  }
  // Cranium + snout, facing the viewer.
  const head = smooth([-11, -6, -12, -14, -8, -21, 0, -23, 8, -21, 12, -14, 11, -6, 7, -1, 5, 3, -5, 3, -7, -1]);
  blob(ctx, head, { fill: BONE, shade: BONE_D, so: [2.4, 2.4], lw: 1.7 });
  if (v === 2) {
    // Dragon-ish brow spikes.
    for (const s of [-1, 1]) {
      blob(ctx, smooth([s * 6, -20, s * 10, -27, s * 9, -19]), { fill: '#e6d6b0', shade: '#b39a6c', lw: 1.2 });
      blob(ctx, smooth([s * 2, -22, s * 4, -29, s * 5, -21]), { fill: '#e6d6b0', shade: '#b39a6c', lw: 1.2 });
    }
  }
  // Eye sockets with a faint glow deep inside.
  for (const s of [-1, 1]) {
    flat(ctx, smooth([s * 2, -12, s * 4, -16.5, s * 8.5, -15.5, s * 9, -11, s * 5, -9.5]), '#3a2418', INK, 1.1);
    if (v === 2) dot(ctx, s * 5.5, -12.6, 1, '#ff8a2a');
  }
  // Brow ridge highlight.
  ctx.strokeStyle = '#fff8e4';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-8, -18);
  ctx.quadraticCurveTo(-4, -21, 0, -20);
  ctx.stroke();
  // Nostrils.
  flat(ctx, ellipse(-1.8, -4.5, 1.1, 1.8, 0.3), '#3a2418', false);
  flat(ctx, ellipse(1.8, -4.5, 1.1, 1.8, -0.3), '#3a2418', false);
  // Teeth.
  ctx.fillStyle = '#fff8e4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  for (let k = -2; k <= 2; k++) {
    const p = poly([k * 2.2 - 1, 1, k * 2.2 + 1, 1, k * 2.2, 4 + (k % 2 ? 0 : 1)]);
    ctx.fill(p);
    ctx.stroke(p);
  }
  // Crack.
  ctx.strokeStyle = '#a08860';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(3, -22.5);
  ctx.lineTo(4.5, -19);
  ctx.lineTo(3, -17);
  ctx.stroke();
  ctx.restore();
  if (v === 0) {
    // A scattered bone.
    inkLine(ctx, capsule(-20, -1, -11, 1, 0.1), BONE, 2.2, 1.1);
    flat(ctx, circle(-20.5, -1.8, 1.6), BONE, INK, 1);
    flat(ctx, circle(-20, 0.4, 1.6), BONE, INK, 1);
  }
  tuft(ctx, 16, 2, 0.8, '#7a6a3a', rnd);
}

decor('skull', { w: 60, h: 52, ax: 30, ay: 42 }, 4, paintSkull);

// ------------------------------------------------------------ campfire

function stoneRing(ctx: Ctx, rnd: Rnd, rx: number, ry: number, back: boolean): void {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const isBack = Math.sin(a) < 0;
    if (isBack !== back) continue;
    rock(ctx, rnd, Math.cos(a) * rx, Math.sin(a) * ry, 3.6, 3, '#a9a196', 1.2);
  }
}

function paintCampfire(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 18, 5.5, 0.3, 0, 1);
  // Scorched earth + ash.
  flat(ctx, ellipse(0, -0.5, 12, 4.6), '#4a3528', false);
  flat(ctx, ellipse(0, -0.8, 8, 3), '#6a5446', false);
  stoneRing(ctx, rnd, 13, 5, true);
  // Logs: a little teepee.
  const log = (x1: number, y1: number, x2: number, y2: number) => {
    blob(ctx, capsule(x1, y1, x2, y2, 1.9), { fill: C.wood, so: [0.6, 1], lo: [0.4, 0.4], lw: 1.2 });
    flat(ctx, ellipse(x1, y1, 1.5, 1.6), '#e3b37a', INK, 0.8);
  };
  if (v === 3) {
    // Burned low: glowing embers, a wisp of a flame.
    log(-8, 0, 6, -3);
    log(8, 0.5, -4, -2);
    for (let i = 0; i < 6; i++) flat(ctx, ellipse(rr(rnd, -6, 6), rr(rnd, -3, 0), 1.8, 1), i % 2 ? '#ff8a2a' : '#ffd257', false);
    warmGlow(ctx, 0, -3, 16, '#ff8a2a', 0.45);
    flame(ctx, 0, -1, 9, 3.5, rnd);
  } else {
    log(-9, 0.5, 1, -12);
    log(9, 1, -1, -12);
    log(-2, 2.5, 2, -13);
    warmGlow(ctx, 0, -9, 26, '#ffa040', 0.55);
    flame(ctx, 0, -1, v === 1 ? 17 : 20, 7, rnd);
  }
  if (v === 1) {
    // Tripod with a hanging pot.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.lineTo(0, -26);
    ctx.lineTo(11, 2);
    ctx.moveTo(0, -26);
    ctx.lineTo(3, -2);
    ctx.stroke();
    ctx.strokeStyle = C.woodShade;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(0, -19);
    ctx.stroke();
    blob(ctx, smooth([-5.5, -17, 5.5, -17, 5, -12, 2, -10, -2, -10, -5, -12]), { fill: C.iron, shade: C.ironShade, lw: 1.3 });
    flat(ctx, ellipse(0, -17, 5.5, 1.4), '#c8a050', INK, 0.9);
    for (let k = 0; k < 3; k++) flat(ctx, circle(-2 + k * 2, -20 - k * 2.5, 1 + k * 0.3), rgba('#ffffff', 0.55), false);
  } else if (v === 2) {
    // A log seat to the side.
    blob(ctx, capsule(-22, 2, -14, 4, 3), { fill: C.wood, lw: 1.3 });
    flat(ctx, ellipse(-22, 2, 2.4, 2.8), '#e3b37a', INK, 0.9);
  }
  stoneRing(ctx, rnd, 13, 5, false);
  // Embers drifting up.
  for (let i = 0; i < 4; i++) dot(ctx, rr(rnd, -6, 6), rr(rnd, -32, -20), rr(rnd, 0.6, 1.1), i % 2 ? '#ffd257' : '#ff8a2a');
}

decor('campfire', { w: 56, h: 52, ax: 28, ay: 42 }, 4, paintCampfire);

// ------------------------------------------------------------ cart

function wheel(ctx: Ctx, x: number, y: number, r: number, far: boolean): void {
  const rim = far ? shade(C.wood, 0.3) : C.wood;
  ctx.strokeStyle = INK;
  ctx.lineWidth = r * 0.42 + 2.4;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = rim;
  ctx.lineWidth = r * 0.42;
  ctx.stroke();
  ctx.strokeStyle = tint(rim, 0.3);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(x, y, r + r * 0.12, Math.PI * 1.05, Math.PI * 1.6);
  ctx.stroke();
  if (far) return;
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI;
    const p = capsule(x - Math.cos(a) * r * 0.85, y - Math.sin(a) * r * 0.85, x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, 0.75);
    flat(ctx, p, C.woodShade, INK, 0.8);
  }
  flat(ctx, circle(x, y, r * 0.25), C.iron, INK, 1);
}

function paintCart(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 26, 6.5, 0.32, 2, 1);
  const tilt = v === 3 ? 0.18 : 0;
  // Far wheel peeks out behind.
  wheel(ctx, 6, -9, 8.5, true);
  ctx.save();
  if (tilt) {
    ctx.translate(0, -8);
    ctx.rotate(tilt);
    ctx.translate(0, 8);
  }
  // Shafts reaching forward.
  inkLine(ctx, smooth([-14, -12, -20, -10, -25, -6], false), C.woodLight, 2, 1.2);
  // Cargo (behind the front board).
  if (v === 0) {
    const hay = smooth([-16, -16, -15, -24, -8, -29, 2, -30, 12, -27, 17, -21, 16, -16]);
    blob(ctx, hay, { fill: C.thatch, so: [2, 2], lw: 1.5 });
    straw(ctx, hay, -15, 16, -30, -17, rnd, C.thatchShade, tint(C.thatch, 0.35), 14);
  } else if (v === 1) {
    barrel(ctx, -7, -15, 0.75);
    barrel(ctx, 5, -15, 0.75, shade(C.wood, 0.08));
  } else if (v === 2) {
    sack(ctx, -8, -15, 0.75);
    // Pumpkins.
    for (const [px, py, r] of [[4, -18, 5], [11, -17, 4]] as const) {
      blob(ctx, ellipse(px, py, r * 1.15, r), { fill: '#ef8a2c', lw: 1.3 });
      ctx.strokeStyle = '#b75e1a';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(px, py, r * 0.45, r * 0.95, 0, 0, Math.PI * 2);
      ctx.stroke();
      flat(ctx, capsule(px, py - r, px + 1, py - r - 2.5, 0.9), C.leafShade, INK, 0.8);
    }
  }
  // The cart bed.
  const bed = poly([-17, -18, 17, -18, 18, -8, -16, -8]);
  blob(ctx, bed, { fill: C.wood, so: [1.4, 1.8], lw: 1.6 });
  ctx.save();
  ctx.clip(bed);
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-18, -13);
  ctx.lineTo(18, -13);
  for (const x of [-9, 0, 9]) {
    ctx.moveTo(x, -18);
    ctx.lineTo(x + 0.3, -8);
  }
  ctx.stroke();
  ctx.restore();
  flat(ctx, capsule(-17.5, -18.5, 17.5, -18.5, 1.1), C.woodLight, INK, 1);
  ctx.restore();
  // Near wheel.
  wheel(ctx, v === 3 ? 3 : 2, -8, 8.5, false);
  if (v === 3) {
    // Broken: a loose plank and a wheel leaning.
    blob(ctx, rrect(-26, -3, 13, 3, 1), { fill: C.woodLight, lw: 1.2 });
  }
  tuft(ctx, -20, 1, 0.8, C.grassShade, rnd);
  tuft(ctx, 16, 1.5, 0.7, C.grassShade, rnd);
}

decor('cart', { w: 70, h: 50, ax: 34, ay: 40 }, 4, paintCart);

// ------------------------------------------------------------ well

function paintWell(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 22, 7, 0.34, 2, 1);
  const rx = 14;
  const ry = 5.5;
  const top = -14;
  const ruined = v === 3;
  // Posts behind.
  const postTop = -40;
  if (!ruined) {
    blob(ctx, capsule(-11, top + 2, -11, postTop, 1.8), { fill: C.wood, so: [1, 0], lw: 1.4 });
    blob(ctx, capsule(11, top + 2, 11, postTop, 1.8), { fill: C.wood, so: [1, 0], lw: 1.4 });
  }
  // Stone drum.
  const drum = new Path2D();
  drum.ellipse(0, 0, rx, ry, 0, 0, Math.PI);
  drum.lineTo(-rx, top);
  drum.ellipse(0, top, rx, ry, 0, Math.PI, 0, true);
  drum.closePath();
  ctx.fillStyle = C.stone;
  ctx.fill(drum);
  ctx.save();
  ctx.clip(drum);
  ctx.fillStyle = C.stoneShade;
  ctx.fillRect(4, top - 6, 14, 30);
  ctx.fillStyle = tint(C.stone, 0.3);
  ctx.fillRect(-14, top - 6, 5, 30);
  ctx.restore();
  masonry(ctx, drum, -rx, rx, top, ry, 4.6, 7, C.stoneDark, rnd, 0.8);
  stoneDabs(ctx, drum, -rx, rx, top, ry, 4.6, 7, C.stoneLight, rnd);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(drum);
  // Rim + dark water.
  blob(ctx, ellipse(0, top, rx, ry), { fill: C.stoneLight, shade: C.stoneShade, so: [0.6, 1], lw: 1.5 });
  flat(ctx, ellipse(0.5, top + 0.5, rx - 3.2, ry - 1.8), '#24323e', false);
  flat(ctx, ellipse(-1.5, top + 0.2, rx - 8, ry - 3.6), '#4a6f86', false);
  if (ruined) {
    // Broken rim stones and a toppled post.
    rock(ctx, rnd, 15, 2, 4, 3, C.stone, 1.3);
    blob(ctx, capsule(-24, 0, -10, -4, 1.8), { fill: shade(C.wood, 0.1), lw: 1.3 });
    blob(ctx, smooth([-6, top - 3, -1, top - 6, 4, top - 3, 0, top - 1]), { fill: '#7fae48', lw: 1 });
    return;
  }
  // Crank axle, rope and bucket.
  blob(ctx, capsule(-12, postTop + 6, 12, postTop + 6, 1.6), { fill: C.woodLight, lw: 1.2 });
  flat(ctx, capsule(12, postTop + 6, 16, postTop + 10, 0.9), C.iron, INK, 0.9);
  ctx.strokeStyle = '#c9a66a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-3, postTop + 6);
  ctx.lineTo(3, postTop + 6);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0.5, postTop + 7);
  ctx.lineTo(0.5, top - 9);
  ctx.stroke();
  blob(ctx, smooth([-3.5, top - 9, 3.5, top - 9, 3, top - 3.5, -3, top - 3.5]), { fill: C.wood, lw: 1.2 });
  ctx.strokeStyle = C.iron;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-3.4, top - 7);
  ctx.lineTo(3.4, top - 7);
  ctx.stroke();
  // Little roof.
  const roof: Hex = [C.roofRed, C.thatch, C.roofBlue][v];
  const rp = poly([-18, postTop + 1, 0, postTop - 12, 18, postTop + 1, 15, postTop + 4, 0, postTop - 7, -15, postTop + 4]);
  blob(ctx, rp, { fill: roof, so: [1.2, 1.6], lw: 1.6 });
  ctx.save();
  ctx.clip(rp);
  ctx.strokeStyle = shade(roof, 0.35);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let k = 1; k < 4; k++) {
    const t = k / 4;
    ctx.moveTo(-18 * t + 0.5, postTop - 12 * (1 - t) + 1);
    ctx.lineTo(-18 * t + 3.5, postTop - 12 * (1 - t) + 4.5);
    ctx.moveTo(18 * t - 0.5, postTop - 12 * (1 - t) + 1);
    ctx.lineTo(18 * t - 3.5, postTop - 12 * (1 - t) + 4.5);
  }
  ctx.stroke();
  ctx.restore();
  flat(ctx, circle(0, postTop - 12, 1.6), C.woodShade, INK, 1);
  tuft(ctx, -15, 1.5, 0.9, C.grassShade, rnd);
  tuft(ctx, 13, 2, 0.7, C.grassShade, rnd);
}

decor('well', { w: 50, h: 66, ax: 25, ay: 58 }, 4, paintWell);

// ------------------------------------------------------------ tent

function paintTent(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 26, 8, 0.32, 4, 1);
  if (v === 3) {
    // Round pavilion with a conical striped roof.
    const wall = rrect(-17, -18, 34, 18, 2);
    blob(ctx, wall, { fill: C.cream, shade: C.creamShade, so: [5, 0], lo: [2, 0], lw: 1.6 });
    ctx.save();
    ctx.clip(wall);
    for (let k = -2; k <= 2; k++) {
      ctx.fillStyle = k % 2 ? C.blue : C.cream;
      if (k % 2) ctx.fillRect(k * 7 - 2.5, -18, 5, 18);
    }
    ctx.fillStyle = rgba('#2b1830', 0.25);
    ctx.fillRect(8, -18, 12, 18);
    ctx.restore();
    // Door flap.
    flat(ctx, smooth([-4, 0, -3, -10, 0, -13, 3, -10, 4, 0]), '#3a2418', INK, 1.2);
    // Cone roof.
    const cone = smooth([-21, -16, -12, -21, 0, -40, 12, -21, 21, -16, 0, -13]);
    blob(ctx, cone, { fill: C.blue, shade: C.blueShade, so: [3, 1], lw: 1.7 });
    ctx.save();
    ctx.clip(cone);
    ctx.fillStyle = C.cream;
    for (const a of [-0.55, 0.05, 0.62]) {
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(a * 24 - 2.5, -14);
      ctx.lineTo(a * 24 + 2.5, -14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = rgba('#2b1830', 0.22);
    ctx.fill(poly([0, -40, 22, -16, 6, -12]));
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.stroke(cone);
    // Scalloped valance in gold.
    ctx.fillStyle = C.gold;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    for (let k = 0; k < 7; k++) {
      const x = -18 + k * 6;
      const y = -16 + Math.sin((k / 6) * Math.PI) * 3;
      const p = new Path2D();
      p.arc(x, y, 3, 0, Math.PI);
      p.closePath();
      ctx.fill(p);
      ctx.stroke(p);
    }
    blob(ctx, capsule(0, -40, 0, -50, 0.9), { fill: C.woodShade, lw: 1 });
    blob(ctx, smooth([0.5, -50, 11, -48, 7, -46, 11, -44, 0.5, -45]), { fill: C.gold, shade: C.goldShade, lw: 1.1 });
    return;
  }
  const canvas: Hex = v === 1 ? C.blue : v === 2 ? '#a8835a' : C.cream;
  const canvasD = v === 1 ? C.blueShade : v === 2 ? '#7a5a3a' : C.creamShade;
  // Side roof plane receding to the right.
  const side = poly([0, -34, 22, -28, 26, -4, 15, 0]);
  blob(ctx, side, { fill: shade(canvas, 0.16), shade: shade(canvasD, 0.1), so: [2, 0], lw: 1.7 });
  if (v === 0) {
    ctx.save();
    ctx.clip(side);
    ctx.fillStyle = C.blueShade;
    for (const t of [0.3, 0.7]) ctx.fill(poly([t * 15, -34 + t * 34, t * 15 + 3, -34 + t * 34 + 1, 22 + t * 4 + 3, -28 + t * 24, 22 + t * 4, -28 + t * 24 - 1]));
    ctx.restore();
  }
  // Front triangle.
  const front = poly([-17, 0, 0, -34, 15, 0]);
  blob(ctx, front, { fill: canvas, shade: canvasD, so: [2.4, 0.4], lw: 1.8 });
  ctx.save();
  ctx.clip(front);
  if (v === 0) {
    ctx.fillStyle = C.blue;
    for (const x of [-10, 8]) ctx.fill(poly([0, -34, x - 2.4, 1, x + 2.4, 1]));
  } else if (v === 1) {
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.2;
    ctx.stroke(poly([-17, 0, 0, -34, 15, 0]));
  } else {
    // Patches and stitches on the hide tent.
    flat(ctx, rrect(-11, -10, 6, 5, 1), '#c9a06a', INK, 0.8);
    flat(ctx, rrect(5, -18, 5, 5, 1), '#8a6a44', INK, 0.8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let y = -30; y < 0; y += 3) {
      ctx.moveTo(-1.2, y);
      ctx.lineTo(1.2, y + 1);
    }
    ctx.stroke();
  }
  ctx.restore();
  // Open door flaps.
  flat(ctx, poly([-6, 0, 0, -22, 6, 0]), '#2e1c16', false);
  blob(ctx, smooth([-9, 0.5, -1.5, -20, -0.5, -21, -3, -8, -2, 0.5]), { fill: tint(canvas, 0.1), shade: canvasD, lw: 1.3, so: [1, 0] });
  blob(ctx, smooth([8, 0.5, 1.5, -20, 0.5, -21, 3, -8, 2.5, 0.5]), { fill: shade(canvas, 0.06), shade: canvasD, lw: 1.3, so: [1, 0] });
  // Pole + pennant.
  blob(ctx, capsule(0, -33, 0, -46, 0.9), { fill: C.woodShade, lw: 1 });
  const flagCol = v === 2 ? '#7a9a3a' : C.blue;
  blob(ctx, smooth([0.5, -46, 12, -44, 8, -42, 12, -40, 0.5, -41]), { fill: flagCol, lw: 1.1 });
  if (v !== 2) flat(ctx, circle(0, -46.5, 1.4), C.gold, INK, 0.9);
  // Guy ropes and pegs.
  ctx.strokeStyle = shade(C.creamShade, 0.2);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-9, -17);
  ctx.lineTo(-24, 1);
  ctx.moveTo(20, -16);
  ctx.lineTo(32, -2);
  ctx.stroke();
  flat(ctx, capsule(-24, 1, -24, -2, 0.8), C.woodShade, INK, 0.7);
  flat(ctx, capsule(32, -2, 32, -5, 0.8), C.woodShade, INK, 0.7);
  if (v === 2) {
    // A skull totem: this is an enemy camp.
    blob(ctx, capsule(-22, 2, -22, -20, 1), { fill: C.woodShade, lw: 1 });
    blob(ctx, ellipse(-22, -21, 3.2, 3), { fill: BONE, shade: BONE_D, lw: 1.1 });
    dot(ctx, -23.2, -21.5, 0.8, INK);
    dot(ctx, -20.8, -21.5, 0.8, INK);
  }
  tuft(ctx, -15, 1.5, 0.8, C.grassShade, rnd);
}

decor('tent', { w: 72, h: 62, ax: 32, ay: 52 }, 4, paintTent);

// ------------------------------------------------------------ fence (one ~50px segment)

function paintFence(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 28, 3.5, 0.22, 1, 1);
  const wood = C.wood;
  const posts = [-24, 0, 24];
  const rail = (y: number, sag: number, x0 = -26, x1 = 26) => {
    const p = smooth([x0, y - 1.3, (x0 + x1) / 2, y - 1.3 + sag, x1, y - 1.3, x1, y + 1.3, (x0 + x1) / 2, y + 1.3 + sag, x0, y + 1.3]);
    blob(ctx, p, { fill: C.woodLight, shade: wood, so: [0, 1.2], lo: [0, 0.6], lw: 1.3 });
  };
  for (const [i, x] of posts.entries()) {
    const h = 15 + (i === 1 ? 1 : 0) + rr(rnd, -1, 1);
    const p = smooth([x - 2.2, 0.6, x - 2.2, -h + 1, x - 1, -h - 0.8, x + 1, -h - 0.8, x + 2.2, -h + 1, x + 2.2, 0.6]);
    blob(ctx, p, { fill: wood, so: [1.4, 0], lo: [0.8, 0], lw: 1.4 });
    flat(ctx, ellipse(x, -h + 0.2, 1.6, 0.7), C.woodLight, false);
  }
  if (v === 1) {
    // One rail has come loose and droops to the ground.
    rail(-11, 0.8);
    blob(ctx, smooth([0, -6, 12, -3, 26, 0.5, 26, 2.5, 12, -0.8, 0, -3.5]), { fill: C.woodLight, shade: wood, lw: 1.3 });
    rail(-5, 0.4, -26, 1);
  } else {
    rail(-11, 0.8);
    rail(-5, 0.5);
  }
  if (v === 2) {
    // Climbing vine with flowers.
    ctx.strokeStyle = '#3e7e30';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.bezierCurveTo(-18, -14, -10, -2, -2, -12);
    ctx.stroke();
    for (const [x, y] of [[-20, -8], [-12, -6], [-5, -10]] as const) {
      flat(ctx, ellipse(x, y, 2.2, 1.2, 0.5), C.leaf, INK, 0.7);
    }
    for (const [x, y] of [[-16, -10], [-3, -13]] as const) {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        flat(ctx, circle(x + Math.cos(a) * 1.2, y + Math.sin(a) * 1.2, 1), '#f6a6c4', false);
      }
      dot(ctx, x, y, 0.7, C.gold);
    }
  }
  if (v === 3) {
    // A bird perched on a post.
    const x = 0;
    const y = -17;
    blob(ctx, ellipse(x, y - 2.5, 3.4, 2.6), { fill: '#a0683a', lw: 1 });
    blob(ctx, circle(x + 2.6, y - 5, 2), { fill: '#a0683a', lw: 1 });
    flat(ctx, ellipse(x + 1, y - 1.6, 2.2, 1.3), '#e88a5a', false);
    flat(ctx, poly([x + 4.4, y - 5.4, x + 6.4, y - 4.8, x + 4.4, y - 4.2]), C.gold, INK, 0.6);
    dot(ctx, x + 3.1, y - 5.4, 0.55, INK);
    flat(ctx, poly([x - 3, y - 3, x - 6.5, y - 1.5, x - 3, y - 1.4]), '#7a4a26', INK, 0.7);
  }
  tuft(ctx, -24, 1, 0.8, C.grassShade, rnd);
  tuft(ctx, 24, 1, 0.8, C.grassShade, rnd);
}

decor('fence', { w: 64, h: 32, ax: 32, ay: 24 }, 4, paintFence);

// ------------------------------------------------------------ banner (Realmguard pole banner)

function paintBanner(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 12, 4, 0.32, 2, 0.5);
  // Stone footing.
  rock(ctx, rnd, -3.5, 0.5, 4.5, 3.6, C.stone, 1.3);
  rock(ctx, rnd, 3.5, 1, 4, 3.2, C.stoneShade, 1.3);
  const top = -58;
  blob(ctx, capsule(0, -1, 0, top, 1.7), { fill: C.woodShade, so: [1, 0], lo: [0.6, 0], lw: 1.4 });
  // Crossbar and finial.
  blob(ctx, capsule(-12, top + 5, 12, top + 5, 1.3), { fill: C.wood, lw: 1.2 });
  flat(ctx, circle(-12.5, top + 5, 1.6), C.gold, INK, 0.9);
  flat(ctx, circle(12.5, top + 5, 1.6), C.gold, INK, 0.9);
  blob(ctx, smooth([0, top - 9, 3, top - 3, 0, top + 1, -3, top - 3]), { fill: C.gold, shade: C.goldShade, lw: 1.2 });
  // Cloth.
  const y0 = top + 6;
  const y1 = top + 38;
  const wl = -10.5;
  const wr = 10.5;
  const sway = rr(rnd, -1, 1);
  let pts: number[];
  if (v === 0) pts = [wl, y0, wr, y0, wr + 0.5, y1 - 2, 4 + sway, y1 + 4, 0, y1 - 4, -4 + sway, y1 + 4, wl - 0.5, y1 - 2];
  else if (v === 1) pts = [wl, y0, wr, y0, wr + 0.5, y1 - 6, 0 + sway, y1 + 5, wl - 0.5, y1 - 6];
  else if (v === 2) pts = [wl, y0, wr, y0, wr + 0.8, y1 - 1, 0, y1 + 0.5, wl - 0.8, y1 - 1];
  else pts = [wl, y0, wr, y0, wr + 1, y1 - 8, 7, y1 - 2, 5, y1 + 2, 2, y1 - 5, -2, y1 + 3, -5, y1 - 4, -8, y1, wl - 0.5, y1 - 9];
  const cloth = poly(pts);
  blob(ctx, cloth, { fill: C.blue, shade: C.blueShade, so: [2.4, 0.6], lo: [1.4, 0.6], lw: 1.6 });
  ctx.save();
  ctx.clip(cloth);
  // Fold shading.
  ctx.fillStyle = rgba('#1a1840', 0.18);
  ctx.fillRect(3, y0, 3, 50);
  ctx.fillStyle = rgba('#ffffff', 0.1);
  ctx.fillRect(-7, y0, 3, 50);
  // Gold border.
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2.2;
  ctx.stroke(cloth);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke(cloth);
  // Emblem: the lantern-star sigil in a cream roundel.
  flat(ctx, circle(0, y0 + 12, 6), C.cream, INK, 1.1);
  sigil(ctx, 0, y0 + 12, 4.8);
  if (v === 2) {
    // Tassels.
    for (const x of [-9, 9]) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y1 - 1);
      ctx.lineTo(x, y1 + 3);
      ctx.stroke();
      blob(ctx, smooth([x - 1.4, y1 + 3, x + 1.4, y1 + 3, x + 1, y1 + 7, x - 1, y1 + 7]), { fill: C.gold, lw: 0.9 });
    }
  }
}

decor('banner', { w: 40, h: 76, ax: 20, ay: 68 }, 4, paintBanner);

// ------------------------------------------------------------ lantern (lamp-post)

function lanternHead(ctx: Ctx, x: number, y: number, s: number): void {
  // y = top of the lantern (where it hangs from).
  warmGlow(ctx, x, y + 8 * s, 22 * s, '#ffb347', 0.5);
  flat(ctx, capsule(x, y - 1, x, y + 2, 0.8), C.iron, INK, 0.8);
  const cap = poly([x - 4.5 * s, y + 4 * s, x, y + 0.5 * s, x + 4.5 * s, y + 4 * s]);
  blob(ctx, cap, { fill: C.iron, shade: C.ironShade, lw: 1.2 });
  const glass = rrect(x - 3.6 * s, y + 4 * s, 7.2 * s, 8 * s, 1);
  const g = ctx.createLinearGradient(0, y + 4 * s, 0, y + 12 * s);
  g.addColorStop(0, '#fff6c8');
  g.addColorStop(1, '#ffb347');
  ctx.fillStyle = g;
  ctx.fill(glass);
  flat(ctx, ellipse(x, y + 8.5 * s, 1.4 * s, 2.4 * s), '#ffffff', false);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke(glass);
  ctx.strokeStyle = C.ironShade;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x, y + 4 * s);
  ctx.lineTo(x, y + 12 * s);
  ctx.stroke();
  blob(ctx, rrect(x - 4.4 * s, y + 11.5 * s, 8.8 * s, 2.2 * s, 1), { fill: C.iron, shade: C.ironShade, lw: 1.1 });
}

function paintLantern(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 10, 3.5, 0.32, 2, 0.5);
  if (v === 0 || v === 2) {
    // Shepherd's-crook post with a hanging lantern.
    const iron = v === 0;
    const col = iron ? '#3d3a44' : C.wood;
    rock(ctx, rnd, 0, 0.5, 5, 3.5, C.stone, 1.3);
    blob(ctx, capsule(0, -2, 0, -40, iron ? 1.4 : 1.9), { fill: col, so: [0.9, 0], lo: [0.6, 0], lw: 1.4 });
    const arm = smooth([0, -39, 1, -45, 7, -46, 11, -43], false);
    inkLine(ctx, arm, col, iron ? 2.2 : 2.6, 1.2);
    if (iron) {
      // Scroll flourish.
      inkLine(ctx, smooth([0, -30, 4, -33, 5, -37, 2, -38], false), col, 1.4, 1);
      flat(ctx, circle(0, -42, 1.8), C.gold, INK, 0.9);
    }
    lanternHead(ctx, 11, -43, 1);
  } else if (v === 1) {
    // Stone pillar topped by a lantern: a lamplighter's waymark.
    const p = rrect(-4.5, -24, 9, 24, 1.5);
    blob(ctx, p, { fill: C.stone, shade: C.stoneShade, so: [2.4, 0], lw: 1.5 });
    masonry(ctx, p, -5, 5, -24, 0, 6, 9, C.stoneDark, rnd, 0.7);
    blob(ctx, rrect(-6, -27, 12, 3.5, 1), { fill: C.stoneLight, shade: C.stoneShade, lw: 1.3 });
    lanternHead(ctx, 0, -40, 1.05);
    blob(ctx, rrect(-1.2, -29.5, 2.4, 3, 0.5), { fill: C.iron, lw: 0.9 });
  } else {
    // Rope-tied lantern on a crooked pole with a little sign.
    blob(ctx, capsule(-1, 0, 1.5, -38, 1.8), { fill: C.wood, so: [0.9, 0], lw: 1.4 });
    inkLine(ctx, smooth([1.3, -36, 6, -39, 11, -37], false), C.wood, 2, 1.2);
    blob(ctx, rrect(-9, -24, 12, 6, 1), { fill: C.woodLight, lw: 1.2 });
    ctx.strokeStyle = C.woodShade;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-7, -21);
    ctx.lineTo(1, -21);
    ctx.stroke();
    lanternHead(ctx, 11, -36, 0.9);
  }
  tuft(ctx, -6, 1, 0.7, C.grassShade, rnd);
}

decor('lantern', { w: 48, h: 64, ax: 20, ay: 56 }, 4, paintLantern);
