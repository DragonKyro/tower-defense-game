// Hero skill, hero power and global spell icons. Gold rims; hero powers get a
// studded (ornate) rim. Fields follow the hero: Brenna blue, Wren thistle
// purple / sky, Oswin charred ember. Spells: starfall night-blue, levy meadow.

import { at, blob, circle, ellipse, flat, glow, poly, rrect, smooth } from '../kit';
import { C, INK, shade } from '../palette';
import { arrow, castShadow, FIELD, flame, flamePath, medal, oline, segs, shieldPath, sparkle, starPath } from './medallion';

// ================================================================ spells

// Starfall: burning stars streaking down.
medal('starfall', FIELD.night, 'gold', (ctx) => {
  const star = (x: number, y: number, r: number) => {
    // Flame trail up and to the right.
    at(ctx, x, y, Math.PI * 0.27, () => {
      const t = smooth([-r * 0.9, 0, -r * 0.5, -r * 2.2, 0, -r * 4.2, 0, -r * 4.2, r * 0.5, -r * 2.2, r * 0.9, 0, 0, r * 0.6]);
      blob(ctx, t, { fill: '#ff7a2a', shade: '#c8401e', light: '#ffb84a', lw: 1.2, so: [0.8, 0.8] });
      flat(ctx, smooth([-r * 0.5, 0, 0, -r * 3, 0, -r * 3, r * 0.5, 0, 0, r * 0.3]), '#ffe486', false);
    });
    glow(ctx, x, y, r * 2.4, '#ffd36a', 0.6);
    blob(ctx, starPath(x, y, r, r * 0.48, 5, -Math.PI / 2 + 0.2), { fill: '#ffe04a', shade: '#e8962a', light: '#fffbd0', lw: 1.4, so: [r * 0.14, r * 0.16] });
  };
  sparkle(ctx, -11, -6, 1.8);
  sparkle(ctx, 4, 13, 1.4);
  sparkle(ctx, -4, -14, 1.3);
  star(9, -6, 3.6);
  star(-8.5, 4, 3.4);
  star(1, 7, 6.4);
}, { clip: true });

// Muster the Levy: crossed pitchforks with a straw hat hung on them.
medal('levy', FIELD.forest, 'gold', (ctx) => {
  const fork = (rot: number) =>
    at(ctx, 0, 3, rot, () => {
      blob(ctx, rrect(-1.6, -9, 3.2, 25, 1.6), { fill: C.woodLight, shade: C.wood, lw: 1.5, so: [0.6, 0.6] });
      const head = new Path2D();
      head.moveTo(-5.5, -19);
      head.lineTo(-5.5, -12);
      head.quadraticCurveTo(-5.5, -8.5, 0, -8.5);
      head.quadraticCurveTo(5.5, -8.5, 5.5, -12);
      head.lineTo(5.5, -19);
      head.moveTo(0, -8.5);
      head.lineTo(0, -20);
      oline(ctx, head, C.steel, 2.2, 1.2);
      ctx.strokeStyle = C.steelLight;
      ctx.lineWidth = 0.8;
      ctx.stroke(segs([[-5.9, -18, -5.9, -12.5], [-0.4, -19, -0.4, -10]]));
      blob(ctx, rrect(-2.4, -9.6, 4.8, 3, 1), { fill: C.iron, shade: C.ironShade, lw: 1 });
    });
  fork(-0.6);
  fork(0.6);
  // Rope binding at the crossing.
  blob(ctx, rrect(-3.4, 5.2, 6.8, 4, 1.6), { fill: '#e0c07a', shade: '#a8843e', lw: 1.2, so: [0.5, 0.6] });
  ctx.strokeStyle = '#a8843e';
  ctx.lineWidth = 0.8;
  ctx.stroke(segs([[-1.2, 5.4, -1.8, 9], [1.2, 5.4, 0.6, 9]]));
}, { clip: true });

// ================================================================ Brenna

// Shield Slam: her round shield hammered into the ground.
medal('shieldslam', FIELD.blue, 'gold', (ctx) => {
  glow(ctx, 0, 11, 15, '#ffd36a', 0.6);
  // Ground cracks + shockwave.
  ctx.strokeStyle = 'rgba(255,248,226,0.9)';
  ctx.lineWidth = 1.3;
  ctx.stroke(ellipse(0, 12, 15, 4.5));
  blob(ctx, starPath(0, 11, 13, 5, 10, -Math.PI / 2), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.2, so: [0.8, 0.8] });
  const s = circle(0, -1, 11);
  castShadow(ctx, s);
  blob(ctx, s, { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.8, so: [1.8, 2] });
  blob(ctx, circle(0, -1, 8.4), { fill: C.blue, shade: C.blueShade, light: '#7aa6e8', lw: 1.2, so: [1.4, 1.6] });
  // Cream cross + boss.
  flat(ctx, rrect(-1.6, -9, 3.2, 16, 1), C.cream, false);
  flat(ctx, rrect(-8, -2.6, 16, 3.2, 1), C.cream, false);
  blob(ctx, circle(0, -1, 3), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.2, so: [0.8, 0.9] });
  flat(ctx, circle(-1, -2, 0.9), '#ffffff', false);
  // Impact lines.
  ctx.strokeStyle = 'rgba(255,248,226,0.9)';
  ctx.lineWidth = 1.4;
  ctx.stroke(segs([[-15, 2, -12.5, 4.5], [15, 2, 12.5, 4.5], [-13, -6, -11.5, -4.5], [13, -6, 11.5, -4.5]]));
}, { clip: true });

// Rally Cry: a raised gauntlet with a rousing shout ringing out.
medal('rallycry', FIELD.blue, 'gold', (ctx) => {
  // Shout rings.
  for (const [r, a] of [[11.5, 0.95], [15, 0.7]] as [number, number][]) {
    ctx.strokeStyle = `rgba(255,236,150,${a})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -2, r, Math.PI * 1.08, Math.PI * 1.38);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -2, r, Math.PI * 1.62, Math.PI * 1.92);
    ctx.stroke();
  }
  // Vambrace.
  blob(ctx, poly([-5.5, 5, 5.5, 5, 6.5, 16, -6.5, 16]), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.5, so: [1.2, 1.2] });
  flat(ctx, rrect(-6.2, 5, 12.4, 2.6, 1), C.gold, INK, 1);
  // Fist: four knuckles over a palm, thumb across the front.
  const fist = rrect(-7.5, -7.5, 15, 13.5, 4.5);
  castShadow(ctx, fist);
  blob(ctx, fist, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.7, so: [1.8, 2] });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke(segs([[-3.8, -7.4, -3.8, -2.5], [0, -7.5, 0, -2.5], [3.8, -7.4, 3.8, -2.5]]));
  blob(ctx, rrect(-7.8, -2.8, 11.5, 4.4, 2.2), { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.3, so: [0.8, 1] });
  for (const x of [-5.6, -1.9, 1.9, 5.6]) flat(ctx, circle(x, -7, 0.9), C.gold, INK, 0.7);
  // Plus for the heal.
  const plus = poly([10, -14, 13, -14, 13, -11, 16, -11, 16, -8, 13, -8, 13, -5, 10, -5, 10, -8, 7, -8, 7, -11, 10, -11]);
  blob(ctx, plus, { fill: '#7ee08a', shade: '#2f9a48', light: '#d8ffc0', lw: 1.2, so: [0.7, 0.7] });
});

// Banner of the Realm (power): a blue-and-gold gonfalon.
medal(
  'banner',
  FIELD.crimson,
  'gold',
  (ctx) => {
    glow(ctx, 2, 0, 15, '#ffd36a', 0.4);
    // Pole + crossbar.
    blob(ctx, rrect(-1.3, -14, 2.6, 30, 1.3), { fill: C.wood, shade: C.woodShade, lw: 1.3 });
    blob(ctx, rrect(-11, -12.5, 22, 2.6, 1.3), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.3, so: [0.6, 0.8] });
    blob(ctx, circle(0, -15.5, 2.3), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.2, so: [0.6, 0.6] });
    // Cloth with a swallow-tail hem.
    const cloth = poly([-9.5, -10, 9.5, -10, 9.5, 9, 0, 13, -9.5, 9]);
    castShadow(ctx, cloth);
    blob(ctx, cloth, { fill: C.blue, shade: C.blueShade, light: '#7aa6e8', lw: 1.6, so: [1.6, 1.4] });
    ctx.strokeStyle = C.gold;
    ctx.lineWidth = 1.4;
    ctx.stroke(poly([-7.5, -8.3, 7.5, -8.3, 7.5, 7.8, 0, 10.9, -7.5, 7.8]));
    // Lantern-star emblem.
    blob(ctx, starPath(0, 0, 6.2, 2.8, 4, -Math.PI / 2), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.2, so: [0.7, 0.8] });
    flat(ctx, circle(0, 0, 1.6), '#fff6c8', false);
  },
  { ornate: true },
);

// ================================================================ Wren

// Split Shot: five arrows fanning out at once.
medal('splitshot', FIELD.thistle, 'gold', (ctx) => {
  const ox = -10;
  const oy = 11;
  ctx.strokeStyle = 'rgba(255,248,226,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(ox, oy, 6, -Math.PI * 0.62, Math.PI * 0.04);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI * 0.56 + i * (Math.PI * 0.145);
    const c = Math.cos(a);
    const s = Math.sin(a);
    const L = i === 2 ? 26 : 22;
    arrow(ctx, ox + c * (i === 2 ? 1 : 5), oy + s * (i === 2 ? 1 : 5), ox + c * L, oy + s * L, { fletch: C.red, shaft: '#f8ecd0', hl: 5.6, hw: 3.5, r: 1.25, fl: i === 2 ? 5 : 0 });
  }
}, { clip: true });

// Snare Trap: a sprung-steel jaw trap seen from above.
medal('snare', FIELD.thistle, 'gold', (ctx) => {
  at(ctx, 0, 0, -0.18, () => {
    // Chain to a stake.
    for (let i = 0; i < 3; i++) flat(ctx, ellipse(4 + i * 3.2, 11.5 + i * 1.4, 2, 1.2, 0.4), C.iron, INK, 0.9);
    // Trigger plate in the gap.
    blob(ctx, ellipse(0, 1, 5, 2.6), { fill: C.bronze, shade: C.bronzeShade, light: '#f0b878', lw: 1.2, so: [0.7, 0.8] });
    const jaw = (a0: number, a1: number) => {
      const p = new Path2D();
      p.arc(0, 0, 13.5, a0, a1);
      p.arc(0, 0, 10, a1, a0, true);
      p.closePath();
      // Teeth along the inner edge, pointing at the middle.
      const n = 6;
      const t: number[] = [];
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n;
        t.push(Math.cos(a) * 10.4, Math.sin(a) * 10.4);
        if (i < n) {
          const am = a0 + ((a1 - a0) * (i + 0.5)) / n;
          t.push(Math.cos(am) * 5.6, Math.sin(am) * 5.6);
        }
      }
      for (let i = n; i >= 0; i--) {
        const a = a0 + ((a1 - a0) * i) / n;
        t.push(Math.cos(a) * 12, Math.sin(a) * 12);
      }
      blob(ctx, poly(t), { fill: '#eef2f8', shade: C.steelShade, lw: 1.1, so: [0.6, 0.7] });
      castShadow(ctx, p, 0.8, 1.2, 0.3);
      blob(ctx, p, { fill: C.steel, shade: C.steelShade, light: C.steelLight, lw: 1.6, so: [1, 1.2] });
    };
    jaw(Math.PI * 1.08, Math.PI * 1.92);
    jaw(Math.PI * 0.08, Math.PI * 0.92);
    // Hinges + springs.
    for (const d of [-1, 1]) {
      blob(ctx, rrect(d * 13 - 2.4, -5, 4.8, 10, 2.2), { fill: C.iron, shade: C.ironShade, light: '#9a9eaa', lw: 1.4, so: [0.8, 0.8] });
      flat(ctx, circle(d * 13, 0, 1.4), C.gold, INK, 0.8);
    }
  });
});

// Pudding Dives (power): Wren's hawk stooping, talons out.
medal(
  'hawk',
  FIELD.sky,
  'gold',
  (ctx) => {
    const brown = '#9a5c34';
    const brownD = '#5e3218';
    const tipC = '#f2dcae';
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.4;
    ctx.stroke(segs([[-15, -1, -10, 2], [-6, -16, -3, -11.5], [-16, 6, -11, 8]]));
    at(ctx, 0, 1, 0.55, () => {
      // Far wing, swept up behind.
      const far = smooth([3, -3, 0, -10, -5, -16, -10, -18.5, -9, -14, -12.5, -14, -9.5, -10.5, -12, -9.5, -5, -4]);
      blob(ctx, far, { fill: brownD, shade: shade(brownD, 0.3), light: false, lw: 1.4 });
      // Tail fan.
      blob(ctx, smooth([-7, -1.5, -15, -4.5, -16.5, 0, -15, 4.5, -7, 2]), { fill: brownD, shade: shade(brownD, 0.3), lw: 1.4, so: [0.8, 0.8] });
      // Body.
      blob(ctx, smooth([-9, -1, -2, -5.5, 6, -4.5, 9, 0, 6, 4.5, -2, 5, -9, 1.5]), { fill: brown, shade: brownD, light: '#c2804e', lw: 1.6, so: [1.2, 1.4] });
      flat(ctx, smooth([-3, 2, 3, 0.5, 7, 1.5, 5, 4, -1, 4.5]), tipC, false);
      // Talons thrust forward.
      oline(ctx, segs([[3, 3.5, 8.5, 7.5], [0, 4, 5, 9]]), '#ffc83a', 1.6, 1);
      for (const [x, y] of [[8.5, 7.5], [5, 9]] as [number, number][]) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.stroke(segs([[x, y, x + 2.4, y - 0.6], [x, y, x + 1.8, y + 1.6], [x, y, x - 0.4, y + 2.4]]));
      }
      // Head with a fierce brow and hooked beak.
      blob(ctx, circle(9.5, -1.8, 4.8), { fill: brown, shade: brownD, light: '#c2804e', lw: 1.5, so: [1, 1.1] });
      flat(ctx, ellipse(10.5, 0.6, 3.2, 2), tipC, false);
      blob(ctx, smooth([12.6, -3.6, 16.8, -2.2, 16.8, -2.2, 15.8, 0.6, 13.4, 0.4]), { fill: '#ffc83a', shade: '#d8962a', lw: 1.2, so: [0.5, 0.5] });
      flat(ctx, circle(11, -2.6, 1.5), '#ffe04a', INK, 0.8);
      flat(ctx, circle(11.4, -2.5, 0.7), INK, false);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.stroke(segs([[8.6, -5, 13, -3.6]]));
      // Near wing, big and swept back, with pale feather tips.
      const wing = smooth([5, -2, 2, -9, -3, -15.5, -8, -18, -6.5, -13.5, -11, -14, -7.5, -10, -11.5, -9, -7, -5.5, -9, -3, -2, -1]);
      castShadow(ctx, wing, 0.8, 1.2, 0.25);
      blob(ctx, wing, { fill: brown, shade: brownD, light: '#c2804e', lw: 1.6, so: [1.2, 1.3] });
      ctx.save();
      ctx.clip(wing);
      flat(ctx, smooth([-12, -20, -4, -16, -6, -12, -2, -8, -4, -4, -12, -2]), tipC, false);
      ctx.restore();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.stroke(wing);
      ctx.strokeStyle = brownD;
      ctx.lineWidth = 0.8;
      ctx.stroke(segs([[1, -5, -4, -12], [-1, -3, -6, -8]]));
    });
  },
  { ornate: true, clip: true },
);

// ================================================================ Oswin

// Fire Pillar: a column of flame erupting from a burning sigil.
medal('pillar', FIELD.char, 'gold', (ctx) => {
  glow(ctx, 0, 2, 17, '#ff8a2a', 0.65);
  blob(ctx, ellipse(0, 12, 12, 4), { fill: '#ff8a2a', shade: '#c8401e', light: '#ffd36a', lw: 1.4, so: [0.8, 1] });
  flat(ctx, ellipse(0, 12, 8, 2.4), '#ffe486', false);
  ctx.strokeStyle = '#fff0b8';
  ctx.lineWidth = 0.9;
  ctx.stroke(ellipse(0, 12, 10, 3.2));
  const col = flamePath(0, 13, 15, 30, 0);
  blob(ctx, col, { fill: '#f05a2a', shade: '#b8321e', light: '#ff9a48', lw: 1.6, so: [1.4, 1.4] });
  flat(ctx, flamePath(0, 13, 10, 25, 0), '#ff9a32', false);
  flat(ctx, flamePath(0, 13, 5, 17, 0), '#ffe486', false);
  for (const [x, y, r] of [[-10, -6, 1.4], [10, -9, 1.2], [8, 2, 1]] as [number, number, number][]) flat(ctx, circle(x, y, r), '#ffd36a', INK, 0.7);
}, { clip: true });

// Cinder Shield: a shield of glowing coals with embers swirling round it.
medal('cinder', FIELD.char, 'gold', (ctx) => {
  glow(ctx, 0, 0, 17, '#ff8a2a', 0.5);
  // Ember orbit behind.
  ctx.strokeStyle = 'rgba(255,190,90,0.8)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(0, 1, 15.5, 6, -0.35, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  const sh = shieldPath(0, -12.5, 21, 26);
  castShadow(ctx, sh);
  blob(ctx, sh, { fill: '#5a2a1e', shade: '#2e1210', light: '#8a4a30', lw: 1.8, so: [1.6, 1.8] });
  const face = shieldPath(0, -10, 16, 21.5);
  const g = ctx.createRadialGradient(-1, 0, 1, 0, 0, 13);
  g.addColorStop(0, '#fff2a0');
  g.addColorStop(0.35, '#ffb43a');
  g.addColorStop(0.8, '#e8501e');
  g.addColorStop(1, '#a8281a');
  ctx.fillStyle = g;
  ctx.fill(face);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.stroke(face);
  // Flame emblem.
  flame(ctx, 0, 6.5, 10, 14, 0, 1.3);
  // Rivets on the rim.
  for (const [x, y] of [[-8.5, -9.4], [8.5, -9.4], [0, 11.8]] as [number, number][]) flat(ctx, circle(x, y, 1), C.gold, INK, 0.6);
  // Ember orbit in front.
  ctx.strokeStyle = 'rgba(255,214,120,0.95)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 1, 15.5, 6, -0.35, Math.PI * 0.05, Math.PI * 0.95);
  ctx.stroke();
  for (const [x, y, r] of [[-14, 6.2, 1.9], [13, -3.5, 1.6], [6.5, 6.6, 1.3], [-12, -6, 1.2]] as [number, number, number][]) {
    glow(ctx, x, y, r * 3, '#ffb84a', 0.7);
    flat(ctx, circle(x, y, r), '#ffe486', INK, 0.7);
  }
});

// Wildfire (power): the ground going up in a wall of flame.
medal(
  'wildfire',
  FIELD.char,
  'gold',
  (ctx) => {
    glow(ctx, 0, 6, 18, '#ff8a2a', 0.7);
    flame(ctx, -9, 14, 11, 17, -0.18, 1.4);
    flame(ctx, 9.5, 14, 11, 18, 0.18, 1.4);
    flame(ctx, 0, 15, 15, 28, 0.04, 1.6);
    // Scorched ground.
    flat(ctx, ellipse(0, 15.5, 16, 3.4), '#2a1210', false);
    for (const [x, y, r] of [[-12, -6, 1.4], [12, -9, 1.3], [-4, -13, 1], [6, -14, 1.1]] as [number, number, number][]) {
      glow(ctx, x, y, r * 3, '#ffb84a', 0.6);
      flat(ctx, circle(x, y, r), '#ffe486', INK, 0.7);
    }
  },
  { ornate: true, clip: true },
);

