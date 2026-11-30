// Drawing kit for the storybook-cartoon look: bold warm outlines, cel shading
// (a shadow crescent bottom-right, a highlight crescent top-left), soft ground
// shadows and glows. All helpers draw in the painter's local space.

import { INK, rgba, shade, tint, type Hex } from './palette';

export type Ctx = CanvasRenderingContext2D;

export interface Look {
  fill: Hex | CanvasGradient;
  /** Shadow crescent colour (default: darker fill). false = none. */
  shade?: Hex | false;
  /** Highlight crescent colour (default: lighter fill). false = none. */
  light?: Hex | false;
  /** Outline colour (default INK). false = none. */
  ink?: Hex | false;
  /** Outline width in world px (default 1.6). */
  lw?: number;
  /** Shadow offset (default [1.8, 2.2]): how thick the dark crescent is. */
  so?: [number, number];
  /** Highlight offset (default [1.4, 1.6]). */
  lo?: [number, number];
}

export const TAU = Math.PI * 2;
/** sin wave over a looping phase p (0..1), k cycles per loop. */
export const wave = (p: number, k = 1, off = 0) => Math.sin((p * k + off) * TAU);
export const cosw = (p: number, k = 1, off = 0) => Math.cos((p * k + off) * TAU);

/** Fill a shape with outline + cel shading. */
export function blob(ctx: Ctx, path: Path2D, look: Look): void {
  const base = look.fill;
  ctx.fillStyle = base;
  ctx.fill(path);
  const baseHex = typeof base === 'string' ? base : null;
  const sh = look.shade === false ? null : (look.shade ?? (baseHex ? shade(baseHex, 0.32) : null));
  const li = look.light === false ? null : (look.light ?? (baseHex ? tint(baseHex, 0.35) : null));
  if (sh || li) {
    ctx.save();
    ctx.clip(path);
    if (sh) {
      const [sx, sy] = look.so ?? [1.8, 2.2];
      const q = new Path2D();
      q.rect(-1e4, -1e4, 2e4, 2e4);
      q.addPath(path, new DOMMatrix().translate(-sx, -sy));
      ctx.fillStyle = sh;
      ctx.fill(q, 'evenodd');
    }
    if (li) {
      const [lx, ly] = look.lo ?? [1.4, 1.6];
      const q = new Path2D();
      q.rect(-1e4, -1e4, 2e4, 2e4);
      q.addPath(path, new DOMMatrix().translate(lx, ly));
      ctx.fillStyle = li;
      // Respect any fade already in effect (death frames).
      const a0 = ctx.globalAlpha;
      ctx.globalAlpha = a0 * 0.85;
      ctx.fill(q, 'evenodd');
      ctx.globalAlpha = a0;
    }
    ctx.restore();
  }
  if (look.ink !== false) {
    ctx.strokeStyle = look.ink ?? INK;
    ctx.lineWidth = look.lw ?? 1.6;
    ctx.stroke(path);
  }
}

/** Flat fill (no shading), optional outline. */
export function flat(ctx: Ctx, path: Path2D, fill: Hex | CanvasGradient, ink: Hex | false = INK, lw = 1.6): void {
  ctx.fillStyle = fill;
  ctx.fill(path);
  if (ink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.stroke(path);
  }
}

/** Stroke only. */
export function line(ctx: Ctx, path: Path2D, color: Hex, lw = 1.6): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke(path);
}

// ------------------------------------------------------------ path builders

export function ellipse(cx: number, cy: number, rx: number, ry = rx, rot = 0): Path2D {
  const p = new Path2D();
  p.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
  return p;
}

export const circle = (cx: number, cy: number, r: number) => ellipse(cx, cy, r, r);

export function rrect(x: number, y: number, w: number, h: number, r = 2): Path2D {
  const p = new Path2D();
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  p.roundRect(x, y, w, h, rr);
  return p;
}

/** Straight polygon from a flat [x0, y0, x1, y1, ...] list. */
export function poly(pts: number[], closed = true): Path2D {
  const p = new Path2D();
  p.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]);
  if (closed) p.closePath();
  return p;
}

/**
 * Organic shape through points: quadratic curves via midpoints, so every
 * corner is rounded. Great for bodies, leaves, flames, cloaks.
 */
export function smooth(pts: number[], closed = true): Path2D {
  const p = new Path2D();
  const n = pts.length / 2;
  if (n < 3) return poly(pts, closed);
  const X = (i: number) => pts[((i + n) % n) * 2];
  const Y = (i: number) => pts[((i + n) % n) * 2 + 1];
  if (closed) {
    p.moveTo((X(0) + X(1)) / 2, (Y(0) + Y(1)) / 2);
    for (let i = 1; i <= n; i++) p.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
    p.closePath();
  } else {
    p.moveTo(X(0), Y(0));
    for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2);
    p.lineTo(X(n - 1), Y(n - 1));
  }
  return p;
}

/** Capsule from (x1, y1) to (x2, y2): limbs, handles, tails. */
export function capsule(x1: number, y1: number, x2: number, y2: number, r1: number, r2 = r1): Path2D {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const p = new Path2D();
  p.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2);
  p.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2);
  p.closePath();
  return p;
}

/** A limb with outline + shading. */
export function limb(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, r: number, look: Look, r2 = r): void {
  blob(ctx, capsule(x1, y1, x2, y2, r, r2), { so: [0.8, 1], lo: [0.6, 0.6], ...look });
}

/** Two-segment limb (upper + lower) bending at a knee/elbow. Returns the end point. */
export function bentLimb(ctx: Ctx, x: number, y: number, a1: number, l1: number, a2: number, l2: number, r: number, look: Look): [number, number] {
  const kx = x + Math.cos(a1) * l1;
  const ky = y + Math.sin(a1) * l1;
  const ex = kx + Math.cos(a2) * l2;
  const ey = ky + Math.sin(a2) * l2;
  limb(ctx, kx, ky, ex, ey, r * 0.9, look);
  limb(ctx, x, y, kx, ky, r, look);
  return [ex, ey];
}

// ------------------------------------------------------------ atmosphere

/** Soft elliptical ground shadow centred on (x, y). */
export function groundShadow(ctx: Ctx, rx: number, ry = rx * 0.38, alpha = 0.32, x = 0, y = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.2, 0, 0, rx);
  g.addColorStop(0, `rgba(30,18,12,${alpha})`);
  g.addColorStop(1, 'rgba(30,18,12,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Additive radial glow. */
export function glow(ctx: Ctx, x: number, y: number, r: number, color: Hex, alpha = 0.6): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(color, alpha));
  g.addColorStop(0.45, rgba(color, alpha * 0.45));
  g.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Vertical linear gradient helper. */
export function vgrad(ctx: Ctx, y0: number, y1: number, stops: [number, Hex][]): CanvasGradient {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

/** Radial gradient helper. */
export function rgrad(ctx: Ctx, x: number, y: number, r: number, stops: [number, Hex][], fx = x, fy = y): CanvasGradient {
  const g = ctx.createRadialGradient(fx, fy, 0, x, y, r);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

/** Run `fn` with a translated / rotated / scaled context. */
export function at(ctx: Ctx, x: number, y: number, rot: number, fn: () => void, sx = 1, sy = sx): void {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  fn();
  ctx.restore();
}

/** Cartoon eye: white, pupil, glint. `look` shifts the pupil (-1..1). */
export function eye(ctx: Ctx, x: number, y: number, r: number, look = 0.3, pupil: Hex = INK): void {
  flat(ctx, ellipse(x, y, r, r * 1.1), '#ffffff', INK, Math.max(0.8, r * 0.35));
  flat(ctx, ellipse(x + look * r * 0.45, y + r * 0.1, r * 0.55, r * 0.62), pupil, false);
  flat(ctx, circle(x + look * r * 0.45 - r * 0.2, y - r * 0.2, r * 0.22), '#ffffff', false);
}

/** Simple glowing eye (monsters). */
export function glowEye(ctx: Ctx, x: number, y: number, r: number, color: Hex): void {
  glow(ctx, x, y, r * 3, color, 0.5);
  flat(ctx, ellipse(x, y, r, r * 0.8), tint(color, 0.5), false);
}

/** Death helper: tip over by p (0..1) around the feet and fade near the end. */
export function deathPose(ctx: Ctx, p: number, dir = -1): number {
  const fall = Math.min(1, p * 1.6);
  ctx.translate(0, 0);
  ctx.rotate(dir * fall * 1.3);
  ctx.translate(0, fall * 2);
  const alpha = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
  ctx.globalAlpha = Math.max(0, alpha);
  return fall;
}

/**
 * Attack timing over a one-shot phase p: winds up to -1 over the first 35%,
 * snaps through to +1 by 55% (the hit), then eases back to 0.
 */
export function swing(p: number): number {
  if (p < 0.35) {
    const t = p / 0.35;
    return -(1 - (1 - t) * (1 - t));
  }
  if (p < 0.55) return -1 + 2 * ((p - 0.35) / 0.2);
  return 1 - (p - 0.55) / 0.45;
}

/** Alpha for death fades: 1 until `from`, then down to 0 at p = 1. */
export const fade = (p: number, from = 0.55) => (p < from ? 1 : Math.max(0, 1 - (p - from) / (1 - from)));

/** Deterministic pseudo-random for painters (seeded by variant / index). */
export function prand(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
