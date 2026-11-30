// Larger FX props: zone dressing (banner, snare, tar pools, scorch) and
// status overlays (ice block, vines, tar feet, frost, shield, hex symbol).
// Status overlays are painted for a radius-12 enemy and scaled by fx.ts.

import { registerSprite } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, groundShadow, poly, rrect, smooth, TAU } from '../kit';
import { C, INK } from '../palette';
import { flamePath } from './lib';

// ------------------------------------------------------------ status overlays

/** Translucent ice block encasing a small enemy. Anchor at the feet. */
registerSprite('fx:iceblock', {
  w: 44,
  h: 50,
  ax: 22,
  ay: 44,
  frames: one(),
  paint(ctx) {
    const front = poly([-14, 2, 13, 3, 15, -26, 10, -34, -9, -35, -15, -27]);
    flat(ctx, front, 'rgba(178,230,255,0.5)', false);
    // Top face + right face.
    flat(ctx, poly([-15, -27, -9, -35, 10, -34, 15, -26, 8, -24, -10, -25]), 'rgba(232,250,255,0.55)', false);
    flat(ctx, poly([8, -24, 15, -26, 13, 3, 7, 3]), 'rgba(110,180,225,0.4)', false);
    // Facet lines and glints.
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-10, -25);
    ctx.lineTo(8, -24);
    ctx.lineTo(7, 3);
    ctx.moveTo(-11, -20);
    ctx.lineTo(-11, -8);
    ctx.moveTo(-8, -21);
    ctx.lineTo(-8, -15);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(2, -12);
    ctx.lineTo(5, -6);
    ctx.lineTo(3, -2);
    ctx.stroke();
    ctx.strokeStyle = '#2f6e9e';
    ctx.lineWidth = 1.6;
    ctx.stroke(front);
    // Icicles at the bottom and frost on the ground.
    flat(ctx, ellipse(0, 3, 17, 4.5), 'rgba(220,245,255,0.7)', '#5f9acb', 1);
    for (const [x, h] of [
      [-9, 5],
      [-3, 3],
      [5, 4.5],
      [10, 3],
    ]) flat(ctx, poly([x - 1.6, 1.5, x + 1.6, 1.5, x, 1.5 + h]), '#e6f8ff', '#5f9acb', 0.8);
  },
});

/** Wrapping vines with leaves and thorns (2 sway frames). Anchor at the feet. */
registerSprite('fx:vines', {
  w: 44,
  h: 34,
  ax: 22,
  ay: 28,
  frames: { idle: 2 },
  paint(ctx, pose) {
    const s = pose.f ? 1 : -1;
    // Ground tangle.
    flat(ctx, ellipse(0, 1, 13, 3.6), 'rgba(60,40,20,0.35)', false);
    const strands = [
      [-12, 2, -6, -6, 4, -3, 9, -12 + s, 3, -20],
      [11, 2, 5, -4, -5, -8, -8, -16, -2, -22 + s],
      [-6, 2, 2, -2, 8, -6, 6, -10],
    ];
    for (const pts of strands) {
      const p = smooth(pts, false);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.6;
      ctx.stroke(p);
      ctx.strokeStyle = C.leaf;
      ctx.lineWidth = 2.1;
      ctx.stroke(p);
      ctx.strokeStyle = C.leafLight;
      ctx.lineWidth = 0.7;
      ctx.stroke(p);
    }
    // Thorns.
    ctx.fillStyle = '#e8d8a0';
    for (const [x, y, a] of [
      [-4, -6, -0.8],
      [6, -5, 0.6],
      [-6, -12, 2.4],
      [6, -12, -0.4],
    ]) {
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6);
      ctx.lineTo(x + Math.cos(a + 1.6) * 0.9, y + Math.sin(a + 1.6) * 0.9);
      ctx.lineTo(x + Math.cos(a - 1.6) * 0.9, y + Math.sin(a - 1.6) * 0.9);
      ctx.fill();
    }
    // Leaves.
    const leaf = (x: number, y: number, a: number, sc = 1) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(sc, sc);
      blob(ctx, smooth([0, 0, 2.5, -2.4, 6, -1.6, 7.5, 0, 6, 1.6, 2.5, 2.4]), { fill: C.leafLight, shade: C.leaf, lw: 1, so: [0.5, 0.7], lo: [0.4, 0.4] });
      ctx.restore();
    };
    leaf(3, -20, -0.9 + s * 0.1);
    leaf(-2, -22 + s, -2.4);
    leaf(9, -11 + s, 0.4, 0.85);
    leaf(-9, -14, 3.6, 0.85);
    leaf(-11, 1, 3.3, 0.8);
  },
});

/** Tar puddle and globs clinging to the legs. Anchor at the feet. */
registerSprite('fx:tarfeet', {
  w: 44,
  h: 26,
  ax: 22,
  ay: 16,
  frames: one(),
  paint(ctx) {
    blob(ctx, smooth([-16, 0, -12, -4, -4, -3.5, 4, -4.5, 13, -3, 17, 1, 12, 5, 2, 6, -8, 5.5, -15, 4]), { fill: '#231a16', shade: '#0e0907', light: '#4a3a32', ink: '#0e0907', lw: 1.4, so: [1, 1.2] });
    // Globs up the legs.
    for (const [x, h] of [
      [-4, 9],
      [4, 7],
    ]) {
      flat(ctx, smooth([x - 2.8, 0, x - 2.2, -h * 0.6, x - 1, -h, x + 1.2, -h + 1, x + 2.6, -h * 0.4, x + 3, 0]), '#2a201c', '#0e0907', 1.1);
      flat(ctx, ellipse(x - 1, -h * 0.6, 0.7, 1.6), 'rgba(255,255,255,0.55)', false);
    }
    flat(ctx, ellipse(-7, -1.2, 3.5, 1, -0.1), 'rgba(255,255,255,0.6)', false);
    flat(ctx, circle(8, -0.5, 1), 'rgba(255,255,255,0.45)', false);
  },
});

/** Frost crystals on the ground around the feet (slowed). */
registerSprite('fx:frost', {
  w: 44,
  h: 24,
  ax: 22,
  ay: 14,
  frames: one(),
  paint(ctx) {
    flat(ctx, ellipse(0, 0, 15, 4.6), 'rgba(200,240,255,0.55)', 'rgba(120,190,235,0.8)', 1);
    const spikes: [number, number, number, number][] = [
      [-12, 0, 6, -0.35],
      [-7, 2, 9, -0.12],
      [9, 1, 7, 0.3],
      [13, -1, 4.5, 0.5],
      [3, 3, 5, 0.05],
    ];
    for (const [x, y, h, a] of spikes) {
      const tx = x + Math.sin(a) * h;
      const ty = y - Math.cos(a) * h;
      const nx = Math.cos(a) * 1.8;
      const ny = Math.sin(a) * 1.8;
      blob(ctx, poly([x - nx, y - ny, tx, ty, x + nx, y + ny]), { fill: '#d8f6ff', shade: '#8ccbf0', light: '#ffffff', ink: '#3f7fb0', lw: 0.9, so: [0.5, 0.6], lo: [0.4, 0.4] });
    }
  },
});

/** Oswin's Cinder Shield: an ember-orange bubble (4 shimmer frames). Anchor at the feet. */
registerSprite('fx:shield', {
  w: 50,
  h: 60,
  ax: 25,
  ay: 54,
  frames: { idle: 4 },
  paint(ctx, pose) {
    const cy = -21;
    const rx = 18;
    const ry = 24;
    const g = ctx.createRadialGradient(-4, cy - 6, 2, 0, cy, ry);
    g.addColorStop(0, 'rgba(255,220,140,0)');
    g.addColorStop(0.72, 'rgba(255,150,60,0.07)');
    g.addColorStop(1, 'rgba(255,110,30,0.34)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, cy, rx, ry, 0, 0, TAU);
    ctx.fill();
    // Ember lattice: faint hexagon cells inside the bubble.
    ctx.save();
    const band = new Path2D();
    band.ellipse(0, cy, rx - 1, ry - 1, 0, 0, TAU);
    band.ellipse(0, cy, rx - 6, ry - 7, 0, 0, TAU);
    ctx.clip(band, 'evenodd');
    ctx.strokeStyle = 'rgba(255,190,90,0.4)';
    ctx.lineWidth = 0.8;
    const hx = 6;
    const off = pose.p * hx;
    ctx.beginPath();
    for (let row = -6; row <= 6; row++) {
      for (let col = -4; col <= 4; col++) {
        const x = col * hx * 1.5 + off;
        const y = cy + row * hx * 0.87 + (col % 2 ? hx * 0.43 : 0);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          const px = x + Math.cos(a) * hx * 0.5;
          const py = y + Math.sin(a) * hx * 0.5;
          if (i) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.closePath();
      }
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(160,50,20,0.7)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, cy, rx, ry, 0, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,70,0.95)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Highlight arc, travelling slightly with the shimmer.
    ctx.strokeStyle = 'rgba(255,250,225,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, cy, rx - 4, ry - 4, 0, Math.PI * 1.08 + pose.p * 0.2, Math.PI * 1.42 + pose.p * 0.2);
    ctx.stroke();
    flat(ctx, circle(7, cy - 13, 1.4), 'rgba(255,255,240,0.8)', false);
    // Little flames licking at the base.
    for (const [x, s] of [
      [-10, 0.32],
      [0, 0.4],
      [10, 0.3],
    ]) {
      ctx.save();
      ctx.translate(x, 2 - Math.abs(x) * 0.12);
      ctx.scale(s, s);
      flat(ctx, flamePath(Math.sin(pose.p * TAU + x) * 3, 22 + (pose.f % 2) * 3, 14), '#ff7a22', '#b8321a', 2.4);
      flat(ctx, flamePath(0, 12, 7), '#ffd36a', false);
      ctx.restore();
    }
  },
});

/** Snuffed-flame symbol for hexed towers: a flame inside a slashed ring. */
registerSprite('fx:snuff', {
  w: 34,
  h: 34,
  ax: 17,
  ay: 17,
  frames: one(),
  paint(ctx) {
    flat(ctx, circle(0, 0, 12), 'rgba(40,12,60,0.85)', false);
    ctx.save();
    ctx.translate(0, 8.5);
    flat(ctx, flamePath(2, 18, 12.5), '#ff9a4a', '#2a1238', 1.5);
    flat(ctx, flamePath(1, 10, 6.5), '#ffe08a', false);
    ctx.restore();
    const ring = circle(0, 0, 12);
    ctx.strokeStyle = '#1e0a2a';
    ctx.lineWidth = 5;
    ctx.stroke(ring);
    ctx.beginPath();
    ctx.moveTo(-8.5, -8.5);
    ctx.lineTo(8.5, 8.5);
    ctx.stroke();
    ctx.strokeStyle = '#e46af5';
    ctx.lineWidth = 2.6;
    ctx.stroke(ring);
    ctx.beginPath();
    ctx.moveTo(-8.5, -8.5);
    ctx.lineTo(8.5, 8.5);
    ctx.stroke();
  },
});

// ------------------------------------------------------------ zone dressing

/** Realmguard war banner (6 wave frames). Anchor at the foot of the pole. */
registerSprite('fx:banner', {
  w: 56,
  h: 90,
  ax: 18,
  ay: 82,
  frames: { idle: 6 },
  fps: { idle: 8 },
  paint(ctx, pose) {
    const a = pose.p * TAU;
    groundShadow(ctx, 14, 5, 0.35);
    // Stones holding the pole.
    blob(ctx, ellipse(-4, 0, 5, 3), { fill: C.stone, lw: 1.3 });
    blob(ctx, ellipse(4.5, 0.5, 4.5, 2.8), { fill: C.stoneShade, lw: 1.3 });
    blob(ctx, capsule(0, 1, 0, -70, 1.8), { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.4, so: [0.8, 1], lo: [0.6, 0.6] });
    // Crossbar + finial.
    blob(ctx, capsule(-1, -64, 27, -64, 1.4), { fill: C.wood, lw: 1.3, so: [0.6, 0.8] });
    blob(ctx, poly([0, -79, 3, -72, 0, -69, -3, -72]), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.3 });
    flat(ctx, circle(27, -64, 2), C.gold, INK, 1.1);
    // Cloth: hangs from the crossbar with a swallowtail, rippling.
    const w = (t: number, k: number) => Math.sin(a + t * 3.2) * k;
    const top = -63;
    const cloth = smooth(
      [1.5, top, 9, top + w(0.2, 0.5), 17, top + w(0.5, 0.5), 25.5, top, 26 + w(0.3, 1.2), top + 14, 26.5 + w(0.6, 1.6), top + 30, 25 + w(1, 2), top + 42, 19.5 + w(1.2, 1.5), top + 35, 13.5 + w(1.4, 1.6), top + 41, 7.5 + w(1.6, 1.2), top + 35, 2 + w(1.8, 1), top + 42, 1.5, top + 28, 1.8, top + 12],
    );
    blob(ctx, cloth, { fill: C.blue, shade: C.blueShade, light: '#6f9ee0', lw: 1.6, so: [1.6, 2], lo: [1.2, 1.4] });
    // Gold trim along the sides + hem.
    ctx.save();
    ctx.clip(cloth);
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 2.4;
    ctx.stroke(cloth);
    ctx.restore();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke(cloth);
    // Emblem: a little golden keep with three merlons.
    const ex = 13.8 + w(0.9, 1.2);
    const ey = top + 18;
    const keep = poly([ex - 6, ey + 7, ex - 6, ey - 3, ex - 6, ey - 6, ex - 3.6, ey - 6, ex - 3.6, ey - 3.8, ex - 1.2, ey - 3.8, ex - 1.2, ey - 6, ex + 1.2, ey - 6, ex + 1.2, ey - 3.8, ex + 3.6, ey - 3.8, ex + 3.6, ey - 6, ex + 6, ey - 6, ex + 6, ey + 7]);
    blob(ctx, keep, { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.1, so: [0.8, 1], lo: [0.6, 0.6] });
    flat(ctx, rrect(ex - 1.6, ey + 2, 3.2, 5, 1.5), C.navy, false);
    // Cream stripe near the top.
    ctx.strokeStyle = C.cream;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(3, top + 5.5);
    ctx.quadraticCurveTo(14, top + 5.5 + w(0.5, 0.6), 24.5, top + 5.5);
    ctx.stroke();
  },
});

/** Jaw trap with a rope coil and stake. Frame 0 open, 1 sprung. Anchor at the trap centre. */
registerSprite('fx:snare', {
  w: 64,
  h: 40,
  ax: 32,
  ay: 22,
  frames: { idle: 2 },
  paint(ctx, pose) {
    groundShadow(ctx, 18, 6, 0.3);
    // Stake + rope leading to the trap.
    blob(ctx, poly([20, 4, 23, 4, 22.5, -9, 20.5, -10.5]), { fill: C.wood, lw: 1.2 });
    const rope = new Path2D();
    rope.moveTo(21.5, -4);
    rope.quadraticCurveTo(16, 4, 8, 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.stroke(rope);
    ctx.strokeStyle = '#d9b26a';
    ctx.lineWidth = 1.3;
    ctx.stroke(rope);
    // Coiled rope beside the stake.
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(25, 6 - i * 1.6, 6 - i * 0.8, 2.4 - i * 0.3, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = '#d9b26a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    const teeth = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, up: number, n: number, inward = 0.72) => {
      const p = new Path2D();
      for (let i = 0; i < n; i++) {
        const t0 = a0 + ((a1 - a0) * i) / n;
        const t1 = a0 + ((a1 - a0) * (i + 1)) / n;
        const tm = (t0 + t1) / 2;
        p.moveTo(cx + Math.cos(t0) * rx, cy + Math.sin(t0) * ry);
        p.lineTo(cx + Math.cos(tm) * rx * inward, cy + Math.sin(tm) * ry * inward - up);
        p.lineTo(cx + Math.cos(t1) * rx, cy + Math.sin(t1) * ry);
        p.closePath();
      }
      return p;
    };
    if (pose.f === 0) {
      // Open: the two jaws lie flat as a ring, teeth pointing in.
      flat(ctx, teeth(0, 0, 14.5, 6.3, 0, TAU, 1.5, 14), C.steel, INK, 0.9);
      const ring = ellipse(0, 0, 15.5, 6.8);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.8;
      ctx.stroke(ring);
      ctx.strokeStyle = C.steelShade;
      ctx.lineWidth = 2;
      ctx.stroke(ring);
      blob(ctx, ellipse(0, 0, 5, 2.4), { fill: C.iron, shade: C.ironShade, light: C.steel, lw: 1.2 });
      flat(ctx, circle(0, -0.3, 1.4), '#d2453b', INK, 0.8);
    } else {
      // Sprung: jaws snapped upright.
      blob(ctx, ellipse(0, 0, 7, 3.2), { fill: C.iron, shade: C.ironShade, light: C.steel, lw: 1.3 });
      flat(ctx, teeth(0, -4, 15, 5, Math.PI, TAU, -3.5, 7, 0.9), C.steelShade, INK, 1.1);
      const front = new Path2D();
      front.ellipse(0, -2, 15, 6, 0, 0, Math.PI);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.8;
      ctx.stroke(front);
      ctx.strokeStyle = C.steel;
      ctx.lineWidth = 2;
      ctx.stroke(front);
      flat(ctx, teeth(0, -2, 15, 6, 0.15, Math.PI - 0.15, 4, 7, 0.9), C.steel, INK, 1);
    }
    // Springs on the side.
    for (const s of [-1, 1]) flat(ctx, capsule(s * 15.5, 1, s * 19.5, 2.5, 1.6), C.iron, INK, 1);
  },
});

/** Glossy tar pool, 3 shape variants. Radius ~46 x 24. Anchor at the centre. */
registerSprite('fx:tarpool', {
  w: 112,
  h: 64,
  ax: 56,
  ay: 32,
  frames: { idle: 3 },
  paint(ctx, pose) {
    const v = pose.f;
    const pts: number[] = [];
    const n = 14;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      const r = 1 + Math.sin(a * 3 + v * 2) * 0.08 + Math.sin(a * 5 + v) * 0.06;
      pts.push(Math.cos(a) * 44 * r, Math.sin(a) * 22 * r);
    }
    const pool = smooth(pts);
    flat(ctx, pool, '#2a1f1a', '#0e0907', 2);
    ctx.save();
    ctx.clip(pool);
    // Darker belly + glossy rim reflection.
    flat(ctx, ellipse(4, 6, 40, 18), '#1a120f', false);
    ctx.restore();
    ctx.strokeStyle = '#0e0907';
    ctx.lineWidth = 2;
    ctx.stroke(pool);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(-4, -2, 32, 13, 0, Math.PI * 1.1, Math.PI * 1.45);
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(2, 2, 30, 12, 0, Math.PI * 0.15, Math.PI * 0.35);
    ctx.stroke();
    flat(ctx, ellipse(-18, -8, 5, 2), 'rgba(255,255,255,0.4)', false);
    // Splatters around the rim.
    for (let i = 0; i < 6; i++) {
      const a = ((i + v * 0.37) / 6) * TAU + 0.4;
      const x = Math.cos(a) * 50;
      const y = Math.sin(a) * 26;
      flat(ctx, ellipse(x, y, 2.6 - (i % 3) * 0.6, 1.6 - (i % 3) * 0.3), '#2a1f1a', '#0e0907', 0.8);
    }
  },
});

/** Scorched ground under fire zones, 2 variants. Radius ~46 x 22. */
registerSprite('fx:scorch', {
  w: 112,
  h: 60,
  ax: 56,
  ay: 30,
  frames: { idle: 2 },
  paint(ctx, pose) {
    ctx.save();
    ctx.scale(1, 0.48);
    const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 48);
    g.addColorStop(0, 'rgba(40,18,10,0.75)');
    g.addColorStop(0.6, 'rgba(60,28,14,0.5)');
    g.addColorStop(1, 'rgba(60,28,14,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, TAU);
    ctx.fill();
    // Glowing cracks.
    ctx.strokeStyle = 'rgba(255,120,40,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + pose.f;
      let x = Math.cos(a) * 6;
      let y = Math.sin(a) * 6;
      ctx.moveTo(x, y);
      for (let s = 0; s < 3; s++) {
        const aa = a + (s % 2 ? 0.3 : -0.3);
        x += Math.cos(aa) * 9;
        y += Math.sin(aa) * 9;
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
    ctx.restore();
    // Soot flecks.
    for (let i = 0; i < 7; i++) {
      const a = ((i * 2.3 + pose.f) % 6.28) + 0.3;
      flat(ctx, circle(Math.cos(a) * (14 + i * 3.5), Math.sin(a) * (7 + i * 1.6), 1.4), 'rgba(30,14,8,0.5)', false);
    }
  },
});

/** Small blue rally flag. Anchor at the foot of the pole. 2 wave frames. */
registerSprite('fx:flag', {
  w: 26,
  h: 36,
  ax: 5,
  ay: 32,
  frames: { idle: 2 },
  paint(ctx, pose) {
    const s = pose.f ? 1 : -1;
    flat(ctx, ellipse(0, 0.5, 4, 1.6), 'rgba(30,18,12,0.3)', false);
    blob(ctx, capsule(0, 1, 0, -27, 1.2), { fill: C.wood, lw: 1.2, so: [0.5, 0.7] });
    blob(ctx, smooth([1, -26, 9, -27 + s, 17, -24, 13, -21 + s * 0.5, 16.5, -17, 8, -17.5 - s, 1, -16]), { fill: C.blue, shade: C.blueShade, light: '#6f9ee0', lw: 1.3, so: [1, 1.2] });
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(2.5, -22);
    ctx.lineTo(11, -21.5 + s * 0.4);
    ctx.stroke();
    flat(ctx, circle(0, -28, 1.8), C.gold, INK, 1);
  },
});

/** Cinder (wildfire / napalm) ground glow tint used under fire zones. */
registerSprite('fx:heat', {
  w: 64,
  h: 32,
  ax: 32,
  ay: 16,
  frames: one(),
  paint(ctx) {
    ctx.scale(1, 0.5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
    g.addColorStop(0, 'rgba(255,170,60,0.55)');
    g.addColorStop(0.5, 'rgba(255,110,30,0.25)');
    g.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, TAU);
    ctx.fill();
  },
});

function one() {
  return { idle: 1 };
}
