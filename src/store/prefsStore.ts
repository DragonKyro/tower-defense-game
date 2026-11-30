// Device-only settings (never synced).

import { create } from 'zustand';
import { readJson, writeJson } from './storage';

export interface Prefs {
  music: number;
  sfx: number;
  /** Show the level-intro story every time (not just the first). */
  alwaysStory: boolean;
}

const KEY = 'prefs';
const defaults: Prefs = { music: 0.5, sfx: 0.7, alwaysStory: false };

export const usePrefs = create<Prefs>(() => ({ ...defaults, ...readJson<Partial<Prefs>>(KEY, {}) }));

export function setPrefs(p: Partial<Prefs>): void {
  usePrefs.setState(p);
  writeJson(KEY, usePrefs.getState());
}
