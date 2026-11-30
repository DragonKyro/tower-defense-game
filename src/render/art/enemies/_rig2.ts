// Shared helpers for the Act II / Act III / finale enemy painters
// (fenwitch, shade, yeti, frostling, imp, golem, cinderling, pyrrhax, morvane).
// Pure drawing helpers only: no sprites are registered here.

import { TAU, capsule, flat, glow, prand, smooth, type Ctx, type Look } from '../kit';
import { INK, rgba, shade, tint, type Hex } from '../palette';

/**
 * Same as kit.blob, but the highlight crescent multiplies the current
 * globalAlpha instead of overwriting it, so fades (deaths, ghosts) also fade
 * the highlights. (kit.blob sets globalAlpha = 0.85 outright.)
 */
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
      ctx.globalAlpha *= 0.85;
      ctx.fill(q, 'evenodd');
    }
    ctx.restore();
  }
  if (look.ink !== false) {
    ctx.strokeStyle = look.ink ?? INK;
    ctx.lineWidth = look.lw ?? 1.6;
    ctx.stroke(path);
  }
}

/** kit.limb, using the alpha-safe blob. */
export function limb(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, r: number, look: Look, r2 = r): void {
  blob(ctx, capsule(x1, y1, x2, y2, r, r2), { so: [0.8, 1], lo: [0.6, 0.6], ...look });
}

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress (0..1) of p through the window [a, b]. */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 2;
export const easeIn = (t: number) => clamp01(t) ** 2;
/** 0 -> 1 -> 0 bump over [a, b]. */
export const bump = (p: number, a: number, b: number) => Math.sin(seg(p, a, b) * Math.PI);

/** Stroke a rounded open curve through points. */
export function curve(ctx: Ctx, pts: number[], color: Hex, lw: number): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.stroke(smooth(pts, false));
}

/** Straight stroke. */
export function stroke(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, color: Hex = INK, lw = 1.4): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/**
 * Tufted outline around a closed polygon: every edge is broken into bumps
 * that bulge outward (fur, shag, foliage, smoke). `sweep` slides each tuft
 * tip along the edge, `droop` pulls tips down, `pointy` gives hooked tips.
 */
export function tufty(pts: number[], step = 4, depth = 2, seed = 1, opts: { sweep?: number; droop?: number; pointy?: boolean } = {}): Path2D {
  const n = pts.length / 2;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    area += pts[i * 2] * pts[j * 2 + 1] - pts[j * 2] * pts[i * 2 + 1];
  }
  const sgn = area >= 0 ? 1 : -1;
  const rnd = prand(seed);
  const sweep = opts.sweep ?? 0;
  const droop = opts.droop ?? 0;
  const p = new Path2D();
  p.moveTo(pts[0], pts[1]);
  for (let i = 0; i < n; i++) {
    const ax = pts[i * 2];
    const ay = pts[i * 2 + 1];
    const bx = pts[((i + 1) % n) * 2];
    const by = pts[((i + 1) % n) * 2 + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = (sgn * dy) / len;
    const ny = (sgn * -dx) / len;
    const tx = dx / len;
    const ty = dy / len;
    const k = Math.max(1, Math.round(len / step));
    for (let s = 0; s < k; s++) {
      const s0 = s / k;
      const s1 = (s + 1) / k;
      const d = depth * (0.55 + 0.9 * rnd());
      const ex = ax + dx * s1;
      const ey = ay + dy * s1;
      if (opts.pointy) {
        const mx = ax + dx * (s0 + (s1 - s0) * 0.62);
        const my = ay + dy * (s0 + (s1 - s0) * 0.62);
        const tipx = mx + nx * d * 1.5 + tx * sweep;
        const tipy = my + ny * d * 1.5 + ty * sweep + droop;
        const c1x = ax + dx * (s0 + (s1 - s0) * 0.3) + nx * d * 0.9;
        const c1y = ay + dy * (s0 + (s1 - s0) * 0.3) + ny * d * 0.9;
        p.quadraticCurveTo(c1x, c1y, tipx, tipy);
        p.quadraticCurveTo(mx + nx * d * 0.3, my + ny * d * 0.3, ex, ey);
      } else {
        const mx = ax + dx * (s0 + s1) * 0.5;
        const my = ay + dy * (s0 + s1) * 0.5;
        p.quadraticCurveTo(mx + nx * d * 2 + tx * sweep, my + ny * d * 2 + ty * sweep + droop, ex, ey);
      }
    }
  }
  p.closePath();
  return p;
}

/** A single flame tongue: base centred at (x, y), tip `h` above, `lean` shifts the tip. */
export function flamePath(x: number, y: number, w: number, h: number, lean = 0): Path2D {
  const p = new Path2D();
  const tx = x + lean;
  const ty = y - h;
  p.moveTo(tx, ty);
  p.bezierCurveTo(x + w * 0.12 + lean * 0.35, y - h * 0.58, x + w * 0.62, y - h * 0.4, x + w * 0.5, y - h * 0.06);
  p.bezierCurveTo(x + w * 0.42, y + w * 0.42, x - w * 0.42, y + w * 0.42, x - w * 0.5, y - h * 0.06);
  p.bezierCurveTo(x - w * 0.62, y - h * 0.42, x - w * 0.06 + lean * 0.55, y - h * 0.52, tx, ty);
  p.closePath();
  return p;
}

export interface FireLook {
  outer?: Hex;
  mid?: Hex;
  core?: Hex;
  ink?: Hex | false;
  lw?: number;
  glow?: number;
}

/** Layered cartoon flame (outer, mid, core) with an optional halo. */
export function fire(ctx: Ctx, x: number, y: number, w: number, h: number, lean = 0, look: FireLook = {}): void {
  const outer = look.outer ?? '#ff6a1f';
  const mid = look.mid ?? '#ffb238';
  const core = look.core ?? '#fff1a8';
  if (look.glow) glow(ctx, x + lean * 0.3, y - h * 0.4, look.glow, outer, 0.45);
  flat(ctx, flamePath(x, y, w, h, lean), outer, look.ink === undefined ? INK : look.ink, look.lw ?? 1.1);
  flat(ctx, flamePath(x + lean * 0.05, y - h * 0.02, w * 0.66, h * 0.7, lean * 0.7), mid, false);
  flat(ctx, flamePath(x + lean * 0.08, y - h * 0.02, w * 0.34, h * 0.4, lean * 0.45), core, false);
}

/** Crown of several flickering tongues across [x0, x1]; `p` animates. */
export function flames(ctx: Ctx, x0: number, x1: number, y: number, h: number, p: number, n = 3, look: FireLook = {}, lean = 0): void {
  const w = ((x1 - x0) / n) * 1.5;
  const order: number[] = [];
  for (let i = 0; i < n; i++) order.push(i);
  // Draw outer tongues first so the tallest (middle) sits on top.
  order.sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2));
  for (const i of order) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const x = x0 + (x1 - x0) * t;
    const mid = 1 - Math.abs(t - 0.5) * 1.1;
    const fl = Math.sin((p * 2 + i * 0.37) * TAU);
    const hh = h * (0.55 + mid * 0.45) * (1 + fl * 0.14);
    fire(ctx, x, y, w, hh, lean + fl * w * 0.3 + (t - 0.5) * w * 0.4, { ...look, glow: 0 });
  }
}

/** Glowing crack: soft halo, hot stroke, bright core. */
export function crack(ctx: Ctx, pts: number[], heat = 1, hot: Hex = '#ff7a2a', core: Hex = '#ffe58a', lw = 1.6): void {
  if (heat <= 0.01) return;
  const path = new Path2D();
  path.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) path.lineTo(pts[i], pts[i + 1]);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = rgba(hot, 0.28 * heat);
  ctx.lineWidth = lw * 3.4;
  ctx.stroke(path);
  ctx.restore();
  ctx.strokeStyle = rgba(hot, Math.min(1, 0.4 + heat * 0.6));
  ctx.lineWidth = lw;
  ctx.stroke(path);
  ctx.strokeStyle = rgba(core, Math.min(1, heat));
  ctx.lineWidth = lw * 0.45;
  ctx.stroke(path);
}

/** Soft smoke / steam puff made of overlapping circles. */
export function puff(ctx: Ctx, x: number, y: number, r: number, color: Hex, alpha = 0.6, seed = 3): void {
  if (alpha <= 0.01 || r <= 0.1) return;
  const rnd = prand(seed);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = rnd() * TAU;
    const d = r * 0.45 * rnd();
    const rr = r * (0.55 + 0.4 * rnd());
    ctx.moveTo(x + Math.cos(a) * d + rr, y + Math.sin(a) * d);
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, rr, 0, TAU);
  }
  ctx.fill();
  ctx.restore();
}

/** Iron chain hanging from (x, y) along angle `a` (0 = straight down), `n` links. Returns the end. */
export function chain(ctx: Ctx, x: number, y: number, a: number, n: number, link = 3.2, col: Hex = '#5d5f68', curl = 0): [number, number] {
  let cx = x;
  let cy = y;
  let ang = a;
  for (let i = 0; i < n; i++) {
    const dx = Math.sin(ang) * link;
    const dy = Math.cos(ang) * link;
    const mx = cx + dx * 0.5;
    const my = cy + dy * 0.5;
    const rot = Math.atan2(dy, dx);
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(rot);
    if (i % 2 === 0) {
      // Face-on ring.
      ctx.beginPath();
      ctx.ellipse(0, 0, link * 0.62, link * 0.38, 0, 0, TAU);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.3;
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else {
      // Edge-on bar.
      ctx.beginPath();
      ctx.moveTo(-link * 0.6, 0);
      ctx.lineTo(link * 0.6, 0);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
    cx += dx;
    cy += dy;
    ang += curl;
  }
  return [cx, cy];
}

/** Row of fangs along a jaw line from (x1, y1) to (x2, y2); dir 1 points down, -1 up. */
export function fangs(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, n: number, len: number, dir = 1, col: Hex = '#fff6dc'): void {
  ctx.fillStyle = col;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < n; i++) {
    const t0 = i / n;
    const t1 = (i + 1) / n;
    const ax = lerp(x1, x2, t0);
    const ay = lerp(y1, y2, t0);
    const bx = lerp(x1, x2, t1);
    const by = lerp(y1, y2, t1);
    const l = len * (i % 2 === 0 ? 1 : 0.7);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo((ax + bx) / 2, (ay + by) / 2 + l * dir);
    ctx.lineTo(bx, by);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

/** Scatter of glowing sparks / embers around (x, y), rising with p. */
export function sparks(ctx: Ctx, x: number, y: number, spread: number, rise: number, p: number, n: number, col: Hex, seed = 7, size = 0.9): void {
  const rnd = prand(seed);
  for (let i = 0; i < n; i++) {
    const ox = (rnd() - 0.5) * spread;
    const ph = (rnd() + p) % 1;
    const sx = x + ox + Math.sin((ph + i) * 5) * 1.5;
    const sy = y - ph * rise;
    const a = Math.sin(ph * Math.PI);
    if (a < 0.05) continue;
    glow(ctx, sx, sy, size * 3.2, col, 0.5 * a);
    ctx.fillStyle = rgba('#fff4c0', a);
    ctx.beginPath();
    ctx.arc(sx, sy, size * 0.55, 0, TAU);
    ctx.fill();
  }
}

/** Little four-point twinkle (ice, magic). */
export function twinkle(ctx: Ctx, x: number, y: number, r: number, col: Hex, alpha = 1): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

/** Linear gradient between two points with rgba-capable stops. */
export function lgrad(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

/** Darkening halo ("drinks light"): a soft disc of `col` with alpha falling off. */
export function shadowHalo(ctx: Ctx, x: number, y: number, r: number, col: Hex, alpha = 0.5): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, alpha));
  g.addColorStop(0.55, rgba(col, alpha * 0.45));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/**
 * Irregular boulder outline: an ellipse with jittered radii and slightly
 * flattened facets (corners stay a little crisp). `rot` turns the facets.
 */
export function rock(cx: number, cy: number, rx: number, ry: number, seed = 1, n = 8, jit = 0.16, rot = 0): Path2D {
  const rnd = prand(seed);
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU + (rnd() - 0.5) * 0.4;
    const k = 1 - jit + rnd() * jit * 2;
    pts.push(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k);
  }
  // Blend of polygon and smooth: double each vertex so the curve hugs it.
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const x0 = pts[i * 2];
    const y0 = pts[i * 2 + 1];
    const x1 = pts[((i + 1) % n) * 2];
    const y1 = pts[((i + 1) % n) * 2 + 1];
    out.push(lerp(x0, x1, 0.12), lerp(y0, y1, 0.12), lerp(x0, x1, 0.88), lerp(y0, y1, 0.88));
  }
  return smooth(out);
}

/**
 * Fade the whole finished frame uniformly (multiplies every pixel's alpha),
 * so a fading sprite doesn't turn see-through part by part. Call last.
 */
export function fadeAll(ctx: Ctx, a: number): void {
  if (a >= 0.999) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = `rgba(0,0,0,${Math.max(0, a)})`;
  ctx.fillRect(0, 0, 1e4, 1e4);
  ctx.restore();
}
