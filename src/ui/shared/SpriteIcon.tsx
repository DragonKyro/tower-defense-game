// Renders one cached sprite frame into a small canvas (icons, portraits,
// enemy cards). Falls back to a letter badge when the sprite is missing.

import { useEffect, useRef } from 'react';
import { frameIndex, getFrame, hasSprite, spriteDef, type SpriteState } from '@/render/sprites';
import '@/render/art';

interface Props {
  sprite: string;
  size: number;
  state?: SpriteState;
  /** Animate the state at its own fps. */
  animate?: boolean;
  /** Fit the whole sprite box (default) or zoom so the anchor sits at the bottom. */
  fit?: 'box' | 'feet';
  zoom?: number;
  flip?: boolean;
  className?: string;
  title?: string;
  fallback?: string;
  grey?: boolean;
}

export function SpriteIcon({ sprite, size, state = 'idle', animate, fit = 'box', zoom = 1, flip, className, title, fallback, grey }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(size * dpr);
    cv.height = Math.round(size * dpr);
    const ctx = cv.getContext('2d')!;
    let raf = 0;
    let lastF = -1;
    const t0 = performance.now();
    const draw = (now: number) => {
      const def = spriteDef(sprite);
      if (!def) return;
      const t = animate ? (now - t0) / 1000 : 0;
      const f = frameIndex(def, state, t);
      if (f !== lastF) {
        lastF = f;
        const fr = getFrame(sprite, state, t);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        if (fr) {
          const scale = fit === 'box' ? Math.min(size / fr.w, size / fr.h) * zoom : (size / Math.max(fr.ay, fr.w * 0.7)) * zoom;
          const dw = fr.w * scale;
          const dh = fr.h * scale;
          const x = (size - dw) / 2;
          const y = fit === 'box' ? (size - dh) / 2 : size - fr.ay * scale - size * 0.04;
          ctx.setTransform(dpr * (flip ? -1 : 1), 0, 0, dpr, flip ? size * dpr : 0, 0);
          if (grey) ctx.filter = 'grayscale(1) brightness(0.6)';
          ctx.drawImage(fr.canvas as CanvasImageSource, x, y, dw, dh);
          ctx.filter = 'none';
        }
      }
      if (animate) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [sprite, size, state, animate, fit, zoom, flip, grey]);

  if (!hasSprite(sprite)) {
    return (
      <span className={`sprite-fallback ${className ?? ''}`} style={{ width: size, height: size, fontSize: size * 0.42 }} title={title}>
        {fallback ?? '?'}
      </span>
    );
  }
  return <canvas ref={ref} className={className} style={{ width: size, height: size }} title={title} />;
}
