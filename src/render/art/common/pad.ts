// The empty build pad ("strategic point") and its hover glow.

import { registerSprite } from '../../sprites';
import { blob, ellipse, flat, groundShadow, type Ctx } from '../kit';
import { C, INK, shade } from '../palette';

function paintPad(ctx: Ctx, hover: boolean): void {
  groundShadow(ctx, 36, 15, 0.3, 0, 3);
  blob(ctx, ellipse(0, 2, 32, 14), { fill: C.stoneShade, light: false });
  blob(ctx, ellipse(0, 0, 30, 12.5), { fill: hover ? '#e3d3a5' : C.stone, so: [1, 1.6] });
  // Flagstones.
  ctx.strokeStyle = shade(C.stone, 0.35);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 6.5, 0, 0, Math.PI * 2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 6.5);
    ctx.lineTo(Math.cos(a) * 29, Math.sin(a) * 12);
  }
  ctx.stroke();
  // Golden rune mark in the middle.
  flat(ctx, ellipse(0, 0, 7, 3), hover ? C.goldLight : C.gold, INK, 1.1);
  flat(ctx, ellipse(0, -0.5, 3, 1.2), hover ? '#ffffff' : C.goldLight, false);
}

registerSprite('pad', { w: 84, h: 44, ax: 42, ay: 22, frames: { idle: 1 }, paint: (ctx) => paintPad(ctx, false) });
registerSprite('pad_hover', { w: 84, h: 44, ax: 42, ay: 22, frames: { idle: 1 }, paint: (ctx) => paintPad(ctx, true) });
