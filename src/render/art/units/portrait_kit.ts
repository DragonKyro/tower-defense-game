// Shared painting helpers for the 112x112 dialogue / HUD busts
// (`portrait:<who>`, anchor (56, 112): (0, 0) is the bottom centre, the bust
// fills y = -112..0). Portraits are single frames, so they can afford soft
// radial gradients on top of the cel crescents: that is the "painterly" bit.
// Light comes from the top-left; a warm bounce light rims the lower right.

import { blob, circle, ellipse, flat, rgrad, smooth, type Ctx, type Look } from '../kit';
import { INK, rgba, shade, tint, type Hex } from '../palette';

export const P_LW = 2.1;

/** Radial "lit from the top-left" fill for a form centred at (x, y) with size r. */
export function litFill(ctx: Ctx, x: number, y: number, r: number, base: Hex, k = 1): CanvasGradient {
  return rgrad(ctx, x - r * 0.1, y, r * 1.25, [
    [0, tint(base, 0.32 * k)],
    [0.5, base],
    [1, shade(base, 0.22 * k)],
  ], x - r * 0.45, y - r * 0.5);
}

/** A painted form: gradient body, cel crescents, warm ink outline. */
export function form(ctx: Ctx, path: Path2D, x: number, y: number, r: number, base: Hex, o: Partial<Look> & { k?: number } = {}): void {
  blob(ctx, path, {
    fill: litFill(ctx, x, y, r, base, o.k ?? 1),
    shade: o.shade ?? shade(base, 0.3),
    light: o.light ?? tint(base, 0.45),
    so: o.so ?? [r * 0.14, r * 0.16],
    lo: o.lo ?? [r * 0.08, r * 0.09],
    lw: o.lw ?? P_LW,
    ink: o.ink,
  });
}

/** Soft colour wash clipped to a path (blush, hood shadow, ember light). */
export function wash(ctx: Ctx, clip: Path2D, x: number, y: number, r: number, col: Hex, a: number): void {
  ctx.save();
  ctx.clip(clip);
  ctx.fillStyle = rgrad(ctx, x, y, r, [
    [0, rgba(col, a)],
    [1, rgba(col, 0)],
  ]);
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** Thin painted highlight / strand strokes. */
export function strokes(ctx: Ctx, lines: number[][], col: Hex, lw = 0.9, alpha = 1): void {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  for (const l of lines) {
    ctx.beginPath();
    ctx.moveTo(l[0], l[1]);
    if (l.length === 6) ctx.quadraticCurveTo(l[2], l[3], l[4], l[5]);
    else if (l.length === 8) ctx.bezierCurveTo(l[2], l[3], l[4], l[5], l[6], l[7]);
    else ctx.lineTo(l[2], l[3]);
    ctx.stroke();
  }
  ctx.restore();
}

export interface EyeOpts {
  iris: Hex;
  /** Pupil shift -1..1 (+ = looking right). */
  look?: number;
  /** Upper-lid droop 0..1 (sleepy / kind / smug). */
  lid?: number;
  /** Lower-lid lift 0..1 (smiling cheeks push it up). */
  smile?: number;
  /** Lash flicks (0 = none). */
  lash?: number;
  /** Happy closed arc instead of an open eye. */
  happy?: boolean;
  skin: Hex;
}

/**
 * Detailed cartoon eye: almond white, gradient iris, pupil, two glints, a
 * heavy upper lid line with an outer flick. (x, y) = centre, w/h = half size.
 */
export function pEye(ctx: Ctx, x: number, y: number, w: number, h: number, o: EyeOpts): void {
  if (o.happy) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = h * 0.42;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - w, y + h * 0.3);
    ctx.quadraticCurveTo(x, y - h * 1.1, x + w, y + h * 0.2);
    ctx.stroke();
    if (o.lash) {
      ctx.lineWidth = h * 0.22;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.9, y + h * 0.1);
      ctx.lineTo(x + w * 1.35, y - h * 0.35);
      ctx.stroke();
    }
    return;
  }
  const lid = o.lid ?? 0;
  const sm = o.smile ?? 0;
  const white = smooth([x - w, y + h * 0.1, x - w * 0.55, y - h * 0.95, x + w * 0.4, y - h * 1.02, x + w * 1.02, y - h * 0.2, x + w * 0.6, y + h * (0.8 - sm * 0.5), x - w * 0.4, y + h * (0.9 - sm * 0.5)]);
  flat(ctx, white, '#fffaf2', false);
  ctx.save();
  ctx.clip(white);
  const lx = x + (o.look ?? 0.3) * w * 0.35;
  const ly = y + h * 0.08;
  const ir = h * 0.78;
  ctx.fillStyle = rgrad(ctx, lx, ly, ir, [
    [0, tint(o.iris, 0.35)],
    [0.6, o.iris],
    [1, shade(o.iris, 0.45)],
  ], lx, ly + ir * 0.4);
  ctx.beginPath();
  ctx.arc(lx, ly, ir, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = shade(o.iris, 0.55);
  ctx.lineWidth = 0.8;
  ctx.stroke();
  flat(ctx, circle(lx, ly, ir * 0.48), '#1d1214', false);
  // Lid shadow across the top of the white.
  flat(ctx, ellipse(x, y - h * 1.05, w * 1.3, h * 0.55), rgba(shade(o.skin, 0.4), 0.45), false);
  // Droopy upper lid (skin).
  if (lid > 0) {
    const ly2 = y - h * 1.05 + lid * h * 1.15;
    flat(ctx, smooth([x - w * 1.3, y - h * 1.6, x + w * 1.3, y - h * 1.6, x + w * 1.3, ly2 - h * 0.1, x, ly2 + h * 0.05, x - w * 1.3, ly2 + h * 0.15]), o.skin, false);
  }
  ctx.restore();
  // Glints.
  flat(ctx, circle(lx - ir * 0.35, ly - ir * 0.38, ir * 0.3), '#ffffff', false);
  flat(ctx, circle(lx + ir * 0.35, ly + ir * 0.3, ir * 0.13), '#ffffff', false);
  // Upper lid line (follows the lid droop) + outer flick.
  const top = y - h * 1.0 + lid * h * 1.05;
  ctx.strokeStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.4, h * 0.36);
  ctx.beginPath();
  ctx.moveTo(x - w * 1.05, y + h * 0.05 + lid * h * 0.2);
  ctx.quadraticCurveTo(x - w * 0.2, top - h * 0.15, x + w * 1.05, y - h * 0.25 + lid * h * 0.6);
  ctx.stroke();
  if (o.lash) {
    ctx.lineWidth = Math.max(1, h * 0.22);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.95, y - h * 0.25 + lid * h * 0.6);
    ctx.lineTo(x + w * 1.35, y - h * 0.75 + lid * h * 0.5);
    ctx.moveTo(x + w * 0.65, y - h * 0.62 + lid * h * 0.8);
    ctx.lineTo(x + w * 0.95, y - h * 1.1 + lid * h * 0.6);
    ctx.stroke();
  }
  // Lower lid hint.
  ctx.strokeStyle = rgba(shade(o.skin, 0.45), 0.9);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.5, y + h * (0.95 - sm * 0.5));
  ctx.quadraticCurveTo(x + w * 0.1, y + h * (1.15 - sm * 0.6), x + w * 0.7, y + h * (0.75 - sm * 0.5));
  ctx.stroke();
}

/** Tapered brow from a list of 3 points along its centre line. */
export function pBrow(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, thick: number, col: Hex): void {
  const p = new Path2D();
  p.moveTo(x0, y0 + thick * 0.5);
  p.quadraticCurveTo(x1, y1 + thick * 0.6, x2, y2 + thick * 0.15);
  p.quadraticCurveTo(x1 + thick * 0.2, y1 - thick * 0.6, x0 - thick * 0.2, y0 - thick * 0.4);
  p.closePath();
  flat(ctx, p, col, INK, 1);
}

/** Freckle dots scattered in a patch. */
export function freckles(ctx: Ctx, pts: number[], col: Hex, r = 0.6): void {
  ctx.fillStyle = col;
  for (let i = 0; i < pts.length; i += 2) {
    ctx.beginPath();
    ctx.arc(pts[i], pts[i + 1], r, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Standard 3/4-right human head outline (cranium, cheek, jaw, chin). */
export function headPath(x: number, y: number, r: number, jaw = 1, chin = 1): Path2D {
  return smooth([
    x - r * 0.98, y + r * 0.05,
    x - r * 0.9, y - r * 0.62,
    x - r * 0.35, y - r * 1.02,
    x + r * 0.35, y - r * 1.0,
    x + r * 0.86, y - r * 0.6,
    x + r * 1.0, y - r * 0.05,
    x + r * 0.95, y + r * 0.42,
    x + r * 0.72, y + r * (0.8 * jaw),
    x + r * 0.42, y + r * (1.02 * chin),
    x + r * 0.05, y + r * (1.0 * chin),
    x - r * 0.45, y + r * 0.78 * jaw,
    x - r * 0.82, y + r * 0.5,
  ]);
}

/** Soft ear on the left of a 3/4-right head. */
export function pEar(ctx: Ctx, x: number, y: number, s: number, skin: Hex): void {
  const p = smooth([x + s * 0.3, y - s * 0.9, x - s * 0.55, y - s * 1, x - s * 0.8, y - s * 0.1, x - s * 0.45, y + s * 0.85, x + s * 0.35, y + s * 0.7]);
  form(ctx, p, x, y, s * 1.4, skin, { lw: 1.6 });
  strokes(ctx, [[x - s * 0.1, y - s * 0.55, x - s * 0.55, y - s * 0.2, x - s * 0.2, y + s * 0.45]], shade(skin, 0.35), 1.1);
}

/** Bust base (shoulders + chest) spanning the bottom of the portrait. */
export function bustPath(shoulderY: number, neckX: number, w = 46): Path2D {
  return smooth([-w - 6, 4, -w, shoulderY + 14, -w + 10, shoulderY + 2, neckX - 12, shoulderY - 4, neckX + 14, shoulderY - 4, w - 6, shoulderY + 4, w + 2, shoulderY + 16, w + 6, 4]);
}
