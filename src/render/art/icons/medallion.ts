// UI icon kit: round medallion badges (bevelled bronze / gold rim, recessed
// painted field, glass glint) plus chunky symbol helpers shared by every
// `icon:<id>` painter. Icons are 48x48 with the anchor at the centre (24, 24),
// so painters draw around (0, 0). The field is a circle of radius RI; keep
// symbols inside about +-15 so they read at 32px.

import { registerSprite } from '../../sprites';
import { at, blob, circle, ellipse, flat, poly, rrect, smooth, TAU, type Ctx } from '../kit';
import { C, INK, mix, shade, tint, type Hex } from '../palette';

/** Outer rim radius. */
export const RO = 22.4;
/** Painted field radius. */
export const RI = 18;

export interface Field {
  /** Light centre colour (top-left). */
  hi: Hex;
  /** Dark edge colour. */
  lo: Hex;
}

export const FIELD = {
  green: { hi: '#7cc65a', lo: '#1a4420' },
  forest: { hi: '#62a84c', lo: '#123418' },
  earth: { hi: '#d6a05a', lo: '#4a2610' },
  venom: { hi: '#a670d6', lo: '#260e3c' },
  teal: { hi: '#5cbac4', lo: '#0f3240' },
  sky: { hi: '#94d2f6', lo: '#1c4884' },
  blue: { hi: '#649ae4', lo: '#142352' },
  steel: { hi: '#94abc8', lo: '#212c46' },
  crimson: { hi: '#e2604e', lo: '#460c14' },
  violet: { hi: '#a878ee', lo: '#22104e' },
  frost: { hi: '#8ad8f6', lo: '#123670' },
  necro: { hi: '#62b072', lo: '#0c2414' },
  night: { hi: '#5f6fd0', lo: '#0e1036' },
  ember: { hi: '#e87a40', lo: '#52160e' },
  amber: { hi: '#f0bc5c', lo: '#683010' },
  storm: { hi: '#6484e6', lo: '#0e1646' },
  char: { hi: '#84483a', lo: '#1a0a08' },
  thistle: { hi: '#b884d2', lo: '#341244' },
  parch: { hi: '#fbeec6', lo: '#b48c4e' },
  navy: { hi: '#5a7cc6', lo: '#101a40' },
} satisfies Record<string, Field>;

export type Metal = 'gold' | 'bronze';
const METAL: Record<Metal, [Hex, Hex, Hex, Hex]> = {
  gold: ['#fff6cc', '#f6c84e', '#c48a22', '#6a3c0c'],
  bronze: ['#f8cf9c', '#cd8a48', '#8f5826', '#46240c'],
};

/** Path that is `outer` minus `inner` (for crescents and rings). */
function minus(outer: Path2D, inner: Path2D): Path2D {
  const q = new Path2D();
  q.addPath(outer);
  q.addPath(inner);
  return q;
}

function badgeBase(ctx: Ctx, field: Field, metal: Metal, ornate: boolean): void {
  const m = METAL[metal];
  // Drop shadow.
  ctx.fillStyle = 'rgba(28,14,8,0.42)';
  ctx.fill(circle(0.4, 1.2, RO));
  // Convex metal ring: bright top-left, dark bottom-right.
  const g = ctx.createLinearGradient(-RO * 0.6, -RO, RO * 0.6, RO);
  g.addColorStop(0, m[0]);
  g.addColorStop(0.32, m[1]);
  g.addColorStop(0.7, m[2]);
  g.addColorStop(1, m[3]);
  ctx.fillStyle = g;
  ctx.fill(circle(0, 0, RO));
  // Concave inner lip: the reverse gradient makes the field look recessed.
  const g2 = ctx.createLinearGradient(-RI, -RI, RI, RI);
  g2.addColorStop(0, m[3]);
  g2.addColorStop(0.55, m[2]);
  g2.addColorStop(1, m[0]);
  ctx.fillStyle = g2;
  ctx.fill(circle(0, 0, RI + 1.7));
  ctx.strokeStyle = shade(m[2], 0.35);
  ctx.lineWidth = 0.7;
  ctx.stroke(circle(0, 0, RI + 1.7));
  if (ornate) {
    // Gold studs around the ring for hero powers.
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + TAU / 16;
      const x = Math.cos(a) * (RO - 2.1);
      const y = Math.sin(a) * (RO - 2.1);
      flat(ctx, circle(x, y, 1.35), m[2], INK, 0.7);
      flat(ctx, circle(x - 0.4, y - 0.45, 0.55), m[0], false);
    }
  } else if (metal === 'bronze') {
    // Four rivets.
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + TAU / 8;
      const x = Math.cos(a) * (RO - 2.1);
      const y = Math.sin(a) * (RO - 2.1);
      flat(ctx, circle(x, y, 1.1), m[2], INK, 0.6);
      flat(ctx, circle(x - 0.35, y - 0.35, 0.45), m[0], false);
    }
  }
  // Field.
  const fg = ctx.createRadialGradient(-5, -7, 0.5, 0, 0, RI * 1.2);
  fg.addColorStop(0, tint(field.hi, 0.18));
  fg.addColorStop(0.5, mix(field.hi, field.lo, 0.3));
  fg.addColorStop(1, field.lo);
  ctx.fillStyle = fg;
  ctx.fill(circle(0, 0, RI));
  // Recess shadow on the top-left inner edge.
  ctx.save();
  ctx.clip(circle(0, 0, RI));
  const big = new Path2D();
  big.rect(-40, -40, 80, 80);
  ctx.fillStyle = 'rgba(16,6,14,0.38)';
  ctx.fill(minus(big, circle(1.5, 1.9, RI)), 'evenodd');
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke(circle(0, 0, RI));
  ctx.lineWidth = 1.9;
  ctx.stroke(circle(0, 0, RO));
}

function badgeGlint(ctx: Ctx): void {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,252,232,0.92)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, RO - 2, Math.PI * 1.1, Math.PI * 1.36);
  ctx.stroke();
  const a = Math.PI * 1.46;
  ctx.fillStyle = '#ffffff';
  ctx.fill(circle(Math.cos(a) * (RO - 2), Math.sin(a) * (RO - 2), 0.95));
  // Faint glass sheen across the top of the field.
  ctx.clip(circle(0, 0, RI - 0.6));
  ctx.fillStyle = 'rgba(255,255,255,0.11)';
  ctx.fill(ellipse(-3, -11, 13, 5.5, -0.35));
  ctx.restore();
}

export interface MedalOpts {
  /** Studded rim (hero powers). */
  ornate?: boolean;
  /** Clip the symbol to the field. */
  clip?: boolean;
}

/** Register a medallion icon. */
export function medal(id: string, field: Field, metal: Metal, sym: (ctx: Ctx) => void, opts: MedalOpts = {}): void {
  registerSprite(`icon:${id}`, {
    w: 48,
    h: 48,
    ax: 24,
    ay: 24,
    frames: { idle: 1 },
    paint: (ctx) => {
      badgeBase(ctx, field, metal, !!opts.ornate);
      ctx.save();
      if (opts.clip) ctx.clip(circle(0, 0, RI - 0.3));
      sym(ctx);
      ctx.restore();
      badgeGlint(ctx);
    },
  });
}

/** Register a standalone (badge-less) glyph icon, e.g. HUD stat symbols. */
export function glyph(id: string, sym: (ctx: Ctx) => void): void {
  registerSprite(`icon:${id}`, { w: 48, h: 48, ax: 24, ay: 24, frames: { idle: 1 }, paint: (ctx) => sym(ctx) });
}

/** Additive-free soft backlight that brightens the field behind a symbol. */
export function backlight(ctx: Ctx, x: number, y: number, r: number, color: Hex, alpha = 0.55): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `${color}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`);
  g.addColorStop(1, `${color}00`);
  ctx.fillStyle = g;
  ctx.fill(circle(x, y, r));
}

/** Drop shadow cast by a symbol shape onto the field. */
export function castShadow(ctx: Ctx, path: Path2D, dx = 1.2, dy = 1.6, alpha = 0.35): void {
  ctx.save();
  ctx.translate(dx, dy);
  ctx.fillStyle = `rgba(16,6,10,${alpha})`;
  ctx.fill(path);
  ctx.restore();
}

// ------------------------------------------------------------ symbol helpers

/** Stroke with an ink outline: thick ink pass, then the colour pass. */
export function oline(ctx: Ctx, path: Path2D, color: Hex, w: number, o = 1.3, ink: Hex | false = INK): void {
  if (ink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = w + o * 2;
    ctx.stroke(path);
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.stroke(path);
}

/** Simple path from move/line segments: [[x0, y0, x1, y1], ...]. */
export function segs(list: number[][]): Path2D {
  const p = new Path2D();
  for (const s of list) {
    p.moveTo(s[0], s[1]);
    for (let i = 2; i < s.length; i += 2) p.lineTo(s[i], s[i + 1]);
  }
  return p;
}

export interface ArrowOpts {
  head?: Hex;
  fletch?: Hex;
  shaft?: Hex;
  /** Head length / half-width. */
  hl?: number;
  hw?: number;
  /** Shaft radius. */
  r?: number;
  lw?: number;
  /** Fletching length (0 = none). */
  fl?: number;
}

/** An arrow from its tail (x0, y0) to its tip (x1, y1). */
export function arrow(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, o: ArrowOpts = {}): void {
  const L = Math.hypot(x1 - x0, y1 - y0);
  const a = Math.atan2(y1 - y0, x1 - x0);
  const hl = o.hl ?? 6.5;
  const hw = o.hw ?? 3.8;
  const r = o.r ?? 1.2;
  const lw = o.lw ?? 1.3;
  const fl = o.fl ?? 6.5;
  const fc = o.fletch ?? C.red;
  at(ctx, x0, y0, a, () => {
    if (fl > 0) {
      blob(ctx, poly([0.6, -r * 0.5, fl, -r * 0.5, fl - 2, -r - 3.3, -1.4, -r - 3.3]), { fill: fc, lw, so: [0.5, 0.7], lo: [0.4, 0.5] });
      blob(ctx, poly([0.6, r * 0.5, fl, r * 0.5, fl - 2, r + 3.3, -1.4, r + 3.3]), { fill: shade(fc, 0.18), lw, so: [0.5, 0.7], lo: [0.4, 0.5] });
    }
    blob(ctx, rrect(-0.4, -r, L - hl + 1.6, r * 2, r), { fill: o.shaft ?? C.woodLight, shade: C.wood, lw, so: [0.3, 0.7], lo: [0.3, 0.4] });
    blob(ctx, poly([L - hl, -hw, L, 0, L - hl, hw, L - hl + 1.8, 0]), { fill: o.head ?? C.steel, shade: C.steelShade, lw, so: [0.6, 0.9], lo: [0.5, 0.5] });
  });
}

const FLAME: [number, number][] = [
  [0, 0.03],
  [-0.4, -0.05],
  [-0.53, -0.36],
  [-0.38, -0.62],
  [-0.36, -0.84],
  [-0.36, -0.84],
  [-0.13, -0.56],
  [0.02, -1],
  [0.02, -1],
  [0.19, -0.58],
  [0.4, -0.78],
  [0.4, -0.78],
  [0.53, -0.4],
  [0.4, -0.05],
];

/** Cartoon flame, base centre at (x, y), tongues pointing up. */
export function flamePath(x: number, y: number, w: number, h: number, lean = 0): Path2D {
  const pts: number[] = [];
  for (const [u, v] of FLAME) pts.push(x + u * w - v * lean * h, y + v * h);
  return smooth(pts);
}

/** Three-layer flame (red rim, orange body, yellow core). */
export function flame(ctx: Ctx, x: number, y: number, w: number, h: number, lean = 0, lw = 1.5): void {
  blob(ctx, flamePath(x, y, w, h, lean), { fill: '#f05a2a', shade: '#b8321e', light: '#ff9a48', lw, so: [1.2, 1.4] });
  flat(ctx, flamePath(x + w * 0.02, y - h * 0.03, w * 0.66, h * 0.7, lean), '#ff9a32', false);
  flat(ctx, flamePath(x + w * 0.03, y - h * 0.05, w * 0.36, h * 0.4, lean), '#ffe486', false);
}

/** n-pointed star path. */
export function starPath(x: number, y: number, r1: number, r2: number, n = 5, rot = -Math.PI / 2): Path2D {
  const pts: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r2 : r1;
    const a = rot + (i * Math.PI) / n;
    pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  return poly(pts);
}

/** Four-point twinkle. */
export function sparkle(ctx: Ctx, x: number, y: number, r: number, color: Hex = '#ffffff', ink: Hex | false = false): void {
  flat(ctx, starPath(x, y, r, r * 0.28, 4, 0), color, ink, 0.8);
}

/** Teardrop pointing up; (x, y) is the centre of the round bottom. */
export function dropPath(x: number, y: number, r: number): Path2D {
  const p = new Path2D();
  p.moveTo(x, y - r * 2.15);
  p.bezierCurveTo(x + r * 0.35, y - r * 1.4, x + r, y - r * 0.75, x + r, y);
  p.arc(x, y, r, 0, Math.PI, false);
  p.bezierCurveTo(x - r, y - r * 0.75, x - r * 0.35, y - r * 1.4, x, y - r * 2.15);
  p.closePath();
  return p;
}

/** Heart centred near (x, y); s ~ half-width. */
export function heartPath(x: number, y: number, s: number): Path2D {
  const p = new Path2D();
  p.moveTo(x, y - s * 0.42);
  p.bezierCurveTo(x - s * 0.18, y - s * 1.02, x - s * 1.08, y - s * 0.98, x - s * 1.02, y - s * 0.18);
  p.bezierCurveTo(x - s * 0.96, y + s * 0.38, x - s * 0.38, y + s * 0.72, x, y + s * 1.08);
  p.bezierCurveTo(x + s * 0.38, y + s * 0.72, x + s * 0.96, y + s * 0.38, x + s * 1.02, y - s * 0.18);
  p.bezierCurveTo(x + s * 1.08, y - s * 0.98, x + s * 0.18, y - s * 1.02, x, y - s * 0.42);
  p.closePath();
  return p;
}

/** Heater shield, top edge at y0, width w, height h. */
export function shieldPath(x: number, y0: number, w: number, h: number): Path2D {
  const p = new Path2D();
  const hw = w / 2;
  p.moveTo(x - hw, y0);
  p.quadraticCurveTo(x, y0 - h * 0.1, x + hw, y0);
  p.lineTo(x + hw, y0 + h * 0.34);
  p.quadraticCurveTo(x + hw * 0.96, y0 + h * 0.78, x, y0 + h);
  p.quadraticCurveTo(x - hw * 0.96, y0 + h * 0.78, x - hw, y0 + h * 0.34);
  p.closePath();
  return p;
}

/** Lightning bolt roughly spanning +-15 vertically, scaled by s. */
export function boltPath(x: number, y: number, s = 1): Path2D {
  const b = [3.5, -15, -7.5, 1.5, -0.8, 1.5, -4.5, 15, 8.5, -3.2, 1.6, -3.2, 7, -15];
  return poly(b.map((v, i) => (i % 2 ? y + v * s : x + v * s)));
}

/** Sword pointing up (-y) with the crossguard at (0, 0) in a rotated frame. */
export function sword(ctx: Ctx, x: number, y: number, len: number, rot: number, o: { blade?: Hex; guard?: Hex; w?: number; lw?: number } = {}): void {
  const w = o.w ?? 2.4;
  const lw = o.lw ?? 1.4;
  at(ctx, x, y, rot, () => {
    blob(ctx, poly([-w, 0.5, -w, -len + w * 2, 0, -len, w, -len + w * 2, w, 0.5]), { fill: o.blade ?? C.steel, shade: C.steelShade, light: C.steelLight, lw, so: [0.8, 0.6], lo: [0.7, 0.5] });
    ctx.strokeStyle = C.steelLight;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-w * 0.35, -1.5);
    ctx.lineTo(-w * 0.35, -len + w * 2.4);
    ctx.stroke();
    blob(ctx, rrect(-1.3, 1.8, 2.6, 6.2, 1), { fill: C.leather, shade: C.leatherShade, lw: lw * 0.85, so: [0.5, 0.5], lo: [0.3, 0.3] });
    blob(ctx, rrect(-w - 3.6, -0.6, (w + 3.6) * 2, 3, 1.5), { fill: o.guard ?? C.gold, shade: C.goldShade, lw: lw * 0.9, so: [0.6, 0.8], lo: [0.4, 0.4] });
    blob(ctx, circle(0, 9.2, 1.9), { fill: o.guard ?? C.gold, shade: C.goldShade, lw: lw * 0.85, so: [0.5, 0.6], lo: [0.3, 0.3] });
  });
}

/** Leaf with a pointed tip; base at (x, y), pointing along `ang`. */
export function leaf(ctx: Ctx, x: number, y: number, len: number, ang: number, fill: Hex = C.leaf, lw = 1.1): void {
  at(ctx, x, y, ang, () => {
    blob(ctx, smooth([0, 0, 0, 0, len * 0.45, -len * 0.36, len, 0, len, 0, len * 0.5, len * 0.34]), { fill, lw, so: [0.6, 0.8], lo: [0.4, 0.5] });
    ctx.strokeStyle = shade(fill, 0.35);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(len * 0.1, 0);
    ctx.lineTo(len * 0.8, 0);
    ctx.stroke();
  });
}

/** Cartoon skull centred near (x, y), ~22 x 25 at s = 1. */
export function skull(ctx: Ctx, x: number, y: number, s = 1, bone: Hex = '#f3e8cc', lw = 1.7): void {
  at(
    ctx,
    x,
    y,
    0,
    () => {
      const head = smooth([0, -13.5, 8.5, -12.5, 11.5, -5, 10.5, 2, 7.5, 5, 6.5, 10, 2.5, 11.8, -2.5, 11.8, -6.5, 10, -7.5, 5, -10.5, 2, -11.5, -5, -8.5, -12.5]);
      blob(ctx, head, { fill: bone, shade: '#bfa982', light: '#fffaf0', lw: lw / s, so: [2, 2.4], lo: [1.4, 1.6] });
      // Eye sockets.
      flat(ctx, ellipse(-4.4, -1.2, 3.5, 3.9, 0.25), '#3a2018', INK, 1 / s);
      flat(ctx, ellipse(4.4, -1.2, 3.5, 3.9, -0.25), '#3a2018', INK, 1 / s);
      flat(ctx, circle(-3.6, -2.2, 1.1), '#ffffff', false);
      flat(ctx, circle(5.2, -2.2, 1.1), '#ffffff', false);
      // Nose.
      flat(ctx, poly([0, 2.8, -1.8, 5.8, 1.8, 5.8]), '#3a2018', INK, 0.8 / s);
      // Teeth.
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1 / s;
      ctx.beginPath();
      ctx.moveTo(-5, 8.2);
      ctx.lineTo(5, 8.2);
      for (const tx of [-2.6, 0, 2.6]) {
        ctx.moveTo(tx, 6.6);
        ctx.lineTo(tx, 10.4);
      }
      ctx.stroke();
      // A little crack for personality.
      ctx.lineWidth = 0.9 / s;
      ctx.beginPath();
      ctx.moveTo(3, -13.2);
      ctx.lineTo(4.4, -10);
      ctx.lineTo(2.8, -8.4);
      ctx.stroke();
    },
    s,
  );
}

/** Snowflake path (six arms with side branches). */
export function snowflakePath(x: number, y: number, r: number): Path2D {
  const p = new Path2D();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU - Math.PI / 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    p.moveTo(x, y);
    p.lineTo(x + ca * r, y + sa * r);
    const bx = x + ca * r * 0.55;
    const by = y + sa * r * 0.55;
    for (const d of [-1, 1]) {
      const b = a + d * 0.8;
      p.moveTo(bx, by);
      p.lineTo(bx + Math.cos(b) * r * 0.34, by + Math.sin(b) * r * 0.34);
    }
  }
  return p;
}

/** A gold coin face-on with thickness, centred at (x, y). */
export function coin(ctx: Ctx, x: number, y: number, r: number, lw = 1.6): void {
  // Edge (thickness) below.
  blob(ctx, ellipse(x, y + r * 0.16, r, r), { fill: C.goldShade, shade: '#8a5a14', light: false, lw });
  blob(ctx, circle(x, y, r), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw, so: [r * 0.12, r * 0.14], lo: [r * 0.1, r * 0.1] });
  ctx.strokeStyle = C.goldShade;
  ctx.lineWidth = Math.max(0.8, r * 0.09);
  ctx.stroke(circle(x, y, r * 0.72));
  // Embossed star.
  flat(ctx, starPath(x + r * 0.05, y + r * 0.06, r * 0.46, r * 0.2), C.goldShade, false);
  flat(ctx, starPath(x - r * 0.02, y - r * 0.02, r * 0.46, r * 0.2), C.goldLight, false);
}

export { circle, ellipse, poly, rrect, smooth };
