// Bog Lurker: a glossy mound of fen mud with a wide, jagged maw, three
// wobbling eye-stalks, cattails and a lily pad stuck in its back. It oozes
// along with squash-and-stretch, rears back and spits green venom, and melts
// into a bubbling puddle when it dies. Medium enemy, ~32px mound plus stalks
// (~42px). Faces right.

import { registerSprite, type Pose } from '../../sprites';
import { blob, circle, ellipse, fade, flat, glow, groundShadow, smooth, swing, wave, type Ctx } from '../kit';
import { INK, mix, rgba, shade, tint } from '../palette';
import { cord, ease, lerp, orb, ring, span, spec, teeth } from './_rig1';

const MUD = '#6f603c';
const MUD_D = '#463a24';
const MUD_L = '#a08c5c';
const MUD_WET = '#8a7a4e';
const SKIRT = '#5a4b2e';
const STALK = '#8f7f55';
const STALK_D = '#5e5034';
const WEED = '#5f8f45';
const WEED_D = '#3c6a2e';
const DUCK = '#9ccf52';
const PAD = '#5fa04a';
const PAD_D = '#3c7a34';
const MAW = '#3a1824';
const TOOTH = '#efe6c4';
const VENOM = '#9be04a';
const VENOM_L = '#e2ff9a';
const IRIS = '#b6e34a';

interface Shape {
  sx: number;
  sy: number;
  /** + leans the top forward. */
  shear: number;
  /** Extra forward bulge of the front (ooze wave). */
  push: number;
  /** Mouth opening 0..1. */
  open: number;
  /** Stalk droop 0..1 (death). */
  droop: number;
  /** Puddle spread 0..1 (death). */
  melt: number;
  blink: number;
}

function shapeFor(pose: Pose): Shape {
  const { state, p } = pose;
  const s: Shape = { sx: 1, sy: 1, shear: 0, push: 0, open: 0.25, droop: 0, melt: 0, blink: -1 };
  if (state === 'idle') {
    s.sx = 1 + wave(p) * 0.03;
    s.sy = 1 - wave(p) * 0.035;
    s.open = 0.2 + Math.max(0, wave(p, 1, 0.3)) * 0.25;
    s.blink = pose.f === 2 ? 1 : -1;
  } else if (state === 'walk') {
    // Ooze: the front surges forward while the body squashes, then the back catches up.
    s.sx = 1 + wave(p) * 0.07;
    s.sy = 1 - wave(p) * 0.08;
    s.shear = wave(p, 1, 0.2) * 0.1;
    s.push = Math.max(0, wave(p, 1, 0.1)) * 2.4;
    s.open = 0.18 + Math.max(0, wave(p, 1, 0.5)) * 0.15;
    s.blink = pose.f === 5 ? 0 : -1;
  } else if (state === 'attack') {
    const k = swing(p);
    // Rear back (tall, leaning back, cheeks full), then lunge and spit.
    s.sy = 1 + Math.max(0, -k) * 0.16 - Math.max(0, k) * 0.1;
    s.sx = 1 - Math.max(0, -k) * 0.08 + Math.max(0, k) * 0.1;
    s.shear = k * 0.2;
    s.push = Math.max(0, k) * 3;
    s.open = k < 0 ? 0.05 : 0.15 + k * 0.85;
  } else if (state === 'death') {
    const m = ease(span(p, 0.08, 0.7));
    const recoil = Math.sin(span(p, 0, 0.18) * Math.PI);
    s.sy = lerp(1 + recoil * 0.12, 0.16, m);
    s.sx = lerp(1 - recoil * 0.06, 1.55, m);
    s.shear = -recoil * 0.12;
    s.open = 0.7 * (1 - m) + recoil * 0.3;
    s.droop = ease(span(p, 0.05, 0.6));
    s.melt = m;
    s.blink = p > 0.2 ? 0.55 : -1;
  }
  return s;
}

/**
 * Fade the whole cached frame (kit.blob paints highlights at a fixed alpha,
 * so a globalAlpha fade would leave ghost crescents behind).
 */
function fadeOut(ctx: Ctx, a: number): void {
  if (a >= 1) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = `rgba(0,0,0,${1 - Math.max(0, a)})`;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
}

function paint(ctx: Ctx, pose: Pose): void {
  const { state, p } = pose;
  const s = shapeFor(pose);
  const M = (x: number, y: number): [number, number] => {
    const front = x > 0 ? (x / 22) * s.push : 0;
    return [x * s.sx - y * s.shear + front, y * s.sy];
  };
  const pts = (list: number[]) => {
    const out: number[] = [];
    for (let i = 0; i < list.length; i += 2) {
      const [x, y] = M(list[i], list[i + 1]);
      out.push(x, y);
    }
    return out;
  };

  ctx.globalAlpha = 1;
  groundShadow(ctx, 24 + s.melt * 10, 6.5, 0.32);

  // Mud puddle skirt + slime trail behind it.
  const trail = state === 'walk' ? 1 : 0.6;
  blob(ctx, ellipse(-22 - s.melt * 4, 0.6, 9 * trail + s.melt * 6, 2.2 + s.melt), { fill: mix(SKIRT, '#3f4a3a', 0.25), shade: false, light: MUD_WET, ink: false, lo: [0, 0.8] });
  const skirtW = 22 + s.melt * 14;
  blob(ctx, smooth([-skirtW - 1, 0.6, -skirtW * 0.6, -1.6, 0, -2.2, skirtW * 0.6, -1.6, skirtW + 1.5, 0.8, skirtW * 0.5, 2.6, -skirtW * 0.5, 2.6]), { fill: SKIRT, shade: shade(SKIRT, 0.3), light: MUD_WET, lw: 1.3, so: [0.5, 1], lo: [0.5, 0.8] });

  // Cattails behind the mound.
  const cat = (bx: number, by: number, tx: number, ty: number, sway: number) => {
    const [x0, y0] = M(bx, by);
    const [x1, y1] = M(tx + sway, ty);
    cord(ctx, [x0, y0, lerp(x0, x1, 0.5) - 1, lerp(y0, y1, 0.5), x1, y1], '#9aa85a', 1.1);
    const a = Math.atan2(y1 - y0, x1 - x0);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(a + Math.PI / 2);
    blob(ctx, ellipse(0, 2.6, 1.6, 3.4), { fill: '#8a5a30', shade: '#5e3b21', light: '#b07a45', lw: 1, so: [0.5, 0.6] });
    ctx.restore();
    cord(ctx, [x1, y1, x1 + (x1 - x0) * 0.12, y1 + (y1 - y0) * 0.12], '#9aa85a', 0.7, false);
  };
  const sway = state === 'walk' ? wave(p, 1, 0.4) * 1.5 : wave(p) * 0.6;
  if (s.melt < 0.9) {
    cat(-12, -20, -19, -40 + s.melt * 30, sway);
    cat(-9, -22, -12, -43 + s.melt * 32, sway * 1.3);
  }

  // ------------------------------------------------------------ mound
  const body = smooth(
    pts([-21, 0.4, -22.6, -8, -18.6, -21, -8, -30, 5, -30.4, 14.6, -23.4, 20.6, -15, 22.6, -9, 20.6, -3, 16, 0.6, 4, 1.4, -10, 1.4]),
  );
  blob(ctx, body, { fill: MUD, shade: MUD_D, light: MUD_L, so: [3, 3], lo: [2, 2.2], lw: 1.8 });
  ctx.save();
  ctx.clip(body);
  // Murky teal bog-water line soaking up from the base, then the dark underside.
  const wl = ctx.createLinearGradient(0, -14 * s.sy, 0, 1);
  wl.addColorStop(0, rgba('#3f6b62', 0));
  wl.addColorStop(0.45, rgba('#3f6b62', 0.55));
  wl.addColorStop(1, rgba('#24403c', 0.85));
  ctx.fillStyle = wl;
  ctx.fillRect(-40, -16, 80, 20);
  ctx.strokeStyle = rgba('#b9f0dc', 0.35);
  ctx.lineWidth = 0.8;
  ctx.stroke(smooth(pts([-22, -6.4, -14, -7.6, -6, -7.4]), false));
  // Mud lumps, speckles and duckweed.
  const lumps = [
    [-14, -14, 3.4, 2.4],
    [-4, -20, 2.6, 1.8],
    [8, -18, 2.4, 1.6],
    [-16, -6, 2.2, 1.6],
    [2, -9, 2, 1.4],
  ];
  for (const [x, y, rx, ry] of lumps) {
    const [mx, my] = M(x, y);
    flat(ctx, ellipse(mx + 0.5, my + 0.9, rx * 1.05, ry * s.sy), shade(MUD_D, 0.2), false);
    flat(ctx, ellipse(mx, my, rx, ry * s.sy), MUD_WET, false);
    flat(ctx, ellipse(mx - rx * 0.25, my - ry * 0.35 * s.sy, rx * 0.55, ry * 0.4 * s.sy), tint(MUD_L, 0.15), false);
  }
  const duck = [
    [-17, -16],
    [-15.4, -17.6],
    [-11, -25],
    [-6.6, -26.4],
    [12, -21],
    [13.6, -19.6],
    [-19, -10],
    [6, -26],
  ];
  for (const [x, y] of duck) {
    const [mx, my] = M(x, y);
    flat(ctx, ellipse(mx, my, 1, 0.8), DUCK, false);
  }
  // Draped pondweed.
  const weed = (list: number[], col: string, w: number) => cord(ctx, pts(list), col, w, false);
  weed([-20, -12, -15, -16, -12, -10, -13.4, -3], WEED_D, 1.6);
  weed([-20, -12, -15, -16, -12, -10, -13.4, -3], WEED, 1);
  weed([10, -27, 14, -22, 13, -17], WEED_D, 1.5);
  weed([10, -27, 14, -22, 13, -17], WEED, 0.9);
  // Glossy wet sheen, top-left.
  ctx.save();
  ctx.globalAlpha *= 0.55;
  cord(ctx, pts([-16, -17, -11, -25, -4, -28.4]), '#f4f0d8', 1.6, false);
  ctx.restore();
  ctx.restore();
  // Surface bubbles.
  const bub = (x: number, y: number, r: number) => {
    const [mx, my] = M(x, y);
    flat(ctx, circle(mx, my, r), mix(MUD_L, '#cfe8c8', 0.35), INK, 0.7);
    flat(ctx, circle(mx + r * 0.2, my + r * 0.25, r * 0.6), MUD_WET, false);
    spec(ctx, mx - r * 0.35, my - r * 0.35, r * 0.38);
  };
  bub(-9, -13, 1.6);
  bub(-1.4, -22.6, 1.1);
  bub(-14, -3.6, 1);
  // Moss cap over the crown of the mound.
  const cap = pts([-17, -21.6, -12, -28.4, -3, -31.6, 6, -31.4, 12.6, -26.6, 6, -27.6, -2, -27, -9, -24, -14, -19.4]);
  const capP = smooth(cap);
  blob(ctx, capP, { fill: WEED, shade: WEED_D, light: DUCK, lw: 1.2, so: [0.7, 1] });
  for (let i = 0; i < cap.length - 2; i += 2) {
    const mx = (cap[i] + cap[i + 2]) / 2;
    const my = (cap[i + 1] + cap[i + 3]) / 2;
    if (my > -26 * s.sy) cord(ctx, [mx, my, mx + 0.3, my + 2.4], WEED_D, 0.8, false);
  }

  // Lily pad stuck on top with a little pink flower.
  if (s.melt < 0.95) {
    const [lx, ly] = M(-6, -29.4);
    ctx.save();
    ctx.translate(lx, ly + s.melt * 2);
    ctx.rotate(-0.14 - s.shear * 0.6);
    const padP = new Path2D();
    padP.ellipse(0, 0, 7, 2.4, 0, 0.35, Math.PI * 2 - 0.05);
    padP.lineTo(0, 0);
    padP.closePath();
    blob(ctx, padP, { fill: PAD, shade: PAD_D, light: '#9ed06a', lw: 1.1, so: [0.6, 0.8] });
    ctx.strokeStyle = PAD_D;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-5, -0.8);
    ctx.moveTo(0, 0);
    ctx.lineTo(-3, 1.6);
    ctx.stroke();
    blob(ctx, smooth([-3, -0.4, -2, -3.4, -1, -1.6, 0, -3.8, 1, -1.4, 2, -3, 2.4, -0.2]), { fill: '#f2a6c4', shade: '#c96a92', lw: 0.8, so: [0.4, 0.5] });
    flat(ctx, circle(-0.2, -0.8, 0.7), '#ffe27a', false);
    ctx.restore();
  }

  // ------------------------------------------------------------ maw
  const o = s.open;
  const up = pts([-1, -12.8, 6, -17 - o * 2.2, 13, -17.8 - o * 3, 19.6, -16 - o * 3.4, 24, -13 - o * 2.6]);
  const lo = pts([24, -13 + o * 0.6, 20.4, -8.4 + o * 2.6, 13.6, -7 + o * 4, 6, -8.4 + o * 2.6, -1, -12.8]);
  const mouthP = smooth([...up, ...lo]);
  flat(ctx, mouthP, MAW, INK, 1.3);
  ctx.save();
  ctx.clip(mouthP);
  // Tongue + throat glow of venom.
  const [tgx, tgy] = M(12, -10 + o * 2.4);
  flat(ctx, ellipse(tgx, tgy, 6, 2 + o * 1.4), '#8e3a50', false);
  flat(ctx, ellipse(tgx - 1.4, tgy - 0.6, 2.4, 0.7), '#b8606e', false);
  if (state === 'attack') glow(ctx, ...M(10, -12), 8, VENOM, 0.5 * o);
  ctx.restore();
  // Jagged, uneven teeth along both lips.
  for (let i = 0; i < up.length - 2; i += 2) {
    teeth(ctx, up[i], up[i + 1] + 0.3, up[i + 2], up[i + 3] + 0.3, i === 4 ? 3 : 2, 2.4 + o * 0.9, 1, TOOTH, INK);
  }
  for (let i = 0; i < lo.length - 2; i += 2) {
    teeth(ctx, lo[i], lo[i + 1] - 0.3, lo[i + 2], lo[i + 3] - 0.3, 2, 2 + o * 0.7, -1, TOOTH, INK);
  }
  // Two long crooked fangs at the front.
  const fang = (x: number, y: number, len: number, dir: number, lean: number) => {
    blob(ctx, smooth([x - 1.2, y, x + 1.2, y, x + lean, y + dir * len]), { fill: TOOTH, shade: shade(TOOTH, 0.3), light: false, lw: 0.9, so: [0.4, 0.4] });
  };
  fang(up[6] - 1.4, up[7] + 0.4, 4 + o * 1.2, 1, -0.6);
  fang(lo[2] - 1, lo[3] - 0.4, 3.4 + o, -1, 0.6);
  // Lip ridge over the maw for a fleshy read.
  cord(ctx, up, MUD_L, 1.1, false);

  // Drool / venom string.
  const [dx, dy] = M(19, -9.6 + o * 2);
  const dripLen = 2.6 + wave(p, 1, 0.2) * 0.8 + (state === 'attack' && o < 0.2 ? 2 : 0);
  if (s.melt < 0.7) {
    blob(ctx, smooth([dx - 0.7, dy, dx + 0.7, dy, dx + 0.9, dy + dripLen, dx, dy + dripLen + 1.2, dx - 0.9, dy + dripLen]), { fill: VENOM, shade: '#5fa030', light: VENOM_L, lw: 0.7, so: [0.3, 0.4] });
  }

  // ------------------------------------------------------------ eye-stalks
  const stalks: [number, number, number, number, number, number][] = [
    // base x, base y, length, lean, eye r, phase
    [-3, -28.6, 13, -0.15, 3.2, 0],
    [6, -29, 10.4, 0.25, 2.8, 0.33],
    [13.4, -23.4, 7.4, 0.55, 2.3, 0.62],
  ];
  for (const [bx, by, len, lean, er, ph] of stalks) {
    const [x0, y0] = M(bx, by);
    let bob = 0;
    let tilt = 0;
    if (state === 'walk') {
      bob = wave(p, 1, ph) * 1.4;
      tilt = wave(p, 1, ph + 0.25) * 0.22;
    } else if (state === 'idle') {
      bob = wave(p, 1, ph) * 0.8;
      tilt = wave(p, 1, ph + 0.2) * 0.14;
    } else if (state === 'attack') {
      const k = swing(p);
      tilt = -k * 0.3;
      bob = -Math.max(0, -k) * 1.5;
    }
    // Stalk angle measured from straight up; droop swings it down and back.
    const a = lean + tilt - s.droop * (1.9 + ph * 1.2);
    const L = (len + bob) * (1 - s.melt * 0.45);
    const x1 = x0 + Math.sin(a) * L;
    const y1 = y0 - Math.cos(a) * L;
    const mx = x0 + Math.sin(a * 0.4) * L * 0.55;
    const my = y0 - Math.cos(a * 0.4) * L * 0.55;
    const stalkP = smooth([x0, y0, mx, my, x1, y1], false);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.stroke(stalkP);
    ctx.strokeStyle = STALK;
    ctx.lineWidth = 2.2;
    ctx.stroke(stalkP);
    ctx.strokeStyle = STALK_D;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let t = 0.3; t < 0.9; t += 0.25) {
      const rx = lerp(x0, x1, t);
      const ry = lerp(y0, y1, t);
      ctx.moveTo(rx - 1, ry + 0.3);
      ctx.lineTo(rx + 1, ry - 0.3);
    }
    ctx.stroke();
    // Eyeball: glowing swamp-green iris with a goat slit.
    glow(ctx, x1, y1, er * 2.4, IRIS, 0.22);
    const eyeP = circle(x1, y1, er);
    flat(ctx, eyeP, '#f4f0cc', INK, 1.1);
    ctx.save();
    ctx.clip(eyeP);
    const look = state === 'death' ? -0.2 : 0.55;
    flat(ctx, circle(x1 + look * er * 0.5, y1 + er * 0.1, er * 0.66), IRIS, false);
    flat(ctx, ellipse(x1 + look * er * 0.5, y1 + er * 0.1, er * 0.16, er * 0.55), '#1c2410', false);
    flat(ctx, ellipse(x1, y1 + er * 0.9, er * 1.2, er * 0.45), rgba('#2b1830', 0.25), false);
    const lid = s.blink >= 0 ? s.blink : 0.3;
    // Heavy upper lid slanting down toward the front (mean squint).
    const tiltL = s.blink >= 0.9 ? 0 : state === 'death' ? -0.2 : 0.42;
    ctx.translate(x1, y1);
    ctx.rotate(tiltL);
    ctx.fillStyle = STALK;
    ctx.fillRect(-er * 2, -er * 2, er * 4, er + er * 2 * lid);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-er * 1.4, -er + er * 2 * lid);
    ctx.lineTo(er * 1.4, -er + er * 2 * lid);
    ctx.stroke();
    ctx.restore();
    if (lid < 0.8) spec(ctx, x1 + look * er * 0.5 - er * 0.3, y1 + er * 0.05, er * 0.24);
  }

  // ------------------------------------------------------------ venom spit
  if (state === 'attack') {
    const k = swing(p);
    if (k < 0) {
      // Cheeks full: venom leaks at the lip corner.
      const [cx, cy] = M(22.6, -12.6);
      flat(ctx, circle(cx, cy, 1 - k * 0.6), VENOM, INK, 0.6);
    }
    if (p > 0.45 && p < 0.95) {
      const t = span(p, 0.45, 0.95);
      const [mx0, my0] = M(23, -12);
      const gx = mx0 + 4 + t * 22;
      const gy = my0 - 1 - Math.sin(t * Math.PI) * 3;
      // Trailing droplets.
      for (let i = 1; i <= 3; i++) flat(ctx, circle(gx - i * 3.4, gy + i * 0.5, 1.4 - i * 0.3), VENOM, INK, 0.6);
      orb(ctx, gx, gy, 3.2 - t * 0.6, VENOM, VENOM_L);
    }
  }

  // ------------------------------------------------------------ death bubbles
  if (state === 'death') {
    const bubbles = [
      [-10, 0.15],
      [6, 0.3],
      [-2, 0.45],
      [14, 0.55],
      [-18, 0.62],
    ];
    for (const [bx, t0] of bubbles) {
      const t = span(p, t0, t0 + 0.3);
      if (t <= 0 || t >= 1) continue;
      const by = -3 - (1 - s.sy) * 2;
      if (t < 0.7) {
        const r = 0.6 + t * 2.6;
        flat(ctx, circle(bx, by - r * 0.6, r), MUD_WET, INK, 0.7);
        spec(ctx, bx - r * 0.35, by - r * 0.9, r * 0.3);
      } else {
        ring(ctx, bx, by, 3 + (t - 0.7) * 10, 1.2 + (t - 0.7) * 3, tint(MUD_L, 0.3), 1 - t, 0.9);
      }
    }
  }
  if (state === 'death') fadeOut(ctx, fade(p, 0.62));
}

registerSprite('enemy:lurker', {
  w: 108,
  h: 72,
  ax: 52,
  ay: 58,
  frames: { idle: 4, walk: 8, attack: 6, death: 8 },
  fps: { walk: 10 },
  paint,
});
