// Archer specialisations (tier 4). Each is its own landmark with one accent:
//   archer_longbow  - Longbow Lookout: tall slender crow's nest, forest green + gold
//   archer_volley   - Volley Nest: squat drum with a wide deck, crimson
//   archer_thorn    - Thornweaver Lodge: living tree-tower, leaf green + gold-green glow
//   archer_ballista - Ballista Roost: octagonal bastion with a mounted ballista, iron + teal

import { registerSprite, registerTowerArt, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, glow, groundShadow, limb, poly, prand, smooth, TAU, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint, type Hex } from '../palette';
import { plankWall, stoneFoundation, woodDeck, woodRail } from './archer';
import { paintArcherCrew, type ArcherLook } from './archer-crew';
import { arcPath, arrowBundle, band, banner, cylLight, cylPath, K, lash, pennant, pole, post, quiverBarrel, roundShaft, scallops, slab, sparkle, star5, stoneCourses, studs } from './archer-parts';

const PI = Math.PI;

// ================================================================ longbow

const FOREST = '#2f6b3a';
const FOREST_D = '#1f4a28';
const FOREST_L = '#4f9452';

function paintLongbow(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  groundShadow(ctx, 36, 14, 0.34, 0, 2);
  // Low footing of fieldstone with a tuft of grass.
  stoneFoundation(ctx, 27, 10.8, -4);
  // Back leg + back braces.
  post(ctx, 0, -9, 0, -52, 2.1, shade(C.wood, 0.25), C.woodShade);
  post(ctx, -15, -12, 0, -34, 1, shade(C.wood, 0.3), C.woodShade);
  post(ctx, 15, -12, 0, -34, 1, shade(C.wood, 0.3), C.woodShade);
  // Front legs: long, slender, leaning in.
  post(ctx, -20, -4, -8.5, -50, 2.4, C.wood, C.woodShade);
  post(ctx, 20, -4, 8.5, -50, 2.4, C.wood, C.woodShade);
  // Two levels of X braces with lashings.
  for (const [ya, yb, xa, xb] of [[-10, -28, 17.5, 13], [-30, -46, 12.6, 9.5]]) {
    post(ctx, -xa, ya, xb, yb, 1.1, C.woodLight, C.woodShade);
    post(ctx, xa, ya, -xb, yb, 1.1, C.wood, C.woodShade);
    lash(ctx, 0, (ya + yb) / 2, 3, 0);
  }
  lash(ctx, -17.2, -10.5, 2.6, -0.3);
  lash(ctx, 17.2, -10.5, 2.6, 0.3);
  // Rope ladder hanging from the nest.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-6, -47);
  ctx.quadraticCurveTo(-7.4, -24, -6.4, -3);
  ctx.moveTo(-1.6, -47);
  ctx.quadraticCurveTo(-2.4, -24, -1.4, -3);
  ctx.stroke();
  ctx.strokeStyle = C.cream;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  for (let y = -43; y < -4; y += 5) {
    flat(ctx, capsule(-6.8, y, -2, y + 0.3, 0.8), C.woodLight, INK, 0.7);
  }
  // Long arrows leaning against the footing + a quiver.
  arrowBundle(ctx, 18, -2, 3, 16, FOREST_L, 0.25, 4);
  quiverBarrel(ctx, 20, 0, 3, 6, C.leather, C.gold, FOREST_L, 2, 4);
  // Nest: outer wall (redrawn in front), floor, back inner wall.
  plankWall(ctx, 13.5, -50, 14, C.wood, C.woodLight, 8);
  const fl = ellipse(0, -55, 12, 12 * K);
  flat(ctx, fl, C.woodShade, INK, 1.1);
  backWall(ctx, 12, -55, 9, C.wood);
  // Guy ropes + mast with a crow's-nest flag.
  ctx.strokeStyle = rgba(C.cream, 0.9);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(1, -101);
  ctx.lineTo(-13.5, -64);
  ctx.moveTo(1, -101);
  ctx.lineTo(13.5, -64);
  ctx.stroke();
  pole(ctx, 1, -62, -104, C.woodShade, C.gold, 1.3);
  flat(ctx, capsule(-6, -90, 8, -90, 0.9), C.woodShade, INK, 0.9);
  pennant(ctx, 1.8, -102, 22, 8, FOREST, FOREST_D, p, { tail: true, trim: C.gold, amp: 2.2 });
  // Lantern hanging from the yard.
  const lx = -5.5;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(lx, -90);
  ctx.lineTo(lx, -86.5);
  ctx.stroke();
  glow(ctx, lx, -84, 6, C.fireLight, 0.35 + 0.15 * wave(p, 2));
  blob(ctx, rrectP(lx - 1.6, -86.6, 3.2, 4.4, 0.8), { fill: C.fireLight, shade: C.gold, lw: 0.9 });
  flat(ctx, capsule(lx - 1.9, -86.6, lx + 1.9, -86.6, 0.6), C.ironShade, INK, 0.6);
}

function paintLongbowFront(ctx: Ctx): void {
  plankWall(ctx, 13.5, -50, 14, C.wood, C.woodLight, 8);
  band(ctx, 13.6, -60.5, 1.6, C.gold);
  // Green cloth with a gold stag-eye emblem hung on the nest.
  const pth = poly([-6, -60, 6, -60, 6, -48, 0, -45, -6, -48]);
  blob(ctx, pth, { fill: FOREST, shade: FOREST_D, lw: 1.2 });
  ctx.save();
  ctx.clip(pth);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.2;
  ctx.stroke(pth);
  ctx.restore();
  flat(ctx, ellipse(0, -53.4, 3, 2), C.gold, INK, 0.8);
  flat(ctx, circle(0, -53.4, 1.1), FOREST_D, false);
  flat(ctx, circle(-0.4, -53.8, 0.4), C.goldLight, false);
}

/** Inner face of the back half of a round wall (seen across the floor). */
function backWall(ctx: Ctx, r: number, y: number, h: number, fill: Hex): void {
  const p = new Path2D();
  p.ellipse(0, y - h, r, r * K, 0, PI, PI * 2, false);
  p.ellipse(0, y, r, r * K, 0, PI * 2, PI, true);
  p.closePath();
  ctx.fillStyle = shade(fill, 0.2);
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  ctx.strokeStyle = shade(fill, 0.45);
  ctx.lineWidth = 0.7;
  for (let i = 1; i < 8; i++) {
    const th = PI + (i / 8) * PI;
    ctx.beginPath();
    ctx.moveTo(Math.cos(th) * r, y + Math.sin(th) * r * K + 1);
    ctx.lineTo(Math.cos(th) * r, y - h + Math.sin(th) * r * K - 1);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke(p);
}

function rrectP(x: number, y: number, w: number, h: number, r: number): Path2D {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
}

const LONG: ArcherLook = {
  tunic: FOREST,
  tunicD: FOREST_D,
  head: 'longhood',
  hat: FOREST_L,
  hatD: FOREST,
  trim: C.gold,
  cape: FOREST,
  capeD: FOREST_D,
  bow: 'long',
  bowC: '#8a5a2c',
  bowD: '#5a3518',
  bowTip: C.gold,
  fletch: C.gold,
  spyglass: true,
};

registerSprite('tower:archer_longbow', { w: 110, h: 130, ax: 55, ay: 112, frames: { idle: 6 }, fps: { idle: 6 }, paint: paintLongbow });
registerSprite('tower:archer_longbow_front', { w: 110, h: 130, ax: 55, ay: 112, frames: { idle: 1 }, paint: paintLongbowFront });
registerSprite('crew:longbow', {
  w: 56,
  h: 54,
  ax: 22,
  ay: 40,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 12 },
  paint: (ctx, pose) => paintArcherCrew(ctx, pose, LONG),
});
registerTowerArt('archer_longbow', {
  body: 'tower:archer_longbow',
  crew: [{ sprite: 'crew:longbow', x: 0, y: -52 }],
  front: 'tower:archer_longbow_front',
});

// ================================================================ volley

const CRIM = '#c2303a';
const CRIM_D = '#861d29';
const CRIM_L = '#e2575c';

function paintVolley(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  groundShadow(ctx, 42, 17, 0.36, 0, 2);
  slab(ctx, 33, -3, 4, C.stone, C.stoneShade);
  // Squat drum of chunky stone.
  roundShaft(ctx, { r0: 30, y0: -3, r1: 27.5, y1: -38, rows: 5, cols: 8, base: '#c4b8a2', seed: 51, vary: 0.6, rough: true });
  band(ctx, 29, -18, 2.2, C.ironShade);
  studs(ctx, 29.2, -18, 8, C.steel, 0, K, 0.6);
  // Crimson door + arrow-bundles leaning on the drum.
  const dy = -3 + 30 * K * 0.97;
  const door = new Path2D();
  door.moveTo(-4.5, dy);
  door.lineTo(-4.5, dy - 8);
  door.arc(0, dy - 8, 4.5, PI, 0);
  door.lineTo(4.5, dy);
  door.closePath();
  blob(ctx, door, { fill: CRIM, shade: CRIM_D, lw: 1.2 });
  ctx.strokeStyle = CRIM_D;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, dy - 12);
  ctx.lineTo(0, dy);
  ctx.stroke();
  arrowBundle(ctx, -24, 2, 5, 13, CRIM, 0.5, 7);
  arrowBundle(ctx, 25, 2, 4, 12, CRIM, 0.45, 8);
  flat(ctx, capsule(-27, -3, -21, -3, 1.1), C.leatherShade, INK, 0.8);
  flat(ctx, capsule(22, -3, 28, -3, 1.1), C.leatherShade, INK, 0.8);
  // Drum top + brackets under the overhanging deck.
  blob(ctx, ellipse(0, -38, 27.5, 27.5 * K), { fill: C.stoneShade, shade: shade(C.stoneShade, 0.3), light: false, lw: 1.4 });
  for (let i = 0; i < 7; i++) {
    const th = ((i + 0.5) / 7) * PI;
    const c = Math.cos(th);
    const s = Math.sin(th);
    const x0 = c * 26.5;
    const y0 = -34 + s * 26.5 * K;
    const x1 = c * 31.5;
    const y1 = -46 + s * 31.5 * K;
    post(ctx, x0, y0, x1, y1, 1.3 * (0.4 + 0.6 * s), C.wood, C.woodShade);
  }
  // Wide deck.
  woodDeck(ctx, 33, -52, 5, 9, C.woodLight, C.wood);
  // Crimson skirt hanging from the deck rim.
  scallops(ctx, 33, -47, 10, 3.6, [CRIM, C.cream]);
  woodRail(ctx, 32.5, -52, 6, false, 8, shade(C.wood, 0.1));
  // Quivers bristling with arrows all round the back.
  const q: [number, number, number][] = [[-24, -59, 1], [-12, -63, 2], [12, -63, 3], [24, -59, 4]];
  for (const [x, y, s] of q) quiverBarrel(ctx, x, y, 3.2, 6, s % 2 ? C.leather : CRIM, C.gold, CRIM, s, 7);
  // Pennants at the back corners.
  for (const [x, o] of [[-30, 0], [30, 0.5]] as [number, number][]) {
    pole(ctx, x, -56, -86, C.woodShade, C.gold, 1);
    pennant(ctx, x + 0.6, -85, 13, 6, CRIM, CRIM_D, p + o, { tail: true, amp: 1.6 });
  }
}

function paintVolleyFront(ctx: Ctx): void {
  woodRail(ctx, 33, -52, 8, true, 8);
  // Bunting along the rail.
  scallops(ctx, 33.2, -59.6, 9, 2.6, [CRIM, C.gold], 0, K, 0.9);
  // Quivers lashed to the front corners.
  for (const s of [-1, 1]) {
    const x = s * 31;
    const y = -48;
    arrowBundle(ctx, x, y - 3, 4, 10, CRIM, 0.6, s + 3);
    blob(ctx, capsule(x, y + 2, x, y - 4, 2.4), { fill: C.leather, shade: C.leatherShade, lw: 1.1 });
    flat(ctx, capsule(x - 2.4, y - 1, x + 2.4, y - 1, 0.6), C.gold, INK, 0.5);
  }
}

const VOLLEY: ArcherLook = {
  tunic: C.cream,
  tunicD: C.creamShade,
  vest: CRIM,
  head: 'redcap',
  hat: CRIM,
  hatD: CRIM_D,
  trim: C.gold,
  feather: C.cream,
  hair: '#d9772f',
  freckles: true,
  bow: 'short',
  bowC: C.woodLight,
  fletch: CRIM_L,
};

registerSprite('tower:archer_volley', { w: 110, h: 130, ax: 55, ay: 100, frames: { idle: 4 }, fps: { idle: 6 }, paint: paintVolley });
registerSprite('tower:archer_volley_front', { w: 110, h: 130, ax: 55, ay: 100, frames: { idle: 1 }, paint: paintVolleyFront });
registerSprite('crew:volley', {
  w: 50,
  h: 46,
  ax: 20,
  ay: 30,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 6, attack: 22 },
  paint: (ctx, pose) => paintArcherCrew(ctx, pose, VOLLEY),
});
registerTowerArt('archer_volley', {
  body: 'tower:archer_volley',
  crew: [
    { sprite: 'crew:volley', x: -11, y: -42 },
    { sprite: 'crew:volley', x: 11, y: -42 },
  ],
  front: 'tower:archer_volley_front',
});

// ================================================================ thorn

const BARK = '#7a5232';
const BARK_D = '#4e321d';
const BARK_L = '#a27448';
const GLOWC = '#c8f05a';

/** Tapered organic limb through [x, y, halfWidth] points (roots, trunks, branches). */
function taper(ctx: Ctx, pts: [number, number, number][], fill: Hex, dark: Hex, lw = 1.5): Path2D {
  const L: number[] = [];
  const R: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, y, w] = pts[i];
    const [xa, ya] = pts[Math.max(0, i - 1)];
    const [xb, yb] = pts[Math.min(pts.length - 1, i + 1)];
    const a = Math.atan2(yb - ya, xb - xa) + PI / 2;
    L.push(x + Math.cos(a) * w, y + Math.sin(a) * w);
    R.push(x - Math.cos(a) * w, y - Math.sin(a) * w);
  }
  const all = [...L];
  for (let i = R.length / 2 - 1; i >= 0; i--) all.push(R[i * 2], R[i * 2 + 1]);
  const path = smooth(all);
  blob(ctx, path, { fill, shade: dark, lw, so: [1.6, 1.2], lo: [1.1, 0.9] });
  return path;
}

/** A bumpy leaf clump (cloud of leaves) with a lit top-left. */
function clump(ctx: Ctx, x: number, y: number, rx: number, ry: number, seed: number, base: Hex, dark: Hex, light: Hex): void {
  const rnd = prand(seed);
  const n = 11;
  const pts: number[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * TAU;
    const k = i % 2 ? 0.84 + rnd() * 0.06 : 1 + rnd() * 0.06;
    pts.push(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  const path = smooth(pts);
  blob(ctx, path, { fill: base, shade: dark, light, so: [2.4, 2.8], lo: [1.8, 2.2], lw: 1.5 });
  // Leaf tick marks for texture.
  ctx.save();
  ctx.clip(path);
  ctx.strokeStyle = rgba(dark, 0.6);
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 6; i++) {
    const a = rnd() * TAU;
    const rr = 0.3 + rnd() * 0.5;
    const lx = x + Math.cos(a) * rx * rr;
    const ly = y + Math.sin(a) * ry * rr;
    ctx.beginPath();
    ctx.moveTo(lx - 1.6, ly + 0.4);
    ctx.quadraticCurveTo(lx, ly - 1.3, lx + 1.6, ly + 0.4);
    ctx.stroke();
  }
  ctx.restore();
}

function leaf(ctx: Ctx, x: number, y: number, len: number, a: number, fill: Hex, dark: Hex): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  const w = len * 0.42;
  blob(ctx, smooth([-len * 0.15, 0, len * 0.3, -w, len * 0.8, -w * 0.4, len, 0, len * 0.8, w * 0.45, len * 0.3, w]), { fill, shade: dark, lw: 1, so: [0.6, 0.7], lo: [0.5, 0.5] });
  ctx.strokeStyle = rgba(dark, 0.8);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(len * 0.8, 0);
  ctx.stroke();
  ctx.restore();
}

function seedPod(ctx: Ctx, x: number, y: number, len: number, pulse: number): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 1, y + len * 0.5, x, y + len);
  ctx.stroke();
  ctx.strokeStyle = C.leafShade;
  ctx.lineWidth = 0.6;
  ctx.stroke();
  const cy = y + len + 3;
  glow(ctx, x, cy, 9 + pulse * 3, GLOWC, 0.35 + pulse * 0.3);
  blob(ctx, smooth([x, cy - 3.6, x + 2.6, cy - 0.6, x + 1.8, cy + 2.6, x, cy + 3.6, x - 1.8, cy + 2.6, x - 2.6, cy - 0.6]), { fill: mix(GLOWC, '#fffbd0', 0.3 + pulse * 0.3), shade: '#8fbf2a', lw: 1 });
  flat(ctx, ellipse(x - 0.8, cy - 1, 0.8, 1.2), '#ffffe8', false);
  // Little leaf cap.
  flat(ctx, smooth([x - 2.4, cy - 3, x, cy - 4.6, x + 2.4, cy - 3, x, cy - 2.2]), C.leaf, INK, 0.8);
}

function paintThorn(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  groundShadow(ctx, 42, 17, 0.36, 0, 2);
  // Mossy ground mound.
  blob(ctx, ellipse(0, 0, 32, 12.5), { fill: '#7a6a48', shade: '#57492f', lw: 1.6 });
  blob(ctx, ellipse(0, -1.5, 30, 11), { fill: C.grassShade, shade: shade(C.grassShade, 0.2), light: C.grass, lw: 1.2 });
  // Boulders gripped by roots.
  const stones: [number, number, number, number][] = [[-21, -2, 8.5, 6.5], [20, -1, 9, 6.5], [-6, 5, 6.5, 4.5], [9, 5.5, 6, 4]];
  for (const [x, y, rx, ry] of stones) {
    blob(ctx, smooth([x - rx, y + ry * 0.4, x - rx * 0.8, y - ry * 0.7, x - rx * 0.1, y - ry, x + rx * 0.8, y - ry * 0.6, x + rx, y + ry * 0.3, x + rx * 0.3, y + ry * 0.7, x - rx * 0.5, y + ry * 0.7]), { fill: C.stone, shade: C.stoneShade, lw: 1.4 });
    flat(ctx, ellipse(x - rx * 0.2, y - ry * 0.75, rx * 0.5, ry * 0.25), mix(C.leaf, C.grass, 0.5), false);
  }
  // Roots.
  const roots: [number, number, number][][] = [
    [[-7, -14, 4.2], [-14, -8, 3.4], [-20, -7, 2.6], [-26, -3, 1.6], [-28, 2, 0.6]],
    [[7, -14, 4.2], [14, -9, 3.2], [20, -7.5, 2.6], [26, -4, 1.6], [28, 1.5, 0.6]],
    [[-2, -10, 3.6], [-5, -2, 2.6], [-6, 3, 1.6], [-9, 7, 0.6]],
    [[3, -10, 3.4], [7, -1, 2.4], [9, 4, 1.4], [12, 7.5, 0.5]],
  ];
  for (const r of roots) taper(ctx, r, BARK, BARK_D, 1.4);
  // Trunk, twisting slightly.
  const trunk = taper(ctx, [[0, -6, 12], [-1.5, -18, 10], [1, -30, 9], [-0.5, -42, 10], [0, -50, 13]], BARK, BARK_D, 1.8);
  ctx.save();
  ctx.clip(trunk);
  ctx.strokeStyle = BARK_D;
  ctx.lineWidth = 1;
  for (const x of [-7, -3, 2, 6]) {
    ctx.beginPath();
    ctx.moveTo(x, -4);
    ctx.bezierCurveTo(x - 2.5, -18, x + 2.5, -32, x - 1, -52);
    ctx.stroke();
  }
  ctx.strokeStyle = rgba(BARK_L, 0.9);
  ctx.lineWidth = 0.8;
  for (const x of [-8.5, -4.5]) {
    ctx.beginPath();
    ctx.moveTo(x, -6);
    ctx.bezierCurveTo(x - 2, -18, x + 2, -32, x - 0.5, -48);
    ctx.stroke();
  }
  ctx.restore();
  // Knot hole with a little owl peeking out.
  const ox = 2;
  const oy = -27;
  blob(ctx, ellipse(ox, oy, 4.6, 5.6), { fill: BARK_L, shade: BARK_D, lw: 1.3 });
  flat(ctx, ellipse(ox, oy + 0.4, 3.4, 4.4), '#2a1810', INK, 1);
  const blink = pose.f === 3;
  for (const ex of [ox - 1.4, ox + 1.4]) {
    if (blink) {
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(ex - 0.9, oy - 0.6);
      ctx.lineTo(ex + 0.9, oy - 0.6);
      ctx.stroke();
    } else {
      flat(ctx, circle(ex, oy - 0.6, 1.2), C.gold, false);
      flat(ctx, circle(ex + 0.2, oy - 0.5, 0.55), INK, false);
    }
  }
  flat(ctx, poly([ox - 0.6, oy + 0.6, ox + 0.6, oy + 0.6, ox, oy + 1.8]), C.bronze, false);
  // Woven-branch platform.
  const deck = ellipse(0, -55, 25, 25 * K);
  ctx.fillStyle = BARK;
  ctx.fill(cylPath(25, -51, 25, -55));
  cylLight(ctx, cylPath(25, -51, 25, -55), 0, 25);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke(cylPath(25, -51, 25, -55));
  blob(ctx, deck, { fill: '#9b7346', shade: BARK_D, lw: 1.5 });
  ctx.save();
  ctx.clip(deck);
  ctx.strokeStyle = BARK_D;
  ctx.lineWidth = 0.8;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -55, 25 * (i / 4), 25 * K * (i / 4), 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  // Branches rising behind the platform to hold the canopy.
  taper(ctx, [[-8, -60, 3], [-14, -70, 2.6], [-20, -82, 2.2], [-22, -90, 1.6]], BARK, BARK_D, 1.4);
  taper(ctx, [[8, -60, 3], [15, -72, 2.6], [20, -84, 2], [22, -92, 1.4]], BARK, BARK_D, 1.4);
  taper(ctx, [[0, -62, 2.4], [1, -76, 2], [0, -88, 1.5]], shade(BARK, 0.15), BARK_D, 1.3);
  // Back rail of twisted branches.
  for (const off of [0, 2.5]) {
    const bp = new Path2D();
    bp.ellipse(0, -60 - off, 24.4, 24.4 * K, 0, PI, TAU, false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.stroke(bp);
    ctx.strokeStyle = off ? BARK_L : BARK;
    ctx.lineWidth = 1.8;
    ctx.stroke(bp);
  }
  // Canopy: dark underside first, then back clumps (dark), then front clumps (bright).
  flat(ctx, ellipse(0, -79, 26, 9), shade(C.leafShade, 0.35), INK, 1.3);
  const sway = wave(p) * 0.6;
  const L0 = C.leaf;
  clump(ctx, -22 + sway, -84, 16, 11, 1, shade(L0, 0.2), C.leafShade, shade(C.leafLight, 0.1));
  clump(ctx, 22 + sway, -85, 16, 11, 2, shade(L0, 0.2), C.leafShade, shade(C.leafLight, 0.1));
  clump(ctx, 0 + sway, -96, 18, 10, 3, shade(L0, 0.1), C.leafShade, C.leafLight);
  clump(ctx, -31 + sway * 1.3, -73, 10, 8, 4, L0, C.leafShade, C.leafLight);
  clump(ctx, 32 + sway * 1.3, -74, 10, 8, 5, L0, C.leafShade, C.leafLight);
  clump(ctx, -13 + sway, -88, 14, 10, 6, mix(L0, C.leafLight, 0.15), C.leafShade, C.leafLight);
  clump(ctx, 13 + sway, -89, 14, 10, 7, mix(L0, C.leafLight, 0.15), C.leafShade, C.leafLight);
  // Leaves sprinkled at the edges.
  leaf(ctx, -40 + sway, -70, 6, 2.6, C.leafLight, C.leaf);
  leaf(ctx, 40 + sway, -71, 6, 0.5, C.leafLight, C.leaf);
  leaf(ctx, 8 + sway, -107, 6, -1.2, C.leafLight, C.leaf);
  // Gold-green blossoms in the canopy.
  for (const [x, y] of [[-18, -92], [16, -95], [-30, -78], [28, -80], [2, -101]]) {
    flat(ctx, star5(x + sway, y, 2.2, 0.5), '#f4f0a0', INK, 0.7);
    flat(ctx, circle(x + sway, y, 0.9), C.gold, false);
  }
  // Glowing seed pods hanging at the sides.
  const pods: [number, number, number, number][] = [[-30, -68, 6, 0], [30, -69, 7, 0.33], [-22, -74, 9, 0.66], [23, -76, 9.5, 0.15]];
  for (const [x, y, l, o] of pods) seedPod(ctx, x + sway, y, l, 0.5 + 0.5 * wave(p, 1, o));
  // Drifting motes.
  const rnd = prand(77);
  for (let i = 0; i < 5; i++) {
    const bx = (rnd() - 0.5) * 70;
    const by = -60 - rnd() * 40;
    const t = (p + i / 5) % 1;
    sparkle(ctx, bx + Math.sin(t * TAU) * 3, by - t * 6, 1.4 * Math.sin(t * PI), GLOWC, Math.sin(t * PI));
  }
}

function paintThornFront(ctx: Ctx): void {
  // Front rail of woven living branches with leaves.
  for (const [off, w] of [[3.5, 2], [7.5, 2.4]] as [number, number][]) {
    const fp = arcPath(0, -55 - off, 25);
    ctx.strokeStyle = INK;
    ctx.lineWidth = w + 1.6;
    ctx.stroke(fp);
    ctx.strokeStyle = off > 4 ? BARK_L : BARK;
    ctx.lineWidth = w;
    ctx.stroke(fp);
  }
  for (let i = 0; i <= 6; i++) {
    const th = (i / 6) * PI;
    const x = Math.cos(th) * 25;
    const y = -55 + Math.sin(th) * 10;
    post(ctx, x, y + 3, x, y - 8, 1.3, BARK, BARK_D);
  }
  const lv: [number, number, number][] = [[-22, -54, 2.4], [-10, -50, 0.4], [7, -50, -0.6], [21, -54, 0.9], [-25, -60, 3.4], [25, -60, -0.3]];
  for (const [x, y, a] of lv) leaf(ctx, x, y, 5, a, C.leafLight, C.leaf);
  flat(ctx, star5(-15, -51.5, 2, 0.5), '#f4f0a0', INK, 0.7);
  flat(ctx, star5(15, -51.5, 2, 0.5), '#f4f0a0', INK, 0.7);
}

const THORN: ArcherLook = {
  tunic: '#8a6a3a',
  tunicD: '#5e4524',
  head: 'leaf',
  hat: '#a6d65a',
  hatD: '#5f9135',
  leafCape: true,
  cape: '#9ccf4a',
  capeD: '#5f9135',
  bow: 'living',
  bowC: '#9a7a3a',
  bowD: '#5e4524',
  fletch: GLOWC,
  arrowGlow: GLOWC,
  paint: '#d8f070',
  skin: '#e8b98c',
  skinD: '#c48d62',
};

registerSprite('tower:archer_thorn', { w: 110, h: 130, ax: 55, ay: 112, frames: { idle: 6 }, fps: { idle: 6 }, paint: paintThorn });
registerSprite('tower:archer_thorn_front', { w: 110, h: 130, ax: 55, ay: 112, frames: { idle: 1 }, paint: paintThornFront });
registerSprite('crew:thorn', {
  w: 50,
  h: 46,
  ax: 20,
  ay: 32,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 16 },
  paint: (ctx, pose) => paintArcherCrew(ctx, pose, THORN),
});
registerTowerArt('archer_thorn', {
  body: 'tower:archer_thorn',
  crew: [
    { sprite: 'crew:thorn', x: -10, y: -46 },
    { sprite: 'crew:thorn', x: 10, y: -46 },
  ],
  front: 'tower:archer_thorn_front',
});

// ================================================================ ballista

const TEAL = '#2aa59a';
const TEAL_D = '#1a6f69';
const TEAL_L = '#7fe0d2';
const BASTION = '#b3aca2';

/** Point on an n-gon prism outline. */
const NP = (r: number, y: number, a: number): [number, number] => [Math.cos(a) * r, y + Math.sin(a) * r * K];

/** Faceted stone prism (octagonal bastion): visible front faces with per-face light. */
function prism(ctx: Ctx, n: number, r: number, y0: number, y1: number, rot: number, stone: Hex, rows: number, seed: number, front = true): void {
  const rnd = prand(seed);
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * TAU;
    const a1 = rot + ((i + 1) / n) * TAU;
    const mid = (a0 + a1) / 2;
    if (front !== Math.sin(mid) > 0) continue;
    const [x0, yb0] = NP(r, y0, a0);
    const [x1, yb1] = NP(r, y0, a1);
    const [, yt0] = NP(r, y1, a0);
    const [, yt1] = NP(r, y1, a1);
    const face = poly([x0, yb0, x1, yb1, x1, yt1, x0, yt0]);
    const lit = -Math.cos(mid);
    const col = mix(stone, lit > 0 ? tint(stone, 0.4) : shade(stone, 0.45), Math.abs(lit) * 0.75);
    ctx.fillStyle = shade(col, 0.35);
    ctx.fill(face);
    // Blocks.
    ctx.save();
    ctx.clip(face);
    for (let rr = 0; rr < rows; rr++) {
      const ta = rr / rows;
      const tb = (rr + 1) / rows;
      const cols = 3;
      const off = rr % 2 ? 0.5 : 0;
      for (let c = -1; c <= cols; c++) {
        const ua = Math.max(0, Math.min(1, (c + off) / cols));
        const ub = Math.max(0, Math.min(1, (c + 1 + off) / cols));
        if (ub - ua < 0.02) continue;
        const P = (u: number, t: number): [number, number] => {
          const xb = x0 + (x1 - x0) * u;
          const ybb = yb0 + (yb1 - yb0) * u;
          const ytt = yt0 + (yt1 - yt0) * u;
          return [xb, ybb + (ytt - ybb) * t];
        };
        const g = 0.06;
        const q = [...P(ua + g / 3, ta + g), ...P(ub - g / 3, ta + g), ...P(ub - g / 3, tb - g), ...P(ua + g / 3, tb - g)];
        const v = rnd();
        ctx.fillStyle = mix(col, v < 0.5 ? tint(col, 0.3) : shade(col, 0.2), Math.abs(v - 0.5));
        ctx.fill(poly(q));
        ctx.strokeStyle = tint(col, 0.35);
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(q[6], q[7]);
        ctx.lineTo(q[4], q[5]);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke(face);
  }
}

/** Octagonal slab top. */
function ngon(r: number, y: number, n: number, rot: number): Path2D {
  const pts: number[] = [];
  for (let i = 0; i < n; i++) pts.push(...NP(r, y, rot + (i / n) * TAU));
  return poly(pts);
}

function ironStrap(ctx: Ctx, n: number, r: number, y: number, rot: number, w: number): void {
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * TAU;
    const a1 = rot + ((i + 1) / n) * TAU;
    const mid = (a0 + a1) / 2;
    if (Math.sin(mid) <= 0) continue;
    const [x0, y0] = NP(r + 0.5, y, a0);
    const [x1, y1] = NP(r + 0.5, y, a1);
    const q = poly([x0, y0 - w / 2, x1, y1 - w / 2, x1, y1 + w / 2, x0, y0 + w / 2]);
    const lit = -Math.cos(mid);
    blob(ctx, q, { fill: mix(C.iron, lit > 0 ? C.steel : C.ironShade, Math.abs(lit) * 0.6), shade: false, light: false, lw: 1 });
    for (const u of [0.2, 0.8]) {
      const x = x0 + (x1 - x0) * u;
      const yy = y0 + (y1 - y0) * u;
      flat(ctx, circle(x, yy, 0.7), C.steelLight, INK, 0.5);
    }
  }
}

const ROT = PI / 8;

function paintBallistaBody(ctx: Ctx, pose: Pose): void {
  const p = pose.p;
  groundShadow(ctx, 44, 17, 0.38, 0, 2);
  // Broad octagonal footing + battered walls.
  const foot = ngon(34, 0, 8, ROT);
  blob(ctx, foot, { fill: C.stoneShade, light: false, lw: 1.6 });
  prism(ctx, 8, 34, 0, -5, ROT, C.stone, 1, 3);
  flat(ctx, ngon(34, -5, 8, ROT), C.stone, INK, 1.4);
  prism(ctx, 8, 33, -5, -12, ROT, shade(BASTION, 0.06), 1, 4);
  flat(ctx, ngon(33, -12, 8, ROT), tint(BASTION, 0.2), INK, 1.3);
  prism(ctx, 8, 30, -12, -42, ROT, BASTION, 5, 9);
  ironStrap(ctx, 8, 30, -15, ROT, 2.2);
  ironStrap(ctx, 8, 30, -38, ROT, 2.2);
  // Arrow loops.
  for (const x of [-15, 15]) {
    flat(ctx, capsule(x, -26, x, -19, 0.9), '#22201f', INK, 0.8);
    flat(ctx, capsule(x - 2, -22.5, x + 2, -22.5, 0.7), '#22201f', false);
  }
  // Teal banners on the front-side faces.
  const sway = wave(p);
  banner(ctx, -17, -37, 10, 18, TEAL, TEAL_D, sway, { trim: C.steelLight, tail: true, rod: C.ironShade, emblem: (x, y) => boltBadge(ctx, x, y) });
  banner(ctx, 17, -37, 10, 18, TEAL, TEAL_D, -sway, { trim: C.steelLight, tail: true, rod: C.ironShade, emblem: (x, y) => boltBadge(ctx, x, y) });
  // Crest: a teal shield with a steel bolt, over the door.
  const cy = -28;
  blob(ctx, smooth([-6, cy - 6, 6, cy - 6, 5.6, cy + 1.5, 0, cy + 6, -5.6, cy + 1.5]), { fill: TEAL, shade: TEAL_D, lw: 1.4 });
  ctx.save();
  ctx.clip(smooth([-6, cy - 6, 6, cy - 6, 5.6, cy + 1.5, 0, cy + 6, -5.6, cy + 1.5]));
  ctx.strokeStyle = C.steelLight;
  ctx.lineWidth = 1.2;
  ctx.stroke(smooth([-6, cy - 6, 6, cy - 6, 5.6, cy + 1.5, 0, cy + 6, -5.6, cy + 1.5]));
  ctx.restore();
  boltBadge(ctx, 0, cy);
  // Iron-bound door.
  const door = new Path2D();
  door.moveTo(-5, -2.5 + 12);
  door.lineTo(-5, -2.5);
  door.arc(0, -2.5, 5, PI, 0);
  door.lineTo(5, 9.5);
  door.closePath();
  blob(ctx, door, { fill: C.woodShade, shade: shade(C.woodShade, 0.3), lw: 1.3 });
  ctx.strokeStyle = C.iron;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-5, 1);
  ctx.lineTo(5, 1);
  ctx.moveTo(-5, 6);
  ctx.lineTo(5, 6);
  ctx.stroke();
  // Platform slab + floor.
  prism(ctx, 8, 31.5, -42, -48, ROT, shade(BASTION, 0.05), 1, 12);
  const floor = ngon(29, -55, 8, ROT);
  flat(ctx, floor, '#8f8a84', INK, 1.3);
  ctx.save();
  ctx.clip(floor);
  ctx.strokeStyle = shade('#8f8a84', 0.3);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let x = -28; x < 30; x += 7) {
    ctx.moveTo(x, -70);
    ctx.lineTo(x + 4, -40);
  }
  ctx.stroke();
  ctx.restore();
  // Back parapet (inner faces) with a bolt rack and a teal pennant.
  backPrism(ctx, 8, 29, -55, -63, ROT, BASTION);
  for (let i = 0; i < 4; i++) {
    const x = -20 + i * 3.2;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(x, -60);
    ctx.lineTo(x + 2.5, -76);
    ctx.stroke();
    ctx.strokeStyle = C.woodLight;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    flat(ctx, poly([x + 2.5, -76, x + 1.2, -73, x + 3.8, -73]), C.steel, INK, 0.6);
    flat(ctx, poly([x + 0.3, -61, x - 1.2, -64.5, x + 0.9, -63, x + 2, -65]), TEAL, INK, 0.5);
  }
  flat(ctx, capsule(-22, -66, -8, -66, 0.8), C.ironShade, INK, 0.7);
  pole(ctx, 22, -62, -96, C.ironShade, C.steelLight, 1.1);
  pennant(ctx, 22.6, -93, 15, 7, TEAL, TEAL_D, p, { tail: true, trim: C.steelLight, amp: 2 });
  // The roost's mascot: a hawk perched on the pole top.
  hawk(ctx, 22, -97, pose.f === 2);
}

function hawk(ctx: Ctx, x: number, y: number, look: boolean): void {
  // Tail + body.
  blob(ctx, poly([x - 1.4, y - 2, x + 1.2, y - 2, x + 0.6, y + 4.2, x - 2.2, y + 3.6]), { fill: '#6b5440', shade: '#4a3828', lw: 1 });
  blob(ctx, ellipse(x, y - 4.6, 3.4, 4.4), { fill: '#8a6a4a', shade: '#5e4630', lw: 1.2 });
  flat(ctx, ellipse(x + 1, y - 4, 1.8, 3), '#f1e2c4', false);
  // Wing.
  blob(ctx, smooth([x - 3.2, y - 7, x - 0.6, y - 6.6, x + 0.4, y - 2.6, x - 1.6, y + 0.6, x - 3.6, y - 2]), { fill: '#6e5238', shade: '#4a3828', lw: 1 });
  ctx.strokeStyle = TEAL;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - 3, y - 4.6);
  ctx.lineTo(x - 0.6, y - 4.2);
  ctx.stroke();
  // Head, hooked beak, fierce eye.
  const hx = x + (look ? -0.6 : 0.6);
  blob(ctx, circle(hx, y - 9.6, 2.6), { fill: '#8a6a4a', shade: '#5e4630', lw: 1.1 });
  const d = look ? -1 : 1;
  flat(ctx, poly([hx + d * 2, y - 10.4, hx + d * 4.4, y - 9.6, hx + d * 3.2, y - 8, hx + d * 2.2, y - 8.8]), C.gold, INK, 0.7);
  flat(ctx, circle(hx + d * 1, y - 10.2, 0.95), '#ffd84a', INK, 0.5);
  flat(ctx, circle(hx + d * 1.2, y - 10.2, 0.4), INK, false);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(hx + d * 0.1, y - 11.6);
  ctx.lineTo(hx + d * 2, y - 11);
  ctx.stroke();
  // Talons.
  flat(ctx, capsule(x - 1.2, y - 0.6, x + 1.4, y - 0.6, 0.6), C.gold, INK, 0.5);
}

function backPrism(ctx: Ctx, n: number, r: number, y0: number, y1: number, rot: number, stone: Hex): void {
  for (let i = 0; i < n; i++) {
    const a0 = rot + (i / n) * TAU;
    const a1 = rot + ((i + 1) / n) * TAU;
    const mid = (a0 + a1) / 2;
    if (Math.sin(mid) > 0) continue;
    const [x0, yb0] = NP(r, y0, a0);
    const [x1, yb1] = NP(r, y0, a1);
    const [, yt0] = NP(r, y1, a0);
    const [, yt1] = NP(r, y1, a1);
    const lit = Math.cos(mid);
    const col = mix(stone, lit > 0 ? tint(stone, 0.25) : shade(stone, 0.4), Math.abs(lit) * 0.7);
    blob(ctx, poly([x0, yb0, x1, yb1, x1, yt1, x0, yt0]), { fill: shade(col, 0.08), shade: false, light: false, lw: 1.2 });
    const [xa, ya] = NP(r + 2.5, y1, a0);
    const [xb, yb] = NP(r + 2.5, y1, a1);
    blob(ctx, poly([x0, yt0, x1, yt1, xb, yb, xa, ya]), { fill: tint(stone, 0.3), shade: false, light: false, lw: 1.1 });
  }
}

function boltBadge(ctx: Ctx, x: number, y: number): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + 4);
  ctx.lineTo(x, y - 3);
  ctx.stroke();
  ctx.strokeStyle = C.steelLight;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  flat(ctx, poly([x, y - 5.2, x + 2, y - 2.4, x - 2, y - 2.4]), C.steelLight, INK, 0.6);
}

function paintBallistaFront(ctx: Ctx): void {
  // Front parapet faces with mounted teal shields.
  prism(ctx, 8, 31.5, -48, -63, ROT, BASTION, 3, 15);
  for (let i = 0; i < 8; i++) {
    const a0 = ROT + (i / 8) * TAU;
    const a1 = ROT + ((i + 1) / 8) * TAU;
    const mid = (a0 + a1) / 2;
    if (Math.sin(mid) <= 0) continue;
    const [x0, y0] = NP(31.5, -63, a0);
    const [x1, y1] = NP(31.5, -63, a1);
    const [xa, ya] = NP(28.5, -63, a0);
    const [xb, yb] = NP(28.5, -63, a1);
    blob(ctx, poly([x0, y0, x1, y1, xb, yb, xa, ya]), { fill: tint(BASTION, 0.35), shade: false, light: false, lw: 1.1 });
  }
  ironStrap(ctx, 8, 31.5, -50, ROT, 1.8);
  for (const x of [-22, 22]) {
    const y = -48;
    blob(ctx, smooth([x - 4, y - 5, x + 4, y - 5, x + 3.6, y + 1, x, y + 4, x - 3.6, y + 1]), { fill: TEAL, shade: TEAL_D, lw: 1.2 });
    flat(ctx, capsule(x, y - 4, x, y + 2.6, 0.7), C.steelLight, false);
    flat(ctx, capsule(x - 2.6, y - 1.6, x + 2.6, y - 1.6, 0.7), C.steelLight, false);
  }
}

/** The mounted ballista + its operator. Faces right; pivot at (0, 0). */
function paintBallistaCrew(ctx: Ctx, pose: Pose): void {
  const atk = pose.state === 'attack';
  const p = pose.p;
  // Timeline: 0 cocked, 0.2 SNAP (release), 0.4 arms quiver, 0.6-0.8 crank back, 1 cocked + new bolt.
  let draw = 1;
  let loaded = true;
  let snap = 0;
  let crank = 0;
  let recoil = 0;
  if (atk) {
    if (p < 0.1) draw = 1;
    else if (p < 0.3) {
      draw = 0;
      loaded = false;
      snap = 1;
      recoil = 1.6;
    } else if (p < 0.5) {
      draw = 0.05;
      loaded = false;
      snap = 0.4;
      recoil = 0.6;
    } else if (p < 0.7) {
      draw = 0.35;
      loaded = false;
      crank = 0.33;
    } else if (p < 0.9) {
      draw = 0.7;
      loaded = false;
      crank = 0.66;
    } else crank = 1;
  }
  const idleBob = pose.state === 'idle' ? wave(p) * 0.35 : 0;
  ctx.save();
  ctx.scale(1.3, 1.3);
  ctx.translate(-recoil, 0);
  // ---- operator behind the stock.
  const ox = -14;
  const oy = idleBob;
  // Body.
  blob(ctx, smooth([ox - 5, oy + 1, ox - 5.6, oy - 7, ox - 3.6, oy - 12.6, ox + 1, oy - 13.4, ox + 4.6, oy - 12, ox + 5.6, oy - 6, ox + 5, oy + 1]), { fill: C.iron, shade: C.ironShade, lw: 1.3 });
  flat(ctx, smooth([ox - 3.6, oy - 12, ox + 4.2, oy - 11.6, ox + 3.6, oy - 3, ox - 3, oy - 3]), TEAL, false);
  ctx.strokeStyle = C.steelLight;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(ox + 0.5, oy - 11.6);
  ctx.lineTo(ox + 0.5, oy - 3);
  ctx.stroke();
  // Head + kettle helm with teal plume.
  const hx = ox + 0.6;
  const hy = oy - 18;
  blob(ctx, ellipse(hx, hy, 5.2, 4.9), { fill: C.skin, shade: C.skinShade, lw: 1.3 });
  blob(ctx, ellipse(hx + 5.2, hy + 1, 1.2, 1.1), { fill: C.skin, shade: C.skinShade, lw: 0.9, light: false });
  flat(ctx, ellipse(hx + 2.6, hy - 0.2, 1.1, 1.2), '#ffffff', INK, 0.7);
  flat(ctx, circle(hx + 3, hy - 0.1, 0.6), INK, false);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(hx + 1.2, hy - 2.1);
  ctx.lineTo(hx + 4, hy - 1.6);
  ctx.stroke();
  // Bushy moustache.
  blob(ctx, smooth([hx + 1.6, hy + 2.2, hx + 4, hy + 1.4, hx + 6, hy + 2.6, hx + 3.6, hy + 3.6]), { fill: '#a0643a', lw: 0.8, shade: false, light: false });
  blob(ctx, smooth([hx - 3, hy - 6.6, hx + 5.5, hy - 6.8, hx + 6.5, hy - 2.6, hx - 5.8, hy - 2.4, hx - 5.6, hy - 5]), { fill: C.steel, shade: C.steelShade, lw: 1.3 });
  flat(ctx, capsule(hx - 7, hy - 2.6, hx + 7.6, hy - 2.8, 1.1), C.iron, INK, 1);
  blob(ctx, smooth([hx - 1, hy - 6.8, hx - 3, hy - 11, hx - 8, hy - 10.4, hx - 6.6, hy - 8, hx - 3.5, hy - 6.2]), { fill: TEAL, shade: TEAL_D, lw: 1 });
  // ---- ballista on its pivot.
  // Turntable post.
  blob(ctx, capsule(0, -1, 0, -8, 2.6, 2.2), { fill: C.woodShade, shade: shade(C.woodShade, 0.3), lw: 1.3 });
  flat(ctx, ellipse(0, -1, 5, 2), C.iron, INK, 1.1);
  // Winch drum at the back with a crank.
  const wx = -7;
  const wy = -9.5;
  blob(ctx, circle(wx, wy, 3.2), { fill: C.wood, shade: C.woodShade, lw: 1.2 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + crank * TAU * 1.5;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + Math.cos(a) * 3, wy + Math.sin(a) * 3);
    ctx.stroke();
  }
  // Stock.
  const stock = rrectQ(-11, -12.2, 25, 4.4, 1.4);
  blob(ctx, stock, { fill: C.wood, shade: C.woodShade, lw: 1.4 });
  flat(ctx, capsule(-9, -12.2, 13, -12.2, 0.6), C.woodShade, false);
  flat(ctx, capsule(-10, -8.4, 13, -8.4, 0.9), C.iron, INK, 0.7);
  // Bow arms (iron-shod), bent back by `draw`, snapped forward on release.
  const ax0 = 9;
  const ay0 = -10;
  const tipX = ax0 + 3.5 - draw * 7 + snap * 1.8;
  const tipY = 11.5 - draw * 1.2;
  for (const s of [-1, 1]) {
    const arm = new Path2D();
    arm.moveTo(ax0, ay0 + s * 1.5);
    arm.quadraticCurveTo(ax0 + 3.5 + snap * 1.5, ay0 + s * 7, tipX, ay0 + s * tipY);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    ctx.stroke(arm);
    ctx.strokeStyle = C.woodLight;
    ctx.lineWidth = 2.6;
    ctx.stroke(arm);
    ctx.strokeStyle = C.iron;
    ctx.lineWidth = 1;
    ctx.stroke(arm);
    flat(ctx, circle(tipX, ay0 + s * tipY, 1.4), C.steel, INK, 0.8);
  }
  // Torsion box at the bow.
  blob(ctx, rrectQ(ax0 - 2.6, ay0 - 4.6, 5.2, 9.2, 1.4), { fill: C.iron, shade: C.ironShade, lw: 1.3 });
  flat(ctx, capsule(ax0 - 2.6, ay0 - 1.5, ax0 + 2.6, ay0 - 1.5, 0.6), TEAL, false);
  flat(ctx, capsule(ax0 - 2.6, ay0 + 1.5, ax0 + 2.6, ay0 + 1.5, 0.6), TEAL, false);
  // String: back to the claw when drawn, straight across at the front when slack.
  const nx = ax0 - 2 - draw * 13;
  ctx.strokeStyle = 'rgba(255,248,224,0.95)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  if (snap > 0) {
    ctx.moveTo(tipX, ay0 - tipY);
    ctx.quadraticCurveTo(tipX - 1 - snap * 2, ay0, tipX, ay0 + tipY);
  } else {
    ctx.moveTo(tipX, ay0 - tipY);
    ctx.lineTo(nx, ay0 - 1);
    ctx.lineTo(tipX, ay0 + tipY);
  }
  ctx.stroke();
  // Claw.
  flat(ctx, rrectQ(nx - 2, ay0 - 3, 3, 3, 0.8), C.ironShade, INK, 0.8);
  // Bolt.
  if (loaded) {
    const bx0 = nx;
    const bx1 = bx0 + 24;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx0, ay0 - 2.4);
    ctx.lineTo(bx1, ay0 - 2.4);
    ctx.stroke();
    ctx.strokeStyle = C.woodLight;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    flat(ctx, poly([bx1 + 3.4, ay0 - 2.4, bx1 - 0.6, ay0 - 5, bx1 + 0.4, ay0 - 2.4, bx1 - 0.6, ay0 + 0.2]), C.steel, INK, 0.8);
    flat(ctx, poly([bx0 + 0.5, ay0 - 2.4, bx0 + 5, ay0 - 5.4, bx0 + 4, ay0 - 2.4, bx0 + 5, ay0 + 0.6]), TEAL, INK, 0.7);
  }
  if (snap >= 1) {
    ctx.strokeStyle = 'rgba(255,248,224,0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const dy of [-4, -1, 2.5]) {
      ctx.moveTo(ax0 + 6, ay0 + dy);
      ctx.lineTo(ax0 + 15, ay0 + dy - 0.3);
    }
    ctx.stroke();
    glow(ctx, ax0 + 8, ay0 - 1, 7, TEAL_L, 0.5);
  }
  // Operator's hands on the rear grips (or the crank).
  const handX = crank > 0 ? wx + Math.cos(crank * TAU * 1.5) * 3 : -9;
  const handY = crank > 0 ? wy + Math.sin(crank * TAU * 1.5) * 3 : -12;
  limb(ctx, ox + 3, oy - 11, handX, handY, 1.5, { fill: C.iron, shade: C.ironShade, lw: 1.1 });
  flat(ctx, circle(handX, handY, 1.6), C.leather, INK, 0.9);
  ctx.restore();
}

function rrectQ(x: number, y: number, w: number, h: number, r: number): Path2D {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
}

registerSprite('tower:archer_ballista', { w: 110, h: 130, ax: 55, ay: 110, frames: { idle: 4 }, fps: { idle: 5 }, paint: paintBallistaBody });
registerSprite('tower:archer_ballista_front', { w: 110, h: 130, ax: 55, ay: 110, frames: { idle: 1 }, paint: paintBallistaFront });
registerSprite('crew:ballista', {
  w: 76,
  h: 58,
  ax: 32,
  ay: 44,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 12 },
  paint: paintBallistaCrew,
});
registerTowerArt('archer_ballista', {
  body: 'tower:archer_ballista',
  crew: [{ sprite: 'crew:ballista', x: 2, y: -46 }],
  front: 'tower:archer_ballista_front',
});

void stoneCourses;
