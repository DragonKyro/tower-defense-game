// Bottom info strip for the selected enemy / tower / hero.

import { useEffect, useState } from 'react';
import { ARMOR_LABEL } from '@/game/data/enemies';
import { towerSummary } from '@/game/data/towers';
import { SpriteIcon } from '@/ui/shared/SpriteIcon';
import { BattleController, useHud } from './controller';

export function InfoPanel({ ctl }: { ctl: BattleController }) {
  const info = useHud((s) => s.info);
  const menu = useHud((s) => s.menu);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!info) return;
    const t = setInterval(() => tick((x) => x + 1), 250);
    return () => clearInterval(t);
  }, [info]);
  if (!info || menu?.kind === 'build') return null;
  const w = ctl.world;

  if (info.kind === 'enemy') {
    const e = w.enemies.find((x) => x.id === info.id);
    if (!e || e.dead) return null;
    const d = e.def;
    return (
      <div className="info panel">
        <SpriteIcon sprite={`enemy:${d.art}`} size={64} fit="feet" fallback={d.name[0]} />
        <div className="info-main">
          <div className="info-title">{d.name}</div>
          <div className="bar hp wide">
            <i style={{ width: `${(e.hp / e.maxHp) * 100}%` }} />
            <span>
              {Math.ceil(e.hp)} / {e.maxHp}
            </span>
          </div>
          <div className="info-stats">
            <span>⚔ {d.melee.dmg[0]}–{d.melee.dmg[1]}</span>
            <span>🛡 {ARMOR_LABEL(d.armor)}</span>
            <span>✦ Magic res. {ARMOR_LABEL(d.mr)}</span>
            <span>♥ −{d.lives}</span>
            {d.flying && <span>Flying</span>}
            {d.ethereal && <span>Passes soldiers</span>}
          </div>
          <div className="info-blurb">{d.blurb}</div>
        </div>
      </div>
    );
  }
  if (info.kind === 'hero') {
    const u = w.units.find((x) => x.id === info.id);
    if (!u?.hero) return null;
    const h = u.hero;
    return (
      <div className="info panel">
        <SpriteIcon sprite={`portrait:${h.def.id}`} size={64} fallback={h.def.name[0]} />
        <div className="info-main">
          <div className="info-title">
            {h.def.name} <small>· level {h.level}</small>
          </div>
          <div className="info-sub">{h.def.title}</div>
          <div className="bar hp wide">
            <i style={{ width: `${(u.hp / u.maxHp) * 100}%` }} />
            <span>{u.dead ? `Respawning…` : `${Math.ceil(u.hp)} / ${Math.ceil(u.maxHp)}`}</span>
          </div>
          <div className="info-skills">
            {[...h.def.skills, h.def.power].map((s) => (
              <span key={s.id} title={s.blurb}>
                <SpriteIcon sprite={`icon:${s.icon}`} size={22} fallback="•" /> {s.name}
              </span>
            ))}
          </div>
          <div className="info-blurb">Click the ground to move. {h.def.blurb}</div>
        </div>
      </div>
    );
  }
  const t = w.towers.find((x) => x.id === info.id);
  if (!t) return null;
  return (
    <div className="info panel">
      <SpriteIcon sprite={`tower:${t.def.art}`} size={64} fallback={t.def.name[0]} />
      <div className="info-main">
        <div className="info-title">{t.def.name}</div>
        <div className="info-sub">{towerSummary(t.def)}</div>
        {t.def.abilities && (
          <div className="info-skills">
            {t.def.abilities.map((a) => (
              <span key={a.id} title={a.describe(Math.max(1, t.ab[a.id] ?? 0))}>
                <SpriteIcon sprite={`icon:${a.icon}`} size={22} fallback="•" /> {a.name} {t.ab[a.id] ? `${t.ab[a.id]}/${a.costs.length}` : '–'}
              </span>
            ))}
          </div>
        )}
        <div className="info-blurb">{t.def.blurb}</div>
      </div>
    </div>
  );
}
