// Story dialogue: one line at a time with the speaker's portrait. Click or
// press Space/Enter to advance; "Skip" jumps to the end.

import { useEffect, useState } from 'react';
import type { StoryLine } from '@/game/types';
import { play } from '@/audio/sfx';
import { SpriteIcon } from './SpriteIcon';
import { speaker } from './cast';

export function Dialogue({ lines, onDone, doneLabel = 'Continue' }: { lines: StoryLine[]; onDone: () => void; doneLabel?: string }) {
  const [i, setI] = useState(0);
  const line = lines[i];
  const last = i >= lines.length - 1;
  const next = () => {
    play('click', 0.5);
    if (last) onDone();
    else setI(i + 1);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  if (!line) return null;
  const sp = speaker(line.who);
  return (
    <div className={`dialogue ${sp.enemy ? 'enemy' : ''}`} onClick={next}>
      <div className="dialogue-portrait">
        <SpriteIcon sprite={sp.portrait} size={112} fallback={sp.name[0]} />
      </div>
      <div className="dialogue-body">
        <div className="dialogue-name">{sp.name}</div>
        <div className="dialogue-text" key={i}>
          {line.text}
        </div>
        <div className="dialogue-foot">
          <span className="dialogue-count">
            {i + 1} / {lines.length}
          </span>
          {!last && (
            <button
              className="link"
              onClick={(e) => {
                e.stopPropagation();
                onDone();
              }}
            >
              Skip
            </button>
          )}
          <button className="btn small" onClick={(e) => (e.stopPropagation(), next())}>
            {last ? doneLabel : 'Next ▸'}
          </button>
        </div>
      </div>
    </div>
  );
}
