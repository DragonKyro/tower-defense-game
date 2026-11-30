// Shared helpers for map decor (`decor:<kind>`). Decor is painted once per
// variant and baked into the level canvas, so painters can afford detail.
// Anchor (0, 0) = the ground point at the base. Light comes from the top-left.

import { registerSprite } from '../../sprites';
import { blob, circle, flat, glow, prand, smooth, TAU, type Ctx } from '../kit';
import { INK, rgba, shade, tint, type Hex } from '../palette';

export type Rnd = () => number;

export interface Box {
  w: number;
  h: number;
  ax: number;
  ay: number;
}

/** Register a static decor sprite with `variants` looks (pose.v selects). */
export function decor(kind: string, box: Box, variants: number, paint: (ctx: Ctx, v: number, rnd: Rnd) => void): void {
  registerSprite(`decor:${kind}`, {
    ...box,
    frames: { idle: 1 },
    variants: variants > 1 ? variants : undefined,
    paint: (ctx, pose) => paint(ctx, pose.v, prand(pose.v * 977 + kind.length * 131 + 17)),
  });
}

/** Random in [a, b). */
export const rr = (rnd: Rnd, a: number, b: number) => a + rnd() * (b - a);

// ------------------------------------------------------------ foliage

export interface Tone {
  base: Hex;
  dark: Hex;
  light: Hex;
  /** Inner clump lines. */
  deep: Hex;
}

export function tone(base: Hex, darkT = 0.3, lightT = 0.32): Tone {
  return { base, dark: shade(base, darkT), light: tint(base, lightT), deep: shade(base, darkT + 0.22) };
}

/** [x, y, r] */
export type Puff = [number, number, number];

/**
 * Puffy cel-shaded canopy: a single bold outline around the union of the
 * puffs, then each puff (listed back to front) gets a dark rim bottom-right,
 * base body, a highlight crescent top-left, and leaf scallops.
 */
export function puffs(ctx: Ctx, input: Puff[], t: Tone, rnd: Rnd, lw = 1.8, marks = true): void {
  // Leafy silhouette: little bumps around each puff's rim (behind it), kept
  // only where they poke out past the other puffs.
  const list: Puff[] = [];
  for (const [x, y, r] of input) {
    if (marks && r > 6) {
      const n = r > 10 ? 4 : 3;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (0.95 + (i / (n - 1)) * 1.1) + rr(rnd, -0.15, 0.15);
        const bx = x + Math.cos(a) * r * 0.9;
        const by = y + Math.sin(a) * r * 0.9;
        const br = r * rr(rnd, 0.26, 0.34);
        const hidden = input.some(([ox, oy, or]) => (ox !== x || oy !== y) && Math.hypot(bx - ox, by - oy) < or - br * 0.2);
        if (!hidden) list.push([bx, by, br]);
      }
    }
    list.push([x, y, r]);
  }
  const union = new Path2D();
  for (const [x, y, r] of list) union.addPath(circle(x, y, r));
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw * 2;
  for (const [x, y, r] of list) ctx.stroke(circle(x, y, r));
  ctx.save();
  ctx.clip(union);
  for (const [x, y, r] of list) {
    ctx.save();
    ctx.clip(circle(x, y, r));
    ctx.fillStyle = t.dark;
    ctx.fill(circle(x, y, r));
    const bx = x - r * 0.1;
    const by = y - r * 0.15;
    const br = r * 0.88;
    ctx.fillStyle = t.base;
    ctx.fill(circle(bx, by, br));
    // Lit crescent on the top-left rim.
    const lit = new Path2D();
    lit.addPath(circle(bx, by, br));
    lit.addPath(circle(bx + r * 0.16, by + r * 0.2, br));
    ctx.save();
    ctx.clip(circle(bx, by, br));
    ctx.fillStyle = t.light;
    ctx.fill(lit, 'evenodd');
    ctx.restore();
    ctx.restore();
    // Inner clump line along the lower-right edge.
    if (r > 5) {
      ctx.strokeStyle = t.deep;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(x, y, r - 0.4, -0.1 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }
  }
  if (marks) {
    // Leaf dabs: small leaves on the lit side of the big puffs.
    for (const [x, y, r] of input) {
      if (r < 8) continue;
      for (let i = 0; i < 2; i++) {
        const a = rr(rnd, 1.05, 1.55) * Math.PI;
        const d = rr(rnd, 0.35, 0.6) * r;
        const lx = x + Math.cos(a) * d;
        const ly = y + Math.sin(a) * d;
        ctx.fillStyle = tint(t.light, 0.3);
        ctx.beginPath();
        ctx.ellipse(lx, ly, 1.9, 1, -0.6 + rr(rnd, -0.3, 0.3), 0, TAU);
        ctx.fill();
      }
      // A darker leaf cluster in the shaded half.
      const a = rr(rnd, 0.15, 0.6) * Math.PI;
      const lx = x + Math.cos(a) * r * 0.5;
      const ly = y + Math.sin(a) * r * 0.45;
      ctx.fillStyle = t.dark;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 2.4, 1.3, 0.5, 0, TAU);
      ctx.ellipse(lx + 2.6, ly - 1.4, 2, 1.1, -0.4, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Tapered trunk with flared roots, from the ground (y = 0) up to topY. */
export function trunk(ctx: Ctx, x: number, topY: number, w0: number, w1: number, fill: Hex, lean = 0, lw = 1.7): Path2D {
  const tx = x + lean;
  const p = smooth([
    x - w0 * 1.9, 0.6,
    x - w0 * 1.05, -2.5,
    x - w0 * 0.95, topY * 0.45,
    tx - w1, topY,
    tx + w1, topY,
    x + w0 * 0.95, topY * 0.45,
    x + w0 * 1.05, -2.5,
    x + w0 * 2.1, 0.8,
    x + w0 * 0.6, 1.6,
    x - w0 * 0.2, 0.4,
    x - w0 * 0.9, 1.5,
  ]);
  blob(ctx, p, { fill, so: [1.6, 0.6], lo: [1.1, 0], lw });
  // Bark strokes.
  ctx.save();
  ctx.clip(p);
  ctx.strokeStyle = shade(fill, 0.35);
  ctx.lineWidth = 0.9;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * w0 * 0.45, -1);
    ctx.quadraticCurveTo(x + i * w0 * 0.6 + lean * 0.3, topY * 0.5, tx + i * w1 * 0.5, topY * 0.9);
    ctx.stroke();
  }
  ctx.restore();
  return p;
}

/** A few grass blades at the base of a sprite. */
export function tuft(ctx: Ctx, x: number, y: number, s: number, col: Hex, rnd: Rnd): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let k = -2; k <= 2; k++) {
    ctx.moveTo(x + k * 1.6 * s, y + 0.5);
    ctx.quadraticCurveTo(x + k * 2 * s, y - 3 * s, x + k * 3 * s + rr(rnd, -1, 1), y - (4 + rnd() * 3) * s);
  }
  ctx.stroke();
}

// ------------------------------------------------------------ masonry

/**
 * Brick-pattern mortar lines clipped to `clip`, in a band from y0 to y1.
 * Rows alternate offsets; joints jitter a little so it feels hand-laid.
 */
export function masonry(ctx: Ctx, clip: Path2D, x0: number, x1: number, y0: number, y1: number, rowH: number, colW: number, col: Hex, rnd: Rnd, lw = 0.9): void {
  ctx.save();
  ctx.clip(clip);
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.beginPath();
  let row = 0;
  for (let y = y1; y > y0 - rowH; y -= rowH, row++) {
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y + rr(rnd, -0.4, 0.4));
    const off = row % 2 ? colW / 2 : 0;
    for (let x = x0 + off + rr(rnd, -2, 2); x < x1; x += colW + rr(rnd, -2, 2)) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + rr(rnd, -0.5, 0.5), y - rowH);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** Highlight dabs along the top edges of stone blocks (lit from top-left). */
export function stoneDabs(ctx: Ctx, clip: Path2D, x0: number, x1: number, y0: number, y1: number, rowH: number, colW: number, col: Hex, rnd: Rnd): void {
  ctx.save();
  ctx.clip(clip);
  ctx.strokeStyle = col;
  ctx.lineWidth = 1;
  ctx.beginPath();
  let row = 0;
  for (let y = y1; y > y0 - rowH; y -= rowH, row++) {
    const off = row % 2 ? colW / 2 : 0;
    for (let x = x0 + off; x < x1; x += colW) {
      if (rnd() < 0.35) continue;
      ctx.moveTo(x + 1.5, y - rowH + 1.2);
      ctx.lineTo(x + colW * rr(rnd, 0.35, 0.7), y - rowH + 1.2);
    }
  }
  ctx.stroke();
  ctx.restore();
}

/** Irregular rock outline points around (cx, cy), flat-ish bottom. */
export function rockPts(rnd: Rnd, cx: number, cy: number, rx: number, ry: number, n = 9): number[] {
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.PI + (i / (n - 1)) * Math.PI; // top half, left to right
    const k = rr(rnd, 0.82, 1.08);
    pts.push(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k);
  }
  pts.push(cx + rx * 0.95, cy + ry * 0.18, cx + rx * 0.4, cy + ry * 0.3, cx - rx * 0.4, cy + ry * 0.3, cx - rx * 0.95, cy + ry * 0.18);
  return pts;
}

/**
 * A faceted cel-shaded rock: base fill, a darker right/bottom face, a lit
 * top-left plane, crack lines. Returns the outline path.
 */
export function rock(ctx: Ctx, rnd: Rnd, cx: number, cy: number, rx: number, ry: number, col: Hex, lw = 1.6): Path2D {
  const pts = rockPts(rnd, cx, cy, rx, ry);
  const p = smooth(pts);
  ctx.fillStyle = col;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  // Shadow face: right and bottom.
  ctx.fillStyle = shade(col, 0.3);
  ctx.fill(smooth([cx + rx * 0.15, cy - ry * 1.2, cx + rx * 1.3, cy - ry * 0.6, cx + rx * 1.3, cy + ry * 1.4, cx - rx * 1.3, cy + ry * 1.4, cx - rx * 1.2, cy + ry * 0.05, cx - rx * 0.1, cy + ry * 0.05, cx + rx * 0.3, cy - ry * 0.3]));
  // Lit plane top-left.
  ctx.fillStyle = tint(col, 0.32);
  ctx.fill(smooth([cx - rx * 0.85, cy - ry * 0.35, cx - rx * 0.6, cy - ry * 0.9, cx - rx * 0.05, cy - ry * 1.02, cx + rx * 0.08, cy - ry * 0.55, cx - rx * 0.35, cy - ry * 0.25]));
  ctx.fillStyle = tint(col, 0.6);
  ctx.fill(smooth([cx - rx * 0.62, cy - ry * 0.62, cx - rx * 0.35, cy - ry * 0.85, cx - rx * 0.15, cy - ry * 0.78, cx - rx * 0.4, cy - ry * 0.55]));
  // Crack.
  ctx.strokeStyle = shade(col, 0.5);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(cx + rx * 0.1, cy - ry * 0.95);
  ctx.lineTo(cx + rx * 0.2, cy - ry * 0.5);
  ctx.lineTo(cx + rx * 0.05, cy - ry * 0.2);
  ctx.moveTo(cx + rx * 0.2, cy - ry * 0.5);
  ctx.lineTo(cx + rx * 0.5, cy - ry * 0.35);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.stroke(p);
  return p;
}

// ------------------------------------------------------------ fire & light

/** Layered cartoon flame with its base at (x, y). h = height, w = half width. */
export function flame(ctx: Ctx, x: number, y: number, h: number, w: number, rnd: Rnd, ink = true): void {
  const lick = (k: number) => rr(rnd, -1, 1) * w * 0.25 * k;
  const shape = (s: number, dy: number) =>
    smooth([
      x - w * s, y - h * 0.1 * s + dy,
      x - w * 0.95 * s, y - h * 0.42 * s + dy,
      x - w * 0.55 * s + lick(1), y - h * 0.62 * s + dy,
      x - w * 0.62 * s, y - h * 0.86 * s + dy,
      x - w * 0.15 * s, y - h * 0.7 * s + dy,
      x + w * 0.1 * s + lick(1), y - h * s + dy,
      x + w * 0.45 * s, y - h * 0.62 * s + dy,
      x + w * 0.78 * s + lick(1), y - h * 0.74 * s + dy,
      x + w * 0.95 * s, y - h * 0.38 * s + dy,
      x + w * s, y - h * 0.08 * s + dy,
      x + w * 0.4 * s, y + h * 0.06 * s + dy,
      x - w * 0.4 * s, y + h * 0.06 * s + dy,
    ]);
  const outer = shape(1, 0);
  flat(ctx, outer, '#f0552a', ink ? INK : false, 1.5);
  flat(ctx, shape(0.78, -h * 0.02), '#ff9a2e', false);
  flat(ctx, shape(0.55, -h * 0.03), '#ffd257', false);
  flat(ctx, shape(0.3, -h * 0.03), '#fff6d2', false);
}

/** Warm glow halo (plus a softer wide wash). */
export function warmGlow(ctx: Ctx, x: number, y: number, r: number, col: Hex = '#ffb347', a = 0.55): void {
  glow(ctx, x, y, r, col, a);
  glow(ctx, x, y, r * 0.45, '#fff1b8', a * 0.8);
}

/** Small window with a warm light inside, frame and cross bars. */
export function litWindow(ctx: Ctx, x: number, y: number, w: number, h: number, frame: Hex, arched = false, lit = true): void {
  const p = new Path2D();
  if (arched) {
    p.moveTo(x, y + h);
    p.lineTo(x, y + w / 2);
    p.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0);
    p.lineTo(x + w, y + h);
    p.closePath();
  } else p.rect(x, y, w, h);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, lit ? '#fff0a8' : '#5a4a6a');
  g.addColorStop(1, lit ? '#f29a38' : '#2f2640');
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.strokeStyle = shade(frame, 0.1);
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 0.5);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * (arched ? 0.6 : 0.5));
  ctx.lineTo(x + w, y + h * (arched ? 0.6 : 0.5));
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke(p);
  // Sill.
  flat(ctx, new Path2D(`M${x - 1.2} ${y + h} h${w + 2.4} v1.8 h${-(w + 2.4)} z`), frame, INK, 0.9);
}

// ------------------------------------------------------------ misc

export function dot(ctx: Ctx, x: number, y: number, r: number, col: Hex): void {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Thin outlined stroke path drawn twice (ink under colour) for bold lines. */
export function inkLine(ctx: Ctx, path: Path2D, col: Hex, w: number, ink = 1.4): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = w + ink * 2;
  ctx.stroke(path);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.stroke(path);
}

export { rgba, tint, shade, prand };
