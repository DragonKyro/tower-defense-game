// The battle: full-window canvas plus the DOM HUD on top of it.

import { useEffect, useRef, useState } from 'react';
import { LEVEL_BY_ID } from '@/levels';
import { useFlow, go } from '@/store/flow';
import { getSaveDoc } from '@/store/saveStore';
import { BattleController, useHud } from './controller';
import { Hud } from './Hud';
import { TowerMenu } from './TowerMenu';
import { InfoPanel } from './InfoPanel';

export function BattleScreen() {
  const levelId = useFlow((s) => s.levelId);
  const battleKey = useFlow((s) => s.battleKey);
  const devParty = useFlow((s) => s.devParty);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ctl, setCtl] = useState<BattleController | null>(null);

  useEffect(() => {
    const level = LEVEL_BY_ID[levelId];
    if (!level || !canvas.current || !wrap.current) return;
    const party = devParty ?? getSaveDoc().party;
    const c = new BattleController(canvas.current, level, party);
    const el = wrap.current;
    const fit = () => c.resize(el.clientWidth, el.clientHeight);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    c.start();
    setCtl(c);
    return () => {
      ro.disconnect();
      c.dispose();
      setCtl(null);
    };
  }, [levelId, battleKey, devParty]);

  useEffect(() => {
    if (!ctl) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') ctl.cancel();
      else if (e.key === 'p' || e.key === 'P') ctl.togglePause();
      else if (e.key === 'f' || e.key === 'F') ctl.toggleSpeed();
      else if (e.key === 'n' || e.key === 'N') ctl.callWave();
      else if (e.key === 'q' || e.key === 'Q') ctl.castSpell('starfall');
      else if (e.key === 'w' || e.key === 'W') ctl.castSpell('levy');
      else if (e.key === '1' || e.key === '2') {
        const h = useHud.getState().heroes[Number(e.key) - 1];
        if (h) ctl.selectHero(h.uid);
      } else if (e.key === 'e' || e.key === 'E') {
        const s = useHud.getState();
        const h = s.heroes.find((x) => x.uid === s.selectedHero);
        if (h) ctl.heroPower(h.uid);
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [ctl]);

  const local = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <div className="battle" ref={wrap} onContextMenu={(e) => (e.preventDefault(), ctl?.cancel())}>
      <canvas
        ref={canvas}
        className="battle-canvas"
        onPointerMove={(e) => ctl?.pointerMove(...local(e))}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          ctl?.pointerMove(...local(e));
          ctl?.pointerDown(...local(e));
        }}
      />
      {ctl && (
        <>
          <Hud ctl={ctl} onQuit={() => go('map')} />
          <TowerMenu ctl={ctl} />
          <InfoPanel ctl={ctl} />
        </>
      )}
    </div>
  );
}
