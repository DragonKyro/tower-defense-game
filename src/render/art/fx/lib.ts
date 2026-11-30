// Shared helpers for the per-frame FX layer (render/fx.ts): a tiny local frame
// cache over the sprite registry, cheap blit helpers, and lazily registered
// tinted glow / puff sprites. Everything here is painted once and blitted.

import { frameAt, hasSprite, RES, registerSprite, type Frame } from '../../sprites';
import { smooth, TAU, type Ctx } from '../kit';
import { mix, rgba, shade, tint, type Hex } from '../palette';

// ------------------------------------------------------------ frame cache

const local = new Map<string, (Frame | null)[]>();
let cachedRes = RES;

/** Frame `f` of an fx sprite (state 'idle'), cached locally to skip string keys. */
export function frame(key: string, f = 0): Frame | null {
  if (cachedRes !== RES) {
    local.clear();
    cachedRes = RES;
  }
  let arr = local.get(key);
  if (!arr) {
    arr = [];
    local.set(key, arr);
  }
  let fr = arr[f];
  if (fr === undefined) {
    fr = frameAt(key, 'idle', f);
    if (fr) arr[f] = fr;
  }
  return fr ?? null;
}

/**
 * State the top-level fx entry points capture once per call: the alpha to
 * multiply into, and the base transform so rotated blits can use a single
 * setTransform instead of save / rotate / restore.
 */
export const A = { base: 1 };
const T = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, on: false };

export function beginFx(ctx: Ctx): void {
  A.base = ctx.globalAlpha;
  const m = ctx.getTransform();
  T.a = m.a;
  T.b = m.b;
  T.c = m.c;
  T.d = m.d;
  T.e = m.e;
  T.f = m.f;
  T.on = true;
}

export function endFx(ctx: Ctx): void {
  ctx.globalAlpha = A.base;
  T.on = false;
}

/** Blit frame `f` of `key` with its anchor at (x, y), scaled (sx, sy). */
export function blit(ctx: Ctx, key: string, f: number, x: number, y: number, sx = 1, a = 1, sy = sx): void {
  const fr = frame(key, f);
  if (!fr || a <= 0.003) return;
  ctx.globalAlpha = A.base * Math.min(1, a);
  ctx.drawImage(fr.canvas as CanvasImageSource, x - fr.ax * sx, y - fr.ay * sy, fr.w * sx, fr.h * sy);
}

/** Blit rotated around the anchor. */
export function blitR(ctx: Ctx, key: string, f: number, x: number, y: number, rot: number, sx = 1, a = 1, sy = sx): void {
  if (!rot) return blit(ctx, key, f, x, y, sx, a, sy);
  const fr = frame(key, f);
  if (!fr || a <= 0.003) return;
  ctx.globalAlpha = A.base * Math.min(1, a);
  if (T.on) {
    const cs = Math.cos(rot);
    const sn = Math.sin(rot);
    ctx.setTransform(T.a * cs + T.c * sn, T.b * cs + T.d * sn, T.c * cs - T.a * sn, T.d * cs - T.b * sn, T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f);
    ctx.drawImage(fr.canvas as CanvasImageSource, -fr.ax * sx, -fr.ay * sy, fr.w * sx, fr.h * sy);
    ctx.setTransform(T.a, T.b, T.c, T.d, T.e, T.f);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.drawImage(fr.canvas as CanvasImageSource, -fr.ax * sx, -fr.ay * sy, fr.w * sx, fr.h * sy);
  ctx.restore();
}

// ------------------------------------------------------------ math helpers

/** Deterministic hash of (seed, i) to [0, 1). */
export function hash(seed: number, i = 0): number {
  let n = (seed | 0) * 374761393 + (i | 0) * 668265263;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n ^= n >>> 16;
  return (n >>> 0) / 4294967296;
}
export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (k: number) => 1 - (1 - k) * (1 - k);
export const easeOut3 = (k: number) => 1 - (1 - k) ** 3;
export const easeIn = (k: number) => k * k;
/** Overshooting pop: 0 → ~1.1 → 1. */
export function backOut(k: number, c = 1.9): number {
  const t = clamp01(k) - 1;
  return 1 + (c + 1) * t * t * t + c * t * t;
}
/** 0 → 1 over [a, b]. */
export const ramp = (k: number, a: number, b: number) => clamp01((k - a) / (b - a));
/** Fade in over [0, i], fade out over [1 - o, 1]. */
export const inOut = (k: number, i = 0.15, o = 0.35) => Math.min(clamp01(k / i), clamp01((1 - k) / o));
export const frac = (v: number) => v - Math.floor(v);

// ------------------------------------------------------------ glows

const glowKeys = new Map<string, string>();

/** A soft radial glow sprite of radius 32 in `hex` (registered on first use). */
export function glowKey(hex: Hex): string {
  let k = glowKeys.get(hex);
  if (k) return k;
  k = `fx:glow:${hex}`;
  if (!hasSprite(k)) {
    registerSprite(k, {
      w: 64,
      h: 64,
      ax: 32,
      ay: 32,
      frames: { idle: 1 },
      paint(ctx) {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
        g.addColorStop(0, rgba(tint(hex, 0.35), 0.95));
        g.addColorStop(0.25, rgba(hex, 0.6));
        g.addColorStop(0.6, rgba(hex, 0.2));
        g.addColorStop(1, rgba(hex, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, TAU);
        ctx.fill();
      },
    });
  }
  glowKeys.set(hex, k);
  return k;
}

/** Soft glow of radius r (normal blending). ry defaults to r. */
export function glowAt(ctx: Ctx, x: number, y: number, r: number, hex: Hex, a = 1, ry = r): void {
  blit(ctx, glowKey(hex), 0, x, y, r / 32, a, ry / 32);
}

/** Additive glow (switches composite; use for a few hero moments only). */
export function addGlow(ctx: Ctx, x: number, y: number, r: number, hex: Hex, a = 1, ry = r): void {
  ctx.globalCompositeOperation = 'lighter';
  blit(ctx, glowKey(hex), 0, x, y, r / 32, a, ry / 32);
  ctx.globalCompositeOperation = 'source-over';
}

// ------------------------------------------------------------ puffs

export type PuffTone = 'dust' | 'smoke' | 'dark' | 'hex' | 'necro' | 'snow' | 'steam' | 'tar' | 'venom';

const PUFF: Record<PuffTone, [Hex, Hex]> = {
  // [fill, rim]
  dust: ['#e8cf9e', '#b08654'],
  smoke: ['#cfc6bb', '#8a8079'],
  dark: ['#6d5f5a', '#3a2e2c'],
  hex: ['#8d4fb0', '#4a2468'],
  necro: ['#9fe6a5', '#3f8a52'],
  snow: ['#f4fbff', '#9fc8e6'],
  steam: ['#f3f0ea', '#c7beb4'],
  tar: ['#3a2c26', '#140e0b'],
  venom: ['#a6dc5a', '#4f8a2a'],
};

/** Lumpy cartoon cloud puff, radius ~14, 4 shape variants (frames). */
const puffKeys = new Map<PuffTone, string>();
export function puffKey(tone: PuffTone): string {
  const cached = puffKeys.get(tone);
  if (cached) return cached;
  const k = `fx:puff:${tone}`;
  puffKeys.set(tone, k);
  if (hasSprite(k)) return k;
  const [fill, rim] = PUFF[tone];
  registerSprite(k, {
    w: 40,
    h: 40,
    ax: 20,
    ay: 20,
    frames: { idle: 4 },
    paint(ctx, pose) {
      const p = lobePath(7, 12, 5.5, pose.f);
      ctx.fillStyle = fill;
      ctx.fill(p);
      ctx.save();
      ctx.clip(p);
      // Shadow crescent bottom-right, highlight top-left.
      ctx.fillStyle = shade(fill, 0.22);
      ctx.fillRect(-20, -20, 40, 40);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(-2.5, -3, 15, 14, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rgba(tint(fill, 0.6), 0.95);
      ctx.beginPath();
      ctx.ellipse(-6, -7, 6.5, 4.2, -0.5, 0, TAU);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.5;
      ctx.stroke(p);
    },
  });
  return k;
}

/** Lumpy closed outline: n lobes around radius r bulging by `bulge`. */
export function lobePath(n: number, r: number, bulge: number, seed: number, sy = 0.92): Path2D {
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + seed * 0.7;
    const rr = r + ((i * 7 + seed * 3) % 5) * r * 0.075;
    pts.push(Math.cos(a) * rr, Math.sin(a) * rr * sy);
  }
  const p = new Path2D();
  for (let i = 0; i < n; i++) {
    const x0 = pts[i * 2];
    const y0 = pts[i * 2 + 1];
    const x1 = pts[((i + 1) % n) * 2];
    const y1 = pts[((i + 1) % n) * 2 + 1];
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2;
    const ml = Math.hypot(mx, my) || 1;
    if (i === 0) p.moveTo(x0, y0);
    p.quadraticCurveTo(mx + (mx / ml) * bulge, my + (my / ml) * bulge, x1, y1);
  }
  p.closePath();
  return p;
}

/** Cartoon flame tongue (anchor at its base), 6 flicker frames, `hot` palette. */
export function flamePath(sway: number, h: number, w: number): Path2D {
  return smooth([0, -h, w * 0.45 + sway * 0.4, -h * 0.55, w * 0.62, -h * 0.18, w * 0.42, 0, -w * 0.42, 0, -w * 0.62, -h * 0.2, -w * 0.3 + sway * 0.3, -h * 0.5, sway * 0.6, -h * 0.82]);
}

export const FIRE = { edge: '#b8321a', outer: '#ff6a1f', mid: '#ffa52b', core: '#ffe68f', white: '#fffbe8' };

/** Mix helper for palette ramps. */
export const ramp3 = (a: Hex, b: Hex, c: Hex, t: number): Hex => (t < 0.5 ? mix(a, b, t * 2) : mix(b, c, (t - 0.5) * 2));
