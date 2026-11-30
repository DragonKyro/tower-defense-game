// Small ground scatter: rock, boulder, flowers, mushrooms, reeds, lilypad.

import { blob, capsule, circle, ellipse, flat, glow, groundShadow, smooth, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint, type Hex } from '../palette';
import { decor, dot, rock, rr, tuft, type Rnd } from './util';

// ------------------------------------------------------------ rock

const ROCK_COL: Hex[] = ['#b9b2a4', '#aaa597', '#c2b59e', '#a9a39a'];

function paintRock(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 10, 3.6, 0.3, 1.5, 0.5);
  const col = ROCK_COL[v];
  if (v === 1) {
    // A pair of pebbles.
    rock(ctx, rnd, -3, 0, 6, 5, col, 1.4);
    rock(ctx, rnd, 5, 1.2, 3.8, 3.2, shade(col, 0.05), 1.3);
  } else if (v === 2) {
    // Flat slab.
    rock(ctx, rnd, 0, 0, 8, 4.5, col, 1.4);
  } else {
    rock(ctx, rnd, 0, 0, 6.5, 6, col, 1.4);
    if (v === 3) {
      blob(ctx, smooth([-5, -4, -2.5, -6.5, 1.5, -6.2, 2, -4.6, -1, -3.8, -4, -2.6]), { fill: '#7fae48', lw: 1 });
    }
  }
  tuft(ctx, -7, 1, 0.6, C.grassShade, rnd);
}

decor('rock', { w: 30, h: 22, ax: 15, ay: 15 }, 4, paintRock);

// ------------------------------------------------------------ boulder

function paintBoulder(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 22, 7, 0.34, 3, 1);
  const col = ['#b3ab9c', '#a8a396', '#bdb19c', '#a4a09a'][v];
  if (v === 1 || v === 3) rock(ctx, rnd, 13, 1.5, 8, 7, shade(col, 0.06), 1.6);
  const p = rock(ctx, rnd, -1, 0, v === 2 ? 20 : 16, v === 2 ? 13 : 17, col, 1.8);
  if (v !== 1) {
    // Moss cap on the top-left.
    ctx.save();
    ctx.clip(p);
    const m = smooth([-20, -6, -16, -15, -6, -19, 4, -18, 8, -13, 2, -11, -4, -12, -10, -8, -15, -3]);
    ctx.fillStyle = '#76a843';
    ctx.fill(m);
    ctx.fillStyle = '#9cc85a';
    ctx.fill(smooth([-14, -11, -9, -16, -2, -17.5, -4, -14.5, -10, -11.5]));
    ctx.strokeStyle = '#4f7d2e';
    ctx.lineWidth = 0.9;
    ctx.stroke(m);
    ctx.restore();
  }
  if (v === 2) {
    // A sword stuck in it: an old battlefield marker.
    blob(ctx, smooth([5, -14, 7, -14, 7.4, -30, 6, -33, 4.6, -30]), { fill: C.steel, shade: C.steelShade, lw: 1.2 });
    blob(ctx, capsule(1, -30, 11, -30, 1.2), { fill: C.bronze, lw: 1.1 });
    blob(ctx, capsule(6, -31, 6, -36, 1.1), { fill: C.leather, lw: 1 });
    flat(ctx, circle(6, -37, 1.6), C.gold, INK, 1);
  }
  tuft(ctx, -17, 1, 1, C.grassShade, rnd);
  tuft(ctx, 9, 1.5, 0.8, C.grassShade, rnd);
}

decor('boulder', { w: 60, h: 52, ax: 30, ay: 42 }, 4, paintBoulder);

// ------------------------------------------------------------ flowers

const PETALS: [Hex, Hex][] = [
  ['#e8483e', '#2b1a12'], // poppies
  ['#ffd447', '#d9822b'], // buttercups
  ['#fff8ea', '#f2b632'], // daisies
  ['#8f7ce8', '#fff0b8'], // bellflowers
];

function flower(ctx: Ctx, x: number, y: number, r: number, petal: Hex, eye: Hex, n = 5): void {
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 - Math.PI / 2;
    flat(ctx, ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.5, r * 0.55, r * 0.45, a), petal, INK, 0.7);
  }
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2 - Math.PI / 2;
    flat(ctx, ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.5, r * 0.45, r * 0.35, a), petal, false);
  }
  flat(ctx, circle(x, y, r * 0.32), eye, false);
  dot(ctx, x - r * 0.35, y - r * 0.4, r * 0.18, '#ffffff');
}

function paintFlowers(ctx: Ctx, v: number, rnd: Rnd): void {
  const [petal, eye] = PETALS[v];
  // Leafy clump.
  const leaves = '#4f9a3a';
  for (let i = 0; i < 7; i++) {
    const x = rr(rnd, -10, 10);
    const a = rr(rnd, -0.9, 0.9);
    const l = rr(rnd, 5, 8);
    blob(ctx, smooth([x - 1.4, 0.5, x + Math.sin(a) * l * 0.5 - 1.2, -l * 0.6, x + Math.sin(a) * l, -l, x + Math.sin(a) * l * 0.5 + 1.2, -l * 0.5, x + 1.4, 0.5]), { fill: i % 2 ? leaves : tint(leaves, 0.15), lw: 0.9, so: [0.6, 0.4], lo: [0.4, 0.3] });
  }
  const heads: [number, number][] = [];
  for (let i = 0; i < 7; i++) {
    let x = 0;
    let y = 0;
    for (let tries = 0; tries < 8; tries++) {
      x = rr(rnd, -11, 11);
      y = rr(rnd, -10, -3);
      if (heads.every(([hx, hy]) => Math.hypot(hx - x, hy - y) > 5)) break;
    }
    heads.push([x, y]);
  }
  heads.sort((a, b) => a[1] - b[1]);
  ctx.strokeStyle = '#3e7e30';
  ctx.lineWidth = 1;
  for (const [x, y] of heads) {
    ctx.beginPath();
    ctx.moveTo(x * 0.7, 0);
    ctx.quadraticCurveTo(x * 0.8, y * 0.5, x, y);
    ctx.stroke();
  }
  for (const [x, y] of heads) {
    if (v === 3) {
      // Bellflower: a hanging bell.
      blob(ctx, smooth([x - 2.4, y + 1.6, x - 1.8, y - 2.2, x, y - 2.8, x + 1.8, y - 2.2, x + 2.4, y + 1.6, x + 1, y + 0.8, x, y + 2, x - 1, y + 0.8]), { fill: petal, lw: 0.8, so: [0.7, 0.7], lo: [0.5, 0.5] });
      dot(ctx, x, y + 1.5, 0.6, eye);
    } else flower(ctx, x, y, rr(rnd, 2.6, 3.3), petal, eye);
  }
}

decor('flowers', { w: 34, h: 24, ax: 17, ay: 18 }, 4, paintFlowers);

// ------------------------------------------------------------ mushrooms

const SHROOMS: { cap: Hex; spot: Hex | null; stem: Hex; glow?: Hex }[] = [
  { cap: '#e0473b', spot: '#fff6e8', stem: '#f4e6c4' },
  { cap: '#b77a45', spot: '#f0d2a0', stem: '#efe0c0' },
  { cap: '#a988c9', spot: null, stem: '#e8dcf0' },
  { cap: '#4fd1b8', spot: '#d8fff4', stem: '#cfeee4', glow: '#6ff0d0' },
];

function shroom(ctx: Ctx, x: number, s: number, tilt: number, look: (typeof SHROOMS)[number]): void {
  const h = 9 * s;
  const cw = 6.5 * s;
  const tx = x + tilt * h;
  blob(ctx, smooth([x - 1.9 * s, 0.6, x - 1.5 * s, -h * 0.5, tx - 1.4 * s, -h, tx + 1.4 * s, -h, x + 1.5 * s, -h * 0.5, x + 2.2 * s, 0.6]), { fill: look.stem, lw: 1.1, so: [1, 0], lo: [0.6, 0] });
  // Gills shadow under the cap.
  flat(ctx, ellipse(tx, -h + 0.4, cw * 0.85, 1.4 * s), shade(look.stem, 0.35), false);
  const cap = smooth([tx - cw, -h + 0.8, tx - cw * 0.85, -h - 3.5 * s, tx - cw * 0.3, -h - 6.4 * s, tx + cw * 0.35, -h - 6.4 * s, tx + cw * 0.9, -h - 3.4 * s, tx + cw, -h + 0.8, tx, -h + 1.6]);
  blob(ctx, cap, { fill: look.cap, lw: 1.3, so: [1.2, 1.3], lo: [1, 1.2] });
  if (look.spot) {
    for (const [dx, dy, r] of [[-0.45, -0.45, 0.17], [0.25, -0.72, 0.13], [0.55, -0.3, 0.12], [-0.05, -0.2, 0.1]] as const) {
      flat(ctx, ellipse(tx + dx * cw, -h + dy * 6.4 * s, r * cw * 1.4, r * cw), look.spot, false);
    }
  }
}

function paintMushrooms(ctx: Ctx, v: number, rnd: Rnd): void {
  const look = SHROOMS[v];
  groundShadow(ctx, 13, 4, 0.3, 1, 0.5);
  if (look.glow) glow(ctx, 0, -8, 18, look.glow, 0.5);
  const set: [number, number, number][] = [
    [-6, 0.8, -0.12],
    [5, 1.15, 0.06],
    [11, 0.6, 0.2],
  ];
  if (v === 2) set.push([-11, 0.55, -0.25]);
  for (const [x, s, t] of set) shroom(ctx, x, s, t, look);
  tuft(ctx, 0, 1, 0.8, C.grassShade, rnd);
  if (look.glow) {
    for (let i = 0; i < 4; i++) dot(ctx, rr(rnd, -12, 14), rr(rnd, -20, -6), 0.8, '#d8fff4');
  }
  void rgba;
}

decor('mushrooms', { w: 40, h: 32, ax: 18, ay: 24 }, 4, paintMushrooms);

// ------------------------------------------------------------ reeds

function paintReeds(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 12, 3.5, 0.25, 1, 0.5);
  const blade = ['#6f9f45', '#7aa84a', '#66953f', '#83ab4c'][v];
  const blades: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) blades.push([rr(rnd, -9, 9), rr(rnd, 18, 30), rr(rnd, -0.5, 0.5)]);
  blades.sort((a, b) => b[1] - a[1]);
  // Cattails behind and between the blades.
  const tails = v === 3 ? 2 : 3;
  for (let i = 0; i < tails; i++) {
    const x = -5 + i * 5 + rr(rnd, -1.5, 1.5);
    const h = rr(rnd, 26, 34);
    const bend = rr(rnd, -3, 3);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + bend * 0.4, -h * 0.5, x + bend, -h);
    ctx.stroke();
    ctx.strokeStyle = '#8aa24a';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    const hx = x + bend * 0.9;
    const hy = -h + 6;
    blob(ctx, capsule(hx, hy - 3.5, hx + bend * 0.06, hy + 3.5, 2.2), { fill: '#8a5530', lw: 1.2, so: [0.9, 0.6], lo: [0.7, 0.4] });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx, hy - 5.5);
    ctx.lineTo(hx + bend * 0.05, hy - 8);
    ctx.stroke();
  }
  for (const [x, h, a] of blades) {
    const tx = x + Math.sin(a) * h;
    const p = smooth([x - 1.7, 0.5, x - 1 + Math.sin(a) * h * 0.4, -h * 0.5, tx, -h, x + 1 + Math.sin(a) * h * 0.5, -h * 0.45, x + 1.7, 0.5]);
    blob(ctx, p, { fill: blade, lw: 1, so: [0.8, 0], lo: [0.5, 0] });
  }
  if (v === 1) {
    // A dragonfly resting on a blade.
    const [x, h, a] = blades[blades.length - 1];
    const dx = x + Math.sin(a) * h * 0.8;
    const dy = -h * 0.8;
    flat(ctx, ellipse(dx - 2, dy - 1.5, 3, 1.2, -0.4), rgba('#d8f4ff', 0.85), INK, 0.6);
    flat(ctx, ellipse(dx + 2, dy - 1.5, 3, 1.2, 0.4), rgba('#d8f4ff', 0.85), INK, 0.6);
    flat(ctx, capsule(dx, dy - 3, dx, dy + 3, 0.8), '#3fb4c8', INK, 0.6);
  }
}

decor('reeds', { w: 36, h: 46, ax: 18, ay: 40 }, 4, paintReeds);

// ------------------------------------------------------------ lilypad (flat on water)

function pad(ctx: Ctx, x: number, y: number, r: number, rot: number, col: Hex): void {
  const p = new Path2D();
  const sy = 0.6;
  const a0 = rot + 0.22;
  const a1 = rot - 0.22 + Math.PI * 2;
  p.moveTo(x, y);
  for (let k = 0; k <= 24; k++) {
    const a = a0 + ((a1 - a0) * k) / 24;
    p.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * sy);
  }
  p.closePath();
  blob(ctx, p, { fill: col, so: [0.9, 1.1], lo: [0.8, 0.9], lw: 1.3 });
  ctx.strokeStyle = shade(col, 0.3);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let k = 1; k < 6; k++) {
    const a = a0 + ((a1 - a0) * k) / 6;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * sy * 0.75);
  }
  ctx.stroke();
}

function paintLilypad(ctx: Ctx, v: number, rnd: Rnd): void {
  // Soft ripple ring on the water.
  ctx.strokeStyle = rgba('#e8fbff', 0.55);
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(1, 1, 15, 7.5, 0, 0.1, Math.PI * 1.3);
  ctx.stroke();
  // Shadow in the water.
  flat(ctx, ellipse(1.5, 1.8, 11, 6), rgba('#103040', 0.25), false);
  const col = ['#5aa84a', '#4f9c45', '#66b04e', '#58a54a'][v];
  if (v !== 2) pad(ctx, 9, 3, 5.5, rr(rnd, 0, 6), shade(col, 0.08));
  pad(ctx, 0, 0, 10, rr(rnd, -1, 1) - 0.8, col);
  if (v === 1 || v === 3) {
    // Water-lily flower.
    const fx = v === 1 ? -2 : 2;
    const fy = -1;
    const pink = v === 1 ? '#f6a6c4' : '#fff4ea';
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      flat(ctx, ellipse(fx + Math.cos(a) * 2.6, fy - 1.5 + Math.sin(a) * 1.4, 2.4, 1.3, a), pink, INK, 0.7);
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.4;
      flat(ctx, ellipse(fx + Math.cos(a) * 1.2, fy - 3 + Math.sin(a) * 0.6, 1.6, 2.4, a * 0.3), tint(pink, 0.3), INK, 0.6);
    }
    dot(ctx, fx, fy - 3, 1, '#ffd447');
  }
  if (v === 2) {
    // A little frog sitting on the pad.
    blob(ctx, ellipse(1, -2.5, 4.2, 3.2), { fill: '#7cc04a', lw: 1.1 });
    flat(ctx, circle(-1.3, -5.2, 1.5), '#7cc04a', INK, 0.9);
    flat(ctx, circle(2.3, -5.4, 1.5), '#7cc04a', INK, 0.9);
    dot(ctx, -1.1, -5.4, 0.7, INK);
    dot(ctx, 2.5, -5.6, 0.7, INK);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(0.6, -2.8, 1.6, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
}

decor('lilypad', { w: 40, h: 28, ax: 20, ay: 14 }, 4, paintLilypad);
