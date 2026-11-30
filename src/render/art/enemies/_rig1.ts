// Shared helpers for the Act I / Act II enemy painters (raider, hound, hexer,
// ironhide, grubnak, troll, lurker, bat, thrall, murk). Registers nothing.
// Everything draws in the painter's local space (anchor at the feet, facing
// right, light from the top-left).

import { blob, capsule, circle, ellipse, flat, glow, smooth, TAU, type Ctx, type Look } from '../kit';
import { INK, rgba, shade, tint, type Hex } from '../palette';

export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Smoothstep-style ease. */
export const ease = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
/** Ease out (fast start, soft landing). */
export const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 2;
/** Ease in (slow start). */
export const easeIn = (t: number) => clamp01(t) ** 2;
/** 0 -> 1 -> 0 hump over [a, b]. */
export const hump = (t: number, a = 0, b = 1) => {
  const x = clamp01((t - a) / (b - a));
  return Math.sin(x * Math.PI);
};
/** Map t from [a, b] to [0, 1] clamped. */
export const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/** Rotate the context around (x, y). */
export function pivot(ctx: Ctx, x: number, y: number, rot: number): void {
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.translate(-x, -y);
}

/**
 * Two-bone IK. Returns the joint (knee / elbow) for a limb from (x1, y1) to
 * (x2, y2). bend = +1 puts the joint on the left of the root->end direction
 * (knees pointing forward for a right-facing biped leg pointing down), -1 the
 * other side (elbows / hocks pointing back).
 */
export function ik(x1: number, y1: number, x2: number, y2: number, l1: number, l2: number, bend = 1): [number, number] {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const d = Math.min(Math.max(1e-3, Math.hypot(dx, dy)), (l1 + l2) * 0.999);
  const th = Math.atan2(dy, dx);
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const a = Math.acos(Math.max(-1, Math.min(1, c)));
  const ang = th - bend * a;
  return [x1 + Math.cos(ang) * l1, y1 + Math.sin(ang) * l1];
}

/**
 * Biped foot trajectory over a looping phase (stance: slides back along the
 * ground; swing: arcs forward). Returns [dx, lift] relative to the hip.
 */
export function stride(t: number, len: number, lift: number): [number, number] {
  const u = ((t % 1) + 1) % 1;
  if (u < 0.5) return [len * (1 - u * 4), 0];
  const s = (u - 0.5) * 2;
  return [-len + 2 * len * ease(s), -lift * Math.sin(s * Math.PI)];
}

/** Tapered brow / stroke from (x1, y1) (thin) to (x2, y2) (thick). */
export function brow(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, w = 1.6, col: Hex = INK): void {
  flat(ctx, capsule(x1, y1, x2, y2, w * 0.45, w * 0.8), col, false);
}

export interface EyeOpts {
  iris: Hex;
  pupil?: Hex;
  /** 0 = wide open, 1 = shut. The lid comes down from the top. */
  lid?: number;
  /** Lid tilt (radians, + = angry slant down toward the front). */
  tilt?: number;
  /** Lid colour (skin). */
  lidCol?: Hex;
  /** Pupil offset -1..1 (x). */
  look?: number;
  /** Pupil size relative to the eye (default 0.42). */
  ps?: number;
  slit?: boolean;
  lw?: number;
  glint?: boolean;
}

/** Menacing cartoon eye with a heavy slanted lid. */
export function meanEye(ctx: Ctx, x: number, y: number, rx: number, ry: number, o: EyeOpts): void {
  const e = ellipse(x, y, rx, ry);
  ctx.save();
  ctx.clip(e);
  ctx.fillStyle = o.iris;
  ctx.fill(e);
  // Slight inner shadow under the lid.
  ctx.fillStyle = rgba('#2b1830', 0.18);
  ctx.fillRect(x - rx, y - ry, rx * 2, ry * 0.7);
  const ps = o.ps ?? 0.42;
  const px = x + (o.look ?? 0.3) * rx * 0.45;
  if (o.slit) flat(ctx, ellipse(px, y + ry * 0.08, rx * ps * 0.45, ry * 0.85), o.pupil ?? INK, false);
  else flat(ctx, ellipse(px, y + ry * 0.12, rx * ps, ry * ps * 1.1), o.pupil ?? INK, false);
  if (o.glint !== false) flat(ctx, circle(px - rx * 0.22, y - ry * 0.12, Math.max(0.35, rx * 0.2)), '#ffffff', false);
  const lid = o.lid ?? 0.35;
  if (lid > 0 && o.lidCol) {
    ctx.translate(x, y);
    ctx.rotate(o.tilt ?? 0.35);
    ctx.fillStyle = o.lidCol;
    ctx.fillRect(-rx * 2, -ry * 2.2, rx * 4, ry * 2.2 - ry + lid * ry * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = (o.lw ?? 1) * 1.15;
    ctx.beginPath();
    ctx.moveTo(-rx * 1.5, -ry + lid * ry * 2);
    ctx.lineTo(rx * 1.5, -ry + lid * ry * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = o.lw ?? 1;
  ctx.stroke(e);
}

/** Curved tusk growing up from (x, y). lean > 0 curves it forward. */
export function tusk(ctx: Ctx, x: number, y: number, len: number, w = 1.6, lean = 0.35, col: Hex = '#f4ead0', lw = 1): void {
  const tx = x + lean * len;
  const ty = y - len;
  blob(ctx, smooth([x - w, y + 0.5, x - w * 0.9, y - len * 0.5, tx - w * 0.2, ty, tx + w * 0.25, ty + 0.4, x + w * 0.8, y - len * 0.35, x + w, y + 0.5]), {
    fill: col,
    shade: shade(col, 0.28),
    light: false,
    so: [0.6, 0.4],
    lw,
  });
}

/** A row of n triangular teeth from (x1, y1) to (x2, y2). dir = +1 points down, -1 points up. */
export function teeth(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, n: number, h: number, dir = 1, col: Hex = '#fff4d6', ink: Hex | false = false): void {
  const p = new Path2D();
  for (let i = 0; i < n; i++) {
    const a = i / n;
    const b = (i + 1) / n;
    const m = (a + b) / 2;
    const ax = x1 + (x2 - x1) * a;
    const ay = y1 + (y2 - y1) * a;
    const bx = x1 + (x2 - x1) * b;
    const by = y1 + (y2 - y1) * b;
    const hh = h * (0.75 + 0.25 * Math.sin(i * 2.3 + 1));
    p.moveTo(ax, ay);
    p.lineTo(x1 + (x2 - x1) * m, y1 + (y2 - y1) * m + hh * dir);
    p.lineTo(bx, by);
    p.closePath();
  }
  ctx.fillStyle = col;
  ctx.fill(p);
  if (ink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.6;
    ctx.stroke(p);
  }
}

/** Iron rivet with a specular dot. */
export function rivet(ctx: Ctx, x: number, y: number, r = 0.9, col: Hex = '#9aa0aa'): void {
  flat(ctx, circle(x, y, r), col, INK, 0.6);
  flat(ctx, circle(x - r * 0.35, y - r * 0.35, r * 0.4), tint(col, 0.7), false);
}

/** Specular dot. */
export function spec(ctx: Ctx, x: number, y: number, r = 0.7, alpha = 0.9): void {
  ctx.fillStyle = `rgba(255,252,240,${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Mitten fist: knuckle bump + thumb line. */
export function fist(ctx: Ctx, x: number, y: number, r: number, look: Look, rot = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  blob(ctx, ellipse(0, 0, r * 1.1, r), { so: [0.7, 0.8], lo: [0.5, 0.5], lw: 1.2, ...look });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(r * 0.2, -r * 0.7);
  ctx.quadraticCurveTo(r * 0.75, -r * 0.1, r * 0.25, r * 0.55);
  ctx.stroke();
  ctx.restore();
}

/**
 * Jagged fur / tuft outline through a closed list of points. Each edge gets
 * `k` tufts pushed outward by `amp`.
 */
export function tufted(pts: number[], amp: number, k = 2, seed = 1): Path2D {
  const n = pts.length / 2;
  const out: number[] = [];
  let s = seed;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s % 1000) / 1000;
  };
  // Centroid for "outward".
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < n; i++) {
    cx += pts[i * 2];
    cy += pts[i * 2 + 1];
  }
  cx /= n;
  cy /= n;
  for (let i = 0; i < n; i++) {
    const x0 = pts[i * 2];
    const y0 = pts[i * 2 + 1];
    const x1 = pts[((i + 1) % n) * 2];
    const y1 = pts[((i + 1) % n) * 2 + 1];
    out.push(x0, y0);
    for (let j = 0; j < k; j++) {
      const t = (j + 0.5) / k;
      const mx = x0 + (x1 - x0) * t;
      const my = y0 + (y1 - y0) * t;
      const dx = mx - cx;
      const dy = my - cy;
      const d = Math.hypot(dx, dy) || 1;
      const a = amp * (0.6 + rnd() * 0.7);
      out.push(mx + (dx / d) * a, my + (dy / d) * a);
      const t2 = (j + 1) / k;
      if (j < k - 1) out.push(x0 + (x1 - x0) * t2, y0 + (y1 - y0) * t2);
    }
  }
  const p = new Path2D();
  p.moveTo(out[0], out[1]);
  for (let i = 2; i < out.length; i += 2) p.lineTo(out[i], out[i + 1]);
  p.closePath();
  return p;
}

/** Soft smoke / wisp puff (normal blending, for Gloam smoke). */
export function puff(ctx: Ctx, x: number, y: number, r: number, col: Hex, alpha: number): void {
  if (alpha <= 0.01 || r <= 0.05) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, alpha));
  g.addColorStop(0.6, rgba(col, alpha * 0.5));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

/** Glowing orb with a hot core (hexes, venom, spells). */
export function orb(ctx: Ctx, x: number, y: number, r: number, col: Hex, core: Hex = '#ffffff'): void {
  glow(ctx, x, y, r * 3, col, 0.55);
  flat(ctx, circle(x, y, r), col, shade(col, 0.45), 0.8);
  flat(ctx, circle(x - r * 0.2, y - r * 0.2, r * 0.55), tint(col, 0.55), false);
  flat(ctx, circle(x - r * 0.3, y - r * 0.35, r * 0.22), core, false);
}

/** Stitch marks along a polyline. */
export function stitches(ctx: Ctx, pts: number[], col: Hex = '#e8d6a8', lw = 0.6, len = 1.2): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (let i = 0; i + 3 < pts.length; i += 2) {
    const x0 = pts[i];
    const y0 = pts[i + 1];
    const x1 = pts[i + 2];
    const y1 = pts[i + 3];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
    ctx.moveTo(mx - Math.cos(a) * len, my - Math.sin(a) * len);
    ctx.lineTo(mx + Math.cos(a) * len, my + Math.sin(a) * len);
  }
  ctx.stroke();
}

/** Simple curved stroke through three points. */
export function curve(ctx: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, col: Hex, lw: number): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
}

/** Inked double stroke (outline + colour) for straps, ropes, whiskers, weeds. */
export function cord(ctx: Ctx, pts: number[], col: Hex, w: number, ink: Hex | false = INK): void {
  const p = smooth(pts, false);
  if (ink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = w + 1.2;
    ctx.stroke(p);
  }
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.stroke(p);
}

/** Small cartoon motion arcs (attack smears). */
export function smear(ctx: Ctx, cx: number, cy: number, r: number, a0: number, a1: number, alpha: number, col: Hex = '#fff6dc', w = 2.4): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.lineWidth = w * (1 - i * 0.3);
    ctx.beginPath();
    ctx.arc(cx, cy, r - i * 2.2, Math.min(a0, a1), Math.max(a0, a1), false);
    ctx.stroke();
  }
  ctx.restore();
}

/** Expanding ring (heal / summon pulses). */
export function ring(ctx: Ctx, x: number, y: number, rx: number, ry: number, col: Hex, alpha: number, w = 1.6): void {
  if (alpha <= 0.02) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = rgba(col, alpha);
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

/** Four-point sparkle. */
export function sparkle(ctx: Ctx, x: number, y: number, r: number, col: Hex, alpha = 1): void {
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

/**
 * Fade the whole cached frame to alpha `a` (call LAST in a painter). Use this
 * instead of ctx.globalAlpha for death fades: kit.blob paints its highlight
 * crescent at a fixed alpha, so a globalAlpha fade leaves ghost highlights.
 */
export function fadeOut(ctx: Ctx, a: number): void {
  if (a >= 1) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = `rgba(0,0,0,${1 - Math.max(0, a)})`;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}
