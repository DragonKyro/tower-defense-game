// Bakes a level's ground into one canvas: biome ground, plateaus, water or
// lava, the winding roads, and every piece of decor. Painted once per level
// and resolution; per frame the renderer just blits it.

import { inPolygon, segDist } from '@/game/math';
import { PathGeom, sampleClosed, sampleSpline, type Pt } from '@/game/path';
import { WORLD_H, WORLD_W } from '@/game/sim/world';
import type { Biome, DecorItem, LevelDef } from '@/game/types';
import { prand } from './art/kit';
import { mix, rgba, shade, tint } from './art/palette';
import { drawSprite, hasSprite } from './sprites';

export interface BiomeLook {
  ground: string;
  dark: string;
  light: string;
  road: string;
  roadEdge: string;
  roadLight: string;
  water: string;
  waterDeep: string;
  waterLight: string;
  shore: string;
  cliff: string;
  lava?: boolean;
  tuft: string;
  vignette: string;
}

export const BIOMES: Record<Biome, BiomeLook> = {
  meadow: { ground: '#86b94a', dark: '#6a9f3a', light: '#a8d062', road: '#d9b57d', roadEdge: '#a37b49', roadLight: '#efd9a8', water: '#4aa3d8', waterDeep: '#2f78b0', waterLight: '#b7e8f8', shore: '#c9b27a', cliff: '#9a7b57', tuft: '#5e9a33', vignette: '#1e3312' },
  farm: { ground: '#9bc152', dark: '#7fa83f', light: '#bbd86c', road: '#d8b07a', roadEdge: '#9f7645', roadLight: '#eed5a2', water: '#4aa3d8', waterDeep: '#2f78b0', waterLight: '#b7e8f8', shore: '#c9b27a', cliff: '#9a7b57', tuft: '#6e9e3a', vignette: '#2a3312' },
  hills: { ground: '#a7ad62', dark: '#8a9450', light: '#c4c77c', road: '#cfa676', roadEdge: '#8e6a42', roadLight: '#e6cfa0', water: '#4f9ccc', waterDeep: '#33739f', waterLight: '#b2e0f2', shore: '#b7a274', cliff: '#8c7458', tuft: '#7a8a3e', vignette: '#2c2a16' },
  marsh: { ground: '#5f8a55', dark: '#476f45', light: '#7aa264', road: '#9c8358', roadEdge: '#5f4b31', roadLight: '#b9a074', water: '#3f726d', waterDeep: '#27504d', waterLight: '#8cc6b2', shore: '#6c6a45', cliff: '#5a5040', tuft: '#3f6b38', vignette: '#0f1f17' },
  ruins: { ground: '#5b7d5a', dark: '#456447', light: '#729371', road: '#aaa496', roadEdge: '#6e6a60', roadLight: '#c9c4b6', water: '#3a6c7c', waterDeep: '#254a58', waterLight: '#93c8d4', shore: '#6f7262', cliff: '#5d5b54', tuft: '#3f5e3e', vignette: '#0e1820' },
  snow: { ground: '#e6eef5', dark: '#c6d6e4', light: '#f8fbfd', road: '#b8c6d3', roadEdge: '#7f93a8', roadLight: '#d8e2ea', water: '#8fc6e8', waterDeep: '#5f9cc8', waterLight: '#e8f8ff', shore: '#cbd9e6', cliff: '#7d8ea3', tuft: '#9db3c6', vignette: '#2a3a52' },
  volcano: { ground: '#56423b', dark: '#3d2f2b', light: '#6e5850', road: '#7b6a60', roadEdge: '#3f332e', roadLight: '#9b887c', water: '#ff7a2a', waterDeep: '#d8461c', waterLight: '#ffe08a', shore: '#2b201d', cliff: '#3a2d29', lava: true, tuft: '#6b4f45', vignette: '#1a0d08' },
  gloom: { ground: '#3e3756', dark: '#2c2742', light: '#544b70', road: '#62577a', roadEdge: '#2d2740', roadLight: '#7d7198', water: '#2b2a4c', waterDeep: '#1a1934', waterLight: '#7c78c4', shore: '#352f4c', cliff: '#2a2540', tuft: '#4a4268', vignette: '#08060f' },
};

export const ROAD_W = 54;
/** Ground painted beyond the playfield so any screen shape is filled. */
export const MARGIN = 170;

const BORDER: Record<Biome, string[]> = {
  meadow: ['oak', 'oak', 'pine', 'bush'],
  farm: ['oak', 'birch', 'bush', 'haystack'],
  hills: ['pine', 'boulder', 'oak', 'rock'],
  marsh: ['deadtree', 'reeds', 'bush', 'oak'],
  ruins: ['deadtree', 'pillar', 'oak', 'bush'],
  snow: ['snowpine', 'snowpine', 'boulder', 'icecrystal'],
  volcano: ['lavarock', 'deadtree', 'boulder', 'rock'],
  gloom: ['deadtree', 'crystal', 'deadtree', 'rock'],
};

/** Is (x, y) on water (rivers / pools)? */
export function inWater(level: LevelDef, x: number, y: number, pad = 0): boolean {
  for (const r of level.terrain.rivers ?? []) {
    const pts = sampleSpline(r.points, 10);
    for (let k = 1; k < pts.length; k++) if (segDist(x, y, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]) < r.width / 2 + pad) return true;
  }
  for (const p of level.terrain.pools ?? []) if (inPolygon(x, y, closedSpline(p.points))) return true;
  return false;
}

function closedSpline(points: Pt[]): [number, number][] {
  return sampleClosed(points, 6);
}

function blobPath(points: Pt[]): Path2D {
  const pts = closedSpline(points);
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  for (const q of pts) p.lineTo(q[0], q[1]);
  p.closePath();
  return p;
}

function linePath(pts: [number, number][]): Path2D {
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]);
  return p;
}

export function bakeTerrain(level: LevelDef, paths: PathGeom[], res: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  const M = MARGIN;
  cv.width = Math.round((WORLD_W + 2 * M) * res);
  cv.height = Math.round((WORLD_H + 2 * M) * res);
  const ctx = cv.getContext('2d')!;
  ctx.scale(res, res);
  ctx.translate(M, M);
  const FX0 = -M;
  const FY0 = -M;
  const FW = WORLD_W + 2 * M;
  const FH = WORLD_H + 2 * M;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const B = BIOMES[level.biome];
  const rnd = prand(level.index * 7919 + 13);

  // --- ground: soft gradient + dappled patches + grass tufts.
  const g = ctx.createLinearGradient(0, FY0, 0, FY0 + FH);
  g.addColorStop(0, shade(B.ground, 0.06));
  g.addColorStop(0.5, B.ground);
  g.addColorStop(1, tint(B.ground, 0.06));
  ctx.fillStyle = g;
  ctx.fillRect(FX0, FY0, FW, FH);
  for (let i = 0; i < 230; i++) {
    const x = FX0 + rnd() * FW;
    const y = FY0 + rnd() * FH;
    const r = 20 + rnd() * 70;
    ctx.fillStyle = rgba(rnd() < 0.5 ? B.dark : B.light, 0.18 + rnd() * 0.18);
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.5 + rnd() * 0.3), rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = rgba(B.tuft, 0.55);
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 1300; i++) {
    const x = FX0 + rnd() * FW;
    const y = FY0 + rnd() * FH;
    ctx.beginPath();
    ctx.moveTo(x - 2, y);
    ctx.lineTo(x - 2.5, y - 3 - rnd() * 2);
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.5, y - 4 - rnd() * 3);
    ctx.moveTo(x + 2, y);
    ctx.lineTo(x + 3, y - 3 - rnd() * 2);
    ctx.stroke();
  }

  // --- plateaus: raised ground with a cliff face below.
  for (const pl of level.terrain.plateaus ?? []) {
    const p = blobPath(pl.points);
    ctx.save();
    ctx.translate(0, 14);
    ctx.fillStyle = B.cliff;
    ctx.fill(p);
    ctx.restore();
    ctx.fillStyle = shade(B.cliff, 0.25);
    ctx.save();
    ctx.translate(0, 18);
    ctx.globalAlpha = 0.5;
    ctx.fill(p);
    ctx.restore();
    ctx.fillStyle = tint(B.ground, 0.08);
    ctx.fill(p);
    ctx.strokeStyle = rgba('#2b1a12', 0.55);
    ctx.lineWidth = 2;
    ctx.stroke(p);
  }

  // --- water (or lava).
  const water = (draw: (lw: number) => void, fillOnly: Path2D | null) => {
    if (fillOnly) {
      ctx.fillStyle = B.shore;
      ctx.save();
      ctx.lineWidth = 14;
      ctx.strokeStyle = B.shore;
      ctx.stroke(fillOnly);
      ctx.restore();
      ctx.fillStyle = B.waterDeep;
      ctx.fill(fillOnly);
      ctx.save();
      ctx.clip(fillOnly);
      ctx.translate(-4, -5);
      ctx.fillStyle = B.water;
      ctx.fill(fillOnly);
      ctx.restore();
      return;
    }
    draw(0);
  };
  for (const r of level.terrain.rivers ?? []) {
    const pts = sampleSpline(r.points, 6);
    const p = linePath(pts);
    ctx.strokeStyle = B.shore;
    ctx.lineWidth = r.width + 16;
    ctx.stroke(p);
    ctx.strokeStyle = B.waterDeep;
    ctx.lineWidth = r.width;
    ctx.stroke(p);
    ctx.strokeStyle = B.water;
    ctx.lineWidth = r.width * 0.72;
    ctx.stroke(p);
  }
  for (const pool of level.terrain.pools ?? []) water(() => {}, blobPath(pool.points));
  // Ripples / lava glints.
  const ripple = (x: number, y: number) => {
    if (!inWater(level, x, y, -8)) return;
    ctx.strokeStyle = rgba(B.waterLight, B.lava ? 0.7 : 0.5);
    ctx.lineWidth = B.lava ? 2 : 1.4;
    ctx.beginPath();
    const w = 6 + rnd() * 10;
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x, y - 3, x + w, y);
    ctx.stroke();
  };
  for (let i = 0; i < 900; i++) ripple(FX0 + rnd() * FW, FY0 + rnd() * FH);

  // --- roads: dark edge, dirt, light centre, ruts and pebbles.
  const roadPts = (pg: PathGeom): [number, number][] => {
    const pts: [number, number][] = [];
    const a = pg.at(0);
    const b = pg.at(pg.length);
    pts.push([a.x - a.tx * (M + 60), a.y - a.ty * (M + 60)]);
    for (let i = 0; i < pg.count; i++) pts.push([pg.xs[i], pg.ys[i]]);
    pts.push([b.x + b.tx * (M + 60), b.y + b.ty * (M + 60)]);
    return pts;
  };
  for (const pg of paths) {
    const pts = roadPts(pg);
    const p = linePath(pts);
    ctx.strokeStyle = rgba('#000000', 0.12);
    ctx.lineWidth = ROAD_W + 14;
    ctx.save();
    ctx.translate(0, 4);
    ctx.stroke(p);
    ctx.restore();
    ctx.strokeStyle = B.roadEdge;
    ctx.lineWidth = ROAD_W + 6;
    ctx.stroke(p);
  }
  for (const pg of paths) {
    const p = linePath(roadPts(pg));
    ctx.strokeStyle = B.road;
    ctx.lineWidth = ROAD_W - 2;
    ctx.stroke(p);
    ctx.strokeStyle = rgba(B.roadLight, 0.55);
    ctx.lineWidth = ROAD_W * 0.42;
    ctx.stroke(p);
  }
  for (const pg of paths) {
    // Wheel ruts.
    for (const off of [-10, 10]) {
      ctx.strokeStyle = rgba(shade(B.road, 0.25), 0.35);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let s = 0; s <= pg.length; s += 6) {
        const q = pg.laned(s, off);
        if (s === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
    }
    // Pebbles and patches.
    for (let s = 0; s < pg.length; s += 9) {
      if (rnd() < 0.5) continue;
      const q = pg.laned(s, (rnd() - 0.5) * (ROAD_W - 10));
      ctx.fillStyle = rgba(rnd() < 0.5 ? shade(B.road, 0.3) : B.roadLight, 0.55);
      ctx.beginPath();
      ctx.ellipse(q.x, q.y, 1 + rnd() * 2, 0.8 + rnd() * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Grass tufts spilling over the edges.
    ctx.strokeStyle = B.tuft;
    ctx.lineWidth = 1.4;
    for (let s = 0; s < pg.length; s += 7) {
      if (rnd() < 0.55) continue;
      const side = rnd() < 0.5 ? -1 : 1;
      const q = pg.laned(s, side * (ROAD_W / 2 + 1));
      ctx.beginPath();
      for (let k = -1; k <= 1; k++) {
        ctx.moveTo(q.x + k * 2, q.y + 1);
        ctx.lineTo(q.x + k * 2.6 + (rnd() - 0.5) * 2, q.y - 3 - rnd() * 3);
      }
      ctx.stroke();
    }
  }

  // --- decor: hand-placed + scattered, drawn back to front.
  const items: DecorItem[] = [...level.terrain.decor];
  const occupied = (x: number, y: number, pad: number) => {
    for (const pg of paths) if (pg.nearest(x, y).d < ROAD_W / 2 + pad) return true;
    for (const [sx, sy] of level.spots) if ((sx - x) ** 2 + ((sy - y) * 1.6) ** 2 < (44 + pad * 0.5) ** 2) return true;
    if (inWater(level, x, y, 6)) return true;
    return false;
  };
  const tall = new Set(['oak', 'pine', 'birch', 'deadtree', 'snowpine', 'house', 'barn', 'windmill', 'boulder', 'ruin', 'pillar', 'tent', 'crystal', 'icecrystal', 'castle', 'beacon']);
  for (const sc of level.terrain.scatter ?? []) {
    const [ax, ay, aw, ah] = sc.area ?? [0, 0, WORLD_W, WORLD_H];
    let placed = 0;
    for (let tries = 0; placed < sc.count && tries < sc.count * 30; tries++) {
      const x = ax + rnd() * aw;
      const y = ay + rnd() * ah;
      const pad = tall.has(sc.kind) ? 40 : 14;
      if (occupied(x, y, pad)) continue;
      if (tall.has(sc.kind) && items.some((d) => tall.has(d.kind) && (d.x - x) ** 2 + (d.y - y) ** 2 < 30 * 30)) continue;
      const [s0, s1] = sc.s ?? [0.85, 1.15];
      items.push({ kind: sc.kind, x, y, s: s0 + rnd() * (s1 - s0), v: Math.floor(rnd() * 97), flip: rnd() < 0.5 });
      placed++;
    }
  }
  const border = BORDER[level.biome];
  for (let i = 0, placed = 0; placed < 70 && i < 600; i++) {
    const x = FX0 + rnd() * FW;
    const y = FY0 + 30 + rnd() * (FH - 30);
    const inside = x > -18 && x < WORLD_W + 18 && y > -10 && y < WORLD_H + 40;
    if (inside) continue;
    let nearRoad = false;
    for (const pg of paths) {
      const a = pg.at(0);
      const b = pg.at(pg.length);
      if (Math.hypot(x - a.x, y - a.y) < 120 || Math.hypot(x - b.x, y - b.y) < 120) nearRoad = true;
    }
    if (nearRoad) continue;
    items.push({ kind: border[Math.floor(rnd() * border.length)] as DecorItem['kind'], x, y, s: 0.9 + rnd() * 0.4, v: Math.floor(rnd() * 97), flip: rnd() < 0.5 });
    placed++;
  }
  items.sort((a, b) => a.y - b.y);
  for (const d of items) {
    const key = `decor:${d.kind}`;
    if (!hasSprite(key)) continue;
    drawSprite(ctx, key, d.x, d.y, { flip: d.flip, scale: d.s ?? 1, variant: d.v ?? Math.floor(d.x * 7 + d.y * 13), rot: d.r });
  }

  // --- vignette.
  const vg = ctx.createRadialGradient(WORLD_W / 2, WORLD_H / 2, WORLD_H * 0.5, WORLD_W / 2, WORLD_H / 2, WORLD_W * 0.8);
  vg.addColorStop(0, rgba(B.vignette, 0));
  vg.addColorStop(1, rgba(B.vignette, level.biome === 'gloom' || level.biome === 'ruins' ? 0.55 : 0.38));
  ctx.fillStyle = vg;
  ctx.fillRect(FX0, FY0, FW, FH);
  void mix;
  return cv;
}
