// Shared building blocks for the archer and mage towers (also used by mage*.ts):
// round stone shafts with real courses of blocks, cone and canopy roofs with
// shingles, slabs, banners, pennants, sparkles and little crew helpers.
//
// The view is a 3/4 top-down one: a circle on the ground becomes an ellipse
// with ry = rx * K. Light comes from the top-left.

import { blob, capsule, circle, ellipse, flat, glow, line, poly, prand, smooth, TAU, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint, type Hex } from '../palette';

/** Ellipse squash for round things on the ground plane. */
export const K = 0.4;
const PI = Math.PI;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function hgrad(ctx: Ctx, x0: number, x1: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

/** Visible side of a (tapered) cylinder: bottom-front arc, sides, top-front arc. */
export function cylPath(r0: number, y0: number, r1: number, y1: number, cx = 0, k = K): Path2D {
  const p = new Path2D();
  p.moveTo(cx - r1, y1);
  p.lineTo(cx - r0, y0);
  p.ellipse(cx, y0, Math.max(0.01, r0), Math.max(0.01, r0 * k), 0, PI, 0, true);
  p.lineTo(cx + r1, y1);
  p.ellipse(cx, y1, Math.max(0.01, r1), Math.max(0.01, r1 * k), 0, 0, PI, false);
  p.closePath();
  return p;
}

/** Cel-style cylinder light: lit band on the left, hard shadow band on the right. */
export function cylLight(ctx: Ctx, path: Path2D, cx: number, r: number, k = 1): void {
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = hgrad(ctx, cx - r, cx + r, [
    [0, rgba('#fff6dc', 0.08 * k)],
    [0.1, rgba('#fff6dc', 0.3 * k)],
    [0.3, rgba('#fff6dc', 0.22 * k)],
    [0.36, rgba('#fff6dc', 0)],
    [0.62, rgba('#2b1830', 0)],
    [0.68, rgba('#2b1830', 0.26 * k)],
    [0.92, rgba('#2b1830', 0.36 * k)],
    [1, rgba('#2b1830', 0.5 * k)],
  ]);
  ctx.fillRect(cx - r - 2, -400, r * 2 + 4, 800);
  ctx.restore();
}

/** Point on the front surface of a cylinder at angle th (0 = right edge, PI/2 = front, PI = left). */
const surf = (cx: number, r: number, y: number, k: number, th: number): [number, number] => [cx + Math.cos(th) * r, y + Math.sin(th) * r * k];

export interface Courses {
  r0: number;
  y0: number;
  r1?: number;
  y1: number;
  rows: number;
  cols: number;
  base: Hex;
  seed?: number;
  /** Rounded, jittered fieldstone instead of dressed blocks. */
  rough?: boolean;
  mortar?: Hex;
  cx?: number;
  k?: number;
  /** Colour variation (0..1). */
  vary?: number;
  /** Chance of a mossy block. */
  moss?: number;
  /** Optional second colour that some blocks take. */
  alt?: Hex;
}

/** Courses of stone blocks wrapped round a cylinder. */
export function stoneCourses(ctx: Ctx, o: Courses): void {
  const r1 = o.r1 ?? o.r0;
  const cx = o.cx ?? 0;
  const k = o.k ?? K;
  const rnd = prand(o.seed ?? 7);
  const vary = o.vary ?? 0.5;
  const mortar = o.mortar ?? shade(o.base, 0.42);
  const h = (o.y0 - o.y1) / o.rows;
  const R = (y: number) => o.r0 + (r1 - o.r0) * ((o.y0 - y) / (o.y0 - o.y1));
  const path = cylPath(o.r0, o.y0, r1, o.y1, cx, k);
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = mortar;
  ctx.fill(path);
  const gy = o.rough ? 0.55 : 0.45;
  for (let i = 0; i < o.rows; i++) {
    const yb = o.y0 - i * h;
    const yt = yb - h;
    const rb = R(yb);
    const rt = R(yt);
    const off = (i % 2) * 0.5 + (o.rough ? (rnd() - 0.5) * 0.4 : 0);
    for (let j = -1; j <= o.cols; j++) {
      const a0 = clamp(((j + off) / o.cols) * PI, -0.2, PI + 0.2);
      const a1 = clamp(((j + 1 + off + (o.rough ? (rnd() - 0.5) * 0.3 : 0)) / o.cols) * PI, -0.2, PI + 0.2);
      if (a1 - a0 < 0.02) continue;
      const ga = 0.75 / Math.max(6, (rb + rt) / 2);
      const pts: number[] = [];
      const steps = 4;
      const jit = () => (o.rough ? (rnd() - 0.5) * 0.9 : 0);
      for (let s = 0; s <= steps; s++) {
        const th = a0 + ga + (a1 - a0 - 2 * ga) * (s / steps);
        const [x, y] = surf(cx, rt, yt + gy, k, th);
        pts.push(x + (s === 0 || s === steps ? jit() : 0), y + (s === 0 || s === steps ? jit() : 0));
      }
      for (let s = steps; s >= 0; s--) {
        const th = a0 + ga + (a1 - a0 - 2 * ga) * (s / steps);
        const [x, y] = surf(cx, rb, yb - gy, k, th);
        pts.push(x + (s === 0 || s === steps ? jit() : 0), y + (s === 0 || s === steps ? jit() : 0));
      }
      const v = rnd();
      let col = v < 0.5 ? mix(o.base, tint(o.base, 0.5), (0.5 - v) * vary) : mix(o.base, shade(o.base, 0.45), (v - 0.5) * vary);
      if (o.alt && rnd() < 0.22) col = mix(col, o.alt, 0.6);
      if (o.moss && rnd() < o.moss) col = mix(col, C.leaf, 0.45);
      const shp = o.rough ? smooth(pts) : poly(pts);
      ctx.fillStyle = col;
      ctx.fill(shp);
      // Lit top edge + a dark lower lip: chunky, hand-painted blocks.
      const top = new Path2D();
      top.moveTo(pts[0], pts[1] + 0.5);
      for (let s = 1; s <= steps; s++) top.lineTo(pts[s * 2], pts[s * 2 + 1] + 0.5);
      ctx.strokeStyle = tint(col, 0.45);
      ctx.lineWidth = 0.8;
      ctx.stroke(top);
      const bot = new Path2D();
      const b0 = (steps + 1) * 2;
      bot.moveTo(pts[b0], pts[b0 + 1] - 0.4);
      for (let s = 1; s <= steps; s++) bot.lineTo(pts[b0 + s * 2], pts[b0 + s * 2 + 1] - 0.4);
      ctx.strokeStyle = shade(col, 0.25);
      ctx.lineWidth = 0.8;
      ctx.stroke(bot);
    }
  }
  ctx.restore();
}

export interface Shaft extends Courses {
  lw?: number;
  light?: number;
  /** Plain fill instead of blocks (plaster, wood). */
  plain?: Hex;
}

/** A finished round tower shaft: blocks + cylinder light + outline. Returns the outline path. */
export function roundShaft(ctx: Ctx, o: Shaft): Path2D {
  const r1 = o.r1 ?? o.r0;
  const cx = o.cx ?? 0;
  const k = o.k ?? K;
  const path = cylPath(o.r0, o.y0, r1, o.y1, cx, k);
  if (o.plain) {
    ctx.fillStyle = o.plain;
    ctx.fill(path);
  } else stoneCourses(ctx, o);
  // Ambient occlusion at the foot.
  ctx.save();
  ctx.clip(path);
  const g = ctx.createLinearGradient(0, o.y0 + o.r0 * k, 0, o.y0 - 8);
  g.addColorStop(0, 'rgba(43,24,48,0.35)');
  g.addColorStop(1, 'rgba(43,24,48,0)');
  ctx.fillStyle = g;
  ctx.fill(path);
  ctx.restore();
  cylLight(ctx, path, cx, Math.max(o.r0, r1), o.light ?? 1);
  line(ctx, path, INK, o.lw ?? 1.8);
  return path;
}

/** A disc slab (deck, plinth, trim ring) whose top surface is at y and side is t thick. */
export function slab(ctx: Ctx, r: number, y: number, t: number, top: Hex, side: Hex, cx = 0, k = K, lw = 1.6): void {
  const sp = cylPath(r, y + t, r, y, cx, k);
  ctx.fillStyle = side;
  ctx.fill(sp);
  cylLight(ctx, sp, cx, r, 0.9);
  line(ctx, sp, INK, lw);
  blob(ctx, ellipse(cx, y, r, r * k), { fill: top, so: [1.2, 1.4], lo: [1, 1], lw });
}

/** Front (or back) half arc of an ellipse as an open path. */
export function arcPath(cx: number, y: number, r: number, k = K, front = true): Path2D {
  const p = new Path2D();
  p.ellipse(cx, y, r, r * k, 0, front ? 0 : PI, front ? PI : TAU, false);
  return p;
}

/** A trim band hugging the front of a cylinder at height y (gold rings, iron straps). */
export function band(ctx: Ctx, r: number, y: number, w: number, fill: Hex, cx = 0, k = K, lw = 1.2): void {
  const p = cylPath(r + 0.4, y + w / 2, r + 0.4, y - w / 2, cx, k);
  ctx.fillStyle = fill;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  ctx.strokeStyle = tint(fill, 0.5);
  ctx.lineWidth = 0.9;
  ctx.stroke(arcPath(cx, y - w / 2 + 0.7, r + 0.4, k));
  ctx.restore();
  cylLight(ctx, p, cx, r, 1);
  line(ctx, p, INK, lw);
}

/** Rivets / studs along the front of a band. */
export function studs(ctx: Ctx, r: number, y: number, n: number, fill: Hex, cx = 0, k = K, size = 0.9): void {
  for (let i = 0; i < n; i++) {
    const th = ((i + 0.5) / n) * PI;
    const [x, yy] = surf(cx, r, y, k, th);
    flat(ctx, circle(x, yy, size * (0.55 + 0.45 * Math.sin(th))), fill, INK, 0.6);
    flat(ctx, circle(x - 0.25, yy - 0.3, size * 0.35), tint(fill, 0.6), false);
  }
}

// ------------------------------------------------------------ roofs

export interface Cone {
  /** Eave radius and height. */
  r: number;
  y: number;
  apex: number;
  base: Hex;
  cx?: number;
  k?: number;
  rows?: number;
  cols?: number;
  /** Sideways lean of the tip (witch-hat bend). */
  bend?: number;
  /** Profile exponent: <1 bulges, >1 is a concave witch-hat. */
  pow?: number;
  seed?: number;
  lw?: number;
  /** Colour of a stripe pattern on alternating shingle columns. */
  stripe?: Hex;
  /** Colour variation. */
  vary?: number;
}

/** Shingled cone roof. Returns the outline path. */
export function coneRoof(ctx: Ctx, o: Cone): Path2D {
  const cx = o.cx ?? 0;
  const k = o.k ?? K;
  const pow = o.pow ?? 1;
  const bend = o.bend ?? 0;
  const rows = o.rows ?? 6;
  const cols = o.cols ?? 9;
  const rnd = prand(o.seed ?? 3);
  const rad = (t: number) => o.r * Math.pow(t, pow);
  const Y = (t: number) => o.apex + (o.y - o.apex) * t;
  const B = (t: number) => bend * (1 - t) * (1 - t);
  const P = (t: number, th: number): [number, number] => [cx + B(t) + Math.cos(th) * rad(t), Y(t) + Math.sin(th) * rad(t) * k];
  const path = new Path2D();
  const N = 14;
  path.moveTo(cx + B(0), o.apex);
  for (let i = 1; i <= N; i++) {
    const t = i / N;
    path.lineTo(cx + B(t) + rad(t), Y(t));
  }
  path.ellipse(cx, o.y, o.r, o.r * k, 0, 0, PI, false);
  for (let i = N; i >= 1; i--) {
    const t = i / N;
    path.lineTo(cx + B(t) - rad(t), Y(t));
  }
  path.closePath();
  ctx.save();
  ctx.clip(path);
  ctx.fillStyle = shade(o.base, 0.3);
  ctx.fill(path);
  for (let i = 0; i < rows; i++) {
    const t0 = Math.max(0.0, (i - 0.15) / rows);
    const t1 = (i + 1) / rows;
    const n = Math.max(2, Math.round(cols * Math.max(0.35, t1)));
    const off = (i % 2) * 0.5;
    for (let j = -1; j <= n; j++) {
      const a0 = clamp(((j + off) / n) * PI, -0.3, PI + 0.3);
      const a1 = clamp(((j + 1 + off) / n) * PI, -0.3, PI + 0.3);
      if (a1 - a0 < 0.02) continue;
      const am = (a0 + a1) / 2;
      const [xa, ya] = P(t0, a0);
      const [xb, yb] = P(t0, a1);
      const [xc, yc] = P(t1, a1);
      const [xm, ym] = P(t1 + 0.35 / rows, am);
      const [xd, yd] = P(t1, a0);
      const sh = new Path2D();
      sh.moveTo(xa, ya);
      sh.lineTo(xb, yb);
      sh.lineTo(xc, yc - 0.6);
      sh.quadraticCurveTo(xm, ym + 0.8, xd, yd - 0.6);
      sh.closePath();
      const v = rnd();
      let col = mix(o.base, v < 0.5 ? tint(o.base, 0.4) : shade(o.base, 0.3), Math.abs(v - 0.5) * (o.vary ?? 0.7));
      if (o.stripe && (j + i) % 2 === 0) col = mix(col, o.stripe, 0.5);
      ctx.fillStyle = col;
      ctx.fill(sh);
      ctx.strokeStyle = shade(o.base, 0.42);
      ctx.lineWidth = 0.7;
      ctx.stroke(sh);
    }
  }
  // Cone light: lit left flank, shaded right flank.
  ctx.fillStyle = hgrad(ctx, cx - o.r, cx + o.r, [
    [0, rgba('#fff6dc', 0.12)],
    [0.18, rgba('#fff6dc', 0.3)],
    [0.4, rgba('#fff6dc', 0)],
    [0.6, rgba('#2b1830', 0)],
    [0.66, rgba('#2b1830', 0.28)],
    [1, rgba('#2b1830', 0.48)],
  ]);
  ctx.fill(path);
  ctx.restore();
  line(ctx, path, INK, o.lw ?? 1.8);
  return path;
}

/** Eave trim along the front of a roof (gold or wood). */
export function eave(ctx: Ctx, r: number, y: number, fill: Hex, w = 2.2, cx = 0, k = K): void {
  const p = arcPath(cx, y, r, k);
  ctx.strokeStyle = INK;
  ctx.lineWidth = w + 1.6;
  ctx.stroke(p);
  ctx.strokeStyle = fill;
  ctx.lineWidth = w;
  ctx.stroke(p);
  ctx.strokeStyle = tint(fill, 0.5);
  ctx.lineWidth = 0.7;
  ctx.save();
  ctx.translate(-0.3, -0.5);
  ctx.stroke(arcPath(cx, y, r * 0.98, k));
  ctx.restore();
}

/** Scalloped hanging edge (bunting, shingle fringe) along the front arc. */
export function scallops(ctx: Ctx, r: number, y: number, n: number, depth: number, fills: Hex[], cx = 0, k = K, lw = 1): void {
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * PI;
    const a1 = ((i + 1) / n) * PI;
    const [x0, y0] = surf(cx, r, y, k, a0);
    const [x1, y1] = surf(cx, r, y, k, a1);
    const [xm, ym] = surf(cx, r, y, k, (a0 + a1) / 2);
    const d = depth * (0.5 + 0.5 * Math.sin((a0 + a1) / 2));
    const p = new Path2D();
    p.moveTo(x0, y0);
    p.quadraticCurveTo(xm, ym + d * 2, x1, y1);
    p.closePath();
    blob(ctx, p, { fill: fills[i % fills.length], lw, so: [0.6, 0.8], lo: [0.4, 0.5] });
  }
}

// ------------------------------------------------------------ cloth

/**
 * A banner hanging from a rod at (x, y): w wide, h long. `sway` (-1..1)
 * pushes the hem sideways. Swallow-tail when tail = true, else a point.
 */
export function banner(ctx: Ctx, x: number, y: number, w: number, h: number, fill: Hex, dark: Hex, sway: number, o: { trim?: Hex; tail?: boolean; rod?: Hex; emblem?: (cx: number, cy: number) => void } = {}): void {
  const dx = sway * 1.4;
  const hw = w / 2;
  const pts = o.tail
    ? [x - hw, y, x + hw, y, x + hw + dx * 0.6, y + h * 0.6, x + hw + dx, y + h, x + dx, y + h - w * 0.45, x - hw + dx, y + h, x - hw + dx * 0.6, y + h * 0.6]
    : [x - hw, y, x + hw, y, x + hw + dx * 0.6, y + h * 0.65, x + hw + dx * 0.9, y + h * 0.8, x + dx, y + h, x - hw + dx * 0.9, y + h * 0.8, x - hw + dx * 0.6, y + h * 0.65];
  const p = poly(pts);
  blob(ctx, p, { fill, shade: dark, so: [1.4, 1.2], lo: [1, 1], lw: 1.4 });
  // Fold shading: a soft vertical crease.
  ctx.save();
  ctx.clip(p);
  ctx.strokeStyle = rgba(dark, 0.55);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + hw * 0.35, y + 1);
  ctx.quadraticCurveTo(x + hw * 0.45 + dx * 0.5, y + h * 0.5, x + hw * 0.3 + dx, y + h);
  ctx.stroke();
  if (o.trim) {
    ctx.strokeStyle = o.trim;
    ctx.lineWidth = 1.3;
    ctx.stroke(p);
  }
  ctx.restore();
  if (o.trim) line(ctx, p, INK, 0.9);
  if (o.emblem) o.emblem(x + dx * 0.3, y + h * 0.42);
  flat(ctx, capsule(x - hw - 1.5, y, x + hw + 1.5, y, 1.2), o.rod ?? C.woodShade, INK, 1);
  flat(ctx, circle(x - hw - 1.8, y, 1.3), o.trim ?? C.gold, INK, 0.8);
  flat(ctx, circle(x + hw + 1.8, y, 1.3), o.trim ?? C.gold, INK, 0.8);
}

/** A waving pennant flying right from a pole top at (x, y). p = idle phase. */
export function pennant(ctx: Ctx, x: number, y: number, len: number, h: number, fill: Hex, dark: Hex, p: number, o: { tail?: boolean; trim?: Hex; amp?: number } = {}): void {
  const amp = o.amp ?? 1.8;
  const n = 6;
  const top: number[] = [];
  const bot: number[] = [];
  for (let i = 0; i <= n; i++) {
    const d = i / n;
    const yy = Math.sin((p - d * 0.7) * TAU) * amp * d;
    const hh = h * (1 - d * 0.55);
    top.push(x + d * len, y + yy + d * h * 0.18);
    bot.push(x + d * len, y + yy + hh + d * h * 0.18);
  }
  const pts: number[] = [...top];
  const tipX = top[n * 2];
  const tipY = (top[n * 2 + 1] + bot[n * 2 + 1]) / 2;
  if (o.tail) pts.push(tipX - len * 0.16, tipY);
  for (let i = n; i >= 0; i--) pts.push(bot[i * 2], bot[i * 2 + 1]);
  const path = poly(pts);
  blob(ctx, path, { fill, shade: dark, so: [1, 1.4], lo: [0.8, 0.8], lw: 1.3 });
  if (o.trim) {
    ctx.save();
    ctx.clip(path);
    ctx.strokeStyle = o.trim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(top[0], top[1] + 0.8);
    for (let i = 1; i <= n; i++) ctx.lineTo(top[i * 2], top[i * 2 + 1] + 0.8);
    ctx.stroke();
    ctx.restore();
    line(ctx, path, INK, 1.3);
  }
}

/** Flag pole with a ball finial. */
export function pole(ctx: Ctx, x: number, y0: number, y1: number, fill: Hex = C.woodShade, finial: Hex = C.gold, r = 1.1): void {
  flat(ctx, capsule(x, y0, x, y1, r), fill, INK, 1);
  flat(ctx, circle(x, y1 - 1, r + 0.7), finial, INK, 0.9);
  flat(ctx, circle(x - 0.4, y1 - 1.5, 0.5), tint(finial, 0.7), false);
}

// ------------------------------------------------------------ magic & bits

/** 4-point twinkle star with a soft glow. */
export function sparkle(ctx: Ctx, x: number, y: number, r: number, color: Hex, a = 1): void {
  if (r <= 0.05 || a <= 0) return;
  glow(ctx, x, y, r * 2.4, color, 0.45 * a);
  const s = r * 0.22;
  const p = poly([x, y - r, x + s, y - s, x + r, y, x + s, y + s, x, y + r, x - s, y + s, x - r, y, x - s, y - s]);
  ctx.globalAlpha = a;
  flat(ctx, p, tint(color, 0.7), false);
  ctx.globalAlpha = 1;
}

/** Five-point star path. */
export function star5(cx: number, cy: number, r: number, inner = 0.45, rot = -PI / 2): Path2D {
  const pts: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = rot + (i / 10) * TAU;
    const rr = i % 2 === 0 ? r : r * inner;
    pts.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  return poly(pts);
}

/** An arched window / doorway with a glowing (or dark) interior. */
export function archWindow(ctx: Ctx, x: number, y: number, w: number, h: number, inner: Hex, o: { frame?: Hex; glowC?: Hex; bars?: boolean; sill?: Hex; lw?: number } = {}): void {
  const hw = w / 2;
  const p = new Path2D();
  p.moveTo(x - hw, y);
  p.lineTo(x - hw, y - h + hw);
  p.arc(x, y - h + hw, hw, PI, 0);
  p.lineTo(x + hw, y);
  p.closePath();
  if (o.frame) {
    const f = new Path2D();
    f.moveTo(x - hw - 1.3, y + 0.6);
    f.lineTo(x - hw - 1.3, y - h + hw);
    f.arc(x, y - h + hw, hw + 1.3, PI, 0);
    f.lineTo(x + hw + 1.3, y + 0.6);
    f.closePath();
    flat(ctx, f, o.frame, INK, 1);
  }
  flat(ctx, p, inner, INK, o.lw ?? 1.1);
  ctx.save();
  ctx.clip(p);
  ctx.fillStyle = 'rgba(43,24,48,0.35)';
  ctx.fillRect(x - hw, y - h, w * 0.35, h);
  ctx.restore();
  if (o.glowC) glow(ctx, x, y - h * 0.45, Math.max(w, h) * 0.9, o.glowC, 0.45);
  if (o.bars) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y - h);
    ctx.lineTo(x, y);
    ctx.moveTo(x - hw, y - h * 0.45);
    ctx.lineTo(x + hw, y - h * 0.45);
    ctx.stroke();
  }
  if (o.sill) flat(ctx, capsule(x - hw - 1.2, y + 0.4, x + hw + 1.2, y + 0.4, 0.9), o.sill, INK, 0.8);
}

/** Arrow slit. */
export function slit(ctx: Ctx, x: number, y: number, h: number): void {
  flat(ctx, capsule(x, y - h / 2, x, y + h / 2, 0.9), '#2b1a22', INK, 0.8);
  flat(ctx, capsule(x - 2, y, x + 2, y, 0.7), '#2b1a22', false);
}

/** A bundle of arrows sticking up out of something at (x, y). */
export function arrowBundle(ctx: Ctx, x: number, y: number, n: number, len: number, fletch: Hex, spread = 0.5, seed = 1): void {
  const rnd = prand(seed);
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + (i / Math.max(1, n - 1) - 0.5) * spread + (rnd() - 0.5) * 0.12;
    const l = len * (0.85 + rnd() * 0.25);
    const ex = x + Math.cos(a) * l;
    const ey = y + Math.sin(a) * l;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + (i - n / 2) * 0.6, y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = C.woodLight;
    ctx.lineWidth = 0.7;
    ctx.stroke();
    // Fletching.
    const fx = Math.cos(a);
    const fy = Math.sin(a);
    const f = poly([ex, ey, ex - fx * 3.5 - fy * 1.6, ey - fy * 3.5 + fx * 1.6, ex - fx * 4.5, ey - fy * 4.5, ex - fx * 3.5 + fy * 1.6, ey - fy * 3.5 - fx * 1.6]);
    flat(ctx, f, i % 2 ? fletch : C.cream, INK, 0.6);
  }
}

/** Quiver/basket barrel stuffed with arrows. */
export function quiverBarrel(ctx: Ctx, x: number, y: number, r: number, h: number, fill: Hex, hoop: Hex, fletch: Hex, seed = 1, n = 6): void {
  arrowBundle(ctx, x, y - h, n, h * 0.9 + 3, fletch, 0.9, seed);
  const sp = cylPath(r, y, r * 1.05, y - h, x, K);
  blob(ctx, sp, { fill, shade: shade(fill, 0.3), so: [1.2, 0], lo: [1, 0], lw: 1.2 });
  ctx.save();
  ctx.clip(sp);
  ctx.strokeStyle = shade(fill, 0.35);
  ctx.lineWidth = 0.7;
  for (let i = 1; i < 4; i++) {
    const xx = x - r + (2 * r * i) / 4;
    ctx.beginPath();
    ctx.moveTo(xx, y + 3);
    ctx.lineTo(xx, y - h - 3);
    ctx.stroke();
  }
  ctx.restore();
  band(ctx, r * 1.02, y - h * 0.25, 1.3, hoop, x, K, 0.8);
  band(ctx, r * 1.04, y - h * 0.78, 1.3, hoop, x, K, 0.8);
  flat(ctx, ellipse(x, y - h, r * 1.05, r * 1.05 * K), '#3a2418', INK, 1);
}

/** Wooden post with shading. */
export function post(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, r: number, fill: Hex = C.wood, dark: Hex = C.woodShade): void {
  blob(ctx, capsule(x0, y0, x1, y1, r), { fill, shade: dark, so: [r * 0.7, 0], lo: [r * 0.5, 0], lw: 1.3 });
}

/** Rope lashing around a joint. */
export function lash(ctx: Ctx, x: number, y: number, w = 3.4, a = -0.4): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  for (let i = -1; i <= 1; i++) flat(ctx, capsule(-w / 2, i * 1.2, w / 2, i * 1.2 - 0.3, 0.6), C.cream, INK, 0.6);
  ctx.restore();
}

/** Wood plank texture lines inside a path (vertical or horizontal grain). */
export function grain(ctx: Ctx, clip: Path2D, x0: number, x1: number, y0: number, y1: number, step: number, dir: 'v' | 'h', color: Hex, seed = 1): void {
  const rnd = prand(seed);
  ctx.save();
  ctx.clip(clip);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  if (dir === 'v') {
    for (let x = x0 + step; x < x1; x += step) {
      ctx.moveTo(x, y0);
      ctx.lineTo(x + (rnd() - 0.5) * 0.6, y1);
    }
  } else {
    for (let y = y0 + step; y < y1; y += step) {
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y + (rnd() - 0.5) * 0.6);
    }
  }
  ctx.stroke();
  // Knots.
  ctx.fillStyle = color;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.ellipse(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), 0.9, 0.6, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** Simple idle bob for loops. */
export const bob = (p: number, amp = 1, k = 1, off = 0) => wave(p, k, off) * amp;
