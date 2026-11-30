import { useEffect, useRef, useState } from 'react';
import { PathGeom } from '@/game/path';
import { LEVELS } from '@/levels';
import { playMusic } from '@/audio/music';
import { play } from '@/audio/sfx';
import { bakeTerrain } from '@/render/terrain';
import { go } from '@/store/flow';
import { hasProgress, totalStars, useSave } from '@/store/saveStore';
import { CloudChip, SettingsModal } from '@/ui/shared/Settings';
import '@/render/art';

export function Title() {
  const bg = useRef<HTMLCanvasElement>(null);
  const doc = useSave((s) => s.doc);
  const [settings, setSettings] = useState(false);
  useEffect(() => {
    const cv = bg.current;
    if (!cv) return;
    const l = LEVELS[0];
    const baked = bakeTerrain(l, l.paths.map((p, i) => new PathGeom(`p${i}`, p.points)), 1);
    cv.width = baked.width;
    cv.height = baked.height;
    cv.getContext('2d')!.drawImage(baked, 0, 0);
  }, []);
  const start = () => {
    play('click');
    playMusic('title');
    go('map');
  };
  return (
    <div className="title" onPointerDown={() => playMusic('title')}>
      <canvas ref={bg} className="title-bg" />
      <div className="title-shade" />
      <div className="title-embers">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.7) % 6}s`, animationDuration: `${6 + (i % 5)}s` }} />
        ))}
      </div>
      <div className="title-card">
        <div className="title-crest">✦</div>
        <h1>Realmguard</h1>
        <div className="title-sub">Keep the beacons of Lanternmere burning</div>
        <button className="btn big" onClick={start}>
          {hasProgress(doc) ? `Continue campaign · ★ ${totalStars(doc)}` : 'Begin the campaign'}
        </button>
        <button className="btn" onClick={() => setSettings(true)}>
          Settings & cloud save
        </button>
      </div>
      <div className="title-foot">
        <CloudChip />
      </div>
      {settings && <SettingsModal onClose={() => setSettings(false)} />}
    </div>
  );
}
