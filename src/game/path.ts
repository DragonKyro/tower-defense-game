// Roads are smooth curves, not grid cells. A level gives a handful of control
// points per road; we run a centripetal Catmull-Rom spline through them and
// sample it densely. Enemies then move by arc length `s` along the sampled
// curve, plus a sideways `lane` offset so a column of goblins spreads across
// the road instead of walking single file.

import { clamp } from './math';

export type Pt = readonly [number, number];

export interface PathSample {
  x: number;
  y: number;
  /** Unit tangent. */
  tx: number;
  ty: number;
}

export class PathGeom {
  readonly xs: Float32Array;
  readonly ys: Float32Array;
  /** Cumulative arc length at each sample. */
  readonly cum: Float32Array;
  readonly length: number;

  constructor(
    readonly id: string,
    readonly control: readonly Pt[],
    step = 3,
  ) {
    const pts = sampleSpline(control, step);
    this.xs = new Float32Array(pts.length);
    this.ys = new Float32Array(pts.length);
    this.cum = new Float32Array(pts.length);
    let acc = 0;
    for (let i = 0; i < pts.length; i++) {
      this.xs[i] = pts[i][0];
      this.ys[i] = pts[i][1];
      if (i > 0) acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      this.cum[i] = acc;
    }
    this.length = acc;
  }

  get count(): number {
    return this.xs.length;
  }

  /** Index of the sample segment containing arc length s. */
  private seg(s: number): number {
    const c = this.cum;
    let lo = 0;
    let hi = c.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (c[mid] <= s) lo = mid;
      else hi = mid;
    }
    return lo;
  }

  /** Position + tangent at arc length s (clamped to the curve). */
  at(s: number, out: PathSample = { x: 0, y: 0, tx: 1, ty: 0 }): PathSample {
    s = clamp(s, 0, this.length);
    const i = this.seg(s);
    const j = Math.min(i + 1, this.count - 1);
    const segLen = this.cum[j] - this.cum[i] || 1;
    const t = (s - this.cum[i]) / segLen;
    const dx = this.xs[j] - this.xs[i];
    const dy = this.ys[j] - this.ys[i];
    const len = Math.hypot(dx, dy) || 1;
    out.x = this.xs[i] + dx * t;
    out.y = this.ys[i] + dy * t;
    out.tx = dx / len;
    out.ty = dy / len;
    return out;
  }

  /** Point at arc length s, pushed sideways by `lane` (positive = right of travel). */
  laned(s: number, lane: number, out: PathSample = { x: 0, y: 0, tx: 1, ty: 0 }): PathSample {
    this.at(s, out);
    out.x += -out.ty * lane;
    out.y += out.tx * lane;
    return out;
  }

  /** Closest point on the curve to (x, y). */
  nearest(x: number, y: number): { s: number; x: number; y: number; d: number } {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < this.count; i++) {
      const dx = this.xs[i] - x;
      const dy = this.ys[i] - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return { s: this.cum[best], x: this.xs[best], y: this.ys[best], d: Math.sqrt(bestD) };
  }
}

/** Centripetal Catmull-Rom through `pts`, sampled roughly every `step` px. */
export function sampleSpline(pts: readonly Pt[], step = 3): [number, number][] {
  if (pts.length < 2) return pts.map((p) => [p[0], p[1]]);
  const out: [number, number][] = [];
  // Mirror the ends so the curve passes through the first and last points.
  const ext: Pt[] = [
    [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]],
    ...pts,
    [2 * pts[pts.length - 1][0] - pts[pts.length - 2][0], 2 * pts[pts.length - 1][1] - pts[pts.length - 2][1]],
  ];
  for (let i = 1; i < ext.length - 2; i++) {
    const p0 = ext[i - 1];
    const p1 = ext[i];
    const p2 = ext[i + 1];
    const p3 = ext[i + 2];
    const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const n = Math.max(2, Math.ceil(segLen / step));
    for (let k = 0; k < n; k++) out.push(catmull(p0, p1, p2, p3, k / n));
  }
  out.push([pts[pts.length - 1][0], pts[pts.length - 1][1]]);
  return out;
}

/** Closed smooth loop through `pts` (lakes, lava pools, plateaus). */
export function sampleClosed(pts: readonly Pt[], step = 6): [number, number][] {
  const n = pts.length;
  if (n < 3) return pts.map((p) => [p[0], p[1]]);
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const k = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) out.push(catmull(p0, p1, p2, p3, j / k));
  }
  return out;
}

function catmull(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): [number, number] {
  // Centripetal parameterisation (alpha = 0.5) avoids cusps and overshoot.
  const a = 0.5;
  const t0 = 0;
  const t1 = t0 + Math.pow(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), a) || 1e-4;
  const t2 = t1 + Math.pow(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), a) || t1 + 1e-4;
  const t3 = t2 + Math.pow(Math.hypot(p3[0] - p2[0], p3[1] - p2[1]), a) || t2 + 1e-4;
  const tt = t1 + (t2 - t1) * t;
  const lerpP = (pa: Pt, pb: Pt, ta: number, tb: number): [number, number] => {
    const w = tb - ta === 0 ? 0 : (tt - ta) / (tb - ta);
    return [pa[0] + (pb[0] - pa[0]) * w, pa[1] + (pb[1] - pa[1]) * w];
  };
  const A1 = lerpP(p0, p1, t0, t1);
  const A2 = lerpP(p1, p2, t1, t2);
  const A3 = lerpP(p2, p3, t2, t3);
  const B1 = lerpP(A1, A2, t0, t2);
  const B2 = lerpP(A2, A3, t1, t3);
  return lerpP(B1, B2, t1, t2);
}
