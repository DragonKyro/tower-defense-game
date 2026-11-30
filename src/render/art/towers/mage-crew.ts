// Mage crew figures (~22-30px with hats). Feet at (0, 0), facing right.
// The casting hand ends up near crew-local (10, -10): with the crew at
// y = -46 that is right by the tower muzzle (0, -52).
//
// Attack timeline (6 frames): gather, gather more, RELEASE flash (frame 2,
// p = 0.4), fading ring, recover, rest. Idle: breathing, a bobbing orb, a blink.

import type { Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, eye, flat, glow, limb, poly, smooth, TAU, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint, type Hex } from '../palette';
import { sparkle, star5 } from './archer-parts';

export type MageHat = 'cowl' | 'cone' | 'tall' | 'circlet' | 'frost' | 'grave';
export type StaffHead = 'orb' | 'crystal' | 'star' | 'skull' | 'ice';

export interface MageLook {
  robe: Hex;
  robeD: Hex;
  trim?: Hex;
  hat: MageHat;
  hatC: Hex;
  hatD: Hex;
  hatBand?: Hex;
  /** Sprinkle stars on robe / hat. */
  stars?: Hex;
  beard?: Hex;
  hair?: Hex;
  skin?: Hex;
  skinD?: Hex;
  /** Magic colour (orb, flash, staff glow). */
  magic: Hex;
  magicLight?: Hex;
  wand?: boolean;
  staff?: { head: StaffHead; wood?: Hex; len?: number };
  /** Levitates: no feet, wispy hem, bobbing. */
  hover?: boolean;
  /** Face hidden in the hood: just two glowing eyes. */
  shadowFace?: boolean;
  /** Bony hands (necromancer). */
  boneHands?: boolean;
  collar?: boolean;
  scale?: number;
}

function burst(ctx: Ctx, x: number, y: number, r: number, color: Hex, light: Hex, rays = 8, rot = 0): void {
  glow(ctx, x, y, r * 2.2, color, 0.75);
  ctx.strokeStyle = rgba(light, 0.95);
  ctx.lineWidth = Math.max(0.7, r * 0.14);
  ctx.beginPath();
  for (let i = 0; i < rays; i++) {
    const a = rot + (i / rays) * TAU;
    const r0 = r * 0.55;
    const r1 = r * (i % 2 ? 1.05 : 1.45);
    ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
  }
  ctx.stroke();
  flat(ctx, circle(x, y, r * 0.55), light, false);
  flat(ctx, circle(x, y, r * 0.3), '#ffffff', false);
}

function orb(ctx: Ctx, x: number, y: number, r: number, color: Hex, light: Hex, a = 1): void {
  if (r <= 0.1) return;
  glow(ctx, x, y, r * 2.6, color, 0.55 * a);
  flat(ctx, circle(x, y, r), mix(color, light, 0.4), rgba(shade(color, 0.4), 0.8) as Hex, 0.7);
  flat(ctx, circle(x - r * 0.3, y - r * 0.3, r * 0.4), '#ffffff', false);
}

function staffHead(ctx: Ctx, kind: StaffHead, x: number, y: number, L: MageLook, power: number): void {
  const m = L.magic;
  const ml = L.magicLight ?? tint(m, 0.6);
  if (kind === 'orb') {
    flat(ctx, smooth([x - 2.6, y + 1, x - 2.8, y - 2.6, x, y - 0.6, x + 2.8, y - 2.6, x + 2.6, y + 1, x, y + 2.4]), L.trim ?? C.gold, INK, 0.9);
    orb(ctx, x, y - 3, 2.4 + power * 0.6, m, ml, 0.7 + power * 0.3);
  } else if (kind === 'crystal') {
    glow(ctx, x, y - 4, 6 + power * 4, m, 0.45 + power * 0.3);
    blob(ctx, poly([x, y - 9, x + 2.6, y - 4, x + 1.2, y + 0.5, x - 1.2, y + 0.5, x - 2.6, y - 4]), { fill: mix(m, ml, 0.35), shade: shade(m, 0.2), light: ml, lw: 1 });
    ctx.strokeStyle = rgba(ml, 0.9);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x - 0.4, y + 0.3);
    ctx.stroke();
    // Gnarled claws holding it.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 2.8, y + 1.2);
    ctx.quadraticCurveTo(x - 3.6, y - 3, x - 2.2, y - 5);
    ctx.moveTo(x + 2.8, y + 1.2);
    ctx.quadraticCurveTo(x + 3.6, y - 3, x + 2.2, y - 5);
    ctx.stroke();
    ctx.strokeStyle = L.staff?.wood ?? C.wood;
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (kind === 'star') {
    glow(ctx, x, y - 4, 6 + power * 4, m, 0.5);
    flat(ctx, circle(x, y - 4, 3.6), 'rgba(0,0,0,0)' as Hex, INK, 2.2);
    flat(ctx, circle(x, y - 4, 3.6), 'rgba(0,0,0,0)' as Hex, L.trim ?? C.gold, 1.1);
    flat(ctx, star5(x, y - 4, 2.6 + power * 0.6, 0.45), ml, INK, 0.7);
  } else if (kind === 'skull') {
    // Ghost flame over a little skull.
    const fl = smooth([x - 2.6, y - 5, x - 1.6, y - 9.5, x - 0.4, y - 7.6, x + 0.6, y - 12 - power * 2, x + 2, y - 7.6, x + 2.8, y - 5.5, x, y - 3.6]);
    glow(ctx, x, y - 6, 7 + power * 4, m, 0.5 + power * 0.3);
    blob(ctx, fl, { fill: mix(m, ml, 0.4), shade: false, light: ml, ink: false });
    blob(ctx, smooth([x - 3, y - 1.5, x - 3, y - 5.6, x, y - 6.8, x + 3, y - 5.6, x + 3, y - 1.5, x + 1.6, y + 0.6, x - 1.6, y + 0.6]), { fill: '#efe6cf', shade: '#b9ab88', lw: 1 });
    flat(ctx, ellipse(x - 1.2, y - 3.4, 0.9, 1.1), INK, false);
    flat(ctx, ellipse(x + 1.3, y - 3.4, 0.9, 1.1), INK, false);
    glow(ctx, x - 1.2, y - 3.4, 2, m, 0.8);
    glow(ctx, x + 1.3, y - 3.4, 2, m, 0.8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(x - 1, y - 0.3);
    ctx.lineTo(x - 1, y + 0.6);
    ctx.moveTo(x + 1, y - 0.3);
    ctx.lineTo(x + 1, y + 0.6);
    ctx.stroke();
  } else if (kind === 'ice') {
    glow(ctx, x, y - 5, 6 + power * 4, m, 0.5 + power * 0.25);
    for (const [dx, h, a] of [[-2, 6, -0.35], [2, 6, 0.35], [0, 10, 0]] as [number, number, number][]) {
      ctx.save();
      ctx.translate(x + dx * 0.6, y);
      ctx.rotate(a);
      blob(ctx, poly([0, -h, 1.6, -h * 0.55, 1.1, 0.5, -1.1, 0.5, -1.6, -h * 0.55]), { fill: mix(m, '#ffffff', 0.45), shade: m, light: '#ffffff', lw: 0.9 });
      ctx.restore();
    }
  }
}

function hatPaint(ctx: Ctx, L: MageLook, hx: number, hy: number, atk: boolean, idleP: number): void {
  const h = L.hatC;
  const d = L.hatD;
  const band = L.hatBand ?? L.trim ?? C.gold;
  if (L.hat === 'cone' || L.hat === 'tall') {
    const tall = L.hat === 'tall';
    const tipX = hx - (tall ? 7.5 : 5) + (atk ? -1 : 0) + wave(idleP) * 0.4;
    const tipY = hy - (tall ? 21 : 16);
    // Cone with a floppy tip.
    const cone = smooth([
      hx - 5.6, hy - 3.6,
      hx - 3.8, hy - 9,
      hx - 3, hy - 13,
      tipX + 1.6, tipY + 2.4,
      tipX - 2.4, tipY + 3.6,
      tipX + 0.4, tipY + 0.2,
      tipX + 3.4, tipY + 1,
      hx + 2.2, hy - 12,
      hx + 4.4, hy - 7.6,
      hx + 6, hy - 3.6,
    ]);
    blob(ctx, cone, { fill: h, shade: d, lw: 1.3, so: [1.4, 1.2], lo: [1, 1] });
    if (L.stars) {
      ctx.save();
      ctx.clip(cone);
      flat(ctx, star5(hx - 1, hy - 9, 1.6, 0.45), L.stars, false);
      flat(ctx, star5(hx + 2.2, hy - 6, 1.1, 0.45), L.stars, false);
      flat(ctx, circle(hx - 2.6, hy - 13.6, 0.6), L.stars, false);
      ctx.restore();
    }
    if (tall) flat(ctx, star5(tipX - 2, tipY + 3.8, 1.8, 0.45), C.gold, INK, 0.7);
    // Band + brim.
    flat(ctx, smooth([hx - 5.8, hy - 4, hx - 5.2, hy - 6.6, hx + 5.6, hy - 6.6, hx + 6.2, hy - 4]), band, INK, 1);
    blob(ctx, ellipse(hx + 0.6, hy - 3.8, tall ? 10 : 8.6, tall ? 2.4 : 2.1, -0.04), { fill: h, shade: d, lw: 1.3, so: [0.8, 1], lo: [0.6, 0.6] });
  } else if (L.hat === 'cowl' || L.hat === 'frost' || L.hat === 'grave' || L.hat === 'circlet') {
    const deep = L.hat === 'grave';
    const pts = [
      hx + 6.2, hy - 2.6,
      hx + 3.6, hy - (deep ? 2.2 : 3.6),
      hx + 0.4, hy - 3.2,
      hx - 1.4, hy - 0.6,
      hx - 1.2, hy + 3.4,
      hx + 0.6, hy + 5.6,
      hx - 3.4, hy + 6.8,
      hx - 6.4, hy + 3.8,
      hx - 7.2, hy - 1.2,
      hx - (deep ? 9 : 7.6), hy - (deep ? 4.8 : 4.6),
      hx - (deep ? 10.5 : 8.2), hy - (deep ? 9.5 : 7.4),
      hx - 4.6, hy - 7.6,
      hx + 1.2, hy - 7.6,
      hx + 5.6, hy - 5.2,
    ];
    if (L.hat === 'frost') {
      // White fur ruff behind the hood.
      blob(ctx, smooth([hx - 7.8, hy + 4.6, hx - 8.4, hy - 2, hx - 5, hy - 8.6, hx + 1, hy - 9, hx + 6, hy - 6, hx + 2, hy - 5.4, hx - 4, hy - 4]), { fill: '#f4fbff', shade: '#c6deec', lw: 1.2 });
    }
    const hood = smooth(pts);
    blob(ctx, hood, { fill: h, shade: d, lw: 1.3, so: [1.2, 1.3], lo: [0.8, 0.9] });
    ctx.strokeStyle = shade(h, 0.45);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(hx + 5.6, hy - 2.6);
    ctx.quadraticCurveTo(hx + 0.4, hy - 3.8, hx - 0.8, hy - 0.4);
    ctx.quadraticCurveTo(hx - 0.8, hy + 3.4, hx + 0.4, hy + 5);
    ctx.stroke();
    if (L.trim) {
      ctx.strokeStyle = L.trim;
      ctx.lineWidth = L.hat === 'frost' ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(hx + 6.0, hy - 3.2);
      ctx.quadraticCurveTo(hx + 0.4, hy - 4.4, hx - 1.6, hy - 0.4);
      ctx.quadraticCurveTo(hx - 1.8, hy + 3.6, hx - 0.2, hy + 5.8);
      ctx.stroke();
    }
    if (L.hat === 'circlet') {
      // Gold circlet with an arcane gem across the brow.
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(hx - 1.2, hy - 3.6);
      ctx.quadraticCurveTo(hx + 2.4, hy - 4.8, hx + 5.8, hy - 3.4);
      ctx.stroke();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      glow(ctx, hx + 3.4, hy - 4.3, 3, L.magic, 0.8);
      flat(ctx, poly([hx + 3.4, hy - 6, hx + 4.6, hy - 4.3, hx + 3.4, hy - 2.8, hx + 2.2, hy - 4.3]), tint(L.magic, 0.4), INK, 0.7);
    }
    if (L.hat === 'frost') {
      // Little crown of ice spikes.
      for (const [dx, hh] of [[-3.6, 3.2], [-0.8, 4.6], [2, 3.4]] as [number, number][]) {
        blob(ctx, poly([hx + dx - 1.2, hy - 6.6, hx + dx, hy - 6.8 - hh, hx + dx + 1.2, hy - 6.6]), { fill: '#e8fbff', shade: C.frost, lw: 0.8 });
      }
    }
  }
}

export function paintMageCrew(ctx: Ctx, pose: Pose, L: MageLook): void {
  const atk = pose.state === 'attack';
  const p = pose.p;
  const skin = L.skin ?? C.skin;
  const skinD = L.skinD ?? C.skinShade;
  const m = L.magic;
  const ml = L.magicLight ?? tint(m, 0.6);
  // Pose numbers.
  let hand: [number, number] = [8.4, -10.4];
  let charge = 0;
  let flash = 0;
  let ring = 0;
  let lean = 0;
  if (atk) {
    if (p < 0.1) {
      hand = [4.6, -7.6];
      charge = 0.45;
      lean = -0.05;
    } else if (p < 0.3) {
      hand = [3, -6.2];
      charge = 1;
      lean = -0.08;
    } else if (p < 0.5) {
      hand = [10.6, -10.6];
      flash = 1;
      lean = 0.08;
    } else if (p < 0.7) {
      hand = [10, -10.4];
      ring = 1;
      lean = 0.05;
    } else if (p < 0.9) {
      hand = [9, -10.2];
      lean = 0.02;
    }
  }
  const breathe = pose.state === 'idle' ? wave(p) * 0.45 : 0;
  const hoverY = L.hover ? wave(p, 1, 0.25) * 1.1 - 2 : 0;
  const y0 = breathe + hoverY;
  const blink = pose.state === 'idle' && pose.f === 2;
  hand = [hand[0], hand[1] + y0];

  ctx.save();
  ctx.rotate(lean);
  const sc = L.scale ?? 1.1;
  ctx.scale(sc, sc);

  // ---- staff in the back hand (behind the body).
  const st = L.staff;
  if (st) {
    const len = st.len ?? 24;
    const sx = -7.6;
    const sy = -9 + y0;
    const tilt = atk && flash ? 0.25 : atk && charge ? -0.12 : 0;
    const topX = sx + Math.sin(tilt) * len * 0.75;
    const topY = sy - Math.cos(tilt) * len * 0.75;
    const botX = sx - Math.sin(tilt) * len * 0.25;
    const botY = sy + Math.cos(tilt) * len * 0.25;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(botX, botY);
    ctx.quadraticCurveTo(sx + 0.8, sy - len * 0.3, topX, topY);
    ctx.stroke();
    ctx.strokeStyle = st.wood ?? C.wood;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    staffHead(ctx, st.head, topX, topY, L, charge + flash);
  }

  // ---- robe.
  const hemY = L.hover ? 2 + y0 : 0.5;
  const robe = L.hover
    ? smooth([-5.6, -12.4 + y0, -7, -4 + y0, -7.4, 0 + y0, -3, 3 + y0, -1, 6 + y0, 1.5, 1.6 + y0, 6.8, 0.6 + y0, 6.4, -6 + y0, 4.6, -12.4 + y0, 0, -13.6 + y0])
    : smooth([-5.8, -12.2 + y0, -6.8, -5 + y0, -8, hemY, -1, hemY + 0.8, 7.6, hemY, 6.6, -5 + y0, 4.8, -12.2 + y0, 0, -13.6 + y0]);
  blob(ctx, robe, { fill: L.robe, shade: L.robeD, lw: 1.35, so: [1.5, 1.2], lo: [1, 1] });
  ctx.save();
  ctx.clip(robe);
  if (L.trim) {
    ctx.strokeStyle = L.trim;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, hemY - 1.2 + (L.hover ? y0 : 0));
    ctx.quadraticCurveTo(0, hemY - 0.2 + (L.hover ? y0 : 0), 9, hemY - 1.2 + (L.hover ? y0 : 0));
    ctx.moveTo(2.6, -6 + y0);
    ctx.lineTo(3.2, 2 + y0);
    ctx.stroke();
  }
  if (L.stars) {
    flat(ctx, star5(-3, -4 + y0, 1.3, 0.45), L.stars, false);
    flat(ctx, star5(4.6, -2 + y0, 1, 0.45), L.stars, false);
    flat(ctx, circle(-1, -8.5 + y0, 0.5), L.stars, false);
  }
  // Sash.
  flat(ctx, capsule(-7, -6.4 + y0, 7, -7 + y0, 0.75), shade(L.robe, 0.35), false);
  flat(ctx, circle(2.8, -6.6 + y0, 1.1), L.trim ?? C.gold, INK, 0.6);
  ctx.restore();
  if (L.collar) {
    // Tall stiff mantle collar behind the head.
    blob(ctx, smooth([-6.4, -11.8 + y0, -8.6, -18 + y0, -6.6, -24 + y0, -3.4, -19 + y0, -1.4, -13 + y0]), { fill: L.robeD, shade: shade(L.robeD, 0.3), light: L.robe, lw: 1.2 });
    ctx.strokeStyle = L.trim ?? C.gold;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-6.6, -12.6 + y0);
    ctx.quadraticCurveTo(-8.2, -18 + y0, -6.6, -23 + y0);
    ctx.stroke();
  }
  if (L.hover) {
    // Wisps trailing off the hem.
    ctx.strokeStyle = rgba(ml, 0.8);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-3, 4 + y0);
    ctx.quadraticCurveTo(-5, 7 + y0, -3, 9.5 + y0);
    ctx.moveTo(1.5, 3 + y0);
    ctx.quadraticCurveTo(0, 6 + y0, 2, 8.5 + y0);
    ctx.stroke();
    glow(ctx, 0, 5 + y0, 6, m, 0.35);
  }

  // ---- head.
  const hx = 0.4;
  const hy = -18.2 + y0;
  if (L.hair && L.hat !== 'cone' && L.hat !== 'tall') {
    // Bangs/braid peeking from the hood.
    blob(ctx, smooth([hx - 5.6, hy + 2, hx - 6.4, hy + 7, hx - 4.6, hy + 9.6, hx - 3.4, hy + 6, hx - 3.6, hy + 2]), { fill: L.hair, lw: 1 });
  }
  if (L.hat === 'cone' || L.hat === 'tall') {
    if (L.hair || L.beard) blob(ctx, smooth([hx - 5.8, hy - 2, hx - 6.6, hy + 3, hx - 4.4, hy + 5.6, hx - 2, hy + 3, hx - 1.6, hy - 2]), { fill: L.hair ?? L.beard ?? C.brown, lw: 1.1 });
  }
  blob(ctx, ellipse(hx, hy, 5.6, 5.2), { fill: L.shadowFace ? '#1a1414' : skin, shade: L.shadowFace ? '#0e0a0a' : skinD, lw: 1.3, so: [1.2, 1.3], lo: [0.8, 0.9] });
  if (L.shadowFace) {
    // Just two glowing eyes in the dark.
    const gy = hy - 0.2;
    glow(ctx, hx + 2.6, gy, 4.5, m, 0.8);
    flat(ctx, ellipse(hx + 1.6, gy, 0.9, 0.7, -0.2), ml, false);
    flat(ctx, ellipse(hx + 4.2, gy - 0.2, 0.8, 0.65, 0.2), ml, false);
  } else {
    if (L.hat !== 'cowl' && L.hat !== 'frost' && L.hat !== 'circlet') blob(ctx, ellipse(hx - 1.8, hy + 0.6, 1.4, 1.8), { fill: skin, shade: skinD, lw: 0.9 });
    blob(ctx, ellipse(hx + 5.6, hy + 1, 1.35, 1.2), { fill: skin, shade: skinD, lw: 0.9, light: false });
    flat(ctx, ellipse(hx + 2.6, hy + 2.6, 1.3, 0.75), 'rgba(226,120,110,0.45)', false);
    const ex = hx + 2.8;
    const ey = hy - 0.4;
    if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(ex - 1.1, ey + 0.3);
      ctx.lineTo(ex + 1.1, ey + 0.3);
      ctx.stroke();
    } else eye(ctx, ex, ey, 1.35, atk ? 0.7 : 0.4);
    // Brow (bushy & white for the bearded).
    ctx.strokeStyle = L.beard ? INK : shade(L.hair ?? C.brown, 0.3);
    ctx.lineWidth = L.beard ? 1.6 : 0.95;
    ctx.beginPath();
    ctx.moveTo(ex - 1.8, ey - 2.2 + (charge ? 0.6 : 0));
    ctx.lineTo(ex + 1.8, ey - 2.4);
    ctx.stroke();
    if (L.beard) {
      ctx.strokeStyle = L.beard;
      ctx.lineWidth = 1;
      ctx.stroke();
      // Big beard + moustache.
      const sway = pose.state === 'idle' ? wave(p) * 0.5 : flash ? -1 : 0;
      const beard = smooth([hx - 2, hy + 1.2, hx + 3, hy + 2.2, hx + 7.2, hy + 1.6, hx + 7.8, hy + 6, hx + 5.6 + sway, hy + 12, hx + 2.8 + sway, hy + 17, hx + 0.2 + sway, hy + 12, hx - 2.8, hy + 6.5]);
      blob(ctx, beard, { fill: L.beard, shade: shade(L.beard, 0.25), lw: 1.2 });
      ctx.strokeStyle = shade(L.beard, 0.3);
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(hx + 2.4, hy + 5);
      ctx.quadraticCurveTo(hx + 3, hy + 10, hx + 2.6 + sway, hy + 14);
      ctx.moveTo(hx + 5, hy + 5);
      ctx.quadraticCurveTo(hx + 5.4, hy + 9, hx + 4.4 + sway, hy + 12);
      ctx.stroke();
      blob(ctx, smooth([hx + 2.4, hy + 3.4, hx + 5.4, hy + 2, hx + 7.6, hy + 3.4, hx + 5, hy + 4.4]), { fill: L.beard, shade: false, lw: 0.9 });
    } else {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      if (flash || charge) {
        ctx.ellipse(hx + 3.6, hy + 3.1, 0.9, 0.7, 0, 0, TAU);
      } else {
        ctx.moveTo(hx + 2.6, hy + 3);
        ctx.quadraticCurveTo(hx + 3.6, hy + 3.8, hx + 4.6, hy + 2.9);
      }
      ctx.stroke();
    }
  }
  hatPaint(ctx, L, hx, hy, atk, p);

  // ---- casting arm (big bell sleeve) + hand / wand / orb.
  const shX = 1.6;
  const shY = -11.4 + y0;
  limb(ctx, shX, shY, hand[0] - 1, hand[1] + 0.4, 2.1, { fill: L.robe, shade: L.robeD, lw: 1.2 }, 2.8);
  if (L.trim) flat(ctx, ellipse(hand[0] - 1.3, hand[1] + 0.5, 1.2, 2.6, Math.atan2(hand[1] - shY, hand[0] - shX)), L.trim, INK, 0.8);
  const handC = L.boneHands ? '#efe6cf' : skin;
  flat(ctx, circle(hand[0], hand[1], 1.6), handC, INK, 0.9);
  if (L.boneHands) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (const a of [-0.6, 0, 0.6]) {
      ctx.moveTo(hand[0] + 1, hand[1]);
      ctx.lineTo(hand[0] + 2.8 * Math.cos(a), hand[1] + 2.8 * Math.sin(a));
    }
    ctx.stroke();
  }
  let fx = hand[0] + 2.4;
  let fy = hand[1] - 0.4;
  if (L.wand) {
    const wa = atk && flash ? -0.1 : -0.5;
    const wx = hand[0] + Math.cos(wa) * 6;
    const wy = hand[1] + Math.sin(wa) * 6;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hand[0] - 0.6, hand[1] + 0.3);
    ctx.lineTo(wx, wy);
    ctx.stroke();
    ctx.strokeStyle = C.woodLight;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    fx = wx + 0.6;
    fy = wy - 0.3;
  }
  // Idle: a little orb/spark hovers at the fingertips.
  if (!atk) {
    const b = wave(p, 1, 0.1) * 0.7;
    orb(ctx, fx + 0.6, fy - 1.2 + b, 1.4, m, ml, 0.8);
    sparkle(ctx, fx - 2 + wave(p, 1, 0.5) * 2, fy - 4.5, 0.9 + 0.5 * Math.abs(wave(p)), ml, 0.9);
  }
  if (charge) {
    orb(ctx, fx + 0.4, fy - 0.6, 1.4 + charge * 1.8, m, ml, 1);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU + charge * 1.7;
      sparkle(ctx, fx + Math.cos(a) * (7 - charge * 3), fy + Math.sin(a) * (6 - charge * 3), 1.2, ml, 0.9);
    }
  }
  if (flash) burst(ctx, fx + 1.4, fy, 5.2, m, ml, 10, 0.2);
  if (ring) {
    ctx.strokeStyle = rgba(ml, 0.75);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(fx + 2, fy, 7, 6, 0, 0, TAU);
    ctx.stroke();
    glow(ctx, fx + 2, fy, 6, m, 0.35);
    sparkle(ctx, fx + 7, fy - 4, 1.2, ml, 0.8);
  }
  ctx.restore();
}
