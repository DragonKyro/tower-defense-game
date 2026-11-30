// The synced save: campaign stars, hero XP, chosen party, bestiary.
// A battle in progress is never saved. Bump SAVE_VERSION and extend
// normalize() whenever the shape changes — never silently break a save.

import { create } from 'zustand';
import { HEROES, HERO_IDS } from '@/game/data/heroes';
import { LEVELS } from '@/levels';
import { readJson, writeJson } from './storage';

export const SAVE_VERSION = 1;

export interface LevelRecord {
  stars: number;
  wins: number;
  /** Most lives kept in a win. */
  best: number;
}

export interface SaveDoc {
  version: number;
  updatedAt: number;
  levels: Record<string, LevelRecord>;
  heroes: Record<string, { xp: number }>;
  /** Heroes taken into battle (1–2). */
  party: string[];
  /** Enemy ids met (bestiary). */
  seen: string[];
  /** Story intros already shown. */
  intros: string[];
  playMs: number;
}

const KEY = 'save';

function blank(): SaveDoc {
  return { version: SAVE_VERSION, updatedAt: 0, levels: {}, heroes: {}, party: ['brenna'], seen: [], intros: [], playMs: 0 };
}

export function normalize(raw: unknown): SaveDoc {
  const d = (raw ?? {}) as Partial<SaveDoc>;
  const levels: Record<string, LevelRecord> = {};
  for (const [id, r] of Object.entries(d.levels ?? {})) levels[id] = { stars: r?.stars ?? 0, wins: r?.wins ?? 0, best: r?.best ?? 0 };
  const heroes: Record<string, { xp: number }> = {};
  for (const [id, h] of Object.entries(d.heroes ?? {})) if (HEROES[id]) heroes[id] = { xp: Math.max(0, h?.xp ?? 0) };
  const party = (d.party ?? ['brenna']).filter((id) => HEROES[id]).slice(0, 2);
  return {
    version: SAVE_VERSION,
    updatedAt: d.updatedAt ?? 0,
    levels,
    heroes,
    party: party.length ? party : ['brenna'],
    seen: d.seen ?? [],
    intros: d.intros ?? [],
    playMs: d.playMs ?? 0,
  };
}

export const useSave = create<{ doc: SaveDoc }>(() => ({ doc: normalize(readJson(KEY, blank())) }));

type Listener = (doc: SaveDoc, touched: boolean) => void;
const listeners: Listener[] = [];
export const onSaveChange = (fn: Listener) => listeners.push(fn);

function commit(doc: SaveDoc, touched = true): void {
  writeJson(KEY, doc);
  useSave.setState({ doc });
  for (const l of listeners) l(doc, touched);
}

export const getSaveDoc = () => useSave.getState().doc;
export const importSaveDoc = (raw: unknown) => commit(normalize(raw), false);

function update(fn: (d: SaveDoc) => void): void {
  const copy = JSON.parse(JSON.stringify(getSaveDoc())) as SaveDoc;
  fn(copy);
  copy.updatedAt = Date.now();
  commit(copy);
}

export function hasProgress(doc: SaveDoc): boolean {
  return Object.values(doc.levels).some((r) => r.wins > 0) || doc.playMs > 120000;
}

export function summarize(doc: SaveDoc) {
  const stars = Object.values(doc.levels).reduce((a, r) => a + r.stars, 0);
  const cleared = Object.values(doc.levels).filter((r) => r.wins > 0).length;
  return { stars, cleared, updatedAt: doc.updatedAt };
}

export function isCleared(doc: SaveDoc, id: string): boolean {
  return (doc.levels[id]?.wins ?? 0) > 0;
}

/** A level is open once the previous one is cleared. */
export function isUnlocked(doc: SaveDoc, id: string): boolean {
  const i = LEVELS.findIndex((l) => l.id === id);
  return i <= 0 || isCleared(doc, LEVELS[i - 1].id);
}

export function heroUnlocked(doc: SaveDoc, id: string): boolean {
  const h = HEROES[id];
  return !!h && (!h.unlockAfter || isCleared(doc, h.unlockAfter));
}

export const unlockedHeroes = (doc: SaveDoc) => HERO_IDS.filter((id) => heroUnlocked(doc, id));
export const heroXp = (doc: SaveDoc, id: string) => doc.heroes[id]?.xp ?? 0;

export function recordBattle(levelId: string, result: { won: boolean; stars: number; lives: number; xp: Record<string, number>; seen: string[]; ms: number }): void {
  update((d) => {
    if (result.won) {
      const r = d.levels[levelId] ?? { stars: 0, wins: 0, best: 0 };
      r.stars = Math.max(r.stars, result.stars);
      r.wins++;
      r.best = Math.max(r.best, result.lives);
      d.levels[levelId] = r;
    }
    for (const [id, xp] of Object.entries(result.xp)) d.heroes[id] = { xp: (d.heroes[id]?.xp ?? 0) + Math.round(xp) };
    d.seen = [...new Set([...d.seen, ...result.seen])];
    d.playMs += result.ms;
  });
}

export function setParty(ids: string[]): void {
  update((d) => {
    d.party = ids.filter((id) => HEROES[id]).slice(0, 2);
  });
}

export function markIntro(levelId: string): void {
  if (getSaveDoc().intros.includes(levelId)) return;
  update((d) => {
    d.intros.push(levelId);
  });
}

export function resetSave(): void {
  commit({ ...blank(), updatedAt: Date.now() });
}

export const totalStars = (doc: SaveDoc) => Object.values(doc.levels).reduce((a, r) => a + r.stars, 0);
