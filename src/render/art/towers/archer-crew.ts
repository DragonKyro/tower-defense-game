// Archer crew figures (~22px, chunky heads). Feet at (0, 0), facing right.
// Usually only the waist up shows above a rail. One painter, many looks.
//
// Attack timeline (6 frames): draw, full draw, RELEASE (frame 2, p = 0.4),
// follow-through, reach for the quiver, nock. Idle: breathing + a blink.

import type { Pose } from '../../sprites';
import { blob, capsule, circle, ellipse, eye, flat, glow, limb, poly, smooth, wave, type Ctx } from '../kit';
import { C, INK, mix, rgba, shade, tint, type Hex } from '../palette';

export type Headgear = 'hood' | 'cap' | 'helm' | 'longhood' | 'redcap' | 'leaf';
export type BowKind = 'short' | 'recurve' | 'long' | 'living';

export interface ArcherLook {
  tunic: Hex;
  tunicD: Hex;
  head: Headgear;
  hat: Hex;
  hatD: Hex;
  trim?: Hex;
  feather?: Hex;
  /** Jerkin / vest over the tunic. */
  vest?: Hex;
  cape?: Hex;
  capeD?: Hex;
  /** Leaf cloak instead of a cape. */
  leafCape?: boolean;
  skin?: Hex;
  skinD?: Hex;
  hair?: Hex;
  bow: BowKind;
  bowC?: Hex;
  bowD?: Hex;
  bowTip?: Hex;
  fletch?: Hex;
  arrowGlow?: Hex;
  spyglass?: boolean;
  freckles?: boolean;
  /** Overall size (default 1.1). */
  scale?: number;
  /** Face markings (druid). */
  paint?: Hex;
}

const BOW: Record<BowKind, { hl: number; c: number }> = {
  short: { hl: 8.5, c: 2.4 },
  recurve: { hl: 9.2, c: 2.2 },
  long: { hl: 15, c: 2.4 },
  living: { hl: 9.6, c: 2.6 },
};

function arrow(ctx: Ctx, x0: number, y: number, x1: number, fletch: Hex, glowC?: Hex): void {
  if (glowC) glow(ctx, x1, y, 5, glowC, 0.7);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(x0, y);
  ctx.lineTo(x1 - 1.5, y);
  ctx.stroke();
  ctx.strokeStyle = glowC ? tint(glowC, 0.3) : C.woodLight;
  ctx.lineWidth = 0.8;
  ctx.stroke();
  flat(ctx, poly([x1 + 1.8, y, x1 - 1.6, y - 1.6, x1 - 0.8, y, x1 - 1.6, y + 1.6]), glowC ?? C.steel, INK, 0.7);
  flat(ctx, poly([x0 + 0.5, y, x0 + 3.8, y - 2, x0 + 3, y, x0 + 3.8, y + 0.4]), fletch, INK, 0.6);
}

function bowPath(bx: number, by: number, hl: number, c: number): Path2D {
  const p = new Path2D();
  p.moveTo(bx - c, by - hl);
  p.quadraticCurveTo(bx + c, by, bx - c, by + hl);
  return p;
}

/** Thick bow stave with an ink outline. */
function stave(ctx: Ctx, path: Path2D, col: Hex, dark: Hex, w: number): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = w + 1.5;
  ctx.stroke(path);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.stroke(path);
  ctx.save();
  ctx.translate(0.45, 0.2);
  ctx.strokeStyle = dark;
  ctx.lineWidth = w * 0.35;
  ctx.stroke(path);
  ctx.restore();
}

function headgear(ctx: Ctx, L: ArcherLook, hx: number, hy: number, back: boolean): void {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(1.06, 1.06);
  ctx.translate(-hx, -hy);
  headgear0(ctx, L, hx, hy, back);
  ctx.restore();
}

function headgear0(ctx: Ctx, L: ArcherLook, hx: number, hy: number, back: boolean): void {
  const h = L.hat;
  const d = L.hatD;
  if (L.head === 'hood' || L.head === 'longhood' || L.head === 'leaf') {
    const deep = L.head === 'longhood';
    const pts = [
      hx + 6.4, hy - 3.1,
      hx + 3.6, hy - (deep ? 2.6 : 3.6),
      hx + 0.6, hy - 2.8,
      hx - 1.0, hy - 0.4,
      hx - 0.7, hy + 3.2,
      hx + 0.8, hy + 5.4,
      hx - 3.0, hy + 6.2,
      hx - 5.9, hy + 3.6,
      hx - 6.7, hy - 0.8,
      hx - (deep ? 9.5 : 8.4), hy - (deep ? 1.2 : 3.0),
      hx - (deep ? 12 : 10.2), hy + (deep ? 2.5 : -1.2),
      hx - 8.2, hy - 5.4,
      hx - 4.0, hy - 6.9,
      hx + 1.5, hy - 7.0,
      hx + 5.4, hy - 5.2,
    ];
    if (back) return;
    const hood = smooth(pts);
    blob(ctx, hood, { fill: h, shade: d, lw: 1.3, so: [1.1, 1.3], lo: [0.8, 0.9] });
    // Inner rim: depth of the hood around the face.
    ctx.strokeStyle = shade(h, 0.45);
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(hx + 5.6, hy - 2.9);
    ctx.quadraticCurveTo(hx + 0.6, hy - 3.6, hx - 0.4, hy - 0.2);
    ctx.quadraticCurveTo(hx - 0.4, hy + 3.2, hx + 0.6, hy + 4.8);
    ctx.stroke();
    if (L.trim) {
      ctx.strokeStyle = L.trim;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(hx + 6.0, hy - 3.6);
      ctx.quadraticCurveTo(hx + 0.4, hy - 4.2, hx - 1.2, hy - 0.4);
      ctx.quadraticCurveTo(hx - 1.4, hy + 3.4, hx - 0.2, hy + 5.4);
      ctx.stroke();
    }
    if (L.head === 'leaf') {
      // Leaves layered along the hood's outer edge + a sprout on top.
      const leaves: [number, number, number][] = [
        [hx - 5.8, hy + 3.4, 2.4],
        [hx - 7.2, hy - 1.0, 2.0],
        [hx - 6.2, hy - 5.2, 1.4],
        [hx - 2.4, hy - 7.2, 1.0],
        [hx + 2.0, hy - 7.4, 0.5],
        [hx + 5.6, hy - 5.0, -0.2],
      ];
      for (const [x, y, a] of leaves) leafShape(ctx, x, y, 3.4, 1.8, a, mix(h, C.leafLight, 0.35), d);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hx + 0.5, hy - 6.6);
      ctx.quadraticCurveTo(hx + 0.2, hy - 9.5, hx + 1.6, hy - 10.5);
      ctx.stroke();
      ctx.strokeStyle = C.leafShade;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      leafShape(ctx, hx + 3.2, hy - 11, 2.6, 1.4, -0.4, C.leafLight, C.leaf);
      leafShape(ctx, hx - 0.6, hy - 11.2, 2.2, 1.2, -2.6, C.leafLight, C.leaf);
    }
    if (deep) {
      // Gold clasp at the throat.
      flat(ctx, circle(hx + 1.4, hy + 5.2, 1.3), L.trim ?? C.gold, INK, 0.8);
      flat(ctx, circle(hx + 1.0, hy + 4.8, 0.45), C.goldLight, false);
    }
  } else if (L.head === 'cap') {
    if (back) {
      // Hair at the back below the cap.
      blob(ctx, smooth([hx - 5.4, hy - 2, hx - 6, hy + 2.5, hx - 3.6, hy + 4.6, hx - 1.2, hy + 2.6, hx - 1, hy - 2]), { fill: L.hair ?? C.brown, lw: 1.1 });
      return;
    }
    const cap = smooth([hx - 5.6, hy - 1.4, hx - 5.2, hy - 5.8, hx - 1, hy - 7.8, hx + 4, hy - 6.8, hx + 6.1, hy - 3.8, hx + 8.8, hy - 2.6, hx + 5.4, hy - 1.6, hx + 0.2, hy - 2.2, hx - 3, hy - 0.8]);
    if (L.feather) {
      const fth = smooth([hx - 3.2, hy - 4.2, hx - 7, hy - 9.5, hx - 11.5, hy - 12.8, hx - 9.2, hy - 8.4, hx - 5.2, hy - 3.2]);
      blob(ctx, fth, { fill: L.feather, lw: 1.1, so: [0.6, 0.8], lo: [0.5, 0.5] });
      ctx.strokeStyle = shade(L.feather, 0.4);
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(hx - 4.2, hy - 4);
      ctx.quadraticCurveTo(hx - 7.8, hy - 8.4, hx - 10.8, hy - 12);
      ctx.stroke();
    }
    blob(ctx, cap, { fill: h, shade: d, lw: 1.3, so: [1, 1.2], lo: [0.7, 0.8] });
    if (L.trim) {
      ctx.save();
      ctx.clip(cap);
      ctx.strokeStyle = L.trim;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy - 2.6);
      ctx.quadraticCurveTo(hx, hy - 4.2, hx + 6.4, hy - 3.6);
      ctx.stroke();
      ctx.restore();
    }
  } else if (L.head === 'helm') {
    if (back) {
      // Navy coif under the helm.
      blob(ctx, smooth([hx - 5.6, hy - 2.5, hx - 6.2, hy + 3, hx - 2.8, hy + 6, hx + 1, hy + 5.6, hx - 0.8, hy + 2.4, hx - 0.8, hy - 2]), { fill: L.tunic, shade: L.tunicD, lw: 1.2 });
      return;
    }
    // Plume.
    const plume = smooth([hx - 1, hy - 7.6, hx - 3.5, hy - 11.4, hx - 8.6, hy - 11.2, hx - 10.6, hy - 7, hx - 7.4, hy - 8.6, hx - 3.8, hy - 6.6]);
    blob(ctx, plume, { fill: L.feather ?? C.blue, lw: 1.1, so: [0.8, 0.9], lo: [0.6, 0.6] });
    const dome = smooth([hx - 6.6, hy - 1.2, hx - 5.8, hy - 6.4, hx - 0.4, hy - 8.4, hx + 5, hy - 6.6, hx + 6.4, hy - 2.6, hx + 8.4, hy - 1.6, hx + 6, hy - 0.8, hx, hy - 1.6, hx - 4, hy - 0.4]);
    blob(ctx, dome, { fill: h, shade: d, lw: 1.3, so: [1.1, 1.2], lo: [0.8, 0.9] });
    flat(ctx, ellipse(hx - 2.2, hy - 5.6, 1.4, 0.8, -0.5), C.steelLight, false);
    ctx.save();
    ctx.clip(dome);
    ctx.strokeStyle = L.trim ?? C.gold;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(hx - 7, hy - 2.2);
    ctx.quadraticCurveTo(hx, hy - 3.8, hx + 8, hy - 2.6);
    ctx.stroke();
    ctx.restore();
    // Gold comb ridge.
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(hx - 4.8, hy - 6.6);
    ctx.quadraticCurveTo(hx - 0.5, hy - 9.6, hx + 4.2, hy - 6.8);
    ctx.stroke();
    ctx.strokeStyle = L.trim ?? C.gold;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  } else if (L.head === 'redcap') {
    if (back) {
      blob(ctx, smooth([hx - 5.2, hy - 2, hx - 6.2, hy + 2.6, hx - 3.4, hy + 4.6, hx - 1.2, hy + 2.6, hx - 1, hy - 2]), { fill: L.hair ?? '#d9772f', lw: 1.1 });
      return;
    }
    // Floppy stocking cap that folds back over itself.
    const cap = smooth([hx - 5.8, hy - 1.6, hx - 5.8, hy - 6.4, hx - 2.6, hy - 9.4, hx + 2.4, hy - 9.8, hx + 1.4, hy - 12.6, hx - 3.4, hy - 13.4, hx - 8.6, hy - 11.4, hx - 10.4, hy - 7.6, hx - 8.4, hy - 9.2, hx - 4.2, hy - 10.4, hx - 0.8, hy - 9.6, hx + 4.8, hy - 6.4, hx + 6.4, hy - 2.8, hx + 1, hy - 3]);
    blob(ctx, cap, { fill: h, shade: d, lw: 1.3, so: [1, 1.2], lo: [0.7, 0.8] });
    // Tassel.
    flat(ctx, circle(hx - 10.2, hy - 7, 1.5), L.trim ?? C.gold, INK, 0.9);
    // Rolled cream brim.
    blob(ctx, smooth([hx - 6.4, hy - 1.4, hx - 6, hy - 3.8, hx + 0.5, hy - 4.6, hx + 6.8, hy - 3.6, hx + 7.2, hy - 1.6, hx + 1, hy - 2.2]), { fill: C.cream, shade: C.creamShade, lw: 1.1 });
    if (L.feather) {
      const fth = smooth([hx - 4, hy - 3.6, hx - 6.4, hy - 9, hx - 5.8, hy - 13.6, hx - 4.6, hy - 9.2, hx - 2.6, hy - 4]);
      blob(ctx, fth, { fill: L.feather, lw: 1, so: [0.5, 0.6], lo: [0.4, 0.4] });
    }
  }
}

function leafShape(ctx: Ctx, x: number, y: number, len: number, w: number, a: number, fill: Hex, dark: Hex): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  const p = smooth([-len * 0.5, 0, 0, -w, len * 0.6, -w * 0.4, len, 0, len * 0.6, w * 0.5, 0, w]);
  blob(ctx, p, { fill, shade: dark, lw: 0.9, so: [0.5, 0.6], lo: [0.4, 0.4] });
  ctx.restore();
}

export function paintArcherCrew(ctx: Ctx, pose: Pose, L: ArcherLook): void {
  const atk = pose.state === 'attack';
  const skin = L.skin ?? C.skin;
  const skinD = L.skinD ?? C.skinShade;
  let pull = 0.06;
  let nocked = true;
  let twang = 0;
  let recoil = 0;
  let lean = 0;
  let hand: 'string' | 'ear' | 'quiver' = 'string';
  if (atk) {
    const p = pose.p;
    if (p < 0.1) {
      pull = 0.6;
      lean = -0.03;
    } else if (p < 0.3) {
      pull = 1;
      lean = -0.07;
    } else if (p < 0.5) {
      pull = 0;
      nocked = false;
      twang = 1;
      recoil = 1;
      lean = 0.04;
      hand = 'ear';
    } else if (p < 0.7) {
      pull = 0;
      nocked = false;
      twang = 0.45;
      hand = 'ear';
      lean = 0.02;
    } else if (p < 0.9) {
      nocked = false;
      hand = 'quiver';
    } else pull = 0.25;
  }
  const spy = !!L.spyglass && !atk;
  const breathe = pose.state === 'idle' ? wave(pose.p) * 0.45 : 0;
  const blink = pose.state === 'idle' && pose.f === 2;
  const y0 = breathe;
  ctx.save();
  ctx.translate(0, 0);
  ctx.rotate(lean);
  const sc = L.scale ?? 1.1;
  ctx.scale(sc, sc);

  const B = BOW[L.bow];
  const bx = 10.6 + recoil * 0.9 + (L.bow === 'long' ? 0.4 : 0);
  const by = (L.bow === 'long' ? -12.8 : -11.6) + y0;
  const c = B.c + pull * 1.4;
  const hl = B.hl - pull * 0.6;
  const nx = bx - c - pull * 7;

  // ---- back layer: quiver, cape, hair.
  const qv = capsule(-5.6, -1 + y0, -3.0, -15 + y0, 2.0, 1.8);
  if (!L.leafCape) {
    // Fletchings poking out of the quiver.
    for (let i = 0; i < 3; i++) {
      const fx = -3.4 + i * 1.1;
      const fy = -16.2 + y0 - i * 0.4;
      flat(ctx, capsule(fx - 0.3, fy + 2, fx + 0.2, fy - 1.6, 0.9), i === 1 ? C.cream : (L.fletch ?? C.red), INK, 0.6);
    }
    blob(ctx, qv, { fill: C.leather, shade: C.leatherShade, lw: 1.1, so: [0.8, 0], lo: [0.6, 0] });
    flat(ctx, capsule(-5.4, -5 + y0, -3.6, -5.4 + y0, 0.5), L.trim ?? C.leatherShade, false);
  }
  if (L.cape) {
    blob(ctx, smooth([0, -12.8 + y0, -5.5, -12 + y0, -8.6, -6 + y0, -8.8, 1 + y0, -4, 0.5 + y0, -2, -6 + y0]), { fill: L.cape, shade: L.capeD, lw: 1.2 });
  }
  const hx = 0.2;
  const hy = -17.6 + y0;
  headgear(ctx, L, hx, hy, true);

  // ---- torso.
  const torso = smooth([-4.8, 1 + y0, -5.4, -7 + y0, -4.0, -12.4 + y0, 0.5, -13.4 + y0, 4.2, -12.4 + y0, 5.6, -7 + y0, 5.2, 1 + y0]);
  blob(ctx, torso, { fill: L.tunic, shade: L.tunicD, lw: 1.3, so: [1.2, 1], lo: [0.8, 0.8] });
  ctx.save();
  ctx.clip(torso);
  if (L.vest) {
    flat(ctx, smooth([-6, 2 + y0, -6, -10 + y0, -2, -12 + y0, 0.5, -6 + y0, 1.5, 2 + y0]), L.vest, false);
    ctx.strokeStyle = shade(L.vest, 0.35);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(1.2, -10 + y0);
    ctx.lineTo(1.6, 1 + y0);
    ctx.stroke();
  }
  if (L.trim) {
    ctx.strokeStyle = L.trim;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-3.5, -12.2 + y0);
    ctx.quadraticCurveTo(0.5, -10.4 + y0, 4.6, -12 + y0);
    ctx.moveTo(1.6, -11.2 + y0);
    ctx.lineTo(1.9, 1 + y0);
    ctx.stroke();
  }
  // Belt.
  flat(ctx, rrectish(-6, -4.6 + y0, 12, 1.8), C.leatherShade, false);
  flat(ctx, rrectish(1.2, -4.9 + y0, 2.2, 2.4), L.trim ?? C.bronze, false);
  ctx.restore();
  line2(ctx, torso);
  if (L.leafCape) leafCape(ctx, y0, L);

  // ---- head.
  blob(ctx, ellipse(hx, hy, 5.6, 5.2), { fill: skin, shade: skinD, lw: 1.3, so: [1.2, 1.3], lo: [0.8, 0.9] });
  // Ear (mostly hidden by hoods).
  if (L.head !== 'hood' && L.head !== 'longhood' && L.head !== 'leaf') blob(ctx, ellipse(hx - 1.6, hy + 0.6, 1.4, 1.8), { fill: skin, shade: skinD, lw: 0.9 });
  // Nose.
  blob(ctx, ellipse(hx + 5.7, hy + 0.9, 1.3, 1.15), { fill: skin, shade: skinD, lw: 0.9, so: [0.4, 0.5], light: false });
  flat(ctx, ellipse(hx + 2.7, hy + 2.5, 1.3, 0.75), 'rgba(226,120,110,0.45)', false);
  if (L.freckles) {
    ctx.fillStyle = rgba(C.brownShade, 0.7);
    for (const [fx, fy] of [[1.6, 1.6], [2.6, 2.2], [3.4, 1.5]]) {
      ctx.beginPath();
      ctx.arc(hx + fx, hy + fy, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (L.paint) flat(ctx, capsule(hx + 1.4, hy + 1.2, hx + 3.6, hy + 1.6, 0.45), L.paint, false);
  // Eye + brow.
  const ex = hx + 2.9;
  const ey = hy - 0.3;
  if (spy) {
    // Squinting the far eye shut while looking through the glass.
    line(ctx, ex - 1, ey + 0.2, ex + 1, ey, 0.9);
  } else if (blink) {
    line(ctx, ex - 1.1, ey + 0.3, ex + 1.1, ey + 0.3, 0.9);
  } else eye(ctx, ex, ey, 1.35, atk ? 0.6 : 0.4);
  ctx.strokeStyle = shade(L.hair ?? C.brown, 0.3);
  ctx.lineWidth = 0.95;
  ctx.beginPath();
  ctx.moveTo(ex - 1.6, ey - 2.0 + (atk && pull > 0.5 ? 0.5 : 0));
  ctx.lineTo(ex + 1.6, ey - 2.3);
  ctx.stroke();
  // Mouth: determined line while aiming, small smile otherwise.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  if (atk && pull > 0.5) {
    ctx.moveTo(hx + 2.6, hy + 3.1);
    ctx.lineTo(hx + 4.2, hy + 3.0);
  } else {
    ctx.moveTo(hx + 2.4, hy + 2.9);
    ctx.quadraticCurveTo(hx + 3.4, hy + 3.7, hx + 4.4, hy + 2.8);
  }
  ctx.stroke();
  if (L.head === 'longhood') {
    // Deep hood shadow over the brow, with one glinting eye.
    ctx.save();
    ctx.clip(ellipse(hx, hy, 5.6, 5.2));
    ctx.fillStyle = rgba(shade(L.hat, 0.5), 0.55);
    ctx.fillRect(hx - 6, hy - 6, 12, 4.6);
    ctx.restore();
  }
  headgear(ctx, L, hx, hy, false);

  // ---- spyglass (idle lookout).
  if (spy) {
    const sx0 = hx + 3.2;
    const sy0 = hy - 0.5;
    limb(ctx, -0.5, -11 + y0, sx0 - 0.5, sy0 + 3.2, 1.3, { fill: L.tunic, shade: L.tunicD, lw: 1.1 });
    blob(ctx, capsule(sx0, sy0, sx0 + 9.5, sy0 - 1.4, 1.3, 1.7), { fill: C.bronze, shade: C.bronzeShade, lw: 1.1 });
    flat(ctx, capsule(sx0 + 3.2, sy0 - 0.5, sx0 + 3.6, sy0 - 0.5, 1.6), C.gold, INK, 0.7);
    flat(ctx, ellipse(sx0 + 9.6, sy0 - 1.4, 0.8, 1.7), C.waterLight, INK, 0.7);
    flat(ctx, circle(sx0 + 0.8, sy0 + 2.6, 1.5), skin, INK, 0.9);
  }

  // ---- bow + arrow.
  const bp = bowPath(bx, by, hl, c);
  const bowC = L.bowC ?? C.wood;
  const bowD = L.bowD ?? C.woodShade;
  stave(ctx, bp, bowC, bowD, L.bow === 'long' ? 2.2 : 2);
  const tipC = L.bowTip ?? (L.bow === 'recurve' ? C.gold : bowD);
  if (L.bow === 'recurve') {
    // Recurved tips curl forward.
    for (const s of [-1, 1]) {
      const tp = new Path2D();
      tp.moveTo(bx - c, by + s * hl);
      tp.quadraticCurveTo(bx - c - 0.6, by + s * (hl + 2), bx - c + 1.8, by + s * (hl + 2.4));
      stave(ctx, tp, tipC, shade(tipC, 0.3), 1.6);
    }
  } else {
    flat(ctx, circle(bx - c, by - hl, 1), tipC, INK, 0.7);
    flat(ctx, circle(bx - c, by + hl, 1), tipC, INK, 0.7);
  }
  if (L.bow === 'living') {
    leafShape(ctx, bx - 0.6, by - hl * 0.55, 3.2, 1.6, -1.1, C.leafLight, C.leaf);
    leafShape(ctx, bx - 0.4, by + hl * 0.6, 3, 1.5, 0.9, C.leafLight, C.leaf);
    flat(ctx, circle(bx - c, by - hl, 1.1), C.leafLight, INK, 0.6);
  }
  // Grip wrap.
  flat(ctx, capsule(bx + 0.3, by - 1.6, bx + 0.3, by + 1.6, 1.25), L.bow === 'recurve' ? L.tunic : C.leatherShade, INK, 0.8);
  // String.
  const tipY0 = by - hl;
  const tipY1 = by + hl;
  ctx.strokeStyle = 'rgba(255,248,224,0.95)';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  if (twang > 0) {
    // Vibrating string after the release.
    const vx = bx - c - 0.8 * twang;
    ctx.moveTo(bx - c, tipY0);
    ctx.quadraticCurveTo(vx - 1.2, by, bx - c, tipY1);
    ctx.moveTo(bx - c, tipY0);
    ctx.quadraticCurveTo(vx + 1.2, by, bx - c, tipY1);
  } else {
    ctx.moveTo(bx - c, tipY0);
    ctx.lineTo(nx, by);
    ctx.lineTo(bx - c, tipY1);
  }
  ctx.stroke();
  if (twang >= 1) {
    // Release puff + speed streaks.
    ctx.strokeStyle = 'rgba(255,248,224,0.9)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(bx + 4, by - 2.2);
    ctx.lineTo(bx + 10, by - 2.6);
    ctx.moveTo(bx + 5, by + 2);
    ctx.lineTo(bx + 11, by + 2.4);
    ctx.moveTo(bx + 3, by);
    ctx.lineTo(bx + 13, by);
    ctx.stroke();
    if (L.arrowGlow) glow(ctx, bx + 6, by, 6, L.arrowGlow, 0.8);
  }
  if (nocked && !spy) arrow(ctx, nx, by, nx + 15, L.fletch ?? C.red, L.arrowGlow);

  // ---- string arm.
  if (!spy) {
    let hxp = nx;
    let hyp = by;
    if (hand === 'ear') {
      hxp = -2.2;
      hyp = by - 3.4;
    } else if (hand === 'quiver') {
      hxp = -4.4;
      hyp = -15.4 + y0;
    }
    const sx = -0.8;
    const sy = -11.2 + y0;
    const elx = Math.min(hxp - 2.8, sx - 2.2);
    const ely = hand === 'quiver' ? sy - 2.4 : sy + 1.4 - pull * 2.2;
    limb(ctx, sx, sy, elx, ely, 1.5, { fill: L.tunic, shade: L.tunicD, lw: 1.1 });
    limb(ctx, elx, ely, hxp, hyp, 1.3, { fill: L.vest ?? L.tunic, shade: L.tunicD, lw: 1.1 });
    flat(ctx, circle(hxp, hyp, 1.5), skin, INK, 0.9);
  }
  // ---- bow arm + hand on grip.
  limb(ctx, 2.0, -11.4 + y0, bx - 0.4, by, 1.4, { fill: L.vest ?? L.tunic, shade: L.tunicD, lw: 1.1 });
  flat(ctx, circle(bx - 0.2, by, 1.55), skin, INK, 0.9);
  ctx.restore();
}

function rrectish(x: number, y: number, w: number, h: number): Path2D {
  const p = new Path2D();
  p.roundRect(x, y, w, h, Math.min(w, h) / 2);
  return p;
}

function line2(ctx: Ctx, p: Path2D): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke(p);
}

function line(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, w: number): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

function leafCape(ctx: Ctx, y0: number, L: ArcherLook): void {
  const pts: [number, number, number, number][] = [
    [-5.6, -2 + y0, 2.0, 4.2],
    [-6.4, -6.5 + y0, 2.3, 4.4],
    [-5.2, -10.6 + y0, 2.6, 4],
    [-2.2, -12.6 + y0, 2.0, 3.6],
    [3.0, -12.6 + y0, 0.6, 3.4],
    [-1, -7 + y0, 1.8, 3.4],
  ];
  for (const [x, y, a, l] of pts) leafShape(ctx, x, y, l, 2.0, a, mix(L.cape ?? C.leaf, C.leafLight, 0.2), L.capeD ?? C.leafShade);
}
