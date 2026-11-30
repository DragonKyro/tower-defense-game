// Dialogue busts for the supporting cast. 112x112, anchor (56, 112).
//   hadrick — Marshal Hadrick Stoutmantle: a bicorne with a plume, an
//             enormous handlebar moustache, one dry raised brow, gold
//             epaulettes, and a gloved hand on the brass knob of his cane
//             (that knee).
//   pip     — Pip Tallowby, 14, apprentice lamplighter: a cap three sizes
//             too big, freckles, a soot smudge, a gap-toothed grin, and the
//             lantern-pole taller than they are.

import { registerSprite } from '../../sprites';
import { blob, circle, ellipse, flat, glow, rgrad, rrect, smooth, TAU, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint } from '../palette';
import { bustPath, form, freckles, headPath, pBrow, pEar, pEye, strokes, wash } from './portrait_kit';

const BOX = { w: 112, h: 112, ax: 56, ay: 112, frames: { idle: 1 } };

// ================================================================ Hadrick

function hadrick(ctx: Ctx): void {
  const skin = '#efb18c';
  const coat = C.navy;
  const coatD = shade(C.navy, 0.35);
  const coatL = tint(C.navy, 0.3);
  const grey = '#ebe6dc';
  const greyD = '#b3aa9c';
  const hx = -3;
  const hy = -58;
  const R = 23;
  const fx = hx + 7;
  // Coat bust with a standing collar, two rows of brass buttons, a medal.
  const bust = bustPath(-28, 2, 48);
  form(ctx, bust, -4, -14, 42, coat, { shade: coatD, light: coatL });
  ctx.save();
  ctx.clip(bust);
  flat(ctx, smooth([-8, -34, 14, -34, 10, 4, -4, 4]), '#f4e6c4', false);
  strokes(ctx, [[-8, -30, -6, 4], [12, -30, 10, 4]], C.gold, 2.2);
  for (let i = 0; i < 3; i++) {
    flat(ctx, circle(-12, -18 + i * 8, 1.6), C.gold, INK, 0.9);
    flat(ctx, circle(17, -18 + i * 8, 1.6), C.gold, INK, 0.9);
  }
  ctx.restore();
  // Gold epaulettes with fringe.
  for (const [ex, ey, w] of [
    [-34, -28, 14],
    [30, -30, 13],
  ] as const) {
    for (let i = -3; i <= 3; i++) strokes(ctx, [[ex + i * w * 0.28, ey + 2, ex + i * w * 0.3, ey + 10]], C.goldShade, 2);
    for (let i = -3; i <= 3; i++) strokes(ctx, [[ex + i * w * 0.28, ey + 2, ex + i * w * 0.3, ey + 10]], C.gold, 1);
    form(ctx, ellipse(ex, ey, w, 4.6, ex < 0 ? 0.25 : -0.2), ex, ey, w, C.gold, { shade: C.goldShade, light: C.goldLight, lw: 1.6 });
  }
  // Medal: a gold star on a red-and-cream ribbon.
  flat(ctx, smooth([-26, -20, -20, -20, -20, -12, -23, -10, -26, -12]), C.red, INK, 1.1);
  flat(ctx, rrect(-24, -20, 2, 8, 0.5), C.cream, false);
  const star = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i / 10) * TAU;
    const r = i % 2 ? 2.4 : 5;
    const x = -23 + Math.cos(a) * r;
    const y = -5 + Math.sin(a) * r;
    if (i === 0) star.moveTo(x, y);
    else star.lineTo(x, y);
  }
  star.closePath();
  form(ctx, star, -23, -5, 5, C.gold, { shade: C.goldShade, light: C.goldLight, lw: 1.2 });
  // Standing collar.
  form(ctx, smooth([-16, -24, -14, -38, 2, -34, 18, -38, 22, -24, 4, -20]), 2, -30, 14, coat, { shade: coatD, light: coatL, lw: 1.8 });
  strokes(ctx, [[-14, -36, 2, -32, 18, -36]], C.gold, 2.2);
  // Head.
  pEar(ctx, hx - 9, hy + 4, 5.8, skin);
  const head = headPath(hx, hy, R, 1.1, 1.02);
  form(ctx, head, hx, hy, R, skin);
  wash(ctx, head, fx - 6, hy + 8, 10, '#ff5a4a', 0.4);
  wash(ctx, head, fx + 15, hy + 6, 7, '#ff5a4a', 0.35);
  // Crow's feet and a jowl crease.
  strokes(ctx, [[fx - 11, hy + 0.5, fx - 14, hy - 1.5], [fx - 11, hy + 2.6, fx - 14, hy + 3.4], [fx + 16, hy + 0.5, fx + 18.5, hy - 1], [hx - 4, hy + 14, hx - 2, hy + 19]], shade(skin, 0.35), 1);
  // Narrowed eyes; the far brow hoisted in dry disbelief.
  pEye(ctx, fx - 4, hy + 0.5, 4.4, 3.4, { iris: '#6a86a6', look: 0.55, lid: 0.55, skin });
  pEye(ctx, fx + 11, hy - 0.6, 3.2, 3.6, { iris: '#6a86a6', look: 0.55, lid: 0.3, skin });
  form(ctx, smooth([fx - 13, hy - 4, fx - 11, hy - 8.4, fx - 3, hy - 9, fx + 2.6, hy - 6.2, fx - 2, hy - 4.6, fx - 8, hy - 5.4]), fx - 5, hy - 6, 8, grey, { shade: greyD, light: '#ffffff', lw: 1.4 });
  form(ctx, smooth([fx + 6.4, hy - 9, fx + 10, hy - 14.6, fx + 16, hy - 13.4, fx + 18.4, hy - 9.4, fx + 14, hy - 10.4, fx + 9.6, hy - 8]), fx + 12, hy - 11, 7, grey, { shade: greyD, light: '#ffffff', lw: 1.4 });
  // Big bulbous nose with a red tip.
  const nose = smooth([fx + 1.6, hy - 2, fx + 9, hy + 3, fx + 11.6, hy + 7.4, fx + 8.6, hy + 11, fx + 3, hy + 10, fx + 1, hy + 6]);
  form(ctx, nose, fx + 6, hy + 5, 8, skin, { lw: 1.6 });
  wash(ctx, nose, fx + 8, hy + 7, 5, '#ff4a3a', 0.45);
  // Mutton chops joining the moustache.
  form(ctx, smooth([hx - R * 0.7, hy + R * 0.05, hx - R * 0.35, hy + R * 0.2, hx - R * 0.15, hy + R * 0.75, hx - R * 0.5, hy + R * 0.95, hx - R * 0.85, hy + R * 0.55]), hx - R * 0.5, hy + R * 0.5, R * 0.5, grey, { shade: greyD, light: '#ffffff', lw: 1.6 });
  // THE moustache: a walrus centre with handlebar wings curling up.
  const mx = fx + 5;
  const my = hy + 13;
  // Dry little mouth peeking out underneath.
  strokes(ctx, [[mx - 5, my + 8.6, mx, my + 7.6, mx + 5, my + 8.8]], INK, 1.4);
  const lobe = (d: number) =>
    smooth([mx - d, my - 5.2, mx + d * 10, my - 6, mx + d * 24, my - 5, mx + d * 37, my - 9, mx + d * 45, my - 18, mx + d * 44, my - 23, mx + d * 40, my - 15, mx + d * 29, my + 2, mx + d * 15, my + 6.6, mx + d * 2, my + 4.4]);
  for (const d of [-1, 1]) {
    const L = lobe(d);
    form(ctx, L, mx + d * 14, my - 4, 22, grey, { shade: greyD, light: '#ffffff', lw: 1.9, so: [1.2, 2.2], lo: [0.8, 1.2] });
    strokes(ctx, [[mx + d * 3, my - 1, mx + d * 20, my, mx + d * 38, my - 11], [mx + d * 5, my + 2.4, mx + d * 20, my + 3, mx + d * 32, my - 3]], greyD, 1);
  }
  strokes(ctx, [[mx - 12, my - 2.4, mx - 24, my - 4]], '#ffffff', 1.4, 0.8);
  // Bicorne: wide, gold-edged, with a cockade and a white plume.
  const hatY = hy - R * 0.72;
  const plume = smooth([hx + 10, hatY - 12, hx + 2, hatY - 24, hx - 2, hatY - 36, hx + 8, hatY - 30, hx + 14, hatY - 38, hx + 16, hatY - 28, hx + 24, hatY - 34, hx + 20, hatY - 20, hx + 16, hatY - 10]);
  form(ctx, plume, hx + 12, hatY - 24, 10, '#fbf4e4', { shade: '#d7cbb0', light: '#ffffff', lw: 1.5, so: [1.4, 1.8] });
  strokes(ctx, [[hx + 12, hatY - 12, hx + 6, hatY - 26, hx + 2, hatY - 33], [hx + 13, hatY - 12, hx + 14, hatY - 26, hx + 14, hatY - 35], [hx + 14, hatY - 12, hx + 20, hatY - 24, hx + 22, hatY - 31]], '#c9bc9e', 0.9);
  const hat = smooth([hx - 44, hatY + 2, hx - 30, hatY - 4, hx - 12, hatY - 20, hx + 8, hatY - 24, hx + 26, hatY - 18, hx + 44, hatY - 4, hx + 50, hatY + 2, hx + 30, hatY + 4, hx + 4, hatY + 6, hx - 24, hatY + 6]);
  form(ctx, hat, hx, hatY - 8, 36, coat, { shade: coatD, light: coatL });
  ctx.save();
  ctx.clip(hat);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 3.4;
  ctx.stroke(hat);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.stroke(hat);
  // Cockade rosette.
  const cx = hx + 16;
  const cy = hatY - 6;
  flat(ctx, circle(cx, cy, 6.4), C.blue, INK, 1.4);
  flat(ctx, circle(cx, cy, 4.4), C.cream, INK, 0.9);
  flat(ctx, circle(cx, cy, 2.4), C.gold, INK, 0.9);
  strokes(ctx, [[cx - 6, cy, cx + 6, cy], [cx, cy - 6, cx, cy + 6]], rgba(INK, 0.3), 0.6);
  // Gloved hand on the brass-knobbed cane (that knee).
  strokes(ctx, [[37, 6, 37, -14]], INK, 5.4);
  strokes(ctx, [[37, 6, 37, -14]], C.woodShade, 3.2);
  form(ctx, ellipse(37, -21, 5.4, 4.4), 36, -22, 5, C.gold, { shade: C.goldShade, light: C.goldLight, lw: 1.6, so: [1, 1.2] });
  flat(ctx, circle(35.2, -22.6, 1.1), '#fffbe0', false);
  const glove = smooth([29, -16, 33, -18.4, 42, -18, 46, -14, 45, -6, 36, -4, 30, -7]);
  form(ctx, glove, 37, -12, 9, '#fbf4e4', { shade: '#d7cbb0', light: '#ffffff', lw: 1.8, so: [1.2, 1.6] });
  strokes(ctx, [[32, -14, 41, -14.4], [32, -10.4, 42, -10.4], [33, -7, 42, -7]], '#c9bc9e', 1);
  form(ctx, ellipse(30.4, -12, 2.8, 4.4, 0.3), 30, -12, 3, '#fbf4e4', { shade: '#d7cbb0', lw: 1.4, so: [0.6, 0.8] });
}

// ================================================================ Pip

function pip(ctx: Ctx): void {
  const skin = '#f6caa2';
  const hairC = '#b07a44';
  const hx = -6;
  const hy = -58;
  const R = 22;
  const fx = hx + 7;
  // The lantern-pole, taller than they are.
  strokes(ctx, [[40, 6, 38, -60, 40, -100]], INK, 5.2);
  strokes(ctx, [[40, 6, 38, -60, 40, -100]], C.wood, 3);
  strokes(ctx, [[40, -100, 34, -106, 27, -101]], INK, 3.6);
  strokes(ctx, [[40, -100, 34, -106, 27, -101]], C.iron, 1.8);
  // Hanging lantern, lit.
  const lx = 27;
  const ly = -88;
  glow(ctx, lx, ly, 22, C.fireLight, 0.5);
  strokes(ctx, [[27, -101, 27, -98]], INK, 1.2);
  form(ctx, smooth([lx - 5, ly - 9, lx + 5, ly - 9, lx + 3, ly - 12, lx - 3, ly - 12]), lx, ly - 10, 5, '#d9a441', { lw: 1.4 });
  const glass = rrect(lx - 5, ly - 9, 10, 15, 2);
  ctx.fillStyle = rgrad(ctx, lx, ly - 1, 9, [
    [0, '#fffbe0'],
    [0.5, '#ffe08a'],
    [1, '#f2a43a'],
  ]);
  ctx.fill(glass);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke(glass);
  blob(ctx, smooth([lx - 2, ly + 3, lx, ly - 5, lx + 2, ly + 3]), { fill: C.fire, shade: '#c0461c', light: '#fffbe0', lw: 0.8 });
  strokes(ctx, [[lx, ly - 9, lx, ly + 6], [lx - 5, ly - 1, lx + 5, ly - 1]], '#a8782a', 1.2);
  form(ctx, rrect(lx - 6, ly + 5, 12, 3, 1), lx, ly + 6, 6, '#d9a441', { lw: 1.4 });
  // Bust: a coat too big, a blue vest, a striped scarf.
  const bust = bustPath(-28, 2, 46);
  form(ctx, bust, -4, -14, 42, '#8a6a4a', { shade: '#5e452c', light: '#b08e66' });
  ctx.save();
  ctx.clip(bust);
  flat(ctx, smooth([-12, -30, 16, -30, 14, 4, -10, 4]), C.blue, false);
  for (let i = 0; i < 3; i++) flat(ctx, circle(2, -14 + i * 7, 1.6), C.gold, INK, 0.9);
  // Big lapels.
  form(ctx, smooth([-14, -30, -2, -18, -10, 4, -22, 4]), -12, -12, 10, '#9a7a56', { shade: '#5e452c', lw: 1.6 });
  form(ctx, smooth([18, -30, 8, -18, 14, 4, 26, 4]), 16, -12, 10, '#9a7a56', { shade: '#5e452c', lw: 1.6 });
  ctx.restore();
  // Scarf: red and yellow stripes, one end dangling.
  const scarf = smooth([-14, -34, 2, -30, 20, -34, 22, -26, 4, -22, -14, -26]);
  form(ctx, scarf, 2, -28, 14, C.red, { shade: C.redShade, lw: 1.8 });
  ctx.save();
  ctx.clip(scarf);
  for (let x = -16; x < 24; x += 6) flat(ctx, rrect(x, -36, 2.6, 16, 0), C.gold, false);
  ctx.restore();
  const tail = smooth([12, -26, 18, -26, 18, -8, 12, -8]);
  form(ctx, tail, 15, -18, 8, C.red, { shade: C.redShade, lw: 1.6 });
  ctx.save();
  ctx.clip(tail);
  for (let y = -24; y < -6; y += 5) flat(ctx, rrect(10, y, 10, 2, 0), C.gold, false);
  ctx.restore();
  // Head: rounder and younger.
  pEar(ctx, hx - 9, hy + 3, 5.2, skin);
  const head = headPath(hx, hy, R, 0.92, 0.95);
  form(ctx, head, hx, hy, R, skin);
  wash(ctx, head, fx - 6, hy + 8, 8, '#ff6a5a', 0.4);
  wash(ctx, head, fx + 13, hy + 6, 6, '#ff6a5a', 0.35);
  // Soot smudge (lamplighter's badge of office).
  wash(ctx, head, fx - 9, hy + 11, 5.5, '#4a4048', 0.55);
  strokes(ctx, [[fx - 12, hy + 10, fx - 6, hy + 12.4]], rgba('#4a4048', 0.5), 1.6);
  freckles(ctx, [fx - 8, hy + 5, fx - 5, hy + 7, fx - 2, hy + 5, fx + 1, hy + 3.6, fx + 3, hy + 5.6, fx + 9, hy + 4, fx + 11, hy + 6, fx - 6, hy + 3.6, fx + 6, hy + 3], '#c0663a', 0.75);
  // Huge eager eyes, brows up.
  pEye(ctx, fx - 4.6, hy - 0.4, 5.8, 5.4, { iris: '#8a5a2a', look: 0.5, lash: 0, skin });
  pEye(ctx, fx + 11, hy - 1.4, 4, 5.2, { iris: '#8a5a2a', look: 0.5, lash: 0, skin });
  pBrow(ctx, fx - 11, hy - 10.6, fx - 6, hy - 14.4, fx + 0.4, hy - 14.6, 2, shade(hairC, 0.35));
  pBrow(ctx, fx + 7.6, hy - 14.8, fx + 11.6, hy - 15.6, fx + 16, hy - 12.4, 1.8, shade(hairC, 0.35));
  const nose = smooth([fx + 2.4, hy + 1, fx + 7.6, hy + 5.4, fx + 6.6, hy + 7.6, fx + 3, hy + 7.4]);
  form(ctx, nose, fx + 5, hy + 4.6, 5, skin, { lw: 1.3 });
  // Gap-toothed open grin.
  const m = smooth([fx - 4, hy + 11, fx + 4, hy + 12, fx + 12, hy + 10, fx + 9, hy + 16, fx + 3.6, hy + 18.4, fx - 1.6, hy + 15.4]);
  flat(ctx, m, '#6a1f22', INK, 1.5);
  ctx.save();
  ctx.clip(m);
  flat(ctx, rrect(fx - 4, hy + 9, 7, 4.4, 1), '#fffaf0', false);
  flat(ctx, rrect(fx + 4.4, hy + 9, 7, 4, 1), '#fffaf0', false);
  flat(ctx, ellipse(fx + 3.6, hy + 18, 5, 3), '#e0606a', false);
  ctx.restore();
  // Scruffy hair poking out under the cap.
  for (const [x, y, a] of [
    [hx - R * 0.85, hy - R * 0.05, 2.4],
    [hx - R * 0.95, hy + R * 0.3, 2.7],
    [hx - R * 0.55, hy - R * 0.35, 2.2],
    [hx + R * 0.9, hy - R * 0.35, 0.4],
  ] as const) {
    form(ctx, smooth([x - 3, y - 2, x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + 3, y + 2]), x, y, 5, hairC, { lw: 1.3 });
  }
  form(ctx, smooth([hx - R * 0.2, hy - R * 0.55, hx + R * 0.4, hy - R * 0.42, hx + R * 0.15, hy - R * 0.25, hx + R * 0.6, hy - R * 0.2, hx + R * 0.3, hy - R * 0.05, hx - R * 0.3, hy - R * 0.35]), hx + 4, hy - 8, 8, hairC, { lw: 1.3 });
  // The oversized cap: a puffy crown that slumps to one side, brim over the brow.
  const capY = hy - R * 0.55 - 5;
  const crown = smooth([hx - R * 1.35, capY + 6, hx - R * 1.45, capY - 6, hx - R * 0.9, capY - 18, hx + R * 0.1, capY - 22, hx + R * 1.0, capY - 16, hx + R * 1.3, capY - 4, hx + R * 1.0, capY + 4, hx - R * 0.2, capY + 6]);
  form(ctx, crown, hx - 4, capY - 10, R * 1.3, '#6c7c8e', { shade: '#45505e', light: '#9aa8b8' });
  strokes(ctx, [[hx + R * 0.1, capY - 21, hx - R * 0.2, capY - 8, hx - R * 0.3, capY + 4], [hx + R * 0.1, capY - 21, hx + R * 0.5, capY - 8, hx + R * 0.7, capY + 3], [hx + R * 0.1, capY - 21, hx - R * 0.9, capY - 10, hx - R * 1.2, capY + 2]], '#45505e', 1.1);
  form(ctx, circle(hx + R * 0.1, capY - 21.6, 2.4), hx + R * 0.1, capY - 22, 3, '#45505e', { lw: 1.2 });
  const brim = smooth([hx + R * 0.1, capY + 2, hx + R * 1.0, capY - 2, hx + R * 1.6, capY + 3, hx + R * 1.35, capY + 7, hx + R * 0.4, capY + 6]);
  form(ctx, brim, hx + R * 0.9, capY + 3, R * 0.7, '#55626f', { shade: '#3a4450', light: '#8a98a8', lw: 1.8 });
  // Fingerless-gloved hand on the pole.
  form(ctx, smooth([30, -30, 38, -34, 46, -30, 46, -18, 36, -16, 30, -20]), 38, -25, 9, '#7a5a3a', { shade: '#4e3820', lw: 1.8 });
  for (let i = 0; i < 3; i++) form(ctx, ellipse(33 + i * 4.4, -33, 2.2, 2.6), 33 + i * 4.4, -33, 3, skin, { lw: 1.2 });
}

registerSprite('portrait:hadrick', { ...BOX, paint: hadrick });
registerSprite('portrait:pip', { ...BOX, paint: pip });
