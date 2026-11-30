// Trees and woodland bits: oak, pine, birch, snowpine, deadtree, bush, stump.
// Trees are 55-75px tall with chunky puffed or layered canopies.

import { blob, capsule, circle, ellipse, flat, groundShadow, smooth, type Ctx } from '../kit';
import { C, INK, mix, shade, tint, type Hex } from '../palette';
import { decor, dot, puffs, rr, tone, trunk, tuft, type Puff, type Rnd, type Tone } from './util';

// ------------------------------------------------------------ oak

const OAK_TONES: Hex[] = ['#5aa53c', '#4f9a3a', '#6aad3e', '#55a23f'];

const OAK_SHAPES: Puff[][] = [
  // Round crown.
  [[-8, -62, 12], [9, -61, 12], [-18, -48, 12], [18, -47, 12], [0, -52, 15], [-16, -34, 11], [15, -33, 11], [0, -36, 13]],
  // Tall, two-lobed.
  [[2, -72, 10], [-9, -62, 11], [11, -60, 11], [-14, -46, 12], [14, -45, 11], [0, -50, 13], [-10, -32, 10], [11, -31, 10], [0, -34, 11]],
  // Wide and spreading.
  [[-16, -56, 12], [4, -60, 13], [22, -52, 11], [-26, -42, 11], [26, -38, 10], [-12, -42, 14], [10, -42, 14], [-20, -30, 10], [2, -32, 12], [20, -29, 9]],
  // Round crown with apples.
  [[-6, -64, 12], [11, -60, 11], [-17, -49, 12], [18, -46, 12], [1, -52, 15], [-14, -35, 11], [14, -33, 11], [0, -37, 12]],
];

function paintOak(ctx: Ctx, v: number, rnd: Rnd): void {
  const t = tone(OAK_TONES[v % 4]);
  groundShadow(ctx, 28, 9, 0.34, 4, 1);
  const lean = [1, -1, 2, 0][v];
  const tp = trunk(ctx, 0, -36, 5.8, 4.2, C.wood, lean, 1.7);
  // Branch stubs that vanish into the canopy.
  blob(ctx, capsule(1, -24, -9, -34, 2, 1.5), { fill: C.wood, so: [0.8, 0.6], lw: 1.4 });
  blob(ctx, capsule(1, -26, 10, -35, 2, 1.5), { fill: C.wood, so: [0.8, 0.6], lw: 1.4 });
  // Canopy shadow over the top of the trunk.
  ctx.save();
  ctx.clip(tp);
  ctx.fillStyle = shade(C.wood, 0.45);
  ctx.fill(smooth([-8, -36, 8, -36, 7, -22, 2, -19, -3, -22, -8, -24]));
  ctx.restore();
  const shape = OAK_SHAPES[v];
  puffs(ctx, shape, t, rnd, 1.8);
  if (v === 3) {
    const spots = [[-14, -50], [12, -58], [16, -38], [-6, -38], [3, -64]];
    for (const [sx, sy] of spots) {
      const ax = sx + rr(rnd, -1.5, 1.5);
      const ay = sy + rr(rnd, -1.5, 1.5);
      flat(ctx, circle(ax, ay, 2), '#e0423a', INK, 0.9);
      dot(ctx, ax - 0.7, ay - 0.7, 0.7, '#ffd7c4');
    }
  }
  tuft(ctx, -8, 0.5, 1, C.grassShade, rnd);
  tuft(ctx, 9, 0.8, 0.8, C.grassShade, rnd);
}

decor('oak', { w: 88, h: 100, ax: 44, ay: 90 }, 4, paintOak);

// ------------------------------------------------------------ pine (+ snow)

function tierPath(cy: number, top: number, hw: number, lean: number, rnd: Rnd): Path2D {
  const mid = (top + cy) / 2;
  const j = () => rr(rnd, -0.6, 0.6);
  return smooth([
    lean - 1.2, top + 1.5,
    lean, top - 1,
    lean + 1.2, top + 1.5,
    hw * 0.5 + lean * 0.5, mid,
    hw * 0.85, cy - 4 + j(),
    hw + 2, cy + 0.5,
    hw * 0.62, cy - 2.2 + j(),
    hw * 0.3, cy + 1.8,
    0, cy - 1.8 + j(),
    -hw * 0.32, cy + 2,
    -hw * 0.66, cy - 2 + j(),
    -hw - 2, cy + 0.5,
    -hw * 0.85, cy - 4 + j(),
    -hw * 0.5 + lean * 0.5, mid,
  ]);
}

function pineTiers(ctx: Ctx, v: number, rnd: Rnd, t: Tone, snow: boolean): void {
  const layouts = [
    { n: 4, h: 70, w: 24 },
    { n: 5, h: 74, w: 22 },
    { n: 4, h: 62, w: 26 },
    { n: 3, h: 60, w: 23 },
  ];
  const L = layouts[v % 4];
  const lean = [0.5, -1, 1, 0][v % 4];
  const base = -9;
  const span = L.h + base;
  let prev: Path2D | null = null;
  for (let i = 0; i < L.n; i++) {
    const k = i / L.n;
    const cy = base - span * k * 0.82;
    const hw = L.w * (1 - k * 0.62);
    const top = i === L.n - 1 ? -L.h : cy - span * 0.42 - hw * 0.25;
    const tl = lean * (1 - k);
    const p = tierPath(cy, top, hw, lean * k + tl * 0.2, rnd);
    // Cast shadow of this tier onto the one below.
    if (prev) {
      ctx.save();
      ctx.clip(prev);
      ctx.translate(1.5, 3.5);
      ctx.fillStyle = shade(t.dark, 0.25);
      ctx.globalAlpha = 0.7;
      ctx.fill(p);
      ctx.restore();
    }
    ctx.fillStyle = t.base;
    ctx.fill(p);
    ctx.save();
    ctx.clip(p);
    // Right half in shade, lit sliver on the left.
    ctx.fillStyle = t.dark;
    ctx.fill(smooth([lean * k + 1, top - 4, hw + 6, cy - 8, hw + 6, cy + 6, hw * 0.15, cy + 6, hw * 0.18, cy - 4, lean * k + 2, top + 6]));
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = t.light;
    ctx.fill(smooth([lean * k - 1.5, top + 3, -hw * 0.25, (top + cy) / 2, -hw * 0.75, cy - 3, -hw * 0.5, cy - 4.5, -hw * 0.2, cy - 8, lean * k - 2.6, top + 8]));
    ctx.globalAlpha = 1;
    // Needle strokes.
    ctx.strokeStyle = t.deep;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let s = 0; s < 3; s++) {
      const x = rr(rnd, -hw * 0.1, hw * 0.75);
      const y = cy - rr(rnd, 2, 9);
      ctx.moveTo(x - 2, y - 2);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 2.4, y - 1.6);
    }
    ctx.stroke();
    if (snow) {
      // Snow lying on the exposed part of the tier, with a drippy lower edge.
      const vis = (span * 0.82) / L.n;
      const sTop = i === L.n - 1 ? top - 3 : cy - vis - 6;
      const sBot = cy - Math.max(3.8, vis * 0.42);
      const pts = [-hw - 4, sTop, hw + 4, sTop, hw + 4, sBot - 1];
      const steps = 7;
      for (let s = 1; s < steps; s++) {
        const x = hw + 4 - ((2 * hw + 8) * s) / steps;
        pts.push(x, sBot + (s % 2 ? rr(rnd, 1.4, 3.2) : -rr(rnd, 0.2, 1.2)));
      }
      pts.push(-hw - 4, sBot - 1);
      const sp = smooth(pts);
      ctx.fillStyle = C.snow;
      ctx.fill(sp);
      ctx.save();
      ctx.clip(sp);
      ctx.fillStyle = C.snowShade;
      ctx.fill(smooth([lean * k + 2, top - 4, hw + 6, cy - 10, hw + 6, cy + 6, hw * 0.2, cy + 6, hw * 0.22, cy - 6, lean * k + 3, top + 6]));
      ctx.fillStyle = '#ffffff';
      ctx.fill(smooth([-hw * 0.7, sBot - 1.5, -hw * 0.4, sBot - 3.5, -hw * 0.05, sBot - 3, -hw * 0.3, sBot - 1.2]));
      ctx.restore();
      ctx.strokeStyle = '#8fa7c0';
      ctx.lineWidth = 1;
      ctx.stroke(sp);
    }
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.stroke(p);
    prev = p;
  }
}

function paintPine(ctx: Ctx, v: number, rnd: Rnd, snow: boolean): void {
  groundShadow(ctx, 22, 7.5, 0.34, 3, 1);
  trunk(ctx, 0, -14, 3.6, 2.8, C.woodShade, 0, 1.6);
  if (snow) {
    blob(ctx, smooth([-16, 1.5, -12, -2.5, -5, -3.5, 0, -1.5, 5, -3.5, 13, -2.5, 18, 1.5, 6, 3.2, -6, 3.2]), { fill: C.snow, shade: C.snowShade, so: [1.2, 1.4], lw: 1.3 });
  }
  const t = snow ? tone('#3e7a5a', 0.32, 0.28) : tone(['#3f8f4c', '#3a8748', '#479552', '#3d8a4e'][v], 0.32, 0.3);
  pineTiers(ctx, v, rnd, t, snow);
  if (!snow) {
    tuft(ctx, -7, 0.5, 0.9, C.grassShade, rnd);
    if (v === 2) {
      // A pinecone or two at the foot.
      flat(ctx, ellipse(10, -1.2, 2.6, 1.8, 0.3), C.brown, INK, 1);
      flat(ctx, ellipse(14, -0.6, 2.2, 1.5, -0.3), C.brown, INK, 1);
    }
  }
}

decor('pine', { w: 70, h: 90, ax: 35, ay: 82 }, 4, (ctx, v, rnd) => paintPine(ctx, v, rnd, false));
decor('snowpine', { w: 70, h: 90, ax: 35, ay: 82 }, 4, (ctx, v, rnd) => paintPine(ctx, v, rnd, true));

// ------------------------------------------------------------ birch

function birchTrunk(ctx: Ctx, x0: number, top: number, w: number, bend: number, rnd: Rnd): void {
  const p = smooth([x0 - w * 1.6, 0.5, x0 - w, -3, x0 - w * 0.8 + bend * 0.5, top * 0.5, x0 + bend - w * 0.6, top, x0 + bend + w * 0.6, top, x0 + w * 0.8 + bend * 0.5, top * 0.5, x0 + w, -3, x0 + w * 1.7, 0.8, x0, 1.5]);
  blob(ctx, p, { fill: '#f4efe4', shade: '#c9bfae', so: [1.4, 0], lo: [0.8, 0], lw: 1.6 });
  ctx.save();
  ctx.clip(p);
  ctx.fillStyle = '#3a2b26';
  for (let y = -4; y > top + 2; y -= rr(rnd, 4, 7)) {
    const t = y / top;
    const cx = x0 + bend * t * t;
    const side = rnd() < 0.5 ? -1 : 1;
    ctx.beginPath();
    ctx.ellipse(cx + side * w * 0.45, y, rr(rnd, 1.2, 2.4), rr(rnd, 0.5, 0.9), side * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintBirch(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 22, 7, 0.32, 3, 1);
  const gold = v === 3;
  const t = gold ? tone('#e9b83c', 0.28, 0.35) : tone(v === 1 ? '#8cc04a' : '#9cc84e', 0.3, 0.32);
  if (v === 1 || v === 2) birchTrunk(ctx, -5, -44, 2.4, -3, rnd);
  birchTrunk(ctx, v === 1 ? 4 : 0, -46, 3, v === 2 ? 3 : 1.5, rnd);
  const shapes: Puff[][] = [
    [[0, -68, 9], [-9, -58, 9], [9, -57, 9], [-4, -48, 10], [8, -44, 8], [-10, -40, 7]],
    [[-4, -70, 9], [7, -64, 9], [-12, -56, 9], [12, -52, 8], [0, -52, 11], [-8, -40, 8], [9, -40, 7]],
    [[1, -66, 10], [-11, -56, 9], [11, -55, 9], [0, -48, 11], [-10, -40, 7], [10, -40, 7]],
    [[0, -68, 9], [-9, -58, 9], [9, -57, 9], [-4, -48, 10], [8, -44, 8], [-10, -40, 7]],
  ];
  puffs(ctx, shapes[v], t, rnd, 1.7);
  // Fluttering loose leaves.
  for (let i = 0; i < 3; i++) {
    const x = rr(rnd, -18, 18);
    const y = rr(rnd, -36, -20);
    flat(ctx, ellipse(x, y, 1.8, 1, rr(rnd, -1, 1)), t.light, INK, 0.7);
  }
  tuft(ctx, -7, 0.5, 0.9, C.grassShade, rnd);
}

decor('birch', { w: 64, h: 86, ax: 32, ay: 80 }, 4, paintBirch);

// ------------------------------------------------------------ deadtree

interface Seg {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  r1: number;
  r2: number;
}

function grow(rnd: Rnd, out: Seg[], x: number, y: number, a: number, len: number, r: number, depth: number, curl: number): void {
  const x2 = x + Math.cos(a) * len;
  const y2 = y + Math.sin(a) * len;
  const r2 = Math.max(0.6, r * 0.68);
  out.push({ x1: x, y1: y, x2, y2, r1: r, r2 });
  if (depth <= 0) {
    // Curled twig tip.
    const a2 = a + curl * 0.9;
    out.push({ x1: x2, y1: y2, x2: x2 + Math.cos(a2) * len * 0.45, y2: y2 + Math.sin(a2) * len * 0.45, r1: r2, r2: 0.5 });
    return;
  }
  const spread = rr(rnd, 0.45, 0.75);
  grow(rnd, out, x2, y2, a - spread + rr(rnd, -0.1, 0.1), len * rr(rnd, 0.62, 0.78), r2, depth - 1, -1);
  if (rnd() < 0.85) grow(rnd, out, x2, y2, a + spread * 0.8 + rr(rnd, -0.1, 0.1), len * rr(rnd, 0.55, 0.72), r2 * 0.9, depth - 1, 1);
}

function paintDead(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 20, 6.5, 0.32, 3, 1);
  const wood: Hex = ['#7d665a', '#6f5d55', '#806a5a', '#75625a'][v];
  const segs: Seg[] = [];
  const h = [30, 26, 22, 34][v];
  const lean = [2, -4, 1, 5][v];
  // Trunk is drawn separately; branches sprout from its top and sides.
  const topX = lean;
  const topY = -h;
  if (v === 2) {
    // Broken snag: a stub of a trunk with two strong limbs.
    grow(rnd, segs, topX, topY + 6, -2.3, 18, 3, 1, -1);
    grow(rnd, segs, topX, topY + 2, -0.9, 16, 2.6, 1, 1);
  } else {
    grow(rnd, segs, topX, topY, -Math.PI / 2 - 0.55 + rr(rnd, -0.1, 0.1), 17, 3.2, 2, -1);
    grow(rnd, segs, topX, topY, -Math.PI / 2 + 0.5 + rr(rnd, -0.1, 0.1), 16, 3, 2, 1);
    if (v !== 1) grow(rnd, segs, topX * 0.6, topY * 0.6, -0.35, 12, 2.2, 1, -1);
    grow(rnd, segs, topX * 0.5, topY * 0.5, -Math.PI + 0.4, 11, 2.1, 1, 1);
  }
  const caps = segs.map((s) => capsule(s.x1, s.y1, s.x2, s.y2, s.r1, s.r2));
  // One unified outline: stroke everything wide, then fill.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  for (const c of caps) ctx.stroke(c);
  const tp = smooth([-9, 0.8, -4.5, -3, -4 + lean * 0.4, topY * 0.5, topX - 3, topY - 1, topX + 3, topY - 1, 4.5 + lean * 0.4, topY * 0.5, 5, -3, 10, 1, 3, 2, -2, 0.6]);
  ctx.stroke(tp);
  ctx.fillStyle = wood;
  ctx.fill(tp);
  for (const c of caps) ctx.fill(c);
  // Shading: a dark strip on the right/bottom side of each limb.
  ctx.fillStyle = shade(wood, 0.32);
  for (const s of segs) {
    const nx = -(s.y2 - s.y1);
    const ny = s.x2 - s.x1;
    const d = Math.hypot(nx, ny) || 1;
    const ox = (nx / d) * s.r1 * 0.45;
    const oy = (ny / d) * s.r1 * 0.45;
    const sgn = ox + oy > 0 ? 1 : -1;
    ctx.fill(capsule(s.x1 + ox * sgn, s.y1 + oy * sgn, s.x2 + ox * sgn * 0.6, s.y2 + oy * sgn * 0.6, s.r1 * 0.5, s.r2 * 0.5));
  }
  ctx.save();
  ctx.clip(tp);
  ctx.fillStyle = shade(wood, 0.32);
  ctx.fill(smooth([2, 2, 2.5 + lean * 0.5, topY * 0.5, topX + 1, topY - 2, topX + 8, topY, 12, 2]));
  ctx.fillStyle = tint(wood, 0.3);
  ctx.fill(smooth([-6, 0, -3.2 + lean * 0.4, topY * 0.5, topX - 2.4, topY, topX - 1.4, topY, -1.8 + lean * 0.4, topY * 0.5, -3, -1]));
  // Bark grooves.
  ctx.strokeStyle = shade(wood, 0.45);
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-1, -1);
  ctx.quadraticCurveTo(lean * 0.4, topY * 0.5, topX - 0.5, topY + 2);
  ctx.moveTo(2.5, -2);
  ctx.quadraticCurveTo(2.5 + lean * 0.4, topY * 0.4, topX + 1.5, topY * 0.7);
  ctx.stroke();
  ctx.restore();
  // Knot hole.
  if (v !== 3) {
    flat(ctx, ellipse(lean * 0.4 + 0.3, topY * 0.42, 1.8, 2.8), '#2a1a18', INK, 1);
  }
  if (v === 1) {
    // Hanging moss strands.
    ctx.strokeStyle = '#6f8f55';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const s = segs[Math.floor(rnd() * segs.length)];
      const mx = (s.x1 + s.x2) / 2;
      const my = (s.y1 + s.y2) / 2;
      const len = rr(rnd, 6, 12);
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.quadraticCurveTo(mx + 1.5, my + len * 0.5, mx - 0.5, my + len);
      ctx.stroke();
    }
  }
  if (v === 3) {
    // Fungus shelf on the trunk.
    blob(ctx, smooth([lean * 0.3 + 3, topY * 0.35, lean * 0.3 + 9, topY * 0.35 - 1, lean * 0.3 + 10, topY * 0.35 + 1.5, lean * 0.3 + 3, topY * 0.35 + 2]), { fill: '#d9a54a', lw: 1 });
    blob(ctx, smooth([lean * 0.2 + 3, topY * 0.2, lean * 0.2 + 7, topY * 0.2 - 0.8, lean * 0.2 + 8, topY * 0.2 + 1.2, lean * 0.2 + 3, topY * 0.2 + 1.6]), { fill: '#d9a54a', lw: 1 });
  }
  void mix;
}

decor('deadtree', { w: 80, h: 80, ax: 40, ay: 74 }, 4, paintDead);

// ------------------------------------------------------------ bush

function paintBush(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 16, 5, 0.3, 2, 0.5);
  const t = tone(['#4f9a3a', '#5aa53c', '#478f3c', '#62a845'][v], 0.3, 0.32);
  const shapes: Puff[][] = [
    [[-6, -11, 7], [6, -12, 7.5], [-10, -6, 6], [10, -6, 6], [0, -7, 8]],
    [[-2, -14, 7], [-9, -8, 6.5], [8, -9, 7], [0, -6, 7.5]],
    [[-8, -10, 7], [5, -13, 7], [12, -7, 5.5], [-12, -5, 5], [1, -6, 7.5]],
    [[-5, -12, 7.5], [6, -11, 7], [-10, -6, 5.5], [10, -5.5, 5.5], [0, -6, 7.5]],
  ];
  puffs(ctx, shapes[v], t, rnd, 1.6);
  if (v === 1) {
    for (let i = 0; i < 7; i++) {
      const x = rr(rnd, -12, 12);
      const y = rr(rnd, -15, -4);
      flat(ctx, circle(x, y, 1.6), '#d8344a', INK, 0.8);
      dot(ctx, x - 0.5, y - 0.5, 0.5, '#ffd0d8');
    }
  } else if (v === 3) {
    for (let i = 0; i < 6; i++) {
      const x = rr(rnd, -12, 12);
      const y = rr(rnd, -16, -4);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        flat(ctx, circle(x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3, 1.1), '#fff6e8', false);
      }
      dot(ctx, x, y, 0.8, '#f2c14e');
    }
  }
}

decor('bush', { w: 40, h: 28, ax: 20, ay: 24 }, 4, paintBush);

// ------------------------------------------------------------ stump

function paintStump(ctx: Ctx, v: number, rnd: Rnd): void {
  groundShadow(ctx, 14, 4.5, 0.3, 2, 0.5);
  const top = -10;
  const rx = 8;
  const ry = 3.2;
  // Roots.
  for (const [x1, x2, y2] of [[-6, -12, 0.5], [5, 12, 1], [0, 2, 2]] as const) {
    blob(ctx, smooth([x1 - 2, -4, x1 + 2, -4, x2 + 1.5, y2, x2 - 1.5, y2 + 1]), { fill: C.wood, lw: 1.3 });
  }
  const body = smooth([-rx, top, -rx - 0.5, -3, -rx + 2, 0.5, rx - 2, 0.8, rx + 0.5, -3, rx, top]);
  blob(ctx, body, { fill: C.wood, so: [2, 0], lo: [1.5, 0], lw: 1.6 });
  ctx.save();
  ctx.clip(body);
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (const x of [-4, 0, 4.5]) {
    ctx.moveTo(x, top + 3);
    ctx.lineTo(x + 0.5, -1);
  }
  ctx.stroke();
  ctx.restore();
  // Cut face with growth rings.
  blob(ctx, ellipse(0, top, rx, ry), { fill: '#e8c48a', shade: '#c99a5c', so: [1, 1], lw: 1.4 });
  ctx.strokeStyle = '#b5814a';
  ctx.lineWidth = 0.8;
  for (const k of [0.65, 0.35]) {
    ctx.beginPath();
    ctx.ellipse(0.4, top + 0.2, rx * k, ry * k, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Crack across the face.
  ctx.beginPath();
  ctx.moveTo(1, top);
  ctx.lineTo(rx * 0.8, top - 0.8);
  ctx.stroke();
  if (v === 1) {
    // An axe left in the stump.
    blob(ctx, capsule(1, top - 1, 9, top - 14, 1, 1), { fill: C.woodLight, lw: 1.2 });
    blob(ctx, smooth([-2, top - 3, 3, top - 1.5, 4.5, top - 4, 2.5, top - 7, -1, top - 6]), { fill: C.steel, shade: C.steelShade, lw: 1.2 });
  } else if (v === 2) {
    // Toadstools on the side.
    for (const [x, y, s] of [[rx - 1, -4, 1], [rx + 2.5, -1, 0.75]] as const) {
      blob(ctx, capsule(x, y, x, y - 3 * s, 0.9 * s), { fill: '#f4e6c4', lw: 1 });
      blob(ctx, smooth([x - 3 * s, y - 3 * s, x, y - 6 * s, x + 3 * s, y - 3 * s]), { fill: C.red, lw: 1.1 });
      dot(ctx, x - 0.8 * s, y - 4.4 * s, 0.6 * s, '#fff6e8');
    }
  } else if (v === 3) {
    // Moss cap.
    blob(ctx, smooth([-rx, top + 0.5, -rx + 1, top - 1.5, -2, top - 2.6, 1, top - 1, -1, top + 2, -rx + 1, top + 3]), { fill: C.grass, lw: 1 });
  }
  tuft(ctx, -10, 0.8, 0.8, C.grassShade, rnd);
}

decor('stump', { w: 40, h: 34, ax: 20, ay: 26 }, 4, paintStump);

void INK;
