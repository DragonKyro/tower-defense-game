// Sprite registry + frame cache. Every sprite is procedural Canvas code that
// is painted ONCE per (key, state, frame) into an offscreen canvas and then
// blitted. Never redraw vector art per frame.
//
// Contract for painters (see docs/ART.md):
//   - (0, 0) is the anchor: the ground point under the sprite's feet / base.
//   - y grows downward; the sprite faces RIGHT (the renderer mirrors it).
//   - Units are world pixels. The cache supersamples by RES for crispness.

export type SpriteState = 'idle' | 'walk' | 'attack' | 'cast' | 'death';

export interface Pose {
  state: SpriteState;
  /** Frame index within the state. */
  f: number;
  /** Frame count of the state. */
  n: number;
  /** Phase 0..1 (f / n for loops, f / (n - 1) for one-shots). */
  p: number;
  /** Variant seed (decor). */
  v: number;
}

export interface SpriteDef {
  /** Box size (world px) and anchor inside the box. */
  w: number;
  h: number;
  ax: number;
  ay: number;
  /** Frames per state. A missing state falls back to idle. */
  frames: Partial<Record<SpriteState, number>>;
  /** Frames per second per state. */
  fps?: Partial<Record<SpriteState, number>>;
  /** Number of variants (decor); pose.v is variant % variants. */
  variants?: number;
  paint(ctx: CanvasRenderingContext2D, pose: Pose): void;
}

export interface Frame {
  canvas: HTMLCanvasElement | OffscreenCanvas;
  w: number;
  h: number;
  ax: number;
  ay: number;
}

const defs = new Map<string, SpriteDef>();
const cache = new Map<string, Frame>();
/** Supersampling factor for cached frames. */
export let RES = 2;

export function setResolution(res: number): void {
  const r = Math.max(1, Math.min(3, Math.round(res * 2) / 2));
  if (r !== RES) {
    RES = r;
    cache.clear();
  }
}

export function registerSprite(key: string, def: SpriteDef): void {
  defs.set(key, def);
}

export const hasSprite = (key: string) => defs.has(key);
export const spriteDef = (key: string) => defs.get(key);
export const spriteKeys = () => [...defs.keys()];

const DEFAULT_FPS: Record<SpriteState, number> = { idle: 5, walk: 12, attack: 14, cast: 10, death: 11 };
const ONE_SHOT: Record<SpriteState, boolean> = { idle: false, walk: false, attack: true, cast: true, death: true };

function makeCanvas(w: number, h: number): HTMLCanvasElement | OffscreenCanvas {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Resolve which state a sprite actually has (falls back to idle). */
export function resolveState(def: SpriteDef, state: SpriteState): SpriteState {
  if (def.frames[state]) return state;
  if (state === 'cast' && def.frames.attack) return 'attack';
  return 'idle';
}

/** Frame index for `t` seconds into a state. */
export function frameIndex(def: SpriteDef, state: SpriteState, t: number): number {
  const s = resolveState(def, state);
  const n = def.frames[s] ?? 1;
  const fps = def.fps?.[s] ?? DEFAULT_FPS[s];
  const i = Math.floor(t * fps);
  return ONE_SHOT[s] ? Math.min(n - 1, i) : i % n;
}

/** Seconds a one-shot state lasts. */
export function stateDuration(key: string, state: SpriteState): number {
  const def = defs.get(key);
  if (!def) return 0.5;
  const s = resolveState(def, state);
  return (def.frames[s] ?? 1) / (def.fps?.[s] ?? DEFAULT_FPS[s]);
}

export function getFrame(key: string, state: SpriteState = 'idle', t = 0, variant = 0): Frame | null {
  const def = defs.get(key);
  if (!def) return null;
  const s = resolveState(def, state);
  const f = frameIndex(def, s, t);
  return frameAt(key, s, f, variant);
}

export function frameAt(key: string, state: SpriteState, f: number, variant = 0): Frame | null {
  const def = defs.get(key);
  if (!def) return null;
  const v = def.variants ? ((variant % def.variants) + def.variants) % def.variants : 0;
  const id = `${key}|${state}|${f}|${v}`;
  let fr = cache.get(id);
  if (fr) return fr;
  const n = def.frames[state] ?? 1;
  const canvas = makeCanvas(Math.ceil(def.w * RES), Math.ceil(def.h * RES));
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.scale(RES, RES);
  ctx.translate(def.ax, def.ay);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const p = ONE_SHOT[state] ? (n > 1 ? f / (n - 1) : 1) : f / n;
  try {
    def.paint(ctx, { state, f, n, p, v });
  } catch (err) {
    console.warn(`[sprite] ${key} ${state}#${f} failed`, err);
  }
  fr = { canvas, w: def.w, h: def.h, ax: def.ax, ay: def.ay };
  cache.set(id, fr);
  return fr;
}

/** Draw a sprite frame with its anchor at (x, y). */
export function drawSprite(
  ctx: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  opts: { state?: SpriteState; t?: number; flip?: boolean; scale?: number; alpha?: number; variant?: number; rot?: number } = {},
): void {
  const fr = getFrame(key, opts.state ?? 'idle', opts.t ?? 0, opts.variant ?? 0);
  if (!fr) return;
  const s = opts.scale ?? 1;
  const needXf = opts.flip || s !== 1 || opts.rot;
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (needXf) {
    ctx.save();
    ctx.translate(x, y);
    if (opts.rot) ctx.rotate(opts.rot);
    ctx.scale(opts.flip ? -s : s, s);
    ctx.drawImage(fr.canvas as CanvasImageSource, -fr.ax, -fr.ay, fr.w, fr.h);
    ctx.restore();
  } else {
    ctx.drawImage(fr.canvas as CanvasImageSource, x - fr.ax, y - fr.ay, fr.w, fr.h);
  }
  if (opts.alpha !== undefined) ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- towers

export interface CrewSlot {
  sprite: string;
  /** Offset from the tower anchor (spot centre). */
  x: number;
  y: number;
}

export interface TowerArt {
  body: string;
  crew?: CrewSlot[];
  /** Optional sprite drawn OVER the crew (front railing, battlement lip). */
  front?: string;
  /** Seconds the body's attack animation is shown after a shot (default 0.35). */
  attackTime?: number;
}

const towerArts = new Map<string, TowerArt>();
export const registerTowerArt = (key: string, art: TowerArt) => towerArts.set(key, art);
export const towerArt = (key: string) => towerArts.get(key);
