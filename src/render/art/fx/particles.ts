// Small reusable FX sprites: sparkles, stars, flames, embers, bubbles, drops,
// shards, debris, coins, bones, impact stars, slashes and markers. Each is
// painted once into the frame cache; fx.ts blits them (scaled / rotated).

import { registerSprite } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, poly, smooth, TAU, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint, type Hex } from '../palette';
import { FIRE, flamePath, lobePath } from './lib';

const one = { idle: 1 };

// ------------------------------------------------------------ shadow

registerSprite('fx:shadow', {
  w: 32,
  h: 14,
  ax: 16,
  ay: 7,
  frames: one,
  paint(ctx) {
    ctx.scale(1, 7 / 16);
    const g = ctx.createRadialGradient(0, 0, 3, 0, 0, 16);
    g.addColorStop(0, 'rgba(30,18,12,0.5)');
    g.addColorStop(0.6, 'rgba(30,18,12,0.32)');
    g.addColorStop(1, 'rgba(30,18,12,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, TAU);
    ctx.fill();
  },
});

// ------------------------------------------------------------ sparkles

/** Four-point twinkle with a soft halo. */
function sparkle(ctx: Ctx, r: number, col: Hex): void {
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.45);
  g.addColorStop(0, rgba(tint(col, 0.5), 0.75));
  g.addColorStop(0.4, rgba(col, 0.3));
  g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, TAU);
  ctx.fill();
  const star = (R: number, w: number) => {
    const p = new Path2D();
    p.moveTo(0, -R);
    p.quadraticCurveTo(w, -w, R, 0);
    p.quadraticCurveTo(w, w, 0, R);
    p.quadraticCurveTo(-w, w, -R, 0);
    p.quadraticCurveTo(-w, -w, 0, -R);
    return p;
  };
  flat(ctx, star(r, r * 0.16), tint(col, 0.35), false);
  flat(ctx, star(r * 0.62, r * 0.1), '#ffffff', false);
}

export const SPARK_TONES: Record<string, Hex> = {
  white: '#fff4d0',
  gold: C.gold,
  cyan: C.frost,
  violet: C.arcane,
  green: C.necro,
  hex: C.hex,
  fire: C.fire,
  blue: '#7cc4ff',
};
for (const [name, col] of Object.entries(SPARK_TONES)) {
  registerSprite(`fx:spark:${name}`, { w: 28, h: 28, ax: 14, ay: 14, frames: one, paint: (ctx) => sparkle(ctx, 9, col) });
}

/** Five-point cartoon star (stun, level-up). */
export function starPath(R: number, r: number, rot = -Math.PI / 2): Path2D {
  const pts: number[] = [];
  for (let i = 0; i < 10; i++) {
    const a = rot + (i / 10) * TAU;
    const rr = i % 2 ? r : R;
    pts.push(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  return poly(pts);
}
registerSprite('fx:star5', {
  w: 18,
  h: 18,
  ax: 9,
  ay: 9,
  frames: one,
  paint(ctx) {
    blob(ctx, starPath(6.6, 3), { fill: '#ffd84a', shade: '#e09a1c', light: '#fff3b0', lw: 1.3, so: [0.9, 1.1], lo: [0.7, 0.8] });
    flat(ctx, circle(-1.6, -1.8, 0.9), '#ffffff', false);
  },
});

// ------------------------------------------------------------ fire

/** Flame tongue, anchor at its base. 6 flicker frames. */
registerSprite('fx:flame', {
  w: 26,
  h: 36,
  ax: 13,
  ay: 32,
  frames: { idle: 6 },
  paint(ctx, pose) {
    const a = pose.p * TAU;
    const sway = Math.sin(a) * 3.2;
    const h = 25 + Math.sin(a * 2 + 1) * 2.5;
    // Detached flick above some frames.
    if (pose.f % 3 === 1) flat(ctx, smooth([sway * 0.8, -h - 7, sway + 2, -h - 3, sway * 0.8, -h - 1, sway - 1.5, -h - 3]), FIRE.outer, FIRE.edge, 1.1);
    flat(ctx, flamePath(sway, h, 16), FIRE.outer, FIRE.edge, 1.5);
    flat(ctx, flamePath(sway * 0.85, h * 0.7, 11), FIRE.mid, false);
    ctx.save();
    ctx.translate(0, 0.5);
    flat(ctx, flamePath(sway * 0.6, h * 0.42, 6.5), FIRE.core, false);
    ctx.restore();
  },
});

/** Lumpy fireball lobes in four tones: white-hot, yellow, orange, smoke. */
const BLOB_TONES: [Hex, Hex, Hex][] = [
  // fill, rim, inner
  ['#fff6c8', '#ffd36a', '#ffffff'],
  ['#ffd23f', '#f08a1e', '#fff1a6'],
  ['#ff7a22', '#b8321a', '#ffb347'],
  ['#5d4c48', '#2f2422', '#7a6862'],
];
registerSprite('fx:fireblob', {
  w: 40,
  h: 40,
  ax: 20,
  ay: 20,
  frames: { idle: 8 },
  paint(ctx, pose) {
    // frames 0-3: tones, variant shape A; 4-7: same tones, shape B.
    const tone = BLOB_TONES[pose.f % 4];
    const v = Math.floor(pose.f / 4);
    const p = lobePath(6 + v, 12, 6, v * 3 + 1);
    ctx.fillStyle = tone[0];
    ctx.fill(p);
    ctx.save();
    ctx.clip(p);
    ctx.fillStyle = shade(tone[0], 0.18);
    ctx.fillRect(-20, -20, 40, 40);
    ctx.fillStyle = tone[0];
    ctx.beginPath();
    ctx.ellipse(-2.5, -3, 15, 14, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = tone[2];
    ctx.beginPath();
    ctx.ellipse(-4.5, -5.5, 7.5, 5.5, -0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = tone[1];
    ctx.lineWidth = pose.f % 4 === 3 ? 1.6 : 2;
    ctx.stroke(p);
  },
});

registerSprite('fx:ember', {
  w: 10,
  h: 10,
  ax: 5,
  ay: 5,
  frames: one,
  paint(ctx) {
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 5);
    g.addColorStop(0, 'rgba(255,240,170,1)');
    g.addColorStop(0.35, 'rgba(255,170,60,0.9)');
    g.addColorStop(1, 'rgba(255,110,30,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, TAU);
    ctx.fill();
  },
});

// ------------------------------------------------------------ liquids

registerSprite('fx:bubble', {
  w: 12,
  h: 12,
  ax: 6,
  ay: 6,
  frames: { idle: 2 },
  paint(ctx, pose) {
    const col = pose.f ? '#b6ea6a' : '#8fd84e';
    flat(ctx, circle(0, 0, 3.4), rgba(col, 0.85), '#3f7a2a', 1.1);
    flat(ctx, circle(-1.2, -1.2, 1.1), '#f4ffe0', false);
  },
});

registerSprite('fx:drop', {
  w: 10,
  h: 14,
  ax: 5,
  ay: 7,
  frames: { idle: 2 },
  paint(ctx, pose) {
    const col = pose.f ? '#8fd84e' : '#d23a32';
    const p = new Path2D();
    p.moveTo(0, -5);
    p.bezierCurveTo(1.4, -2.4, 3.2, 0.2, 3.2, 2);
    p.arc(0, 2, 3.2, 0, Math.PI);
    p.bezierCurveTo(-3.2, 0.2, -1.4, -2.4, 0, -5);
    blob(ctx, p, { fill: col, lw: 1, so: [0.7, 0.9], lo: [0.6, 0.6] });
    flat(ctx, ellipse(-1, 1.6, 0.8, 1.2), '#ffffff', false);
  },
});

/** Splat star: 0 venom, 1 snow, 2 tar, 3 blood. */
const SPLAT: [Hex, Hex][] = [
  ['#9ad84a', '#3f7a2a'],
  ['#f4fbff', '#7fb2d8'],
  ['#2a201c', '#0e0907'],
  ['#d23a32', '#7a1a18'],
];
registerSprite('fx:splat', {
  w: 34,
  h: 34,
  ax: 17,
  ay: 17,
  frames: { idle: 4 },
  paint(ctx, pose) {
    const [fill, rim] = SPLAT[pose.f];
    const pts: number[] = [];
    const n = 9;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU + 0.2;
      const r = i % 2 ? 6 + (i % 3) : 11 + ((i * 5) % 4);
      pts.push(Math.cos(a) * r, Math.sin(a) * r);
    }
    blob(ctx, smooth(pts), { fill, ink: rim, lw: 1.4, so: [1.2, 1.4], lo: [1, 1.1], light: tint(fill, 0.5) });
    flat(ctx, ellipse(-3, -3.5, 2.4, 1.6, -0.5), rgba('#ffffff', pose.f === 2 ? 0.55 : 0.8), false);
  },
});

// ------------------------------------------------------------ ice / frost

registerSprite('fx:flake', {
  w: 12,
  h: 12,
  ax: 6,
  ay: 6,
  frames: one,
  paint(ctx) {
    ctx.strokeStyle = '#6fa8d4';
    ctx.lineWidth = 2.4;
    const arms = new Path2D();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI + 0.3;
      arms.moveTo(Math.cos(a) * 4.2, Math.sin(a) * 4.2);
      arms.lineTo(-Math.cos(a) * 4.2, -Math.sin(a) * 4.2);
    }
    ctx.stroke(arms);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.stroke(arms);
  },
});

registerSprite('fx:shard', {
  w: 16,
  h: 16,
  ax: 8,
  ay: 8,
  frames: { idle: 3 },
  paint(ctx, pose) {
    const L = [6.5, 5, 7.2][pose.f];
    const W = [2.4, 2.8, 2][pose.f];
    blob(ctx, poly([-L, 0, -L * 0.2, -W, L, -W * 0.2, L * 0.4, W]), { fill: '#bfeeff', shade: '#7cc0e8', light: '#ffffff', ink: '#2f6e9e', lw: 1.1, so: [0.8, 1], lo: [0.6, 0.7] });
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-L * 0.6, -0.2);
    ctx.lineTo(L * 0.6, -W * 0.3);
    ctx.stroke();
  },
});

// ------------------------------------------------------------ debris

/** 0-1 stone chunks, 2 dirt clod, 3 wood splinter. */
registerSprite('fx:rock', {
  w: 14,
  h: 14,
  ax: 7,
  ay: 7,
  frames: { idle: 4 },
  paint(ctx, pose) {
    if (pose.f === 3) {
      blob(ctx, poly([-5, -1, 4.5, -2.2, 5.5, -0.6, -4.6, 1.6]), { fill: C.woodLight, shade: C.woodShade, lw: 1.1, so: [0.6, 0.8] });
      return;
    }
    const col = pose.f === 2 ? C.dirtShade : C.stone;
    const pts = pose.f === 1 ? [-4, -3, 2, -4, 4.5, 0, 2, 3.5, -3.5, 3] : [-3.5, -3.5, 3.5, -2.5, 4, 2.5, -1, 4, -4.5, 1];
    blob(ctx, smooth(pts), { fill: col, lw: 1.2, so: [1, 1.2], lo: [0.8, 0.9] });
  },
});

/** Armour fragments for the shred status. */
registerSprite('fx:plate', {
  w: 14,
  h: 14,
  ax: 7,
  ay: 7,
  frames: { idle: 2 },
  paint(ctx, pose) {
    const pts = pose.f ? [-4, -3, 3.5, -3.5, 2.5, 3, -3, 2] : [-4.5, -1.5, 1, -4, 4, 1, -1, 3.5];
    blob(ctx, poly(pts), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.1, so: [0.8, 1], lo: [0.6, 0.7] });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(-1.5, -2);
    ctx.lineTo(0.5, 0);
    ctx.lineTo(-0.5, 2);
    ctx.stroke();
  },
});

/** Cracked armour badge shown on shredded enemies. */
registerSprite('fx:cracked', {
  w: 18,
  h: 20,
  ax: 9,
  ay: 10,
  frames: one,
  paint(ctx) {
    const sh = new Path2D();
    sh.moveTo(-6, -6.5);
    sh.lineTo(6, -6.5);
    sh.lineTo(6, -1);
    sh.quadraticCurveTo(5.5, 5, 0, 8);
    sh.quadraticCurveTo(-5.5, 5, -6, -1);
    sh.closePath();
    blob(ctx, sh, { fill: C.steelShade, light: C.steel, lw: 1.3, so: [1, 1.2] });
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0.5, -6.5);
    ctx.lineTo(-1.5, -2.5);
    ctx.lineTo(1.5, 0.5);
    ctx.lineTo(-0.8, 4);
    ctx.lineTo(0, 7.5);
    ctx.stroke();
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(1.5, 0.5);
    ctx.lineTo(4.5, 1.5);
    ctx.stroke();
  },
});

// ------------------------------------------------------------ coins / bones / feathers

registerSprite('fx:coin', {
  w: 16,
  h: 16,
  ax: 8,
  ay: 8,
  frames: { idle: 6 },
  paint(ctx, pose) {
    const sx = Math.max(0.18, Math.abs(Math.cos(pose.p * Math.PI)));
    const edge = ellipse(0.6 * (1 - sx), 0.6, 5.6 * sx + 0.6, 5.6);
    flat(ctx, edge, C.goldShade, INK, 1.2);
    blob(ctx, ellipse(0, 0, 5.4 * sx, 5.4), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.2, so: [0.9, 1.1], lo: [0.7, 0.8] });
    if (sx > 0.45) {
      ctx.strokeStyle = C.goldShade;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.3 * sx, 3.4, 0, 0, TAU);
      ctx.stroke();
      flat(ctx, ellipse(-1.6 * sx, -2, 1 * sx, 1.3), '#ffffff', false);
    }
  },
});

/** 0 long bone, 1 rib, 2 skull. */
registerSprite('fx:bone', {
  w: 20,
  h: 20,
  ax: 10,
  ay: 10,
  frames: { idle: 3 },
  paint(ctx, pose) {
    const bone = '#efe4c8';
    const look = { fill: bone, shade: '#c9b98f', light: '#ffffff', lw: 1.15, so: [0.7, 0.9] as [number, number], lo: [0.5, 0.6] as [number, number] };
    if (pose.f === 0) {
      const p = capsule(-5, 0, 5, 0, 1.3);
      for (const s of [-1, 1]) {
        p.addPath(circle(s * 5.8, -1.3, 1.9));
        p.addPath(circle(s * 5.8, 1.3, 1.9));
      }
      blob(ctx, p, look);
    } else if (pose.f === 1) {
      const p = new Path2D();
      p.arc(0, 5, 7, -Math.PI * 0.85, -Math.PI * 0.15);
      p.arc(0, 5, 4.8, -Math.PI * 0.15, -Math.PI * 0.85, true);
      p.closePath();
      blob(ctx, p, look);
    } else {
      blob(ctx, smooth([-5.5, -1, -4.5, -6, 0, -7.5, 4.5, -6, 5.5, -1, 3.5, 2.5, 3, 5, -3, 5, -3.5, 2.5]), look);
      flat(ctx, ellipse(-2.2, -1.8, 1.6, 1.9), INK, false);
      flat(ctx, ellipse(2.2, -1.8, 1.6, 1.9), INK, false);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      for (const x of [-1.5, 0, 1.5]) {
        ctx.moveTo(x, 2.6);
        ctx.lineTo(x, 4.8);
      }
      ctx.stroke();
    }
  },
});

registerSprite('fx:feather', {
  w: 18,
  h: 10,
  ax: 9,
  ay: 5,
  frames: one,
  paint(ctx) {
    blob(ctx, smooth([-7, 0, -3, -2.8, 4, -2.2, 7.5, 0, 4, 2.4, -3, 2.6]), { fill: '#b07a46', shade: '#7a4e28', light: '#e0b47e', lw: 1, so: [0.6, 0.8], lo: [0.5, 0.5] });
    ctx.strokeStyle = '#f4e6c4';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-8, 0.3);
    ctx.lineTo(6.5, -0.1);
    ctx.stroke();
  },
});

// ------------------------------------------------------------ impacts

/** Melee impact star: spiky white star with a yellow heart. 2 variants. */
registerSprite('fx:impact', {
  w: 40,
  h: 40,
  ax: 20,
  ay: 20,
  frames: { idle: 2 },
  paint(ctx, pose) {
    const n = 8;
    const outer: number[] = [];
    const inner: number[] = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * TAU + pose.f * 0.2;
      const long = i % 2 === 0;
      const jag = long ? (i % 4 === 0 ? 15 : 11.5) : 5.2;
      outer.push(Math.cos(a) * jag, Math.sin(a) * jag);
      inner.push(Math.cos(a) * jag * 0.58, Math.sin(a) * jag * 0.58);
    }
    flat(ctx, poly(outer), '#ffffff', INK, 1.7);
    flat(ctx, poly(inner), '#ffe36a', false);
    flat(ctx, circle(0, 0, 2.6), '#ffffff', false);
  },
});

/** Steel clash burst (brace): crossed white streaks with a blue-steel rim. */
registerSprite('fx:clash', {
  w: 44,
  h: 44,
  ax: 22,
  ay: 22,
  frames: one,
  paint(ctx) {
    const p = new Path2D();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.12;
      const L = i % 2 ? 11 : 19;
      const w = i % 2 ? 2 : 2.9;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      p.moveTo(ca * L, sa * L);
      p.lineTo(ca * 4 - sa * w, sa * 4 + ca * w);
      p.lineTo(0, 0);
      p.lineTo(ca * 4 + sa * w, sa * 4 - ca * w);
      p.closePath();
    }
    flat(ctx, p, '#ffffff', '#3e5f8a', 1.4);
    flat(ctx, circle(0, 0, 5), '#dff2ff', '#3e5f8a', 1.2);
    flat(ctx, circle(0, 0, 2.4), '#ffffff', false);
  },
});

/** Sword crescent, sweeping clockwise, facing right. */
registerSprite('fx:slash', {
  w: 48,
  h: 48,
  ax: 24,
  ay: 24,
  frames: one,
  paint(ctx) {
    // Crescent with pointed tips: outer r19 arc, inner arc through the same tips.
    const p = new Path2D();
    p.arc(0, 0, 19, -1.25, 1.25);
    p.arc(-18.05, 0, 30.05, 0.6435, -0.6435, true);
    p.closePath();
    flat(ctx, p, '#ffffff', INK, 1.5);
    const q = new Path2D();
    q.arc(-4, 0, 19.2, -0.72, 0.72);
    ctx.strokeStyle = '#bfe2ff';
    ctx.lineWidth = 2;
    ctx.stroke(q);
  },
});

// ------------------------------------------------------------ markers & icons

registerSprite('fx:chevron', {
  w: 18,
  h: 14,
  ax: 9,
  ay: 7,
  frames: { idle: 2 },
  paint(ctx, pose) {
    const p = poly([-7, 3.5, 0, -4, 7, 3.5, 7, 6, 0, -1, -7, 6]);
    blob(ctx, p, pose.f ? { fill: '#7fdc6a', shade: '#3f9a3a', light: '#d4ffb8', lw: 1.3 } : { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.3, so: [0.9, 1.1] });
  },
});

registerSprite('fx:cross', {
  w: 14,
  h: 14,
  ax: 7,
  ay: 7,
  frames: one,
  paint(ctx) {
    const u = new Path2D(poly([-1.8, -5, 1.8, -5, 1.8, -1.8, 5, -1.8, 5, 1.8, 1.8, 1.8, 1.8, 5, -1.8, 5, -1.8, 1.8, -5, 1.8, -5, -1.8, -1.8, -1.8]));
    blob(ctx, u, { fill: '#8ee070', shade: '#4a9a3a', light: '#e4ffd0', lw: 1.2, so: [0.8, 1], lo: [0.6, 0.6] });
  },
});

/** Ghostly green skull wisp (necromancy). */
registerSprite('fx:skull', {
  w: 20,
  h: 24,
  ax: 10,
  ay: 12,
  frames: one,
  paint(ctx) {
    flat(ctx, smooth([-6, -2, -5, -8, 0, -9.5, 5, -8, 6, -2, 4, 3, 3, 9, 0, 6.5, -2.5, 10, -3.5, 3]), rgba('#bff5c0', 0.95), '#2f8a4a', 1.3);
    flat(ctx, ellipse(-2.4, -3, 1.8, 2.2), '#1f4a2c', false);
    flat(ctx, ellipse(2.4, -3, 1.8, 2.2), '#1f4a2c', false);
    flat(ctx, ellipse(0, 1, 0.8, 1), '#1f4a2c', false);
    flat(ctx, circle(-3, -6.4, 1), '#ffffff', false);
  },
});

/** Hex sigil: a violet ring with a crooked eye. */
registerSprite('fx:rune', {
  w: 34,
  h: 34,
  ax: 17,
  ay: 17,
  frames: one,
  paint(ctx) {
    const ring = circle(0, 0, 11.5);
    ctx.strokeStyle = '#3a1450';
    ctx.lineWidth = 4.2;
    ctx.stroke(ring);
    ctx.strokeStyle = '#e48af5';
    ctx.lineWidth = 2;
    ctx.stroke(ring);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      flat(ctx, circle(Math.cos(a) * 11.5, Math.sin(a) * 11.5, 1.6), '#ffd6ff', '#3a1450', 0.8);
    }
    // Crooked eye.
    const eyeP = new Path2D();
    eyeP.moveTo(-7, 0.5);
    eyeP.quadraticCurveTo(0, -6.5, 7, -0.5);
    eyeP.quadraticCurveTo(0, 6, -7, 0.5);
    flat(ctx, eyeP, '#f4c6ff', '#3a1450', 1.3);
    flat(ctx, circle(0.5, 0, 2.5), '#7a1f9a', false);
    flat(ctx, circle(-0.3, -0.8, 0.8), '#ffffff', false);
  },
});

/** Red target reticle (marked). */
registerSprite('fx:reticle', {
  w: 34,
  h: 34,
  ax: 17,
  ay: 17,
  frames: one,
  paint(ctx) {
    const r = 11;
    const ring = new Path2D();
    for (let i = 0; i < 4; i++) {
      const a0 = (i / 4) * TAU + 0.28;
      ring.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
      ring.arc(0, 0, r, a0, a0 + TAU / 4 - 0.56);
    }
    const ticks = new Path2D();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      ticks.moveTo(Math.cos(a) * (r + 4), Math.sin(a) * (r + 4));
      ticks.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4));
    }
    for (const [col, lw] of [
      [INK, 4.2],
      ['#ff5a44', 2],
    ] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.stroke(ring);
      ctx.stroke(ticks);
    }
    flat(ctx, circle(0, 0, 1.8), '#ff5a44', INK, 1);
  },
});

/** Ground crack star for slams. */
registerSprite('fx:crack', {
  w: 70,
  h: 34,
  ax: 35,
  ay: 17,
  frames: { idle: 2 },
  paint(ctx, pose) {
    ctx.scale(1, 0.45);
    const p = new Path2D();
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + pose.f * 0.4;
      let x = Math.cos(a) * 4;
      let y = Math.sin(a) * 4;
      p.moveTo(x, y);
      const L = 22 + ((i * 7 + pose.f * 5) % 9);
      for (let s = 1; s <= 3; s++) {
        const aa = a + (s % 2 ? 0.25 : -0.22);
        x += Math.cos(aa) * (L / 3);
        y += Math.sin(aa) * (L / 3);
        p.lineTo(x, y);
      }
    }
    ctx.strokeStyle = 'rgba(70,40,24,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke(p);
    ctx.strokeStyle = 'rgba(30,16,10,0.9)';
    ctx.lineWidth = 1.4;
    ctx.stroke(p);
  },
});

/** Hawk (Pudding): plump brown raptor diving, facing right. 3 wing frames. */
registerSprite('fx:hawk', {
  w: 56,
  h: 44,
  ax: 28,
  ay: 22,
  frames: { idle: 3 },
  paint(ctx, pose) {
    const wing = [-1, 0, 1][pose.f];
    const brown = '#9a6236';
    const dark = '#6a3f20';
    // Far wing.
    ctx.save();
    ctx.translate(-2, -3);
    ctx.rotate(-0.5 + wing * 0.55);
    blob(ctx, smooth([0, 0, -8, -6, -20, -10, -26, -6, -18, -2, -22, 2, -10, 3]), { fill: shade(brown, 0.25), lw: 1.4 });
    ctx.restore();
    // Tail.
    blob(ctx, poly([-10, -1, -22, -5, -23, 1, -21, 5, -10, 3]), { fill: dark, lw: 1.4 });
    // Body.
    blob(ctx, smooth([-12, -1, -4, -7, 7, -6, 12, -1, 8, 5, -2, 6, -10, 3]), { fill: brown, lw: 1.5 });
    blob(ctx, smooth([-6, 3, 3, 1.5, 9, 2, 5, 5.5, -3, 5.8]), { fill: '#f1dfb8', ink: false, so: [0.6, 0.8] });
    // Head.
    blob(ctx, circle(11, -3.5, 5), { fill: brown, lw: 1.5 });
    flat(ctx, poly([14.5, -5, 19.5, -2.5, 15.5, 0.2, 14.8, -1.8]), '#f2c14e', INK, 1.1);
    flat(ctx, poly([17.5, -1.2, 19.5, -2.5, 18.2, 0.8]), '#5a3a12', false);
    flat(ctx, circle(12.3, -4.6, 1.6), '#fff6dc', INK, 0.8);
    flat(ctx, circle(12.8, -4.6, 0.8), INK, false);
    // Fierce brow.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(10, -7.4);
    ctx.lineTo(14.6, -5.8);
    ctx.stroke();
    // Talons forward.
    ctx.strokeStyle = '#e0a43a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(2, 5);
    ctx.lineTo(7, 9);
    ctx.moveTo(-1, 5);
    ctx.lineTo(4, 10);
    ctx.stroke();
    // Near wing.
    ctx.save();
    ctx.translate(0, -4);
    ctx.rotate(-0.65 + wing * 0.6);
    blob(ctx, smooth([0, 0, -6, -8, -18, -15, -27, -14, -21, -8, -25, -4, -14, 0]), { fill: brown, lw: 1.5 });
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-20, -11);
    ctx.moveTo(-8, -2);
    ctx.lineTo(-19, -5);
    ctx.stroke();
    ctx.restore();
  },
});
