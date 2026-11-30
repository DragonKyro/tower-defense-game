// Glowing minerals: crystal (Gloam violet), icecrystal (frost), lavarock.

import { blob, glow, groundShadow, smooth, type Ctx } from '../kit';
import { INK, rgba, shade, tint, type Hex } from '../palette';
import { decor, dot, rock, rr, type Rnd } from './util';

interface Gem {
  base: Hex;
  light: Hex;
  dark: Hex;
  core: Hex;
}

/** One faceted prism shard; (x, y) = its base, tilted by `a` radians. */
function shard(ctx: Ctx, x: number, y: number, h: number, w: number, a: number, g: Gem): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  const outline = new Path2D();
  outline.moveTo(-w, 2);
  outline.lineTo(-w, -h * 0.72);
  outline.lineTo(-w * 0.1, -h);
  outline.lineTo(w, -h * 0.7);
  outline.lineTo(w, 2);
  outline.closePath();
  ctx.fillStyle = g.base;
  ctx.fill(outline);
  // Right facet in shade.
  ctx.fillStyle = g.dark;
  const right = new Path2D();
  right.moveTo(w * 0.25, 2);
  right.lineTo(w * 0.25, -h * 0.78);
  right.lineTo(-w * 0.1, -h);
  right.lineTo(w, -h * 0.7);
  right.lineTo(w, 2);
  right.closePath();
  ctx.fill(right);
  // Lit left facet + tip.
  ctx.fillStyle = g.light;
  const left = new Path2D();
  left.moveTo(-w, 2);
  left.lineTo(-w, -h * 0.72);
  left.lineTo(-w * 0.1, -h);
  left.lineTo(-w * 0.45, -h * 0.7);
  left.lineTo(-w * 0.45, 2);
  left.closePath();
  ctx.globalAlpha = 0.85;
  ctx.fill(left);
  ctx.globalAlpha = 1;
  // Inner glint streak.
  ctx.strokeStyle = g.core;
  ctx.lineWidth = Math.max(0.8, w * 0.22);
  ctx.beginPath();
  ctx.moveTo(-w * 0.7, -h * 0.25);
  ctx.lineTo(-w * 0.7, -h * 0.62);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke(outline);
  ctx.strokeStyle = rgba(INK, 0.5);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(w * 0.25, 2);
  ctx.lineTo(w * 0.25, -h * 0.78);
  ctx.lineTo(-w * 0.1, -h);
  ctx.stroke();
  ctx.restore();
}

type Cluster = [number, number, number, number, number][]; // x, h, w, angle, y

function cluster(ctx: Ctx, rnd: Rnd, list: Cluster, g: Gem, rockCol: Hex, glowCol: Hex, rockW: number): void {
  glow(ctx, 0, -14, 34, glowCol, 0.45);
  // Shards sorted back (tall, centre) to front.
  const sorted = [...list].sort((a, b) => a[4] - b[4]);
  for (const [x, h, w, a, y] of sorted) shard(ctx, x, y, h, w, a, g);
  // Rocky base that the shards grow out of.
  rock(ctx, rnd, -rockW * 0.45, 1, rockW * 0.55, 4.5, rockCol, 1.5);
  rock(ctx, rnd, rockW * 0.5, 1.5, rockW * 0.45, 3.8, shade(rockCol, 0.1), 1.5);
}

// ------------------------------------------------------------ crystal

const VIOLET: Gem = { base: '#9a6cff', light: '#d6c2ff', dark: '#5c3aa8', core: '#f4eeff' };

const CRYSTALS: Cluster[] = [
  [[0, 34, 5.5, 0.05, -1], [-9, 22, 4.5, -0.38, 0], [9, 25, 4.5, 0.32, 0], [-4, 14, 3.2, -0.7, 2], [13, 12, 3, 0.75, 2]],
  [[1, 42, 6.5, -0.04, -1], [-8, 16, 3.6, -0.5, 1], [8, 18, 3.8, 0.45, 1.5]],
  [[-5, 22, 4.5, -0.2, 0], [6, 26, 5, 0.18, -0.5], [-13, 12, 3.2, -0.65, 1.5], [14, 10, 3, 0.8, 2], [0, 12, 3, 0.05, 2.5]],
  [[-3, 28, 5, -0.12, 0], [8, 16, 4, 0.5, 1.5], [-11, 14, 3.4, -0.55, 1.5]],
];

function paintCrystal(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 18, 5.5, 0.35, 1, 1);
  cluster(ctx, rnd, CRYSTALS[v], VIOLET, '#4a4060', '#b07cff', 26);
  if (v === 3) {
    // A shard floating above, humming with Gloam light.
    glow(ctx, 6, -40, 14, '#c49aff', 0.5);
    shard(ctx, 6, -34, 12, 3, 0.3, VIOLET);
  }
  // Motes.
  for (let i = 0; i < 5; i++) dot(ctx, rr(rnd, -16, 16), rr(rnd, -44, -10), rr(rnd, 0.6, 1.2), '#e8dcff');
}

decor('crystal', { w: 64, h: 64, ax: 32, ay: 54 }, 4, paintCrystal);

// ------------------------------------------------------------ icecrystal

const ICE: Gem = { base: '#a8ddf6', light: '#effbff', dark: '#5e9ccc', core: '#ffffff' };

const ICES: Cluster[] = [
  [[0, 30, 5, 0.04, -1], [-9, 20, 4.4, -0.42, 0], [9, 22, 4.5, 0.35, 0], [-15, 10, 3, -0.85, 2], [14, 12, 3.2, 0.7, 2]],
  [[-2, 38, 6, -0.08, -1], [9, 18, 4, 0.38, 1], [-11, 14, 3.4, -0.5, 1.5]],
  [[-6, 20, 4.4, -0.25, 0], [5, 24, 4.8, 0.15, -0.5], [14, 10, 3, 0.7, 2], [-14, 12, 3.2, -0.7, 2]],
  [[0, 22, 6, 0, -1], [-10, 14, 4.2, -0.45, 1], [10, 15, 4.2, 0.45, 1]],
];

function paintIce(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 18, 5.5, 0.28, 1, 1);
  glow(ctx, 0, -14, 30, '#bff0ff', 0.35);
  const sorted = [...ICES[v]].sort((a, b) => a[4] - b[4]);
  for (const [x, h, w, a, y] of sorted) shard(ctx, x, y, h, w, a, ICE);
  // Snow drift at the base.
  blob(ctx, smooth([-21, 2.5, -17, -1.5, -11, -2, -7, -4.5, -1, -2.5, 4, -4.8, 9, -2.8, 15, -3.2, 21, 2, 12, 4, 2, 3.2, -9, 4.2]), { fill: '#eef5fb', shade: '#bcd0e2', so: [1, 1.4], ink: '#7f93a8', lw: 1.3 });
  // Twinkles.
  for (let i = 0; i < 3; i++) {
    const x = rr(rnd, -12, 12);
    const y = rr(rnd, -32, -10);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x - 2.5, y);
    ctx.lineTo(x + 2.5, y);
    ctx.moveTo(x, y - 2.5);
    ctx.lineTo(x, y + 2.5);
    ctx.stroke();
  }
}

decor('icecrystal', { w: 64, h: 60, ax: 32, ay: 50 }, 4, paintIce);

// ------------------------------------------------------------ lavarock

const BASALT = '#4a3a36';

function crackGlow(ctx: Ctx, clip: Path2D, pts: number[][]): void {
  ctx.save();
  ctx.clip(clip);
  for (const line of pts) {
    const p = new Path2D();
    p.moveTo(line[0], line[1]);
    for (let i = 2; i < line.length; i += 2) p.lineTo(line[i], line[i + 1]);
    ctx.strokeStyle = rgba('#ff5a1a', 0.45);
    ctx.lineWidth = 4.2;
    ctx.stroke(p);
    ctx.strokeStyle = '#ff8a2a';
    ctx.lineWidth = 2;
    ctx.stroke(p);
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 0.8;
    ctx.stroke(p);
  }
  ctx.restore();
}

function paintLava(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 18, 5.5, 0.4, 1, 1);
  if (v === 2) {
    // A little bubbling lava pool ringed by rock.
    glow(ctx, 0, -2, 26, '#ff7a2a', 0.5);
    blob(ctx, smooth([-15, 0, -10, -5, 0, -6, 11, -5, 16, 0, 8, 4, -8, 4]), { fill: '#2b201d', lw: 1.6, light: false });
    const pool = smooth([-11, -0.5, -6, -3.6, 2, -4, 9, -3, 12, 0, 6, 2.5, -6, 2.5]);
    const g = ctx.createRadialGradient(-1, -1, 1, 0, -1, 12);
    g.addColorStop(0, '#fff0a0');
    g.addColorStop(0.5, '#ffa53a');
    g.addColorStop(1, '#e0501c');
    ctx.fillStyle = g;
    ctx.fill(pool);
    ctx.strokeStyle = '#ff5a1a';
    ctx.lineWidth = 1;
    ctx.stroke(pool);
    for (const [x, y, r] of [[-4, -1, 1.6], [4, 0, 1.1]] as const) {
      ctx.strokeStyle = '#fff4c0';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    rock(ctx, rnd, 13, 1.5, 5, 4.5, BASALT, 1.4);
    rock(ctx, rnd, -14, 1, 4.5, 4, BASALT, 1.4);
    return;
  }
  glow(ctx, 0, -10, 28, '#ff6a1a', 0.42);
  if (v === 1) {
    const a = rock(ctx, rnd, -6, 0, 11, 13, BASALT, 1.7);
    crackGlow(ctx, a, [[-12, -8, -7, -5, -6, 0, -2, 2], [-7, -5, -2, -9, 1, -12]]);
    const b = rock(ctx, rnd, 9, 1.5, 8, 8, shade(BASALT, 0.1), 1.6);
    crackGlow(ctx, b, [[5, -6, 9, -3, 13, -5], [9, -3, 9, 2]]);
  } else if (v === 3) {
    // Jagged spire.
    const sp = smooth([-12, 2, -10, -8, -6, -14, -4, -26, 0, -34, 3, -24, 7, -18, 10, -10, 13, 2, 0, 3.5]);
    blob(ctx, sp, { fill: BASALT, shade: '#2b201d', light: '#6a5650', so: [3, 1], lw: 1.8 });
    crackGlow(ctx, sp, [[-1, -30, 0, -20, -3, -12, 0, -4, -2, 2], [0, -20, 5, -14, 8, -6], [-3, -12, -8, -6]]);
  } else {
    const a = rock(ctx, rnd, 0, 0, 15, 15, BASALT, 1.8);
    crackGlow(ctx, a, [[-10, -9, -4, -6, -2, -1, 3, 2], [-4, -6, 2, -11, 6, -12], [-2, -1, 7, -3, 12, -1]]);
  }
  // Ember flecks.
  for (let i = 0; i < 4; i++) dot(ctx, rr(rnd, -12, 12), rr(rnd, -34, -18), rr(rnd, 0.6, 1.1), i % 2 ? '#ffd257' : '#ff8a2a');
  void tint;
}

decor('lavarock', { w: 60, h: 56, ax: 30, ay: 46 }, 4, paintLava);
