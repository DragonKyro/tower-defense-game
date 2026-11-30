// REFERENCE SPRITE — read this before painting other characters.
// Gnashfang Scrapper: a wiry goblin with swept-back ears, a toothy grin and a
// rusty knife. Small enemy: ~30px tall. Faces right; anchor at the feet.
//
// Structure every character painter follows:
//   1. work out pose numbers from (state, p)
//   2. ground shadow (outside any death rotation)
//   3. far limbs (darker) -> body -> near limbs -> head -> held item
//   4. death: tip over around the feet + fade (kit.fade)

import { registerSprite, type Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, fade, flat, groundShadow, limb, smooth, swing, wave, type Ctx } from '../kit';
import { C, INK, shade } from '../palette';
import { fadeOut } from './_rig1';

const SKIN = C.goblin;
const SKIN_D = C.goblinShade;
const TUNIC = '#9a6a3c';

function leg(ctx: Ctx, hx: number, hy: number, a: number, far: boolean): void {
  const fx = hx + Math.sin(a) * 8;
  const fy = hy + Math.cos(a) * 8;
  const col = far ? shade(SKIN, 0.25) : SKIN;
  limb(ctx, hx, hy, fx, fy - 1, 2.1, { fill: col, shade: SKIN_D });
  // Big floppy foot.
  blob(ctx, ellipse(fx + 2, fy - 0.5, 3.6, 1.9), { fill: far ? shade(C.leather, 0.3) : C.leather, lw: 1.3 });
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  let legA = 0;
  let bob = 0;
  let armA = 0.5;
  let lean = 0.12;
  let knife = 0.4; // knife arm angle (radians, 0 = pointing down)
  let earFlick = 0;
  if (state === 'walk') {
    legA = wave(p) * 0.7;
    bob = -Math.abs(wave(p)) * 1.8;
    armA = 0.5 - wave(p) * 0.6;
    knife = 0.5 + wave(p) * 0.5;
    lean = 0.22;
  } else if (state === 'idle') {
    bob = wave(p) * 0.6;
    earFlick = pose.f === 2 ? 0.25 : 0;
  } else if (state === 'attack') {
    const s = swing(p);
    lean = 0.12 + s * 0.22;
    knife = s < 0 ? 0.4 - s * 2.4 : 2.8 - s * 1.2;
  }

  groundShadow(ctx, 11, 4);
  if (state === 'death') {
    const fall = Math.min(1, p * 1.8);
    ctx.translate(-fall * 3, 0);
    ctx.rotate(-fall * 1.4);
  }

  const hipY = -9 + bob;
  // Far leg + far arm first, darker.
  leg(ctx, -1.5, hipY, -legA, true);
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(lean);
  ctx.translate(0, -hipY);
  limb(ctx, -3, hipY - 8, -3 - Math.sin(armA) * 7, hipY - 8 + Math.cos(armA) * 7, 1.8, { fill: shade(SKIN, 0.25), shade: SKIN_D });
  ctx.restore();
  leg(ctx, 1.5, hipY, legA, false);

  // Upper body leans from the hip.
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(lean);
  ctx.translate(0, -hipY);

  // Ragged tunic: potbelly sack with a jagged hem.
  const ty = hipY - 9;
  blob(ctx, smooth([-5, ty - 2, 3, ty - 3, 7, ty + 2, 7, ty + 8, 4, ty + 10.5, 1, ty + 8.5, -2, ty + 10.5, -5, ty + 8.5, -7, ty + 4]), { fill: TUNIC });
  // Rope belt.
  flat(ctx, capsule(-6, ty + 6, 7, ty + 5.5, 0.9), '#d8b878', INK, 0.9);

  // Head: big, round, tilted forward.
  const hx = 3;
  const hy = ty - 8;
  // Far ear peeking over the head.
  blob(ctx, smooth([hx - 2, hy - 6, hx - 9, hy - 14 - earFlick * 6, hx - 6, hy - 5]), { fill: shade(SKIN, 0.2), shade: SKIN_D });
  blob(ctx, ellipse(hx, hy, 8.5, 7.6), { fill: SKIN, shade: SKIN_D, so: [2.2, 2.6] });
  // Near ear: long, swept back.
  blob(ctx, smooth([hx - 5, hy - 2, hx - 17, hy - 8 + earFlick * 4, hx - 15, hy - 5, hx - 6, hy + 3]), { fill: SKIN, shade: SKIN_D });
  flat(ctx, smooth([hx - 7, hy - 0.5, hx - 14, hy - 5.5, hx - 7.5, hy + 1.5]), '#d98f7a', false);
  // Pointy nose.
  blob(ctx, smooth([hx + 6, hy - 2, hx + 13, hy + 1.5, hx + 6.5, hy + 2.5]), { fill: SKIN, shade: SKIN_D, so: [0.6, 1] });
  // Angry brow + eyes (yellow, slit pupils).
  flat(ctx, ellipse(hx + 4.6, hy - 2.2, 2.3, 2), '#ffe24a', INK, 0.9);
  flat(ctx, ellipse(hx + 5.2, hy - 2, 0.7, 1.4), INK, false);
  flat(ctx, ellipse(hx + 0.4, hy - 2.4, 1.7, 1.6), '#f2cf3c', INK, 0.8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(hx - 1.5, hy - 5.2);
  ctx.lineTo(hx + 7, hy - 3.6);
  ctx.stroke();
  // Toothy grin.
  const grin = state === 'attack' ? 1.6 : 1;
  flat(ctx, smooth([hx + 1, hy + 3, hx + 9.5, hy + 2.5, hx + 6, hy + 3 + 2.6 * grin]), '#5a1e1a', INK, 1);
  ctx.fillStyle = '#fff8e0';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(hx + 2.4 + i * 2.2, hy + 3);
    ctx.lineTo(hx + 3.4 + i * 2.2, hy + 4.6);
    ctx.lineTo(hx + 4.2 + i * 2.2, hy + 2.9);
    ctx.fill();
  }

  // Near arm + rusty knife.
  const sx = 3;
  const sy = ty + 1;
  const ex = sx + Math.sin(knife) * 7.5;
  const ey = sy + Math.cos(knife) * 7.5;
  ctx.save();
  ctx.translate(ex, ey);
  ctx.rotate(-knife);
  blob(ctx, smooth([-1.3, 0, 1.3, 0, 1.6, 9, 0, 11.5, -1, 8]), { fill: '#b9b4a8', shade: '#7d6e5e', lw: 1.2 });
  flat(ctx, capsule(-2.2, 0, 2.2, 0, 1), C.brownShade, INK, 0.9);
  ctx.restore();
  limb(ctx, sx, sy, ex, ey, 1.9, { fill: SKIN, shade: SKIN_D });
  flat(ctx, circle(ex, ey, 1.9), SKIN, INK, 1);

  ctx.restore();
  // Frame-wide fade (a globalAlpha fade leaves kit.blob highlight crescents behind).
  if (state === 'death') fadeOut(ctx, fade(p));
}

registerSprite('enemy:gnasher', {
  w: 80,
  h: 60,
  ax: 44,
  ay: 50,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  paint,
});
