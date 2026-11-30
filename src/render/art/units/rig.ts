// Shared rig for the Realmguard's own people (soldiers, heroes, levy,
// skeletons): two-bone IK limbs, chunky boots, mitten hands, cartoon faces,
// swoosh smears, the standard walk gait and the fall-back death.
//
// Angles are canvas angles (0 = +x / forward, PI/2 = down, -PI/2 = up).
// Characters face right; the "near" side (the character's right) is the
// viewer's side, so near limbs are drawn last and the far ones first.

import { blob, capsule, circle, ellipse, flat, glow, groundShadow, limb, smooth, TAU, type Ctx, type Look } from '../kit';
import { C, INK, rgba, shade, tint, type Hex } from '../palette';

export type V = [number, number];

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeOut = (t: number) => 1 - (1 - clamp(t)) * (1 - clamp(t));
export const easeIn = (t: number) => clamp(t) * clamp(t);
/** Polar offset from (x, y). */
export const polar = (x: number, y: number, a: number, r: number): V => [x + Math.cos(a) * r, y + Math.sin(a) * r];
/** Through a swing value s (-1..1): s < 0 eases idle → back, s > 0 eases idle → hit. */
export const arc3 = (s: number, idle: number, back: number, hit: number) => (s < 0 ? lerp(idle, back, -s) : lerp(idle, hit, s));

/** Upper-body transform: rotate `lean` around the hip point. */
export function leanAt(ctx: Ctx, hx: number, hy: number, lean: number): void {
  ctx.translate(hx, hy);
  ctx.rotate(lean);
  ctx.translate(-hx, -hy);
}

/**
 * Two-bone IK: the joint between A and B. bend = +1 puts the joint on the
 * left of A→B (for a limb pointing down that is behind, -x); -1 the other way.
 * If B is out of reach the limb straightens (and the caller stretches it).
 */
export function ik(ax: number, ay: number, bx: number, by: number, l1: number, l2: number, bend: number): V {
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.hypot(dx, dy) || 1e-4;
  const dd = clamp(d, Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d;
  const uy = dy / d;
  return [ax + ux * a - uy * h * bend, ay + uy * a + ux * h * bend];
}

// ------------------------------------------------------------------ limbs

export interface LegStyle {
  l1: number;
  l2: number;
  r: number;
  thigh: Look;
  shin?: Look;
  boot: Look;
  /** Boot scale. */
  bs?: number;
  /** Optional cuff / greave band at the top of the boot. */
  cuff?: Hex;
}

/** Chunky cartoon boot with its ankle at (x, y) and sole at y + 2 * bs. */
export function boot(ctx: Ctx, x: number, y: number, look: Look, bs = 1, tilt = 0, cuff?: Hex): void {
  ctx.save();
  ctx.translate(x, y);
  if (tilt) ctx.rotate(tilt);
  ctx.scale(bs, bs);
  blob(ctx, smooth([-2.1, -2, 1.4, -2.2, 1.9, -0.4, 4.2, -0.2, 4.9, 1.1, 4.5, 2, -2.2, 2, -2.6, 0.4]), { lw: 1.3 / bs, so: [0.8, 1], lo: [0.7, 0.6], ...look });
  // Sole line.
  ctx.strokeStyle = shade(typeof look.fill === 'string' ? look.fill : C.leather, 0.45);
  ctx.lineWidth = 0.7 / bs;
  ctx.beginPath();
  ctx.moveTo(-2, 1.3);
  ctx.lineTo(4.3, 1.3);
  ctx.stroke();
  if (cuff) flat(ctx, smooth([-2.6, -2.8, 2, -3, 2.3, -1.2, -2.7, -1]), cuff, INK, 1 / bs);
  ctx.restore();
}

/** Leg from hip (hx, hy) to ankle (ax, ay), knee bending forward. */
export function leg(ctx: Ctx, hx: number, hy: number, ax: number, ay: number, st: LegStyle, tilt = 0): V {
  const [kx, ky] = ik(hx, hy, ax, ay, st.l1, st.l2, -1);
  limb(ctx, kx, ky, ax, ay, st.r * 0.88, { lw: 1.3, ...(st.shin ?? st.thigh) });
  boot(ctx, ax, ay, st.boot, st.bs ?? 1, tilt, st.cuff);
  limb(ctx, hx, hy, kx, ky, st.r, { lw: 1.3, ...st.thigh });
  return [kx, ky];
}

export interface ArmStyle {
  l1: number;
  l2: number;
  r: number;
  upper: Look;
  fore?: Look;
  /** Hand look, or false to skip the hand (drawn later over a grip). */
  hand: Look | false;
  hr?: number;
  /** Elbow side (+1 = behind/below, the default). */
  bend?: number;
}

/** Arm from shoulder (sx, sy) to hand (x, y). Returns the elbow. */
export function arm(ctx: Ctx, sx: number, sy: number, x: number, y: number, st: ArmStyle): V {
  const [ex, ey] = ik(sx, sy, x, y, st.l1, st.l2, st.bend ?? 1);
  limb(ctx, ex, ey, x, y, st.r * 0.9, { lw: 1.2, ...(st.fore ?? st.upper) });
  limb(ctx, sx, sy, ex, ey, st.r, { lw: 1.2, ...st.upper });
  if (st.hand) hand(ctx, x, y, st.hr ?? st.r * 1.2, st.hand);
  return [ex, ey];
}

/** Oversized mitten hand. */
export function hand(ctx: Ctx, x: number, y: number, r: number, look: Look): void {
  blob(ctx, ellipse(x, y, r, r * 0.92), { lw: 1.15, so: [0.7, 0.8], lo: [0.5, 0.5], ...look });
}

// ------------------------------------------------------------------ gait

export interface Gait {
  /** Ankle targets (near, far). */
  fN: V;
  fF: V;
  /** Toe tilt for each foot. */
  tN: number;
  tF: number;
  /** Hip height (negative, y-down). */
  hipY: number;
  /** Arm counter-swing (-1..1), +1 = near arm forward. */
  sw: number;
  /** Breathing offset for torso + head. */
  br: number;
}

export interface GaitOpts {
  hip: number;
  stride?: number;
  lift?: number;
  bob?: number;
  /** Stand x for near / far ankle. */
  nx?: number;
  fx?: number;
  /** Ankle height above the ground. */
  ank?: number;
}

/** Standard idle / walk legs. Other states stand still (callers adjust). */
export function gait(state: string, p: number, o: GaitOpts): Gait {
  const ank = o.ank ?? 2;
  const nx = o.nx ?? 2;
  const fx = o.fx ?? -2;
  if (state === 'walk') {
    const a = p * TAU;
    const s = Math.sin(a);
    const c = Math.cos(a);
    const stride = o.stride ?? 3.6;
    const lift = o.lift ?? 2.2;
    const xN = (nx + fx) / 2 + 0.6 + s * stride;
    const xF = (nx + fx) / 2 - 0.6 - s * stride;
    const yN = -ank - Math.max(0, c) * lift;
    const yF = -ank - Math.max(0, -c) * lift;
    return {
      fN: [xN, yN],
      fF: [xF, yF],
      tN: c > 0 ? -s * 0.35 : 0,
      tF: c < 0 ? s * 0.35 : 0,
      hipY: o.hip + Math.abs(s) * (o.bob ?? 1.2) - (1 - Math.abs(s)) * 0.3,
      sw: -s,
      br: Math.abs(s) * 0.4,
    };
  }
  const br = state === 'idle' ? Math.sin(p * TAU) * 0.65 : 0;
  return { fN: [nx, -ank], fF: [fx, -ank], tN: 0, tF: 0, hipY: o.hip, sw: 0, br };
}

// ------------------------------------------------------------------ death

export interface Fall {
  /** Rotation to apply around the pivot (negative = falls backward). */
  ang: number;
  /** 0..1 how far down. */
  fall: number;
  /** Knocked out (closed eyes). */
  ko: boolean;
  alpha: number;
}

/** Recoil, tip over backward with gravity, a small bounce, then fade. */
export function fallBack(p: number, maxAng = 1.5): Fall {
  const recoil = clamp(p / 0.14);
  const t = clamp((p - 0.1) / 0.42);
  const fall = t * t;
  const bounce = p > 0.52 ? Math.sin(clamp((p - 0.52) / 0.2) * Math.PI) * 0.09 : 0;
  return { ang: -(0.14 * recoil + (maxAng - 0.14) * fall) + bounce, fall, ko: p > 0.1, alpha: p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4) };
}

/** Apply a Fall around a pivot on the ground (the heel). */
export function applyFall(ctx: Ctx, f: Fall, pivotX = -3, slide = 2): void {
  ctx.translate(pivotX - f.fall * slide, 0);
  ctx.rotate(f.ang);
  ctx.translate(-pivotX, 0);
}

/** Ground shadow that stretches backward as the body falls. */
export function fallShadow(ctx: Ctx, rx: number, ry: number, fall: number, len = 26): void {
  groundShadow(ctx, rx + fall * len * 0.45, ry + fall * 0.8, 0.32, -fall * len * 0.5, 0);
}

// ------------------------------------------------------------------ faces

export type Mood = 'calm' | 'smile' | 'grin' | 'fierce' | 'shout' | 'hurt' | 'ko' | 'focus' | 'smug' | 'worry' | 'closed';

/**
 * A pair of cartoon eyes. (x, y) is the front eye; the back eye sits `gap`
 * behind it, a touch smaller. Mood picks open / happy-closed / squeezed / KO.
 */
export function eyes(ctx: Ctx, x: number, y: number, r: number, gap: number, mood: Mood, look = 0.45, pupil: Hex = INK, dots = false): void {
  const pts: [number, number, number, number][] = [
    [x - gap, y + r * 0.05, r * 0.92, 0.78],
    [x, y, r, 1],
  ];
  for (const [ex, ey, er, wx] of pts) {
    if (mood === 'grin') {
      // Happy closed eyes: upward arcs.
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(0.9, er * 0.6);
      ctx.beginPath();
      ctx.arc(ex, ey + er * 0.5, er * 0.95, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else if (mood === 'closed') {
      // Peaceful closed eyes: downward arcs with a lash.
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(0.85, er * 0.55);
      ctx.beginPath();
      ctx.arc(ex, ey - er * 0.2, er * 0.9, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    } else if (mood === 'hurt') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(0.85, er * 0.55);
      ctx.beginPath();
      ctx.moveTo(ex - er, ey - er * 0.7);
      ctx.lineTo(ex + er * 0.4, ey);
      ctx.lineTo(ex - er, ey + er * 0.7);
      ctx.stroke();
    } else if (mood === 'ko') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = Math.max(0.8, er * 0.5);
      ctx.beginPath();
      ctx.moveTo(ex - er * 0.8, ey - er * 0.8);
      ctx.lineTo(ex + er * 0.8, ey + er * 0.8);
      ctx.moveTo(ex + er * 0.8, ey - er * 0.8);
      ctx.lineTo(ex - er * 0.8, ey + er * 0.8);
      ctx.stroke();
    } else if (dots) {
      // Bead eyes for small faces: a dark oval and a glint (whites at this
      // size read as spectacles).
      const squint = mood === 'fierce' || mood === 'focus' || mood === 'smug' ? 0.7 : mood === 'shout' ? 0.85 : 1;
      const rx = er * 0.62 * wx;
      const ry = er * 0.98 * squint;
      flat(ctx, ellipse(ex + look * er * 0.15, ey, rx, ry), pupil, false);
      flat(ctx, circle(ex + look * er * 0.15 - rx * 0.3, ey - ry * 0.35, er * 0.26), '#ffffff', false);
    } else {
      // Tall bean eyes: a thin-lined white with a big pupil, so a pair
      // never reads as spectacles at 1x.
      const squint = mood === 'fierce' || mood === 'focus' || mood === 'smug' ? 0.74 : 1;
      const rx = er * 0.8 * wx;
      const ry = er * 1.18 * squint;
      flat(ctx, ellipse(ex, ey, rx, ry), '#ffffff', INK, Math.max(0.5, er * 0.3));
      flat(ctx, ellipse(ex + look * rx * 0.4, ey + ry * 0.12, rx * 0.68, ry * 0.7), pupil, false);
      flat(ctx, circle(ex + look * rx * 0.4 - rx * 0.22, ey - ry * 0.2, er * 0.24), '#ffffff', false);
      if (squint < 1) {
        // Heavy upper lid.
        ctx.strokeStyle = INK;
        ctx.lineWidth = Math.max(0.75, er * 0.42);
        ctx.beginPath();
        ctx.moveTo(ex - rx * 1.2, ey - ry * 0.6);
        ctx.lineTo(ex + rx * 1.2, ey - ry * (mood === 'smug' ? 0.4 : 0.85));
        ctx.stroke();
      }
    }
  }
}

/** Two brows above `eyes`. tilt > 0 = angry (inner ends down), < 0 = worried. */
export function brows(ctx: Ctx, x: number, y: number, r: number, gap: number, tilt: number, color: Hex = INK, lw = 1.15, lift = 0): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  const by = y - r * 1.75 - lift;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.55, by + tilt * r * 0.55);
  ctx.lineTo(x + r * 1.05, by - tilt * r * 0.25);
  ctx.moveTo(x - gap - r * 0.95, by - tilt * r * 0.25);
  ctx.lineTo(x - gap + r * 0.45, by + tilt * r * 0.55);
  ctx.stroke();
}

/** Mouth shapes. (x, y) is the mouth centre, w its half-width. */
export function mouth(ctx: Ctx, x: number, y: number, w: number, mood: Mood, lw = 1): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  if (mood === 'shout' || mood === 'ko') {
    const open = mood === 'shout' ? 1 : 0.55;
    const m = smooth([x - w, y - w * 0.3, x + w * 0.9, y - w * 0.45, x + w * 0.8, y + w * 1.1 * open, x - w * 0.6, y + w * 1.2 * open]);
    flat(ctx, m, '#6a1f22', INK, lw);
    ctx.save();
    ctx.clip(m);
    flat(ctx, ellipse(x, y + w * 1.2 * open, w * 0.75, w * 0.55), '#e0606a', false);
    if (mood === 'shout') flat(ctx, ellipse(x + w * 0.1, y - w * 0.45, w * 0.85, w * 0.3), '#fffaf0', false);
    ctx.restore();
    return;
  }
  if (mood === 'grin' || mood === 'smile') {
    if (mood === 'grin') {
      const m = smooth([x - w, y - w * 0.25, x + w, y - w * 0.4, x + w * 0.5, y + w * 0.85, x - w * 0.5, y + w * 0.6]);
      flat(ctx, m, '#6a1f22', INK, lw);
      ctx.save();
      ctx.clip(m);
      flat(ctx, ellipse(x, y - w * 0.35, w * 1.1, w * 0.35), '#fffaf0', false);
      ctx.restore();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x - w, y - w * 0.15);
    ctx.quadraticCurveTo(x, y + w * 0.75, x + w, y - w * 0.4);
    ctx.stroke();
    return;
  }
  if (mood === 'hurt' || mood === 'fierce') {
    // Gritted teeth.
    const m = smooth([x - w, y - w * 0.35, x + w, y - w * 0.45, x + w * 0.9, y + w * 0.45, x - w * 0.9, y + w * 0.4]);
    flat(ctx, m, '#fffaf0', INK, lw);
    ctx.lineWidth = lw * 0.6;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.8, y);
    ctx.lineTo(x + w * 0.85, y - w * 0.05);
    ctx.moveTo(x, y - w * 0.4);
    ctx.lineTo(x, y + w * 0.4);
    ctx.stroke();
    return;
  }
  if (mood === 'smug') {
    ctx.beginPath();
    ctx.moveTo(x - w, y + w * 0.1);
    ctx.quadraticCurveTo(x + w * 0.1, y + w * 0.35, x + w, y - w * 0.55);
    ctx.stroke();
    return;
  }
  if (mood === 'worry') {
    ctx.beginPath();
    ctx.moveTo(x - w, y + w * 0.2);
    ctx.quadraticCurveTo(x, y - w * 0.35, x + w, y + w * 0.2);
    ctx.stroke();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x - w * 0.8, y);
  ctx.quadraticCurveTo(x, y + w * 0.3, x + w * 0.8, y - w * 0.15);
  ctx.stroke();
}

export interface HeadOpts {
  skin?: Hex;
  mood: Mood;
  look?: number;
  /** Nose size multiplier. */
  nose?: number;
  /** Brow tilt override. */
  brow?: number;
  browCol?: Hex;
  /** Skip the ear (helmet covers it). */
  noEar?: boolean;
  /** Rosy cheeks. */
  blush?: number;
  /** Eye size multiplier. */
  eye?: number;
  /** Draw the mouth (false when a beard / moustache covers it). */
  mouth?: boolean;
  /** Head squash: rx = r * wide. */
  wide?: number;
  pupil?: Hex;
  /** Bead eyes (no whites) for small soldier faces. */
  dots?: boolean;
  /** Mouth mood when it differs from the eyes (e.g. open eyes + grin). */
  mouthMood?: Mood;
  /** Brow lift (px). */
  browLift?: number;
}

/** Mood → default brow tilt. */
const BROW: Record<Mood, number> = { calm: 0.1, smile: -0.05, grin: -0.15, fierce: 0.75, shout: 0.6, hurt: 0.5, ko: -0.3, focus: 0.45, smug: 0.2, worry: -0.6, closed: -0.35 };

/** Round 3/4-view human head facing right, centred at (hx, hy) with radius r. */
export function humanHead(ctx: Ctx, hx: number, hy: number, r: number, o: HeadOpts): void {
  const skin = o.skin ?? C.skin;
  const skinD = shade(skin, 0.22);
  const wide = o.wide ?? 0.98;
  // Head + slightly heavier jaw at the front.
  blob(ctx, smooth([hx - r * wide, hy - r * 0.1, hx - r * 0.75, hy - r * 0.8, hx, hy - r * 1.02, hx + r * 0.8, hy - r * 0.75, hx + r * 1.02, hy + r * 0.05, hx + r * 0.85, hy + r * 0.78, hx + r * 0.2, hy + r * 1.02, hx - r * 0.6, hy + r * 0.85]), {
    fill: skin,
    shade: skinD,
    so: [r * 0.3, r * 0.32],
    lo: [r * 0.18, r * 0.2],
    lw: 1.5,
  });
  if (!o.noEar) {
    blob(ctx, ellipse(hx - r * 0.38, hy + r * 0.12, r * 0.24, r * 0.32), { fill: skin, shade: skinD, lw: 1.1, so: [0.5, 0.6], lo: [0.3, 0.3] });
    flat(ctx, ellipse(hx - r * 0.36, hy + r * 0.14, r * 0.1, r * 0.16), skinD, false);
  }
  const er = r * 0.2 * (o.eye ?? 1);
  const ex = hx + r * 0.46;
  const ey = hy + r * 0.02;
  if (o.blush) flat(ctx, ellipse(hx + r * 0.22, hy + r * 0.42, r * 0.22, r * 0.13), rgba('#ff7a6a', 0.45 * o.blush), false);
  eyes(ctx, ex, ey, er, r * 0.44, o.mood, o.look ?? 0.45, o.pupil, o.dots);
  brows(ctx, ex, ey, er, r * 0.44, o.brow ?? BROW[o.mood], o.browCol ?? INK, Math.max(1, r * 0.17), o.browLift ?? 0);
  // Nose: a round bulb on the front edge.
  const ns = o.nose ?? 1;
  blob(ctx, ellipse(hx + r * 0.88, hy + r * 0.28, r * 0.2 * ns, r * 0.18 * ns), { fill: skin, shade: skinD, lw: 1, so: [0.5, 0.5], lo: [0.3, 0.3] });
  if (o.mouth !== false) mouth(ctx, hx + r * 0.5, hy + r * 0.6, r * 0.24, o.mouthMood ?? o.mood, Math.max(0.8, r * 0.13));
}

// ------------------------------------------------------------------ fx

/**
 * Swoosh smear for melee swings: a crescent around (cx, cy) at radius r
 * from angle a0 to a1, thickest at the leading end a1.
 */
export function smear(ctx: Ctx, cx: number, cy: number, r: number, a0: number, a1: number, w: number, col: Hex = '#fff6dc', alpha = 0.75): void {
  const n = 14;
  const p = new Path2D();
  for (let i = 0; i <= n; i++) {
    const a = lerp(a0, a1, i / n);
    const [x, y] = polar(cx, cy, a, r);
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    const a = lerp(a0, a1, t);
    const [x, y] = polar(cx, cy, a, r - w * Math.pow(t, 1.4));
    p.lineTo(x, y);
  }
  p.closePath();
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = col;
  ctx.fill(p);
  ctx.globalAlpha *= 0.8;
  ctx.strokeStyle = tint(col, 0.6);
  ctx.lineWidth = 0.8;
  ctx.stroke(p);
  ctx.restore();
}

/** Speed streaks for a thrust: lines trailing behind (x, y) along angle a. */
export function streaks(ctx: Ctx, x: number, y: number, a: number, len: number, col: Hex = '#fff6dc', alpha = 0.8): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  for (const [o, l, w] of [
    [0, 1, 1.4],
    [2.6, 0.65, 1],
    [-2.6, 0.55, 1],
  ] as const) {
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x + nx * o - Math.cos(a) * 2, y + ny * o - Math.sin(a) * 2);
    ctx.lineTo(x + nx * o - Math.cos(a) * len * l, y + ny * o - Math.sin(a) * len * l);
    ctx.stroke();
  }
  ctx.restore();
}

/** Four-point twinkle (metal glints, impact sparkles). */
export function twinkle(ctx: Ctx, x: number, y: number, r: number, col: Hex = '#ffffff', alpha = 1): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  const p = new Path2D();
  p.moveTo(x, y - r);
  p.quadraticCurveTo(x, y, x + r, y);
  p.quadraticCurveTo(x, y, x, y + r);
  p.quadraticCurveTo(x, y, x - r, y);
  p.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = col;
  ctx.fill(p);
  ctx.restore();
}

/** Impact burst: a star of short rays and a soft flash. */
export function impact(ctx: Ctx, x: number, y: number, r: number, col: Hex = C.goldLight, alpha = 1): void {
  glow(ctx, x, y, r * 1.6, col, 0.5 * alpha);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();
}

/** Little dust puffs on the ground (stomps, slams, landing). */
export function dust(ctx: Ctx, x: number, y: number, t: number, spread = 10, col: Hex = '#e9d6aa'): void {
  if (t <= 0 || t >= 1) return;
  const a = (1 - t) * 0.9;
  for (let i = 0; i < 4; i++) {
    const s = i < 2 ? -1 : 1;
    const k = i % 2 ? 0.55 : 1;
    const px = x + s * (2 + t * spread * k);
    const py = y - 1 - t * 3 * k;
    const r = 1.4 + t * 2.6 * k;
    blob(ctx, circle(px, py, r), { fill: rgba(col, a), shade: false, light: false, ink: false });
    ctx.strokeStyle = rgba(shade(col, 0.35), a * 0.8);
    ctx.lineWidth = 0.7;
    ctx.stroke(circle(px, py, r));
  }
}

// ------------------------------------------------------------------ props

/** Riveted metal dots along a path of points. */
export function rivets(ctx: Ctx, pts: number[], r = 0.55, col: Hex = C.goldLight): void {
  for (let i = 0; i < pts.length; i += 2) {
    flat(ctx, circle(pts[i], pts[i + 1], r), col, false);
  }
}

/** Chain-mail texture: rows of small arcs clipped to `clip`. */
export function mail(ctx: Ctx, clip: Path2D, x0: number, y0: number, x1: number, y1: number, col: Hex, step = 1.6): void {
  ctx.save();
  ctx.clip(clip);
  ctx.strokeStyle = col;
  ctx.lineWidth = 0.55;
  let row = 0;
  for (let y = y0; y <= y1; y += step * 0.8, row++) {
    ctx.beginPath();
    for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step) {
      ctx.moveTo(x - step / 2, y);
      ctx.arc(x, y, step / 2, Math.PI, 0, true);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Simple straight blade (sword) from the hilt at (0,0) along +x, in a local frame. */
export function swordLocal(ctx: Ctx, len: number, o: { w?: number; blade?: Hex; guard?: Hex; grip?: Hex; pommel?: Hex; guardW?: number; rust?: boolean } = {}): void {
  const w = o.w ?? 1.5;
  const blade = o.blade ?? C.steel;
  // Grip + pommel behind the hand.
  flat(ctx, capsule(-3.2, 0, 0, 0, 0.9), o.grip ?? C.leatherShade, INK, 0.9);
  flat(ctx, circle(-3.6, 0, 1.25), o.pommel ?? C.gold, INK, 0.9);
  // Blade.
  const b = smooth([0.8, -w, len - 2.6, -w * 0.92, len, 0, len, 0, len - 2.6, w * 0.92, 0.8, w], true);
  blob(ctx, b, { fill: blade, shade: shade(blade, 0.3), light: tint(blade, 0.55), lw: 1.15, so: [0, 0.9], lo: [0, -0.7] });
  // Fuller.
  ctx.strokeStyle = shade(blade, 0.2);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len - 4, 0);
  ctx.stroke();
  if (o.rust) {
    flat(ctx, circle(len * 0.45, -w * 0.4, 0.8), '#a35a2a', false);
    flat(ctx, circle(len * 0.7, w * 0.3, 0.6), '#8a4a24', false);
  }
  // Cross-guard.
  const gw = o.guardW ?? 3.2;
  blob(ctx, capsule(0.6, -gw, 0.6, gw, 1), { fill: o.guard ?? C.gold, shade: C.goldShade, lw: 1 });
}

// ------------------------------------------------------------------ timing

/** Keyframes over a one-shot phase: vals are evenly spaced over p = 0..1 (one per frame). */
export function kf(p: number, vals: number[]): number {
  const n = vals.length - 1;
  const x = clamp(p) * n;
  const i = Math.min(n - 1, Math.floor(x));
  return lerp(vals[i], vals[i + 1], x - i);
}

/** Nearest keyframe value (for discrete things like moods). */
export const pick = <T>(p: number, vals: T[]): T => vals[Math.round(clamp(p) * (vals.length - 1))];

/** Point on a shaft (from (gx, gy) along angle a) at distance t, pulled in until a shoulder at (sx, sy) can reach it. */
export function gripOnShaft(sx: number, sy: number, gx: number, gy: number, a: number, t: number, reach: number): V {
  for (let k = t; k > -t; k -= 0.5) {
    const x = gx + Math.cos(a) * k;
    const y = gy + Math.sin(a) * k;
    if (Math.hypot(x - sx, y - sy) <= reach) return [x, y];
  }
  return [gx, gy];
}

// ------------------------------------------------------------------ heraldry

/** The Realmguard's gold beacon-flame emblem centred at (x, y), height ~ 2.2 * s. */
export function beaconFlame(ctx: Ctx, x: number, y: number, s: number, col: Hex = C.gold, inner: Hex = C.goldLight, lw = 0.9): void {
  const f = smooth([x, y - s * 1.25, x + s * 0.35, y - s * 0.55, x + s * 0.75, y - s * 0.1, x + s * 0.7, y + s * 0.55, x, y + s * 0.95, x - s * 0.7, y + s * 0.55, x - s * 0.72, y - s * 0.05, x - s * 0.35, y - s * 0.3, x - s * 0.15, y - s * 0.75]);
  flat(ctx, f, col, INK, lw);
  flat(ctx, smooth([x + s * 0.05, y - s * 0.35, x + s * 0.38, y + s * 0.25, x, y + s * 0.62, x - s * 0.38, y + s * 0.28]), inner, false);
}

// ------------------------------------------------------------------ layers

/**
 * Draw `draw` at a uniform alpha. Painting into a layer first means the
 * overlapping parts fade together, and it sidesteps blob()'s highlight pass
 * resetting globalAlpha (which leaves ghost crescents in a plain fade).
 */
export function fadeLayer(ctx: Ctx, alpha: number, draw: (c: Ctx) => void): void {
  if (alpha >= 0.999) {
    draw(ctx);
    return;
  }
  if (alpha <= 0.002) return;
  const cv = ctx.canvas as HTMLCanvasElement | OffscreenCanvas;
  const off: HTMLCanvasElement | OffscreenCanvas =
    typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(cv.width, cv.height) : Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height });
  const c = off.getContext('2d') as CanvasRenderingContext2D;
  c.setTransform(ctx.getTransform());
  c.lineJoin = ctx.lineJoin;
  c.lineCap = ctx.lineCap;
  draw(c);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  ctx.drawImage(off as CanvasImageSource, 0, 0);
  ctx.restore();
}

// ------------------------------------------------------------------ heroes

export interface Kneel {
  /** Hip drop (px, +down). */
  drop: number;
  /** Extra forward lean. */
  lean: number;
  /** Ankle targets (near knee goes down, far foot plants forward). */
  fN: V;
  fF: V;
  /** Head droop (rad). */
  droop: number;
  mood: Mood;
  alpha: number;
  /** 0..1 progress of the slump (props fall with this). */
  slump: number;
}

/**
 * Hero defeat: buckle to one knee, slump forward, fade. Heroes respawn, so
 * this reads as "down", not dead. `hip` is the standing hip height.
 */
export function kneel(p: number, hip: number): Kneel {
  const k1 = easeOut(clamp(p / 0.3));
  const k2 = easeIn(clamp((p - 0.3) / 0.3));
  const drop = k1 * (Math.abs(hip) * 0.4) + k2 * 1.5;
  return {
    drop,
    lean: -0.12 * clamp(p / 0.12) * (1 - k1) + k1 * 0.2 + k2 * 0.55,
    fN: [lerp(2, -4.5, k1), lerp(-2, -1.6, k1)],
    fF: [lerp(-2, 4.5, k1), -2],
    droop: k2 * 0.35,
    mood: p < 0.2 ? 'hurt' : 'closed',
    alpha: p < 0.62 ? 1 : Math.max(0, 1 - (p - 0.62) / 0.38),
    slump: k2,
  };
}

/** Expanding ground shockwave ring (slams, landings). */
export function shockRing(ctx: Ctx, x: number, y: number, t: number, r: number, col: Hex = C.goldLight): void {
  if (t <= 0 || t >= 1) return;
  const rr = r * (0.3 + t * 0.7);
  ctx.save();
  ctx.globalAlpha *= 1 - t;
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.4 * (1 - t) + 0.6;
  ctx.beginPath();
  ctx.ellipse(x, y, rr, rr * 0.34, 0, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha *= 0.5;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(x, y, rr * 0.7, rr * 0.24, 0, 0, TAU);
  ctx.stroke();
  ctx.restore();
}
