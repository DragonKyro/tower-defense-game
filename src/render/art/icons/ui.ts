// Tower family icons (gold medallions), HUD action buttons (medallions) and
// HUD stat glyphs. The stat glyphs (gold, heart, skull, star, lock) are
// badge-less so they sit cleanly beside numbers and on top of other art.

import { at, blob, circle, ellipse, flat, glow, poly, rrect, smooth, type Ctx } from '../kit';
import { C, INK } from '../palette';
import { arrow, castShadow, coin, FIELD, glyph, heartPath, medal, oline, segs, shieldPath, skull, sparkle, starPath } from './medallion';

// ================================================================ families

medal('militia', FIELD.blue, 'gold', (ctx) => {
  // Crossed spears behind the shield.
  for (const d of [-1, 1]) {
    at(ctx, 0, 2, d * 0.62, () => {
      blob(ctx, rrect(-1.3, -11, 2.6, 26, 1.3), { fill: C.woodLight, shade: C.wood, lw: 1.3, so: [0.5, 0.6] });
      blob(ctx, poly([-3, -10.5, 0, -18, 3, -10.5, 0, -9]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3, so: [0.6, 0.6] });
      flat(ctx, poly([-1.2, -10.5, 1.8, -9.4, 0.8, -7.2, -1.8, -8.6]), C.red, INK, 0.8);
    });
  }
  const sh = shieldPath(0, -9, 18, 23);
  castShadow(ctx, sh);
  blob(ctx, sh, { fill: C.cream, shade: C.creamShade, light: '#fffaf0', lw: 1.8, so: [1.8, 2] });
  ctx.save();
  ctx.clip(sh);
  blob(ctx, poly([-10, 3, 0, -4, 10, 3, 10, 9, 0, 2, -10, 9]), { fill: C.blue, shade: C.blueShade, lw: 1.1, so: [0.8, 1] });
  ctx.restore();
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.2;
  ctx.stroke(shieldPath(0, -7.2, 14.4, 19.4));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(sh);
  blob(ctx, starPath(0, -3, 3.2, 1.4), { fill: C.gold, shade: C.goldShade, lw: 0.9, so: [0.4, 0.5] });
});

medal('archer', FIELD.green, 'gold', (ctx) => {
  at(ctx, 0, 0.5, -Math.PI / 4, () => {
    // String drawn back.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.stroke(segs([[-4, -14.5, -8.5, 0, -4, 14.5]]));
    ctx.strokeStyle = '#fff6dc';
    ctx.lineWidth = 0.9;
    ctx.stroke(segs([[-4, -14.5, -8.5, 0, -4, 14.5]]));
    arrow(ctx, -9.5, 0, 16, 0, { fletch: C.red, hl: 6, hw: 3.6, r: 1.2, fl: 6 });
    // Recurve bow limbs.
    const bow = new Path2D();
    bow.moveTo(-5.5, -15.5);
    bow.quadraticCurveTo(-1.5, -14, 0.5, -9);
    bow.quadraticCurveTo(3, -3, 3, 0);
    bow.quadraticCurveTo(3, 3, 0.5, 9);
    bow.quadraticCurveTo(-1.5, 14, -5.5, 15.5);
    oline(ctx, bow, C.wood, 3.6, 1.3);
    ctx.strokeStyle = C.woodLight;
    ctx.lineWidth = 1.1;
    ctx.stroke(segs([[-1, -11, 1.6, -5]]));
    blob(ctx, rrect(1, -3.2, 4, 6.4, 1.5), { fill: C.leather, shade: C.leatherShade, lw: 1.1 });
    flat(ctx, circle(-5.5, -15.5, 1.4), C.gold, INK, 0.8);
    flat(ctx, circle(-5.5, 15.5, 1.4), C.gold, INK, 0.8);
  });
});

medal('mage', FIELD.violet, 'gold', (ctx) => {
  glow(ctx, 0, 0, 16, '#e2d4ff', 0.45);
  const hat = '#3f6fd0';
  const hatD = '#26407e';
  blob(ctx, ellipse(0, 9, 15, 4.6), { fill: hat, shade: hatD, light: '#7aa6e8', lw: 1.6, so: [1, 1.4] });
  const cone = smooth([-9, 9, -9, 9, -5.5, -1, -2, -9, 3, -14.5, 10, -15.5, 10, -15.5, 6, -11, 4.5, -4, 8.5, 9, 8.5, 9]);
  castShadow(ctx, cone);
  blob(ctx, cone, { fill: hat, shade: hatD, light: '#7aa6e8', lw: 1.7, so: [1.8, 1.8] });
  // Gold band and buckle.
  ctx.save();
  ctx.clip(cone);
  flat(ctx, poly([-10, 2.5, 10, 2.5, 10, 7, -10, 7]), C.gold, INK, 1.1);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(cone);
  flat(ctx, rrect(-2, 2, 4, 5.4, 0.8), C.goldShade, INK, 0.9);
  // Stars and moon on the cone.
  blob(ctx, starPath(-1, -4, 3, 1.3), { fill: C.goldLight, shade: C.gold, lw: 0.9, so: [0.4, 0.5] });
  blob(ctx, starPath(4, -11, 1.9, 0.8), { fill: C.goldLight, shade: C.gold, lw: 0.8, so: [0.3, 0.4] });
  sparkle(ctx, -12, -8, 2.6);
  sparkle(ctx, 13, -3, 2);
});

medal('artillery', FIELD.ember, 'gold', (ctx) => {
  // Smoke puff at the muzzle.
  for (const [x, y, r] of [[10, -11, 4.2], [14, -6, 3], [6, -14, 2.8]] as [number, number, number][]) {
    blob(ctx, circle(x, y, r), { fill: '#f4ead8', shade: '#c8b8a0', lw: 1.2, so: [0.8, 1] });
  }
  at(ctx, -1.5, 3, -0.6, () => {
    const barrel = poly([-9, -5.8, 9, -4.2, 9, 4.2, -9, 5.8]);
    castShadow(ctx, barrel);
    blob(ctx, barrel, { fill: '#4e4a58', shade: '#26242e', light: '#8a8898', lw: 1.7, so: [1.4, 1.6] });
    blob(ctx, rrect(8, -5.6, 4.2, 11.2, 1.6), { fill: '#5a5666', shade: '#26242e', light: '#8a8898', lw: 1.5, so: [0.8, 1] });
    flat(ctx, ellipse(12.2, 0, 1.4, 3.4), '#140e14', INK, 0.8);
    blob(ctx, rrect(-4, -5.6, 2.6, 11.2, 1), { fill: C.gold, shade: C.goldShade, lw: 1.1, so: [0.5, 0.6] });
    blob(ctx, circle(-10.5, 0, 3.3), { fill: '#4e4a58', shade: '#26242e', lw: 1.4, so: [0.7, 0.8] });
    flat(ctx, ellipse(1, -3, 6, 1, 0.05), '#b8b8c8', false);
  });
  // Wheel.
  const wx = -3;
  const wy = 9;
  blob(ctx, circle(wx, wy, 6.6), { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.6, so: [1, 1.2] });
  flat(ctx, circle(wx, wy, 4.4), '#5a3418', INK, 1);
  ctx.strokeStyle = C.woodLight;
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI + 0.3;
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(a) * 4.4, wy + Math.sin(a) * 4.4);
    ctx.lineTo(wx - Math.cos(a) * 4.4, wy - Math.sin(a) * 4.4);
    ctx.stroke();
  }
  flat(ctx, circle(wx, wy, 1.7), C.iron, INK, 0.9);
});

// ================================================================ HUD buttons

/** Bold cream-gold button symbol with an ink outline and a cast shadow. */
function buttonGlyph(ctx: Ctx, p: Path2D): void {
  castShadow(ctx, p, 1, 1.8, 0.45);
  const g = ctx.createLinearGradient(0, -12, 0, 12);
  g.addColorStop(0, '#fffbe8');
  g.addColorStop(0.5, '#f8e6a8');
  g.addColorStop(1, '#e6b850');
  ctx.fillStyle = g;
  ctx.fill(p);
  ctx.save();
  ctx.clip(p);
  const q = new Path2D();
  q.rect(-40, -40, 80, 80);
  q.addPath(p, new DOMMatrix().translate(-1.6, -1.9));
  ctx.fillStyle = 'rgba(160,80,20,0.4)';
  ctx.fill(q, 'evenodd');
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke(p);
}

medal('play', FIELD.navy, 'gold', (ctx) => buttonGlyph(ctx, poly([-6, -11, 11, 0, -6, 11])));

medal('pause', FIELD.navy, 'gold', (ctx) => {
  const p = new Path2D();
  p.addPath(rrect(-9, -10.5, 6.4, 21, 1.6));
  p.addPath(rrect(2.6, -10.5, 6.4, 21, 1.6));
  buttonGlyph(ctx, p);
});

medal('speed', FIELD.navy, 'gold', (ctx) => {
  const p = new Path2D();
  p.addPath(poly([-13, -10, 0, 0, -13, 10]));
  p.addPath(poly([-0.5, -10, 12.5, 0, -0.5, 10]));
  buttonGlyph(ctx, p);
});

// Call the next wave: a gold-banded war horn blaring.
medal('wave', FIELD.crimson, 'gold', (ctx) => {
  // Sound burst from the bell.
  ctx.strokeStyle = 'rgba(255,240,190,0.9)';
  ctx.lineWidth = 1.6;
  for (const r of [7.5, 11.5]) {
    ctx.beginPath();
    ctx.arc(6, -2.5, r, -0.95 - 0.7, -0.95 + 0.7);
    ctx.stroke();
  }
  // Horn body sampled along a curve, widening toward the bell.
  const P0 = [-15, 5];
  const P1 = [-4.5, 17];
  const P2 = [6, -2.5];
  const L: number[] = [];
  const R: number[] = [];
  const N = 10;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = (1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0];
    const y = (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1];
    const dx = 2 * (1 - t) * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]);
    const dy = 2 * (1 - t) * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]);
    const d = Math.hypot(dx, dy);
    const r = 1.6 + 5.6 * t * t;
    L.push(x - (dy / d) * r, y + (dx / d) * r);
    R.unshift(x + (dy / d) * r, y - (dx / d) * r);
  }
  const body = poly([...L, ...R]);
  castShadow(ctx, body);
  blob(ctx, body, { fill: '#f6ead0', shade: '#cbb48c', light: '#fffaf0', lw: 1.7, so: [1.4, 1.6] });
  // Gold bands.
  ctx.save();
  ctx.clip(body);
  for (const [x, y, a] of [[-9, 10, 0.95], [0, 9.6, -0.25], [4.2, 3.6, -0.6]] as [number, number, number][]) {
    at(ctx, x, y, a, () => flat(ctx, rrect(-1.3, -10, 2.6, 20, 0.6), C.gold, INK, 0.9));
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(body);
  // Bell mouth, square to the horn's tangent.
  const ta = Math.atan2(P2[1] - P1[1], P2[0] - P1[0]);
  blob(ctx, ellipse(P2[0], P2[1], 8.4, 3.2, ta + Math.PI / 2), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.5, so: [0.6, 0.6] });
  flat(ctx, ellipse(P2[0] + Math.cos(ta) * 0.6, P2[1] + Math.sin(ta) * 0.6, 6, 1.9, ta + Math.PI / 2), '#5a2a14', false);
  // Mouthpiece.
  blob(ctx, rrect(-17.5, 2.6, 4, 4.2, 1.2), { fill: C.gold, shade: C.goldShade, lw: 1.2, so: [0.5, 0.6] });
  // Strap.
  const strap = new Path2D();
  strap.moveTo(-10, 10.5);
  strap.quadraticCurveTo(-6, 17.5, 1, 10);
  oline(ctx, strap, C.leather, 1.6, 1);
}, { clip: true });

// Sell: a fat coin purse with coins spilling out.
medal('sell', FIELD.forest, 'gold', (ctx) => {
  const sack = smooth([-4, -7, -10, -1, -12, 7, -8, 13, 0, 14.5, 8, 13, 12, 7, 10, -1, 4, -7]);
  castShadow(ctx, sack);
  blob(ctx, sack, { fill: '#c89a5e', shade: '#8a6234', light: '#e8c48a', lw: 1.7, so: [1.8, 2] });
  // Neck + tied top.
  blob(ctx, smooth([-4, -6.5, -6.5, -12, -2, -10, 0, -13.5, 2, -10, 6.5, -12, 4, -6.5]), { fill: '#c89a5e', shade: '#8a6234', lw: 1.5, so: [0.8, 0.8] });
  oline(ctx, segs([[-5, -6.5, 5, -6.5]]), C.red, 1.8, 1);
  // Coin emblem on the sack.
  coin(ctx, 0, 4, 5.2, 1.3);
  // Spilled coins.
  coin(ctx, 12, 12, 3.6, 1.1);
  coin(ctx, -12.5, 12.5, 3.2, 1.1);
  sparkle(ctx, 10, -8, 2.6);
}, { clip: true });

// Rally point: a pennant planted in the ground.
medal('rally', FIELD.parch, 'gold', (ctx) => {
  blob(ctx, ellipse(-3, 13, 9, 3), { fill: '#8a6a3e', shade: '#5e4224', lw: 1.3, so: [0.6, 0.8] });
  flat(ctx, poly([-8, 12, -7, 9, -6, 12]), '#6aaa4a', INK, 0.7);
  flat(ctx, poly([1, 12.4, 2.2, 9.4, 3, 12.6]), '#6aaa4a', INK, 0.7);
  const flag = smooth([-3, -14, -3, -14, 4, -12, 10, -14.5, 15, -11, 15, -11, 11, -7.5, 15, -3, 15, -3, 9, -5.5, 3, -3.5, -3, -5.5, -3, -5.5]);
  castShadow(ctx, flag);
  blob(ctx, flag, { fill: C.blue, shade: C.blueShade, light: '#7aa6e8', lw: 1.6, so: [1.4, 1.4] });
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 1.3;
  ctx.stroke(segs([[-2, -7.2, 3, -5.3, 9, -7.3, 12.5, -5.5]]));
  blob(ctx, starPath(4, -9.5, 2.8, 1.2), { fill: C.gold, shade: C.goldShade, lw: 0.9, so: [0.4, 0.5] });
  blob(ctx, rrect(-4.6, -15, 2.6, 29, 1.3), { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.4, so: [0.6, 0.6] });
  blob(ctx, circle(-3.3, -16, 2.2), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.2, so: [0.5, 0.6] });
});

// ================================================================ HUD glyphs

glyph('gold', (ctx) => {
  ctx.fillStyle = 'rgba(28,14,8,0.3)';
  ctx.fill(ellipse(1, 18, 15, 4));
  coin(ctx, 0, -1, 16.5, 2.1);
  sparkle(ctx, -10, -11, 3.6);
});

glyph('heart', (ctx) => {
  const h = heartPath(0, -1, 18);
  castShadow(ctx, h, 1, 2, 0.35);
  blob(ctx, h, { fill: '#e8443c', shade: '#a82430', light: '#ff8a78', lw: 2.2, so: [3, 3.4], lo: [2, 2.2] });
  flat(ctx, ellipse(-8.5, -10, 4.2, 2.6, -0.6), '#ffe0d8', false);
  flat(ctx, circle(-3.4, -12.6, 1.3), '#ffffff', false);
});

glyph('skull', (ctx) => {
  ctx.fillStyle = 'rgba(28,14,8,0.3)';
  ctx.fill(ellipse(1, 20, 13, 3.4));
  skull(ctx, 0, 1.5, 1.55, '#f3e8cc', 2.2);
});

glyph('star', (ctx) => {
  const s = starPath(0, 2, 21, 9.6);
  castShadow(ctx, s, 1, 2, 0.35);
  blob(ctx, s, { fill: '#ffd23a', shade: '#e0901e', light: '#fff4b0', lw: 2.2, so: [2.6, 3], lo: [1.8, 2] });
  flat(ctx, starPath(-1, 0.5, 9, 4.2), 'rgba(255,248,210,0.55)', false);
  flat(ctx, ellipse(-5, -4, 2.4, 1.3, -0.6), '#ffffff', false);
});

glyph('lock', (ctx) => {
  // Shackle.
  const sh = new Path2D();
  sh.moveTo(-8, -1);
  sh.lineTo(-8, -8);
  sh.arc(0, -8, 8, Math.PI, 0);
  sh.lineTo(8, -1);
  oline(ctx, sh, C.steel, 4.2, 1.6);
  ctx.strokeStyle = C.steelLight;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -8, 8.4, Math.PI * 1.1, Math.PI * 1.45);
  ctx.stroke();
  // Body.
  const body = rrect(-13, -3, 26, 21, 4.5);
  castShadow(ctx, body, 1, 2, 0.35);
  blob(ctx, body, { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 2.2, so: [2.4, 2.6], lo: [1.6, 1.8] });
  ctx.strokeStyle = C.goldShade;
  ctx.lineWidth = 1;
  ctx.stroke(segs([[-10, 1, 10, 1], [-10, 14.5, 10, 14.5]]));
  // Keyhole.
  flat(ctx, circle(0, 5.6, 3), '#3a2214', INK, 1);
  flat(ctx, poly([-1.6, 6.5, 1.6, 6.5, 2.4, 12.5, -2.4, 12.5]), '#3a2214', INK, 1);
  flat(ctx, circle(0, 5.6, 2.1), '#3a2214', false);
  flat(ctx, circle(-8.5, 0.8, 1.2), '#ffffff', false);
});

