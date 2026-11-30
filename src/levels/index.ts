// Campaign registry, in play order. To add a level: write `lNN.ts`, import it
// here, then run `npm run validate` and `npm run test:run`.

import type { LevelDef } from '@/game/types';
import { L01 } from './l01';
import { L02 } from './l02';
import { L03 } from './l03';
import { L04 } from './l04';
import { L05 } from './l05';
import { L06 } from './l06';
import { L07 } from './l07';
import { L08 } from './l08';
import { L09 } from './l09';
import { L10 } from './l10';

export const LEVELS: LevelDef[] = [L01, L02, L03, L04, L05, L06, L07, L08, L09, L10];

export const LEVEL_BY_ID: Record<string, LevelDef> = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

/** Acts: themed groups of levels, each ending in a boss. */
export const ACTS = [
  { id: 'act1', name: 'The Gnashfang Raids', levels: ['l01', 'l02', 'l03'] },
  { id: 'act2', name: 'The Drowned Fen', levels: ['l04', 'l05', 'l06'] },
  { id: 'act3', name: 'Fire and Frost', levels: ['l07', 'l08', 'l09'] },
  { id: 'finale', name: 'The Unlit Spire', levels: ['l10'] },
];
