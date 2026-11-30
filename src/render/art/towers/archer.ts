// Archer towers, tiers 1-3. archer1 is the REFERENCE for tower art: a building
// sprite (`tower:<art>`) plus crew sprites (`crew:<name>`) placed by
// registerTowerArt. The renderer draws the body, then each crew member at its
// offset, mirrored to face the target, playing 'attack' when that crew member
// shoots, then the optional `front` overlay (railing, battlement lip).
//
// Tower anchor (0, 0) = centre of the build pad on the ground. The pad is an
// ellipse ~64x26 around the anchor; the tower's foundation should cover it.
// Shots leave from about (0, -52), so crews stand with their feet near y = -46.
// Decks sit at about y = -49 so the crew stands in the middle of them and the
// front rail (~12px) hides them to the waist.
//
// Tiers read as progress: 1 = rough logs + fieldstone, 2 = dressed stone,
// timber gallery and a shingle canopy, 3 = a crenellated keep with gold trim,
// a turret and the blue-and-gold banner.

import { registerSprite, registerTowerArt, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, glow, groundShadow, poly, prand, smooth, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint, type Hex } from '../palette';
import { paintArcherCrew, type ArcherLook } from './archer-crew';
import {
  arcPath,
  archWindow,
  band,
  banner,
  coneRoof,
  cylLight,
  cylPath,
  eave,
  grain,
  K,
  lash,
  pennant,
  pole,
  post,
  quiverBarrel,
  roundShaft,
  slab,
  slit,
  stoneCourses,
  studs,
} from './archer-parts';

const PI = Math.PI;

/** Rough stone foundation shared by tier-1 towers. */
export function stoneFoundation(ctx: Ctx, rx = 30, ry = 12, top = -6): void {
  groundShadow(ctx, rx + 8, ry + 4, 0.35, 0, 2);
  blob(ctx, ellipse(0, 0, rx, ry), { fill: C.stoneShade, light: false });
  // Side band: a single course of rounded fieldstones.
  stoneCourses(ctx, { r0: rx, y0: 0, y1: top, rows: 1, cols: 9, base: C.stone, rough: true, seed: 11, k: ry / rx, vary: 0.7, moss: 0.12 });
  const side = new Path2D();
  side.ellipse(0, 0, rx, ry, 0, 0, PI);
  side.lineTo(-rx, top);
  side.ellipse(0, top, rx, ry, 0, PI, 0, true);
  side.closePath();
  cylLight(ctx, side, 0, rx, 0.8);
  blob(ctx, ellipse(0, top, rx, ry), { fill: C.stone, so: [1, 1.5] });
  // Flagstone seams on the top.
  ctx.strokeStyle = shade(C.stone, 0.3);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.ellipse(0, top, rx * 0.55, ry * 0.55, 0, 0, PI * 2);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * PI * 2 + 0.4;
    ctx.moveTo(Math.cos(a) * rx * 0.55, top + Math.sin(a) * ry * 0.55);
    ctx.lineTo(Math.cos(a) * rx * 0.95, top + Math.sin(a) * ry * 0.95);
  }
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke(side);
}

// ---------------------------------------------------------------- wood bits

/** Round plank deck: top surface at y, t thick. */
export function woodDeck(ctx: Ctx, r: number, y: number, t: number, seed = 1, top: Hex = C.woodLight, side: Hex = C.wood): void {
  const sp = cylPath(r, y + t, r, y);
  ctx.fillStyle = side;
  ctx.fill(sp);
  // Plank ends on the rim.
  ctx.save();
  ctx.clip(sp);
  ctx.strokeStyle = shade(side, 0.35);
  ctx.lineWidth = 0.8;
  for (let i = 1; i < 10; i++) {
    const th = (i / 10) * PI;
    const x = Math.cos(th) * r;
    const yy = y + Math.sin(th) * r * K;
    ctx.beginPath();
    ctx.moveTo(x, yy - 0.5);
    ctx.lineTo(x, yy + t + 0.5);
    ctx.stroke();
  }
  ctx.restore();
  cylLight(ctx, sp, 0, r, 0.9);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke(sp);
  const tp = ellipse(0, y, r, r * K);
  blob(ctx, tp, { fill: top, shade: shade(top, 0.22), so: [1.2, 1.6], lo: [0.8, 1], lw: 1.5 });
  grain(ctx, tp, -r, r, y - r * K, y + r * K, 3.2, 'h', shade(top, 0.3), seed);
}

/** Open rail along the front (or back) half of a deck at y, h tall. */
export function woodRail(ctx: Ctx, r: number, y: number, h: number, front: boolean, posts = 6, fill: Hex = C.wood, cap: Hex = C.woodLight): void {
  const k = K;
  const a0 = front ? 0 : PI;
  // Posts.
  for (let i = 0; i <= posts; i++) {
    const th = a0 + (i / posts) * PI;
    const x = Math.cos(th) * r;
    const yb = y + Math.sin(th) * r * k;
    post(ctx, x, yb + 0.5, x, yb - h, 1.25, front ? fill : shade(fill, 0.18), C.woodShade);
  }
  // Mid rail + top rail.
  for (const [dy, w] of [[h * 0.45, 1.6], [h, 2.4]] as [number, number][]) {
    const p = new Path2D();
    p.ellipse(0, y - dy, r, r * k, 0, a0, a0 + PI, false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = w + 1.6;
    ctx.stroke(p);
    ctx.strokeStyle = dy === h ? cap : fill;
    ctx.lineWidth = w;
    ctx.stroke(p);
  }
}

/** Solid plank wall along the front half of a deck (crow's nest, hoardings). */
export function plankWall(ctx: Ctx, r: number, y: number, h: number, fill: Hex = C.wood, cap: Hex = C.woodLight, planks = 9): Path2D {
  const p = cylPath(r, y, r, y - h);
  ctx.fillStyle = fill;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  const rnd = prand(planks * 7);
  for (let i = 0; i < planks; i++) {
    const t0 = (i / planks) * PI;
    const t1 = ((i + 1) / planks) * PI;
    const x0 = Math.cos(t0) * r;
    const x1 = Math.cos(t1) * r;
    ctx.fillStyle = mix(fill, rnd() < 0.5 ? tint(fill, 0.3) : shade(fill, 0.2), rnd() * 0.6);
    ctx.fillRect(Math.min(x0, x1) + 0.4, y - h - r * K - 2, Math.abs(x1 - x0) - 0.8, h + r * K * 2 + 4);
  }
  ctx.restore();
  cylLight(ctx, p, 0, r, 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke(p);
  // Cap rail.
  const cp = arcPath(0, y - h, r);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke(cp);
  ctx.strokeStyle = cap;
  ctx.lineWidth = 2.4;
  ctx.stroke(cp);
  return p;
}


// ---------------------------------------------------------------- archer1

function paintArcher1(ctx: Ctx, pose: Pose): void {
  stoneFoundation(ctx, 28, 11, -5);
  // Back legs (darker) + a back brace.
  post(ctx, -9, -9, -8, -50, 2.3, shade(C.wood, 0.2), C.woodShade);
  post(ctx, 9, -9, 8, -50, 2.3, shade(C.wood, 0.2), C.woodShade);
  post(ctx, -9, -16, 8, -40, 1.1, shade(C.wood, 0.3), C.woodShade);
  // Front legs: stout logs splayed out at the foot.
  post(ctx, -19, -6, -14, -46, 2.8, C.wood, C.woodShade);
  post(ctx, 19, -6, 14, -46, 2.8, C.wood, C.woodShade);
  // Bark rings.
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 0.8;
  for (const [x0, x1] of [[-19, -14], [19, 14]]) {
    for (const t of [0.25, 0.55, 0.8]) {
      const x = x0 + (x1 - x0) * t;
      const y = -6 + (-46 + 6) * t;
      ctx.beginPath();
      ctx.moveTo(x - 2, y);
      ctx.quadraticCurveTo(x, y + 1, x + 2, y);
      ctx.stroke();
    }
  }
  // Front X braces with rope lashings.
  post(ctx, -17, -13, 15, -38, 1.3, C.woodLight, C.woodShade);
  post(ctx, 17, -13, -15, -38, 1.3, C.wood, C.woodShade);
  lash(ctx, 0, -25.5, 3.6, 0);
  lash(ctx, -16.6, -13.5, 3, -0.2);
  lash(ctx, 16.6, -13.5, 3, 0.2);
  // Ladder up the front-left.
  post(ctx, -9.5, 0, -7.4, -41, 1, C.woodLight, C.woodShade);
  post(ctx, -3.5, 0.8, -2.2, -41, 1, C.woodLight, C.woodShade);
  for (let y = -5; y > -40; y -= 5.5) {
    const t = -y / 42;
    flat(ctx, capsule(-9.5 + 2.1 * t, y, -3.5 + 1.3 * t, y + 0.3, 0.8), C.woodLight, INK, 0.8);
  }
  // Deck with plank-end rim.
  woodDeck(ctx, 23, -53, 4, 3);
  // Low back rail, arrow basket, pennant.
  woodRail(ctx, 23, -53, 6, false, 5);
  quiverBarrel(ctx, 15, -59, 3.2, 5.5, C.thatch, C.woodShade, C.red, 5, 5);
  pole(ctx, -17, -58, -86, C.woodShade, C.woodLight, 1.1);
  lash(ctx, -17, -62, 2.4, 0);
  pennant(ctx, -16.4, -85, 15, 7, C.green, C.greenShade, pose.p, { tail: true });
}

/** Front railing drawn OVER the crew so archers look like they stand inside. */
function paintArcher1Rail(ctx: Ctx): void {
  woodRail(ctx, 23, -53, 8, true, 6);
  lash(ctx, -21.9, -48.5, 2.6, 0);
  lash(ctx, 21.9, -49, 2.6, 0);
}

const LOOK1: ArcherLook = { tunic: '#5aa84a', tunicD: C.greenShade, head: 'hood', hat: C.green, hatD: C.greenShade, bow: 'short', bowC: C.woodLight, fletch: C.red };

registerSprite('tower:archer1', { w: 110, h: 130, ax: 55, ay: 104, frames: { idle: 4 }, fps: { idle: 5 }, paint: paintArcher1 });
registerSprite('tower:archer1_rail', { w: 110, h: 130, ax: 55, ay: 104, frames: { idle: 1 }, paint: paintArcher1Rail });
registerSprite('crew:archer1', {
  w: 50,
  h: 44,
  ax: 20,
  ay: 30,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 16 },
  paint: (ctx, pose) => paintArcherCrew(ctx, pose, LOOK1),
});
registerTowerArt('archer1', {
  body: 'tower:archer1',
  crew: [
    { sprite: 'crew:archer1', x: -9, y: -46 },
    { sprite: 'crew:archer1', x: 10, y: -46 },
  ],
  front: 'tower:archer1_rail',
});

// ---------------------------------------------------------------- archer2

/** Half-timbered cylinder (plaster + dark beams). */
function halfTimber(ctx: Ctx, r0: number, y0: number, r1: number, y1: number, plaster: Hex, beam: Hex, n = 6): void {
  const p = cylPath(r0, y0, r1, y1);
  ctx.fillStyle = plaster;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  // Plaster blotches.
  const rnd = prand(41);
  for (let i = 0; i < 16; i++) {
    const th = rnd() * PI;
    const yy = y1 + rnd() * (y0 - y1);
    const rr = r0 + (r1 - r0) * ((y0 - yy) / (y0 - y1));
    ctx.fillStyle = rgba(rnd() < 0.5 ? '#fff6dc' : '#b89a72', 0.35);
    ctx.beginPath();
    ctx.ellipse(Math.cos(th) * rr, yy + Math.sin(th) * rr * K, 1.6, 1, 0, 0, PI * 2);
    ctx.fill();
  }
  const S = (th: number, t: number): [number, number] => {
    const yy = y0 + (y1 - y0) * t;
    const rr = r0 + (r1 - r0) * t;
    return [Math.cos(th) * rr, yy + Math.sin(th) * rr * K];
  };
  const stroke = (pts: [number, number][], w: number) => {
    const q = new Path2D();
    q.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts.slice(1)) q.lineTo(x, y);
    ctx.strokeStyle = INK;
    ctx.lineWidth = w + 1.4;
    ctx.stroke(q);
    ctx.strokeStyle = beam;
    ctx.lineWidth = w;
    ctx.stroke(q);
  };
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * PI;
    const w = 2.4 * (0.35 + 0.65 * Math.sin(th));
    stroke([S(th, -0.1), S(th, 1.1)], w);
    if (i < n) {
      const thb = ((i + 1) / n) * PI;
      // Diagonal braces alternate direction.
      const pts: [number, number][] = [];
      for (let s = 0; s <= 6; s++) {
        const u = s / 6;
        pts.push(S(th + (thb - th) * u, i % 2 ? u : 1 - u));
      }
      stroke(pts, 1.5 * (0.4 + 0.6 * Math.sin((th + thb) / 2)));
    }
  }
  ctx.restore();
  cylLight(ctx, p, 0, Math.max(r0, r1), 1);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(p);
}

/** Straw archery target with an arrow in it. */
function target(ctx: Ctx, x: number, y: number, r: number): void {
  post(ctx, x - r * 0.5, y + 1, x - r * 0.2, y - r * 1.2, 0.9, C.woodShade, C.woodShade);
  post(ctx, x + r * 0.6, y + 1, x + r * 0.2, y - r * 1.2, 0.9, C.wood, C.woodShade);
  const cy = y - r * 1.05;
  blob(ctx, ellipse(x, cy, r, r * 1.02, 0.1), { fill: C.thatch, shade: C.thatchShade, lw: 1.3 });
  flat(ctx, ellipse(x + 0.3, cy, r * 0.7, r * 0.72, 0.1), C.cream, false);
  flat(ctx, ellipse(x + 0.4, cy, r * 0.48, r * 0.5, 0.1), C.red, false);
  flat(ctx, ellipse(x + 0.5, cy, r * 0.22, r * 0.24, 0.1), C.gold, false);
  // Arrow in the bullseye.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 0.5, cy);
  ctx.lineTo(x - 5.5, cy - 3.5);
  ctx.stroke();
  ctx.strokeStyle = C.woodLight;
  ctx.lineWidth = 0.7;
  ctx.stroke();
  flat(ctx, poly([x - 5.5, cy - 3.5, x - 8, cy - 6, x - 7.4, cy - 3.8, x - 8.6, cy - 2.6]), C.red, INK, 0.6);
}

function paintArcher2(ctx: Ctx, pose: Pose): void {
  groundShadow(ctx, 40, 16, 0.36, 0, 2);
  // Dressed stone plinth + base.
  slab(ctx, 30, -4, 5, C.stone, C.stoneShade);
  ctx.save();
  ctx.clip(cylPath(30, 1, 30, -4));
  stoneCourses(ctx, { r0: 30, y0: 1, y1: -4, rows: 1, cols: 11, base: C.stone, seed: 4, vary: 0.4 });
  ctx.restore();
  line2(ctx, cylPath(30, 1, 30, -4));
  roundShaft(ctx, { r0: 24, y0: -4, r1: 22.5, y1: -25, rows: 3, cols: 8, base: mix(C.stone, '#c9b79a', 0.4), seed: 9, vary: 0.5 });
  // A door with iron straps.
  archWindow(ctx, 0, -4.5 + 24 * K * 0.98, 8, 12, C.woodShade, { frame: C.stoneLight });
  ctx.strokeStyle = C.ironShade;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-3.6, 1.6);
  ctx.lineTo(3.6, 1.6);
  ctx.moveTo(-3.6, -3);
  ctx.lineTo(3.6, -3);
  ctx.stroke();
  // Joist ends under the jetty.
  for (let i = 1; i < 8; i++) {
    const th = (i / 8) * PI;
    const x = Math.cos(th) * 23.6;
    const y = -25 + Math.sin(th) * 23.6 * K;
    flat(ctx, ellipse(x, y + 0.8, 1.3 * (0.4 + 0.6 * Math.sin(th)), 1.2), C.woodShade, INK, 0.7);
  }
  // Timber upper level (jettied out).
  halfTimber(ctx, 24.5, -25, 24.5, -48.5, '#efe0bd', '#6a4022');
  band(ctx, 24.6, -25.5, 2.2, C.woodShade);
  // Shuttered window, warm light inside.
  const wy = -33 + 24.5 * K * 0.98;
  archWindow(ctx, 0, wy, 6, 9, '#ffcf6a', { frame: '#6a4022' });
  glow(ctx, 0, wy - 4, 7, C.fireLight, 0.25);
  blob(ctx, poly([-3, wy - 8.6, -7.5, wy - 8, -7.5, wy + 0.6, -3, wy]), { fill: C.green, shade: C.greenShade, lw: 1 });
  blob(ctx, poly([3, wy - 8.6, 7.5, wy - 8, 7.5, wy + 0.6, 3, wy]), { fill: C.green, shade: C.greenShade, lw: 1 });
  flat(ctx, capsule(-4, wy + 0.8, 4, wy + 0.8, 1), '#6a4022', INK, 0.8);
  // Deck.
  woodDeck(ctx, 26, -53, 4.5, 6);
  // Back posts + back rail.
  for (const x of [-14, 14]) post(ctx, x, -60, x, -88, 1.5, shade(C.wood, 0.2), C.woodShade);
  woodRail(ctx, 25.5, -53, 6, false, 6, shade(C.wood, 0.1));
  // Quiver barrel at the back left.
  quiverBarrel(ctx, -17, -58, 3.3, 6, C.leather, C.ironShade, C.red, 3, 5);
  // Shingle canopy.
  coneRoof(ctx, { r: 30, y: -81, apex: -102, base: C.roofRed, rows: 4, cols: 11, pow: 0.95, seed: 2 });
  eave(ctx, 30, -81, C.woodShade, 2.4);
  pole(ctx, 0, -101, -108, C.woodShade, C.gold, 0.9);
  pennant(ctx, 0.6, -108, 11, 5, C.green, C.greenShade, pose.p, { tail: true, amp: 1.4 });
  target(ctx, 28, 2, 6);
}

function paintArcher2Front(ctx: Ctx): void {
  // Corner posts at the sides, holding up the canopy.
  for (const s of [-1, 1]) {
    const th = s < 0 ? PI - 0.36 : 0.36;
    const x = Math.cos(th) * 25;
    const y = -53 + Math.sin(th) * 25 * K;
    const yt = -81 + Math.sin(th) * 30 * K - 1.5;
    post(ctx, x, y, x, yt, 1.8, C.wood, C.woodShade);
    // Knee brace.
    post(ctx, x, yt + 8, x - s * 6, yt + 1.5, 0.9, C.wood, C.woodShade);
  }
  woodRail(ctx, 26, -53, 8.5, true, 6);
}

const LOOK2: ArcherLook = { tunic: C.cream, tunicD: C.creamShade, vest: C.green, head: 'cap', hat: C.leather, hatD: C.leatherShade, trim: C.greenShade, feather: C.red, hair: C.brown, bow: 'short', bowC: C.woodLight, fletch: C.red };

registerSprite('tower:archer2', { w: 110, h: 130, ax: 55, ay: 112, frames: { idle: 4 }, fps: { idle: 5 }, paint: paintArcher2 });
registerSprite('tower:archer2_front', { w: 110, h: 130, ax: 55, ay: 112, frames: { idle: 1 }, paint: paintArcher2Front });
registerSprite('crew:archer2', {
  w: 50,
  h: 44,
  ax: 20,
  ay: 30,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 16 },
  paint: (ctx, pose) => paintArcherCrew(ctx, pose, LOOK2),
});
registerTowerArt('archer2', {
  body: 'tower:archer2',
  crew: [
    { sprite: 'crew:archer2', x: -10, y: -46 },
    { sprite: 'crew:archer2', x: 10, y: -46 },
  ],
  front: 'tower:archer2_front',
});

// ---------------------------------------------------------------- archer3

export interface Parapet {
  /** Outer radius, floor level, wall height above the floor, merlon height. */
  r: number;
  y: number;
  h: number;
  mh: number;
  /** Wall thickness. */
  t: number;
  stone: Hex;
  trim?: Hex;
  /** Front only: how far below the floor the outer face reaches. */
  drop?: number;
  /** Merlon centre angles (0 = right, PI/2 = front, PI = left; back half is PI..2PI). */
  merlons: number[];
  /** Merlon width in radians. */
  mw?: number;
  seed?: number;
}

/** Crenellated parapet ring: back half (inner faces) or front half (outer faces). */
export function parapet(ctx: Ctx, o: Parapet, front: boolean): void {
  const { r, y, h, mh, t, stone } = o;
  const ri = r - t;
  const top = y - h;
  const mw = o.mw ?? 0.32;
  const strip = (a0: number, a1: number, yy: number) => {
    const q = new Path2D();
    q.ellipse(0, yy, r, r * K, 0, a0, a1, false);
    q.ellipse(0, yy, ri, ri * K, 0, a1, a0, true);
    q.closePath();
    return q;
  };
  if (!front) {
    // Inner face of the far wall (reversed light: the far right catches the sun).
    const p = new Path2D();
    p.ellipse(0, top, ri, ri * K, 0, PI, PI * 2, false);
    p.ellipse(0, y, ri, ri * K, 0, PI * 2, PI, true);
    p.closePath();
    ctx.fillStyle = shade(stone, 0.1);
    ctx.fill(p);
    ctx.save();
    ctx.clip(p);
    ctx.fillStyle = hgradLocal(ctx, -ri, ri, [
      [0, rgba('#2b1830', 0.32)],
      [0.4, rgba('#2b1830', 0.08)],
      [0.7, rgba('#fff6dc', 0.1)],
      [1, rgba('#fff6dc', 0.25)],
    ]);
    ctx.fill(p);
    ctx.strokeStyle = shade(stone, 0.4);
    ctx.lineWidth = 0.7;
    const rows = Math.max(1, Math.round(h / 3));
    for (let i = 1; i < rows; i++) {
      const q = new Path2D();
      q.ellipse(0, y - (h * i) / rows, ri, ri * K, 0, PI, PI * 2, false);
      ctx.stroke(q);
    }
    for (let i = 1; i < 12; i++) {
      const th = PI + (i / 12) * PI;
      const x = Math.cos(th) * ri;
      const yy = Math.sin(th) * ri * K;
      for (let rr = i % 2; rr < rows; rr += 2) {
        ctx.beginPath();
        ctx.moveTo(x, y + yy - (h * rr) / rows);
        ctx.lineTo(x, y + yy - (h * (rr + 1)) / rows);
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke(p);
    blob(ctx, strip(PI, PI * 2, top), { fill: tint(stone, 0.25), shade: false, lw: 1.2 });
  } else {
    const yb = y + (o.drop ?? 0);
    const outer = cylPath(r, yb, r, top);
    stoneCourses(ctx, { r0: r, y0: yb, y1: top, rows: Math.max(2, Math.round((yb - top) / 4.5)), cols: 11, base: stone, seed: o.seed ?? 17, vary: 0.45 });
    cylLight(ctx, outer, 0, r, 1);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.7;
    ctx.stroke(outer);
    if (o.trim) band(ctx, r, top + 1.6, 1.8, o.trim);
    blob(ctx, strip(0, PI, top), { fill: tint(stone, 0.25), shade: false, lw: 1.2 });
  }
  // Merlons.
  for (const m of o.merlons) {
    const isFront = Math.sin(m) > 0;
    if (isFront !== front) continue;
    const a0 = m - mw / 2;
    const a1 = m + mw / 2;
    const rr = front ? r : ri;
    const steps = 5;
    const face: number[] = [];
    for (let s = 0; s <= steps; s++) {
      const th = a0 + (a1 - a0) * (s / steps);
      face.push(Math.cos(th) * rr, top + Math.sin(th) * rr * K + 0.5);
    }
    for (let s = steps; s >= 0; s--) {
      const th = a0 + (a1 - a0) * (s / steps);
      face.push(Math.cos(th) * rr, top - mh + Math.sin(th) * rr * K);
    }
    const lit = front ? -Math.cos(m) : Math.cos(m);
    const col = mix(stone, lit > 0 ? tint(stone, 0.35) : shade(stone, 0.3), Math.abs(lit) * 0.8);
    const fp = poly(face);
    blob(ctx, fp, { fill: col, shade: false, light: false, lw: 1.3 });
    // Merlon top.
    const q = new Path2D();
    q.ellipse(0, top - mh, r, r * K, 0, a0, a1, false);
    q.ellipse(0, top - mh, ri, ri * K, 0, a1, a0, true);
    q.closePath();
    blob(ctx, q, { fill: tint(stone, 0.45), shade: false, light: false, lw: 1.1 });
    if (o.trim && front) {
      ctx.strokeStyle = o.trim;
      ctx.lineWidth = 1;
      const tp = new Path2D();
      tp.ellipse(0, top - mh + 1, r, r * K, 0, a0 + 0.03, a1 - 0.03, false);
      ctx.stroke(tp);
    }
  }
}

function crest(ctx: Ctx, x: number, y: number, s: number): void {
  // Gold arrowhead crest: the Realmguard bowyers' badge.
  flat(ctx, poly([x, y - 4.2 * s, x + 3 * s, y, x + 1 * s, y - 0.4 * s, x + 1 * s, y + 3.4 * s, x - 1 * s, y + 3.4 * s, x - 1 * s, y - 0.4 * s, x - 3 * s, y]), C.gold, INK, 0.8);
  flat(ctx, poly([x - 2.4 * s, y + 3.8 * s, x, y + 2.4 * s, x + 2.4 * s, y + 3.8 * s, x, y + 5 * s]), C.goldLight, INK, 0.6);
}

const KEEP = '#d2c6b0';
const KEEP_PARAPET: Parapet = {
  r: 28,
  y: -55,
  h: 9,
  mh: 5.5,
  t: 2.8,
  stone: KEEP,
  trim: C.gold,
  drop: 9,
  merlons: [0.1, 0.5, PI - 0.5, PI - 0.1, PI + 0.3, PI + 0.75, PI + 1.2, PI + 1.57, PI + 1.94, PI + 2.39, PI + 2.84],
  mw: 0.34,
};

function paintArcher3(ctx: Ctx, pose: Pose): void {
  const sway = wave(pose.p);
  groundShadow(ctx, 42, 17, 0.38, 0, 2);
  // Two-step plinth.
  slab(ctx, 33, -3, 4, C.stone, C.stoneShade);
  slab(ctx, 30, -7, 4, KEEP, C.stone);
  // Turret rising behind on the right.
  roundShaft(ctx, { cx: 14, r0: 8, y0: -62, r1: 8, y1: -86, rows: 4, cols: 5, base: shade(KEEP, 0.08), seed: 21, vary: 0.4 });
  archWindow(ctx, 12.5, -76, 3, 5, '#ffcf6a', { frame: KEEP });
  band(ctx, 8, -85, 2, C.gold, 14);
  coneRoof(ctx, { cx: 14, r: 10.5, y: -86, apex: -104, base: C.roofBlue, rows: 4, cols: 7, pow: 1.1, bend: 1.2, seed: 8 });
  eave(ctx, 10.5, -86, C.gold, 1.6, 14);
  flat(ctx, circle(15.2, -104.5, 1.5), C.gold, INK, 0.9);
  // Main keep.
  roundShaft(ctx, { r0: 27, y0: -7, r1: 25, y1: -44, rows: 6, cols: 9, base: KEEP, seed: 5, vary: 0.45 });
  band(ctx, 25.9, -24, 2.4, C.gold);
  studs(ctx, 26.1, -24, 9, C.goldLight, 0, K, 0.6);
  // Arched door with iron studs.
  const dy = -7 + 27 * K * 0.97;
  archWindow(ctx, 0, dy, 9, 13, C.woodShade, { frame: C.stoneLight });
  ctx.fillStyle = C.ironShade;
  for (const [x, y] of [[-2.4, -1], [2.4, -1], [-2.4, -5], [2.4, -5]]) {
    ctx.beginPath();
    ctx.arc(x, y + dy - 3, 0.6, 0, PI * 2);
    ctx.fill();
  }
  slit(ctx, -15, -33, 6);
  slit(ctx, 16, -33, 6);
  // Corbels under the parapet.
  for (let i = 0; i < 11; i++) {
    const th = ((i + 0.5) / 11) * PI;
    const x = Math.cos(th) * 25.6;
    const y = -44 + Math.sin(th) * 25.6 * K;
    const w = 1.7 * (0.3 + 0.7 * Math.sin(th));
    blob(ctx, poly([x - w, y - 2, x + w, y - 2, x + w * 0.6, y + 2.6, x - w * 0.6, y + 2.6]), { fill: C.stone, shade: false, lw: 0.9 });
  }
  // Upper wall (redrawn in front over the crew), floor, back parapet.
  parapet(ctx, KEEP_PARAPET, true);
  const fl = ellipse(0, -55, 25.2, 25.2 * K);
  flat(ctx, fl, '#aaa293', INK, 1.2);
  ctx.save();
  ctx.clip(fl);
  ctx.strokeStyle = shade('#aaa293', 0.3);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let x = -24; x < 26; x += 6) {
    ctx.moveTo(x, -66);
    ctx.lineTo(x + 3, -44);
  }
  ctx.moveTo(-26, -55);
  ctx.lineTo(26, -55);
  ctx.stroke();
  ctx.restore();
  parapet(ctx, KEEP_PARAPET, false);
  // Spare arrows in a rack on the back wall.
  quiverBarrel(ctx, -4, -61, 2.8, 5, C.navy, C.gold, C.blue, 9, 5);
  // Flag on the back-left of the parapet.
  pole(ctx, -18, -61, -98, C.ironShade, C.gold, 1.1);
  pennant(ctx, -17.4, -96, 17, 8, C.blue, C.blueShade, pose.p, { tail: true, trim: C.gold, amp: 2 });
  // Big blue-and-gold banner on the front.
  banner(ctx, 0, -33.5, 11, 18, C.blue, C.blueShade, sway, { trim: C.gold, tail: true, rod: C.gold, emblem: (x, y) => crest(ctx, x, y, 0.9) });
}

function paintArcher3Front(ctx: Ctx): void {
  parapet(ctx, KEEP_PARAPET, true);
}

const LOOK3: ArcherLook = { tunic: C.navy, tunicD: shade(C.navy, 0.35), head: 'helm', hat: C.steel, hatD: C.steelShade, trim: C.gold, feather: C.blue, bow: 'recurve', bowC: '#7a4a2a', bowD: '#4e2c16', bowTip: C.gold, fletch: C.blue, cape: C.blue, capeD: C.blueShade };

registerSprite('tower:archer3', { w: 110, h: 130, ax: 55, ay: 110, frames: { idle: 6 }, fps: { idle: 6 }, paint: paintArcher3 });
registerSprite('tower:archer3_front', { w: 110, h: 130, ax: 55, ay: 110, frames: { idle: 1 }, paint: paintArcher3Front });
registerSprite('crew:archer3', {
  w: 50,
  h: 44,
  ax: 20,
  ay: 30,
  frames: { idle: 4, attack: 6 },
  fps: { idle: 4, attack: 16 },
  paint: (ctx, pose) => paintArcherCrew(ctx, pose, LOOK3),
});
registerTowerArt('archer3', {
  body: 'tower:archer3',
  crew: [
    { sprite: 'crew:archer3', x: -10, y: -46 },
    { sprite: 'crew:archer3', x: 10, y: -46 },
  ],
  front: 'tower:archer3_front',
});

function hgradLocal(ctx: Ctx, x0: number, x1: number, stops: [number, string][]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

function line2(ctx: Ctx, p: Path2D): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke(p);
}

void smooth;
