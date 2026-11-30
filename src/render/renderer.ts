// Draws a World onto the battle canvas. The terrain is baked once; per
// frame we blit it, then draw zones, pads, towers / units / enemies in y
// order, projectiles, FX and the overlays. Sprites come from the frame cache.

import { bodyY } from '@/game/sim/combat';
import type { Enemy, Tower, Unit, World } from '@/game/sim/state';
import { muzzle, towerRange } from '@/game/sim/towers';
import { nextWavePaths, WORLD_H, WORLD_W } from '@/game/sim/world';
import { C, rgba } from './art/palette';
import { drawBeam, drawFlame, drawFx, drawGroundFx, drawHexed, drawProjectile, drawStatus, drawUnitStatus, drawZone, GROUND_FX } from './fx';
import { drawSprite, getFrame, hasSprite, setResolution, stateDuration, towerArt, type SpriteState } from './sprites';
import { bakeTerrain, MARGIN } from './terrain';

export interface ViewState {
  hoverSpot: number;
  selectedSpot: number;
  selectedTower: number;
  selectedHero: number;
  hoverEnemy: number;
  hoverWave: boolean;
  /** Targeting circle (spell / power / rally) at the mouse. */
  aim: { radius: number; color: string; valid: boolean } | null;
  /** Preview range for a hovered build/upgrade option. */
  previewRange: { x: number; y: number; r: number } | null;
  mouse: { x: number; y: number; inside: boolean };
}

export const emptyView = (): ViewState => ({
  hoverSpot: -1,
  selectedSpot: -1,
  selectedTower: 0,
  selectedHero: 0,
  hoverEnemy: 0,
  hoverWave: false,
  aim: null,
  previewRange: null,
  mouse: { x: 0, y: 0, inside: false },
});

/** Entrance badge positions (where the "call wave" horn sits). */
export function waveBadges(w: World): { path: number; x: number; y: number }[] {
  const out: { path: number; x: number; y: number }[] = [];
  for (const i of nextWavePaths(w)) {
    const p = w.paths[i];
    // First point of the road that is safely on screen.
    let s = 0;
    for (; s < p.length; s += 4) {
      const q = p.at(s);
      if (q.x > 34 && q.x < WORLD_W - 34 && q.y > 70 && q.y < WORLD_H - 34) break;
    }
    const q = p.at(s + 20);
    out.push({ path: i, x: q.x, y: q.y });
  }
  return out;
}

const ATTACK_TIME = 0.35;

export class BattleRenderer {
  private bg: HTMLCanvasElement | null = null;
  private bgRes = 0;
  scale = 1;
  ox = 0;
  oy = 0;
  private dpr = 1;

  constructor(
    private canvas: HTMLCanvasElement,
    private world: World,
  ) {}

  setWorld(w: World): void {
    this.world = w;
    this.bg = null;
  }

  /** Fit the world into the canvas (contain) at device pixel ratio. */
  resize(cssW: number, cssH: number, dpr: number): void {
    this.dpr = dpr;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.scale = Math.min(cssW / WORLD_W, cssH / WORLD_H);
    this.ox = (cssW - WORLD_W * this.scale) / 2;
    this.oy = (cssH - WORLD_H * this.scale) / 2;
    const res = Math.min(2.5, Math.max(1, this.scale * dpr));
    setResolution(res);
    if (Math.abs(res - this.bgRes) > 0.25) this.bg = null;
  }

  toWorld(cssX: number, cssY: number): { x: number; y: number } {
    return { x: (cssX - this.ox) / this.scale, y: (cssY - this.oy) / this.scale };
  }

  toCss(x: number, y: number): { x: number; y: number } {
    return { x: this.ox + x * this.scale, y: this.oy + y * this.scale };
  }

  draw(v: ViewState, time: number): void {
    const w = this.world;
    const ctx = this.canvas.getContext('2d')!;
    const k = this.scale * this.dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0d0b09';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(k, 0, 0, k, this.ox * this.dpr, this.oy * this.dpr);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    if (!this.bg) {
      this.bgRes = Math.min(2.5, Math.max(1, k));
      this.bg = bakeTerrain(w.level, w.paths, this.bgRes);
    }
    ctx.drawImage(this.bg, -MARGIN, -MARGIN, WORLD_W + 2 * MARGIN, WORLD_H + 2 * MARGIN);
    ctx.save();

    for (const z of w.zones) drawZone(ctx, z, time);
    for (const f of w.fx) if (GROUND_FX.has(f.kind)) drawGroundFx(ctx, f, time);

    // Empty build pads.
    w.level.spots.forEach(([x, y], i) => {
      if (w.spots[i]) return;
      const hot = v.hoverSpot === i || v.selectedSpot === i;
      drawSprite(ctx, hot ? 'pad_hover' : 'pad', x, y);
      if (v.selectedSpot === i) ring(ctx, x, y, 40, C.goldLight, 0.9, time);
    });

    // Range rings.
    const sel = v.selectedTower ? w.towers.find((t) => t.id === v.selectedTower) : undefined;
    if (sel) {
      rangeRing(ctx, sel.x, sel.y, towerRange(sel), sel.def.soldiers ? C.blue : C.goldLight);
      if (sel.def.soldiers) rallyFlag(ctx, sel.rallyX, sel.rallyY, time);
    }
    if (v.previewRange) rangeRing(ctx, v.previewRange.x, v.previewRange.y, v.previewRange.r, C.green);

    // Hero move markers.
    for (const id of w.heroes) {
      const h = w.units.find((u) => u.id === id);
      if (h && !h.dead && h.hero?.ordered) {
        ctx.strokeStyle = rgba(C.gold, 0.8);
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.moveTo(h.x, h.y);
        ctx.lineTo(h.homeX, h.homeY);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Everything standing on the ground, back to front.
    type Item = { y: number; draw: () => void };
    const items: Item[] = [];
    for (const t of w.towers) items.push({ y: t.y, draw: () => this.drawTower(ctx, t, time) });
    for (const u of w.units) items.push({ y: u.y, draw: () => this.drawUnit(ctx, u, v, time) });
    for (const e of w.enemies) if (!e.def.flying && !e.leaked) items.push({ y: e.y, draw: () => this.drawEnemy(ctx, e, v) });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
    // Flyers above.
    const flyers = w.enemies.filter((e) => e.def.flying && !e.leaked).sort((a, b) => a.y - b.y);
    for (const e of flyers) this.drawEnemy(ctx, e, v);

    // Beams and flames.
    for (const t of w.towers) {
      if (t.beam && t.hexT <= 0) {
        const m = muzzle(t);
        t.beam.ids.forEach((id, i) => {
          const e = w.enemies.find((x) => x.id === id);
          if (e && !e.dead) drawBeam(ctx, m.x, m.y - 6, e.x, bodyY(e), t.beam!.ramp, i === 0, time);
        });
      }
      if (t.def.id === 'artillery_dragon' && t.attackT < 0.3 && t.target) {
        const e = w.enemies.find((x) => x.id === t.target);
        if (e) drawFlame(ctx, t.x, t.y - 26, Math.atan2(e.y - (t.y - 26), e.x - t.x), towerRange(t), t.attackT / 0.3, time);
      }
      if (t.hexT > 0) drawHexed(ctx, t.x, t.y, time);
    }

    for (const p of w.projectiles) drawProjectile(ctx, p, time);
    for (const f of w.fx) if (!GROUND_FX.has(f.kind)) drawFx(ctx, f, time);

    // Overlays: statuses, health bars.
    for (const e of w.enemies) {
      if (e.dead || e.leaked) continue;
      drawStatus(ctx, e, time);
      if (e.hp < e.maxHp || e.def.size === 'boss') healthBar(ctx, e.x, bodyY(e) - (e.def.radius + 10) * (e.def.scale ?? 1) * 0.9, e.hp / e.maxHp, e.def.size === 'boss' ? 46 : e.def.size === 'large' ? 30 : 22, C.red);
    }
    for (const u of w.units) {
      if (u.dead) continue;
      drawUnitStatus(ctx, u, time);
      if (u.hp < u.maxHp) healthBar(ctx, u.x, u.y - (u.hero ? 46 : 36), u.hp / u.maxHp, u.hero ? 26 : 18, u.hero ? C.gold : C.green);
    }

    // Wave call badges.
    if (!w.outcome && (w.waveIndex === 0 || w.nextWaveT !== null)) {
      for (const b of waveBadges(w)) waveBadge(ctx, b.x, b.y, w, v.hoverWave, time);
    }

    // Aim circle for spells / powers / rally.
    if (v.aim && v.mouse.inside) {
      ctx.fillStyle = rgba(v.aim.valid ? v.aim.color : '#d04040', 0.18);
      ctx.strokeStyle = rgba(v.aim.valid ? v.aim.color : '#d04040', 0.9);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(v.mouse.x, v.mouse.y, v.aim.radius, v.aim.radius * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawTower(ctx: CanvasRenderingContext2D, t: Tower, time: number): void {
    const art = towerArt(t.def.art);
    const bodyKey = art?.body ?? `tower:${t.def.art}`;
    const fallback = !hasSprite(bodyKey);
    const grow = t.build < 1 ? 0.75 + 0.25 * t.build : 1;
    const alpha = t.build < 1 ? 0.5 + 0.5 * t.build : 1;
    if (fallback) {
      placeholderTower(ctx, t);
      return;
    }
    const atkTime = art?.attackTime ?? ATTACK_TIME;
    const bodyState: SpriteState = t.attackT < atkTime ? 'attack' : 'idle';
    const bodyT = bodyState === 'attack' ? t.attackT : time + t.id * 0.37;
    drawSprite(ctx, bodyKey, t.x, t.y, { state: bodyState, t: bodyT, scale: grow, alpha });
    const face = Math.cos(t.aim) < 0;
    art?.crew?.forEach((c, i) => {
      const shooting = t.target && t.shot % (art.crew!.length) === i && t.attackT < stateDuration(c.sprite, 'attack');
      const st: SpriteState = shooting ? 'attack' : 'idle';
      drawSprite(ctx, c.sprite, t.x + c.x * grow, t.y + c.y * grow, { state: st, t: shooting ? t.attackT : time + i * 0.5, flip: face, scale: grow, alpha });
    });
    if (art?.front) drawSprite(ctx, art.front, t.x, t.y, { t: time, scale: grow, alpha });
  }

  private drawUnit(ctx: CanvasRenderingContext2D, u: Unit, v: ViewState, time: number): void {
    if (u.dead && u.hero && u.deadT > stateDuration(`unit:${u.art}`, 'death') + 0.2) return;
    const key = `unit:${u.art}`;
    const alpha = u.dead && !u.hero ? Math.max(0, 1 - Math.max(0, u.deadT - 0.8) / 0.4) : u.life < 1.5 ? Math.max(0.2, u.life / 1.5) : 1;
    if (u.hero && v.selectedHero === u.id && !u.dead) ring(ctx, u.x, u.y, 18, C.gold, 0.9, time);
    if (!hasSprite(key)) {
      placeholderBody(ctx, u.x, u.y, u.hero ? 10 : 7, u.hero ? C.gold : C.blue, u.anim.face, u.dead);
      return;
    }
    drawSprite(ctx, key, u.x, u.y, { state: u.anim.state, t: u.anim.state === 'idle' || u.anim.state === 'walk' ? u.anim.t + u.id * 0.13 : u.anim.t, flip: u.anim.face < 0, alpha });
    if (u.flash > 0 && !u.dead) flashSprite(ctx, key, u.x, u.y, u.anim.state, u.anim.t, u.anim.face < 0, 1);
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, v: ViewState): void {
    const key = `enemy:${e.def.art}`;
    const s = e.def.scale ?? 1;
    if (v.hoverEnemy === e.id && !e.dead) ring(ctx, e.x, e.y, e.def.radius * s + 4, C.red, 0.8, 0);
    const reviving = e.reviveT > 0;
    const state = reviving ? 'death' : e.anim.state;
    const t = reviving ? 99 : state === 'idle' || state === 'walk' ? e.anim.t + e.id * 0.11 : e.anim.t;
    if (!hasSprite(key)) {
      placeholderBody(ctx, e.x, e.def.flying ? e.y - 34 : e.y, e.def.radius * 0.6 * s, C.goblin, e.anim.face, e.dead);
      return;
    }
    // Corpses fade out before removal (thralls end their death on an opaque
    // bone heap so it can double as the "about to get up" pose).
    const alpha = e.dead ? Math.max(0, Math.min(1, 1 - (e.deadT - 0.75) / 0.4)) : undefined;
    drawSprite(ctx, key, e.x, e.y, { state, t, flip: e.anim.face < 0, scale: s, alpha });
    if (e.flash > 0 && !e.dead) flashSprite(ctx, key, e.x, e.y, state, t, e.anim.face < 0, s);
  }
}

/** Brief white flash on hit: redraw the frame additively at low alpha. */
function flashSprite(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, state: SpriteState, t: number, flip: boolean, scale: number): void {
  const fr = getFrame(key, state, t);
  if (!fr) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.35;
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.drawImage(fr.canvas as CanvasImageSource, -fr.ax, -fr.ay, fr.w, fr.h);
  ctx.restore();
}

function healthBar(ctx: CanvasRenderingContext2D, x: number, y: number, frac: number, w: number, col: string): void {
  const h = 4;
  ctx.fillStyle = 'rgba(25,14,10,0.85)';
  ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = '#5a1d18';
  ctx.fillRect(x - w / 2, y, w, h);
  ctx.fillStyle = frac > 0.5 ? (col === C.red ? '#8ad04a' : col) : frac > 0.25 ? '#f2c14e' : '#e0503c';
  ctx.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, frac)), 1.3);
}

function ring(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, a: number, time: number): void {
  const pulse = 1 + Math.sin(time * 5) * 0.06;
  ctx.strokeStyle = rgba(col, a);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, r * pulse, r * 0.5 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function rangeRing(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  ctx.fillStyle = rgba(col, 0.1);
  ctx.strokeStyle = rgba(col, 0.75);
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
}

function rallyFlag(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
  if (hasSprite('icon:rally')) {
    drawSprite(ctx, 'icon:rally', x, y - 16, { scale: 0.6 });
    return;
  }
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - 26);
  ctx.stroke();
  ctx.fillStyle = C.blue;
  ctx.beginPath();
  ctx.moveTo(x, y - 26);
  ctx.lineTo(x + 14, y - 22 + Math.sin(time * 6) * 1.5);
  ctx.lineTo(x, y - 17);
  ctx.fill();
}

function waveBadge(ctx: CanvasRenderingContext2D, x: number, y: number, w: World, hover: boolean, time: number): void {
  const r = 17;
  const bob = Math.sin(time * 3) * 2;
  const cy = y - 26 + bob;
  // Countdown ring.
  if (w.nextWaveT !== null && w.nextWaveDur > 0) {
    const frac = 1 - w.nextWaveT / w.nextWaveDur;
    ctx.strokeStyle = rgba('#000000', 0.35);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = C.gold;
    ctx.beginPath();
    ctx.arc(x, cy, r + 4, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = hover ? '#7a2a22' : '#5a1d18';
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, cy, r * (hover ? 1.1 : 1), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (hasSprite('icon:wave')) drawSprite(ctx, 'icon:wave', x, cy, { scale: 0.62 });
  else {
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 16px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', x, cy + 1);
  }
}

function placeholderTower(ctx: CanvasRenderingContext2D, t: Tower): void {
  const col = t.def.family === 'archer' ? C.green : t.def.family === 'mage' ? C.purple : t.def.family === 'artillery' ? C.iron : C.blue;
  ctx.fillStyle = C.stone;
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(t.x, t.y, 28, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.fillRect(t.x - 14, t.y - 40 - t.def.tier * 5, 28, 40 + t.def.tier * 5);
  ctx.strokeRect(t.x - 14, t.y - 40 - t.def.tier * 5, 28, 40 + t.def.tier * 5);
}

function placeholderBody(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, face: number, dead: boolean): void {
  ctx.globalAlpha = dead ? 0.4 : 1;
  ctx.fillStyle = col;
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y - r * 1.4, r, r * 1.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x + face * r * 0.4, y - r * 1.8, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}
