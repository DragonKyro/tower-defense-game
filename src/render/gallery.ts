// Dev-only sprite sheet: /?gallery=<prefix>&z=<zoom>&bg=<grass|dirt|dark|snow>
// Shows every frame of every registered sprite whose key starts with <prefix>,
// one row per state. Used with scripts/drive.mjs to screenshot art.

import './art';
import { frameAt, resolveState, spriteDef, spriteKeys, towerArt, type SpriteState } from './sprites';

const STATES: SpriteState[] = ['idle', 'walk', 'attack', 'cast', 'death'];
const BG: Record<string, string> = { grass: '#86b94a', dirt: '#d8b27a', dark: '#2a2633', snow: '#e8f0f6', stone: '#9a9488' };

export function mountGallery(root: HTMLElement, q: URLSearchParams): void {
  const prefix = q.get('gallery') ?? '';
  const zoom = Number(q.get('z') ?? 2);
  const bg = BG[q.get('bg') ?? 'grass'] ?? q.get('bg')!;
  const only = q.get('state') as SpriteState | null;
  const keys = spriteKeys()
    .filter((k) => k.startsWith(prefix))
    .sort();
  root.innerHTML = '';
  document.body.style.background = bg;
  document.documentElement.style.overflow = "auto";
  document.body.style.overflow = "auto";
  document.body.style.height = "auto";
  root.style.height = "auto";
  root.style.cssText = `background:${bg};min-height:100vh;padding:8px;font:12px system-ui;color:#222;`;
  const title = document.createElement('div');
  title.textContent = `${keys.length} sprites · prefix "${prefix}" · zoom ${zoom}`;
  title.style.cssText = 'font-weight:700;margin-bottom:6px';
  root.appendChild(title);
  for (const key of keys) {
    const def = spriteDef(key)!;
    const block = document.createElement('div');
    block.style.cssText = 'display:inline-block;vertical-align:top;margin:0 10px 10px 0;padding:4px;background:rgba(255,255,255,0.18);border-radius:6px';
    const label = document.createElement('div');
    label.textContent = key + (towerArt(key.replace('tower:', '')) ? ' (tower)' : '');
    label.style.cssText = 'font-weight:600';
    block.appendChild(label);
    const variants = Math.max(1, def.variants ?? 1);
    for (const st of only ? [only] : STATES) {
      if (st !== 'idle' && resolveState(def, st) !== st) continue;
      const n = def.frames[st] ?? 1;
      const row = document.createElement('canvas');
      const cols = st === 'idle' && variants > 1 ? variants : n;
      row.width = cols * def.w * zoom;
      row.height = def.h * zoom;
      row.style.cssText = `display:block;width:${row.width}px;height:${row.height}px;image-rendering:auto`;
      const ctx = row.getContext('2d')!;
      for (let i = 0; i < cols; i++) {
        const fr = st === 'idle' && variants > 1 ? frameAt(key, st, 0, i) : frameAt(key, st, i);
        if (!fr) continue;
        ctx.drawImage(fr.canvas as CanvasImageSource, i * def.w * zoom, 0, def.w * zoom, def.h * zoom);
        // Anchor marker.
        ctx.fillStyle = 'rgba(255,0,80,0.7)';
        ctx.fillRect(i * def.w * zoom + def.ax * zoom - 2, def.ay * zoom - 1, 4, 2);
      }
      const tag = document.createElement('div');
      tag.textContent = `${st} ×${cols}`;
      tag.style.cssText = 'font-size:10px;opacity:0.7';
      block.appendChild(tag);
      block.appendChild(row);
    }
    root.appendChild(block);
  }
}
