// Projectile sprites ('proj:<kind>'). Anchor = the projectile's position;
// every sprite faces RIGHT (heading 0) and fx.ts rotates it to p.angle.
// Trails that must follow the heading are baked in (behind = negative x).

import { registerSprite } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, poly, smooth, TAU, type Ctx } from '../kit';
import { C, INK, rgba, type Hex } from '../palette';
import { starPath } from './particles';

// ------------------------------------------------------------ arrows

/** 0 plain, 1 barbed (bleed), 2 venom (poison), 3 marked (longbow). */
function arrow(ctx: Ctx, v: number, streak: number): void {
  if (streak) {
    ctx.strokeStyle = 'rgba(255,248,225,0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-9 - streak, 0);
    ctx.lineTo(-8, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,248,225,0.28)';
    ctx.beginPath();
    ctx.moveTo(-8 - streak * 0.7, -2.4);
    ctx.lineTo(-8, -2.4);
    ctx.moveTo(-8 - streak * 0.6, 2.4);
    ctx.lineTo(-8, 2.4);
    ctx.stroke();
  }
  const fletch = v === 1 ? '#b8322a' : v === 2 ? '#7fbf4a' : v === 3 ? '#e0463a' : C.cream;
  const band = v === 0 ? C.blue : v === 3 ? C.gold : null;
  for (const s of [-1, 1]) {
    blob(ctx, poly([-9.5, -0.3 * s, -4.5, -0.3 * s, -6.6, -3.1 * s, -10.6, -3.3 * s]), { fill: fletch, lw: 0.9, so: [0.5, 0.6], lo: [0.4, 0.4] });
  }
  if (band) flat(ctx, capsule(-7.6, 0, -6.6, 0, 1.05), band, false);
  flat(ctx, capsule(-9, 0, 6.5, 0, 0.85), C.woodLight, INK, 0.9);
  if (band) flat(ctx, capsule(-7.4, 0, -6.4, 0, 1.15), band, INK, 0.6);
  const headCol = v === 2 ? '#a6e05a' : v === 3 ? C.gold : C.steel;
  if (v === 1) {
    flat(ctx, poly([5, -3.4, 11.8, 0, 5, 3.4, 6.6, 1.1, 4.2, 2.2, 5.6, 0, 4.2, -2.2, 6.6, -1.1]), '#d9dfe8', INK, 0.9);
  } else {
    flat(ctx, poly([5.6, -2.7, 11.6, 0, 5.6, 2.7, 7, 0]), headCol, INK, 0.9);
  }
  flat(ctx, poly([7.4, -0.9, 10.6, -0.1, 7.6, 0.2]), 'rgba(255,255,255,0.85)', false);
  if (v === 2) flat(ctx, ellipse(8, 3.4, 1, 1.4), '#8fd84e', '#3f7a2a', 0.6);
}

registerSprite('proj:arrow', { w: 34, h: 10, ax: 20, ay: 5, frames: { idle: 4 }, paint: (ctx, pose) => arrow(ctx, pose.f, 9) });
registerSprite('proj:stormarrow', {
  w: 52,
  h: 12,
  ax: 34,
  ay: 6,
  frames: one(),
  paint(ctx) {
    arrow(ctx, 0, 24);
  },
});

function one() {
  return { idle: 1 };
}

// ------------------------------------------------------------ magic bolts

function halo(ctx: Ctx, r: number, col: Hex, a = 0.55): void {
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rgba(col, a));
  g.addColorStop(0.5, rgba(col, a * 0.35));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
}

/** Comet tail teardrop from (-len, 0) to the head of radius w. */
function tail(len: number, w: number, wob = 0): Path2D {
  const p = new Path2D();
  p.moveTo(-len, wob);
  p.quadraticCurveTo(-len * 0.45, -w * 1.05 + wob * 0.5, 0, -w);
  p.arc(0, 0, w, -Math.PI / 2, Math.PI / 2);
  p.quadraticCurveTo(-len * 0.45, w * 1.05 + wob * 0.5, -len, wob);
  return p;
}

function boltArcane(ctx: Ctx, p: number): void {
  halo(ctx, 11, C.arcane, 0.6);
  flat(ctx, tail(17, 4.6, Math.sin(p * TAU) * 1.5), rgba('#b48cff', 0.55), false);
  flat(ctx, tail(11, 3, Math.sin(p * TAU + 1) * 1), rgba('#efe4ff', 0.6), false);
  blob(ctx, circle(0, 0, 4.6), { fill: '#b892ff', shade: '#7d4fd8', light: '#f0e8ff', ink: '#3e2380', lw: 1.3, so: [1, 1.2], lo: [0.9, 0.9] });
  flat(ctx, circle(-0.6, -0.6, 2), '#ffffff', false);
  // Orbiting mote.
  const a = p * TAU;
  flat(ctx, circle(Math.cos(a) * 6.5, Math.sin(a) * 4.2, 1.2), '#f7f0ff', '#5b3aa8', 0.6);
}

function boltFrost(ctx: Ctx, p: number): void {
  halo(ctx, 11, C.frost, 0.55);
  flat(ctx, tail(16, 4, Math.sin(p * TAU) * 1.2), rgba('#c8f2ff', 0.5), false);
  for (let i = 0; i < 3; i++) {
    const x = -7 - i * 4 - ((p * 4 + i) % 1) * 3;
    const y = Math.sin(p * TAU + i * 2) * 3;
    flat(ctx, circle(x, y, 0.9), '#ffffff', false);
  }
  blob(ctx, poly([-6.5, 0, -1, -3.8, 8.5, 0, -1, 3.8]), { fill: '#c4f0ff', shade: '#6fb8e8', light: '#ffffff', ink: '#2a6a9e', lw: 1.2, so: [0.9, 1.1], lo: [0.7, 0.7] });
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-4.5, 0);
  ctx.lineTo(6.5, 0);
  ctx.moveTo(-1, -2.8);
  ctx.lineTo(-1, 2.8);
  ctx.stroke();
}

function boltNecro(ctx: Ctx, p: number): void {
  halo(ctx, 11, C.necro, 0.5);
  const w = Math.sin(p * TAU) * 2;
  flat(ctx, smooth([-18, w, -10, -4 - w * 0.5, -3, -4.5, 2, -4, 2, 4, -3, 4.5, -10, 4 - w * 0.5]), rgba('#6fd884', 0.55), false);
  flat(ctx, smooth([-12, -w * 0.6, -6, -2.6, 0, -3, 0, 3, -6, 2.6]), rgba('#d4ffd8', 0.55), false);
  // Little skull head.
  blob(ctx, smooth([-3.8, 1, -3.5, -3.8, 1, -5, 4.8, -3, 5, 1.5, 3, 3.6, -1.5, 4]), { fill: '#d8ffd6', shade: '#86d496', light: '#ffffff', ink: '#215a33', lw: 1.1, so: [0.8, 0.9], lo: [0.6, 0.6] });
  flat(ctx, ellipse(0.2, -1, 1.1, 1.4), '#215a33', false);
  flat(ctx, ellipse(3, -0.9, 1, 1.3), '#215a33', false);
  ctx.strokeStyle = '#215a33';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(1, 2.2);
  ctx.lineTo(3.4, 2);
  ctx.stroke();
}

/** Frames: arcane 0-3, frost 4-7, necro 8-11. */
registerSprite('proj:bolt', {
  w: 40,
  h: 24,
  ax: 24,
  ay: 12,
  frames: { idle: 12 },
  paint(ctx, pose) {
    const v = Math.floor(pose.f / 4);
    const p = (pose.f % 4) / 4;
    if (v === 0) boltArcane(ctx, p);
    else if (v === 1) boltFrost(ctx, p);
    else boltNecro(ctx, p);
  },
});

// ------------------------------------------------------------ artillery

function fuse(ctx: Ctx, x: number, y: number, f: number, s = 1): void {
  ctx.strokeStyle = '#6a4a2a';
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.moveTo(x - 1.5 * s, y + 1.5 * s);
  ctx.quadraticCurveTo(x, y - 1 * s, x + 1.6 * s, y - 1.6 * s);
  ctx.stroke();
  const r = (f % 2 ? 3.2 : 2.4) * s;
  const sp = new Path2D();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + f * 0.4;
    const rr = i % 2 ? r * 0.45 : r;
    const px = x + 1.6 * s + Math.cos(a) * rr;
    const py = y - 1.6 * s + Math.sin(a) * rr;
    if (i) sp.lineTo(px, py);
    else sp.moveTo(px, py);
  }
  sp.closePath();
  flat(ctx, sp, '#ffe36a', '#f08a1e', 0.8);
  flat(ctx, circle(x + 1.6 * s, y - 1.6 * s, 0.9 * s), '#ffffff', false);
}

registerSprite('proj:shell', {
  w: 24,
  h: 24,
  ax: 12,
  ay: 12,
  frames: { idle: 3 },
  paint(ctx, pose) {
    blob(ctx, circle(0, 0, 5.6), { fill: '#4a4652', shade: '#2a2630', light: '#7c7888', lw: 1.5, so: [1.2, 1.4], lo: [1, 1.1] });
    ctx.strokeStyle = '#2a2630';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.arc(0, 0, 5.6, 0.2, Math.PI - 0.2);
    ctx.stroke();
    flat(ctx, ellipse(-2, -2.2, 1.7, 1.1, -0.6), 'rgba(255,255,255,0.75)', false);
    fuse(ctx, 3.6, -4.2, pose.f);
  },
});

registerSprite('proj:bomblet', {
  w: 18,
  h: 18,
  ax: 9,
  ay: 9,
  frames: { idle: 2 },
  paint(ctx, pose) {
    blob(ctx, circle(0, 0, 3.8), { fill: '#4a4652', shade: '#2a2630', light: '#7c7888', lw: 1.3, so: [0.8, 1], lo: [0.7, 0.8] });
    flat(ctx, ellipse(-1.3, -1.4, 1.1, 0.7, -0.6), 'rgba(255,255,255,0.75)', false);
    fuse(ctx, 2.4, -3, pose.f, 0.75);
  },
});

registerSprite('proj:tar', {
  w: 26,
  h: 26,
  ax: 13,
  ay: 13,
  frames: { idle: 4 },
  paint(ctx, pose) {
    const a = pose.p * TAU;
    const pts: number[] = [];
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * TAU;
      const r = 6.2 + Math.sin(t * 3 + a) * 0.9 + (i === 5 ? 1.6 : 0);
      pts.push(Math.cos(t) * r, Math.sin(t) * r * 0.92);
    }
    // A drip hanging below.
    flat(ctx, smooth([-1.2, 4.5, 1.2, 4.5, 1.6, 7.5 + Math.sin(a) * 1.5, 0, 9 + Math.sin(a) * 1.5, -1.6, 7.5 + Math.sin(a) * 1.5]), '#231a16', '#0e0907', 1);
    blob(ctx, smooth(pts), { fill: '#2a201c', shade: '#120c0a', light: '#4a3a32', ink: '#0e0907', lw: 1.5, so: [1, 1.2], lo: [1, 1] });
    flat(ctx, ellipse(-2.4, -2.6, 2.2, 1.1, -0.6), 'rgba(255,255,255,0.75)', false);
    flat(ctx, circle(1.8, -3.6, 0.7), 'rgba(255,255,255,0.6)', false);
  },
});

registerSprite('proj:ballista', {
  w: 64,
  h: 20,
  ax: 38,
  ay: 10,
  frames: one(),
  paint(ctx) {
    ctx.strokeStyle = 'rgba(255,248,225,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-37, -2.5);
    ctx.lineTo(-25, -2.5);
    ctx.moveTo(-36, 2.5);
    ctx.lineTo(-27, 2.5);
    ctx.moveTo(-33, 0);
    ctx.lineTo(-24, 0);
    ctx.stroke();
    for (const s of [-1, 1]) blob(ctx, poly([-23, -0.6 * s, -14, -0.6 * s, -17.5, -5.2 * s, -24.5, -5.6 * s]), { fill: C.leather, lw: 1.1, so: [0.6, 0.8] });
    blob(ctx, capsule(-23, 0, 14, 0, 1.7), { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.2, so: [0.6, 0.9], lo: [0.4, 0.5] });
    flat(ctx, capsule(-19, 0, -17.5, 0, 2.1), C.iron, INK, 0.8);
    flat(ctx, capsule(9, 0, 11, 0, 2.2), C.iron, INK, 0.8);
    blob(ctx, poly([11.5, -4.8, 25, 0, 11.5, 4.8, 14, 0]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3, so: [0.7, 1], lo: [0.5, 0.6] });
    flat(ctx, poly([15, -1.2, 22.5, -0.1, 15.3, 0.4]), 'rgba(255,255,255,0.9)', false);
  },
});

registerSprite('proj:harpoon', {
  w: 52,
  h: 20,
  ax: 27,
  ay: 10,
  frames: one(),
  paint(ctx) {
    // Tail ring for the rope.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-19.5, 0, 2.4, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = C.iron;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    blob(ctx, capsule(-17, 0, 11, 0, 1.4), { fill: C.iron, shade: C.ironShade, light: C.steel, lw: 1.2, so: [0.5, 0.8], lo: [0.4, 0.5] });
    flat(ctx, capsule(-8, 0, -4, 0, 1.9), C.leather, INK, 0.8);
    // Barbed head.
    blob(ctx, poly([9, -3.5, 22, 0, 9, 3.5, 11, 0]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2, so: [0.6, 0.8] });
    for (const s of [-1, 1]) flat(ctx, poly([12.5, -1.5 * s, 9.5, -6 * s, 14.5, -2 * s]), C.steelShade, INK, 1);
    flat(ctx, poly([12, -1, 19.5, -0.1, 12.3, 0.4]), 'rgba(255,255,255,0.9)', false);
  },
});

registerSprite('proj:deadeye', {
  w: 36,
  h: 20,
  ax: 18,
  ay: 10,
  frames: { idle: 2 },
  paint(ctx, pose) {
    halo(ctx, pose.f ? 10 : 8.5, C.gold, 0.75);
    flat(ctx, smooth([-11, 0, -2, -2.6, 9, -0.6, 10.5, 0, 9, 0.6, -2, 2.6]), '#fff4c4', '#d88a1e', 1.3);
    flat(ctx, smooth([-6, 0, 0, -1.1, 8, 0, 0, 1.1]), '#ffffff', false);
  },
});

// ------------------------------------------------------------ starfall

registerSprite('proj:star', {
  w: 30,
  h: 30,
  ax: 15,
  ay: 15,
  frames: one(),
  paint(ctx) {
    halo(ctx, 14, '#ffcf4a', 0.7);
    blob(ctx, starPath(10, 4.8), { fill: '#ffd84a', shade: '#f08a1e', light: '#fff6c8', lw: 1.7, so: [1.3, 1.6], lo: [1, 1.1] });
    flat(ctx, starPath(4.8, 2.3), '#fff8d8', false);
    flat(ctx, circle(-2.2, -3, 1.2), '#ffffff', false);
  },
});

/** Comet flame behind a falling star, anchored at the star centre (tail to the left). */
registerSprite('proj:startrail', {
  w: 84,
  h: 34,
  ax: 72,
  ay: 17,
  frames: { idle: 4 },
  paint(ctx, pose) {
    const a = pose.p * TAU;
    const wob = (i: number) => Math.sin(a + i * 1.7) * 2.2;
    const outer = smooth([-70, wob(0), -50, -6 + wob(1), -30, -11 + wob(2), -10, -13, 4, -9, 8, 0, 4, 9, -10, 13, -30, 11 + wob(3), -50, 6 + wob(4)]);
    flat(ctx, outer, rgba('#ff6a1f', 0.85), '#c23a1c', 1.4);
    const mid = smooth([-50, wob(2) * 0.6, -32, -6 + wob(3) * 0.6, -14, -9, 2, -6, 4, 0, 2, 6, -14, 9, -32, 6 + wob(1) * 0.6]);
    flat(ctx, mid, '#ffb02e', false);
    const core = smooth([-28, 0, -16, -4, -4, -5, 2, 0, -4, 5, -16, 4]);
    flat(ctx, core, '#fff1a6', false);
    // Loose sparks.
    for (let i = 0; i < 4; i++) {
      const x = -30 - ((pose.p * 30 + i * 11) % 40);
      const y = Math.sin(a * 2 + i * 2.3) * 9;
      flat(ctx, circle(x, y, 1.3), '#ffe68f', '#e0601c', 0.6);
    }
  },
});

// ------------------------------------------------------------ enemy shots

registerSprite('proj:spit', {
  w: 28,
  h: 16,
  ax: 16,
  ay: 8,
  frames: { idle: 3 },
  paint(ctx, pose) {
    const a = pose.p * TAU;
    flat(ctx, circle(-8, Math.sin(a) * 1.5, 1.6), '#9ad84a', '#3f6a22', 0.9);
    flat(ctx, circle(-12.5, -Math.sin(a) * 1.2, 1), '#9ad84a', '#3f6a22', 0.8);
    const pts: number[] = [];
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * TAU;
      const r = (i === 3 || i === 4 ? 5.6 : 4.6) + Math.sin(t * 2 + a) * 0.6;
      pts.push(Math.cos(t) * r * (Math.cos(t) < 0 ? 1.25 : 1), Math.sin(t) * r * 0.9);
    }
    blob(ctx, smooth(pts), { fill: '#9ad84a', shade: '#5f9a2c', light: '#d8ff9a', ink: '#33561c', lw: 1.3, so: [0.9, 1.1], lo: [0.8, 0.8] });
    flat(ctx, ellipse(1, -1.8, 1.6, 0.9, -0.3), 'rgba(255,255,255,0.85)', false);
  },
});

registerSprite('proj:snowball', {
  w: 26,
  h: 16,
  ax: 14,
  ay: 8,
  frames: one(),
  paint(ctx) {
    for (let i = 0; i < 4; i++) flat(ctx, circle(-7 - i * 2.5, Math.sin(i * 2.1) * 2, 1.2 - i * 0.2), 'rgba(255,255,255,0.8)', false);
    blob(ctx, circle(0, 0, 4.6), { fill: '#f6fbff', shade: '#a9cbe8', light: '#ffffff', ink: '#4f7aa6', lw: 1.3, so: [1, 1.2], lo: [0.7, 0.7] });
    flat(ctx, circle(1.6, 1.4, 0.7), '#cfe3f4', false);
    flat(ctx, circle(-1.2, 2, 0.5), '#cfe3f4', false);
  },
});

registerSprite('proj:hex', {
  w: 36,
  h: 24,
  ax: 20,
  ay: 12,
  frames: { idle: 4 },
  paint(ctx, pose) {
    const a = pose.p * TAU;
    halo(ctx, 11, C.hex, 0.55);
    flat(ctx, tail(16, 4.6, Math.sin(a) * 2), rgba('#a43ac8', 0.5), false);
    blob(ctx, circle(0, 0, 5), { fill: '#5a1f7a', shade: '#38104e', light: '#8a3aaa', ink: '#1e0a2a', lw: 1.3, so: [1, 1.2] });
    // Swirl.
    ctx.strokeStyle = '#f08af8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const ang = a + t * TAU * 1.2;
      const r = 0.6 + t * 3.4;
      const x = Math.cos(ang) * r;
      const y = Math.sin(ang) * r;
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
    flat(ctx, circle(-1.6, -2, 0.9), '#ffffff', false);
  },
});

// ------------------------------------------------------------ hero fire

registerSprite('proj:firebolt', {
  w: 40,
  h: 24,
  ax: 26,
  ay: 12,
  frames: { idle: 4 },
  paint(ctx, pose) {
    const a = pose.p * TAU;
    halo(ctx, 12, C.fire, 0.6);
    const w = (i: number) => Math.sin(a + i * 1.9) * 1.8;
    flat(ctx, smooth([-22, w(0), -14, -4 + w(1), -6, -7, 3, -6.5, 7, 0, 3, 6.5, -6, 7, -14, 4 + w(2)]), '#ff6a1f', '#b8321a', 1.4);
    flat(ctx, smooth([-14, w(1) * 0.6, -7, -3.6, 1, -4.4, 4.8, 0, 1, 4.4, -7, 3.6]), '#ffb02e', false);
    flat(ctx, circle(1, 0, 3), '#fff1a6', false);
    flat(ctx, circle(1.6, -0.8, 1.3), '#ffffff', false);
  },
});
