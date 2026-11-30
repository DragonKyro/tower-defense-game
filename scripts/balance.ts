// npm run balance [-- l06 l09]  — plays each level with the test bot over
// several seeds and prints win rate + lives kept. Results swing between
// seeds, so tune against the spread, not one run. SEEDS=12 for more.

import { runBot } from '../src/game/bot';
import { createWorld, starsFor } from '../src/game/sim/world';
import { LEVELS } from '../src/levels';

const ids = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const seeds = Number(process.env.SEEDS ?? 6);
const levels = ids.length ? LEVELS.filter((l) => ids.includes(l.id)) : LEVELS;

for (const level of levels) {
  const lives: number[] = [];
  let wins = 0;
  let stars = 0;
  for (let s = 0; s < seeds; s++) {
    const w = createWorld(level, { seed: 1000 + s * 7919, heroes: [{ id: 'brenna', xp: 0 }] });
    const r = runBot(w);
    if (r.outcome === 'won') {
      wins++;
      stars += starsFor(w);
      lives.push(r.lives);
    }
  }
  const idle = runBot(createWorld(level), { idle: true }).outcome;
  lives.sort((a, b) => a - b);
  const med = lives.length ? lives[Math.floor(lives.length / 2)] : 0;
  console.log(
    `${level.id} ${level.name.padEnd(20)} wins ${wins}/${seeds}  lives min ${lives[0] ?? '-'} median ${med} max ${lives[lives.length - 1] ?? '-'}  avg stars ${(stars / Math.max(1, wins)).toFixed(1)}  idle: ${idle}`,
  );
}
