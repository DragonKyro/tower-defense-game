// Screen state machine: title -> map -> briefing -> battle -> results -> map.

import { create } from 'zustand';
import { LEVEL_BY_ID } from '@/levels';

export type Screen = 'title' | 'map' | 'briefing' | 'battle' | 'results';

export interface BattleResult {
  won: boolean;
  stars: number;
  lives: number;
  kills: number;
  xp: Record<string, number>;
  levelUps: Record<string, number>;
}

interface FlowState {
  screen: Screen;
  levelId: string;
  /** Incremented to restart a battle with fresh state. */
  battleKey: number;
  result: BattleResult | null;
  /** Dev: hero override for ?dev= battles. */
  devParty: string[] | null;
}

export const useFlow = create<FlowState>(() => ({ screen: 'title', levelId: 'l01', battleKey: 0, result: null, devParty: null }));

export const go = (screen: Screen) => useFlow.setState({ screen });
export const openLevel = (levelId: string) => useFlow.setState({ screen: 'briefing', levelId, result: null });
export const startBattle = () => useFlow.setState((s) => ({ screen: 'battle', battleKey: s.battleKey + 1, result: null }));
export const finishBattle = (result: BattleResult) => useFlow.setState({ screen: 'results', result });

/** Dev URL shortcuts: ?dev=l03 (battle), ?dev=map, &heroes=brenna,wren */
export function devStart(q: URLSearchParams): void {
  const dev = q.get('dev');
  if (!dev) return;
  const heroes = q.get('heroes')?.split(',').filter(Boolean) ?? null;
  if (dev === 'map') useFlow.setState({ screen: 'map' });
  else if (LEVEL_BY_ID[dev]) useFlow.setState({ screen: q.has('brief') ? 'briefing' : 'battle', levelId: dev, battleKey: 1, devParty: heroes });
}
