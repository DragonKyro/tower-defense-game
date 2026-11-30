// Per-frame effects: projectiles, impact FX, ground zones and status
// overlays. These are drawn every frame, so keep them cheap: simple paths,
// cached sprites (registerSprite 'proj:*' / 'fx:*'), no filters or shadowBlur.
//
// Contract used by render/renderer.ts:
//   drawZone(ctx, zone, time)        ground layer, under everything that stands
//   drawGroundFx(ctx, fx, time)      ground layer (rings, splats); only for kinds in GROUND_FX
//   drawProjectile(ctx, p, time)     world layer; draws its own ground shadow
//   drawFx(ctx, fx, time)            above units (bursts, sparks, coins, beams)
//   drawStatus(ctx, enemy, time)     overlay on an enemy (burn, poison, frozen...)
//   drawUnitStatus(ctx, unit, time)  overlay on a soldier / hero (stun, shield)
//
// Art lives in src/render/art/fx/* (painted once, cached). Everything here is
// blits plus a handful of strokes. Additive blending ('lighter') is limited to
// short flashes, the prism beam and the deadeye tracer: on grass it turns
// cool colours minty, so lightning and arcane arcs use normal blending.
// Particle counts are fixed per effect (no unbounded loops).

import { bodyY } from '@/game/sim/combat';
import type { Enemy, Fx, Projectile, Unit, Zone } from '@/game/sim/state';
import './art/fx/particles';
import './art/fx/projectiles';
import './art/fx/props';
import { A, addGlow, backOut, beginFx, blit, blitR, endFx, clamp01, easeIn, easeOut, easeOut3, frac, glowAt, hash, inOut, lerp, puffKey, ramp, type PuffTone } from './art/fx/lib';
import { C, INK, mix } from './art/palette';

type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
/** Ground ellipse squash for rings / zone footprints (the aim circle uses 0.72). */
const GY = 0.62;
const ZY = 0.72;

// 'build', 'sell' and 'splat' moved out of the ground layer: their dust,
// coins and splashes read better drawn in front of towers / units.
export const GROUND_FX = new Set(['shockwave', 'healpulse', 'rallycry', 'tarsplash', 'staticring', 'rally', 'moveto', 'bannerdrop']);

// ------------------------------------------------------------ small helpers

const begin = beginFx;
const end = endFx;
function alpha(ctx: Ctx, a: number): void {
  ctx.globalAlpha = A.base * clamp01(a);
}

function ellipseStroke(ctx: Ctx, x: number, y: number, rx: number, ry: number, col: string, a: number, lw: number): void {
  if (a <= 0.01 || rx <= 0.5) return;
  alpha(ctx, a);
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, Math.max(0.5, ry), 0, 0, TAU);
  ctx.stroke();
}

/** Ink-backed cartoon ring: dark outline under a coloured stroke. */
function inkRing(ctx: Ctx, x: number, y: number, rx: number, ry: number, col: string, a: number, lw: number): void {
  if (a <= 0.01 || rx <= 0.5) return;
  alpha(ctx, a * 0.55);
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw + 2;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, Math.max(0.5, ry), 0, 0, TAU);
  ctx.stroke();
  alpha(ctx, a);
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.stroke();
}

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
function label(ctx: Ctx, text: string, x: number, y: number, size: number, fill: string, a: number, scale = 1): void {
  if (a <= 0.01) return;
  alpha(ctx, a);
  ctx.save();
  ctx.translate(x, y);
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.font = `900 ${size}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2.5, size * 0.3);
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = fill;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Particles flying out of (x, y) and fading. */
function burst(ctx: Ctx, key: string, frames: number, x: number, y: number, n: number, seed: number, k: number, dist: number, scale: number, squash = 0.8, rotK = 0): void {
  const e = easeOut(k);
  const a = 1 - ramp(k, 0.45, 1);
  for (let i = 0; i < n; i++) {
    const ang = ((i + hash(seed, i) * 0.7) / n) * TAU;
    const d = dist * (0.55 + 0.45 * hash(seed, i + 40)) * e;
    const s = scale * (0.7 + 0.5 * hash(seed, i + 80)) * (1 - k * 0.5);
    const px = x + Math.cos(ang) * d;
    const py = y + Math.sin(ang) * d * squash;
    if (rotK) blitR(ctx, key, i % frames, px, py, ang + k * rotK, s, a);
    else blit(ctx, key, i % frames, px, py, s, a);
  }
}

/** Debris chunks thrown up and out in parabolas, landing near the ground line. */
function debris(ctx: Ctx, key: string, frames: number[], x: number, y: number, n: number, seed: number, k: number, spread: number, height: number, scale: number): void {
  const a = 1 - ramp(k, 0.75, 1);
  for (let i = 0; i < n; i++) {
    const h = hash(seed, i + 200);
    const ang = ((i + h * 0.8) / n) * TAU;
    const d = spread * (0.5 + 0.6 * hash(seed, i + 230));
    const t = clamp01(k * (1.1 + h * 0.3));
    const px = x + Math.cos(ang) * d * t;
    const py = y + Math.sin(ang) * d * 0.45 * t - height * (0.6 + 0.6 * h) * 4 * t * (1 - t);
    blitR(ctx, key, frames[i % frames.length], px, py, t * (6 + h * 8) * (h < 0.5 ? -1 : 1), scale * (0.8 + 0.4 * hash(seed, i + 260)), a);
  }
}

/** Dust puffs around an ellipse, drifting outward. */
function puffRing(ctx: Ctx, tone: PuffTone, x: number, y: number, n: number, seed: number, k: number, r0: number, r1: number, sy: number, scale: number, a: number, rise = 6): void {
  const key = puffKey(tone);
  const e = easeOut3(k);
  const r = lerp(r0, r1, e);
  for (let i = 0; i < n; i++) {
    const ang = ((i + hash(seed, i) * 0.6) / n) * TAU;
    const s = scale * (0.75 + 0.5 * hash(seed, i + 9)) * (0.7 + 0.5 * e);
    blit(ctx, key, (seed + i) % 4, x + Math.cos(ang) * r, y + Math.sin(ang) * r * sy - rise * e, s, a * (Math.sin(ang) < 0 ? 0.8 : 1));
  }
}

/** Rising sparkles around a column. */
function riseSparks(ctx: Ctx, key: string, x: number, y: number, n: number, seed: number, k: number, radius: number, height: number, scale: number, a: number): void {
  for (let i = 0; i < n; i++) {
    const h = hash(seed, i + 300);
    const q = clamp01((k - h * 0.35) / 0.65);
    if (q <= 0 || q >= 1) continue;
    const ang = h * TAU + q * 2.5;
    blit(ctx, key, 0, x + Math.cos(ang) * radius * (0.5 + 0.5 * hash(seed, i + 330)), y - q * height + Math.sin(ang) * radius * 0.25, scale * (0.6 + 0.6 * Math.sin(q * Math.PI)), a * Math.sin(q * Math.PI));
  }
}

// ------------------------------------------------------------ fire

const BLOB = 'fx:fireblob';
const SMOKE = puffKey('smoke');

/**
 * A roaring cartoon flame jet: fire lobes stream from (x, y) along `ang`,
 * white-hot at the nozzle, orange in the middle, sooty at the tip.
 */
function flameJet(ctx: Ctx, x: number, y: number, ang: number, len: number, spread: number, k: number, time: number, seed: number, n: number, reach0 = 0, fadeFrom = 0.7): void {
  // The lobes flow on `time`, so back-to-back puffs (reach0 > 0) read as one continuous jet.
  const reach = reach0 + (1 - reach0) * easeOut(ramp(k, 0, 0.22));
  const fadeA = 1 - ramp(k, fadeFrom, 1);
  if (fadeA <= 0) return;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const cone = Math.tan(spread) * 0.8;
  for (let pass = 3; pass >= 0; pass--) {
    for (let i = 0; i < n; i++) {
      const u = frac(i / n + time * 2.6 + hash(seed, i) * 0.07);
      const s = u * reach;
      const tone = s < 0.14 ? 0 : s < 0.4 ? 1 : s < 0.86 ? 2 : 3;
      if (tone !== pass) continue;
      const d = s * len;
      const lat = (hash(seed, i + 7) - 0.5) * 2 * cone * d + Math.sin(time * 13 + i * 1.7) * d * 0.06;
      const rise = tone >= 2 ? (s - 0.4) * len * 0.12 : 0;
      const px = x + ca * d - sa * lat;
      const py = y + sa * d + ca * lat - rise;
      const rad = 3.5 + d * 0.125 * (0.8 + 0.4 * hash(seed, i + 3));
      if (tone === 3) blitR(ctx, SMOKE, i % 4, px, py, time * 2 + i, rad / 15, fadeA * 0.5 * (1 - ramp(s, 0.86, 1)));
      else blitR(ctx, BLOB, tone + 4 * (i % 2), px, py, time * 3 + i, rad / 14, fadeA * (1 - 0.3 * ramp(s, 0.5, 0.86)));
    }
  }
  // Hot nozzle.
  blit(ctx, BLOB, 0, x + ca * 4, y + sa * 4, 0.5 + 0.1 * Math.sin(time * 40), fadeA);
}

/** A patch of flame tongues over an elliptical footprint (back to front). */
function flameField(ctx: Ctx, x: number, y: number, rx: number, ry: number, n: number, seed: number, time: number, scale: number, a: number): void {
  for (let i = 0; i < n; i++) {
    const v = -0.85 + (1.7 * (i + 0.5)) / n;
    const w = Math.sqrt(Math.max(0, 1 - v * v));
    const u = (i % 2 ? 1 : -1) * (0.15 + 0.85 * hash(seed, i)) * w;
    const px = x + u * rx;
    const py = y + v * ry;
    const s = scale * (0.7 + 0.45 * hash(seed, i + 50)) * (0.88 + 0.12 * Math.sin(time * 9 + i * 2.1));
    blit(ctx, 'fx:flame', Math.floor(time * 12 + i * 1.7 + seed) % 6, px, py + 2, s, a);
  }
}

/** Embers rising in a loop. */
function embers(ctx: Ctx, x: number, y: number, n: number, seed: number, time: number, spreadX: number, height: number, a: number, speed = 0.8): void {
  for (let i = 0; i < n; i++) {
    const q = frac(time * speed + i / n + hash(seed, i) * 0.5);
    const px = x + (hash(seed, i + 20) - 0.5) * spreadX + Math.sin(q * 7 + i) * 4;
    blit(ctx, 'fx:ember', 0, px, y - q * height, 0.7 + 0.5 * (1 - q), a * Math.sin(q * Math.PI));
  }
}

// ------------------------------------------------------------ electricity

/** Jagged path between pts into `path` (re-jittered by `seed`). */
function jagged(path: Path2D, pts: number[], seed: number, amp: number, step: number, branch: boolean): void {
  for (let i = 0; i + 3 < pts.length; i += 2) {
    const x0 = pts[i];
    const y0 = pts[i + 1];
    const x1 = pts[i + 2];
    const y1 = pts[i + 3];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    const n = Math.max(2, Math.min(10, Math.round(L / step)));
    path.moveTo(x0, y0);
    let bx = 0;
    let by = 0;
    for (let j = 1; j <= n; j++) {
      const t = j / n;
      const off = j === n ? 0 : (hash(seed, i * 31 + j) - 0.5) * 2 * amp * Math.min(1, L / 40);
      const px = x0 + dx * t + nx * off;
      const py = y0 + dy * t + ny * off;
      path.lineTo(px, py);
      if (j === Math.ceil(n / 2)) {
        bx = px;
        by = py;
      }
    }
    if (branch && L > 30) {
      const s = hash(seed, i + 90) < 0.5 ? -1 : 1;
      path.moveTo(bx, by);
      const fx1 = bx + dx * 0.18 + nx * s * L * 0.18;
      const fy1 = by + dy * 0.18 + ny * s * L * 0.18;
      path.lineTo(fx1, fy1);
      path.lineTo(fx1 + dx * 0.12 + nx * s * L * 0.06, fy1 + dy * 0.12 + ny * s * L * 0.06);
    }
  }
}

function zapStrokes(ctx: Ctx, path: Path2D, glowCol: string, coreCol: string, a: number, wGlow: number, wCore: number): void {
  alpha(ctx, a * 0.3);
  ctx.strokeStyle = glowCol;
  ctx.lineWidth = wGlow;
  ctx.stroke(path);
  alpha(ctx, a * 0.75);
  ctx.lineWidth = wGlow * 0.5;
  ctx.stroke(path);
  alpha(ctx, a);
  ctx.strokeStyle = coreCol;
  ctx.lineWidth = wCore;
  ctx.stroke(path);
  alpha(ctx, a);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(0.8, wCore * 0.4);
  ctx.stroke(path);
}

// ------------------------------------------------------------ projectiles

/** Where an arcing / falling projectile was at progress k (screen space). */
function posAt(p: Projectile, k: number): [number, number] {
  const q = Math.max(0, k);
  if (p.kind === 'star' || p.kind === 'stormarrow') {
    const e = q * q;
    return [p.sx + (p.tx - p.sx) * e, p.sy + (p.ty - p.sy) * e];
  }
  return [p.sx + (p.tx - p.sx) * q, p.sy + (p.ty - p.sy) * q - p.arc * 4 * q * (1 - q)];
}

function heading(p: Projectile, k: number): number {
  if (p.kind === 'ballista') return p.vx || p.vy ? Math.atan2(p.vy, p.vx) : p.angle;
  if (p.kind === 'star' || p.kind === 'stormarrow') return Math.atan2(p.ty - p.sy, p.tx - p.sx);
  const dx = p.tx - p.sx;
  const dy = p.ty - p.sy - p.arc * 4 * (1 - 2 * k);
  if (Math.abs(dx) + Math.abs(dy) < 0.001) return p.angle;
  return Math.atan2(dy, dx);
}

function shadow(ctx: Ctx, x: number, y: number, size: number, z: number): void {
  const f = 1 / (1 + Math.max(0, z) / 50);
  blit(ctx, 'fx:shadow', 0, x, y, size * (0.55 + 0.45 * f), 0.3 + 0.6 * f);
}

const isFrostBolt = (p: Projectile) => !!p.hit.freeze || !!p.hit.effects?.some((f) => f.kind === 'slow');
/** Frostling snowballs share the 'spit' kind; they hit much softer than lurker venom. */
const isSnowball = (p: Projectile) => p.kind === 'snowball';

// Splat fx carry no colour; remember where recent spit shots were headed.
const recentSpit: { x: number; y: number; snow: boolean }[] = [];
function rememberSpit(p: Projectile): void {
  for (const r of recentSpit) {
    if (Math.abs(r.x - p.tx) < 3 && Math.abs(r.y - p.ty) < 3) {
      r.x = p.tx;
      r.y = p.ty;
      r.snow = isSnowball(p);
      return;
    }
  }
  recentSpit.push({ x: p.tx, y: p.ty, snow: isSnowball(p) });
  if (recentSpit.length > 24) recentSpit.shift();
}
function splatIsSnow(x: number, y: number): boolean {
  let best = 400;
  let snow = false;
  for (const r of recentSpit) {
    const d = (r.x - x) ** 2 + (r.y - y) ** 2;
    if (d < best) {
      best = d;
      snow = r.snow;
    }
  }
  return snow;
}

export function drawProjectile(ctx: CanvasRenderingContext2D, p: Projectile, time: number): void {
  begin(ctx);
  if (p.delay > 0) {
    // Starfall: telegraph where each star will land.
    if (p.kind === 'star' && p.delay < 0.6) starMarker(ctx, p, 0, (0.6 - p.delay) / 0.6, time);
    end(ctx);
    return;
  }
  const k = clamp01(p.t / Math.max(0.001, p.dur));
  const x = p.x;
  const y = p.y - p.z;
  const ang = heading(p, k);
  const anim = Math.floor(time * 14 + p.id * 0.7);
  switch (p.kind) {
    case 'arrow': {
      const fx = p.hit.effects;
      const v = !fx ? 0 : fx.some((f) => f.kind === 'mark') ? 3 : fx.some((f) => f.kind === 'bleed') ? 1 : fx.some((f) => f.kind === 'poison') ? 2 : 0;
      blitR(ctx, 'proj:arrow', v, x, y, ang);
      break;
    }
    case 'stormarrow': {
      blit(ctx, 'fx:shadow', 0, p.tx, p.ty, 0.25 + 0.3 * k, 0.25 + 0.5 * k);
      blitR(ctx, 'proj:stormarrow', 0, x, y, ang);
      break;
    }
    case 'bolt': {
      const v = p.hit.raise ? 2 : isFrostBolt(p) ? 1 : 0;
      const col = v === 2 ? C.necro : v === 1 ? C.frost : C.arcane;
      const big = p.splash > 0 ? 1.2 : 1;
      for (let i = 1; i <= 3; i++) {
        const [tx, ty] = posAt(p, k - i * 0.05);
        glowAt(ctx, tx, ty, (7 - i * 1.5) * big, col, 0.55 - i * 0.13);
      }
      blitR(ctx, 'proj:bolt', v * 4 + (anim % 4), x, y, ang, big);
      break;
    }
    case 'shell': {
      shadow(ctx, p.x, p.y, 0.55, p.z);
      const smoke = puffKey('smoke');
      for (let i = 3; i >= 1; i--) {
        const [tx, ty] = posAt(p, k - i * 0.035);
        blit(ctx, smoke, (p.id + i) % 4, tx, ty, 0.14 + i * 0.06, (0.55 - i * 0.14) * Math.min(1, k * 8));
      }
      blitR(ctx, 'proj:shell', anim % 3, x, y, time * 5 + p.id);
      break;
    }
    case 'bomblet': {
      shadow(ctx, p.x, p.y, 0.35, p.z);
      blitR(ctx, 'proj:bomblet', anim % 2, x, y, time * 12 + p.id);
      break;
    }
    case 'tar': {
      shadow(ctx, p.x, p.y, 0.6, p.z);
      for (let i = 1; i <= 2; i++) {
        const [tx, ty] = posAt(p, k - i * 0.04);
        blit(ctx, 'fx:splat', 2, tx, ty, 0.22 - i * 0.05, 0.9);
      }
      const fire = (p.hit.tar?.fire ?? 0) > 0;
      if (fire) blitR(ctx, 'fx:flame', anim % 6, x - Math.cos(ang) * 2, y - Math.sin(ang) * 2, ang - Math.PI / 2 + Math.PI, 0.55);
      blitR(ctx, 'proj:tar', Math.floor(time * 8 + p.id) % 4, x, y, ang * 0.25);
      if (fire) blit(ctx, 'fx:ember', 0, x, y - 4, 1.2, 0.9);
      break;
    }
    case 'ballista':
      blitR(ctx, 'proj:ballista', 0, x, y, ang);
      break;
    case 'harpoon': {
      const tx = x - Math.cos(ang) * 19;
      const ty = y - Math.sin(ang) * 19;
      const mx = (tx + p.sx) / 2;
      const my = (ty + p.sy) / 2 + 6 + Math.hypot(tx - p.sx, ty - p.sy) * 0.06;
      alpha(ctx, 1);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.sx, p.sy);
      ctx.quadraticCurveTo(mx, my, tx, ty);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = '#d9b26a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      blitR(ctx, 'proj:harpoon', 0, x, y, ang);
      break;
    }
    case 'deadeye': {
      const L = Math.min(120, Math.hypot(x - p.sx, y - p.sy));
      const bx = x - Math.cos(ang) * L;
      const by = y - Math.sin(ang) * L;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(x, y);
      ctx.globalCompositeOperation = 'lighter';
      alpha(ctx, 0.4);
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
      alpha(ctx, 0.85);
      ctx.strokeStyle = '#fff1a6';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      blitR(ctx, 'proj:deadeye', anim % 2, x, y, ang);
      break;
    }
    case 'star': {
      starMarker(ctx, p, k, 1, time);
      blitR(ctx, 'proj:startrail', anim % 4, x, y, ang, 1.1);
      blitR(ctx, 'proj:star', 0, x, y, time * 7 + p.id);
      break;
    }
    case 'spit':
    case 'snowball': {
      shadow(ctx, p.x, p.y + 10, 0.35, p.z + 10);
      rememberSpit(p);
      if (isSnowball(p)) blitR(ctx, 'proj:snowball', 0, x, y, ang);
      else blitR(ctx, 'proj:spit', anim % 3, x, y, ang);
      break;
    }
    case 'hex': {
      for (let i = 1; i <= 2; i++) {
        const [tx, ty] = posAt(p, k - i * 0.06);
        glowAt(ctx, tx, ty, 7 - i * 2, C.hex, 0.5 - i * 0.15);
      }
      blitR(ctx, 'proj:hex', anim % 4, x, y, ang);
      break;
    }
    case 'firebolt': {
      for (let i = 1; i <= 3; i++) {
        const [tx, ty] = posAt(p, k - i * 0.05);
        blit(ctx, 'fx:ember', 0, tx + Math.sin(time * 20 + i * 2) * 2, ty + Math.cos(time * 17 + i) * 2, 1.3 - i * 0.25, 0.9 - i * 0.2);
      }
      blitR(ctx, 'proj:firebolt', anim % 4, x, y, ang, p.splash > 0 ? 1.15 : 1);
      break;
    }
    default:
      blitR(ctx, 'proj:arrow', 0, x, y, ang);
  }
  end(ctx);
}

/** Starfall landing marker: a burning ring and a growing shadow at the target. */
function starMarker(ctx: Ctx, p: Projectile, k: number, intro: number, time: number): void {
  const r = Math.max(18, p.splash * 0.55);
  const a = clamp01(intro);
  blit(ctx, 'fx:shadow', 0, p.tx, p.ty, (r / 16) * (0.35 + 0.65 * k), (0.25 + 0.55 * k) * a);
  const pulse = 1 + 0.05 * Math.sin(time * 18);
  inkRing(ctx, p.tx, p.ty, r * (1.15 - 0.35 * k) * pulse, r * (1.15 - 0.35 * k) * GY * pulse, '#ff9a3a', (0.35 + 0.5 * k) * a, 1.8);
}

// ------------------------------------------------------------ above-ground FX

type FxFn = (ctx: Ctx, f: Fx, k: number, time: number) => void;

function blast(ctx: Ctx, f: Fx, k: number, r: number, big: boolean): void {
  const { x, y, seed } = f;
  // Scorch + shock ring on the ground.
  blit(ctx, 'fx:scorch', seed % 2, x, y, (r / 46) * 0.8, 0.85 * (1 - ramp(k, 0.55, 1)), (r / 46) * 0.8 * 1.1);
  const rk = easeOut(ramp(k, 0, 0.5));
  if (k < 0.55) inkRing(ctx, x, y, r * (0.3 + 0.85 * rk), r * (0.3 + 0.85 * rk) * GY, '#fff2c8', 1 - rk, 1 + 3.5 * (1 - rk));
  const cy = y - r * 0.3;
  if (k < 0.2) addGlow(ctx, x, cy, r * (0.9 + k * 2.5), '#ffcf5a', 1 - k / 0.2);
  if (k < 0.16) blitR(ctx, 'fx:impact', seed % 2, x, cy, seed, (r / 15) * (0.55 + 2.2 * k), 1 - ramp(k, 0.08, 0.16));
  // Fireball lobes: white-hot, then yellow, orange, and finally rising soot.
  const n = big ? 7 : 4;
  const grow = easeOut(ramp(k, 0, 0.4));
  for (let i = 0; i < n; i++) {
    const h = hash(seed, i);
    const ang = ((i + h * 0.8) / n) * TAU;
    const d = r * (0.1 + 0.3 * grow) * (0.7 + 0.5 * hash(seed, i + 9));
    const age = k + h * 0.1;
    const tone = age < 0.12 ? 0 : age < 0.3 ? 1 : age < 0.52 ? 2 : 3;
    const rise = r * 0.6 * easeIn(ramp(k, 0.3, 1)) * (0.6 + 0.6 * hash(seed, i + 3));
    const size = r * (0.2 + 0.2 * grow) * (0.8 + 0.4 * h) * (1 + ramp(k, 0.45, 1) * 0.25) * (tone === 3 ? 1 - ramp(k, 0.55, 1) * 0.45 : 1);
    const a = tone === 3 ? 0.6 * (1 - ramp(k, 0.55, 0.95)) : 1;
    if (tone === 3) blitR(ctx, SMOKE, (seed + i) % 4, x + Math.cos(ang) * d * 1.3, cy + Math.sin(ang) * d * 0.7 - rise, ang, size / 14, a);
    else blitR(ctx, BLOB, tone + 4 * (i % 2), x + Math.cos(ang) * d, cy + Math.sin(ang) * d * 0.7 - rise, ang, size / 14, a);
  }
  if (k < 0.34) blit(ctx, BLOB, k < 0.14 ? 0 : 1, x, cy, ((r * 0.34) / 14) * (0.6 + k * 2), 1);
  debris(ctx, 'fx:rock', big ? [0, 1, 2, 3, 0, 2] : [0, 2, 1], x, y, big ? 6 : 3, seed, k, r * 1.2, r * 0.9, big ? 1 : 0.75);
  burst(ctx, 'fx:ember', 1, x, cy, big ? 7 : 4, seed + 5, k, r * 1.1, 1.3);
}

function impact(ctx: Ctx, f: Fx, k: number, scale: number): void {
  const pop = backOut(Math.min(1, k * 2.6), 2.4);
  const s = scale * (0.4 + 0.6 * pop) * (1 - ramp(k, 0.6, 1) * 0.4);
  blitR(ctx, 'fx:impact', f.seed % 2, f.x, f.y, (f.seed % 7) * 0.3, s, 1 - ramp(k, 0.55, 1));
}

const FX: Record<string, FxFn> = {
  hit(ctx, f, k) {
    impact(ctx, f, k, 0.82);
    burst(ctx, 'fx:spark:white', 1, f.x, f.y, 3, f.seed, k, 16, 0.5);
  },
  slash(ctx, f, k) {
    const face = (f.a ?? 1) < 0 ? -1 : 1;
    const sweep = lerp(-0.9, 0.45, easeOut(k));
    const a = 1 - ramp(k, 0.45, 1);
    alpha(ctx, a);
    ctx.save();
    ctx.translate(f.x + face * 3, f.y);
    ctx.scale(face, 1);
    ctx.rotate(sweep);
    blit(ctx, 'fx:slash', 0, 0, 0, 0.75 + 0.2 * easeOut(k), a);
    ctx.restore();
    if (k < 0.5) blit(ctx, 'fx:spark:white', 0, f.x + face * 6, f.y, 0.6 * (1 - k * 2), 1);
  },
  brace(ctx, f, k) {
    const pop = backOut(Math.min(1, k * 2.4), 2.2);
    blitR(ctx, 'fx:clash', 0, f.x, f.y, 0.2 + k * 0.5, 0.5 + 0.55 * pop, 1 - ramp(k, 0.5, 1));
    inkRing(ctx, f.x, f.y, 6 + 22 * easeOut(k), 6 + 22 * easeOut(k), '#dff2ff', 1 - k, 2.4 * (1 - k) + 0.6);
  },
  gore(ctx, f, k) {
    impact(ctx, f, k, 0.95);
    puffRing(ctx, 'dust', f.x, f.y + 8, 5, f.seed, k, 6, 30, 0.45, 0.5, 1 - ramp(k, 0.4, 1), 4);
    debris(ctx, 'fx:rock', [2, 0, 2], f.x, f.y + 8, 3, f.seed, k, 32, 18, 0.8);
  },
  whirl(ctx, f, k) {
    const rot = easeOut(k) * TAU * 1.6;
    const a = 1 - ramp(k, 0.55, 1);
    const rx = 24 + 6 * k;
    const ry = rx * 0.42;
    ctx.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      const a0 = rot + i * Math.PI;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + 4, rx, ry, 0, a0, a0 + 2.1);
      alpha(ctx, a * 0.6);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.stroke();
      alpha(ctx, a);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#bfe2ff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + 4, rx - 4, ry - 2, 0, a0 + 0.3, a0 + 1.8);
      ctx.stroke();
      const ex = f.x + Math.cos(a0 + 2.1) * rx;
      const ey = f.y + 4 + Math.sin(a0 + 2.1) * ry;
      blit(ctx, 'fx:spark:white', 0, ex, ey, 0.5, a);
    }
    puffRing(ctx, 'dust', f.x, f.y + 14, 4, f.seed, k, 10, 26, 0.4, 0.38, a * 0.8, 3);
  },
  stars(ctx, f, k, time) {
    if (k < 0.25) blit(ctx, 'fx:spark:gold', 0, f.x, f.y, 1.1 * (1 - k * 4) + 0.3, 1 - k * 4);
    const pop = backOut(Math.min(1, k * 4), 2);
    const a = 1 - ramp(k, 0.7, 1);
    for (let i = 0; i < 3; i++) {
      const ang = time * 6 + (i * TAU) / 3 + f.seed;
      const depth = Math.sin(ang);
      blitR(ctx, 'fx:star5', 0, f.x + Math.cos(ang) * 12, f.y + depth * 4, ang * 0.5, pop * (0.8 + 0.22 * depth), a);
    }
  },
  dodge(ctx, f, k) {
    const a = 1 - ramp(k, 0.5, 1);
    const off = easeOut(k) * 10;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const yy = f.y + 6 + i * 6;
      const x0 = f.x - 14 - off - i * 2;
      ctx.beginPath();
      ctx.moveTo(x0, yy);
      ctx.quadraticCurveTo(x0 + 9, yy - 3, x0 + 18 - i * 3, yy - 1);
      alpha(ctx, a * 0.5);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.stroke();
      alpha(ctx, a);
      ctx.strokeStyle = '#fff6dc';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    label(ctx, 'dodge!', f.x + 4, f.y - 4 - easeOut(k) * 10, 9, '#fff6dc', a, 0.7 + 0.3 * backOut(Math.min(1, k * 4)));
  },
  coin(ctx, f, k, time) {
    const rise = 18 * easeOut3(k);
    const pop = backOut(Math.min(1, k * 3.5), 2.2);
    const a = 1 - ramp(k, 0.65, 1);
    const text = f.text ?? '';
    const w = text.length * 6.6;
    const cx = f.x - w / 2 - 2;
    const cy = f.y - rise;
    blit(ctx, 'fx:coin', Math.floor(time * 16 + f.seed) % 6, cx, cy, 1.05 * pop, a);
    if (k < 0.3) blit(ctx, 'fx:spark:gold', 0, cx - 3, cy - 4, 0.6 * (1 - k / 0.3), 1);
    label(ctx, text, f.x + 6, cy, 12, '#ffd84a', a, pop);
  },
  bonus(ctx, f, k, time) {
    const pop = backOut(Math.min(1, k * 3), 2.2);
    const a = 1 - ramp(k, 0.7, 1);
    const y = f.y - 14 * easeOut(k);
    const text = f.text ?? '';
    const w = text.length * 12;
    for (let i = 0; i < 5; i++) {
      const ph = frac(time * 1.3 + i / 5);
      blit(ctx, 'fx:spark:gold', 0, f.x + (hash(f.seed, i) - 0.5) * (w + 50), y + (hash(f.seed, i + 5) - 0.5) * 30, 0.4 + 0.6 * Math.sin(ph * Math.PI), a);
    }
    blit(ctx, 'fx:coin', Math.floor(time * 12) % 6, f.x - w / 2 - 10, y, 1.7 * pop, a);
    label(ctx, text, f.x + 6, y, 22, '#ffd84a', a, pop);
  },
  explosion(ctx, f, k) {
    blast(ctx, f, k, f.r || 55, true);
  },
  boom(ctx, f, k) {
    blast(ctx, f, k, f.r || 26, false);
  },
  firebreath(ctx, f, k, time) {
    const face = (f.a ?? 1) < 0 ? -1 : 1;
    const r = f.r || 90;
    // Breathed from Pyrrhax's snout (scale 1.6 art) down onto the ground ahead.
    const ang = face > 0 ? 0.62 : Math.PI - 0.62;
    const ox = f.x + face * 84;
    const oy = f.y - 88;
    // Ground catches fire along the cone.
    const ga = inOut(k, 0.25, 0.4);
    for (let i = 0; i < 5; i++) {
      const d = r * 1.15 + i * 16;
      blit(ctx, 'fx:flame', Math.floor(time * 12 + i * 2) % 6, f.x + face * d, f.y + (hash(f.seed, i) - 0.5) * 22, 0.55 + 0.2 * hash(f.seed, i + 5), ga * ramp(k, 0.1 + i * 0.04, 0.3 + i * 0.04));
    }
    flameJet(ctx, ox, oy, ang, r * 1.3, 0.42, k, time, f.seed, 20);
  },
  firehit(ctx, f, k, time) {
    const big = f.r ? Math.min(2, 1 + f.r / 60) : 1;
    glowAt(ctx, f.x, f.y, 16 * big * (1 - k * 0.5), C.fire, 0.8 * (1 - k));
    const a = 1 - ramp(k, 0.5, 1);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * TAU + f.seed + 0.4;
      const d = 6 * big * easeOut(k);
      blitR(ctx, 'fx:flame', Math.floor(time * 14 + i) % 6, f.x + Math.cos(ang) * d, f.y + Math.sin(ang) * d, ang + Math.PI / 2, 0.45 * big * backOut(Math.min(1, k * 3)), a);
    }
    blit(ctx, BLOB, k < 0.3 ? 0 : 1, f.x, f.y, 0.6 * big * (1 - k), a);
    burst(ctx, 'fx:ember', 1, f.x, f.y, 5, f.seed, k, 22 * big, 1.2);
  },
  frosthit(ctx, f, k) {
    const big = f.r ? Math.min(2, 1 + f.r / 60) : 1;
    glowAt(ctx, f.x, f.y, 15 * big, C.frost, 0.75 * (1 - k));
    inkRing(ctx, f.x, f.y, (5 + 13 * easeOut(k)) * big, (5 + 13 * easeOut(k)) * big, '#dff8ff', 1 - k, 2.2 * (1 - k) + 0.4);
    burst(ctx, 'fx:shard', 3, f.x, f.y, 6, f.seed, k, 20 * big, 1.25, 0.8, 2);
    blit(ctx, 'fx:spark:cyan', 0, f.x, f.y, (0.7 + 0.5 * backOut(Math.min(1, k * 3))) * big, 1 - ramp(k, 0.4, 1));
    burst(ctx, 'fx:flake', 1, f.x, f.y, 3, f.seed + 3, k, 14 * big, 0.8);
  },
  magichit(ctx, f, k) {
    const r = f.r ? Math.max(16, f.r * 0.8) : 15;
    inkRing(ctx, f.x, f.y, 4 + r * easeOut(k), (4 + r * easeOut(k)) * (f.r ? GY : 1), '#c9a8ff', 1 - k, 2.6 * (1 - k) + 0.4);
    blit(ctx, 'fx:spark:violet', 0, f.x, f.y, 0.85 + 0.7 * backOut(Math.min(1, k * 3)), 1 - ramp(k, 0.4, 1));
    burst(ctx, 'fx:spark:violet', 1, f.x, f.y, 4, f.seed, k, 18, 0.4);
  },
  necrohit(ctx, f, k) {
    inkRing(ctx, f.x, f.y, 4 + 14 * easeOut(k), 4 + 14 * easeOut(k), '#9fe6a5', 1 - k, 2.4 * (1 - k) + 0.4);
    blit(ctx, 'fx:skull', 0, f.x, f.y - 10 * easeOut(k), 0.55 + 0.35 * backOut(Math.min(1, k * 3)), 1 - ramp(k, 0.5, 1));
    burst(ctx, 'fx:spark:green', 1, f.x, f.y, 4, f.seed, k, 16, 0.45);
  },
  arcane(ctx, f, k, time) {
    if (!f.pts || f.pts.length < 4) return;
    const a = 1 - ramp(k, 0.4, 1);
    const path = new Path2D();
    jagged(path, f.pts, f.seed + Math.floor(time * 20), 7, 18, false);
    zapStrokes(ctx, path, '#7a46e0', '#e2d4ff', a, 10, 2.8);
    for (let i = 2; i < f.pts.length; i += 2) blit(ctx, 'fx:spark:violet', 0, f.pts[i], f.pts[i + 1], 0.8, a);
  },
  lightning(ctx, f, k, time) {
    if (!f.pts || f.pts.length < 4) return;
    const tick = Math.floor(time * 30);
    const a = (1 - ramp(k, 0.35, 1)) * (tick % 3 === 0 ? 0.65 : 1);
    const path = new Path2D();
    jagged(path, f.pts, f.seed + tick, 10, 14, true);
    zapStrokes(ctx, path, '#2f6fe0', '#dff4ff', a, 10, 3);
    if (k < 0.3) glowAt(ctx, f.pts[0], f.pts[1], 22, '#7cc4ff', 1 - k / 0.3);
    for (let i = 2; i < f.pts.length; i += 2) {
      glowAt(ctx, f.pts[i], f.pts[i + 1], 16, '#7cc4ff', a * 0.7);
      blitR(ctx, 'fx:spark:blue', 0, f.pts[i], f.pts[i + 1], tick * 0.7, 1.1, a);
    }
  },
  spark(ctx, f, k, time) {
    const a = 1 - ramp(k, 0.3, 1);
    const path = new Path2D();
    const tick = Math.floor(time * 30);
    for (let i = 0; i < 3; i++) {
      const ang = hash(f.seed, i) * TAU;
      const L = 10 + 6 * hash(f.seed, i + 3);
      path.moveTo(f.x, f.y);
      let px = f.x;
      let py = f.y;
      for (let j = 1; j <= 3; j++) {
        const off = (hash(f.seed + tick, i * 5 + j) - 0.5) * 6;
        px = f.x + Math.cos(ang) * (L * j) / 3 - Math.sin(ang) * off;
        py = f.y + Math.sin(ang) * (L * j) / 3 + Math.cos(ang) * off;
        path.lineTo(px, py);
      }
    }
    zapStrokes(ctx, path, '#2f6fe0', '#dff4ff', a, 5, 1.8);
    blit(ctx, 'fx:spark:blue', 0, f.x, f.y, 0.9 * (1 - k * 0.5), a);
  },
  hexbeam(ctx, f, k, time) {
    const x2 = f.x2 ?? f.x;
    const y2 = f.y2 ?? f.y - 40;
    const reach = easeOut(ramp(k, 0, 0.3));
    const a = 1 - ramp(k, 0.7, 1);
    const dx = x2 - f.x;
    const dy = y2 - f.y;
    const L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L;
    const ny = dx / L;
    const n = 16;
    for (let strand = 0; strand < 2; strand++) {
      const path = new Path2D();
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * reach;
        const amp = (strand ? 4 : 6) * Math.sin(t * Math.PI);
        const off = Math.sin(t * 14 + time * (strand ? -14 : 12) + strand * 2) * amp;
        const px = f.x + dx * t + nx * off;
        const py = f.y + dy * t + ny * off;
        if (i) path.lineTo(px, py);
        else path.moveTo(px, py);
      }
      ctx.lineCap = 'round';
      if (!strand) {
        alpha(ctx, a * 0.55);
        ctx.strokeStyle = '#3a1450';
        ctx.lineWidth = 7;
        ctx.stroke(path);
      }
      alpha(ctx, a);
      ctx.strokeStyle = strand ? '#ffd6ff' : '#d04ae8';
      ctx.lineWidth = strand ? 1.2 : 2.8;
      ctx.stroke(path);
    }
    glowAt(ctx, f.x, f.y, 12, C.hex, a);
    for (let i = 0; i < 3; i++) {
      const q = frac(time * 1.8 + i / 3) * reach;
      blit(ctx, 'fx:spark:hex', 0, f.x + dx * q, f.y + dy * q, 0.5, a);
    }
    if (reach > 0.95) {
      const pop = backOut(ramp(k, 0.3, 0.5), 2);
      glowAt(ctx, x2, y2, 22, C.hex, a * 0.8);
      blitR(ctx, 'fx:rune', 0, x2, y2, time * 2.5, 0.9 * pop, a);
    }
  },
  hexpop(ctx, f, k) {
    glowAt(ctx, f.x, f.y, 16, C.hex, 0.8 * (1 - k));
    burst(ctx, puffKey('hex'), 4, f.x, f.y, 4, f.seed, k, 14, 0.42);
    blit(ctx, 'fx:spark:hex', 0, f.x, f.y, 0.6 + 0.6 * backOut(Math.min(1, k * 3)), 1 - ramp(k, 0.4, 1));
  },
  splat(ctx, f, k) {
    const snow = splatIsSnow(f.x, f.y);
    const pop = backOut(Math.min(1, k * 3.2), 2);
    blitR(ctx, 'fx:splat', snow ? 1 : 0, f.x, f.y, f.seed, 0.35 + 0.4 * pop, 1 - ramp(k, 0.5, 1));
    if (snow) burst(ctx, 'fx:flake', 1, f.x, f.y, 4, f.seed, k, 16, 0.75);
    else debris(ctx, 'fx:drop', [1], f.x, f.y, 4, f.seed, k, 18, 10, 0.8);
  },
  levelup(ctx, f, k) {
    const a = inOut(k, 0.12, 0.3);
    const feet = f.y + 30;
    glowAt(ctx, f.x, feet - 30, 20, C.gold, 0.5 * a, 56);
    const rr = 10 + 22 * easeOut(ramp(k, 0, 0.5));
    inkRing(ctx, f.x, feet, rr, rr * 0.42, C.goldLight, a * (1 - ramp(k, 0.3, 0.8)), 2.4);
    for (let i = 0; i < 3; i++) {
      const q = clamp01(k * 1.7 - i * 0.22);
      if (q <= 0 || q >= 1) continue;
      blit(ctx, 'fx:chevron', 0, f.x, feet - 10 - q * 56, 0.95, Math.sin(q * Math.PI));
    }
    riseSparks(ctx, 'fx:spark:gold', f.x, feet, 7, f.seed, k, 18, 70, 0.7, 1);
    const pop = backOut(ramp(k, 0.08, 0.3), 2.2);
    label(ctx, 'LEVEL UP!', f.x, f.y - 22 - 8 * easeOut(k), 11, '#ffd84a', a, pop);
  },
  hawk(ctx, f, k, time) {
    // Pudding dives out of the sky, strikes, and climbs away.
    const r = f.r || 70;
    const { x, y, seed } = f;
    const HIT = 0.42;
    if (k < HIT) {
      const q = k / HIT;
      const e = easeIn(q);
      const hx = lerp(x - 110, x, e);
      const hy = lerp(y - 170, y - 14, e) - Math.sin(q * Math.PI) * 10;
      blit(ctx, 'fx:shadow', 0, lerp(x - 40, x, e), y, 0.6 + 0.9 * e, 0.25 + 0.4 * e);
      inkRing(ctx, x, y, r * (1.05 - 0.25 * e), r * (1.05 - 0.25 * e) * GY, '#ff5a44', 0.35 + 0.5 * e, 2);
      blitR(ctx, 'fx:reticle', 0, x, y - 6, time * 2, 0.9, 0.5 + 0.4 * e);
      const dive = Math.atan2(170 - 14 - 10, 110) * (0.6 + 0.4 * e);
      blitR(ctx, 'fx:hawk', q < 0.5 ? Math.floor(time * 14) % 3 : 2, hx, hy, dive, 1.05);
      if (q > 0.5) for (let i = 1; i <= 2; i++) blitR(ctx, 'fx:hawk', 2, lerp(x - 110, x, easeIn(q - i * 0.06)), lerp(y - 170, y - 14, easeIn(q - i * 0.06)), dive, 1.05, 0.25 / i);
      return;
    }
    const q = (k - HIT) / (1 - HIT);
    // Strike.
    blit(ctx, 'fx:crack', seed % 2, x, y, (r / 35) * 0.6, 1 - ramp(q, 0.4, 1));
    inkRing(ctx, x, y, r * easeOut3(q), r * easeOut3(q) * GY, '#fff2c8', 1 - q, 4 * (1 - q) + 0.5);
    puffRing(ctx, 'dust', x, y, 8, seed, q, r * 0.2, r * 0.85, GY, 0.55, 1 - easeIn(q), 6);
    if (q < 0.45) impact(ctx, f, q * 0.9, 1.2);
    debris(ctx, 'fx:feather', [0], x, y - 12, 7, seed, q, r * 0.7, 34, 1);
    // Climb away.
    const e = easeOut(q);
    blitR(ctx, 'fx:hawk', Math.floor(time * 16) % 3, lerp(x, x + 120, e), lerp(y - 14, y - 150, e), -0.7, 1.05, 1 - ramp(q, 0.6, 1));
  },
  pillar(ctx, f, k, time) {
    const r = f.r || 50;
    const { x, y } = f;
    const warn = 1 - ramp(k, 0.1, 0.25);
    const grow = easeOut(ramp(k, 0.06, 0.28));
    const a = 1 - ramp(k, 0.72, 1);
    blit(ctx, 'fx:scorch', f.seed % 2, x, y, (r / 46) * 0.9 * (0.5 + 0.5 * grow), a * 0.9);
    blit(ctx, 'fx:heat', 0, x, y, (r / 32) * 1.3, Math.max(warn * 0.8, a * 0.9));
    if (k < 0.12) inkRing(ctx, x, y, r * 0.8, r * 0.8 * GY, '#ff9a3a', k / 0.12, 2);
    if (grow <= 0) return;
    const H = 125 * grow;
    const ringFlames = (front: boolean) => {
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * TAU + f.seed;
        if (Math.sin(ang) > 0 !== front) continue;
        blit(ctx, 'fx:flame', Math.floor(time * 13 + i * 2) % 6, x + Math.cos(ang) * r * 0.7 * grow, y + Math.sin(ang) * r * 0.7 * GY * grow, 0.8 * grow * (0.85 + 0.15 * Math.sin(time * 9 + i)), a);
      }
    };
    ringFlames(false);
    for (let j = 8; j >= 0; j--) {
      const hy = j / 8;
      const w = (1.75 - hy * 0.85) * (r / 50);
      const jit = Math.sin(time * 11 + j * 1.3) * 3 * (0.4 + hy) + (j % 2 ? 1 : -1) * (2 + hy * 3);
      blit(ctx, 'fx:flame', Math.floor(time * 14 + j * 1.9) % 6, x + jit, y + 6 - hy * H, w * (j % 3 === 1 ? 0.85 : 1), a * (1 - hy * 0.25));
    }
    // Rolling fireballs climbing the column.
    for (let i = 0; i < 3; i++) {
      const q = frac(time * 1.4 + i / 3 + f.seed * 0.01);
      blitR(ctx, BLOB, q < 0.45 ? 1 : 2, x + Math.sin(time * 7 + i * 2) * 6, y - 14 - q * H * 0.95, time * 2 + i, (r / 50) * (0.95 - 0.45 * q) * grow, a * (1 - q * 0.8));
    }
    blit(ctx, BLOB, 0, x, y - 12, 0.9 * grow, a);
    addGlow(ctx, x, y - H * 0.4, r * 0.9, '#ff9a3a', a * 0.6, H * 0.6);
    ringFlames(true);
    embers(ctx, x, y - 10, 8, f.seed, time, r * 0.9, H + 30, a, 1.4);
  },
  raise(ctx, f, k) {
    const { x, y, seed } = f;
    glowAt(ctx, x, y - 2, 22, C.necro, 0.7 * inOut(k, 0.15, 0.5), 9);
    puffRing(ctx, 'dust', x, y, 4, seed, k, 4, 18, 0.45, 0.45, 1 - ramp(k, 0.35, 1), 4);
    debris(ctx, 'fx:rock', [2, 2, 0], x, y, 5, seed, k, 22, 22, 0.75);
    burst(ctx, puffKey('necro'), 4, x, y - 14, 3, seed + 1, k, 10, 0.3, 1.4);
    blit(ctx, 'fx:skull', 0, x, y - 12 - 22 * easeOut(k), 0.5 + 0.3 * backOut(Math.min(1, k * 3)), inOut(k, 0.1, 0.5) * 0.85);
  },
  reassemble(ctx, f, k, time) {
    const { x, y, seed } = f;
    const pull = easeIn(ramp(k, 0.25, 0.85));
    const end1 = 1 - ramp(k, 0.85, 1);
    glowAt(ctx, x, y - 6, 12 + 16 * pull, '#7ee0c0', (0.25 + 0.55 * pull) * end1, (12 + 16 * pull) * 0.6);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * TAU + hash(seed, i) * 0.6;
      const d = 14 + 10 * hash(seed, i + 6);
      const twitch = k < 0.25 ? Math.sin(time * 40 + i * 3) * 0.8 * ramp(k, 0.08, 0.25) : 0;
      const sx = x + Math.cos(ang) * d + twitch;
      const sy = y + Math.sin(ang) * d * 0.4;
      const tx = x + (i % 3 - 1) * 3;
      const ty = y - 10 - (i % 3) * 4;
      const px = lerp(sx, tx, pull);
      const py = lerp(sy, ty, pull) - Math.sin(pull * Math.PI) * 14;
      blitR(ctx, 'fx:bone', i % 3, px, py, hash(seed, i + 12) * TAU + pull * (6 + i), 0.75, end1);
    }
    if (k > 0.8) blit(ctx, 'fx:spark:green', 0, x, y - 14, 1.6 * Math.sin(ramp(k, 0.8, 1) * Math.PI), 1);
  },
  respawn(ctx, f, k) {
    const a = inOut(k, 0.12, 0.45);
    glowAt(ctx, f.x, f.y - 34, 18, '#9fd4ff', 0.65 * a, 52);
    const rr = 8 + 22 * easeOut(k);
    inkRing(ctx, f.x, f.y, rr, rr * 0.42, '#dff2ff', 1 - k, 2.4 * (1 - k) + 0.5);
    riseSparks(ctx, 'fx:spark:blue', f.x, f.y, 7, f.seed, k, 16, 60, 0.75, 1);
    if (k < 0.3) addGlow(ctx, f.x, f.y - 18, 26, '#bfe6ff', 1 - k / 0.3);
  },
  summon(ctx, f, k) {
    const open = Math.sin(clamp01(k / 0.85) * Math.PI);
    const rr = 18 * Math.sqrt(open);
    alpha(ctx, 0.7 * open);
    ctx.fillStyle = '#24102e';
    ctx.beginPath();
    ctx.ellipse(f.x, f.y, Math.max(0.5, rr), Math.max(0.5, rr * 0.42), 0, 0, TAU);
    ctx.fill();
    ellipseStroke(ctx, f.x, f.y, rr, rr * 0.42, '#c070f0', open, 2);
    burst(ctx, puffKey('dark'), 4, f.x, f.y - 8, 5, f.seed, k, 18, 0.5, 0.7);
    riseSparks(ctx, 'fx:spark:hex', f.x, f.y, 4, f.seed, k, 12, 30, 0.6, 1);
  },
  sunflare(ctx, f, k) {
    const r = f.r || 60;
    const a = 1 - easeIn(k);
    addGlow(ctx, f.x, f.y, r * (0.5 + 0.6 * easeOut(k)), '#ffd36a', a * 0.75);
    const path = new Path2D();
    const rot = k * 0.7 + f.seed;
    const len = r * (0.35 + 0.95 * easeOut3(k));
    for (let i = 0; i < 12; i++) {
      const ang = rot + (i / 12) * TAU;
      const L = len * (i % 2 ? 0.65 : 1);
      const w = 0.11;
      path.moveTo(f.x + Math.cos(ang - w) * 8, f.y + Math.sin(ang - w) * 8);
      path.lineTo(f.x + Math.cos(ang) * L, f.y + Math.sin(ang) * L);
      path.lineTo(f.x + Math.cos(ang + w) * 8, f.y + Math.sin(ang + w) * 8);
      path.closePath();
    }
    alpha(ctx, a * 0.95);
    ctx.fillStyle = '#fff3b0';
    ctx.fill(path);
    ctx.strokeStyle = '#e8a030';
    ctx.lineWidth = 1.2;
    ctx.stroke(path);
    inkRing(ctx, f.x, f.y, r * easeOut(k), r * easeOut(k), C.gold, a, 3.5 * a + 0.5);
    blit(ctx, BLOB, 0, f.x, f.y, 0.9 * (1 - k), 1 - ramp(k, 0.3, 0.7));
    burst(ctx, 'fx:spark:gold', 1, f.x, f.y, 6, f.seed, k, r * 0.9, 0.7, 1);
  },
  unmake(ctx, f, k) {
    const { x, y, seed } = f;
    if (k < 0.35) {
      // Implode: a hole in the world sucks in light.
      const q = k / 0.35;
      const rr = 4 + 11 * easeOut(q);
      glowAt(ctx, x, y, rr * 2.2, '#b25af0', 0.6 * q);
      alpha(ctx, 1);
      ctx.fillStyle = '#14061e';
      ctx.beginPath();
      ctx.arc(x, y, rr, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#f08af8';
      ctx.lineWidth = 2;
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const ang = hash(seed, i) * TAU + q * 2;
        const d = 30 * (1 - easeIn(q)) + rr;
        blitR(ctx, 'fx:spark:violet', 0, x + Math.cos(ang) * d, y + Math.sin(ang) * d, ang, 0.45, q);
      }
      return;
    }
    // Pop: rings and reality shards (triangles and squares) flying out.
    const q = (k - 0.35) / 0.65;
    if (q < 0.25) addGlow(ctx, x, y, 34, '#f0c0ff', 1 - q / 0.25);
    const core = 14 * (1 - q * 4);
    if (core > 0) {
      alpha(ctx, 1);
      ctx.fillStyle = '#14061e';
      ctx.beginPath();
      ctx.arc(x, y, core, 0, TAU);
      ctx.fill();
    }
    inkRing(ctx, x, y, 8 + 34 * easeOut(q), 8 + 34 * easeOut(q), '#ffe0ff', 1 - q, 4 * (1 - q) + 0.5);
    ellipseStroke(ctx, x, y, 4 + 22 * easeOut(q), 4 + 22 * easeOut(q), '#b25af0', 1 - q, 2.5 * (1 - q) + 0.5);
    const shards = new Path2D();
    const lit = new Path2D();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * TAU + hash(seed, i) * 0.5;
      const d = (12 + 30 * hash(seed, i + 3)) * easeOut(q) + 6;
      const cx = x + Math.cos(ang) * d;
      const cy = y + Math.sin(ang) * d - q * q * 8;
      const s = (2.5 + 2.5 * hash(seed, i + 7)) * (1 - q * 0.6);
      const rot = ang + q * (5 + i);
      const tgt = i % 3 === 0 ? lit : shards;
      const sides = i % 2 ? 4 : 3;
      for (let j = 0; j < sides; j++) {
        const t = rot + (j / sides) * TAU;
        const px = cx + Math.cos(t) * s;
        const py = cy + Math.sin(t) * s;
        if (j) tgt.lineTo(px, py);
        else tgt.moveTo(px, py);
      }
      tgt.closePath();
    }
    alpha(ctx, 1 - ramp(q, 0.5, 1));
    ctx.fillStyle = '#9a3ae0';
    ctx.fill(shards);
    ctx.fillStyle = '#ffe0ff';
    ctx.fill(lit);
    ctx.strokeStyle = '#2a0a3a';
    ctx.lineWidth = 1;
    ctx.stroke(shards);
    ctx.stroke(lit);
  },
  upgrade(ctx, f, k) {
    const { x, y, seed } = f;
    const a = inOut(k, 0.12, 0.4);
    glowAt(ctx, x, y - 50, 30, C.gold, 0.35 * a, 64);
    const rr = 30 + 22 * easeOut(k);
    inkRing(ctx, x, y, rr, rr * 0.42, C.goldLight, 1 - k, 3 * (1 - k) + 0.6);
    riseSparks(ctx, 'fx:spark:gold', x, y - 6, 10, seed, k, 34, 105, 0.8, 1);
    for (let i = 0; i < 3; i++) {
      const q = clamp01(k * 1.6 - i * 0.2);
      if (q <= 0 || q >= 1) continue;
      blit(ctx, 'fx:chevron', 0, x, y - 50 - q * 60, 1.1, Math.sin(q * Math.PI));
    }
    if (k > 0.25 && k < 0.6) blitR(ctx, 'fx:spark:white', 0, x, y - 104, k * 4, 1.6 * Math.sin(ramp(k, 0.25, 0.6) * Math.PI), 1);
  },
  build(ctx, f, k) {
    puffRing(ctx, 'dust', f.x, f.y + 2, 9, f.seed, k, 26, 44, 0.42, 0.55, 1 - easeIn(k), 8);
    debris(ctx, 'fx:rock', [3, 0, 3, 1], f.x, f.y - 4, 4, f.seed, k, 40, 34, 0.9);
  },
  sell(ctx, f, k, time) {
    puffRing(ctx, 'dust', f.x, f.y + 2, 7, f.seed, k, 14, 38, 0.42, 0.5, 1 - easeIn(k), 10);
    const a = 1 - ramp(k, 0.75, 1);
    for (let i = 0; i < 7; i++) {
      const h = hash(f.seed, i + 40);
      const t = clamp01(k * 1.25 - h * 0.15);
      const vx = (i / 6 - 0.5) * 70 + (h - 0.5) * 16;
      const up = 48 + 26 * hash(f.seed, i + 60);
      const px = f.x + vx * t;
      const py = f.y - 26 - up * 4 * t * (1 - t) + t * 24;
      blit(ctx, 'fx:coin', Math.floor(time * 16 + i * 2) % 6, px, py, 1.05, a);
    }
    if (k < 0.3) blit(ctx, 'fx:spark:gold', 0, f.x, f.y - 30, 1.4 * (1 - k / 0.3), 1);
  },
};

function genericFx(ctx: Ctx, f: Fx, k: number): void {
  const r = f.r ? Math.min(40, f.r * 0.5) : 12;
  burst(ctx, puffKey('smoke'), 4, f.x, f.y, 4, f.seed, k, r, 0.4 * (r / 12));
  blit(ctx, 'fx:spark:white', 0, f.x, f.y, 0.5 + 0.5 * backOut(Math.min(1, k * 3)), 1 - ramp(k, 0.4, 1));
}

export function drawFx(ctx: CanvasRenderingContext2D, f: Fx, time: number): void {
  begin(ctx);
  const k = clamp01(f.t / Math.max(0.001, f.dur));
  const fn = FX[f.kind] ?? GROUND[f.kind];
  if (fn) fn(ctx, f, k, time);
  else genericFx(ctx, f, k);
  end(ctx);
}

// ------------------------------------------------------------ ground FX

const GROUND: Record<string, FxFn> = {
  shockwave(ctx, f, k) {
    const r = f.r || 60;
    const { x, y, seed } = f;
    blit(ctx, 'fx:crack', seed % 2, x, y, (r / 35) * 0.75, 1 - ramp(k, 0.5, 1));
    const e = easeOut3(k);
    const rr = r * (0.2 + 0.85 * e);
    inkRing(ctx, x, y, rr, rr * GY, '#f1dcae', 1 - easeIn(k), 5 * (1 - k) + 1);
    ellipseStroke(ctx, x, y, rr * 0.82, rr * 0.82 * GY, '#b08654', (1 - k) * 0.7, 2 * (1 - k) + 0.5);
    puffRing(ctx, 'dust', x, y, 9, seed, k, r * 0.25, r * 1.02, GY, 0.55 * Math.min(1.4, r / 60), 1 - easeIn(k), 6);
    debris(ctx, 'fx:rock', [0, 1, 2], x, y, 5, seed, k, r * 0.8, 22, 0.85);
  },
  healpulse(ctx, f, k) {
    const r = f.r || 80;
    glowAt(ctx, f.x, f.y, r * easeOut(k), '#c8ff8a', 0.5 * (1 - k), r * easeOut(k) * GY);
    for (let i = 0; i < 2; i++) {
      const q = clamp01(k * 1.3 - i * 0.3);
      if (q <= 0 || q >= 1) continue;
      inkRing(ctx, f.x, f.y, r * easeOut(q), r * easeOut(q) * GY, '#b8ff8a', 1 - q, 3.5 * (1 - q) + 0.8);
    }
    for (let i = 0; i < 5; i++) {
      const q = clamp01(k * 1.4 - hash(f.seed, i) * 0.4);
      if (q <= 0 || q >= 1) continue;
      const ang = hash(f.seed, i + 5) * TAU;
      const d = r * 0.6 * Math.sqrt(hash(f.seed, i + 9));
      blit(ctx, 'fx:cross', 0, f.x + Math.cos(ang) * d, f.y + Math.sin(ang) * d * GY - 10 - q * 22, 1.25, Math.sin(q * Math.PI));
    }
  },
  rallycry(ctx, f, k) {
    const r = f.r || 110;
    glowAt(ctx, f.x, f.y, r * easeOut(k), C.gold, 0.35 * (1 - k), r * easeOut(k) * GY);
    for (let i = 0; i < 2; i++) {
      const q = clamp01(k * 1.25 - i * 0.25);
      if (q <= 0 || q >= 1) continue;
      inkRing(ctx, f.x, f.y, r * easeOut3(q), r * easeOut3(q) * GY, C.goldLight, 1 - q, 3.5 * (1 - q) + 0.6);
    }
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * TAU + f.seed;
      const q = clamp01(k * 1.5 - (i % 3) * 0.12);
      if (q <= 0 || q >= 1) continue;
      const d = r * 0.45 * easeOut(q);
      blit(ctx, 'fx:chevron', 0, f.x + Math.cos(ang) * d, f.y + Math.sin(ang) * d * GY - 8 - q * 26, 0.85, Math.sin(q * Math.PI));
    }
  },
  tarsplash(ctx, f, k) {
    const r = f.r || 60;
    const { x, y, seed } = f;
    const pop = backOut(Math.min(1, k * 3), 1.6);
    const s = ((r * 0.7) / 44) * (0.35 + 0.65 * pop);
    blit(ctx, 'fx:tarpool', seed % 3, x, y, s, 1 - ramp(k, 0.55, 1), s * 1.1);
    inkRing(ctx, x, y, r * (0.3 + 0.5 * easeOut(k)), r * (0.3 + 0.5 * easeOut(k)) * GY, '#4a3a32', 1 - k, 3 * (1 - k) + 0.5);
    debris(ctx, 'fx:splat', [2], x, y, 7, seed, k, r * 0.95, 26, 0.45);
  },
  staticring(ctx, f, k, time) {
    const r = f.r || 120;
    const rr = r * easeOut3(k);
    if (rr < 2) return;
    const a = 1 - easeIn(k);
    const path = new Path2D();
    const tick = Math.floor(time * 30);
    const n = 44;
    for (let i = 0; i <= n; i++) {
      const t = (i / n) * TAU;
      const j = i === n ? 0 : (hash(f.seed + tick, i) - 0.5) * 9;
      const px = f.x + Math.cos(t) * (rr + j);
      const py = f.y + 20 + Math.sin(t) * (rr + j) * GY;
      if (i) path.lineTo(px, py);
      else path.moveTo(px, py);
    }
    zapStrokes(ctx, path, '#2f6fe0', '#dff4ff', a, 7, 1.8);
    if (k < 0.3) glowAt(ctx, f.x, f.y + 20, 30, '#7cc4ff', 0.8 * (1 - k / 0.3), 30 * GY);
  },
  rally(ctx, f, k, time) {
    const drop = ramp(k, 0, 0.28);
    const a = 1 - ramp(k, 0.7, 1);
    if (drop >= 1) {
      const q = ramp(k, 0.28, 1);
      const rr = 8 + 24 * easeOut(q);
      inkRing(ctx, f.x, f.y, rr, rr * 0.45, '#dff2ff', 1 - q, 2.6 * (1 - q) + 0.5);
      ellipseStroke(ctx, f.x, f.y, rr * 0.6, rr * 0.27, C.gold, 1 - q, 1.6);
      puffRing(ctx, 'dust', f.x, f.y, 4, f.seed, q, 4, 14, 0.45, 0.3, 1 - q, 3);
    }
    const yo = -(1 - easeIn(drop)) * 26;
    blit(ctx, 'fx:flag', Math.floor(time * 6) % 2, f.x, f.y + yo, 1.1 * (drop >= 1 ? 1 + 0.15 * Math.sin(ramp(k, 0.28, 0.45) * Math.PI) : 1), a * Math.min(1, drop * 3));
  },
  moveto(ctx, f, k) {
    const a = 1 - ramp(k, 0.65, 1);
    const rr = 4 + 24 * (1 - easeOut(k));
    inkRing(ctx, f.x, f.y, rr, rr * 0.45, C.goldLight, a, 2.2);
    ellipseStroke(ctx, f.x, f.y, 5, 2.3, C.gold, a, 2);
    const tri = new Path2D();
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * TAU + Math.PI / 4;
      const cx = f.x + Math.cos(ang) * (rr + 5);
      const cy = f.y + Math.sin(ang) * (rr + 5) * 0.45;
      const ix = -Math.cos(ang);
      const iy = -Math.sin(ang) * 0.45;
      const L = Math.hypot(ix, iy);
      const ux = ix / L;
      const uy = iy / L;
      tri.moveTo(cx + ux * 4, cy + uy * 4);
      tri.lineTo(cx - uy * 3.4 - ux * 2, cy + ux * 3.4 - uy * 2);
      tri.lineTo(cx + uy * 3.4 - ux * 2, cy - ux * 3.4 - uy * 2);
      tri.closePath();
    }
    alpha(ctx, a);
    ctx.fillStyle = C.gold;
    ctx.fill(tri);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke(tri);
  },
  bannerdrop(ctx, f, k) {
    const r = f.r || 120;
    if (k < 0.25) addGlow(ctx, f.x, f.y - 20, 30, C.gold, 1 - k / 0.25);
    inkRing(ctx, f.x, f.y, r * 0.9 * easeOut3(k), r * 0.9 * easeOut3(k) * ZY, C.goldLight, 1 - k, 3.5 * (1 - k) + 0.5);
    puffRing(ctx, 'dust', f.x, f.y, 8, f.seed, k, 12, 46, 0.45, 0.5, 1 - easeIn(k), 6);
  },
};

export function drawGroundFx(ctx: CanvasRenderingContext2D, f: Fx, time: number): void {
  begin(ctx);
  const k = clamp01(f.t / Math.max(0.001, f.dur));
  const fn = GROUND[f.kind] ?? FX[f.kind];
  if (fn) fn(ctx, f, k, time);
  else genericFx(ctx, f, k);
  end(ctx);
}

// ------------------------------------------------------------ zones

export function drawZone(ctx: CanvasRenderingContext2D, z: Zone, time: number): void {
  begin(ctx);
  const life = z.dur - z.t;
  const a = Math.min(clamp01(life / 0.35), clamp01(z.t / 0.6));
  const { x, y, r } = z;
  switch (z.kind) {
    case 'fire': {
      const grow = 0.6 + 0.4 * easeOut(clamp01(life / 0.4));
      blit(ctx, 'fx:scorch', z.id % 2, x, y, (r / 46) * 1.15, a * 0.9, (r / 46) * 1.15 * 1.2);
      blit(ctx, 'fx:heat', 0, x, y, (r / 32) * 1.15, a * (0.75 + 0.15 * Math.sin(time * 7 + z.id)), (r / 32) * 1.15 * 1.3);
      flameField(ctx, x, y, r * 0.7, r * 0.42, Math.max(4, Math.min(7, Math.round(r / 7))), z.id, time, (r / 34) * 0.55 * grow, a);
      embers(ctx, x, y - 8, 3, z.id, time, r * 1.1, 42, a);
      break;
    }
    case 'wildfire': {
      const grow = 0.5 + 0.5 * easeOut(clamp01(life / 0.6));
      blit(ctx, 'fx:scorch', z.id % 2, x, y, (r / 46) * 1.05, a * 0.95, (r / 46) * 1.05 * ZY * 2.1);
      blit(ctx, 'fx:heat', 0, x, y, (r / 32) * 1.1, a * (0.8 + 0.15 * Math.sin(time * 6 + z.id)), (r / 32) * 1.1 * ZY * 2);
      flameField(ctx, x, y, r * 0.8 * grow, r * ZY * 0.75 * grow, 14, z.id, time, 1.15 * grow, a);
      for (let i = 0; i < 3; i++) {
        const q = frac(time * 0.35 + i / 3 + z.id * 0.1);
        blit(ctx, SMOKE, i % 4, x + (hash(z.id, i) - 0.5) * r + Math.sin(q * 4) * 6, y - 40 - q * 50, 0.6 + q * 0.7, a * 0.4 * Math.sin(q * Math.PI));
      }
      embers(ctx, x, y - 10, 8, z.id, time, r * 1.4, 70, a, 0.9);
      break;
    }
    case 'tar': {
      const grow = 0.6 + 0.4 * backOut(clamp01(life / 0.4), 1.4);
      const sx = (r / 44) * grow;
      blit(ctx, 'fx:tarpool', z.id % 3, x, y, sx, a, ((r * ZY) / 22) * grow * 0.85);
      // Slow glossy bubbles.
      for (let i = 0; i < 2; i++) {
        const t = time * 0.6 + i * 0.5 + z.id * 0.31;
        const q = frac(t);
        const c = Math.floor(t);
        const bx = x + (hash(z.id + c, i) - 0.5) * r * 1.1;
        const by = y + (hash(z.id + c, i + 9) - 0.5) * r * 0.5;
        if (q < 0.8) {
          const br = 1 + 3 * (q / 0.8);
          alpha(ctx, a);
          ctx.fillStyle = '#3a2c26';
          ctx.beginPath();
          ctx.arc(bx, by - br * 0.5, br, 0, TAU);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath();
          ctx.arc(bx - br * 0.35, by - br * 0.85, br * 0.3, 0, TAU);
          ctx.fill();
        } else ellipseStroke(ctx, bx, by, 4 + (q - 0.8) * 20, 2 + (q - 0.8) * 8, '#4a3a32', a * (1 - (q - 0.8) / 0.2), 1);
      }
      break;
    }
    case 'blizzard': {
      glowAt(ctx, x, y, r, '#d8f4ff', 0.55 * a, r * ZY);
      ellipseStroke(ctx, x, y, r * 0.98, r * ZY * 0.98, '#ffffff', 0.35 * a, 2);
      for (let i = 0; i < 3; i++) {
        const ang = (i / 3) * TAU + z.id;
        const d = r * 0.45;
        blit(ctx, 'fx:frost', 0, x + Math.cos(ang) * d, y + Math.sin(ang) * d * ZY, 0.75, a * 0.6);
      }
      // Wind arcs swirling round the eye.
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const rr = r * (0.45 + 0.17 * i);
        const a0 = time * (1.8 - i * 0.25) + i * 2.1;
        alpha(ctx, 0.55 * a);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2 - i * 0.4;
        ctx.beginPath();
        ctx.ellipse(x, y - 18, rr, rr * ZY * 0.8, 0, a0, a0 + 1.3);
        ctx.stroke();
      }
      for (let i = 0; i < 22; i++) {
        const ang = hash(z.id, i + 10) * TAU + time * (0.9 + 0.6 * hash(z.id, i + 40));
        const d = r * (0.15 + 0.85 * hash(z.id, i + 70));
        const h = 54 * (1 - frac(hash(z.id, i + 100) + time * 0.45));
        const px = x + Math.cos(ang) * d;
        const py = y + Math.sin(ang) * d * ZY - h;
        blitR(ctx, 'fx:flake', 0, px, py, time * 2 + i, 0.6 + 0.5 * hash(z.id, i + 130), a * 0.95 * Math.min(1, h / 10 + 0.2));
      }
      break;
    }
    case 'banner': {
      glowAt(ctx, x, y, r, '#ffe08a', 0.3 * a, r * ZY);
      alpha(ctx, 0.65 * a);
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([12, 9]);
      ctx.lineDashOffset = -time * 16;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * ZY, 0, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      const q = frac(time / 1.6);
      ellipseStroke(ctx, x, y, r * q, r * q * ZY, C.goldLight, 0.5 * (1 - q) * a, 2);
      riseSparks(ctx, 'fx:spark:gold', x, y - 4, 4, z.id, frac(time * 0.5), r * 0.5, 50, 0.55, a);
      const plant = easeOut(clamp01(life / 0.3));
      blit(ctx, 'fx:banner', Math.floor(time * 8 + z.id) % 6, x, y - (1 - plant) * 40, 1, a * Math.min(1, plant * 2));
      break;
    }
    case 'snare': {
      ellipseStroke(ctx, x, y, r, r * 0.5, '#f4e6c4', 0.35 * a, 1.4);
      blit(ctx, 'fx:snare', z.uses > 0 ? 0 : 1, x, y, 0.85, a);
      alpha(ctx, a);
      ctx.fillStyle = C.gold;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      for (let i = 0; i < z.uses; i++) {
        ctx.beginPath();
        ctx.arc(x - (z.uses - 1) * 3.5 + i * 7, y + 11, 2.2, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
      break;
    }
    default:
      glowAt(ctx, x, y, r, C.fire, 0.3 * a, r * ZY);
  }
  end(ctx);
}

// ------------------------------------------------------------ status overlays

function orbitStars(ctx: Ctx, x: number, y: number, rx: number, s: number, time: number, ph: number): void {
  for (let i = 0; i < 3; i++) {
    const ang = time * 5 + (i * TAU) / 3 + ph;
    const depth = Math.sin(ang);
    blitR(ctx, 'fx:star5', 0, x + Math.cos(ang) * rx, y + depth * 3 * s, ang * 0.6, s * (0.72 + 0.2 * depth), 0.75 + 0.25 * depth);
  }
}

export function drawStatus(ctx: CanvasRenderingContext2D, e: Enemy, time: number): void {
  if (!e.effects.length) return;
  begin(ctx);
  const R = e.def.radius;
  const sc = e.def.scale ?? 1;
  const fly = !!e.def.flying;
  const sz = (R / 12) * sc;
  const ssz = Math.sqrt(sz);
  const H = R * 2.4 * sc;
  // Visual body centre: bodyY (the sim's hit point) sits low on big sprites.
  const by = fly ? bodyY(e) : Math.min(bodyY(e), e.y - H * 0.5);
  const headY = fly ? by - R * 0.8 * sc : e.y - H + 3;
  const ph = e.id * 0.37;
  let burn = false;
  let poison = false;
  let bleed = false;
  let slow = false;
  let slowAmt = 0;
  let mark = false;
  let shred = false;
  let stun: string | null = null;
  let root: string | null = null;
  for (const f of e.effects) {
    switch (f.kind) {
      case 'burn':
        burn = true;
        break;
      case 'poison':
        poison = true;
        break;
      case 'bleed':
        bleed = true;
        break;
      case 'slow':
        slow = true;
        slowAmt = Math.max(slowAmt, f.amt ?? 0);
        break;
      case 'mark':
        mark = true;
        break;
      case 'shred':
        shred = true;
        break;
      case 'stun':
        if (stun !== 'ice') stun = f.vis ?? 'stars';
        break;
      case 'root':
        root = f.vis ?? 'vines';
        break;
    }
  }

  // Feet level.
  if (root === 'tar') blit(ctx, 'fx:tarfeet', 0, e.x, e.y + 1, sz);
  else if (root && !fly) blit(ctx, 'fx:vines', Math.floor(time * 3 + ph) % 2, e.x, e.y + 1, sz * 0.95);
  // Tar shots slow harder (0.5+) than frost bolts (0.4): show those as sticky tar.
  const tarSlow = slow && (root === 'tar' || slowAmt > 0.45);
  if (tarSlow && root !== 'tar' && !fly) blit(ctx, 'fx:tarfeet', 0, e.x, e.y + 1, sz * 0.85, 0.9);
  if (slow && !tarSlow && stun !== 'ice') {
    if (!fly) blit(ctx, 'fx:frost', 0, e.x, e.y, sz * 0.95, 0.95);
    glowAt(ctx, e.x, by, R * 1.2 * sc, C.frost, 0.32);
    for (let i = 0; i < 2; i++) {
      const ang = time * 1.6 + i * Math.PI + ph;
      blitR(ctx, 'fx:flake', 0, e.x + Math.cos(ang) * R * 0.9 * sc, by + Math.sin(ang) * R * 0.5 * sc - 2, time * 2 + i, 0.75 * ssz, 0.9);
    }
  }

  // Body.
  if (stun === 'ice') {
    const base = fly ? by + R * sc * 0.9 : e.y;
    blit(ctx, 'fx:iceblock', 0, e.x, base, sz * (sz > 1.5 ? 1.18 : 1), 0.95, sz);
    const q = frac(time * 0.7 + ph);
    blit(ctx, 'fx:spark:white', 0, e.x + (-9 + q * 16) * sz, base + (-30 + q * 18) * sz, 0.7 * ssz, Math.sin(q * Math.PI));
  } else if (stun === 'pin') {
    const rot = 0.75;
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);
    const hx = e.x - ca * 15 * ssz;
    const hy = by - sa * 15 * ssz;
    const tx = hx - ca * 19 * ssz;
    const ty = hy - sa * 19 * ssz;
    const gx = e.x - R * sc * 1.7;
    const gy = e.y + 3;
    alpha(ctx, 1);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo((tx + gx) / 2 - 4, (ty + gy) / 2 + 6, gx, gy - 6);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = '#d9b26a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - 1.6, gy + 1);
    ctx.lineTo(gx + 1.6, gy + 1);
    ctx.lineTo(gx + 1, gy - 9);
    ctx.lineTo(gx - 1, gy - 9);
    ctx.closePath();
    ctx.fillStyle = C.wood;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
    blitR(ctx, 'proj:harpoon', 0, hx, hy, rot, ssz);
    orbitStars(ctx, e.x, headY, R * 0.6 * sc, 0.7 * ssz, time, ph);
  }
  if (burn) {
    glowAt(ctx, e.x, by, R * 1.1 * sc, C.fire, 0.3);
    const fs = 0.42 * ssz;
    const spots = [-0.5, 0.35, 0.42, 0.05, -0.02, -0.45];
    for (let i = 0; i < 3; i++) {
      blit(ctx, 'fx:flame', Math.floor(time * 12 + i * 2 + ph * 6) % 6, e.x + spots[i * 2] * R * sc, by + spots[i * 2 + 1] * R * sc + 4 * ssz, fs * (i === 2 ? 0.85 : 1));
    }
    const q = frac(time * 1.3 + ph);
    blit(ctx, 'fx:ember', 0, e.x + Math.sin(q * 6 + ph) * R * 0.5, by - q * R * 2 * sc, 0.9, Math.sin(q * Math.PI));
  }
  if (poison) {
    glowAt(ctx, e.x, by, R * 1.05 * sc, '#8fd84e', 0.28);
    for (let i = 0; i < 3; i++) {
      const q = frac(time * 0.85 + i / 3 + ph);
      const bx = e.x + (hash(e.id, i) - 0.5) * R * 1.3 * sc + Math.sin(q * 7 + i) * 2;
      const byy = by + R * 0.3 * sc - q * R * 1.7 * sc;
      blit(ctx, 'fx:bubble', i % 2, bx, byy, (0.6 + 0.7 * q) * ssz, q < 0.85 ? 1 : (1 - q) / 0.15);
    }
  }
  if (bleed) {
    for (let i = 0; i < 2; i++) {
      const q = frac(time * 1.1 + i * 0.5 + ph);
      const sx = e.x + (i ? 0.35 : -0.3) * R * sc;
      const sy = by + R * 0.1 * sc;
      const gy = fly ? sy + 26 : e.y - 1;
      blit(ctx, 'fx:drop', 0, sx, lerp(sy, gy, q * q), 0.75 * ssz, 1 - ramp(q, 0.85, 1));
    }
  }
  if (shred) {
    for (let i = 0; i < 2; i++) {
      const q = frac(time * 0.9 + i * 0.5 + ph);
      const side = i ? 1 : -1;
      const px = e.x + side * (R * 0.55 * sc + q * 8);
      const py = by - R * 0.2 * sc + q * q * R * 1.5 * sc;
      blitR(ctx, 'fx:plate', i, px, py, q * 5 * side, 0.8 * ssz, 1 - q);
    }
    blit(ctx, 'fx:cracked', 0, e.x + R * 0.95 * sc, headY + 4, 0.6 * ssz, 0.95);
  }
  if (mark) {
    const rr = Math.max(9, Math.min(20, R * sc * 0.8));
    blitR(ctx, 'fx:reticle', 0, e.x, by, time * 1.4 + ph, (rr / 11) * (1 + 0.07 * Math.sin(time * 8 + ph)), 0.85);
  }
  // Above the head.
  if (stun === 'stars') orbitStars(ctx, e.x, headY, R * 0.75 * sc, 0.85 * ssz, time, ph);
  end(ctx);
}

export function drawUnitStatus(ctx: CanvasRenderingContext2D, u: Unit, time: number): void {
  const shield = !!u.hero && u.hero.shield > 0;
  if (u.stun <= 0 && !shield) return;
  begin(ctx);
  const hero = !!u.hero;
  if (shield) {
    const pulse = 1 + 0.03 * Math.sin(time * 6);
    blit(ctx, 'fx:shield', Math.floor(time * 8) % 4, u.x, u.y, (hero ? 1 : 0.85) * pulse, 0.92);
    for (let i = 0; i < 2; i++) {
      const ang = time * 2.6 + i * Math.PI;
      blit(ctx, 'fx:ember', 0, u.x + Math.cos(ang) * 18, u.y - 21 + Math.sin(ang) * 22, 1.1, 0.6 + 0.4 * Math.cos(ang));
    }
  }
  if (u.stun > 0) orbitStars(ctx, u.x, u.y - (hero ? 40 : 31), hero ? 10 : 8.5, 0.85, time, u.id * 0.37);
  end(ctx);
}

// ------------------------------------------------------------ tower specials

const BEAM_OUTER: string[] = [];
const BEAM_MID: string[] = [];
for (let i = 0; i <= 12; i++) {
  BEAM_OUTER.push(mix('#ffe9a0', '#ff7a2a', i / 12));
  BEAM_MID.push(mix('#fff6d0', '#ffcf5a', i / 12));
}

/** Prism Observatory beam from (x1, y1) to (x2, y2); ramp 0..3 (hotter with time). `main` = primary beam. */
export function drawBeam(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, ramp: number, main: boolean, time: number): void {
  begin(ctx);
  const h = clamp01(ramp / 3);
  const hi = Math.round(h * 12);
  const m = main ? 1 : 0.55;
  const flick = 1 + 0.12 * Math.sin(time * 47 + x2 * 0.1) + 0.06 * Math.sin(time * 23 + y2);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L;
  const ny = dx / L;
  const wOuter = (5 + 8 * h) * m * flick;
  ctx.lineCap = 'round';
  // Prism fringe: thin cyan / magenta edges, strongest while the beam is cool.
  const fa = (1 - h * 0.55) * 0.75 * m;
  const off = wOuter * 0.6;
  for (const [s, col] of [
    [1, '#7fe0ff'],
    [-1, '#ff86d8'],
  ] as const) {
    alpha(ctx, fa);
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x1 + nx * off * s * 0.4, y1 + ny * off * s * 0.4);
    ctx.lineTo(x2 + nx * off * s, y2 + ny * off * s);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.globalCompositeOperation = 'lighter';
  alpha(ctx, 0.5);
  ctx.strokeStyle = BEAM_OUTER[hi];
  ctx.lineWidth = wOuter;
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  alpha(ctx, 0.95);
  ctx.strokeStyle = BEAM_MID[hi];
  ctx.lineWidth = (2.4 + 2.8 * h) * m * flick;
  ctx.stroke();
  alpha(ctx, 1);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = (1 + 1.3 * h) * m;
  ctx.stroke();
  // Motes streaming down the beam.
  const n = main ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const q = frac(time * (1.8 + h) + i / n);
    const w = Math.sin(time * 20 + i * 2) * wOuter * 0.35;
    blit(ctx, 'fx:spark:white', 0, x1 + dx * q + nx * w, y1 + dy * q + ny * w, 0.35 + 0.25 * h, 0.9);
  }
  // Impact flare + source glint.
  addGlow(ctx, x2, y2, (11 + 13 * h) * m * flick, BEAM_OUTER[hi], 0.9);
  blitR(ctx, 'fx:spark:gold', 0, x2, y2, time * 3, (0.8 + 0.7 * h) * m * flick, 1);
  glowAt(ctx, x1, y1, (8 + 5 * h) * m, '#fff3b0', 0.9);
  end(ctx);
}

/** Dragonbreath flame jet from (x, y) toward `angle`, `range` px long. k = 0..1 through the 0.3s puff. */
export function drawFlame(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, range: number, k: number, time: number): void {
  begin(ctx);
  // Dragonbreath re-fires every 0.25s (k never reaches 1 while it keeps shooting).
  flameJet(ctx, x, y, angle, range, 0.42, k, time, 7, 22, 0.55, 0.82);
  if (k < 0.4) addGlow(ctx, x, y, 16, '#ffb347', 1 - k / 0.4);
  end(ctx);
}

/** A tower silenced by a hex: drawn over the tower at its anchor (x, y). */
export function drawHexed(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  begin(ctx);
  glowAt(ctx, x, y - 48, 34, '#6a2a8a', 0.42, 56);
  const puff = puffKey('hex');
  for (let i = 0; i < 7; i++) {
    const q = frac(time * 0.22 + i / 7);
    const ang = i * 2.4 + time * 0.6;
    const side = Math.cos(ang);
    const px = x + side * (22 + 6 * Math.sin(time + i));
    const py = y - 10 - q * 82;
    blit(ctx, puff, i % 4, px, py, 0.42 + 0.35 * Math.sin(q * Math.PI), Math.sin(q * Math.PI) * (0.3 + 0.2 * Math.abs(side)));
  }
  for (let i = 0; i < 2; i++) {
    const q = frac(time * 0.6 + i * 0.5);
    blit(ctx, 'fx:spark:hex', 0, x + (i ? 16 : -18), y - 30 - q * 60, 0.5, Math.sin(q * Math.PI));
  }
  const bob = Math.sin(time * 3) * 2;
  glowAt(ctx, x, y - 106 + bob, 18, C.hex, 0.6);
  blit(ctx, 'fx:snuff', 0, x, y - 106 + bob, 0.95 + 0.05 * Math.sin(time * 5), 1);
  end(ctx);
}
