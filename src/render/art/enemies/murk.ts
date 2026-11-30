// Old Mother Murk, the fen-hag (boss of Act II). A giant hunched crone: a huge
// mossy shawl over her humped back, stringy grey-green hair, a long hooked nose
// with a wart, one bulging eye and one squint, a gap-toothed grin and chin
// whiskers. She leans on a crooked staff hung with a swamp-light lantern (a
// little will-o'-wisp lives in it), and her fat toad familiar rides on her hump.
// ~86px to the top of the toad before the renderer's 1.5 scale. Faces right.
//
// cast  = summoning + hexing: lantern hoisted high and flaring, the other claw
//         raised in a hex swirl, a summoning ring bubbling at her feet.
// death = she sinks, cackling, into a bubbling bog puddle; the lantern is the
//         last thing to go under, then the puddle fades.

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, fade, flat, glow, groundShadow, poly, rgrad, smooth, swing, TAU, wave, type Ctx } from '../kit';
import { INK, mix, rgba, shade, tint } from '../palette';
import { brow, curve, ease, easeIn, hump, ik, lerp, orb, pivot, puff, ring, smear, span, sparkle, spec, tufted } from './_rig1';

const SKIN = '#a2b28b';
const SKIN_D = '#6a7d62';
const SKIN_L = '#d0dbb2';
const SKIN_FAR = shade(SKIN, 0.22);
const HAIR = '#b3bea6';
const HAIR_D = '#77877a';
const MOSS = '#6f8f3c';
const MOSS_D = '#465f2a';
const MOSS_L = '#a6c45c';
const SKIRT = '#3f5f5d';
const SKIRT_D = '#283f43';
const SKIRT_L = '#64887f';
const PATCH = '#7a6a8a';
const WOOD = '#6b5038';
const WOOD_D = '#433022';
const WOOD_L = '#9a7652';
const IRON = '#4d4a48';
const LIGHT = '#9dff7a';
const LIGHT_CORE = '#efffd8';
const HEX = '#c04ad8';
const TOAD = '#86983c';
const TOAD_D = '#5a6a26';
const TOAD_BELLY = '#e9d996';
const NAIL = '#e6d58c';
const BOG = '#2d3d36';
const BOG_L = '#557062';

// ------------------------------------------------------------------ layer

/**
 * Paint `fn` into an offscreen layer with the current transform, then
 * composite it at `alpha`. kit.blob() paints its highlight at a fixed alpha,
 * so a plain globalAlpha fade leaves highlight crescents behind.
 */
function layer(ctx: Ctx, alpha: number, fn: (c: Ctx) => void): void {
  if (alpha >= 0.999) {
    fn(ctx);
    return;
  }
  if (alpha <= 0.004) return;
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const off = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
  const o = off.getContext('2d') as Ctx;
  o.setTransform(ctx.getTransform());
  o.lineJoin = 'round';
  o.lineCap = 'round';
  fn(o);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  ctx.drawImage(off as CanvasImageSource, 0, 0);
  ctx.restore();
}

// ------------------------------------------------------------------ head

export interface HeadOpts {
  jaw: number;
  bulge: number;
  look: number;
  sway: number;
  /** Green lantern light from below (0..1). */
  uplight: number;
  /** Cackling: squeezed eyes + wide-open grin. */
  cackle: number;
  /** Hair-strand line width multiplier (portrait draws them finer). */
  fine?: number;
}

/** The hag's head around (0, 0), facing right. ~37 wide x 28 tall. */
export function hagHead(ctx: Ctx, o: HeadOpts): void {
  const sw = o.sway;
  // Wild frizz of grey hair behind and above the head, hanging in hanks.
  const hairBack = tufted([3, -14.4, -1, -18.4, -8.4, -17.6, -14, -11.6, -16.4, -3, -16, 7, -14.6 + sw, 17, -11.4 + sw * 1.2, 19.6, -9, 12, -6.4 + sw, 16, -4, 7, -2, -2], 1.4, 2, 31);
  blob(ctx, hairBack, { fill: HAIR, shade: HAIR_D, light: '#dfe6d2', lw: 1.4, so: [2, 2.2] });
  ctx.strokeStyle = HAIR_D;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.moveTo(-4 - i * 3, -15 + i * 1.5);
    ctx.quadraticCurveTo(-12 - i * 1.4, -2, -11 - i * 1.6 + sw, 12 + i * 1.5);
  }
  ctx.stroke();
  // A bone hairpin stuck in the frizz.
  flat(ctx, capsule(-12, -19, -4, -14, 0.7), '#efe6c8', INK, 0.7);
  flat(ctx, circle(-12.4, -19.4, 1.2), '#efe6c8', INK, 0.7);
  // Face: long, with a pointed chin jutting up toward the nose.
  const face = smooth([-8.4, -1.6, -7.4, -10.4, -1, -13.8, 6.4, -12.2, 10.4, -6.6, 11.2, -1, 11.4, 3.6, 15.8, 8.2, 14.6, 11.8, 7.4, 13.2, 0, 11.2, -5.4, 7]);
  blob(ctx, face, { fill: SKIN, shade: SKIN_D, light: SKIN_L, so: [2.4, 2.6], lw: 1.6 });
  ctx.save();
  ctx.clip(face);
  // Sickly cheek, under-eye bag, green uplight from the lantern.
  flat(ctx, ellipse(4.6, 3.6, 3.4, 2.2), mix(SKIN, '#c98a7a', 0.45), false);
  if (o.uplight > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, 14, 0, -6);
    g.addColorStop(0, rgba(LIGHT, 0.45 * o.uplight));
    g.addColorStop(1, rgba(LIGHT, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-20, -20, 40, 40);
    ctx.restore();
  }
  // Wrinkles.
  ctx.strokeStyle = SKIN_D;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(-1, -10.4);
  ctx.quadraticCurveTo(3, -11.4, 6, -10);
  ctx.moveTo(0, -8.6);
  ctx.quadraticCurveTo(3, -9.4, 5, -8.4);
  ctx.moveTo(1.6, 6.4);
  ctx.quadraticCurveTo(2.4, 9, 4.8, 10.2);
  ctx.moveTo(-3.4, 3);
  ctx.quadraticCurveTo(-2, 5, -2.8, 7);
  ctx.stroke();
  ctx.restore();

  // Big droopy ear with a snail-shell earring.
  const ear = smooth([-4.4, -4, -9.6, -5.4, -10.6, 0, -8.6, 5.2, -5.4, 3.8]);
  blob(ctx, ear, { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.2 });
  flat(ctx, smooth([-6, -2.6, -8.8, -2.6, -8.6, 1.6, -6.4, 1.6]), mix(SKIN_D, '#c98a7a', 0.3), false);
  flat(ctx, capsule(-8.4, 5, -8.6, 7, 0.3), INK, false);
  blob(ctx, circle(-8.6, 8.6, 1.7), { fill: '#e7c58e', shade: '#a9814a', lw: 0.8 });
  ctx.strokeStyle = '#a9814a';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.arc(-8.6, 8.6, 0.9, 0, 4.6);
  ctx.stroke();

  // Gap-toothed grin.
  const jaw = o.jaw;
  const m = smooth([3.2, 4.6, 8, 5.6, 12.6, 5.4, 12.2, 7 + jaw * 3, 8, 8.6 + jaw * 4.4, 4.4, 7.2 + jaw * 2.4]);
  flat(ctx, m, '#4a1a22', INK, 1.1);
  if (jaw > 0.25) flat(ctx, ellipse(8.4, 7.4 + jaw * 2.6, 2.4, 1.1 + jaw), '#c25a6a', false);
  ctx.fillStyle = '#f2e6b6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.6;
  for (const [tx, ty, th] of [
    [6.2, 5.1, 2.2],
    [10.2, 5.4, 1.7],
  ] as const) {
    const tp = new Path2D();
    tp.roundRect(tx, ty, 1.5, th, 0.4);
    ctx.fill(tp);
    ctx.stroke(tp);
  }
  const bt = new Path2D();
  bt.roundRect(8.2, 7.2 + jaw * 3.4, 1.3, 1.8, 0.4);
  ctx.fill(bt);
  ctx.stroke(bt);
  // Chin wart + whiskers.
  flat(ctx, circle(13.6, 10.6, 1.05), mix(SKIN_D, '#8a7a4a', 0.5), INK, 0.6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(14.6, 11.8);
  ctx.lineTo(15.8, 14);
  ctx.moveTo(13.4, 12.4);
  ctx.lineTo(13.6, 14.6);
  ctx.moveTo(12.2, 12.6);
  ctx.lineTo(11.6, 14.4);
  ctx.moveTo(13.6, 9.8);
  ctx.lineTo(14.6, 8.4);
  ctx.stroke();

  // Squinting far eye under a low, bushy brow.
  const sq = Math.max(o.cackle, 0.6);
  flat(ctx, ellipse(-0.6, -4.2, 1.9, 1.6 * (1 - sq * 0.6)), '#f2f0d8', INK, 0.8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-2.8, -4.6);
  ctx.quadraticCurveTo(-0.6, -5.6, 1.6, -4.2);
  ctx.stroke();
  // Bulging near eye: huge, bloodshot, yellow-green iris.
  const er = 4 + o.bulge * 0.6;
  if (o.cackle > 0.5) {
    // Screwed shut with glee.
    flat(ctx, ellipse(5.6, -4, er * 0.9, er * 0.5), SKIN_D, false);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(2, -3.4);
    ctx.quadraticCurveTo(5.6, -6.6, 9.2, -3.6);
    ctx.stroke();
  } else {
    flat(ctx, ellipse(5.8, -1, er * 0.95, er * 0.5), mix(SKIN_D, '#7a5a6a', 0.3), false);
    flat(ctx, ellipse(5.6, -4.2, er, er * 1.05), '#f7f3dc', INK, 1.1);
    ctx.save();
    ctx.clip(ellipse(5.6, -4.2, er, er * 1.05));
    ctx.strokeStyle = '#d0626a';
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(1.8, -3.6);
    ctx.lineTo(3.4, -3.8);
    ctx.lineTo(4, -2.8);
    ctx.moveTo(2.2, -6);
    ctx.lineTo(3.6, -5.4);
    ctx.moveTo(9.4, -2.6);
    ctx.lineTo(8.2, -2.8);
    ctx.stroke();
    const px = 5.6 + o.look * 1.4;
    flat(ctx, circle(px, -4, er * 0.52), '#c8d840', INK, 0.6);
    flat(ctx, circle(px + 0.2, -3.9, er * 0.24), INK, false);
    flat(ctx, circle(px - 0.8, -4.9, er * 0.16), '#ffffff', false);
    ctx.restore();
  }
  // Bushy brows: the near one hitched high over the bulging eye.
  const browN = smooth([1, -9.4 - o.bulge, 5, -11.2 - o.bulge, 10, -9.6 - o.bulge * 0.6, 9.4, -8.4, 5, -9.4 - o.bulge * 0.5, 1.6, -8.2]);
  blob(ctx, browN, { fill: HAIR, shade: HAIR_D, light: false, lw: 1 });
  blob(ctx, smooth([-3.4, -6.6, -1, -7.8, 1.6, -6.8, 1, -5.8, -2.8, -5.6]), { fill: HAIR, shade: HAIR_D, light: false, lw: 0.9 });

  // Long hooked nose with a hairy wart.
  // Cast shadow of the nose across the cheek.
  flat(ctx, smooth([9, 0.6, 15, 2.2, 18, 5.4, 12, 4]), rgba(SKIN_D, 0.7), false);
  const nose = smooth([8.4, -6.4, 12.6, -4.6, 18.6, -0.6, 21, 2.4, 19.6, 5.6, 17.6, 4.8, 16.6, 2.2, 12.4, 1.6, 9.6, 0.6]);
  blob(ctx, nose, { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.6, so: [1, 1.4] });
  flat(ctx, ellipse(19.4, 3, 1.6, 1.4), rgba('#c98a7a', 0.55), false);
  flat(ctx, ellipse(14.2, 2.4, 1, 0.6), shade(SKIN_D, 0.3), false);
  flat(ctx, circle(16.4, -2.2, 1.3), mix(SKIN_D, '#8a7a4a', 0.5), INK, 0.7);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(16.6, -3.4);
  ctx.quadraticCurveTo(17.8, -5.4, 17.2, -6.2);
  ctx.stroke();
  spec(ctx, 18.6, 0.6, 0.6, 0.7);

  // Front hair strands straggling over the forehead and down past the ear.
  ctx.lineCap = 'round';
  for (const [x0, y0, cx, cy, x1, y1] of [
    [-1, -13.6, -6, -12, -8 + sw * 0.4, -2],
    [1.6, -13.8, -2.6, -10, -4.4 + sw * 0.5, -6.6],
    [-3, -13, -11, -9, -12.6 + sw, 6],
  ] as const) {
    curve(ctx, x0, y0, cx, cy, x1, y1, INK, 2 * (o.fine ?? 1));
    curve(ctx, x0, y0, cx, cy, x1, y1, HAIR, 0.9 * (o.fine ?? 1));
  }
}

// ------------------------------------------------------------------ props

function toad(ctx: Ctx, puffAmt: number, blink: boolean): void {
  // Back leg folded.
  blob(ctx, smooth([-8.4, 0.4, -9.4, -4, -5, -5.4, -3, -1, -4.4, 0.6]), { fill: shade(TOAD, 0.1), shade: TOAD_D, lw: 1.1 });
  // Throat sac.
  if (puffAmt > 0.05) {
    const r = 1.6 + puffAmt * 2.6;
    blob(ctx, ellipse(5.6, -2.4, r * 1.1, r), { fill: '#efe0a0', shade: '#c9b46a', light: '#fff6cc', lw: 1 });
  }
  const body = smooth([-7.4, 0.6, -8.4, -5.4, -4.6, -9.6, 1.6, -10.6, 6.4, -8.6, 8.8, -4.6, 7.4, 0.6]);
  blob(ctx, body, { fill: TOAD, shade: TOAD_D, light: tint(TOAD, 0.35), lw: 1.3, so: [1.2, 1.4] });
  ctx.save();
  ctx.clip(body);
  flat(ctx, ellipse(3.6, -0.6, 5.4, 2.8), TOAD_BELLY, false);
  for (const [wx, wy, wr] of [
    [-4.4, -6, 1],
    [-1.6, -8.2, 0.8],
    [-5.6, -2.8, 0.8],
    [1.6, -5.6, 0.7],
    [-2.6, -4, 0.6],
  ] as const) {
    flat(ctx, circle(wx, wy, wr), TOAD_D, false);
    flat(ctx, circle(wx - 0.2, wy - 0.3, wr * 0.4), tint(TOAD, 0.4), false);
  }
  ctx.restore();
  // Wide smug mouth.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(2, -4.6);
  ctx.quadraticCurveTo(5.6, -3.2, 8.6, -4.8);
  ctx.stroke();
  // Front foot.
  blob(ctx, smooth([3, 0.8, 4.6, -1.6, 6.8, 0.8]), { fill: TOAD, shade: TOAD_D, lw: 1 });
  // Bulging golden eyes on top.
  flat(ctx, circle(-0.4, -10, 1.7), shade(TOAD, 0.15), INK, 0.9);
  blob(ctx, circle(3.4, -9.6, 2.3), { fill: TOAD, shade: TOAD_D, lw: 1 });
  if (blink) {
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(1.6, -9.6);
    ctx.lineTo(5.2, -9.6);
    ctx.stroke();
  } else {
    flat(ctx, circle(3.6, -9.8, 1.6), '#f2c14e', INK, 0.6);
    flat(ctx, ellipse(3.8, -9.8, 1.1, 0.45), INK, false);
    flat(ctx, circle(3.1, -10.4, 0.4), '#ffffff', false);
  }
}

/** Swamp-light lantern hanging from its ring at (0, 0) along +y. */
function lantern(ctx: Ctx, g: number, t: number): void {
  // Chain.
  for (let i = 0; i < 2; i++) flat(ctx, ellipse(0, 1 + i * 2.2, 0.8, 1.2), IRON, INK, 0.6);
  ctx.save();
  ctx.rotate(0.08);
  glow(ctx, 0, 11, 16 + g * 10, LIGHT, Math.min(0.85, 0.42 + g * 0.18));
  // Cap.
  blob(ctx, poly([-2.4, 4, 2.4, 4, 4.4, 7, -4.6, 7.2]), { fill: IRON, shade: shade(IRON, 0.4), light: '#7d7872', lw: 1 });
  flat(ctx, circle(0, 3.8, 1.1), IRON, INK, 0.7);
  // Glass body with the wisp inside.
  const glass = smooth([-4.2, 7, 4.2, 7, 4.8, 12, 3.6, 16.6, -3.6, 16.8, -4.8, 12]);
  ctx.fillStyle = rgrad(ctx, 0, 11.8, 6.2, [
    [0, LIGHT_CORE],
    [0.45, LIGHT],
    [1, '#3f9a52'],
  ]);
  ctx.fill(glass);
  // Wisp: a little flame with eyes.
  const fl = smooth([0, 7.8 - g * 0.8 + wave(t, 2) * 0.4, 2.2, 11.6, 1.6, 14.4, -1.6, 14.4, -2.2, 11.6]);
  flat(ctx, fl, '#ffffff', false);
  flat(ctx, circle(-0.8, 12, 0.45), '#2f6a3a', false);
  flat(ctx, circle(0.8, 12, 0.45), '#2f6a3a', false);
  // Crooked bars.
  ctx.strokeStyle = IRON;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-1.6, 7);
  ctx.lineTo(-2, 16.8);
  ctx.moveTo(1.8, 7);
  ctx.lineTo(1.4, 16.8);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.stroke(glass);
  // A cracked pane.
  ctx.strokeStyle = rgba('#ffffff', 0.8);
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(3.6, 8.4);
  ctx.lineTo(2.6, 10.4);
  ctx.lineTo(3.4, 11.6);
  ctx.stroke();
  // Base + drip of slime.
  blob(ctx, poly([-3.6, 16.4, 3.6, 16.4, 2.6, 18.8, -2.6, 18.8]), { fill: IRON, shade: shade(IRON, 0.4), lw: 1 });
  flat(ctx, smooth([-1, 18.6, 0, 21 + wave(t) * 0.6, 1, 18.6]), LIGHT, INK, 0.5);
  ctx.restore();
}

/** Gnarled staff: grip at (0, 0); foot at +y, crook at the top curling forward. Returns the crook tip. */
function staff(ctx: Ctx): [number, number] {
  const sh = smooth([-1.6, 45, -1.8, 30, -0.8, 18, -2, 6, -1, -8, -2.2, -22, -0.8, -36, 1.2, -42.6, 6, -46.6, 10.6, -45.4, 12, -41.8, 10.6, -39.6, 9.4, -42.4, 6, -43.4, 3, -40.6, 2, -34, 0.8, -22, 2, -8, 0.8, 6, 2, 18, 1.2, 30, 1.6, 45]);
  blob(ctx, sh, { fill: WOOD, shade: WOOD_D, light: WOOD_L, lw: 1.3, so: [0.8, 0.6], lo: [0.6, 0.4] });
  // Knots.
  for (const [kx, ky] of [
    [0.4, 12],
    [-0.6, -16],
    [1, -30],
  ] as const)
    flat(ctx, ellipse(kx, ky, 0.9, 1.4), WOOD_D, false);
  // Twig + leaf.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-1.4, -14);
  ctx.lineTo(-5, -19);
  ctx.stroke();
  ctx.strokeStyle = WOOD;
  ctx.lineWidth = 1;
  ctx.stroke();
  blob(ctx, smooth([-5, -19, -8.4, -21, -6, -23.4]), { fill: MOSS_L, shade: MOSS, lw: 0.8 });
  // Moss tuft and a tied fish-bone charm.
  blob(ctx, tufted([-2.6, -34, 2.6, -35.6, 2.4, -31.4, -2.2, -30.6], 0.9, 2, 4), { fill: MOSS, shade: MOSS_D, light: MOSS_L, lw: 1 });
  ctx.strokeStyle = '#d8c79a';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(1.4, -30);
  ctx.lineTo(3.2, -24);
  ctx.stroke();
  ctx.strokeStyle = '#efe6c8';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(3.2, -24);
  ctx.lineTo(3.6, -18.6);
  for (let i = 0; i < 3; i++) {
    ctx.moveTo(2, -22.6 + i * 1.5);
    ctx.lineTo(5, -22.2 + i * 1.5);
  }
  ctx.stroke();
  return [10.4, -40.4];
}

function claw(ctx: Ctx, x: number, y: number, a: number, spread: number, far: boolean, size = 1): void {
  // a = direction the fingers point.
  const col = far ? SKIN_FAR : SKIN;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(size, size);
  for (let i = 0; i < 4; i++) {
    const fa = (i - 1.5) * (0.28 + spread * 0.18);
    const L = 6.4 - Math.abs(i - 1.2) * 0.8;
    const fx = Math.cos(fa) * L;
    const fy = Math.sin(fa) * L;
    const kx = Math.cos(fa) * L * 0.55;
    const ky = Math.sin(fa) * L * 0.55 + 0.6;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(1, 0);
    ctx.quadraticCurveTo(kx, ky, fx, fy);
    ctx.stroke();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    // Long yellowed nail.
    blob(ctx, poly([fx - 0.4, fy - 0.8, fx + 2.6, fy + 0.8, fx - 0.2, fy + 0.8]), { fill: NAIL, shade: '#a8954a', light: false, lw: 0.6, so: [0.3, 0.3] });
  }
  blob(ctx, ellipse(0.6, 0, 2.6, 2.2), { fill: col, shade: SKIN_D, lw: 1.1 });
  ctx.restore();
}

/** Knobbly fingers wrapped around the staff at (0, 0). */
function grip(ctx: Ctx): void {
  blob(ctx, smooth([-3.2, -2.6, 0.6, -3.6, 3.6, -2.4, 3.4, 3, -0.6, 3.6, -3.4, 2.2]), { fill: SKIN, shade: SKIN_D, light: SKIN_L, lw: 1.2 });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    ctx.moveTo(1.2 + i * 0.1, -2.4 + i * 1.8);
    ctx.lineTo(3.4, -1.8 + i * 1.8);
  }
  ctx.stroke();
  for (let i = 0; i < 3; i++) flat(ctx, poly([3.2, -2.4 + i * 1.8, 5, -1.6 + i * 1.8, 3.2, -1 + i * 1.8]), NAIL, INK, 0.5);
}

function toes(ctx: Ctx, x: number, y: number, far: boolean): void {
  const col = far ? SKIN_FAR : SKIN;
  blob(ctx, smooth([x - 4, y - 4.6, x + 3, y - 5, x + 9, y - 2.6, x + 10, y + 0.9, x - 4, y + 1]), { fill: col, shade: SKIN_D, light: SKIN_L, lw: 1.3, so: [0.7, 0.9] });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    ctx.moveTo(x + 3.4 + i * 2, y - 2.8 + i * 0.6);
    ctx.lineTo(x + 3.6 + i * 2, y + 0.8);
  }
  ctx.stroke();
  flat(ctx, poly([x + 9, y - 1.8, x + 12.2, y - 0.2, x + 9.4, y + 0.8]), NAIL, INK, 0.6);
  flat(ctx, circle(x + 0.6, y - 2.6, 0.8), mix(SKIN_D, '#8a7a4a', 0.4), false);
}

// ------------------------------------------------------------------ rig

interface Rig {
  bob: number;
  lean: number;
  sway: number;
  toeN: number;
  toeF: number;
  headTilt: number;
  jaw: number;
  bulge: number;
  look: number;
  cackle: number;
  /** Near hand (staff grip) in the upper-body frame. */
  gx: number;
  gy: number;
  /** Staff rotation (0 = upright, + = top forward). */
  sa: number;
  /** Staff slid up through the grip (lantern hoisted). */
  slide: number;
  /** Lantern swing (radians from hanging straight down). */
  ls: number;
  lglow: number;
  /** Far claw position + angle + spread. */
  fx: number;
  fy: number;
  fa: number;
  fs: number;
  toadY: number;
  toadPuff: number;
  toadBlink: boolean;
  smear: number;
  hex: number;
}

function rig(pose: Pose): Rig {
  const { state, p, f } = pose;
  const r: Rig = {
    bob: 0,
    lean: 0,
    sway: 0,
    toeN: 0,
    toeF: 0,
    headTilt: 0,
    jaw: 0.15,
    bulge: 0.3,
    look: 0.5,
    cackle: 0,
    gx: 46,
    gy: -40,
    sa: 0.06,
    slide: 0,
    ls: 0.04,
    lglow: 1,
    fx: 21,
    fy: -30,
    fa: 1.15,
    fs: 0.2,
    toadY: 0,
    toadPuff: 0,
    toadBlink: false,
    smear: 0,
    hex: 0,
  };
  if (state === 'idle') {
    r.bob = wave(p) * 0.8;
    r.sway = wave(p, 1, 0.2);
    r.ls = wave(p, 1, 0.1) * 0.12;
    r.headTilt = wave(p, 1, 0.3) * 0.03;
    r.jaw = 0.15 + (f === 2 ? 0.25 : 0);
    r.look = f < 2 ? 0.5 : -0.2;
    r.toadY = -wave(p, 1, 0.15) * 0.5;
    r.toadPuff = f === 1 ? 1 : f === 2 ? 0.55 : 0;
    r.toadBlink = f === 3;
    r.lglow = 1 + wave(p, 2) * 0.15;
    r.fy = -30 + wave(p) * 0.4;
  } else if (state === 'walk') {
    // A slow shuffle: lean on the staff, plant it, drag the skirts forward.
    const u = p % 1;
    r.bob = -Math.abs(wave(p)) * 1.4 + 0.6;
    r.lean = 0.04 + wave(p) * 0.03;
    r.sway = wave(p, 1, 0.15) * 1.8;
    r.toeN = Math.max(0, wave(p)) * 4;
    r.toeF = Math.max(0, -wave(p)) * 4;
    r.headTilt = wave(p, 2, 0.1) * 0.035;
    if (u < 0.5) {
      // Planted: the foot of the staff slides back as she shuffles past it.
      r.sa = lerp(-0.08, 0.16, u * 2);
      r.gy = -40;
    } else {
      // Lifted and swung forward.
      const k = ease((u - 0.5) * 2);
      r.sa = lerp(0.16, -0.08, k);
      r.gy = -40 - Math.sin(k * Math.PI) * 2.4;
    }
    r.gx = 46 + wave(p) * 0.6;
    r.ls = -wave(p, 1, 0.1) * 0.22;
    r.jaw = 0.18 + wave(p, 2) * 0.06;
    r.toadY = -Math.max(0, wave(p, 2, 0.3)) * 1.6;
    r.toadPuff = 0;
    r.toadBlink = f === 5;
    r.fy = -30 + wave(p) * 0.6;
    r.fx = 21 - wave(p) * 1.2;
  } else if (state === 'attack') {
    // Hoist the lantern-staff back over her shoulder, then BONK.
    const s = swing(p);
    r.sa = p < 0.35 ? 0.06 + s * 0.62 : p < 0.55 ? -0.56 + ((s + 1) / 2) * 1.12 : 0.06 + s * 0.5;
    r.gx = 46 + s * 4;
    r.gy = -40 + (s < 0 ? s * 14 : s * 4);
    r.lean = s * 0.12;
    r.bob = s < 0 ? s * 1.4 : s * 1.2;
    r.ls = -s * 0.55 + (p > 0.55 ? Math.sin((p - 0.55) * 18) * 0.3 * (1 - p) : 0);
    r.jaw = Math.abs(s) * 0.8 + 0.1;
    r.bulge = 0.3 + Math.max(0, s) * 0.7;
    r.look = 0.9;
    r.headTilt = -s * 0.06;
    r.toadY = s < 0 ? 0 : -s * 4;
    r.toadBlink = s > 0.5;
    r.smear = p > 0.36 && p < 0.72 ? 1 - Math.abs(p - 0.52) / 0.2 : 0;
    r.lglow = 1 + Math.max(0, s) * 0.6;
    r.fx = 21 - s * 3;
    r.fy = -30 + s * 2;
    r.fs = 0.5;
  } else if (state === 'cast') {
    // Up goes the lantern; the other claw weaves a hex.
    const e = ease(span(p, 0, 0.3)) * (1 - ease(span(p, 0.82, 1)));
    r.gx = 46 + e * 3;
    r.gy = -40 - e * 8;
    r.slide = e * 15;
    r.sa = 0.06 + e * 0.06;
    r.lean = -e * 0.08;
    r.bob = -e * 1.6;
    r.ls = wave(p, 2) * 0.2 * e;
    r.lglow = 1 + e * 1.4 + hump(p, 0.35, 0.8) * 0.8;
    r.fx = lerp(21, 0, e);
    r.fy = lerp(-30, -96, e);
    r.fa = lerp(1.15, -1.7, e);
    r.fs = 0.2 + e * 0.9;
    r.jaw = 0.15 + e * 0.75;
    r.cackle = p > 0.3 && p < 0.8 ? 1 : 0;
    r.bulge = 0.3 + e * 0.6;
    r.toadPuff = e;
    r.toadY = -e * 1;
    r.hex = hump(p, 0.15, 0.95);
    r.sway = wave(p) * e * 1.2;
  } else if (state === 'death') {
    const rec = span(p, 0, 0.16);
    r.lean = -rec * 0.14;
    r.headTilt = -rec * 0.22;
    r.jaw = 0.4 + rec * 0.6;
    r.cackle = 1;
    r.bulge = 1;
    // The staff is held up high as she goes down, lantern last.
    const up = ease(span(p, 0.1, 0.4));
    r.gx = 46 + up * 2;
    r.gy = -40 - up * 6;
    r.slide = up * 20;
    r.sa = 0.04;
    r.ls = wave(p, 1.5) * 0.25;
    r.fx = lerp(21, -27, up);
    r.fy = lerp(-30, -62, up);
    r.fa = lerp(1.15, -2.5 + wave(p, 2) * 0.3, up);
    r.fs = 1;
    r.toadPuff = hump(p, 0.1, 0.5);
    r.sway = wave(p, 2) * 1.5;
  }
  return r;
}

// ------------------------------------------------------------------ body

function body(ctx: Ctx, r: Rig, pose: Pose): void {
  const { p } = pose;
  const sw = r.sway;
  // ---------------------------------------------------------- skirt (world frame)
  toes(ctx, 15 + r.toeF, -1.4, true);
  toes(ctx, 21 + r.toeN, -0.3, false);
  const skirt = poly([
    -14, -36, 12, -38, 17, -24, 21 + sw * 0.4, -10, 23 + sw, -1, 19, 0.8, 16 + sw, -2.4, 12, 1, 7 + sw, -1.6, 2, 1.2, -3 + sw, -2, -8, 1, -13 + sw, -1.6, -18, 1, -22 + sw * 0.8, -2.2, -25 + sw * 0.6, 0, -24 + sw * 0.4, -10, -20, -26,
  ]);
  blob(ctx, skirt, { fill: SKIRT, shade: SKIRT_D, light: SKIRT_L, lw: 1.6, so: [2.4, 2] });
  ctx.save();
  ctx.clip(skirt);
  // Folds.
  ctx.strokeStyle = SKIRT_D;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const fx of [-14, -5, 5, 13]) {
    ctx.moveTo(fx * 0.7, -30);
    ctx.quadraticCurveTo(fx + sw * 0.5, -14, fx * 1.1 + sw, -1);
  }
  ctx.stroke();
  // Stitched purple patch.
  const patch = poly([-12, -16, -5, -17.4, -4.4, -10, -11.4, -9.2]);
  flat(ctx, patch, PATCH, INK, 0.8);
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.moveTo(-12 + i * 2, -17.6 + i * 0.3);
    ctx.lineTo(-11.4 + i * 2, -15.4 + i * 0.3);
  }
  ctx.stroke();
  // Mud splashed up the hem.
  flat(ctx, smooth([-30, 2, -20, -5, -8, -3.4, 4, -6, 14, -3.6, 26, -6, 30, 2]), mix(SKIRT_D, '#4a3a2a', 0.5), false);
  ctx.restore();

  // ---------------------------------------------------------- upper body
  ctx.save();
  ctx.translate(0, r.bob);
  pivot(ctx, 0, -30, r.lean);

  // Far arm + claw (behind the shawl).
  const fsx = 6;
  const fsy = -54;
  const [fex, fey] = ik(fsx, fsy, r.fx, r.fy, 13, 13, r.fy < -60 ? 1 : -1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(fsx, fsy);
  ctx.lineTo(fex, fey);
  ctx.lineTo(r.fx, r.fy);
  ctx.stroke();
  ctx.strokeStyle = SKIN_FAR;
  ctx.lineWidth = 3.2;
  ctx.stroke();
  claw(ctx, r.fx, r.fy, r.fa, r.fs, true, 1.05);
  if (r.hex > 0.02) {
    // Hex swirl in the raised claw.
    const hx = r.fx + Math.cos(r.fa) * 7;
    const hy = r.fy + Math.sin(r.fa) * 7;
    orb(ctx, hx, hy, 2.4 + r.hex * 1.4, HEX, '#ffe8ff');
    ctx.save();
    ctx.globalAlpha *= r.hex;
    ctx.strokeStyle = tint(HEX, 0.4);
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 3; i++) {
      const a0 = p * 9 + i * (TAU / 3);
      ctx.beginPath();
      ctx.arc(hx, hy, 6 + i * 1.6, a0, a0 + 1.6);
      ctx.stroke();
    }
    ctx.restore();
    sparkle(ctx, hx + 7, hy - 5, 2.4, '#ffd8ff', r.hex);
    sparkle(ctx, hx - 6, hy + 4, 1.8, '#ffd8ff', r.hex * 0.8);
  }

  // Moss fringe dangling from the shawl's edge (behind the shawl body).
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = lerp(-27, 12, t);
    const y = lerp(-28, -35, t) + Math.sin(t * Math.PI) * 2;
    const len = 5 + ((i * 7) % 4) * 1.6;
    const s = sw * 0.8 + wave(p, 1, i * 0.13) * 0.6;
    blob(ctx, smooth([x - 1.2, y - 2, x + s * 0.5 - 1, y + len * 0.6, x + s, y + len, x + s * 0.5 + 1, y + len * 0.6, x + 1.2, y - 2]), { fill: i % 2 ? MOSS_D : MOSS, shade: shade(MOSS_D, 0.3), light: false, lw: 0.9 });
  }

  // Shawl over the great hump: shaggy moss edge, drape folds, clumps.
  const shawl = tufted([-26, -27, -30.6, -42, -26, -62, -14, -74.6, 0, -73, 10, -64, 17, -52, 18.6, -40, 13, -33, 0, -30.6, -14, -29], 1.3, 2, 17);
  blob(ctx, shawl, { fill: MOSS, shade: MOSS_D, light: MOSS_L, lw: 1.6, so: [3, 3], lo: [2, 2] });
  ctx.save();
  ctx.clip(shawl);
  ctx.strokeStyle = rgba(MOSS_D, 0.8);
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const [x0, y0, x1, y1] of [
    [-12, -70, -26, -34],
    [-4, -70, -14, -32],
    [4, -66, -2, -33],
    [10, -58, 10, -36],
  ] as const) {
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo((x0 + x1) / 2 - 6, (y0 + y1) / 2, x1 + sw * 0.4, y1);
  }
  ctx.stroke();
  for (const [mx, my, mr, sd] of [
    [-19, -56, 4, 3],
    [-6, -47, 3.2, 5],
    [-22, -38, 3.4, 7],
    [3, -62, 2.6, 9],
    [-9, -34, 2.8, 11],
  ] as const) {
    const clump = tufted([mx - mr, my + 0.4, mx - mr * 0.4, my - mr * 0.7, mx + mr * 0.6, my - mr * 0.6, mx + mr, my + 0.4, mx, my + mr * 0.6], 0.9, 1, sd);
    blob(ctx, clump, { fill: MOSS_D, shade: shade(MOSS_D, 0.3), light: false, ink: false });
    flat(ctx, ellipse(mx - mr * 0.3, my - mr * 0.25, mr * 0.45, mr * 0.3), mix(MOSS, MOSS_L, 0.5), false);
  }
  // Light falling on the top of the hump.
  flat(ctx, ellipse(-14, -66, 9, 4, -0.4), rgba(MOSS_L, 0.55), false);
  ctx.restore();
  // Little glowing fen mushrooms growing on the shawl.
  for (const [mx, my, s] of [
    [-25, -48, 1],
    [-21, -46.6, 0.75],
    [-4, -70, 0.8],
  ] as const) {
    flat(ctx, capsule(mx, my, mx + 0.3, my - 2.6 * s, 0.5 * s), '#e8e0c0', INK, 0.5);
    blob(ctx, smooth([mx - 2.4 * s, my - 2.2 * s, mx, my - 4.6 * s, mx + 2.6 * s, my - 2.2 * s]), { fill: '#7ae0b0', shade: '#3e9a78', lw: 0.7 });
    glow(ctx, mx, my - 3 * s, 4 * s, LIGHT, 0.35);
  }
  // The toad familiar rides the hump.
  ctx.save();
  ctx.translate(-8, -73.4 + r.toadY);
  toad(ctx, r.toadPuff, r.toadBlink);
  ctx.restore();

  // Head juts forward from under the shawl.
  ctx.save();
  const hx = 15;
  const hy = -59;
  pivot(ctx, hx - 6, hy + 8, r.headTilt);
  ctx.translate(hx, hy);
  ctx.scale(1.2, 1.2);
  hagHead(ctx, { jaw: r.jaw, bulge: r.bulge, look: r.look, sway: sw, uplight: Math.min(1, 0.5 + r.lglow * 0.3), cackle: r.cackle });
  ctx.restore();

  // Shawl front lapel over the chest + knot.
  blob(ctx, tufted([4, -46, 13, -46, 17.6, -38, 14, -30, 7, -33, 4.6, -40], 0.8, 1, 23), { fill: MOSS, shade: MOSS_D, light: MOSS_L, lw: 1.3 });
  blob(ctx, ellipse(12, -39, 2.4, 2), { fill: MOSS_D, shade: shade(MOSS_D, 0.3), lw: 1 });

  // Near arm reaching to the staff.
  const sx = 12;
  const sy = -40;
  const [ex, ey] = ik(sx, sy, r.gx, r.gy, 17.5, 17.5, -1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.6;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(r.gx, r.gy);
  ctx.stroke();
  ctx.strokeStyle = SKIN;
  ctx.lineWidth = 3.4;
  ctx.stroke();
  // Ragged sleeve over the upper arm.
  const ang = Math.atan2(ey - sy, ex - sx);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ang);
  const L = Math.hypot(ex - sx, ey - sy);
  blob(ctx, poly([-3, -4.4, L * 0.6, -3.8, L + 2.4, -4.6, L + 1.6, -1.4, L + 3.4, 0.6, L + 1, 1.4, L + 2.2, 4.2, L * 0.6, 3.8, -3, 4.6]), { fill: SKIRT, shade: SKIRT_D, light: SKIRT_L, lw: 1.3 });
  ctx.restore();

  // Crooked staff + lantern.
  if (r.smear > 0) smear(ctx, r.gx, r.gy, 40, -1.8, 0.5, r.smear * 0.7, tint(LIGHT, 0.5), 3);
  ctx.save();
  ctx.translate(r.gx, r.gy);
  ctx.rotate(r.sa);
  ctx.translate(0, -r.slide);
  const tip = staff(ctx);
  tip[1] -= r.slide;
  ctx.restore();
  const c = Math.cos(r.sa);
  const s = Math.sin(r.sa);
  const tx = r.gx + tip[0] * c - tip[1] * s;
  const ty = r.gy + tip[0] * s + tip[1] * c;
  ctx.save();
  ctx.translate(tx, ty);
  ctx.rotate(r.ls);
  lantern(ctx, r.lglow, p);
  ctx.restore();
  ctx.save();
  ctx.translate(r.gx, r.gy);
  ctx.rotate(r.sa);
  grip(ctx);
  ctx.restore();

  if (r.hex > 0.02) {
    // Lantern flare rays.
    const lx = tx + Math.sin(-r.ls) * 11;
    const ly = ty + 11;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba(LIGHT, 0.5 * r.hex);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + p * 2;
      ctx.moveTo(lx + Math.cos(a) * 10, ly + Math.sin(a) * 10);
      ctx.lineTo(lx + Math.cos(a) * (16 + r.hex * 6), ly + Math.sin(a) * (16 + r.hex * 6));
    }
    ctx.stroke();
    ctx.restore();
    glow(ctx, lx, ly, 30, LIGHT, 0.4 * r.hex);
  }
  ctx.restore();
}

// ------------------------------------------------------------------ paint

function bubbles(ctx: Ctx, p: number, amt: number, rx: number): void {
  for (let i = 0; i < 6; i++) {
    const ph = (p * 2.4 + i * 0.37) % 1;
    const bx = Math.sin(i * 2.7) * rx * 0.75;
    const by = Math.cos(i * 1.9) * rx * 0.18 - 1;
    const br = (0.8 + (i % 3) * 0.5) * hump(ph, 0, 1) * amt;
    if (br < 0.2) continue;
    flat(ctx, circle(bx, by - br * 0.6, br), BOG_L, INK, 0.6);
    flat(ctx, circle(bx - br * 0.35, by - br, br * 0.3), tint(LIGHT, 0.5), false);
  }
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const r = rig(pose);

  if (state !== 'death') {
    groundShadow(ctx, 34, 10, 0.34);
    if (r.hex > 0.02) {
      // Summoning ring bubbling up from the bog.
      ring(ctx, 4, 0, 26 + r.hex * 10, 7 + r.hex * 3, LIGHT, r.hex * 0.7, 2);
      ring(ctx, 4, 0, 18 + r.hex * 6, 5 + r.hex * 2, HEX, r.hex * 0.5, 1.4);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + p * 3;
        const yy = -((p * 40 + i * 9) % 30);
        puff(ctx, 4 + Math.cos(a) * 26, yy, 4, LIGHT, r.hex * 0.35);
      }
    }
    body(ctx, r, pose);
    return;
  }

  // ---------------------------------------------------------- death: sink into the bog
  layer(ctx, fade(p, 0.78), (c) => sinkInto(c, r, pose));
}

function sinkInto(ctx: Ctx, r: Rig, pose: Pose): void {
  const { p } = pose;
  const pr = 46 * ease(span(p, 0.02, 0.3));
  const pcx = 13;
  const sink = easeIn(span(p, 0.16, 0.94)) * 130;
  groundShadow(ctx, 34, 10, 0.34 * (1 - span(p, 0.1, 0.4)));
  if (pr > 0.5) {
    blob(ctx, ellipse(pcx, 0, pr, pr * 0.28), { fill: BOG, shade: false, light: BOG_L, lw: 1.4, lo: [0, 1.4] });
    flat(ctx, ellipse(pcx - 10, -pr * 0.08, pr * 0.4, pr * 0.06), rgba(BOG_L, 0.6), false);
    // Duckweed specks floating on the bog.
    for (let i = 0; i < 7; i++) flat(ctx, ellipse(pcx + Math.sin(i * 2.3) * pr * 0.8, Math.cos(i * 1.7) * pr * 0.2, 1.2, 0.6), MOSS_L, false);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(-200, -400, 400, 400);
  ctx.clip();
  ctx.translate(0, sink);
  pivot(ctx, 0, 0, -0.06 * span(p, 0.2, 0.9));
  body(ctx, r, pose);
  ctx.restore();
  if (pr > 0.5) {
    // Front lip of the puddle + ripples around where she goes in.
    ctx.beginPath();
    ctx.ellipse(pcx, 0, pr, pr * 0.28, 0, 0, Math.PI);
    ctx.strokeStyle = rgba(BOG_L, 0.9);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    const rip = span(p, 0.16, 0.95);
    for (let i = 0; i < 2; i++) {
      const k = (rip * 2 + i * 0.5) % 1;
      const rr = lerp(14, pr * 0.95, k);
      ctx.strokeStyle = rgba('#9fc8b0', 0.65 * (1 - k));
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(pcx - 6, 0, rr, rr * 0.26, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(pcx, 0);
    bubbles(ctx, p, 1, pr);
    ctx.restore();
  }
  // The lantern's last gasp of light under the water.
  const gasp = hump(p, 0.8, 1);
  if (gasp > 0.02) glow(ctx, r.gx + 10, -2, 16, LIGHT, 0.7 * gasp);
}

registerSprite('enemy:murk', {
  w: 184,
  h: 140,
  ax: 66,
  ay: 120,
  frames: { idle: 4, walk: 8, attack: 6, cast: 6, death: 8 },
  fps: { walk: 9, death: 9 },
  paint,
});

// ------------------------------------------------------------------ portrait

function paintPortrait(ctx: Ctx): void {
  // Swamp-light washing up from the lantern in the lower right.
  glow(ctx, 34, -22, 50, LIGHT, 0.22);
  // Shoulders: shaggy moss shawl.
  const sh = tufted([-60, 2, -56, -26, -38, -42, -10, -46, 20, -44, 44, -32, 58, -10, 60, 2], 1.6, 2, 41);
  blob(ctx, sh, { fill: MOSS, shade: MOSS_D, light: MOSS_L, lw: 2, so: [3, 3], lo: [2.4, 2.4] });
  ctx.save();
  ctx.clip(sh);
  ctx.strokeStyle = rgba(MOSS_D, 0.8);
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (const [x0, x1] of [
    [-40, -48],
    [-20, -26],
    [6, 4],
    [28, 34],
  ] as const) {
    ctx.moveTo(x0, -44);
    ctx.quadraticCurveTo(x0 - 6, -20, x1, 2);
  }
  ctx.stroke();
  for (const [mx, my, mr, sd] of [
    [-34, -22, 6, 3],
    [24, -18, 5, 5],
    [-8, -8, 5.4, 7],
    [42, -6, 4, 9],
  ] as const) {
    const clump = tufted([mx - mr, my + 0.4, mx - mr * 0.4, my - mr * 0.7, mx + mr * 0.6, my - mr * 0.6, mx + mr, my + 0.4, mx, my + mr * 0.6], 1.2, 1, sd);
    blob(ctx, clump, { fill: MOSS_D, shade: shade(MOSS_D, 0.3), light: false, ink: false });
    flat(ctx, ellipse(mx - mr * 0.3, my - mr * 0.25, mr * 0.45, mr * 0.3), mix(MOSS, MOSS_L, 0.5), false);
  }
  ctx.restore();
  // Glowing mushrooms on the shawl.
  for (const [mx, my, k] of [
    [-48, -28, 1.4],
    [-42, -26, 1],
  ] as const) {
    flat(ctx, capsule(mx, my, mx + 0.3, my - 3.4 * k, 0.7 * k), '#e8e0c0', INK, 0.7);
    blob(ctx, smooth([mx - 3.2 * k, my - 3 * k, mx, my - 6.4 * k, mx + 3.4 * k, my - 3 * k]), { fill: '#7ae0b0', shade: '#3e9a78', lw: 0.9 });
    glow(ctx, mx, my - 4 * k, 6 * k, LIGHT, 0.4);
  }
  // Knot of the shawl under her chin.
  blob(ctx, tufted([2, -40, 12, -42, 18, -34, 10, -27, 2, -31], 1, 1, 13), { fill: MOSS_D, shade: shade(MOSS_D, 0.3), lw: 1.4 });

  // Head, big, leaning into frame.
  ctx.save();
  ctx.translate(-6, -64);
  ctx.rotate(-0.06);
  ctx.scale(1.85, 1.85);
  hagHead(ctx, { jaw: 0.5, bulge: 0.9, look: 0.7, sway: 0.6, uplight: 1, cackle: 0, fine: 0.6 });
  ctx.restore();

  // The toad, perched on her far shoulder, puffing its throat.
  ctx.save();
  ctx.translate(-40, -42);
  ctx.scale(1.5, 1.5);
  toad(ctx, 0.85, false);
  ctx.restore();

  // A bony claw holding up the swamp-light lantern.
  ctx.save();
  ctx.translate(36, -40);
  ctx.scale(1.45, 1.45);
  lantern(ctx, 1.8, 0.2);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(58, -30);
  ctx.quadraticCurveTo(46, -40, 34, -44);
  ctx.stroke();
  ctx.strokeStyle = SKIN;
  ctx.lineWidth = 3.8;
  ctx.stroke();
  claw(ctx, 33, -43, 2.2, 0.05, false, 1.15);
}

registerSprite('portrait:murk', {
  w: 112,
  h: 112,
  ax: 56,
  ay: 112,
  frames: { idle: 1 },
  paint: (ctx) => paintPortrait(ctx),
});

void brow;
