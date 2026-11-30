// Artillery specialisations (tier 4), each a landmark with its own accent:
//   Thunderhead Mortar   slate iron + thunder yellow
//   Stormcoil Spire      copper + electric cyan (lightning leaves from (0, -60))
//   Dragonbreath Furnace brick red + brass (the nozzle is crew:dragonhead)
//   Pitch Catapult       pitch black + mustard

import { registerSprite, registerTowerArt, type Pose } from '../../sprites';
import { at, blob, capsule, circle, ellipse, flat, glow, poly, prand, rrect, smooth, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade } from '../palette';
import { ART_BODY, paintGunner, paintLoader, registerCrew, wheel, type GunnerLook } from './artillery';
import { BODY_BOX } from './militia';
import { PI, banner, barrel, clipTo, drumSide, flame, flash, ink, pennant, plinth, puff, smoke, strokes, tuft } from './militia-kit';

// ------------------------------------------------------------ Thunderhead Mortar

const SLATE = '#5b6273';
const SLATE_D = '#3a3f4d';
const SLATE_L = '#8d95a8';
const THUNDER = '#f6c419';
const THUNDER_D = '#c08a0c';

function boltPath(x: number, y: number, s: number): Path2D {
  return poly([x - 1.4 * s, y - 4 * s, x + 2.2 * s, y - 4 * s, x + 0.4 * s, y - 0.8 * s, x + 2.4 * s, y - 0.8 * s, x - 1.8 * s, y + 4.6 * s, x - 0.4 * s, y + 0.6 * s, x - 2.4 * s, y + 0.6 * s]);
}

/** A big mortar shell: dark iron ball, yellow band, fuse cap. */
function shell(ctx: Ctx, x: number, y: number, r: number, fuse = false, p = 0): void {
  blob(ctx, circle(x, y, r), { fill: '#3f4350', shade: '#272a33', light: '#6b7080', lw: 1.2, so: [0.8, 0.9], lo: [0.6, 0.6] });
  clipTo(ctx, circle(x, y, r), () => {
    ctx.fillStyle = THUNDER;
    ctx.beginPath();
    ctx.ellipse(x, y + r * 0.1, r * 1.2, r * 0.28, -0.35, 0, PI * 2);
    ctx.fill();
  });
  ink(ctx, circle(x, y, r), 1.2);
  flat(ctx, circle(x - r * 0.38, y - r * 0.42, r * 0.22), '#ffffff', false);
  flat(ctx, rrect(x + r * 0.3 - 1, y - r - 1.4, 2, 2, 0.5), C.bronze, INK, 0.8);
  if (fuse) {
    strokes(ctx, [[x + r * 0.3, y - r - 1.4, x + r * 0.5 + 1, y - r - 3.6]], INK, 0.9);
    const sp = 0.6 + wave(p, 2) * 0.3;
    glow(ctx, x + r * 0.5 + 1.2, y - r - 3.8, 4, C.fire, 0.6);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + p * 6;
      strokes(ctx, [[x + r * 0.5 + 1.2, y - r - 3.8, x + r * 0.5 + 1.2 + Math.cos(a) * 2 * sp, y - r - 3.8 + Math.sin(a) * 2 * sp]], C.fireLight, 0.7);
    }
  }
}

/** A cartoon smoke ring: puffs around an ellipse (back half darker, drawn first). */
function smokeRing(ctx: Ctx, x: number, y: number, rx: number, alpha: number, pr: number): void {
  const ry = rx * 0.36;
  const n = 12;
  ctx.globalAlpha = alpha;
  for (const front of [false, true]) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2;
      const isFront = Math.sin(a) > 0;
      if (isFront !== front) continue;
      puff(ctx, x + Math.cos(a) * rx, y + Math.sin(a) * ry, pr * (front ? 1 : 0.85), front ? '#ece4d6' : '#cfc6b8');
    }
  }
  ctx.globalAlpha = 1;
}

function paintMortar(ctx: Ctx, pose: Pose): void {
  const idle = pose.state === 'idle';
  const p = idle ? pose.p : 0;
  const a = idle ? -1 : pose.p;
  const kick = a < 0 ? 0 : a < 0.1 ? 1 : Math.max(0, 1 - (a - 0.1) / 0.45);
  const top = plinth(ctx, { rx: 35, ry: 13.5, h: 8, side: C.stone, top: C.stoneLight, courses: 2, blocks: 11, seed: 101, trim: THUNDER });

  // Slate banner with a thunderbolt at the back-left.
  flat(ctx, capsule(-25, top - 4, -25, -86, 1.3), C.woodShade, INK, 1.2);
  banner(ctx, -25, -80, 11, 24, p, SLATE, THUNDER, { emblem: (cx, cy) => blob(ctx, boltPath(cx, cy, 1.05), { fill: THUNDER, shade: THUNDER_D, light: '#fff1a8', lw: 0.9, so: [0.4, 0.4], lo: [0.3, 0.3] }), rod: C.woodShade });
  blob(ctx, circle(-25, -87, 2), { fill: THUNDER, lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
  flat(ctx, capsule(-31.5, -80, -18.5, -80, 1.1), C.woodShade, INK, 1);

  // Iron-rimmed timber turntable.
  const tt = top - 5 + kick * 1.2;
  const side = drumSide(25, 10, top + 1, tt);
  flat(ctx, side, C.woodShade, false);
  clipTo(ctx, side, () => {
    ctx.strokeStyle = shade(C.woodShade, 0.3);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = 1; i < 12; i++) {
      const x = Math.cos((i / 12) * PI) * 25;
      ctx.moveTo(x, tt - 12);
      ctx.lineTo(x, top + 12);
    }
    ctx.stroke();
    ctx.fillStyle = C.iron;
    ctx.beginPath();
    ctx.ellipse(0, tt + 2.6, 25, 10, 0, 0, PI);
    ctx.ellipse(0, tt + 1.2, 25, 10, 0, PI, 0, true);
    ctx.fill();
  });
  ink(ctx, side, 1.7);
  blob(ctx, ellipse(0, tt, 25, 10), { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.7, so: [1, 1.4] });
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * PI * 2;
    flat(ctx, circle(Math.cos(ang) * 22.5, tt + Math.sin(ang) * 8.8, 0.7), C.ironShade, false);
  }
  // The mortar: a squat iron barrel, mouth up, seated in a heavy bed. Squashes on the shot.
  const mb = tt - 3;
  at(
    ctx,
    0,
    mb,
    0,
    () => {
      // Back cheeks of the bed.
      blob(ctx, poly([-22, 5, -21, -12, -15, -14, -13, 5]), { fill: shade(C.wood, 0.25), shade: C.woodShade, lw: 1.6, so: [0.8, 1] });
      blob(ctx, poly([22, 5, 21, -12, 15, -14, 13, 5]), { fill: shade(C.wood, 0.25), shade: C.woodShade, lw: 1.6, so: [0.8, 1] });
      const body = smooth([-9, 3, -13.6, -1, -13.2, -10, -13.4, -17, -16.8, -19, -17.2, -25, 17.2, -25, 16.8, -19, 13.4, -17, 13.2, -10, 13.6, -1, 9, 3, 0, 4.4]);
      blob(ctx, body, { fill: SLATE, shade: SLATE_D, light: SLATE_L, lw: 2, so: [2.6, 1.6], lo: [2.2, 1.2] });
      clipTo(ctx, body, () => {
        // Reinforcing hoops + thunder-yellow muzzle band.
        for (const [y, c, w] of [[-4.5, SLATE_D, 2], [-12.5, SLATE_D, 2], [-21, THUNDER, 3.4]] as const) {
          ctx.strokeStyle = INK;
          ctx.lineWidth = w + 1.6;
          ctx.beginPath();
          ctx.ellipse(0, y, 18, 4.6, 0, 0.05, PI - 0.05);
          ctx.stroke();
          ctx.strokeStyle = c;
          ctx.lineWidth = w;
          ctx.stroke();
        }
        ctx.fillStyle = rgba('#ffffff', 0.22);
        ctx.beginPath();
        ctx.ellipse(-8, -10, 2.4, 7, 0.1, 0, PI * 2);
        ctx.fill();
      });
      blob(ctx, boltPath(1.5, -8.6, 1.15), { fill: THUNDER, shade: THUNDER_D, light: '#fff1a8', lw: 1, so: [0.5, 0.5], lo: [0.4, 0.4] });
      // Mouth: thick lip + dark bore.
      blob(ctx, ellipse(0, -25, 17.4, 6.2), { fill: SLATE_L, shade: SLATE, lw: 1.9, so: [1, 1.2], lo: [0.8, 0.8] });
      flat(ctx, ellipse(0, -25.3, 13, 4.3), '#1a1620', INK, 1.2);
      clipTo(ctx, ellipse(0, -25.3, 13, 4.3), () => {
        flat(ctx, ellipse(0, -23.4, 12.4, 3.4), '#3a3440', false);
        if (kick > 0.3) glow(ctx, 0, -25, 13, C.fire, 0.85 * kick);
      });
      // Front cheeks of the bed with iron cap-squares over the trunnions.
      for (const s of [-1, 1]) {
        blob(ctx, poly([s * 23, 6, s * 22.4, -6, s * 18, -10, s * 12, -8.6, s * 11.6, 6]), { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.7, so: [1, 1.2], lo: [0.8, 0.8] });
        blob(ctx, circle(s * 16.6, -6.6, 3.2), { fill: SLATE, shade: SLATE_D, light: SLATE_L, lw: 1.3, so: [0.6, 0.6], lo: [0.5, 0.5] });
        flat(ctx, capsule(s * 12.4, -8.6, s * 21, -8.6, 1.3), C.ironShade, INK, 0.9);
        flat(ctx, circle(s * 16.6, -6.6, 1.1), THUNDER, INK, 0.7);
        for (const y of [-1, 3]) flat(ctx, circle(s * 17.4, y, 0.7), C.ironShade, false);
      }
    },
    1 + kick * 0.07,
    1 - kick * 0.12,
  );

  // Shell pile at the front-right with a sparkling fuse on top.
  shell(ctx, 7.5, top + 7.6, 3.4);
  shell(ctx, 14.5, top + 7.8, 3.4);
  shell(ctx, 11, top + 2.6, 3.4, idle, p);
  tuft(ctx, -14, top + 12.5, 0.8);

  if (a >= 0) {
    const my = mb - 25 * (1 - kick * 0.12);
    // Big upward blast on the first frames: a tall spiky burst + flying sparks.
    if (a < 0.2) {
      const k = a < 0.05 ? 1 : 0.6;
      glow(ctx, 0, my - 10, 34 * k, C.fire, 0.75);
      flash(ctx, 0, my - 9 * k, 13 * k, -PI / 2, 11, C.fireLight, C.fire, 1.5);
      flat(ctx, ellipse(0, my - 1, 12 * k, 3.6 * k), C.fireLight, false);
      const rs = prand(7 + pose.f);
      for (let i = 0; i < 7; i++) {
        const ang = -PI / 2 + (rs() - 0.5) * 2.2;
        const r0 = 14 * k;
        const r1 = r0 + 6 + rs() * 8;
        strokes(ctx, [[Math.cos(ang) * r0, my - 8 + Math.sin(ang) * r0, Math.cos(ang) * r1, my - 8 + Math.sin(ang) * r1]], C.fireLight, 1.2);
      }
    }
    // Smoke ring rising and widening.
    if (a > 0.05) {
      const t = (a - 0.05) / 0.95;
      const alpha = t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.45);
      smokeRing(ctx, 0, my - 8 - t * 36, 11 + t * 12, alpha, 4.4 - t * 0.8);
      ctx.globalAlpha = alpha;
      puff(ctx, 0, my - 4 - t * 16, 4 + t * 3);
      ctx.globalAlpha = 1;
    }
    // Dust kicked up around the base.
    if (a < 0.6) {
      const d = a / 0.6;
      ctx.globalAlpha = 1 - d;
      for (const s of [-1, 1]) puff(ctx, s * (24 + d * 8), top + 6 - d * 4, 2.6 + d * 2.4, C.dirtLight);
      ctx.globalAlpha = 1;
    }
  } else {
    smoke(ctx, 2, mb - 25, p, { n: 2, rise: 16, drift: 4, r0: 1.4, r1: 3.6, alpha: 0.75 });
  }
}

// ------------------------------------------------------------ Stormcoil Spire

const COPPER = '#d4793a';
const COPPER_D = '#8e4620';
const COPPER_L = '#f6b98a';
const ZAP = '#6cefff';
const ZAP_L = '#e8feff';
const ORB = { x: 0, y: -60, r: 9.5 };

/** Jagged lightning between two points. */
function bolt(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, seed: number, w = 1.6, jag = 3): void {
  const rnd = prand(seed);
  const pts: number[] = [x0, y0];
  const n = 5;
  const nx = -(y1 - y0);
  const ny = x1 - x0;
  const l = Math.hypot(nx, ny) || 1;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const o = (rnd() - 0.5) * 2 * jag;
    pts.push(x0 + (x1 - x0) * t + (nx / l) * o, y0 + (y1 - y0) * t + (ny / l) * o);
  }
  pts.push(x1, y1);
  const path = poly(pts, false);
  glow(ctx, (x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0) * 0.6 + 4, ZAP, 0.35);
  ctx.strokeStyle = rgba(ZAP, 0.95);
  ctx.lineWidth = w + 1.4;
  ctx.stroke(path);
  ctx.strokeStyle = ZAP_L;
  ctx.lineWidth = w * 0.55;
  ctx.stroke(path);
}

/** Copper helix around the pillar; draws only the back or the front turns. */
function coil(ctx: Ctx, y0: number, y1: number, r0: number, r1: number, turns: number, front: boolean, hot: number): void {
  const N = 140;
  const segs: number[][] = [];
  let cur: number[] | null = null;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const th = t * turns * PI * 2;
    const r = r0 + (r1 - r0) * t;
    const isFront = Math.sin(th) > 0;
    const x = Math.cos(th) * r;
    const y = y0 + (y1 - y0) * t + Math.sin(th) * r * 0.34;
    if (isFront === front) {
      if (!cur) {
        cur = [];
        segs.push(cur);
      }
      cur.push(x, y);
    } else cur = null;
  }
  const col = front ? mix(COPPER, ZAP_L, hot * 0.6) : mix(COPPER_D, ZAP, hot * 0.4);
  for (const s of segs) {
    if (s.length < 4) continue;
    const path = poly(s, false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.stroke(path);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.1;
    ctx.stroke(path);
    if (front) {
      ctx.strokeStyle = rgba(COPPER_L, 0.9);
      ctx.lineWidth = 0.7;
      ctx.save();
      ctx.translate(-0.3, -0.6);
      ctx.stroke(path);
      ctx.restore();
    }
  }
}

function prong(ctx: Ctx, s: number, back: boolean): [number, number] {
  const pts = back ? [0, -54, 0.5, -62, -0.5, -72] : [s * 3, -54, s * 12.5, -58, s * 12.6, -66, s * 9.5, -71.5];
  const path = smooth(pts, false);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.stroke(path);
  ctx.strokeStyle = back ? COPPER_D : COPPER;
  ctx.lineWidth = 2.2;
  ctx.stroke(path);
  const tx = pts[pts.length - 2];
  const ty = pts[pts.length - 1];
  blob(ctx, circle(tx, ty, 1.9), { fill: back ? COPPER_D : COPPER_L, shade: COPPER_D, lw: 1.1, so: [0.5, 0.5], lo: [0.3, 0.3] });
  return [tx, ty];
}

function paintStorm(ctx: Ctx, pose: Pose): void {
  const idle = pose.state === 'idle';
  const p = pose.p;
  const f = pose.f;
  const hot = idle ? 0 : pose.p < 0.18 ? 1 : Math.max(0, 1 - (pose.p - 0.18) / 0.7);
  const top = plinth(ctx, { rx: 30, ry: 12, h: 7, side: '#9690a2', top: '#bdb8c8', courses: 2, blocks: 9, seed: 111, trim: COPPER });

  // Copper machine housing with a gauge and pipes.
  const hb = top + 2;
  const ht = top - 9;
  const house = drumSide(17, 6.8, hb, ht);
  blob(ctx, house, { fill: COPPER, shade: COPPER_D, light: COPPER_L, lw: 1.8, so: [2, 0.6], lo: [1.6, 0.4] });
  clipTo(ctx, house, () => {
    const g = ctx.createLinearGradient(-17, 0, 17, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.3)');
    g.addColorStop(0.45, 'rgba(255,246,220,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.35)');
    ctx.fillStyle = g;
    ctx.fill(house);
    ctx.fillStyle = COPPER_D;
    ctx.beginPath();
    ctx.ellipse(0, ht + 4.6, 17, 6.8, 0, 0, PI);
    ctx.ellipse(0, ht + 3.6, 17, 6.8, 0, PI, 0, true);
    ctx.fill();
  });
  for (let i = 1; i < 8; i++) {
    const ang = (i / 8) * PI;
    flat(ctx, circle(Math.cos(ang) * 16, ht + 2 + Math.sin(ang) * 6.6, 0.6), COPPER_L, false);
  }
  blob(ctx, ellipse(0, ht, 17, 6.8), { fill: COPPER_D, shade: shade(COPPER_D, 0.3), light: COPPER, lw: 1.6, so: [0.8, 1], lo: [0.6, 0.8] });
  // Gauge.
  flat(ctx, circle(-8.5, hb + 1, 3.8), C.cream, INK, 1.3);
  const needle = -PI / 2 + (idle ? wave(p, 1) * 0.5 : 0.9 * hot + 0.2);
  strokes(ctx, [[-8.5, hb + 1, -8.5 + Math.cos(needle) * 2.8, hb + 1 + Math.sin(needle) * 2.8]], C.red, 0.8);
  flat(ctx, circle(-8.5, hb + 1, 0.6), INK, false);
  // Indicator bulb.
  glow(ctx, 9, hb + 0.5, 5, ZAP, 0.4 + (idle ? (f % 2) * 0.25 : hot * 0.5));
  flat(ctx, circle(9, hb + 0.5, 1.8), idle && f % 2 ? ZAP_L : ZAP, INK, 1);
  // Side pipes.
  for (const s of [-1, 1]) {
    const pp = smooth([s * 17, ht + 4, s * 24, ht + 4, s * 25, top + 4], false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.stroke(pp);
    ctx.strokeStyle = COPPER;
    ctx.lineWidth = 2;
    ctx.stroke(pp);
  }

  // Two little lightning rods on the plinth.
  const rodTips: [number, number][] = [];
  for (const s2 of [-1, 1]) {
    const rx = s2 * 23.5;
    const rb = top + 3;
    const rt = top - 20;
    flat(ctx, capsule(rx, rb, rx, rt, 1), COPPER_D, INK, 1);
    for (let i = 0; i < 2; i++) blob(ctx, ellipse(rx, rb - 4 - i * 2.6, 2.8 - i * 0.4, 1.1), { fill: '#f4f0e6', shade: '#c9c1b0', lw: 0.9, so: [0.3, 0.4], lo: [0.2, 0.2] });
    blob(ctx, circle(rx, rt - 1.4, 2.2), { fill: COPPER, shade: COPPER_D, light: COPPER_L, lw: 1.1, so: [0.5, 0.6], lo: [0.4, 0.4] });
    if (hot > 0.2 || (idle && f % 3 === 2)) glow(ctx, rx, rt - 1.4, 6, ZAP, 0.5);
    rodTips.push([rx, rt - 1.4]);
  }

  // Back coil turns, pillar, front coil turns.
  const cy0 = ht - 2;
  const cy1 = -50;
  coil(ctx, cy0, cy1, 11, 6.5, 5.5, false, hot);
  const pil = poly([-5.4, ht, -3.2, -52, 3.2, -52, 5.4, ht]);
  blob(ctx, pil, { fill: '#4c4458', shade: '#2f2a38', light: '#7a7088', lw: 1.6, so: [1.2, 0.5], lo: [1, 0.4] });
  coil(ctx, cy0, cy1, 11, 6.5, 5.5, true, hot);
  if (hot > 0) glow(ctx, 0, (cy0 + cy1) / 2, 20, ZAP, 0.35 * hot);

  // Insulator stack.
  for (let i = 0; i < 3; i++) {
    const y = -51 - i * 2.4;
    blob(ctx, ellipse(0, y, 5.2 - i * 0.6, 1.7), { fill: '#f4f0e6', shade: '#c9c1b0', lw: 1.1, so: [0.4, 0.6], lo: [0.3, 0.3] });
  }

  // Cradle prongs (back one behind the orb).
  const tb = prong(ctx, 0, true);
  // Orb glow.
  const pulse = idle ? 0.45 + wave(p, 1) * 0.12 : 0.6 + hot * 0.4;
  glow(ctx, ORB.x, ORB.y, 18 + hot * 18, ZAP, pulse);
  // Glass orb with a storm inside.
  const orb = circle(ORB.x, ORB.y, ORB.r);
  const g = ctx.createRadialGradient(ORB.x - 3, ORB.y - 3, 1, ORB.x, ORB.y, ORB.r);
  g.addColorStop(0, hot > 0.5 ? '#ffffff' : '#bdf6ff');
  g.addColorStop(0.45, hot > 0.5 ? ZAP_L : '#5d7fd6');
  g.addColorStop(1, hot > 0.5 ? ZAP : '#33306e');
  ctx.fillStyle = g;
  ctx.fill(orb);
  clipTo(ctx, orb, () => {
    // Swirling cloud bands.
    const rot = (idle ? p : 0.3) * PI * 2;
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = rgba(i === 1 ? '#a8b8ff' : '#2a2560', hot > 0.5 ? 0.25 : 0.6);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(ORB.x, ORB.y + 1, ORB.r * (0.85 - i * 0.22), ORB.r * (0.35 - i * 0.06), rot * (i % 2 ? -1 : 1) * 0.2 + i, 0.3, PI * 1.4);
      ctx.stroke();
    }
    // Inner lightning.
    const rnd = prand(f * 7 + (idle ? 3 : 50));
    const a0 = rnd() * PI * 2;
    bolt(ctx, ORB.x, ORB.y, ORB.x + Math.cos(a0) * ORB.r, ORB.y + Math.sin(a0) * ORB.r, f * 13 + 5, 0.9, 1.8);
  });
  ink(ctx, orb, 1.6);
  flat(ctx, ellipse(ORB.x - 3.8, ORB.y - 4.4, 2.8, 1.8, -0.6), rgba('#ffffff', 0.85), false);
  flat(ctx, circle(ORB.x + 4.6, ORB.y + 4, 0.9), rgba('#ffffff', 0.6), false);
  // Front prongs.
  const tl = prong(ctx, -1, false);
  const tr = prong(ctx, 1, false);
  // Base collar of the cradle.
  blob(ctx, ellipse(0, -53.5, 6, 2.2), { fill: COPPER, shade: COPPER_D, light: COPPER_L, lw: 1.2, so: [0.5, 0.6], lo: [0.4, 0.4] });

  // Sparks.
  const tips = [tl, tr, tb];
  const rnd = prand(f * 31 + (idle ? 11 : 97));
  if (idle) {
    const k = 1 + (f % 3 === 0 ? 1 : 0);
    for (let i = 0; i < k; i++) {
      const tip = tips[Math.floor(rnd() * 3)];
      const ang = Math.atan2(tip[1] - ORB.y, tip[0] - ORB.x) + (rnd() - 0.5) * 0.8;
      bolt(ctx, tip[0], tip[1], ORB.x + Math.cos(ang) * ORB.r, ORB.y + Math.sin(ang) * ORB.r, f * 17 + i, 1, 1.6);
    }
    // A rod sparks to the coil now and then.
    if (f % 3 === 2) {
      const [rx, ry] = rodTips[f % 2];
      bolt(ctx, rx, ry, rx * 0.45, ry - 10, f * 29, 0.9, 1.8);
    }
    // A stray crackle down the coil.
    if (f % 2 === 1) {
      const y = cy0 + (cy1 - cy0) * (0.2 + rnd() * 0.6);
      bolt(ctx, -9, y, -13 - rnd() * 3, y - 4 - rnd() * 3, f * 23, 0.8, 1.2);
    }
  } else {
    for (const tip of tips) bolt(ctx, ORB.x, ORB.y, tip[0], tip[1], f * 41 + tip[0], 1.2 + hot, 2.2);
    if (hot > 0.5) for (const [rx, ry] of rodTips) bolt(ctx, rx, ry, rx * 0.4, ry - 16, f * 61 + rx, 1, 2.4);
    if (hot > 0.5) {
      for (let i = 0; i < 4; i++) {
        const ang = -PI / 2 + (rnd() - 0.5) * 2.6;
        const r = 18 + rnd() * 8;
        bolt(ctx, ORB.x + Math.cos(ang) * ORB.r, ORB.y + Math.sin(ang) * ORB.r, ORB.x + Math.cos(ang) * r, ORB.y + Math.sin(ang) * r, f * 53 + i, 1.4, 3);
      }
      flash(ctx, ORB.x, ORB.y, 12 * hot, f, 10, '#ffffff', ZAP);
    }
  }
  tuft(ctx, -16, top + 11.5, 0.8);
  tuft(ctx, 19, top + 11, 0.8);
}

// ------------------------------------------------------------ Dragonbreath Furnace

const BRICK = '#b8492f';
const BRICK_D = '#7e2c1c';
const BRICK_L = '#dc7a52';
const BRASS = '#dca43f';
const BRASS_D = '#9a6a1f';
const BRASS_L = '#ffe39a';

function brickRows(ctx: Ctx, path: Path2D, x0: number, y0: number, x1: number, y1: number, bw: number, bh: number, curve = 0, seed = 1): void {
  const rnd = prand(seed);
  clipTo(ctx, path, () => {
    ctx.fillStyle = shade(BRICK, 0.45);
    ctx.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4);
    let row = 0;
    for (let y = y1; y > y0 - bh; y -= bh, row++) {
      for (let x = x0 - (row % 2) * bw * 0.5; x < x1; x += bw) {
        const yy = y + curve * ((x - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 2;
        const j = rnd();
        ctx.fillStyle = j < 0.3 ? BRICK_L : j < 0.8 ? BRICK : mix(BRICK, BRICK_D, 0.5);
        ctx.fill(rrect(x + 0.4, yy - bh + 0.4, bw - 0.8, bh - 0.8, 0.6));
        ctx.fillStyle = rgba('#ffd2b0', 0.35);
        ctx.fillRect(x + 0.8, yy - bh + 0.7, bw - 2, 0.7);
      }
    }
  });
}

function bellows(ctx: Ctx, hx: number, hy: number, pump: number): void {
  // Hinged at (hx, hy) by the nozzle; handles to the left.
  const L = 17;
  const open = 0.36 - pump * 0.26;
  // Stand.
  flat(ctx, capsule(hx - 12, hy + 3, hx - 12, hy + 12, 1), C.woodShade, INK, 1);
  flat(ctx, capsule(hx - 3, hy + 3, hx - 3, hy + 12, 1), C.woodShade, INK, 1);
  // Bottom board.
  const bottom = smooth([hx, hy + 1, hx - L * 0.4, hy + 4.8, hx - L, hy + 4.2, hx - L - 1.4, hy + 1.2, hx - L * 0.4, hy + 0.2]);
  blob(ctx, bottom, { fill: C.wood, shade: C.woodShade, lw: 1.3, so: [0.6, 0.8], lo: [0.4, 0.4] });
  // Leather pleats between the boards.
  const tx = hx - Math.cos(open) * L;
  const ty = hy - Math.sin(open) * L;
  const leather = poly([hx - 1, hy, tx, ty, hx - L, hy + 1.5]);
  blob(ctx, leather, { fill: C.leather, shade: C.leatherShade, lw: 1.2, so: [0.6, 0.8], lo: [0.4, 0.4] });
  clipTo(ctx, leather, () => {
    ctx.strokeStyle = C.leatherShade;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = 1; i < 4; i++) {
      const t = i / 4;
      ctx.moveTo(hx - L * t, hy + 1);
      ctx.lineTo(hx - Math.cos(open) * L * t, hy - Math.sin(open) * L * t);
    }
    ctx.stroke();
  });
  // Top board + handle.
  at(ctx, hx, hy, -open, () => {
    blob(ctx, smooth([0, -0.2, -L * 0.4, -4.6, -L, -3.6, -L - 1.4, -0.2, -L * 0.4, 1]), { fill: C.woodLight, shade: C.wood, lw: 1.4, so: [0.6, 0.9], lo: [0.4, 0.4] });
    flat(ctx, capsule(-L, -0.8, -L - 5, -1.2, 0.9), C.woodShade, INK, 0.9);
    flat(ctx, circle(-L * 0.45, -1.2, 1.1), BRASS, INK, 0.7);
  });
  // Brass nozzle into the furnace.
  flat(ctx, poly([hx - 1, hy - 1.4, hx + 6, hy - 0.6, hx + 6, hy + 1.6, hx - 1, hy + 2]), BRASS, INK, 1.1);
}

function paintDragon(ctx: Ctx, pose: Pose): void {
  const idle = pose.state === 'idle';
  const p = pose.p;
  const f = pose.f;
  const roar = idle ? 0 : 1 - Math.abs(pose.p - 0.4) * 0.8;
  const pump = idle ? (wave(p, 1) + 1) / 2 : 1 - pose.p * 0.6;
  const top = plinth(ctx, { rx: 32, ry: 12.5, h: 6, side: '#8d8076', top: '#ab9f93', courses: 2, blocks: 9, seed: 121, trim: BRASS });
  // Soot scorch on the floor.
  flat(ctx, ellipse(2, top + 4, 18, 5), rgba('#3b2c2a', 0.25), false);

  // Chimney stack at the back-right with smoke + embers.
  const ch = rrect(11, -62, 11, top + 2 + 62, 0.8);
  brickRows(ctx, ch, 11, -62, 22, top + 2, 5.5, 3.6, 0, 122);
  clipTo(ctx, ch, () => {
    const g = ctx.createLinearGradient(11, 0, 22, 0);
    g.addColorStop(0, 'rgba(255,246,220,0.15)');
    g.addColorStop(1, 'rgba(43,24,48,0.35)');
    ctx.fillStyle = g;
    ctx.fill(ch);
  });
  ink(ctx, ch, 1.7);
  blob(ctx, rrect(9.5, -66, 14, 4.4, 1), { fill: BRASS, shade: BRASS_D, light: BRASS_L, lw: 1.4, so: [0.5, 0.8], lo: [0.3, 0.5] });
  flat(ctx, ellipse(16.5, -66, 5, 1.4), '#2a1c18', false);
  smoke(ctx, 16.5, -68, idle ? p : 0.15 + pose.p * 0.6, { n: 3, rise: 21, drift: 6, r0: 2.4, r1: 5.4, col: '#cfc4b8' });
  const er = prand(f * 5 + (idle ? 1 : 9));
  for (let i = 0; i < (idle ? 3 : 6); i++) {
    const ex = 14 + er() * 6 + (i % 2) * 2;
    const ey = -70 - er() * 16;
    glow(ctx, ex, ey, 3, C.fire, 0.7);
    flat(ctx, circle(ex, ey, 0.7), C.fireLight, false);
  }

  // Beehive furnace dome.
  const db = top + 1;
  const dome = new Path2D();
  dome.moveTo(-21, db);
  dome.bezierCurveTo(-22, db - 22, -9, -27, 0, -27);
  dome.bezierCurveTo(9, -27, 22, db - 22, 21, db);
  dome.ellipse(0, db, 21, 8, 0, 0, PI);
  dome.closePath();
  brickRows(ctx, dome, -22, -28, 22, db + 9, 5.2, 3.8, -2.5, 123);
  clipTo(ctx, dome, () => {
    const g = ctx.createRadialGradient(-7, -18, 2, 0, -8, 30);
    g.addColorStop(0, 'rgba(255,230,190,0.32)');
    g.addColorStop(0.5, 'rgba(255,246,220,0)');
    g.addColorStop(1, 'rgba(43,24,48,0.45)');
    ctx.fillStyle = g;
    ctx.fill(dome);
    // Heat glow on the lower bricks.
    const hg = ctx.createRadialGradient(0, db + 6, 2, 0, db + 6, 20);
    hg.addColorStop(0, rgba(C.fire, 0.55 + roar * 0.3));
    hg.addColorStop(1, rgba(C.fire, 0));
    ctx.fillStyle = hg;
    ctx.fill(dome);
  });
  ink(ctx, dome, 2);
  // Brass bands around the dome.
  for (const [y, rx] of [[db - 6, 21.6], [-18, 15]] as const) {
    const band = new Path2D();
    band.ellipse(0, y, rx, 6, 0, 0.12, PI - 0.12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.stroke(band);
    ctx.strokeStyle = BRASS;
    ctx.lineWidth = 2.2;
    ctx.stroke(band);
    ctx.strokeStyle = rgba(BRASS_L, 0.9);
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.ellipse(0, y - 0.6, rx, 6, 0, 0.6, PI * 0.7);
    ctx.stroke();
  }
  for (let i = 1; i < 6; i++) {
    const a = (i / 6) * PI;
    flat(ctx, circle(Math.cos(a) * 21.6, db - 6 + Math.sin(a) * 6, 0.65), BRASS_L, false);
  }

  // Firebox: arched mouth with a grate and a roaring fire.
  const fx = 0;
  const fb = db + 7.5;
  const fw = 14;
  const fh = 12;
  const mouth = new Path2D();
  mouth.moveTo(fx - fw / 2, fb);
  mouth.lineTo(fx - fw / 2, fb - fh + fw / 2);
  mouth.arc(fx, fb - fh + fw / 2, fw / 2, PI, 0);
  mouth.lineTo(fx + fw / 2, fb);
  mouth.closePath();
  const rim = new Path2D();
  rim.moveTo(fx - fw / 2 - 2.6, fb + 0.6);
  rim.lineTo(fx - fw / 2 - 2.6, fb - fh + fw / 2);
  rim.arc(fx, fb - fh + fw / 2, fw / 2 + 2.6, PI, 0);
  rim.lineTo(fx + fw / 2 + 2.6, fb + 0.6);
  rim.closePath();
  blob(ctx, rim, { fill: SLATE_D, shade: shade(SLATE_D, 0.3), light: SLATE, lw: 1.5, so: [0.8, 0.8], lo: [0.6, 0.6] });
  flat(ctx, mouth, '#5a1a10', false);
  clipTo(ctx, mouth, () => {
    const g = ctx.createRadialGradient(fx, fb - 2, 1, fx, fb - 4, 12);
    g.addColorStop(0, '#fff3b0');
    g.addColorStop(0.45, C.fire);
    g.addColorStop(1, '#a8301a');
    ctx.fillStyle = g;
    ctx.fillRect(fx - fw, fb - fh - 2, fw * 2, fh + 4);
    const rr = prand(f * 3 + (idle ? 0 : 40));
    for (let i = 0; i < 4; i++) {
      const x = fx - 5 + i * 3.3 + (rr() - 0.5);
      flame(ctx, x, fb + 0.5, 5 + rr() * 3 + roar * 3, (p + i * 0.25) % 1, { lean: (rr() - 0.5) * 1.5 });
    }
  });
  ink(ctx, mouth, 1.4);
  // Grate bars.
  strokes(ctx, [[fx - 4, fb - fh + 2, fx - 4, fb], [fx, fb - fh + 0.6, fx, fb], [fx + 4, fb - fh + 2, fx + 4, fb]], INK, 1.8);
  strokes(ctx, [[fx - 4, fb - fh + 2, fx - 4, fb], [fx, fb - fh + 0.6, fx, fb], [fx + 4, fb - fh + 2, fx + 4, fb]], SLATE, 0.8);
  glow(ctx, fx, fb + 2, 16 + roar * 6, C.fire, 0.45 + roar * 0.25);

  // Bellows on the left.
  bellows(ctx, -19, db - 8, pump);
  if (!idle || pump > 0.85) {
    ctx.globalAlpha = 0.7;
    puff(ctx, -38, db - 10 - (idle ? 0 : pose.p * 4), 2 + (idle ? 0 : pose.p * 2), '#e6ded0');
    ctx.globalAlpha = 1;
  }

  // Brass neck pipe and swivel collar where the dragon head sits.
  blob(ctx, rrect(-3.2, -32, 6.4, 7, 1), { fill: BRASS, shade: BRASS_D, light: BRASS_L, lw: 1.4, so: [0.8, 0.5], lo: [0.6, 0.4] });
  blob(ctx, ellipse(0, -26, 6.4, 2.4), { fill: BRASS, shade: BRASS_D, light: BRASS_L, lw: 1.3, so: [0.5, 0.6], lo: [0.4, 0.4] });
  blob(ctx, ellipse(0, -31.4, 5.4, 2), { fill: BRASS_D, shade: shade(BRASS_D, 0.3), light: BRASS, lw: 1.3, so: [0.5, 0.6], lo: [0.4, 0.4] });
  for (let i = 0; i < 5; i++) {
    const a = (i / 4) * PI;
    flat(ctx, circle(Math.cos(a) * 5.6, -26 + Math.sin(a) * 2.2, 0.6), BRASS_L, false);
  }

  // Coal heap + shovel on the right.
  const rnd = prand(124);
  for (let i = 0; i < 9; i++) {
    const cx = 18 + (rnd() - 0.5) * 12;
    const cy = top + 9 - rnd() * 4 - (i > 5 ? 3 : 0);
    blob(ctx, poly([cx - 2, cy, cx - 1, cy - 2, cx + 1.4, cy - 1.8, cx + 2, cy + 0.4]), { fill: '#2e2a30', shade: '#1a171c', light: '#5c5660', lw: 1, so: [0.4, 0.4], lo: [0.3, 0.3] });
    if (i % 4 === 1) {
      glow(ctx, cx, cy - 1, 3, C.fire, 0.4 + (idle ? (f % 2) * 0.2 : 0.3));
      flat(ctx, circle(cx, cy - 1, 0.6), C.fireLight, false);
    }
  }
  flat(ctx, capsule(23, top + 3, 29, top - 14, 0.8), C.woodShade, INK, 0.9);
  blob(ctx, poly([20.6, top + 4, 24.6, top + 2, 25.6, top + 7, 21.4, top + 8.4]), { fill: C.iron, shade: C.ironShade, lw: 1.1, so: [0.4, 0.4], lo: [0.3, 0.3] });
}

/** Brass dragon head on its swivel (crew:dragonhead), facing right. Mouth ~(11, -6). */
function paintDragonHead(ctx: Ctx, pose: Pose): void {
  ctx.scale(1.3, 1.3);
  const idle = pose.state === 'idle';
  const p = pose.p;
  const open = idle ? 0.06 + (pose.f === 2 ? 0.05 : 0) : pose.f === 0 ? 0.35 : 0.62 + Math.sin(pose.f * 1.7) * 0.05;
  const lift = idle ? wave(p) * 0.3 : -0.8;
  // Neck from the collar.
  for (let i = 0; i < 3; i++) {
    const y = -1 - i * 2.4;
    blob(ctx, ellipse(i * 0.6, y, 4.4 - i * 0.3, 1.9), { fill: i % 2 ? BRASS_D : BRASS, shade: BRASS_D, light: BRASS_L, lw: 1.2, so: [0.4, 0.5], lo: [0.3, 0.3] });
  }
  const hx = 1.6;
  const hy = -10 + lift;
  // Far horn.
  blob(ctx, smooth([hx - 2.6, hy - 4.4, hx - 9, hy - 9.6, hx - 12.4, hy - 9, hx - 9, hy - 6.6, hx - 3.8, hy - 1.8]), { fill: BRASS_D, shade: shade(BRASS_D, 0.3), lw: 1.2, so: [0.4, 0.4], lo: [0.3, 0.3] });
  // Lower jaw (hinged behind the cheek).
  const jx = hx + 1;
  const jy = hy + 1.6;
  const mouthGlow = !idle;
  if (mouthGlow) {
    // Glowing throat between the jaws (drawn before the lower jaw swings over it).
    const mouth = smooth([jx - 1, jy - 1.6, jx + 12.4, jy - 1.6, jx + 11 * Math.cos(open), jy + 11 * Math.sin(open) + 1.4, jx, jy + 2.4]);
    flat(ctx, mouth, '#8a1e12', INK, 1);
    clipTo(ctx, mouth, () => {
      flat(ctx, ellipse(jx + 7, jy + 1.6 + open * 2.2, 5.4, 1.4 + open * 2.6, open * 0.45), C.fire, false);
      flat(ctx, ellipse(jx + 7.6, jy + 1.4 + open * 2, 3.4, 0.8 + open * 1.6, open * 0.45), C.fireLight, false);
      flat(ctx, ellipse(jx + 8.4, jy + 1.2 + open * 1.8, 1.6, 0.5 + open * 0.8, open * 0.45), '#ffffff', false);
    });
  }
  at(ctx, jx, jy, open, () => {
    blob(ctx, smooth([-1.6, -0.8, 6, 0, 11.6, 0.3, 11.2, 2.6, 7, 3.4, 0, 3]), { fill: BRASS, shade: BRASS_D, light: BRASS_L, lw: 1.3, so: [0.5, 0.8], lo: [0.4, 0.4] });
    ctx.fillStyle = '#fff6e0';
    for (const tx of [5, 8, 10.4]) {
      ctx.beginPath();
      ctx.moveTo(tx - 0.9, 0.2);
      ctx.lineTo(tx, -1.8);
      ctx.lineTo(tx + 0.9, 0.2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
  });
  if (mouthGlow) glow(ctx, hx + 11, hy + 3 + open * 3, 10, C.fire, 0.8);
  // Skull + upper jaw.
  const skull = smooth([hx - 5, hy + 1.4, hx - 5, hy - 4, hx - 1, hy - 7.4, hx + 4, hy - 6.8, hx + 7.4, hy - 4.2, hx + 12.4, hy - 2.8, hx + 13.4, hy - 0.2, hx + 12.4, hy + 1.8, hx + 6, hy + 1.8, hx + 1, hy + 3.4]);
  blob(ctx, skull, { fill: BRASS, shade: BRASS_D, light: BRASS_L, lw: 1.5, so: [1, 1.1], lo: [0.8, 0.8] });
  // Upper fangs.
  ctx.fillStyle = '#fff6e0';
  for (const tx of [hx + 6.4, hx + 9.6, hx + 12]) {
    ctx.beginPath();
    ctx.moveTo(tx - 0.9, hy + 1.6);
    ctx.lineTo(tx, hy + 4);
    ctx.lineTo(tx + 0.9, hy + 1.6);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
  // Snout ridge + nostril.
  strokes(ctx, [[hx + 4, hy - 5.6, hx + 9, hy - 3.4, hx + 12.2, hy - 2.4]], BRASS_D, 0.8);
  flat(ctx, ellipse(hx + 11.6, hy - 1.2, 1, 0.7), '#3a1a10', false);
  glow(ctx, hx + 11.8, hy - 1.2, 3, C.fire, idle ? 0.35 + wave(p, 2) * 0.15 : 0.8);
  // Cheek plate with rivets.
  blob(ctx, smooth([hx - 3.6, hy - 1.6, hx + 1.4, hy - 3.6, hx + 3.4, hy + 0.6, hx - 0.6, hy + 2.6]), { fill: BRASS_D, shade: shade(BRASS_D, 0.25), light: BRASS, lw: 1, so: [0.4, 0.4], lo: [0.3, 0.3] });
  flat(ctx, circle(hx - 0.6, hy - 0.4, 0.6), BRASS_L, false);
  // Ember-gem eye under a heavy brow.
  glow(ctx, hx + 3.6, hy - 3.8, 4, C.red, 0.5);
  flat(ctx, ellipse(hx + 3.6, hy - 3.6, 1.7, 1.3), '#ff5a2a', INK, 0.8);
  flat(ctx, circle(hx + 3.2, hy - 4, 0.5), '#fff2c0', false);
  blob(ctx, smooth([hx + 0.8, hy - 5.6, hx + 4, hy - 7.6, hx + 7, hy - 5.2, hx + 4.4, hy - 5.6]), { fill: BRASS, shade: BRASS_D, light: BRASS_L, lw: 1.1, so: [0.3, 0.4], lo: [0.3, 0.3] });
  // Near horn + back frill.
  blob(ctx, smooth([hx - 1.4, hy - 5.6, hx - 7, hy - 12, hx - 11.4, hy - 12.6, hx - 8, hy - 9, hx - 3.4, hy - 3.2]), { fill: BRASS, shade: BRASS_D, light: BRASS_L, lw: 1.3, so: [0.5, 0.5], lo: [0.4, 0.4] });
  for (const [x, y, s] of [[hx - 5.4, hy - 1.4, 1], [hx - 5.6, hy + 2, 0.8], [hx - 4.4, hy + 5, 0.7]] as const) {
    blob(ctx, poly([x + 1, y - 1.6 * s, x - 4 * s, y, x + 1, y + 1.6 * s]), { fill: BRASS_D, shade: shade(BRASS_D, 0.3), lw: 1, so: [0.3, 0.3], lo: [0.2, 0.2] });
  }
  // Idle smoke from the nostril.
  if (idle) {
    for (let i = 0; i < 2; i++) {
      const t = (p + i * 0.5) % 1;
      ctx.globalAlpha = 0.8 * (1 - t);
      flat(ctx, circle(hx + 12.6 + t * 3, hy - 2.4 - t * 7, 0.9 + t * 1.6), '#ddd4c6', false);
    }
    ctx.globalAlpha = 1;
  }
}

// ------------------------------------------------------------ Pitch Catapult

const PITCH = '#2d2328';
const PITCH_L = '#5d4b55';
const MUSTARD = '#dba42c';

function tarBarrel(ctx: Ctx, x: number, yb: number, w: number, h: number, p: number, smoking: boolean, rot = 0): void {
  at(ctx, x, yb, rot, () => {
    barrel(ctx, 0, 0, w, h, '#6a4630', C.ironShade);
    // Tar oozing over the lid and down the side.
    blob(ctx, smooth([-w / 2 - 0.4, -h + 0.4, -w * 0.2, -h - 1.4, w / 2 + 0.4, -h + 0.2, w / 2 - 0.6, -h + 3, w * 0.25, -h + 1.4, -w * 0.2, -h + 4.4, -w * 0.35, -h + 1.4]), { fill: PITCH, shade: shade(PITCH, 0.3), light: PITCH_L, lw: 1, so: [0.3, 0.4], lo: [0.3, 0.3] });
    flat(ctx, ellipse(-w * 0.15, -h - 0.4, w * 0.18, 0.5), rgba('#ffffff', 0.55), false);
  });
  if (smoking) smoke(ctx, x, yb - h - 2, p, { n: 3, rise: 22, drift: 4, r0: 1.8, r1: 4.8, col: '#a99f9a', alpha: 0.95 });
}

const CAT = { px: -2, py: -17, len: 29 };
const DEG = PI / 180;

function catapultArm(ctx: Ctx, ang: number, loaded: boolean, p: number): void {
  const { px, py, len } = CAT;
  at(ctx, px, py, ang, () => {
    // Tapered arm with iron straps.
    blob(ctx, poly([-3, -2.4, len - 4, -1.7, len - 4, 1.7, -3, 2.4]), { fill: C.wood, shade: C.woodShade, light: C.woodLight, lw: 1.5, so: [0.6, 1], lo: [0.4, 0.6] });
    for (const x of [6, 14]) flat(ctx, rrect(x, -2.6, 1.8, 5.2, 0.5), C.ironShade, INK, 0.8);
    // Bucket: an iron-bound cup on the arm's upper side (local -y).
    at(ctx, len - 3, 0, 0, () => {
      blob(ctx, smooth([-5.4, -1, -5, 2.6, 0, 3.8, 5, 2.6, 5.4, -1, 0, -1.6]), { fill: C.woodShade, shade: shade(C.woodShade, 0.3), light: C.wood, lw: 1.4, so: [0.6, 0.6], lo: [0.4, 0.4] });
      strokes(ctx, [[-5, 1, 5, 1]], C.ironShade, 1);
    });
  });
  if (loaded) {
    // Barrel sits in the cup (drawn upright-ish).
    const bx = px + Math.cos(ang) * (len - 3) + Math.sin(ang) * 1.2;
    const by = py + Math.sin(ang) * (len - 3) - Math.cos(ang) * 1.2;
    tarBarrel(ctx, bx, by + 1, 7.8, 8.6, p, true, ang + PI);
    // Drip from the cup.
    const dt = p;
    flat(ctx, ellipse(bx + 2, by + 2 + dt * 6, 0.8, 1.2 + dt * 0.6), PITCH, INK, 0.6);
  }
}

function paintTar(ctx: Ctx, pose: Pose): void {
  const idle = pose.state === 'idle';
  const p = idle ? pose.p : 0;
  const f = pose.f;
  const ANG = [-118, -73, -80, -100, -122, -144, -160, -160];
  const ang = (idle ? -160 : ANG[Math.min(ANG.length - 1, f)]) * DEG;
  const loaded = idle || f === ANG.length - 1;
  const shake = !idle && f === 1 ? 0.8 : 0;
  const top = plinth(ctx, { rx: 33, ry: 13, h: 6, side: C.stone, top: C.stoneLight, courses: 2, blocks: 9, seed: 131, trim: MUSTARD });
  // Plank deck, tar-stained.
  const deck = ellipse(0, top - 1, 28, 10.6);
  flat(ctx, deck, C.wood, INK, 1.3);
  clipTo(ctx, deck, () => {
    ctx.strokeStyle = C.woodShade;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = -26; x <= 26; x += 5) {
      ctx.moveTo(x, top - 13);
      ctx.lineTo(x + 1.5, top + 11);
    }
    ctx.stroke();
    flat(ctx, ellipse(-6, top + 2, 9, 2.6), rgba(PITCH, 0.55), false);
    flat(ctx, ellipse(10, top - 4, 4, 1.4), rgba(PITCH, 0.45), false);
  });

  ctx.save();
  ctx.translate(0, shake);
  const POST = 6;
  const PT = -41;
  const far = '#86552c';
  // Far side: rail, upright, brace (behind the arm).
  flat(ctx, capsule(-24, top - 9.5, 22, top - 9.5, 2), far, INK, 1.3);
  flat(ctx, capsule(POST + 1, top - 9.5, POST + 1, PT - 4, 2.1), far, INK, 1.3);
  flat(ctx, capsule(21, top - 9.5, POST + 1.5, PT + 10, 1.7), far, INK, 1.2);
  pennant(ctx, POST + 1, PT - 5, 20, p, MUSTARD, { len: 15, w: 7, swallow: true, stripe: PITCH, knob: MUSTARD, pole: C.woodShade });
  // Cocking rope from the arm down to a cleat on the rail.
  if (loaded) {
    const bx = CAT.px + Math.cos(ang) * (CAT.len - 7);
    const by = CAT.py + Math.sin(ang) * (CAT.len - 7);
    strokes(ctx, [[bx, by, -22, top - 6]], INK, 2);
    strokes(ctx, [[bx, by, -22, top - 6]], '#d8c08a', 1);
  }
  // Pivot block.
  blob(ctx, rrect(CAT.px - 5, CAT.py - 1, 10, top - 3.5 - CAT.py + 1, 1), { fill: far, shade: shade(far, 0.3), lw: 1.3, so: [0.6, 0.8] });
  // Throwing arm.
  if (!idle && f === 0) {
    ctx.strokeStyle = rgba('#fff6dc', 0.9);
    ctx.lineWidth = 1.5;
    for (const r of [CAT.len + 1, CAT.len - 4]) {
      ctx.beginPath();
      ctx.arc(CAT.px, CAT.py, r, -168 * DEG, -120 * DEG);
      ctx.stroke();
    }
  }
  catapultArm(ctx, ang, loaded, idle ? p : 0);
  // Torsion skein (twisted rope) at the pivot.
  blob(ctx, circle(CAT.px, CAT.py, 4.8), { fill: '#d6bd84', shade: '#a58a52', light: '#f1dfae', lw: 1.4, so: [0.8, 0.8], lo: [0.6, 0.6] });
  clipTo(ctx, circle(CAT.px, CAT.py, 4.8), () => {
    ctx.strokeStyle = '#a58a52';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = -6; i <= 6; i += 2) {
      ctx.moveTo(CAT.px + i - 3, CAT.py - 5);
      ctx.lineTo(CAT.px + i + 3, CAT.py + 5);
    }
    ctx.stroke();
  });
  blob(ctx, circle(CAT.px, CAT.py, 1.7), { fill: C.iron, lw: 1, so: [0.4, 0.4], lo: [0.3, 0.3] });
  // Near side: rail, upright, brace, padded crossbar.
  flat(ctx, capsule(-26, top - 4, 24, top - 4, 2.4), C.wood, INK, 1.4);
  flat(ctx, ellipse(24.4, top - 4, 1.5, 2.3), C.woodLight, INK, 0.9);
  flat(ctx, capsule(POST, top - 4, POST, PT, 2.3), C.wood, INK, 1.4);
  strokes(ctx, [[POST - 1, top - 6, POST - 1, PT + 2]], C.woodLight, 0.7);
  flat(ctx, capsule(22, top - 4, POST + 0.5, PT + 12, 1.9), C.wood, INK, 1.3);
  for (const y of [top - 14, PT + 8]) flat(ctx, rrect(POST - 2.6, y, 5.2, 1.8, 0.5), C.ironShade, INK, 0.8);
  blob(ctx, ellipse(POST - 0.5, PT + 0.5, 4, 3.4), { fill: C.cream, shade: C.creamShade, lw: 1.3, so: [0.5, 0.6], lo: [0.4, 0.4] });
  strokes(ctx, [[POST - 3.6, PT - 0.4, POST + 2.8, PT + 1.8]], C.leatherShade, 0.8);
  if (!idle && f === 1) {
    strokes(ctx, [[POST + 5, PT - 4, POST + 8.5, PT - 7.4], [POST + 6, PT + 1, POST + 10.4, PT + 0.4], [POST - 3, PT - 5, POST - 4.4, PT - 9]], '#fff6dc', 1.5);
  }
  // Big spoked wheels on the near side.
  wheel(ctx, -17, top + 0.5, 6.4, 0.3, C.ironShade);
  wheel(ctx, 16, top + 0.5, 6.4, 0.8, C.ironShade);
  ctx.restore();

  // Bubbling tar cauldron over a little fire at the front-left.
  const kx = -25;
  const ky = top + 8.5;
  flame(ctx, kx - 2, ky + 1.5, 4 + wave(p, 1) * 0.6, p);
  flame(ctx, kx + 2.4, ky + 1.5, 3.4, (p + 0.5) % 1);
  blob(ctx, smooth([kx - 6, ky - 6, kx - 6.4, ky - 1.6, kx - 3.4, ky + 1.4, kx + 3.4, ky + 1.4, kx + 6.4, ky - 1.6, kx + 6, ky - 6]), { fill: '#3b3a42', shade: '#24232a', light: '#68676f', lw: 1.4, so: [0.8, 0.8], lo: [0.6, 0.6] });
  flat(ctx, ellipse(kx, ky - 6, 6, 1.8), PITCH, INK, 1.2);
  const bub = idle ? p : 0.5;
  for (let i = 0; i < 2; i++) {
    const t = (bub + i * 0.5) % 1;
    flat(ctx, circle(kx - 2 + i * 3.6, ky - 6.6 - t * 1.2, 0.6 + t * 0.9), PITCH_L, INK, 0.6);
  }
  smoke(ctx, kx, ky - 8, idle ? p : 0.3, { n: 2, rise: 14, drift: -3, r0: 1.4, r1: 3.4, col: '#b8aea8', alpha: 0.8 });
  // Spare tar barrels at the front-right.
  tarBarrel(ctx, 26, top + 7.6, 7, 8.4, p, false);
  tarBarrel(ctx, 4, top + 10, 6.4, 7.4, p, false);
  tuft(ctx, -5, top + 12.4, 0.8);
}

// ------------------------------------------------------------ crews + registration

const MORTAR_GUNNER: GunnerLook = { hat: 'helmet', hatCol: SLATE, hatShade: SLATE_D, tunic: C.blue, tunicShade: C.blueShade, muffs: true, badge: THUNDER };
const MORTAR_LOADER: GunnerLook = { hat: 'cap', hatCol: THUNDER, hatShade: THUNDER_D, tunic: C.cream, tunicShade: C.creamShade, beard: '#a8693a' };
registerCrew('mortar_gunner', (ctx, pose) => paintGunner(ctx, pose, MORTAR_GUNNER));
registerCrew('mortar_loader', (ctx, pose) => paintLoader(ctx, pose, MORTAR_LOADER, '#3f4350', 3.6));
registerSprite('crew:dragonhead', { w: 56, h: 46, ax: 21, ay: 33, frames: { idle: 4, attack: 6 }, fps: { idle: 4, attack: 24 }, paint: paintDragonHead });

registerSprite('tower:artillery_mortar', { ...ART_BODY, frames: { idle: 4, attack: 8 }, fps: { idle: 4, attack: 14 }, paint: paintMortar });
registerTowerArt('artillery_mortar', {
  body: 'tower:artillery_mortar',
  crew: [
    { sprite: 'crew:mortar_loader', x: -23, y: -5 },
    { sprite: 'crew:mortar_gunner', x: 25, y: -4 },
  ],
  attackTime: 8 / 14,
});

registerSprite('tower:artillery_storm', { ...BODY_BOX, frames: { idle: 6, attack: 6 }, fps: { idle: 8, attack: 14 }, paint: paintStorm });
registerTowerArt('artillery_storm', { body: 'tower:artillery_storm', attackTime: 6 / 14 });

registerSprite('tower:artillery_dragon', { ...BODY_BOX, frames: { idle: 6, attack: 4 }, fps: { idle: 6, attack: 16 }, paint: paintDragon });
registerTowerArt('artillery_dragon', { body: 'tower:artillery_dragon', crew: [{ sprite: 'crew:dragonhead', x: 0, y: -27 }], attackTime: 4 / 16 });

registerSprite('tower:artillery_tar', { ...BODY_BOX, frames: { idle: 4, attack: 8 }, fps: { idle: 5, attack: 14 }, paint: paintTar });
registerTowerArt('artillery_tar', { body: 'tower:artillery_tar', attackTime: 8 / 14 });


