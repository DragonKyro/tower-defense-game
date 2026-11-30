// Victory / defeat. Victory plays the level outro dialogue, then shows stars.

import { useState } from 'react';
import { HEROES } from '@/game/data/heroes';
import { LEVELS, LEVEL_BY_ID } from '@/levels';
import { go, openLevel, startBattle, useFlow } from '@/store/flow';
import { Dialogue } from '@/ui/shared/Dialogue';

export function Results() {
  const r = useFlow((s) => s.result);
  const id = useFlow((s) => s.levelId);
  const level = LEVEL_BY_ID[id];
  const [story, setStory] = useState(!!r?.won && level.outro.length > 0);
  if (!r || !level) return null;
  const next = LEVELS[LEVELS.findIndex((l) => l.id === id) + 1];

  if (story) {
    return (
      <div className={`results biome-${level.biome}`}>
        <div className="briefing-story">
          <div className="briefing-head">
            <h1>Victory!</h1>
            <div className="level-sub">{level.name}</div>
          </div>
          <Dialogue lines={level.outro} doneLabel="Continue ▸" onDone={() => setStory(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className={`results biome-${level.biome}`}>
      <div className={`panel results-card ${r.won ? 'won' : 'lost'}`}>
        <h1>{r.won ? 'Victory!' : 'The beacon falls…'}</h1>
        <div className="level-sub">{level.name}</div>
        {r.won && (
          <div className="big-stars">
            {[1, 2, 3].map((s) => (
              <i key={s} className={r.stars >= s ? 'on' : ''} style={{ animationDelay: `${s * 0.25}s` }}>
                ★
              </i>
            ))}
          </div>
        )}
        <div className="results-stats">
          <span>{r.lives} lives left</span>
          <span>{r.kills} foes defeated</span>
        </div>
        {Object.entries(r.xp).map(([hid, xp]) => (
          <div key={hid} className="results-xp">
            {HEROES[hid]?.name}: +{Math.round(xp)} XP · level {r.levelUps[hid]}
          </div>
        ))}
        {!r.won && <p className="muted">Tip: mix damage types. Mages melt armour, artillery breaks crowds, and soldiers buy time.</p>}
        <div className="brief-actions">
          <button className="btn" onClick={() => go('map')}>
            Map
          </button>
          <button className="btn" onClick={() => startBattle()}>
            {r.won ? 'Replay' : 'Try again'}
          </button>
          {r.won && next && (
            <button className="btn big" onClick={() => openLevel(next.id)}>
              Next: {next.name} ▸
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
