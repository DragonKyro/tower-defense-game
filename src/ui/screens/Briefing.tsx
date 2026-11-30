// Level briefing: story intro dialogue, then the level card (new enemies,
// tips, best result) and the Defend! button.

import { useState } from 'react';
import { ENEMIES } from '@/game/data/enemies';
import { LEVEL_BY_ID } from '@/levels';
import { play } from '@/audio/sfx';
import { go, startBattle, useFlow } from '@/store/flow';
import { usePrefs } from '@/store/prefsStore';
import { markIntro, useSave } from '@/store/saveStore';
import { Dialogue } from '@/ui/shared/Dialogue';
import { SpriteIcon } from '@/ui/shared/SpriteIcon';

export function Briefing() {
  const id = useFlow((s) => s.levelId);
  const level = LEVEL_BY_ID[id];
  const doc = useSave((s) => s.doc);
  const always = usePrefs((s) => s.alwaysStory);
  const [story, setStory] = useState(() => always || !doc.intros.includes(id));
  if (!level) return null;
  const rec = doc.levels[id];
  const tierNote = level.maxTier < 4 ? `Towers up to tier ${level.maxTier}` : 'All towers and specialisations';

  return (
    <div className={`briefing biome-${level.biome}`}>
      {story && level.intro.length > 0 ? (
        <div className="briefing-story">
          <div className="briefing-head">
            <div className="level-no">Level {level.index}</div>
            <h1>{level.name}</h1>
            <div className="level-sub">{level.subtitle}</div>
          </div>
          <Dialogue
            lines={level.intro}
            doneLabel="To battle ▸"
            onDone={() => {
              markIntro(id);
              setStory(false);
            }}
          />
        </div>
      ) : (
        <div className="panel briefing-card">
          <div className="level-no">Level {level.index}</div>
          <h1>{level.name}</h1>
          <div className="level-sub">{level.subtitle}</div>
          <div className="brief-meta">
            <span>
              <SpriteIcon sprite="icon:gold" size={20} fallback="◉" /> {level.gold}
            </span>
            <span>
              <SpriteIcon sprite="icon:heart" size={20} fallback="♥" /> {level.lives}
            </span>
            <span>
              <SpriteIcon sprite="icon:skull" size={20} fallback="☠" /> {level.waves.length} waves
            </span>
            <span>{tierNote}</span>
          </div>
          {level.newEnemies && level.newEnemies.length > 0 && (
            <>
              <h3>New foes</h3>
              <div className="brief-enemies">
                {level.newEnemies
                  .filter((e) => ENEMIES[e])
                  .map((e) => (
                    <div key={e} className="brief-enemy">
                      <SpriteIcon sprite={`enemy:${ENEMIES[e].art}`} size={72} fit="feet" animate state="walk" fallback={ENEMIES[e].name[0]} />
                      <div>
                        <b>{ENEMIES[e].name}</b>
                        <small>{ENEMIES[e].blurb}</small>
                      </div>
                    </div>
                  ))}
              </div>
            </>
          )}
          {level.tips && level.tips.length > 0 && (
            <ul className="tips">
              {level.tips.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          {rec?.wins ? (
            <div className="best">
              Best: {'★'.repeat(rec.stars)}
              {'☆'.repeat(3 - rec.stars)} · {rec.best} lives kept
            </div>
          ) : null}
          <div className="brief-actions">
            <button className="btn" onClick={() => go('map')}>
              ◂ Map
            </button>
            {level.intro.length > 0 && (
              <button className="btn" onClick={() => setStory(true)}>
                Story
              </button>
            )}
            <button
              className="btn big"
              onClick={() => {
                play('wavehorn');
                startBattle();
              }}
            >
              Defend!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
