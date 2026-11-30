// Shared painting helpers for the militia + artillery tower families:
// materials (logs, stone courses, thatch, roof tiles, planks), cloth
// (pennants, banners, bunting), smoke, doors, windows and torches.
// Everything here draws in tower space: (0, 0) = build-pad centre, y down.

import { blob, capsule, circle, ellipse, flat, glow, groundShadow, poly, prand, rrect, smooth, TAU, wave, type Ctx, type Look } from '../kit';
import { C, INK, mix, rgba, shade, tint, type Hex } from '../palette';

export const PI = Math.PI;

/** Run fn clipped to a path. */
export function clipTo(ctx: Ctx, path: Path2D, fn: () => void): void {
  ctx.save();
  ctx.clip(path);
  fn();
  ctx.restore();
}

/** Outline a path. */
export function ink(ctx: Ctx, path: Path2D, lw = 1.8, col: Hex = INK): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.stroke(path);
}

/** A stroked polyline (thin detail lines). */
export function strokes(ctx: Ctx, segs: number[][], col: Hex, lw = 1): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.beginPath();
  for (const s of segs) {
    ctx.moveTo(s[0], s[1]);
    for (let i = 2; i < s.length; i += 2) ctx.lineTo(s[i], s[i + 1]);
  }
  ctx.stroke();
}

// ------------------------------------------------------------ drums / plinths

/** Front band of an elliptical drum between the bottom ellipse (yb) and top ellipse (yt). */
export function drumSide(rx: number, ry: number, yb: number, yt: number, cx = 0): Path2D {
  const p = new Path2D();
  p.ellipse(cx, yb, rx, ry, 0, 0, PI);
  p.lineTo(cx - rx, yt);
  p.ellipse(cx, yt, rx, ry, 0, PI, 0, true);
  p.closePath();
  return p;
}

export interface PlinthOpts {
  rx: number;
  ry: number;
  /** Height of the side band. */
  h: number;
  side: Hex;
  top: Hex;
  courses?: number;
  blocks?: number;
  seed?: number;
  /** Optional trim ring colour along the top rim (tier 3 gold). */
  trim?: Hex;
  /** Paint the top face (default true). */
  topFace?: boolean;
  shadow?: boolean;
  cx?: number;
  yb?: number;
}

/** Dressed-stone drum: ground shadow, coursed side blocks, flat top. Returns the top-face centre y. */
export function plinth(ctx: Ctx, o: PlinthOpts): number {
  const { rx, ry, h } = o;
  const cx = o.cx ?? 0;
  const yb = o.yb ?? 0;
  const yt = yb - h;
  const courses = o.courses ?? 2;
  const blocks = o.blocks ?? 8;
  const rnd = prand(o.seed ?? 7);
  if (o.shadow !== false) groundShadow(ctx, rx + 9, ry + 5, 0.36, cx, yb + 2);
  const side = drumSide(rx, ry, yb, yt, cx);
  ctx.fillStyle = o.side;
  ctx.fill(side);
  // Blocks, course by course.
  clipTo(ctx, side, () => {
    for (let j = 0; j < courses; j++) {
      const y0 = yb - (j / courses) * h;
      const y1 = yb - ((j + 1) / courses) * h;
      const off = (j % 2) * 0.5;
      for (let k = -1; k < blocks + 1; k++) {
        const a0 = Math.max(0, Math.min(PI, ((k + off) / blocks) * PI));
        const a1 = Math.max(0, Math.min(PI, ((k + 1 + off) / blocks) * PI));
        if (a1 - a0 < 0.01) continue;
        const bp = new Path2D();
        bp.ellipse(cx, y0, rx, ry, 0, a0, a1);
        bp.ellipse(cx, y1, rx, ry, 0, a1, a0, true);
        bp.closePath();
        const jit = rnd();
        ctx.fillStyle = jit < 0.33 ? tint(o.side, 0.12) : jit < 0.66 ? o.side : shade(o.side, 0.1);
        ctx.fill(bp);
        // Top highlight lip on each block.
        ctx.strokeStyle = rgba(tint(o.side, 0.5), 0.55);
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(cx, y1 + 0.7, rx, ry, 0, a0 + 0.04, a1 - 0.04);
        ctx.stroke();
        ctx.strokeStyle = shade(o.side, 0.38);
        ctx.lineWidth = 0.9;
        ctx.stroke(bp);
      }
    }
    // Darken the right flank (light from the top-left).
    const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.12)');
    g.addColorStop(0.55, 'rgba(43,24,48,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.3)');
    ctx.fillStyle = g;
    ctx.fill(side);
  });
  ink(ctx, side, 1.8);
  if (o.topFace !== false) {
    blob(ctx, ellipse(cx, yt, rx, ry), { fill: o.top, so: [1.2, 1.6], lo: [1.6, 1.8], lw: 1.8 });
  }
  if (o.trim) {
    ctx.strokeStyle = o.trim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(cx, yt + 1.6, rx - 0.6, ry - 0.4, 0, 0.05, PI - 0.05);
    ctx.stroke();
    ctx.strokeStyle = tint(o.trim, 0.5);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.ellipse(cx, yt + 1.1, rx - 0.8, ry - 0.6, 0, 0.3, PI * 0.6);
    ctx.stroke();
  }
  return yt;
}

/** Rough earth mound ringed with round fieldstones (tier 1). Returns top y. */
export function fieldstoneBase(ctx: Ctx, rx = 31, ry = 12.5, h = 4, earth: Hex = C.dirt, seed = 3): number {
  const rnd = prand(seed);
  groundShadow(ctx, rx + 9, ry + 5, 0.36, 0, 2);
  const yt = -h;
  // Back rim stones (behind the top).
  const stones: [number, number, number][] = [];
  for (let i = 0; i < 13; i++) {
    const a = PI + (i / 12) * PI;
    stones.push([Math.cos(a) * (rx - 1), yt + Math.sin(a) * (ry - 1), 2.6 + rnd() * 1.6]);
  }
  for (const [x, y, r] of stones) blob(ctx, ellipse(x, y, r * 1.2, r * 0.9), { fill: mix(C.stone, C.stoneShade, rnd() * 0.5), lw: 1.3, so: [0.8, 1] });
  // Earth mound.
  const side = drumSide(rx, ry, 0, yt);
  flat(ctx, side, shade(earth, 0.22), false);
  blob(ctx, ellipse(0, yt, rx, ry), { fill: earth, shade: shade(earth, 0.15), light: tint(earth, 0.3), so: [1, 1.4], ink: false });
  flat(ctx, ellipse(-4, yt - 1, rx * 0.55, ry * 0.45), rgba(tint(earth, 0.35), 0.5), false);
  ink(ctx, side, 1.8);
  // Pebbles on the top.
  for (let i = 0; i < 7; i++) {
    const a = rnd() * TAU;
    const d = 0.3 + rnd() * 0.5;
    flat(ctx, ellipse(Math.cos(a) * rx * d, yt + Math.sin(a) * ry * d, 1.2, 0.7), shade(earth, 0.3), false);
  }
  // Front rim stones, chunky and outlined.
  for (let i = 0; i < 11; i++) {
    const a = (i / 10) * PI;
    const r = 3 + rnd() * 1.8;
    const x = Math.cos(a) * (rx - 0.5);
    const y = Math.sin(a) * (ry - 0.5) + yt * 0.4;
    blob(ctx, ellipse(x, y, r * 1.25, r * 0.95), { fill: mix(C.stone, C.stoneLight, rnd() * 0.5), shade: C.stoneShade, lw: 1.4, so: [1, 1.2] });
  }
  return yt;
}

// ------------------------------------------------------------ wood

export const WOOD: Look = { fill: C.wood, shade: C.woodShade, light: C.woodLight };

/** A vertical log (post). Pointed = sharpened tip, else a cut end. */
export function logPost(ctx: Ctx, x: number, yb: number, yt: number, r: number, o: { fill?: Hex; pointed?: boolean; tip?: Hex; lw?: number; lean?: number } = {}): void {
  const fill = o.fill ?? C.wood;
  const lean = o.lean ?? 0;
  const xt = x + lean;
  const lw = o.lw ?? 1.5;
  if (o.pointed) {
    const tip = 3.2 + r * 0.9;
    const body = poly([x - r, yb, xt - r, yt + tip, xt, yt, xt + r, yt + tip, x + r, yb]);
    blob(ctx, body, { fill, shade: shade(fill, 0.3), light: tint(fill, 0.3), lw, so: [1.1, 0.8], lo: [0.9, 0.6] });
    // Sharpened facet (light, fresh-cut wood) + optional painted tip.
    flat(ctx, poly([xt - r * 0.9, yt + tip * 0.95, xt, yt + 0.6, xt + r * 0.15, yt + tip * 0.95]), o.tip ?? tint(fill, 0.45), false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = lw;
    ctx.stroke(body);
  } else {
    blob(ctx, rrect(Math.min(x, xt) - r, yt, r * 2 + Math.abs(lean), yb - yt, r * 0.6), { fill, shade: shade(fill, 0.3), light: tint(fill, 0.3), lw, so: [1.1, 0.8], lo: [0.9, 0.6] });
    blob(ctx, ellipse(xt, yt + r * 0.35, r * 0.95, r * 0.45), { fill: tint(fill, 0.45), shade: false, light: false, lw: 1 });
    flat(ctx, ellipse(xt, yt + r * 0.35, r * 0.35, r * 0.16), shade(fill, 0.2), false);
  }
  // Grain.
  ctx.strokeStyle = shade(fill, 0.35);
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.25, yb - 2);
  ctx.lineTo(x - r * 0.25 + lean * 0.6, yt + (yb - yt) * 0.45);
  ctx.stroke();
}

/** A horizontal log (rail / beam), with cut ends showing rings. */
export function logBeam(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, r: number, fill: Hex = C.wood, ends = true): void {
  blob(ctx, capsule(x0, y0, x1, y1, r), { fill, shade: shade(fill, 0.3), light: tint(fill, 0.3), lw: 1.4, so: [0.6, 1], lo: [0.4, 0.8] });
  if (ends) {
    flat(ctx, ellipse(x1, y1, r * 0.55, r * 0.85), tint(fill, 0.45), INK, 1);
    flat(ctx, ellipse(x1, y1, r * 0.2, r * 0.32), shade(fill, 0.2), false);
  }
}

/** Planks clipped into a path: vertical boards with seams and nails. */
export function planks(ctx: Ctx, path: Path2D, x0: number, x1: number, y0: number, y1: number, w: number, fill: Hex, seed = 1): void {
  const rnd = prand(seed);
  clipTo(ctx, path, () => {
    for (let x = x0; x < x1; x += w) {
      ctx.fillStyle = mix(fill, rnd() < 0.5 ? shade(fill, 0.25) : tint(fill, 0.2), rnd() * 0.6);
      ctx.fillRect(x, y0, w, y1 - y0);
      ctx.fillStyle = rgba(tint(fill, 0.5), 0.5);
      ctx.fillRect(x + 0.4, y0, 0.8, y1 - y0);
    }
    ctx.strokeStyle = shade(fill, 0.45);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = x0 + w; x < x1; x += w) {
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
    }
    ctx.stroke();
  });
}

// ------------------------------------------------------------ stone

/** Coursed stone blocks clipped into a path (front-facing wall). */
export function stoneWall(ctx: Ctx, path: Path2D, x0: number, y0: number, x1: number, y1: number, bw: number, bh: number, base: Hex, seed = 1, mortar?: Hex): void {
  const rnd = prand(seed);
  clipTo(ctx, path, () => {
    ctx.fillStyle = mortar ?? shade(base, 0.35);
    ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    let row = 0;
    for (let y = y1; y > y0 - bh; y -= bh, row++) {
      let x = x0 - (row % 2 ? bw * 0.5 : 0) - rnd() * 2;
      while (x < x1) {
        const w = bw * (0.75 + rnd() * 0.5);
        const j = rnd();
        const col = j < 0.3 ? tint(base, 0.14) : j < 0.75 ? base : shade(base, 0.1);
        const r = rrect(x + 0.5, y - bh + 0.5, w - 1, bh - 1, 1.2);
        ctx.fillStyle = col;
        ctx.fill(r);
        // Top-left light lip, bottom-right shade lip.
        ctx.fillStyle = rgba(tint(base, 0.55), 0.6);
        ctx.fillRect(x + 1, y - bh + 0.8, w - 2.4, 0.9);
        ctx.fillStyle = rgba(shade(base, 0.4), 0.5);
        ctx.fillRect(x + 1.2, y - 1.6, w - 2.2, 0.9);
        x += w;
      }
    }
  });
}

/** Big irregular fieldstones (tier-1 walls). */
export function rubbleWall(ctx: Ctx, path: Path2D, x0: number, y0: number, x1: number, y1: number, s: number, base: Hex, seed = 1): void {
  const rnd = prand(seed);
  clipTo(ctx, path, () => {
    ctx.fillStyle = shade(base, 0.4);
    ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    let row = 0;
    for (let y = y1 + s * 0.3; y > y0 - s; y -= s * 0.8, row++) {
      for (let x = x0 - (row % 2) * s * 0.5; x < x1 + s; x += s * (0.85 + rnd() * 0.3)) {
        const r = s * (0.45 + rnd() * 0.12);
        blob(ctx, ellipse(x, y - r * 0.6, r, r * 0.72), { fill: mix(base, rnd() < 0.5 ? C.stoneLight : C.stoneShade, rnd() * 0.45), shade: shade(base, 0.25), lw: 0.9, so: [0.8, 0.9], lo: [0.7, 0.7] });
      }
    }
  });
}

// ------------------------------------------------------------ roofs

/** Fill a roof path with straw: base colour, then strands converging toward (fx, fy). */
export function thatch(ctx: Ctx, path: Path2D, x0: number, y0: number, x1: number, y1: number, base: Hex, seed = 1, fx?: number, fy?: number, moss?: Hex): void {
  const rnd = prand(seed);
  flat(ctx, path, base, false);
  clipTo(ctx, path, () => {
    const n = Math.round((x1 - x0) * 1.4);
    for (let i = 0; i < n; i++) {
      const x = x0 + rnd() * (x1 - x0);
      const y = y0 + rnd() * (y1 - y0);
      const len = 3 + rnd() * 4;
      let dx = 0;
      let dy = -1;
      if (fx !== undefined && fy !== undefined) {
        const l = Math.hypot(fx - x, fy - y) || 1;
        dx = (fx - x) / l;
        dy = (fy - y) / l;
      }
      const c = rnd();
      ctx.strokeStyle = c < 0.45 ? shade(base, 0.28) : c < 0.8 ? tint(base, 0.32) : shade(base, 0.5);
      ctx.lineWidth = 0.7 + rnd() * 0.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dx * len, y + dy * len);
      ctx.stroke();
    }
    if (moss) {
      for (let i = 0; i < 6; i++) {
        const x = x0 + rnd() * (x1 - x0);
        const y = y0 + (0.3 + rnd() * 0.6) * (y1 - y0);
        blob(ctx, smooth([x - 4, y, x - 2, y - 2.4, x + 2, y - 2.6, x + 4.5, y - 0.5, x + 2, y + 1.6, x - 2, y + 1.4]), { fill: moss, shade: shade(moss, 0.3), light: tint(moss, 0.3), ink: false, so: [0.8, 1], lo: [0.6, 0.6] });
      }
    }
    // Top-left light wash, bottom-right shade.
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(255,246,220,0.22)');
    g.addColorStop(0.5, 'rgba(255,246,220,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.28)');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  });
}

/** Shaggy fringe along a roof's lower edge (thatch eaves). Points = the edge line. */
export function fringe(ctx: Ctx, pts: number[], base: Hex, depth = 3, step = 3, band = 2.5): void {
  // Resample the edge polyline every `step` px.
  const s: number[] = [];
  for (let i = 0; i < pts.length - 2; i += 2) {
    const ax = pts[i];
    const ay = pts[i + 1];
    const bx = pts[i + 2];
    const by = pts[i + 3];
    const k = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
    for (let j = 0; j < k; j++) s.push(ax + ((bx - ax) * j) / k, ay + ((by - ay) * j) / k);
  }
  s.push(pts[pts.length - 2], pts[pts.length - 1]);
  const p = new Path2D();
  p.moveTo(s[0], s[1] - band);
  for (let i = 2; i < s.length; i += 2) p.lineTo(s[i], s[i + 1] - band);
  for (let i = s.length - 2; i >= 2; i -= 2) {
    const mx = (s[i] + s[i - 2]) / 2;
    const my = (s[i + 1] + s[i - 1]) / 2 + depth * (0.8 + ((i / 2) % 3) * 0.2);
    p.quadraticCurveTo(mx, my, s[i - 2], s[i - 1]);
  }
  p.closePath();
  blob(ctx, p, { fill: base, shade: shade(base, 0.28), light: false, lw: 1.4, so: [0.4, 1.6] });
  // Straw strands in the fringe.
  clipTo(ctx, p, () => {
    ctx.strokeStyle = shade(base, 0.35);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (let i = 0; i < s.length; i += 2) {
      ctx.moveTo(s[i] + 0.8, s[i + 1] - band);
      ctx.lineTo(s[i] + 0.6, s[i + 1] + depth * 0.7);
    }
    ctx.stroke();
  });
}

/** Scalloped tile rows clipped into a roof path. Rows run horizontally. */
export function tiles(ctx: Ctx, path: Path2D, x0: number, y0: number, x1: number, y1: number, rowH: number, tw: number, base: Hex, seed = 1): void {
  const rnd = prand(seed);
  ctx.fillStyle = base;
  ctx.fill(path);
  clipTo(ctx, path, () => {
    let row = 0;
    for (let y = y0; y < y1 + rowH; y += rowH, row++) {
      const off = (row % 2) * tw * 0.5;
      for (let x = x0 - tw + off; x < x1 + tw; x += tw) {
        const j = rnd();
        const col = j < 0.25 ? tint(base, 0.15) : j < 0.8 ? base : shade(base, 0.12);
        const t = new Path2D();
        t.moveTo(x, y - 0.5);
        t.lineTo(x, y + rowH * 0.55);
        t.quadraticCurveTo(x + tw * 0.5, y + rowH * 1.35, x + tw, y + rowH * 0.55);
        t.lineTo(x + tw, y - 0.5);
        t.closePath();
        ctx.fillStyle = col;
        ctx.fill(t);
        ctx.strokeStyle = shade(base, 0.42);
        ctx.lineWidth = 0.8;
        ctx.stroke(t);
        ctx.fillStyle = rgba(tint(base, 0.6), 0.55);
        ctx.fillRect(x + 0.9, y + 0.4, tw * 0.28, rowH * 0.35);
      }
    }
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.16)');
    g.addColorStop(0.6, 'rgba(43,24,48,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.25)');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  });
  ink(ctx, path, 1.8);
}

/** Conical roof path: apex (ax, ay), base ellipse at (cx, cy) rx × ry (front arc is the bottom edge). */
export function conePath(cx: number, cy: number, rx: number, ry: number, ax: number, ay: number): Path2D {
  const p = new Path2D();
  p.moveTo(cx - rx, cy);
  p.quadraticCurveTo(cx - rx * 0.45, cy - (cy - ay) * 0.45, ax, ay);
  p.quadraticCurveTo(cx + rx * 0.45, cy - (cy - ay) * 0.45, cx + rx, cy);
  p.ellipse(cx, cy, rx, ry, 0, 0, PI);
  p.closePath();
  return p;
}

/** Tiled cone (turret caps) with vertical shading bands and a finial. */
export function cone(ctx: Ctx, cx: number, cy: number, rx: number, ry: number, ay: number, base: Hex, finial: Hex = C.gold, seed = 1): void {
  const p = conePath(cx, cy, rx, ry, cx, ay);
  const rnd = prand(seed);
  ctx.fillStyle = base;
  ctx.fill(p);
  clipTo(ctx, p, () => {
    // Shingle rows following the base curve.
    const rows = Math.max(3, Math.round((cy - ay) / 4));
    for (let i = 0; i < rows; i++) {
      const t = i / rows;
      const y = cy - (cy - ay) * t;
      const w = rx * (1 - t);
      for (let k = -6; k <= 6; k++) {
        const x = cx + (k + (i % 2) * 0.5) * Math.max(2.2, w / 3.2);
        if (Math.abs(x - cx) > w + 2) continue;
        ctx.fillStyle = rnd() < 0.3 ? tint(base, 0.14) : base;
        ctx.beginPath();
        ctx.ellipse(x, y + ry * (1 - t) * 0.9, Math.max(1.2, w / 6.4), 2.2, 0, 0, PI);
        ctx.fill();
        ctx.strokeStyle = shade(base, 0.4);
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
    }
    const g = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.35)');
    g.addColorStop(0.4, 'rgba(255,246,220,0.05)');
    g.addColorStop(1, 'rgba(43,24,48,0.4)');
    ctx.fillStyle = g;
    ctx.fill(p);
  });
  ink(ctx, p, 1.7);
  // Finial.
  flat(ctx, capsule(cx, ay + 1, cx, ay - 5, 0.8), shade(finial, 0.2), INK, 1);
  blob(ctx, circle(cx, ay - 6, 1.9), { fill: finial, lw: 1.1, so: [0.6, 0.7], lo: [0.5, 0.5] });
}

// ------------------------------------------------------------ cloth

/** Pole + flapping pennant. Returns the pole top. */
export function pennant(
  ctx: Ctx,
  x: number,
  yb: number,
  h: number,
  p: number,
  fill: Hex,
  o: { len?: number; w?: number; swallow?: boolean; stripe?: Hex; pole?: Hex; knob?: Hex; phase?: number; dir?: number; amp?: number } = {},
): [number, number] {
  const top = yb - h;
  const len = o.len ?? 16;
  const w = o.w ?? 7;
  const dir = o.dir ?? 1;
  const amp = o.amp ?? 2.2;
  const ph = o.phase ?? 0;
  flat(ctx, capsule(x, yb, x, top, 1.15), o.pole ?? C.woodShade, INK, 1.2);
  ctx.fillStyle = rgba(tint(o.pole ?? C.woodShade, 0.4), 0.8);
  ctx.fillRect(x - 0.7, top + 2, 0.6, h - 3);
  // Flag points: top edge forward, bottom edge back.
  const n = 5;
  const topE: number[] = [];
  const botE: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const fx = x + dir * (1 + len * t);
    const dy = wave(p, 1, ph - t * 0.6) * amp * t;
    const half = (w / 2) * (1 - t * 0.75);
    const cy = top + 1 + w / 2 + dy + t * 1.5;
    topE.push(fx, cy - half);
    botE.push(fx, cy + half);
  }
  const pts: number[] = [...topE];
  const tipX = topE[topE.length - 2];
  const tipY = (topE[topE.length - 1] + botE[botE.length - 1]) / 2;
  if (o.swallow) {
    pts.push(tipX - dir * len * 0.22, tipY);
  } else {
    pts.push(tipX + dir * 1.5, tipY);
  }
  for (let i = botE.length - 2; i >= 0; i -= 2) pts.push(botE[i], botE[i + 1]);
  const flag = poly(pts);
  blob(ctx, flag, { fill, shade: shade(fill, 0.3), light: tint(fill, 0.35), lw: 1.3, so: [0.8, 1.2], lo: [0.6, 0.8] });
  if (o.stripe) {
    clipTo(ctx, flag, () => {
      ctx.strokeStyle = o.stripe!;
      ctx.lineWidth = w * 0.3;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const fx = x + dir * (1 + len * t);
        const dy = wave(p, 1, ph - t * 0.6) * amp * t;
        const cy = top + 1 + w / 2 + dy + t * 1.5;
        if (i === 0) ctx.moveTo(fx, cy);
        else ctx.lineTo(fx, cy);
      }
      ctx.stroke();
    });
    ink(ctx, flag, 1.3);
  }
  blob(ctx, circle(x, top - 1, 1.8), { fill: o.knob ?? C.gold, lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  return [x, top];
}

/**
 * Hanging banner from a rod at (cx, top): width w, length h, gently swaying.
 * `emblem` paints in banner space centred on (cx, cy) after the cloth.
 */
export function banner(
  ctx: Ctx,
  cx: number,
  top: number,
  w: number,
  h: number,
  p: number,
  fill: Hex,
  trim: Hex,
  o: { emblem?: (cx: number, cy: number) => void; tail?: 'swallow' | 'point' | 'flat'; rod?: Hex; amp?: number; phase?: number } = {},
): void {
  const amp = o.amp ?? 1.2;
  const sway = wave(p, 1, o.phase ?? 0) * amp;
  const sway2 = wave(p, 1, (o.phase ?? 0) - 0.25) * amp * 0.6;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const yb = top + h;
  const pts: number[] = [x0, top + 1, x1, top + 1, x1 + sway2 * 0.5, top + h * 0.55, x1 + sway, yb];
  const tail = o.tail ?? 'swallow';
  if (tail === 'swallow') pts.push(cx + sway, yb - w * 0.38);
  else if (tail === 'point') pts.push(cx + sway, yb + w * 0.35);
  pts.push(x0 + sway, yb, x0 + sway2 * 0.5, top + h * 0.55);
  const cloth = poly(pts);
  blob(ctx, cloth, { fill, shade: shade(fill, 0.3), light: tint(fill, 0.3), lw: 1.5, so: [1.2, 1.4], lo: [1, 1] });
  // Fold shadows.
  clipTo(ctx, cloth, () => {
    ctx.strokeStyle = rgba(shade(fill, 0.4), 0.5);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.22, top + 3);
    ctx.quadraticCurveTo(cx - w * 0.2 + sway * 0.5, top + h * 0.6, cx - w * 0.25 + sway, yb);
    ctx.moveTo(cx + w * 0.24, top + 3);
    ctx.quadraticCurveTo(cx + w * 0.26 + sway * 0.5, top + h * 0.6, cx + w * 0.22 + sway, yb);
    ctx.stroke();
    // Trim border.
    ctx.strokeStyle = trim;
    ctx.lineWidth = Math.max(1.2, w * 0.1);
    ctx.stroke(cloth);
  });
  ink(ctx, cloth, 1.5);
  if (o.emblem) o.emblem(cx + sway * 0.4, top + h * 0.42);
  // Rod.
  flat(ctx, capsule(x0 - 2, top + 0.5, x1 + 2, top + 0.5, 1.3), o.rod ?? C.woodShade, INK, 1.1);
  blob(ctx, circle(x0 - 2.4, top + 0.5, 1.7), { fill: C.gold, lw: 1, so: [0.5, 0.5], lo: [0.4, 0.4] });
  blob(ctx, circle(x1 + 2.4, top + 0.5, 1.7), { fill: C.gold, lw: 1, so: [0.5, 0.5], lo: [0.4, 0.4] });
}

/** A string of little triangle flags hanging between two points. */
export function bunting(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, sag: number, cols: Hex[], p: number, n = 6): void {
  const pt = (t: number) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * PI) * sag];
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const [x, y] = pt(i / 12);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const [x, y] = pt(t);
    const sw = wave(p, 1, i * 0.3) * 0.8;
    flat(ctx, poly([x - 2, y, x + 2, y, x + sw, y + 4.2]), cols[i % cols.length], INK, 0.8);
  }
}

// ------------------------------------------------------------ smoke / fire

/** Looping smoke puffs rising from (x, y). Seamless over p in [0, 1). */
export function smoke(
  ctx: Ctx,
  x: number,
  y: number,
  p: number,
  o: { n?: number; rise?: number; drift?: number; r0?: number; r1?: number; col?: Hex; alpha?: number } = {},
): void {
  const n = o.n ?? 3;
  const rise = o.rise ?? 22;
  const drift = o.drift ?? 6;
  const r0 = o.r0 ?? 1.8;
  const r1 = o.r1 ?? 5.5;
  const col = o.col ?? '#ece4d6';
  const a0 = o.alpha ?? 0.92;
  for (let i = n - 1; i >= 0; i--) {
    const t = (p + i / n) % 1;
    const px = x + drift * t + Math.sin((t * 1.3 + i * 0.37) * TAU) * 1.1;
    const py = y - rise * t;
    const r = r0 + (r1 - r0) * t;
    ctx.globalAlpha = a0 * (t < 0.5 ? 1 : Math.max(0, 1 - (t - 0.5) / 0.5));
    puff(ctx, px, py, r, col);
  }
  ctx.globalAlpha = 1;
}

/** One cartoon smoke puff (a lumpy cloud). */
export function puff(ctx: Ctx, x: number, y: number, r: number, col: Hex = '#ece4d6'): void {
  const path = new Path2D();
  path.addPath(ellipse(x, y, r, r * 0.86));
  path.addPath(ellipse(x - r * 0.62, y + r * 0.22, r * 0.62, r * 0.55));
  path.addPath(ellipse(x + r * 0.6, y + r * 0.18, r * 0.66, r * 0.58));
  ctx.fillStyle = col;
  ctx.fill(path);
  clipTo(ctx, path, () => {
    ctx.fillStyle = shade(col, 0.22);
    ctx.beginPath();
    ctx.ellipse(x + r * 0.35, y + r * 0.55, r * 1.3, r * 0.6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.3, y - r * 0.42, r * 0.45, r * 0.28, -0.3, 0, TAU);
    ctx.fill();
  });
  ctx.strokeStyle = mix(col, INK, 0.45);
  ctx.lineWidth = 0.9;
  ctx.stroke(path);
}

/** A cartoon flame (teardrop) with a hot core. h = height. */
export function flame(ctx: Ctx, x: number, y: number, h: number, p: number, o: { outer?: Hex; inner?: Hex; lean?: number } = {}): void {
  const f = wave(p, 2) * 0.12;
  const lean = (o.lean ?? 0) + wave(p, 1) * h * 0.08;
  const w = h * 0.42;
  const outer = smooth([x - w, y, x - w * 0.8, y - h * 0.45, x - w * 0.2 + lean * 0.5, y - h * (0.75 + f), x + lean, y - h * (1.08 + f), x + w * 0.55, y - h * 0.55, x + w, y - h * 0.1, x, y + h * 0.12]);
  glow(ctx, x, y - h * 0.45, h * 1.4, C.fire, 0.45);
  blob(ctx, outer, { fill: o.outer ?? C.fire, shade: '#d4502a', light: C.fireLight, lw: 1.1, so: [0.7, 0.6], lo: [0.6, 0.6] });
  flat(ctx, smooth([x - w * 0.45, y - h * 0.02, x - w * 0.3, y - h * 0.4, x + lean * 0.6, y - h * (0.7 + f), x + w * 0.4, y - h * 0.3, x + w * 0.3, y]), o.inner ?? C.fireLight, false);
}

/** Wall torch: iron bracket + flame. */
export function torch(ctx: Ctx, x: number, y: number, p: number, h = 5): void {
  flat(ctx, poly([x - 1.6, y, x + 1.6, y, x + 0.9, y + 4, x - 0.9, y + 4]), C.ironShade, INK, 1);
  flat(ctx, capsule(x, y + 4, x, y + 7, 0.7), C.iron, INK, 0.8);
  flame(ctx, x, y + 0.5, h, p);
}

/** A starburst muzzle flash. */
export function flash(ctx: Ctx, x: number, y: number, r: number, rot = 0, spikes = 8, col: Hex = C.fireLight, outer: Hex = C.fire, sy = 1): void {
  glow(ctx, x, y, r * 2.2, outer, 0.75);
  const pts: number[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = rot + (i / (spikes * 2)) * TAU;
    const rr = i % 2 ? r * 0.45 : r * (0.85 + ((i * 7) % 5) * 0.06);
    pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy);
  }
  flat(ctx, poly(pts), outer, INK, 1.1);
  const pts2: number[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = rot + 0.2 + (i / (spikes * 2)) * TAU;
    const rr = i % 2 ? r * 0.3 : r * 0.62;
    pts2.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr * sy);
  }
  flat(ctx, poly(pts2), col, false);
  flat(ctx, circle(x, y, r * 0.25), '#ffffff', false);
}

// ------------------------------------------------------------ doors & windows

/** Arched (or square) door. `open` 0..1 swings the leaf aside to show a lit interior. */
export function door(
  ctx: Ctx,
  x: number,
  yb: number,
  w: number,
  h: number,
  o: { fill?: Hex; arch?: boolean; open?: number; frame?: Hex; straps?: Hex; double?: boolean; lit?: Hex; lw?: number } = {},
): Path2D {
  const fill = o.fill ?? C.wood;
  const x0 = x - w / 2;
  const top = yb - h;
  const path = new Path2D();
  path.moveTo(x0, yb);
  if (o.arch) {
    path.lineTo(x0, top + w / 2);
    path.arc(x, top + w / 2, w / 2, PI, 0);
  } else {
    path.lineTo(x0, top + 1.5);
    path.quadraticCurveTo(x0, top, x0 + 1.5, top);
    path.lineTo(x0 + w - 1.5, top);
    path.quadraticCurveTo(x0 + w, top, x0 + w, top + 1.5);
  }
  path.lineTo(x0 + w, yb);
  path.closePath();
  // Frame.
  if (o.frame) {
    ctx.save();
    ctx.lineWidth = 4.2;
    ctx.strokeStyle = INK;
    ctx.stroke(path);
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = o.frame;
    ctx.stroke(path);
    ctx.restore();
  }
  // Interior.
  const lit = o.lit ?? '#ffcf73';
  flat(ctx, path, '#3a2418', false);
  clipTo(ctx, path, () => {
    const g = ctx.createRadialGradient(x, yb - 1, 0, x, yb - 1, h * 0.9);
    g.addColorStop(0, rgba(lit, 0.75));
    g.addColorStop(0.6, rgba(lit, 0.18));
    g.addColorStop(1, rgba(lit, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x0, top, w, h);
    // Floor light spill.
    ctx.fillStyle = rgba(lit, 0.45);
    ctx.beginPath();
    ctx.ellipse(x, yb, w * 0.45, 1.6, 0, 0, TAU);
    ctx.fill();
  });
  const open = o.open ?? 0.65;
  if (open < 1) {
    // Door leaf (or leaves) swung inward: narrowed planks at the hinge side(s).
    const leaf = (side: number, frac: number) => {
      const lw2 = w * frac * (1 - open * 0.75);
      const lx = side < 0 ? x0 : x0 + w - lw2;
      const lp = new Path2D();
      lp.addPath(path);
      clipTo(ctx, path, () => {
        const r = rrect(lx, top - 2, lw2, h + 2, 0.6);
        ctx.fillStyle = fill;
        ctx.fill(r);
        planks(ctx, r, lx, lx + lw2, top - 2, yb, Math.max(1.6, lw2 / 2), fill, 3);
        ctx.fillStyle = rgba(shade(fill, 0.5), 0.35);
        ctx.fillRect(side < 0 ? lx + lw2 - 1 : lx, top - 2, 1, h + 2);
        if (o.straps) {
          ctx.fillStyle = o.straps;
          ctx.fillRect(lx, top + h * 0.28, lw2, 1.2);
          ctx.fillRect(lx, top + h * 0.72, lw2, 1.2);
        }
        ctx.strokeStyle = INK;
        ctx.lineWidth = 0.9;
        ctx.strokeRect(lx, top - 2, lw2, h + 2);
      });
      void lp;
    };
    if (o.double) {
      leaf(-1, 0.5);
      leaf(1, 0.5);
    } else leaf(-1, 1);
  }
  ink(ctx, path, o.lw ?? 1.5);
  return path;
}

/** Lit window: warm glass, mullions, sill. */
export function lampWindow(ctx: Ctx, x: number, y: number, w: number, h: number, o: { arch?: boolean; frame?: Hex; glass?: Hex; shutters?: Hex; flick?: number; round?: boolean } = {}): void {
  const glass = o.glass ?? '#ffd27a';
  const frame = o.frame ?? C.woodShade;
  const path = new Path2D();
  if (o.round) {
    path.addPath(ellipse(x, y, w / 2, h / 2));
  } else if (o.arch) {
    path.moveTo(x - w / 2, y + h / 2);
    path.lineTo(x - w / 2, y - h / 2 + w / 2);
    path.arc(x, y - h / 2 + w / 2, w / 2, PI, 0);
    path.lineTo(x + w / 2, y + h / 2);
    path.closePath();
  } else path.addPath(rrect(x - w / 2, y - h / 2, w, h, 0.8));
  if (o.shutters) {
    blob(ctx, rrect(x - w / 2 - w * 0.5 - 0.5, y - h / 2, w * 0.5, h, 0.6), { fill: o.shutters, lw: 1.1, so: [0.6, 0.6], lo: [0.5, 0.5] });
    blob(ctx, rrect(x + w / 2 + 0.5, y - h / 2, w * 0.5, h, 0.6), { fill: o.shutters, lw: 1.1, so: [0.6, 0.6], lo: [0.5, 0.5] });
  }
  const fl = o.flick ?? 0;
  glow(ctx, x, y, Math.max(w, h) * 1.1, '#ffb347', 0.25 + fl * 0.1);
  flat(ctx, path, glass, false);
  clipTo(ctx, path, () => {
    ctx.fillStyle = rgba('#fff3c4', 0.8);
    ctx.beginPath();
    ctx.ellipse(x - w * 0.15, y - h * 0.1, w * 0.3, h * 0.3, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = rgba('#c0621f', 0.35);
    ctx.fillRect(x - w / 2, y + h * 0.2, w, h);
  });
  ctx.strokeStyle = frame;
  ctx.lineWidth = Math.max(0.8, w * 0.14);
  ctx.beginPath();
  ctx.moveTo(x, y - h / 2);
  ctx.lineTo(x, y + h / 2);
  ctx.moveTo(x - w / 2, y + (o.round ? 0 : h * 0.05));
  ctx.lineTo(x + w / 2, y + (o.round ? 0 : h * 0.05));
  ctx.stroke();
  ink(ctx, path, 1.3);
  if (!o.round) flat(ctx, rrect(x - w / 2 - 1, y + h / 2 - 0.4, w + 2, 1.8, 0.6), frame, INK, 0.9);
}

/** Small dark arrow slit. */
export function slit(ctx: Ctx, x: number, y: number, h = 6): void {
  flat(ctx, rrect(x - 0.9, y - h / 2, 1.8, h, 0.9), '#2e1e1a', INK, 0.8);
  flat(ctx, rrect(x - 2, y - 0.6, 4, 1.2, 0.5), '#2e1e1a', false);
}

// ------------------------------------------------------------ props

/** Small barrel with hoops. */
export function barrel(ctx: Ctx, x: number, yb: number, w = 8, h = 10, fill: Hex = C.wood, hoop: Hex = C.iron): void {
  const body = smooth([x - w / 2, yb, x - w / 2 - 0.9, yb - h / 2, x - w / 2, yb - h, x + w / 2, yb - h, x + w / 2 + 0.9, yb - h / 2, x + w / 2, yb]);
  blob(ctx, body, { fill, lw: 1.3, so: [1, 0.8] });
  clipTo(ctx, body, () => {
    ctx.strokeStyle = shade(fill, 0.35);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (let i = 1; i < 3; i++) {
      const bx = x - w / 2 + (w * i) / 3;
      ctx.moveTo(bx, yb);
      ctx.lineTo(bx, yb - h);
    }
    ctx.stroke();
    ctx.strokeStyle = hoop;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x - w, yb - h * 0.22);
    ctx.lineTo(x + w, yb - h * 0.22);
    ctx.moveTo(x - w, yb - h * 0.78);
    ctx.lineTo(x + w, yb - h * 0.78);
    ctx.stroke();
  });
  ink(ctx, body, 1.3);
  blob(ctx, ellipse(x, yb - h, w / 2, w * 0.2), { fill: tint(fill, 0.25), lw: 1.1, light: false, so: [0.4, 0.5] });
}

/** Crate with cross brace. */
export function crate(ctx: Ctx, x: number, yb: number, s = 8, fill: Hex = C.woodLight): void {
  const r = rrect(x - s / 2, yb - s, s, s, 0.8);
  blob(ctx, r, { fill, lw: 1.3, so: [0.9, 0.9] });
  ctx.strokeStyle = shade(fill, 0.4);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - s / 2 + 1, yb - 1);
  ctx.lineTo(x + s / 2 - 1, yb - s + 1);
  ctx.stroke();
  ctx.strokeStyle = shade(fill, 0.25);
  ctx.strokeRect(x - s / 2 + 1, yb - s + 1, s - 2, s - 2);
  ink(ctx, r, 1.3);
}

/** Cannonball pyramid (3 + 1 or 6 + 3 + 1). */
export function shotPile(ctx: Ctx, x: number, yb: number, r = 2.6, rows = 2, fill: Hex = '#4b4d57'): void {
  for (let row = 0; row < rows; row++) {
    const n = rows - row;
    for (let i = 0; i < n; i++) {
      const bx = x + (i - (n - 1) / 2) * r * 2;
      const by = yb - r - row * r * 1.65;
      blob(ctx, circle(bx, by, r), { fill, shade: shade(fill, 0.35), light: tint(fill, 0.25), lw: 1.1, so: [0.7, 0.8], lo: [0.6, 0.6] });
      flat(ctx, circle(bx - r * 0.35, by - r * 0.4, r * 0.25), '#ffffff', false);
    }
  }
}

/** Round painted shield (front view). */
export function roundShield(ctx: Ctx, x: number, y: number, r: number, face: Hex, rim: Hex, boss: Hex = C.steel): void {
  blob(ctx, circle(x, y, r), { fill: rim, lw: 1.3, so: [0.8, 0.8], lo: [0.6, 0.6] });
  blob(ctx, circle(x, y, r * 0.78), { fill: face, lw: 0.9, so: [0.7, 0.7], lo: [0.6, 0.6] });
  clipTo(ctx, circle(x, y, r * 0.78), () => {
    ctx.fillStyle = tint(face, 0.5);
    ctx.fillRect(x - r * 0.15, y - r, r * 0.3, r * 2);
  });
  blob(ctx, circle(x, y, r * 0.3), { fill: boss, lw: 0.9, so: [0.4, 0.4], lo: [0.3, 0.3] });
  flat(ctx, circle(x - r * 0.1, y - r * 0.12, r * 0.1), '#ffffff', false);
}

/** Gold crown emblem centred at (x, y). */
export function crownEmblem(ctx: Ctx, x: number, y: number, s = 1): void {
  const pts = [x - 4 * s, y + 2.5 * s, x - 4.6 * s, y - 2.6 * s, x - 2 * s, y - 0.2 * s, x, y - 3.6 * s, x + 2 * s, y - 0.2 * s, x + 4.6 * s, y - 2.6 * s, x + 4 * s, y + 2.5 * s];
  blob(ctx, poly(pts), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1, so: [0.6, 0.6], lo: [0.4, 0.4] });
  flat(ctx, circle(x, y - 3.8 * s, 0.9 * s), C.goldLight, INK, 0.7);
  flat(ctx, circle(x - 4.6 * s, y - 2.8 * s, 0.8 * s), C.goldLight, INK, 0.7);
  flat(ctx, circle(x + 4.6 * s, y - 2.8 * s, 0.8 * s), C.goldLight, INK, 0.7);
  flat(ctx, circle(x, y + 0.8 * s, 0.9 * s), C.red, false);
}

/** A tiny tuft of grass at the base of a building. */
export function tuft(ctx: Ctx, x: number, y: number, s = 1, col: Hex = C.grassShade): void {
  ctx.fillStyle = col;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  const p = poly([x - 3 * s, y, x - 2 * s, y - 3 * s, x - 1 * s, y - 0.8 * s, x, y - 4 * s, x + 1 * s, y - 0.8 * s, x + 2.2 * s, y - 3.2 * s, x + 3 * s, y]);
  ctx.fill(p);
  ctx.stroke(p);
}

/** Irregular flagstones leading from a door (y0) toward the front edge (y1). */
export function flagPath(ctx: Ctx, x: number, y0: number, y1: number, w = 9, base: Hex = C.stoneLight, seed = 5): void {
  const rnd = prand(seed);
  const rows = Math.max(1, Math.round((y1 - y0) / 3.2));
  for (let i = 0; i < rows; i++) {
    const y = y0 + ((i + 0.5) / rows) * (y1 - y0);
    const ww = w * (1 + (i / rows) * 0.35);
    const n = 2;
    for (let k = 0; k < n; k++) {
      const cx = x - ww / 2 + ((k + 0.5) / n) * ww + (rnd() - 0.5) * 1.2 + (i % 2 ? 1 : -1);
      blob(ctx, ellipse(cx, y, ww / (n * 2) - 0.4, 1.35), { fill: mix(base, C.stone, rnd() * 0.5), shade: C.stoneShade, light: false, lw: 0.9, so: [0.3, 0.6] });
    }
  }
}

/** A round little shrub with optional flowers. */
export function bush(ctx: Ctx, x: number, y: number, r = 3.6, flower?: Hex): void {
  const p = new Path2D();
  p.addPath(ellipse(x, y - r * 0.7, r, r * 0.8));
  p.addPath(ellipse(x - r * 0.7, y - r * 0.35, r * 0.6, r * 0.5));
  p.addPath(ellipse(x + r * 0.75, y - r * 0.3, r * 0.6, r * 0.5));
  blob(ctx, p, { fill: C.leaf, shade: C.leafShade, light: C.leafLight, lw: 1.1, so: [0.8, 0.9], lo: [0.6, 0.6] });
  if (flower) {
    for (const [dx, dy] of [[-0.4, -1.1], [0.45, -0.7], [-0.9, -0.3]] as const) flat(ctx, circle(x + dx * r, y + dy * r, 0.75), flower, INK, 0.5);
  }
}
