// App start-up: cloud restore, audio unlock, dev shortcuts.

import { initCloud } from '@/net/cloud';
import { audio } from '@/audio/sfx';
import { devStart } from '@/store/flow';
import { askWhichSave } from './shared/Settings';

export { App } from './App';

const describe = (s: { stars: number; cleared: number; updatedAt: number }) =>
  `${s.cleared} level${s.cleared === 1 ? '' : 's'}, ★ ${s.stars}${s.updatedAt ? `, saved ${new Date(s.updatedAt).toLocaleString()}` : ''}`;

export function boot(q: URLSearchParams): void {
  initCloud({ onConflict: (local, remote) => askWhichSave(describe(local), describe(remote)) });
  // Browsers only allow audio after a user gesture.
  window.addEventListener('pointerdown', () => audio(), { once: true });
  if (import.meta.env.DEV) devStart(q);
}
