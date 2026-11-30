// Tower ability icons (`icon:<ability id>`), bronze-rimmed medallions. The
// field colour follows the specialisation: archers green / earth / teal,
// militia blue / crimson / steel / forest, mage violet / frost / necro,
// artillery ember / amber / storm / char.

import { at, blob, circle, ellipse, flat, glow, poly, rrect, smooth } from '../kit';
import { C, INK, shade } from '../palette';
import { arrow, boltPath, castShadow, dropPath, FIELD, flame, heartPath, leaf, medal, oline, segs, shieldPath, snowflakePath, sparkle, starPath, sword } from './medallion';

const BLOOD = '#d8302a';

// ================================================================ archers

// Longbow Lookout: a bullseye with an arrow buried in the gold.
medal('deadeye', FIELD.green, 'bronze', (ctx) => {
  const cx = -2;
  const cy = 2.5;
  castShadow(ctx, circle(cx, cy, 12));
  blob(ctx, circle(cx, cy, 12), { fill: C.cream, shade: C.creamShade, lw: 1.7 });
  flat(ctx, circle(cx, cy, 9), C.red, INK, 1.1);
  flat(ctx, circle(cx, cy, 6), C.cream, INK, 1);
  flat(ctx, circle(cx, cy, 3.1), C.gold, INK, 1);
  // Impact cracks.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.stroke(segs([[cx - 1, cy + 1, cx - 4.5, cy + 4], [cx + 0.5, cy + 2, cx + 1.5, cy + 6]]));
  arrow(ctx, 15.5, -14.5, cx + 0.5, cy - 0.5, { fletch: C.gold, hl: 5, hw: 3.2, r: 1.3 });
});

// Marked Prey: a red hunter's reticle with a glowing mark.
medal('marked', FIELD.green, 'bronze', (ctx) => {
  const red = '#ee4430';
  glow(ctx, 0, 0, 11, '#ff5a3a', 0.45);
  const ring = circle(0, 0, 9.5);
  castShadow(ctx, ring);
  oline(ctx, ring, red, 3, 1.3);
  const ticks = segs([[0, -15, 0, -5.5], [0, 15, 0, 5.5], [-15, 0, -5.5, 0], [15, 0, 5.5, 0]]);
  oline(ctx, ticks, red, 3, 1.3);
  blob(ctx, poly([0, -4.2, 3.4, 0, 0, 4.2, -3.4, 0]), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.3, so: [0.8, 0.9] });
  flat(ctx, circle(-0.8, -1, 0.8), '#ffffff', false);
});

// Arrow Storm: a volley raining down.
medal('storm', FIELD.green, 'bronze', (ctx) => {
  ctx.strokeStyle = 'rgba(255,250,220,0.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke(segs([[-13, -6, -10, 3], [3, -14, 5.5, -6], [12, -2, 14, 4]]));
  const arrows: [number, number][] = [
    [-8, -15],
    [1, -10],
    [9.5, -16],
  ];
  for (const [x, y] of arrows) arrow(ctx, x - 3.5, y, x + 2.2, y + 23, { fletch: C.cream, hl: 5.5, hw: 3.2, r: 1.1, fl: 5.5 });
  // Little puffs where they land.
  ctx.fillStyle = 'rgba(255,246,220,0.75)';
  for (const [x, y] of arrows) ctx.fill(ellipse(x + 2.4, y + 23.5, 2.6, 1));
});

// Barbed Arrows: a cruel serrated arrowhead dripping blood.
medal('barbed', FIELD.green, 'bronze', (ctx) => {
  at(ctx, -2.5, 2.5, -Math.PI / 4, () => {
    blob(ctx, rrect(-17, -1.7, 18, 3.4, 1.5), { fill: C.woodLight, shade: C.wood, lw: 1.4, so: [0.4, 0.8] });
    // Binding.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.stroke(segs([[-1.6, -1.7, -2.6, 1.7], [-3.4, -1.7, -4.4, 1.7]]));
    const head = poly([13, 0, 6, -3.2, 5.6, -5.4, 2.4, -3.8, -3.5, -9, 0.2, -2, 0.2, 2, -3.5, 9, 2.4, 3.8, 5.6, 5.4, 6, 3.2]);
    castShadow(ctx, head, 1, 1.6);
    blob(ctx, head, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.5, so: [1, 1.2] });
    // Blood on the tip.
    flat(ctx, poly([13, 0, 8.5, -1.8, 9.3, 0, 8.5, 1.8]), BLOOD, false);
  }, 1.22);
  blob(ctx, dropPath(9, 11, 2.6), { fill: BLOOD, shade: '#8e1a18', lw: 1.2, so: [0.8, 0.8] });
  flat(ctx, circle(8.2, 10.6, 0.8), '#ffb0a0', false);
  blob(ctx, dropPath(2.5, 14, 1.7), { fill: BLOOD, shade: '#8e1a18', lw: 1.1, so: [0.6, 0.6] });
});

// Entangle: grasping thorny vines erupting from the ground.
medal('entangle', FIELD.earth, 'bronze', (ctx) => {
  const vine = '#5cae3c';
  blob(ctx, smooth([-14, 16, -11, 10, -3, 9, 5, 9.5, 12, 10.5, 14, 16]), { fill: '#6a4022', shade: '#422610', light: '#8a5a30', lw: 1.4 });
  const vc = new Path2D();
  vc.moveTo(-1, 11);
  vc.bezierCurveTo(-7, 3, 5, -2, 0, -9);
  vc.bezierCurveTo(-3, -14, 4, -17, 7, -13);
  vc.bezierCurveTo(9, -10, 5, -8, 4.4, -11);
  const vl = new Path2D();
  vl.moveTo(-6, 11);
  vl.bezierCurveTo(-9, 7, -15, 5, -13, -1);
  vl.bezierCurveTo(-12, -5, -7.5, -4, -8.5, -1);
  const vr = new Path2D();
  vr.moveTo(5, 11);
  vr.bezierCurveTo(8, 7, 14, 7, 13.5, 1);
  vr.bezierCurveTo(13, -2.5, 9, -1.5, 10, 1);
  at(ctx, 1.2, 1.6, 0, () => {
    for (const v of [vc, vl, vr]) oline(ctx, v, 'rgba(30,12,4,0.35)', 5.6, 0, false);
  });
  oline(ctx, vl, shade(vine, 0.15), 3.2, 1.2);
  oline(ctx, vr, shade(vine, 0.15), 3.2, 1.2);
  oline(ctx, vc, vine, 4.4, 1.3);
  ctx.strokeStyle = '#b6ea80';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-2.6, 7);
  ctx.bezierCurveTo(-5.5, 2, 3, -2, -0.6, -8);
  ctx.stroke();
  const thorns: [number, number, number][] = [
    [-3.2, 3.5, Math.PI * 1.05],
    [2.2, -3.5, -0.25],
    [-12.2, 3.5, Math.PI * 1.15],
    [12.6, 5.5, -0.1],
    [-1.4, -12, Math.PI * 1.25],
  ];
  for (const [x, y, a] of thorns) at(ctx, x, y, a, () => flat(ctx, poly([0, -1.5, 3.8, 0, 0, 1.5]), '#f4e4b0', INK, 0.9));
  leaf(ctx, 1.5, 0, 7.5, -0.35, C.leafLight);
  leaf(ctx, -10, 7.5, 6, Math.PI * 0.9, C.leafLight);
  leaf(ctx, 10, 8, 6, -0.3, C.leaf);
});

// Thorn Venom: a fat glowing poison drop on a thorn.
medal('venom', FIELD.venom, 'bronze', (ctx) => {
  glow(ctx, 1, 4, 13, '#7ee08a', 0.4);
  // Thorny twig across the top.
  const twig = new Path2D();
  twig.moveTo(-15, -9);
  twig.quadraticCurveTo(-2, -14, 14, -8);
  oline(ctx, twig, '#8a5a34', 2.6, 1.2);
  for (const [x, y, a] of [[-8, -11, -1.9], [7, -10.6, -1.2]] as [number, number, number][]) {
    at(ctx, x, y, a, () => flat(ctx, poly([0, -1.4, 3.6, 0, 0, 1.4]), '#d8b884', INK, 0.9));
  }
  at(ctx, 0.5, -11.4, Math.PI / 2, () => flat(ctx, poly([0, -1.7, 4.6, 0, 0, 1.7]), '#d8b884', INK, 1));
  const d = dropPath(1, 6, 7.6);
  castShadow(ctx, d);
  blob(ctx, d, { fill: '#7ee08a', shade: '#2f9a48', light: '#d8ffc0', lw: 1.7, so: [2, 2.4], lo: [1.4, 1.6] });
  // Little skull-ish highlight and bubbles.
  flat(ctx, ellipse(-2.2, 3, 1.6, 2.8, 0.4), '#f4ffe8', false);
  flat(ctx, circle(-1.6, 8.2, 0.9), '#f4ffe8', false);
  blob(ctx, circle(10.5, 11, 2), { fill: '#7ee08a', shade: '#2f9a48', lw: 1, so: [0.6, 0.6] });
  blob(ctx, circle(-8.5, 12.5, 1.4), { fill: '#7ee08a', shade: '#2f9a48', lw: 0.9, so: [0.5, 0.5] });
});

// Impaling Bolts: a ballista bolt punched clean through a plank.
medal('impale', FIELD.teal, 'bronze', (ctx) => {
  const a = -0.42;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const P = (t: number): [number, number] => [-2 + dx * t, 2 + dy * t];
  // Tail half (behind the plank).
  const [tx, ty] = P(-17);
  const [mx, my] = P(-1);
  arrow(ctx, tx, ty, mx, my, { fletch: '#d8d0c0', r: 1.8, hl: 0.01, hw: 0.01, fl: 7 });
  // Plank.
  at(ctx, -2, 2, 0.15, () => {
    const plank = rrect(-3.4, -12, 6.8, 24, 1.5);
    castShadow(ctx, plank);
    blob(ctx, plank, { fill: C.woodLight, shade: C.wood, lw: 1.5, so: [1, 1] });
    ctx.strokeStyle = C.woodShade;
    ctx.lineWidth = 0.8;
    ctx.stroke(segs([[-1, -10, -1.5, -4], [1.2, 5, 0.8, 10]]));
    flat(ctx, circle(0.4, -0.2, 2.4), '#3a2214', INK, 0.8);
  });
  // Splinters at the exit.
  ctx.fillStyle = C.woodLight;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  for (const sp of [poly([2, -2, 6.5, -6, 3, -0.5]), poly([2.4, 2.4, 7, 4.2, 2.4, 0.6])]) {
    ctx.fill(sp);
    ctx.stroke(sp);
  }
  // Head half, in front.
  const [hx, hy] = P(1.8);
  const [px, py] = P(17.5);
  arrow(ctx, hx, hy, px, py, { r: 1.8, hl: 7.5, hw: 4.6, fl: 0 });
  // Speed lines.
  ctx.strokeStyle = 'rgba(240,255,255,0.6)';
  ctx.lineWidth = 1.1;
  ctx.stroke(segs([[-15, 6, -9, 3.5], [-13, 12, -8, 9.6]]));
});

// Skyhook Harpoon: a barbed harpoon trailing its rope, aimed skyward.
medal('harpoon', FIELD.sky, 'bronze', (ctx) => {
  const rope = new Path2D();
  rope.moveTo(-8, 8);
  rope.bezierCurveTo(-14, 10, -16, 3, -12, 1);
  rope.bezierCurveTo(-8, -1, -6, 8, -12, 12);
  rope.bezierCurveTo(-14, 13.5, -10, 16, -5, 14.5);
  oline(ctx, rope, C.cream, 1.6, 1);
  at(ctx, -8, 8, -Math.PI / 4, () => {
    blob(ctx, rrect(-2, -1.6, 18, 3.2, 1.5), { fill: C.wood, shade: C.woodShade, lw: 1.4, so: [0.4, 0.8] });
    blob(ctx, rrect(-2.5, -2.2, 4, 4.4, 1), { fill: C.iron, shade: C.ironShade, lw: 1.1 });
    // Harpoon head: long point with one big hooked barb each side.
    const head = poly([28, 0, 20, -2.6, 18, -7.5, 15, -2, 14, -2, 14, 2, 15, 2, 18, 7.5, 20, 2.6]);
    castShadow(ctx, head, 1, 1.4);
    blob(ctx, head, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.5, so: [0.9, 1] });
    blob(ctx, rrect(12.5, -2.4, 3.2, 4.8, 1), { fill: C.bronze, shade: C.bronzeShade, lw: 1 });
  });
  sparkle(ctx, 12, -12, 3.2);
});

// ================================================================ militia

// Shield Slam (Bastion): a tower shield crashing down with a shockwave.
medal('slam', FIELD.blue, 'bronze', (ctx) => {
  glow(ctx, 0, 10, 14, '#ffd36a', 0.6);
  blob(ctx, starPath(0, 10, 14, 6.5, 9, -Math.PI / 2 + 0.2), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.3, so: [1, 1] });
  flat(ctx, starPath(0, 10, 8, 4.5, 9, -Math.PI / 2), '#fff2b0', false);
  ctx.strokeStyle = 'rgba(255,248,220,0.85)';
  ctx.lineWidth = 1.4;
  ctx.stroke(segs([[-15, 8, -11.5, 9.5], [15, 8, 11.5, 9.5], [-14, 3, -11, 5.5], [14, 3, 11, 5.5]]));
  const sh = new Path2D();
  sh.moveTo(-8, -12);
  sh.quadraticCurveTo(0, -15.5, 8, -12);
  sh.lineTo(8, 4);
  sh.quadraticCurveTo(8, 9, 0, 11);
  sh.quadraticCurveTo(-8, 9, -8, 4);
  sh.closePath();
  castShadow(ctx, sh);
  blob(ctx, sh, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.7, so: [2, 2.2] });
  // Blue face with a gold rim.
  const face = new Path2D();
  face.moveTo(-5.6, -10.4);
  face.quadraticCurveTo(0, -12.8, 5.6, -10.4);
  face.lineTo(5.6, 3.4);
  face.quadraticCurveTo(5.6, 7, 0, 8.4);
  face.quadraticCurveTo(-5.6, 7, -5.6, 3.4);
  face.closePath();
  blob(ctx, face, { fill: C.blue, shade: C.blueShade, lw: 1, so: [1.2, 1.4] });
  blob(ctx, circle(0, -1.5, 2.6), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1, so: [0.7, 0.8] });
  // Stun stars.
  for (const [x, y, r] of [[-12, -7, 2.8], [12.5, -9, 2.4]] as [number, number, number][]) {
    blob(ctx, starPath(x, y, r, r * 0.45), { fill: C.goldLight, shade: C.gold, lw: 0.9, so: [0.4, 0.5] });
  }
}, { clip: true });

// Iron Oath: a heart bound with an iron band.
medal('oath', FIELD.blue, 'bronze', (ctx) => {
  const h = heartPath(0, 0, 13);
  castShadow(ctx, h);
  blob(ctx, h, { fill: '#e2443c', shade: '#a12828', light: '#ff8a78', lw: 1.8, so: [2.2, 2.4], lo: [1.6, 1.8] });
  ctx.save();
  ctx.clip(h);
  const band = rrect(-16, -3.2, 32, 7, 1);
  blob(ctx, band, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3, so: [1, 1.4] });
  for (const x of [-8, 0, 8]) {
    flat(ctx, circle(x, 0.3, 1.3), C.iron, INK, 0.7);
    flat(ctx, circle(x - 0.4, -0.2, 0.45), C.steelLight, false);
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke(h);
  flat(ctx, ellipse(-6, -7, 2.4, 1.5, -0.6), '#ffd8cc', false);
});

// Riposte: a fencer's rapier with a counter-strike swoosh.
medal('riposte', FIELD.crimson, 'bronze', (ctx) => {
  const sw = new Path2D();
  sw.arc(0, 0, 13, Math.PI * 0.62, Math.PI * 1.32);
  sw.arc(0, 0, 9.5, Math.PI * 1.25, Math.PI * 0.68, true);
  sw.closePath();
  blob(ctx, sw, { fill: C.cream, shade: C.creamShade, lw: 1.3, so: [0.8, 0.8] });
  // Arrow head on the swoosh end.
  const a = Math.PI * 1.32;
  const ex = Math.cos(a) * 11.2;
  const ey = Math.sin(a) * 11.2;
  at(ctx, ex, ey, a + Math.PI / 2, () => blob(ctx, poly([-1, -4.2, 5.2, 0, -1, 4.2]), { fill: C.cream, shade: C.creamShade, lw: 1.3, so: [0.6, 0.6] }));
  // Rapier: long thin blade, swept gold hilt.
  at(ctx, -6, 9, 0.75, () => {
    blob(ctx, poly([-1.3, 0, -0.6, -24, 0, -26, 0.6, -24, 1.3, 0]), { fill: C.steelLight, shade: C.steelShade, lw: 1.2, so: [0.6, 0.4] });
    const guard = new Path2D();
    guard.moveTo(-5, -0.5);
    guard.bezierCurveTo(-5, 5, 5, 5, 5, -0.5);
    oline(ctx, guard, C.gold, 1.6, 1);
    blob(ctx, rrect(-6, -1.6, 12, 2.6, 1.3), { fill: C.gold, shade: C.goldShade, lw: 1.1, so: [0.5, 0.6] });
    blob(ctx, rrect(-1.2, 1, 2.4, 5.6, 1), { fill: C.leather, shade: C.leatherShade, lw: 1 });
    blob(ctx, circle(0, 7.4, 1.8), { fill: C.gold, shade: C.goldShade, lw: 1 });
  });
  sparkle(ctx, 9.5, -10.5, 3.4);
});

// Whirling Steel: a sword in the middle of a spin.
medal('whirl', FIELD.crimson, 'bronze', (ctx) => {
  for (const off of [0, Math.PI]) {
    const sw = new Path2D();
    sw.arc(0, 0, 14.5, off + 0.15, off + 2.3);
    sw.arc(0, 0, 10.5, off + 2.0, off + 0.45, true);
    sw.closePath();
    blob(ctx, sw, { fill: C.cream, shade: C.creamShade, lw: 1.2, so: [0.8, 0.8] });
  }
  ctx.strokeStyle = 'rgba(255,246,220,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0.5, 2.2);
  ctx.moveTo(-8 * Math.cos(0.5), -8 * Math.sin(0.5));
  ctx.arc(0, 0, 8, Math.PI + 0.5, Math.PI + 2.2);
  ctx.stroke();
  sword(ctx, -3.5, 5, 18, 0.78, { w: 2.5, lw: 1.5 });
});

// Brace for Impact: a planted halberd meeting a charge.
medal('brace', FIELD.steel, 'bronze', (ctx) => {
  blob(ctx, starPath(9, -9, 8.5, 3.8, 7, 0.2), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.2, so: [0.8, 0.8] });
  flat(ctx, starPath(9, -9, 4, 2, 7, 0.2), '#fff6c8', false);
  at(ctx, -11, 11, -Math.PI / 4, () => {
    blob(ctx, rrect(-1.8, -1.8, 26, 3.6, 1.6), { fill: C.wood, shade: C.woodShade, lw: 1.4, so: [0.4, 0.8] });
    // Spike.
    blob(ctx, poly([22, -1.8, 31, 0, 22, 1.8]), { fill: C.steel, shade: C.steelShade, lw: 1.3, so: [0.5, 0.6] });
    // Axe blade (big crescent on one side) and back hook.
    const blade = smooth([13, -1.8, 13, -1.8, 12, -6, 14, -11, 17, -13, 17, -13, 20, -9, 21, -5, 21, -1.8, 21, -1.8]);
    castShadow(ctx, blade, 1, 1.4);
    blob(ctx, blade, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.5, so: [1, 1.2] });
    blob(ctx, poly([15, 1.8, 17, 7, 19, 1.8]), { fill: C.steelShade, shade: C.ironShade, lw: 1.2, so: [0.4, 0.4] });
    blob(ctx, rrect(12, -2.4, 9.5, 4.8, 1.2), { fill: C.gold, shade: C.goldShade, lw: 1.1, so: [0.5, 0.6] });
  });
  ctx.strokeStyle = 'rgba(255,250,230,0.7)';
  ctx.lineWidth = 1.2;
  ctx.stroke(segs([[3, -14, 5.5, -11.5], [13, 1.5, 15.5, 0]]));
});

// Hold the Line: three shields locked under a row of pike points.
medal('line', FIELD.steel, 'bronze', (ctx) => {
  for (const x of [-9, 0, 9]) {
    blob(ctx, rrect(x - 0.9, -10, 1.8, 14, 0.8), { fill: C.wood, shade: C.woodShade, lw: 1 });
    blob(ctx, poly([x - 2.6, -9, x, -16, x + 2.6, -9]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2, so: [0.5, 0.6] });
  }
  // Ground line.
  flat(ctx, rrect(-15, 11.5, 30, 2.4, 1.2), 'rgba(20,10,20,0.35)', false);
  for (const [x, back] of [[-9.5, true], [9.5, true], [0, false]] as [number, boolean][]) {
    const s = shieldPath(x, -6, 11, 18);
    castShadow(ctx, s, 1, 1.2, 0.3);
    blob(ctx, s, { fill: back ? C.blueShade : C.blue, shade: back ? shade(C.blueShade, 0.3) : C.blueShade, lw: 1.5, so: [1.4, 1.6] });
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.3;
    ctx.stroke(shieldPath(x, -4.4, 7.6, 14.2));
    blob(ctx, circle(x, 1, 1.8), { fill: C.gold, shade: C.goldShade, lw: 0.9, so: [0.5, 0.5] });
  }
});

// Gore Charge: a war-boar head, tusks first.
medal('gore', FIELD.forest, 'bronze', (ctx) => {
  ctx.strokeStyle = 'rgba(255,248,224,0.7)';
  ctx.lineWidth = 1.6;
  ctx.stroke(segs([[-17, -3, -12, -3], [-17, 3, -11, 3], [-16, 9, -11, 8]]));
  at(ctx, -2, 0, 0, () => {
    blob(ctx, poly([-10, -6, -9, -13, -6, -8, -4, -14.5, -1, -9, 2, -13.5, 3, -7]), { fill: '#4e2e1a', shade: '#2e1a0e', lw: 1.3, so: [0.6, 0.6] });
    const head = smooth([-11, -4, -6, -10, 3, -10, 9, -6, 14, -1, 15, 4, 12, 8, 4, 10, -4, 10, -10, 6]);
    castShadow(ctx, head);
    blob(ctx, head, { fill: '#8a5636', shade: '#5a3420', light: '#b47a50', lw: 1.7, so: [2, 2.4] });
    blob(ctx, smooth([-4, -8, -9, -15, -1, -10]), { fill: '#7a4a2c', shade: '#4e2c18', lw: 1.3 });
    flat(ctx, smooth([-4, -9, -7, -13, -2.6, -10]), '#d48a7a', false);
    blob(ctx, ellipse(14, 2, 3.4, 4.4, -0.2), { fill: '#d89a84', shade: '#a8665a', lw: 1.3, so: [0.8, 1] });
    flat(ctx, ellipse(13.3, 0.8, 0.8, 1.2), INK, false);
    flat(ctx, ellipse(15.3, 2.9, 0.8, 1.2), INK, false);
    flat(ctx, ellipse(5.5, -3.2, 2, 1.9), '#ffd84a', INK, 0.9);
    flat(ctx, circle(6, -3, 0.9), INK, false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke(segs([[2, -6.5, 8.5, -4.5]]));
    // Big tusk curving up past the snout.
    const tusk = smooth([7, 9.5, 7, 9.5, 13.5, 11, 18.5, 7, 19.5, -2.5, 19.5, -2.5, 16, 4.5, 9.5, 5.5]);
    blob(ctx, tusk, { fill: '#fff8e8', shade: '#d8c8a0', light: '#ffffff', lw: 1.5, so: [1, 1] });
  });
});

// Thick Hide: a stitched boar-hide with a regen plus.
medal('hide', FIELD.forest, 'bronze', (ctx) => {
  const hide = smooth([-13, -12, -6, -9, 0, -13, 6, -9, 13, -12, 11, -3, 14, 5, 7, 7, 1, 14, -5, 7, -14, 5, -11, -3]);
  castShadow(ctx, hide);
  blob(ctx, hide, { fill: C.leather, shade: C.leatherShade, light: '#cc9460', lw: 1.7, so: [2, 2.2] });
  ctx.save();
  ctx.setLineDash([1.6, 1.6]);
  ctx.strokeStyle = '#f2dcae';
  ctx.lineWidth = 0.9;
  ctx.stroke(smooth([-9.5, -8.5, -5, -6.5, 0, -9.5, 5, -6.5, 9.5, -8.5, 8, -2.5, 10, 3, 5.5, 4.4, 1, 9.5, -3.5, 4.4, -10, 3, -8, -2.5]));
  ctx.restore();
  // Fur tufts.
  ctx.strokeStyle = C.leatherShade;
  ctx.lineWidth = 1;
  ctx.stroke(segs([[-4, -3, -2.5, -1], [-1, -4, 0.5, -2], [2, -2.5, 3.5, -0.5]]));
  // Regen plus.
  const plus = poly([7.5, 6, 10.5, 6, 10.5, 9, 13.5, 9, 13.5, 12, 10.5, 12, 10.5, 15, 7.5, 15, 7.5, 12, 4.5, 12, 4.5, 9, 7.5, 9]);
  blob(ctx, plus, { fill: '#7ee08a', shade: '#2f9a48', light: '#d8ffc0', lw: 1.3, so: [0.8, 0.8] });
});

// ================================================================ mage

// Unmake: a violet void that swallows its target.
medal('unmake', FIELD.violet, 'bronze', (ctx) => {
  glow(ctx, 0, 0, 16, '#d8a0ff', 0.55);
  const vg = ctx.createRadialGradient(0.5, 0.5, 0, 0, 0, 11);
  vg.addColorStop(0, '#05010c');
  vg.addColorStop(0.55, '#2a0e4a');
  vg.addColorStop(1, '#8a4ae0');
  ctx.fillStyle = vg;
  const disc = circle(0, 0, 11);
  ctx.fill(disc);
  // Spiral arms.
  ctx.save();
  ctx.clip(disc);
  for (let k = 0; k < 3; k++) {
    const p = new Path2D();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const a = k * ((Math.PI * 2) / 3) + t * 4.2;
      const r = 11.5 - t * 10;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) p.moveTo(x, y);
      else p.lineTo(x, y);
    }
    ctx.strokeStyle = '#d8b8ff';
    ctx.lineWidth = 1.6;
    ctx.stroke(p);
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(disc);
  ctx.strokeStyle = '#f2e6ff';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 9.8, Math.PI * 1.05, Math.PI * 1.55);
  ctx.stroke();
  // Fragments being pulled in.
  for (const [x, y, r, a] of [[-12, -9, 2.2, 0.5], [12, 9, 1.8, 1.4], [11, -11, 1.5, 0.2], [-13, 8, 1.4, 1]] as [number, number, number, number][]) {
    at(ctx, x, y, a, () => blob(ctx, poly([-r, -r * 0.6, r, -r, r * 0.6, r, -r * 0.8, r * 0.8]), { fill: '#e2d4ff', shade: C.arcane, lw: 0.9, so: [0.4, 0.4] }));
  }
  sparkle(ctx, 4, -4, 2.2);
});

// Chain Hex: a hex bolt leaping between three targets.
medal('chain', FIELD.violet, 'bronze', (ctx) => {
  const nodes: [number, number][] = [
    [-10, 9],
    [0, -9],
    [10.5, 6],
  ];
  const zig = segs([
    [-10, 9, -7.5, 2, -3.5, 3, 0, -9],
    [0, -9, 3, -1, 6, -3, 10.5, 6],
  ]);
  glow(ctx, 0, 0, 15, '#ff7af0', 0.35);
  oline(ctx, zig, '#ffb8f6', 2.2, 1.2);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.8;
  ctx.stroke(zig);
  for (const [x, y] of nodes) {
    glow(ctx, x, y, 7, '#ff6ae8', 0.6);
    blob(ctx, circle(x, y, 4.3), { fill: '#e868f0', shade: '#9a2aa8', light: '#ffc8ff', lw: 1.5, so: [1, 1.2] });
    flat(ctx, circle(x - 1.3, y - 1.4, 1.1), '#ffffff', false);
  }
});

// Deep Freeze: a solid ice block with a snowflake trapped inside.
medal('freeze', FIELD.frost, 'bronze', (ctx) => {
  const top = poly([-11, -6, -3, -12, 11, -10, 3, -4]);
  const front = poly([-11, -6, 3, -4, 3, 13, -11, 10]);
  const side = poly([3, -4, 11, -10, 11, 7, 3, 13]);
  const all = poly([-11, -6, -3, -12, 11, -10, 11, 7, 3, 13, -11, 10]);
  castShadow(ctx, all);
  flat(ctx, front, '#bfeeff', false);
  flat(ctx, side, '#7cc8ee', false);
  flat(ctx, top, '#f0fcff', false);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.9;
  const flake = snowflakePath(-4, 3.5, 5.5);
  ctx.strokeStyle = '#5aa8d8';
  ctx.lineWidth = 1.6;
  ctx.stroke(flake);
  // Highlights.
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 1.2;
  ctx.stroke(segs([[-9, -3, -9, 6], [5, 8, 5, 10.5], [-4, -9.5, 4, -10.4]]));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke(segs([[-11, -6, 3, -4, 11, -10], [3, -4, 3, 13]]));
  ctx.lineWidth = 1.7;
  ctx.stroke(all);
  sparkle(ctx, 11.5, -12.5, 3.4);
  sparkle(ctx, -12.5, 12, 2.2);
});

// Blizzard: a great snowflake in a howling swirl.
medal('blizzard', FIELD.frost, 'bronze', (ctx) => {
  for (const off of [0.3, Math.PI + 0.3]) {
    const sw = new Path2D();
    sw.arc(0, 0, 15, off, off + 1.9);
    sw.arc(0, 0, 12.4, off + 1.6, off + 0.35, true);
    sw.closePath();
    blob(ctx, sw, { fill: '#e8fbff', shade: '#9ad0ec', lw: 1.1, so: [0.6, 0.6] });
  }
  const flake = snowflakePath(0, 0, 10.5);
  castShadow(ctx, flake, 1, 1.4, 0);
  oline(ctx, flake, '#ffffff', 2.6, 1.3);
  blob(ctx, starPath(0, 0, 3.4, 2.4, 6, 0), { fill: '#e8fbff', shade: '#9ad0ec', lw: 1.1, so: [0.5, 0.5] });
  for (const [x, y] of [[-12, -11], [12, 12], [13, -6]] as [number, number][]) flat(ctx, circle(x, y, 1.3), '#ffffff', INK, 0.8);
});

// Bone Legion: a skeletal hand clawing out of a grave mound.
medal('legion', FIELD.necro, 'bronze', (ctx) => {
  glow(ctx, 0, 2, 15, '#7ee08a', 0.5);
  const bone = '#f3e8cc';
  const look = { fill: bone, shade: '#bfa982', light: '#fffaf0', lw: 1.3, so: [0.7, 0.8] as [number, number], lo: [0.5, 0.5] as [number, number] };
  // Forearm.
  blob(ctx, rrect(-3.5, 2, 3, 12, 1.5), look);
  blob(ctx, rrect(0.5, 2, 3, 12, 1.5), look);
  // Palm.
  blob(ctx, smooth([-6, -2, 6, -2.5, 6.5, 3.5, 0, 5.5, -6.5, 3.5]), look);
  // Fingers: two bones each, spread like a claw.
  const fingers: [number, number, number][] = [
    [-5, -2, -2.5],
    [-1.6, -2.6, -1.75],
    [1.8, -2.6, -1.4],
    [5, -2, -0.9],
  ];
  for (const [x, y, a] of fingers) {
    const kx = x + Math.cos(a) * 5.2;
    const ky = y + Math.sin(a) * 5.2;
    const b = a + (a < -1.6 ? -0.5 : 0.5);
    const ex = kx + Math.cos(b) * 4.2;
    const ey = ky + Math.sin(b) * 4.2;
    oline(ctx, segs([[x, y, kx, ky, ex, ey]]), bone, 2.4, 1.1);
    flat(ctx, circle(kx, ky, 1.5), bone, INK, 0.8);
  }
  // Thumb.
  oline(ctx, segs([[-6, 2, -10, -0.5, -12, -4]]), bone, 2.4, 1.1);
  // Grave mound in front.
  blob(ctx, smooth([-15, 16, -12, 9, -4, 8, 5, 9, 14, 10, 15, 16]), { fill: '#5a3a22', shade: '#38220f', light: '#7a5230', lw: 1.5 });
  for (const [x, y] of [[-8, 10.5], [7, 11]] as [number, number][]) {
    flat(ctx, poly([x - 2, y, x - 1, y - 3.5, x, y - 0.5, x + 1.2, y - 3, x + 2, y]), '#6aaa4a', INK, 0.7);
  }
});

// Withering Curse: a breastplate cracking under a green curse.
medal('wither', FIELD.venom, 'bronze', (ctx) => {
  glow(ctx, 0, 0, 15, '#7ee08a', 0.35);
  const sh = shieldPath(0, -12, 21, 26);
  castShadow(ctx, sh);
  blob(ctx, sh, { fill: '#a8b2a0', shade: '#6a7468', light: '#d8e0d0', lw: 1.7, so: [2, 2.2] });
  // Crack splitting it.
  const crack = poly([0.5, -13, -2.5, -5, 2, -2, -2.5, 5, 1, 9, 0, 14, 2.8, 8, -0.5, 4.5, 3.6, -2.4, -0.5, -5.5, 2.6, -12.8]);
  flat(ctx, crack, '#1a0a20', INK, 0.9);
  // Green curse drips.
  const goo = '#7ee08a';
  ctx.save();
  ctx.clip(sh);
  flat(ctx, smooth([-11, -12, 11, -12, 11, -7, 7, -6, 6, -2, 4, -6, -1, -5.5, -4, -6, -5, 0, -7, -6, -11, -6]), goo, INK, 1.1);
  flat(ctx, ellipse(-6, -9.5, 3, 1, -0.1), '#d8ffc0', false);
  ctx.restore();
  blob(ctx, dropPath(6, 3.5, 1.6), { fill: goo, shade: '#2f9a48', lw: 1, so: [0.5, 0.5] });
  blob(ctx, dropPath(-5, 6, 1.4), { fill: goo, shade: '#2f9a48', lw: 1, so: [0.5, 0.5] });
  // Downward chevron: armour going down.
  oline(ctx, segs([[8.5, 9, 12, 12.5, 15.5, 9]]), '#ff6a5a', 2, 1);
});

// Refraction: a prism splitting a white beam into a rainbow.
medal('refract', FIELD.violet, 'bronze', (ctx) => {
  const beam = segs([[-16, 4, -4, 0.5]]);
  oline(ctx, beam, '#ffffff', 2.8, 1.1);
  const cols = ['#ff4a4a', '#ffb43a', '#fff04a', '#5ae06a', '#4ab8ff'];
  for (let i = 0; i < cols.length; i++) {
    const y = -5.5 + i * 3.6;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.stroke(segs([[3, -1 + i * 0.9, 16, y]]));
  }
  for (let i = 0; i < cols.length; i++) {
    const y = -5.5 + i * 3.6;
    ctx.strokeStyle = cols[i];
    ctx.lineWidth = 2;
    ctx.stroke(segs([[3, -1 + i * 0.9, 16, y]]));
  }
  const prism = poly([0, -13, 10, 8, -10, 8]);
  castShadow(ctx, prism);
  const pg = ctx.createLinearGradient(-8, -10, 8, 8);
  pg.addColorStop(0, '#ffffff');
  pg.addColorStop(0.5, '#c8f0ff');
  pg.addColorStop(1, '#7ab8e0');
  ctx.fillStyle = pg;
  ctx.fill(prism);
  flat(ctx, poly([0, -13, 3, 8, 10, 8]), 'rgba(90,140,200,0.35)', false);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 1.2;
  ctx.stroke(segs([[-1.5, -8.5, -6.5, 4.5]]));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(prism);
  sparkle(ctx, -1, -1, 2.6);
});

// Sunflare: a blazing sun bursting.
medal('sunflare', FIELD.crimson, 'bronze', (ctx) => {
  glow(ctx, 0, 0, 17, '#ffd36a', 0.6);
  blob(ctx, starPath(0, 0, 16, 9.5, 12, -Math.PI / 2), { fill: '#ffb43a', shade: '#e0702a', light: '#ffe08a', lw: 1.5, so: [1, 1.2] });
  const disc = circle(0, 0, 8.5);
  blob(ctx, disc, { fill: '#ffd84a', shade: '#f09a2a', light: '#fff6c0', lw: 1.6, so: [1.6, 1.8], lo: [1.2, 1.3] });
  flat(ctx, circle(0, 0, 4.5), '#fffbe6', false);
  flat(ctx, ellipse(-3.4, -3.6, 1.8, 1.1, -0.7), '#ffffff', false);
});

// ================================================================ artillery

// Cluster Shells: a big shell breaking into bomblets.
medal('cluster', FIELD.ember, 'bronze', (ctx) => {
  const bomb = (x: number, y: number, r: number, fuse: boolean) => {
    const b = circle(x, y, r);
    castShadow(ctx, b, 0.8, 1.2);
    blob(ctx, b, { fill: '#4a4652', shade: '#24222a', light: '#7a7888', lw: r > 5 ? 1.7 : 1.3, so: [r * 0.22, r * 0.26], lo: [r * 0.16, r * 0.18] });
    flat(ctx, ellipse(x - r * 0.38, y - r * 0.4, r * 0.26, r * 0.17, -0.7), '#d8d8e8', false);
    const cx = x + r * 0.55;
    const cy = y - r * 0.78;
    blob(ctx, rrect(cx - r * 0.3, cy - r * 0.26, r * 0.6, r * 0.42, 0.6), { fill: C.bronze, shade: C.bronzeShade, lw: 0.9 });
    if (fuse) {
      const f = new Path2D();
      f.moveTo(cx, cy - r * 0.2);
      f.quadraticCurveTo(cx + 1, cy - 5, cx + 4, cy - 5.5);
      oline(ctx, f, '#d8b878', 1.2, 0.8);
      glow(ctx, cx + 4.4, cy - 5.6, 5, '#ffd36a', 0.8);
      sparkle(ctx, cx + 4.4, cy - 5.6, 3, '#fff2a0');
    }
  };
  // Burst lines.
  ctx.strokeStyle = '#ffe08a';
  ctx.lineWidth = 1.3;
  ctx.stroke(segs([[3, 3, 6, 6], [5, -1, 9, -2], [0, 5, 1, 9]]));
  bomb(-4.5, -2.5, 8.2, true);
  bomb(10, 3, 3.4, false);
  bomb(7, 11, 3.2, false);
  bomb(-2, 12.2, 3, false);
});

// Quake Charge: the ground cracking open, rocks flying, foes seeing stars.
medal('quake', FIELD.amber, 'bronze', (ctx) => {
  // Shockwave rings.
  ctx.strokeStyle = 'rgba(255,248,226,0.85)';
  ctx.lineWidth = 1.4;
  ctx.stroke(ellipse(0, 8, 16.5, 6.4));
  ctx.lineWidth = 1;
  ctx.stroke(ellipse(0, 8, 20, 8));
  // A chunk of ground, split down the middle.
  const side = new Path2D();
  side.moveTo(13, 6);
  for (const [x, y] of [[12.5, 10], [9.5, 12.5], [6.5, 15.5], [3, 13.2], [0, 16.5], [-3.5, 13.6], [-7.5, 15.2], [-10.5, 11.6], [-13, 9.4], [-13, 6]]) side.lineTo(x, y);
  side.ellipse(0, 6, 13, 5, 0, Math.PI, 0, true);
  side.closePath();
  castShadow(ctx, side, 0.8, 1.4);
  blob(ctx, side, { fill: '#8a5a36', shade: '#5a3620', lw: 1.5, so: [1, 1.4] });
  blob(ctx, ellipse(0, 6, 13, 5), { fill: '#d29a5e', shade: '#a06c3a', light: '#f0c48c', lw: 1.5, so: [1, 1.2] });
  for (const [x, y] of [[-9, 3.6], [8.5, 3.2], [-4, 1.6]] as [number, number][]) flat(ctx, poly([x - 2, y + 0.6, x - 1, y - 2.6, x, y, x + 1.2, y - 2.2, x + 2, y + 0.6]), '#6aaa4a', INK, 0.7);
  const crack = poly([-1.5, 1.2, 1.5, 3.6, -1, 5.5, 2, 7.8, 0, 10.6, 2.6, 14.6, 3.6, 10.4, 1.4, 7.8, 4.2, 5.4, 1.8, 3.4, 3.2, 1.2]);
  glow(ctx, 1.5, 6, 9, '#ffd36a', 0.9);
  flat(ctx, crack, '#fff0a0', INK, 1.1);
  // Rocks flying up out of the crack.
  for (const [x, y, r, a] of [[-6.5, -6, 3.8, 0.3], [6.5, -9, 3.2, 1], [0, -14, 2.2, 0.6]] as [number, number, number, number][]) {
    at(ctx, x, y, a, () => blob(ctx, poly([-r, -r * 0.5, -r * 0.3, -r, r, -r * 0.6, r * 0.9, r * 0.7, -r * 0.6, r]), { fill: '#bdb4a4', shade: '#7a7266', light: '#e8e2d4', lw: 1.3, so: [0.7, 0.9] }));
  }
  ctx.strokeStyle = 'rgba(255,248,224,0.85)';
  ctx.lineWidth = 1.2;
  ctx.stroke(segs([[-4.5, -1, -5.5, 1.5], [4.5, -3, 5.4, -0.5], [0.4, -9.5, 0.6, -7]]));
  blob(ctx, starPath(-12, -10, 3, 1.3), { fill: C.goldLight, shade: C.gold, lw: 0.9, so: [0.4, 0.5] });
  blob(ctx, starPath(12.5, -2, 2.4, 1.1), { fill: C.goldLight, shade: C.gold, lw: 0.9, so: [0.4, 0.5] });
}, { clip: true });

// Overcharge: a crackling, oversized lightning bolt.
medal('overcharge', FIELD.storm, 'bronze', (ctx) => {
  glow(ctx, 0, 0, 16, '#9ad8ff', 0.6);
  const b = boltPath(0, 0, 1);
  castShadow(ctx, b);
  blob(ctx, b, { fill: '#ffe04a', shade: '#e8962a', light: '#fffbd0', lw: 1.8, so: [1.4, 1.6], lo: [1.1, 1.2] });
  // Side forks.
  oline(ctx, segs([[-6, -1, -11, -4, -10, -9]]), '#d8f4ff', 1.4, 1);
  oline(ctx, segs([[6, -1, 11, 2, 13, -2]]), '#d8f4ff', 1.4, 1);
  sparkle(ctx, -9, 9, 2.8, '#ffffff');
  sparkle(ctx, 10, -10, 2.4, '#ffffff');
});

// Static Field: a copper coil-ball throwing sparks in every direction.
medal('static', FIELD.storm, 'bronze', (ctx) => {
  glow(ctx, 0, 0, 15, '#7ad8ff', 0.55);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 - 0.3;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const n = -s;
    const m = c;
    const z = segs([[c * 8, s * 8, c * 11 + n * 2, s * 11 + m * 2, c * 12.5 - n * 1.5, s * 12.5 - m * 1.5, c * 15.5, s * 15.5]]);
    oline(ctx, z, '#d8f8ff', 1.4, 0.9);
  }
  const ball = circle(0, 0, 7.8);
  castShadow(ctx, ball);
  blob(ctx, ball, { fill: '#e0864a', shade: '#9a4a22', light: '#ffc890', lw: 1.7, so: [1.6, 1.8] });
  // Coil windings.
  ctx.save();
  ctx.clip(ball);
  ctx.strokeStyle = '#8a3e1a';
  ctx.lineWidth = 0.9;
  for (let y = -6; y <= 6; y += 3) {
    ctx.beginPath();
    ctx.ellipse(0, y, 9, 1.4, 0, 0, Math.PI);
    ctx.stroke();
  }
  ctx.restore();
  flat(ctx, ellipse(-2.8, -3.2, 2, 1.3, -0.7), '#fff2e0', false);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke(ball);
});

// Napalm: burning ground, fire dripping onto it.
medal('napalm', FIELD.char, 'bronze', (ctx) => {
  glow(ctx, 0, 9, 14, '#ff8a2a', 0.6);
  const pool = smooth([-14, 10, -9, 6, -2, 7.5, 5, 5.5, 13, 8, 15, 12, 8, 15, -2, 14, -11, 15]);
  blob(ctx, pool, { fill: '#ff8a2a', shade: '#c8401e', light: '#ffd36a', lw: 1.5, so: [1, 1.4] });
  flat(ctx, ellipse(0, 10.5, 7, 2.2), '#ffe486', false);
  flame(ctx, -6, 11, 9, 16, -0.15, 1.4);
  flame(ctx, 5, 10, 11, 21, 0.1, 1.5);
  // Falling fire drops.
  for (const [x, y, r] of [[-10, -6, 2.2], [-2, -13, 1.8], [11, -12, 1.6]] as [number, number, number][]) {
    blob(ctx, dropPath(x, y, r), { fill: '#ff9a32', shade: '#d8501e', light: '#ffe486', lw: 1, so: [0.5, 0.6] });
  }
});

// Great Bellows: leather bellows blasting a jet of flame.
medal('bellows', FIELD.ember, 'bronze', (ctx) => {
  at(ctx, 0, 1.5, -0.55, () => {
    // Flame jet roaring out of the nozzle (drawn first so the nozzle overlaps it).
    at(ctx, 2.5, 0, Math.PI / 2, () => flame(ctx, 0, 0, 14, 16, 0, 1.5));
    at(ctx, -4.5, 0, 0, () => {
      const body = smooth([-13, -8, -6, -9.5, 2, -4.5, 2, 4.5, -6, 9.5, -13, 8]);
      castShadow(ctx, body);
      blob(ctx, body, { fill: '#a0683a', shade: '#6a3e1c', lw: 1.7, so: [1.6, 1.8] });
      ctx.strokeStyle = '#5a3218';
      ctx.lineWidth = 1.1;
      for (const x of [-9, -5.5, -2]) {
        ctx.beginPath();
        ctx.moveTo(x, -7 + (x + 9) * 0.35);
        ctx.quadraticCurveTo(x + 1.6, 0, x, 7 - (x + 9) * 0.35);
        ctx.stroke();
      }
      blob(ctx, smooth([-15, -10, -7, -11.5, -2.5, -8, -10, -6.5]), { fill: C.woodLight, shade: C.wood, lw: 1.4, so: [0.6, 0.8] });
      blob(ctx, smooth([-15, 10, -7, 11.5, -2.5, 8, -10, 6.5]), { fill: C.wood, shade: C.woodShade, lw: 1.4, so: [0.6, 0.8] });
      blob(ctx, poly([1, -3.6, 8, -1.8, 8, 1.8, 1, 3.6]), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.4, so: [0.6, 0.8] });
    }, 0.8);
    // Air puffs.
    ctx.strokeStyle = 'rgba(255,248,226,0.8)';
    ctx.lineWidth = 1.2;
    ctx.stroke(segs([[-16, -2, -19, -2], [-15.5, 3, -18.5, 3.5]]));
  });
}, { clip: true });

// Ignite: a tar barrel going up in flames.
medal('ignite', FIELD.amber, 'bronze', (ctx) => {
  flame(ctx, 0, -3, 22, 15, 0.05, 1.5);
  const barrel = smooth([-8, -5, 8, -5, 10, 4, 8, 13, -8, 13, -10, 4]);
  castShadow(ctx, barrel);
  blob(ctx, barrel, { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.7, so: [1.8, 1.8] });
  ctx.strokeStyle = C.woodShade;
  ctx.lineWidth = 0.9;
  ctx.stroke(segs([[-4, -4, -4.6, 12.5], [0, -4.5, 0, 12.5], [4, -4, 4.6, 12.5]]));
  for (const y of [-1.5, 9]) {
    const hoop = new Path2D();
    hoop.moveTo(-9.4, y);
    hoop.quadraticCurveTo(0, y + 2.4, 9.4, y);
    oline(ctx, hoop, C.iron, 1.8, 0.9);
  }
  // Tar spilling over the rim.
  flat(ctx, smooth([-8.5, -6, 8.5, -6, 8, -3, 5, -2, 4, 2.5, 3, -2, -2, -2.5, -3, 1, -4, -2.4, -8, -3]), '#241a20', INK, 1.1);
  flat(ctx, ellipse(-3, -4.6, 2.6, 0.8), '#8a7a90', false);
});

// Sticky Pitch: a glossy tar splat with clinging strands.
medal('pitch', FIELD.amber, 'bronze', (ctx) => {
  const splat = smooth([-12, -2, -8, -8, -9, -12, -4, -9, 0, -13, 3, -8, 9, -10, 8, -4, 14, -1, 9, 3, 12, 9, 5, 7, 2, 13, -2, 7, -8, 11, -8, 4, -14, 4]);
  castShadow(ctx, splat);
  blob(ctx, splat, { fill: '#2e2430', shade: '#140e16', light: '#5a4a5e', lw: 1.7, so: [1.6, 1.8], lo: [1.2, 1.4] });
  // Drips.
  for (const [x, y, r] of [[2, 13.5, 1.7], [-8, 12, 1.4], [12, 10, 1.2]] as [number, number, number][]) {
    blob(ctx, dropPath(x, y + r, r), { fill: '#2e2430', shade: '#140e16', lw: 1, so: [0.5, 0.5] });
  }
  // Gloss and bubbles.
  flat(ctx, ellipse(-3, -4, 4, 1.6, -0.4), '#a898b0', false);
  flat(ctx, circle(4, -5, 1), '#d8c8e0', false);
  for (const [x, y, r] of [[5, 1, 2.2], [-6, 3, 1.6]] as [number, number, number][]) {
    flat(ctx, circle(x, y, r), '#3e3240', INK, 0.8);
    flat(ctx, circle(x - r * 0.3, y - r * 0.35, r * 0.3), '#d8c8e0', false);
  }
});

