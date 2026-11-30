// Dialogue / HUD busts for the three heroes. 112x112, anchor (56, 112),
// single frame. Each one is a head-and-shoulders painting facing 3/4 right.
//   brenna — big freckled grin, copper fringe, braid over the pauldron,
//            her shield rim behind her shoulder.
//   wren   — hood up, half-lidded smirk, Pudding glaring from her shoulder.
//   oswin  — kind crinkled eyes, magnificent brows and beard, lit warm by
//            the beacon-ember on his staff.

import { registerSprite } from '../../sprites';
import { blob, capsule, circle, ellipse, flat, glow, rgrad, smooth, TAU, type Ctx } from '../kit';
import { C, INK, rgba, shade, tint } from '../palette';
import { beaconFlame, rivets } from './rig';
import { bustPath, form, freckles, headPath, P_LW, pBrow, pEar, pEye, strokes, wash } from './portrait_kit';

const BOX = { w: 112, h: 112, ax: 56, ay: 112, frames: { idle: 1 } };

// ================================================================ Brenna

function brenna(ctx: Ctx): void {
  const skin = '#f4c6a0';
  const hair = '#cf5229';
  const hairD = '#8f3219';
  const hairL = '#f39a5c';
  const hx = -3;
  const hy = -64;
  const R = 24;
  const fx = hx + 7;
  // Shield rim behind her far shoulder.
  ctx.save();
  ctx.translate(-31, -36);
  ctx.rotate(-0.2);
  blob(ctx, ellipse(-2.6, 0, 20, 24), { fill: C.goldShade, light: false, lw: P_LW });
  form(ctx, ellipse(0, 0, 20, 24), -4, -6, 22, C.blue, { lw: P_LW });
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 4;
  ctx.stroke(ellipse(0, 0, 17.4, 21.4));
  rivets(ctx, [0, -21.4, 15, -13, 17.4, 2, -15, -13], 1.1, C.goldLight);
  ctx.strokeStyle = INK;
  ctx.lineWidth = P_LW;
  ctx.stroke(ellipse(0, 0, 20, 24));
  beaconFlame(ctx, 2, -2, 7, C.gold, C.goldLight, 1.5);
  ctx.restore();
  // Back hair mass.
  form(ctx, smooth([hx - R * 1.05, hy + R * 0.7, hx - R * 1.2, hy - R * 0.3, hx - R * 0.7, hy - R * 1.15, hx + R * 0.3, hy - R * 1.22, hx + R * 0.95, hy - R * 0.7, hx + R * 0.6, hy + R * 0.2, hx - R * 0.4, hy + R * 0.95]), hx - 4, hy - 6, R * 1.2, hair, { shade: hairD, light: hairL });
  // Neck.
  form(ctx, smooth([hx - 6, hy + 14, hx + 12, hy + 16, hx + 14, hy + 36, hx - 8, hy + 36]), hx + 3, hy + 22, 14, shade(skin, 0.08));
  // Bust: blue surcoat, mail collar, steel pauldrons.
  const bust = bustPath(-30, 4, 46);
  form(ctx, bust, 0, -14, 40, C.blue, { shade: C.blueShade });
  ctx.save();
  ctx.clip(bust);
  flat(ctx, smooth([-12, -32, 20, -32, 14, -14, -6, -14]), '#a9b3c2', false);
  ctx.strokeStyle = '#76819a';
  ctx.lineWidth = 0.8;
  for (let y = -31; y < -14; y += 2.2) {
    ctx.beginPath();
    for (let x = -12; x < 22; x += 2.4) {
      ctx.moveTo(x - 1.2, y);
      ctx.arc(x, y, 1.2, Math.PI, 0, true);
    }
    ctx.stroke();
  }
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.quadraticCurveTo(4, -10, 22, -30);
  ctx.stroke();
  ctx.restore();
  // Far pauldron (left), near pauldron (right).
  form(ctx, smooth([-50, -8, -48, -26, -34, -34, -20, -30, -18, -18, -30, -10]), -36, -24, 18, shade(C.steel, 0.12), { shade: C.steelShade, light: C.steelLight });
  const pn = smooth([16, -16, 20, -32, 36, -38, 50, -30, 54, -12, 40, -4, 24, -6]);
  form(ctx, pn, 34, -24, 22, C.steel, { shade: C.steelShade, light: C.steelLight });
  strokes(ctx, [[18, -14, 36, -2, 53, -14]], C.gold, 3);
  strokes(ctx, [[22, -27, 34, -35, 46, -30]], C.steelLight, 1.4, 0.9);
  rivets(ctx, [26, -10, 36, -7, 46, -10], 1.1, C.goldLight);
  // The braid falls from behind her ear over her near shoulder.
  for (let i = 8; i >= 0; i--) {
    const t = i / 8;
    const x = hx - R * 0.62 - t * 18 + Math.sin(t * 3) * 2;
    const y = hy + R * 0.55 + t * 36;
    const r = 5.6 - t * 1.4;
    form(ctx, ellipse(x, y, r * 1.05, r * 1.25, -0.5), x - 1, y - 1, r * 1.4, i % 2 ? hair : tint(hair, 0.06), { shade: hairD, light: hairL, lw: 1.6 });
  }
  flat(ctx, capsule(hx - R * 0.62 - 20, hy + R * 0.55 + 38, hx - R * 0.62 - 15, hy + R * 0.55 + 40, 2.3), C.gold, INK, 1.2);
  blob(ctx, smooth([hx - R * 0.62 - 21, hy + R * 0.55 + 40, hx - R * 0.62 - 15, hy + R * 0.55 + 42, hx - R * 0.62 - 20, hy + R * 0.55 + 48, hx - R * 0.62 - 23, hy + R * 0.55 + 46]), { fill: hair, shade: hairD, lw: 1.4 });
  // Head.
  pEar(ctx, hx - 9, hy + 3, 5.4, skin);
  const head = headPath(hx, hy, R, 1, 1);
  form(ctx, head, hx, hy, R, skin, { lw: P_LW });
  wash(ctx, head, fx - 6, hy + 9, 9, '#ff6a5a', 0.35);
  wash(ctx, head, fx + 15, hy + 7, 6, '#ff6a5a', 0.3);
  wash(ctx, head, hx + R * 0.9, hy + R * 0.5, 14, '#ffb37a', 0.35);
  freckles(ctx, [fx - 9, hy + 6, fx - 6, hy + 8, fx - 3, hy + 6, fx + 1, hy + 4.5, fx + 3, hy + 6.5, fx + 11, hy + 5, fx + 13, hy + 7, fx - 7, hy + 4], '#c0663a', 0.75);
  // Eyes (green), brows, nose.
  pEye(ctx, fx - 4.5, hy - 1, 5.2, 4.4, { iris: '#4c9a46', look: 0.45, smile: 0.55, lash: 1, skin });
  pEye(ctx, fx + 11.5, hy - 2, 3.6, 4.2, { iris: '#4c9a46', look: 0.45, smile: 0.55, lash: 1, skin });
  pBrow(ctx, fx - 11, hy - 8, fx - 5, hy - 12.5, fx + 1, hy - 10.5, 2.6, hairD);
  pBrow(ctx, fx + 7.5, hy - 11, fx + 12, hy - 13.5, fx + 16.5, hy - 10.5, 2.2, hairD);
  // Little scar through the far brow.
  strokes(ctx, [[fx + 11, hy - 15, fx + 13, hy - 9]], '#e7a07a', 1.1);
  const nose = smooth([fx + 2.4, hy - 1, fx + 8.6, hy + 5, fx + 8.6, hy + 7.6, fx + 4.6, hy + 8.4, fx + 2.6, hy + 6]);
  form(ctx, nose, fx + 5, hy + 4, 6, skin, { lw: 1.4 });
  flat(ctx, ellipse(fx + 4.6, hy + 7.4, 1.4, 0.8), shade(skin, 0.4), false);
  // Big open grin.
  const m = smooth([fx - 6, hy + 11.6, fx + 3, hy + 12.6, fx + 13.6, hy + 10.4, fx + 11, hy + 16, fx + 4, hy + 20, fx - 2.6, hy + 16.4]);
  flat(ctx, m, '#6a1f22', INK, 1.6);
  ctx.save();
  ctx.clip(m);
  flat(ctx, smooth([fx - 6, hy + 11, fx + 14, hy + 9.6, fx + 12, hy + 14, fx - 4, hy + 14.6]), '#fffaf0', false);
  strokes(ctx, [[fx + 1, hy + 11.6, fx + 1.4, hy + 14.2], [fx + 6, hy + 11.4, fx + 6.2, hy + 14]], '#d9cfc0', 0.7);
  flat(ctx, ellipse(fx + 4, hy + 19, 6, 3.4), '#e0606a', false);
  ctx.restore();
  strokes(ctx, [[fx - 7.4, hy + 10.6, fx - 5.6, hy + 12.4], [fx + 14.6, hy + 9.4, fx + 13, hy + 11]], INK, 1.3);
  // Fringe sweeping across the brow + locks over the ear.
  const fringe = smooth([hx - R * 0.95, hy - R * 0.1, hx - R * 0.85, hy - R * 0.75, hx - R * 0.2, hy - R * 1.12, hx + R * 0.55, hy - R * 1.0, hx + R * 1.02, hy - R * 0.45, hx + R * 0.9, hy - R * 0.2, hx + R * 0.45, hy - R * 0.5, hx, hy - R * 0.4, hx - R * 0.35, hy - R * 0.62, hx - R * 0.5, hy - R * 0.1, hx - R * 0.62, hy + R * 0.42]);
  form(ctx, fringe, hx - 2, hy - R * 0.7, R * 0.9, hair, { shade: hairD, light: hairL });
  strokes(ctx, [[hx - R * 0.6, hy - R * 0.8, hx, hy - R * 1.0, hx + R * 0.7, hy - R * 0.62], [hx - R * 0.3, hy - R * 0.9, hx + R * 0.3, hy - R * 0.85, hx + R * 0.85, hy - R * 0.35], [hx - R * 0.8, hy - R * 0.3, hx - R * 0.6, hy - R * 0.7, hx - R * 0.2, hy - R * 0.95]], hairD, 1.1);
  strokes(ctx, [[hx - R * 0.45, hy - R * 0.95, hx, hy - R * 1.04, hx + R * 0.4, hy - R * 0.92]], hairL, 1.6, 0.9);
  beaconFlame(ctx, hx - R * 0.55, hy - R * 0.25, 3, C.gold, C.goldLight, 1);
}

// ================================================================ Wren

function wren(ctx: Ctx): void {
  const skin = '#f0c29c';
  const cloak = '#c8622c';
  const cloakD = '#8a3b1b';
  const cloakL = '#ee9654';
  const hairC = '#a8442a';
  const hx = 0;
  const hy = -62;
  const R = 23;
  const fx = hx + 7;
  // Arrow fletchings over her shoulder (the quiver on her back).
  for (const [x, y, c] of [
    [30, -50, C.red],
    [36, -47, '#fbf4e4'],
    [41, -43, C.red],
  ] as const) {
    strokes(ctx, [[x - 6, y + 14, x, y]], INK, 2.6);
    strokes(ctx, [[x - 6, y + 14, x, y]], '#d9b27a', 1.2);
    form(ctx, smooth([x - 2, y + 3, x + 1, y - 7, x + 4, y - 6, x + 2, y + 4]), x + 1, y - 1, 4, c, { lw: 1.3, so: [0.6, 0.8] });
  }
  // Hood back + drooping point.
  const hood = smooth([hx - R * 1.3, hy + R * 1.2, hx - R * 1.45, hy - R * 0.2, hx - R * 1.9, hy - R * 0.75, hx - R * 1.0, hy - R * 1.2, hx - R * 0.1, hy - R * 1.5, hx + R * 0.85, hy - R * 1.2, hx + R * 1.3, hy - R * 0.4, hx + R * 1.2, hy + R * 0.6, hx + R * 0.8, hy + R * 1.3]);
  form(ctx, hood, hx - 6, hy - 10, R * 1.6, cloak, { shade: cloakD, light: cloakL });
  // Mantle over the shoulders with a gold leaf clasp.
  const bust = bustPath(-30, 4, 48);
  form(ctx, bust, -4, -16, 42, cloak, { shade: cloakD, light: cloakL });
  ctx.save();
  ctx.clip(bust);
  flat(ctx, smooth([-10, -34, 18, -34, 12, -10, -4, -10]), '#5b7f3a', false);
  strokes(ctx, [[-8, -30, 4, -14, 16, -30]], '#3e5a28', 2);
  strokes(ctx, [[-40, -12, -26, -18, -12, -8], [24, -10, 36, -18, 48, -8]], cloakD, 1.4);
  ctx.restore();
  blob(ctx, smooth([14, -24, 22, -30, 24, -20, 18, -16]), { fill: C.gold, shade: C.goldShade, light: C.goldLight, lw: 1.4 });
  strokes(ctx, [[15, -22, 22, -27]], C.goldShade, 0.9);
  // Neck in hood shadow.
  form(ctx, smooth([hx - 5, hy + 12, hx + 12, hy + 14, hx + 13, hy + 33, hx - 6, hy + 33]), hx + 3, hy + 22, 13, shade(skin, 0.2));
  // Head.
  const head = headPath(hx, hy, R, 0.96, 1);
  form(ctx, head, hx, hy, R, skin, { lw: P_LW });
  wash(ctx, head, fx - 6, hy + 8, 8, '#ff6a5a', 0.25);
  wash(ctx, head, fx + 14, hy + 6, 6, '#ff6a5a', 0.2);
  // Hood shadow across the top of the face.
  wash(ctx, head, hx + 6, hy - R * 0.95, R * 1.1, '#5a2418', 0.55);
  freckles(ctx, [fx - 6, hy + 5, fx - 3, hy + 6, fx + 1, hy + 4, fx + 10, hy + 4.5, fx + 12, hy + 6], '#b8643a', 0.6);
  // Half-lidded amber eyes; far brow cocked.
  pEye(ctx, fx - 4.5, hy - 0.5, 5, 4.2, { iris: '#c98a2a', look: 0.6, lid: 0.42, lash: 1, skin });
  pEye(ctx, fx + 11, hy - 1.4, 3.4, 4, { iris: '#c98a2a', look: 0.6, lid: 0.36, lash: 1, skin });
  pBrow(ctx, fx - 10.5, hy - 6.5, fx - 4.5, hy - 8, fx + 1, hy - 7, 2.2, shade(hairC, 0.3));
  pBrow(ctx, fx + 7.5, hy - 9.5, fx + 11.5, hy - 13, fx + 16, hy - 11, 2, shade(hairC, 0.3));
  const nose = smooth([fx + 2, hy - 0.5, fx + 8, hy + 5, fx + 7.6, hy + 7.4, fx + 3.6, hy + 7.6]);
  form(ctx, nose, fx + 5, hy + 4, 6, skin, { lw: 1.3 });
  // Smirk: one corner up, with a dimple.
  strokes(ctx, [[fx - 2.5, hy + 13.4, fx + 5, hy + 14.6, fx + 12.4, hy + 10.6]], INK, 1.7);
  strokes(ctx, [[fx + 12.6, hy + 9.4, fx + 13.8, hy + 11.6]], INK, 1.1);
  strokes(ctx, [[fx + 1, hy + 16.4, fx + 6, hy + 17, fx + 9, hy + 15.4]], shade(skin, 0.3), 1);
  // Small scar on the chin.
  strokes(ctx, [[fx + 3, hy + 20, fx + 6, hy + 22.5]], '#e2a07c', 1);
  // Auburn strands from under the hood.
  form(ctx, smooth([hx - R * 0.7, hy - R * 0.45, hx + R * 0.1, hy - R * 0.85, hx + R * 0.95, hy - R * 0.55, hx + R * 0.55, hy - R * 0.38, hx + R * 0.1, hy - R * 0.5, hx - R * 0.3, hy - R * 0.2]), hx, hy - R * 0.6, R * 0.8, hairC, { lw: 1.6 });
  form(ctx, smooth([hx - R * 0.62, hy - R * 0.34, hx - R * 0.42, hy + R * 0.1, hx - R * 0.5, hy + R * 0.5, hx - R * 0.36, hy + R * 0.95, hx - R * 0.58, hy + R * 0.6, hx - R * 0.72, hy + R * 0.1]), hx - R * 0.55, hy + 4, R * 0.5, shade(hairC, 0.1), { lw: 1.4 });
  strokes(ctx, [[hx - R * 0.3, hy - R * 0.6, hx + R * 0.3, hy - R * 0.7, hx + R * 0.7, hy - R * 0.5]], tint(hairC, 0.4), 1.2, 0.8);
  // Hood rim framing the face.
  const rim = smooth([hx - R * 1.05, hy + R * 0.9, hx - R * 1.05, hy - R * 0.5, hx - R * 0.35, hy - R * 1.2, hx + R * 0.6, hy - R * 1.08, hx + R * 1.12, hy - R * 0.62, hx + R * 1.18, hy - R * 0.35, hx + R * 0.7, hy - R * 0.72, hx - R * 0.1, hy - R * 0.82, hx - R * 0.62, hy - R * 0.4, hx - R * 0.72, hy + R * 0.4, hx - R * 0.5, hy + R * 1.05]);
  form(ctx, rim, hx - 4, hy - 12, R * 1.2, cloak, { shade: cloakD, light: cloakL });
  strokes(ctx, [[hx - R * 0.85, hy + R * 0.6, hx - R * 0.95, hy - R * 0.5, hx - R * 0.2, hy - R * 1.05]], cloakD, 1.2);
  // Pudding, glaring from her far shoulder.
  pudBust(ctx, -33, -30);
}

/** Big painted Pudding: (x, y) = where his feet grip the shoulder. */
function pudBust(ctx: Ctx, x: number, y: number): void {
  const back = '#8b5a2e';
  const dark = '#5a371b';
  const belly = '#f6e4b9';
  // Tail.
  form(ctx, smooth([x - 8, y - 8, x - 20, y + 2, x - 16, y + 6, x - 4, y - 2]), x - 12, y - 2, 9, dark, { lw: 1.6 });
  strokes(ctx, [[x - 15, y, x - 18, y + 3]], belly, 1.4);
  // Body.
  const body = ellipse(x, y - 13, 11.5, 13.5, 0.1);
  form(ctx, body, x - 2, y - 15, 13, back, { shade: dark, light: tint(back, 0.35) });
  // Breast.
  const br = ellipse(x + 4.5, y - 11, 7, 10, -0.15);
  form(ctx, br, x + 4, y - 13, 9, belly, { shade: '#d9bf8a', light: '#fffaf0', lw: 1.4 });
  freckles(ctx, [x + 3, y - 15, x + 6, y - 12, x + 3.5, y - 8, x + 7.5, y - 17, x + 5.5, y - 5], dark, 0.9);
  // Wing.
  const wing = smooth([x - 10, y - 18, x + 1, y - 20, x + 3, y - 9, x - 2, y + 1, x - 11, y - 6]);
  form(ctx, wing, x - 5, y - 12, 10, back, { shade: dark, light: tint(back, 0.3), lw: 1.6 });
  strokes(ctx, [[x - 7, y - 13, x - 3, y - 9, x - 1, y - 3], [x - 9, y - 9, x - 5, y - 5, x - 4, y]], dark, 1.1);
  // Head: flatter and longer than an owl's, with a hawk's brow ridge.
  const hx = x + 4;
  const hy = y - 28;
  form(ctx, smooth([hx - 8, hy + 3, hx - 7, hy - 5, hx, hy - 8.4, hx + 7, hy - 6.4, hx + 9.4, hy - 1.4, hx + 8, hy + 5, hx, hy + 7]), hx - 1, hy - 1, 9, back, { shade: dark, light: tint(back, 0.4) });
  form(ctx, smooth([hx + 1, hy + 2, hx + 8, hy, hx + 8.6, hy + 5, hx + 2, hy + 7]), hx + 4, hy + 4, 5, belly, { shade: '#d9bf8a', light: false, lw: 1.1 });
  // Dark malar stripe under the eye.
  flat(ctx, smooth([hx + 2, hy - 0.4, hx + 4.4, hy, hx + 4, hy + 5, hx + 2.4, hy + 4.4]), dark, false);
  // Big hooked beak with a yellow cere.
  form(ctx, smooth([hx + 7.4, hy - 3.4, hx + 11, hy - 4, hx + 15.6, hy - 1.6, hx + 15.4, hy + 3.6, hx + 13.6, hy + 6.2, hx + 13, hy + 2.6, hx + 8, hy + 2.4]), hx + 11, hy, 5.5, '#4a3a34', { shade: '#2a1e1a', light: '#7a6a64', lw: 1.4 });
  form(ctx, smooth([hx + 6.6, hy - 3.6, hx + 10.6, hy - 4.4, hx + 10.8, hy - 0.2, hx + 7, hy + 0.6]), hx + 8.6, hy - 2, 3, C.gold, { shade: C.goldShade, light: C.goldLight, lw: 1.2 });
  // Fierce side eye under a heavy brow.
  flat(ctx, circle(hx + 3.4, hy - 2.4, 2.5), C.gold, INK, 1.1);
  flat(ctx, circle(hx + 4, hy - 2.2, 1.45), '#1d1214', false);
  flat(ctx, circle(hx + 3.3, hy - 3, 0.6), '#ffffff', false);
  form(ctx, smooth([hx - 1.6, hy - 4.4, hx + 3, hy - 6.6, hx + 7.4, hy - 4.6, hx + 6.4, hy - 3.2, hx + 2, hy - 4.2]), hx + 3, hy - 5, 4, dark, { lw: 1.1 });
  // Ruffled tuft.
  form(ctx, smooth([hx - 4, hy - 6.4, hx - 8, hy - 11, hx - 2.6, hy - 8.4, hx - 2, hy - 12.6, hx + 0.6, hy - 7.8]), hx - 3, hy - 8, 4, dark, { lw: 1.2 });
  // Yellow toes gripping.
  strokes(ctx, [[x - 2, y - 1, x - 3, y + 2], [x + 3, y - 1, x + 3.4, y + 2]], C.goldShade, 1.6);
}

// ================================================================ Oswin

function oswin(ctx: Ctx): void {
  const skin = '#f0bf98';
  const robe = '#e0702a';
  const robeD = '#a3431c';
  const robeL = '#f7a65c';
  const beard = '#f6f2ea';
  const beardD = '#c8c0b0';
  const hx = -4;
  const hy = -66;
  const R = 23;
  const fx = hx + 7;
  // Staff + ember at the right edge.
  strokes(ctx, [[40, 4, 39, -40, 40, -72]], INK, 5);
  strokes(ctx, [[40, 4, 39, -40, 40, -72]], '#8a5a34', 3);
  const ex = 40;
  const ey = -82;
  glow(ctx, ex, ey, 15, C.fire, 0.6);
  strokes(ctx, [[40, -72, 32.6, -78, 34.4, -90], [40, -72, 47.4, -78, 45.6, -90], [40, -72, 40, -78]], INK, 3.2);
  strokes(ctx, [[40, -72, 32.6, -78, 34.4, -90], [40, -72, 47.4, -78, 45.6, -90], [40, -72, 40, -78]], '#d9a441', 1.6);
  ctx.fillStyle = rgrad(ctx, ex - 1, ey - 1, 7, [
    [0, '#fffbe0'],
    [0.35, C.fireLight],
    [0.8, C.fire],
    [1, '#c0461c'],
  ]);
  ctx.beginPath();
  ctx.arc(ex, ey, 6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  blob(ctx, smooth([ex - 4, ey - 2, ex - 2, ey - 10, ex + 1, ey - 15, ex + 0.4, ey - 9, ex + 4, ey - 2]), { fill: C.fire, shade: '#c0461c', light: C.fireLight, lw: 1.1 });
  // Robe bust with a high gold-trimmed collar.
  const bust = bustPath(-30, 2, 46);
  form(ctx, bust, -6, -16, 42, robe, { shade: robeD, light: robeL });
  ctx.save();
  ctx.clip(bust);
  flat(ctx, smooth([-6, -34, 14, -34, 10, 4, -2, 4]), '#8e2f22', false);
  strokes(ctx, [[-30, -20, -36, -8, -34, 4], [30, -22, 36, -8, 34, 4]], robeD, 1.4);
  ctx.restore();
  form(ctx, smooth([-22, -24, -18, -40, -8, -36, -8, -22]), -15, -30, 10, robe, { shade: robeD, light: robeL, lw: 1.8 });
  form(ctx, smooth([16, -22, 18, -38, 28, -40, 30, -24]), 23, -30, 10, robe, { shade: robeD, light: robeL, lw: 1.8 });
  strokes(ctx, [[-20, -38, -9, -35], [17, -37, 28, -39]], C.gold, 2.4);
  // Hair clouds at the back.
  form(ctx, smooth([hx - R * 0.6, hy - R * 0.3, hx - R * 1.3, hy - R * 0.4, hx - R * 1.5, hy + R * 0.2, hx - R * 1.25, hy + R * 0.75, hx - R * 0.55, hy + R * 0.95, hx - R * 0.3, hy + R * 0.3]), hx - R * 0.9, hy + 2, R * 0.7, beard, { shade: beardD, light: '#ffffff' });
  // Head: a tall bald dome.
  pEar(ctx, hx - 9, hy + 4, 5.6, skin);
  const head = smooth([hx - R * 0.98, hy + R * 0.1, hx - R * 0.95, hy - R * 0.75, hx - R * 0.3, hy - R * 1.22, hx + R * 0.45, hy - R * 1.12, hx + R * 0.95, hy - R * 0.6, hx + R * 1.02, hy + R * 0.05, hx + R * 0.95, hy + R * 0.5, hx + R * 0.5, hy + R * 0.95, hx - R * 0.4, hy + R * 0.85, hx - R * 0.85, hy + R * 0.5]);
  form(ctx, head, hx, hy - 4, R * 1.05, skin);
  // Warm ember light on the right cheek.
  wash(ctx, head, hx + R * 1.2, hy + 2, R * 0.9, '#ff9a4a', 0.45);
  wash(ctx, head, fx - 6, hy + 7, 8, '#ff6a5a', 0.35);
  wash(ctx, head, fx + 14, hy + 5, 6, '#ff6a5a', 0.3);
  // Dome shine + forehead wrinkles.
  flat(ctx, ellipse(hx - R * 0.3, hy - R * 0.85, R * 0.32, R * 0.12, -0.3), rgba('#fffaf0', 0.8), false);
  strokes(ctx, [[fx - 10, hy - 14, fx, hy - 16, fx + 12, hy - 14], [fx - 8, hy - 18.5, fx + 1, hy - 20.4, fx + 10, hy - 18.6]], shade(skin, 0.28), 1.1);
  // Side tufts over the ear.
  form(ctx, smooth([hx - R * 0.8, hy - R * 0.45, hx - R * 0.2, hy - R * 0.3, hx - R * 0.1, hy + R * 0.2, hx - R * 0.55, hy + R * 0.4, hx - R * 1.05, hy + R * 0.1]), hx - R * 0.5, hy - 2, R * 0.5, beard, { shade: beardD, light: '#ffffff', lw: 1.6 });
  // Kind, crinkled eyes.
  pEye(ctx, fx - 4, hy, 4.6, 3.8, { iris: '#6f8fb0', look: 0.4, lid: 0.45, smile: 0.7, skin });
  pEye(ctx, fx + 11, hy - 1, 3.3, 3.6, { iris: '#6f8fb0', look: 0.4, lid: 0.45, smile: 0.7, skin });
  strokes(ctx, [[fx - 11, hy + 1, fx - 13.6, hy - 1], [fx - 11, hy + 3, fx - 13.8, hy + 3.4], [fx + 16, hy + 1, fx + 18, hy - 0.6]], shade(skin, 0.35), 1);
  // Enormous wispy brows.
  for (const [bx, by, s] of [
    [fx - 4, hy - 6.4, 1],
    [fx + 11, hy - 7.4, 0.78],
  ] as const) {
    form(ctx, smooth([bx - 8 * s, by + 1.6, bx - 9.6 * s, by - 2.6, bx - 3 * s, by - 5.2, bx + 4 * s, by - 5.4, bx + 10 * s, by - 2, bx + 12 * s, by + 1.4, bx + 5 * s, by - 0.4, bx, by + 0.6]), bx, by - 2, 8 * s, beard, { shade: beardD, light: '#ffffff', lw: 1.4 });
    strokes(ctx, [[bx - 6 * s, by - 1, bx, by - 3.6, bx + 8 * s, by - 1.4]], beardD, 0.8);
  }
  // Big nose with a rosy tip.
  const nose = smooth([fx + 1.6, hy - 3, fx + 10.4, hy + 5, fx + 10.6, hy + 9, fx + 6, hy + 10.4, fx + 2, hy + 8]);
  form(ctx, nose, fx + 6, hy + 5, 7, skin, { lw: 1.6 });
  wash(ctx, nose, fx + 8, hy + 7, 4, '#ff6a5a', 0.4);
  // The beard: long, fluffy, past the bottom of the frame.
  const bd = smooth([hx - R * 0.55, hy + R * 0.25, hx + R * 0.15, hy + R * 0.75, hx + R * 0.98, hy + R * 0.4, hx + R * 1.15, hy + R * 1.1, hx + R * 1.0, hy + R * 1.9, hx + R * 0.6, hy + R * 2.6, hx + R * 0.25, hy + R * 3.1, hx - R * 0.15, hy + R * 2.7, hx - R * 0.6, hy + R * 2.0, hx - R * 0.85, hy + R * 1.0]);
  form(ctx, bd, hx + 4, hy + R * 1.2, R * 1.3, beard, { shade: beardD, light: '#ffffff' });
  wash(ctx, bd, hx + R * 1.3, hy + R * 1.1, R * 0.9, '#ff9a4a', 0.35);
  strokes(ctx, [[hx + R * 0.3, hy + R * 1.1, hx + R * 0.6, hy + R * 1.8, hx + R * 0.3, hy + R * 2.6], [hx - R * 0.1, hy + R * 1.1, hx + R * 0.1, hy + R * 1.8, hx - R * 0.1, hy + R * 2.4], [hx + R * 0.75, hy + R * 1.0, hx + R * 0.9, hy + R * 1.6, hx + R * 0.7, hy + R * 2.2], [hx - R * 0.45, hy + R * 1.2, hx - R * 0.4, hy + R * 1.6, hx - R * 0.5, hy + R * 2.0]], beardD, 1);
  // Drooping moustache.
  const ms = smooth([fx - 6, hy + 11.6, fx + 2, hy + 8.6, fx + 7, hy + 10, fx + 13, hy + 8.4, fx + 18, hy + 12, fx + 16, hy + 17, fx + 9, hy + 14, fx + 4, hy + 15.6, fx - 4, hy + 17.6]);
  form(ctx, ms, fx + 6, hy + 12, 10, beard, { shade: beardD, light: '#ffffff', lw: 1.6 });
  strokes(ctx, [[fx + 4, hy + 11, fx - 1, hy + 13.6, fx - 4, hy + 16], [fx + 9, hy + 11, fx + 13, hy + 12.6, fx + 15, hy + 15.6]], beardD, 0.9);
  // A small smile under it.
  strokes(ctx, [[fx + 2, hy + 18.4, fx + 6, hy + 20, fx + 10, hy + 18]], INK, 1.3);
}

registerSprite('portrait:brenna', { ...BOX, paint: brenna });
registerSprite('portrait:wren', { ...BOX, paint: wren });
registerSprite('portrait:oswin', { ...BOX, paint: oswin });
