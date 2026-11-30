// Level linter: catches spots on the road, overlapping pads, missing enemies,
// bad road indices... Run by `npm run validate` and the test suite.

import { ENEMIES } from './data/enemies';
import { inPolygon, segDist } from './math';
import { PathGeom, sampleClosed, sampleSpline } from './path';
import type { LevelDef } from './types';
import { WORLD_H, WORLD_W } from './sim/world';

export interface Issue {
  level: string;
  msg: string;
}

export const ROAD_HALF = 26;

export function validateLevel(l: LevelDef): Issue[] {
  const out: Issue[] = [];
  const bad = (msg: string) => out.push({ level: l.id, msg });
  if (!l.paths.length) bad('no roads');
  const geoms = l.paths.map((p, i) => {
    if (p.points.length < 3) bad(`road ${i} needs at least 3 points`);
    return new PathGeom(`p${i}`, p.points);
  });
  for (const [i, g] of geoms.entries()) {
    const [sx, sy] = g.control[0];
    const [ex, ey] = g.control[g.control.length - 1];
    const offscreen = (x: number, y: number) => x <= 0 || x >= WORLD_W || y <= 0 || y >= WORLD_H;
    if (!offscreen(sx, sy)) bad(`road ${i} should start off-screen (got ${sx},${sy})`);
    if (!offscreen(ex, ey)) bad(`road ${i} should end off-screen (got ${ex},${ey})`);
    if (g.length < 900) bad(`road ${i} is short (${Math.round(g.length)}px)`);
  }
  const waterHit = (x: number, y: number, pad: number) => {
    for (const r of l.terrain.rivers ?? []) {
      const pts = sampleSpline(r.points, 8);
      for (let k = 1; k < pts.length; k++) if (segDist(x, y, pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1]) < r.width / 2 + pad) return true;
    }
    for (const p of l.terrain.pools ?? []) if (inPolygon(x, y, sampleClosed(p.points, 8))) return true;
    return false;
  };
  l.spots.forEach(([x, y], i) => {
    if (x < 40 || x > WORLD_W - 40 || y < 60 || y > WORLD_H - 24) bad(`spot ${i} (${x},${y}) is too close to the edge`);
    const near = Math.min(...geoms.map((g) => g.nearest(x, y).d));
    if (near < ROAD_HALF + 26) bad(`spot ${i} (${x},${y}) sits on the road (${Math.round(near)}px from centre)`);
    if (near > 150) bad(`spot ${i} (${x},${y}) is ${Math.round(near)}px from any road — too far to be useful`);
    if (waterHit(x, y, 18)) bad(`spot ${i} (${x},${y}) is in water`);
    l.spots.forEach(([x2, y2], j) => {
      if (j > i && Math.hypot(x - x2, y - y2) < 72) bad(`spots ${i} and ${j} overlap (${Math.round(Math.hypot(x - x2, y - y2))}px apart)`);
    });
  });
  const [hx, hy] = l.hero;
  if (hx < 20 || hx > WORLD_W - 20 || hy < 40 || hy > WORLD_H - 10) bad('hero spawn off the map');
  if (!l.waves.length) bad('no waves');
  l.waves.forEach((w, wi) => {
    for (const g of w.groups) {
      if (!ENEMIES[g.enemy]) bad(`wave ${wi + 1}: unknown enemy "${g.enemy}"`);
      if ((g.path ?? 0) >= l.paths.length) bad(`wave ${wi + 1}: road ${g.path} doesn't exist`);
      if (g.count < 1 || g.every <= 0) bad(`wave ${wi + 1}: bad group ${g.enemy}`);
    }
  });
  for (const line of [...l.intro, ...l.outro]) if (!line.text.trim()) bad('empty story line');
  return out;
}
