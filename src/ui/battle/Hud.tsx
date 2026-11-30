import { useEffect, useState } from 'react';
import { ENEMIES } from '@/game/data/enemies';
import { HEROES, SPELLS } from '@/game/data/heroes';
import { startBattle } from '@/store/flow';
import { SpriteIcon } from '@/ui/shared/SpriteIcon';
import { BattleController, useHud } from './controller';

function Cooldown({ frac }: { frac: number }) {
  if (frac <= 0) return null;
  const deg = frac * 360;
  return <div className="cd-sweep" style={{ background: `conic-gradient(rgba(20,12,8,0.72) ${deg}deg, transparent ${deg}deg)` }} />;
}

export function Hud({ ctl, onQuit }: { ctl: BattleController; onQuit: () => void }) {
  const h = useHud();
  const [confirmQuit, setConfirmQuit] = useState(false);
  const waveLabel = h.wave === 0 ? `0/${h.waves}` : `${h.wave}/${h.waves}`;
  const nextWave = ctl.world.level.waves[ctl.world.waveIndex];

  return (
    <div className="hud">
      <div className="hud-stats">
        <div className="stat lives" title="Lives">
          <SpriteIcon sprite="icon:heart" size={30} fallback="♥" />
          <b>{h.lives}</b>
        </div>
        <div className="stat gold" title="Gold">
          <SpriteIcon sprite="icon:gold" size={30} fallback="◉" />
          <b>{h.gold}</b>
        </div>
        <div className="stat wave" title="Wave">
          <SpriteIcon sprite="icon:skull" size={28} fallback="☠" />
          <b>{waveLabel}</b>
        </div>
      </div>

      <div className="hud-buttons">
        <button className={`round ${h.speed === 2 ? 'on' : ''}`} onClick={() => ctl.toggleSpeed()} title="Speed (F)">
          {h.speed}×
        </button>
        <button className="round" onClick={() => ctl.togglePause()} title="Pause (P)">
          <SpriteIcon sprite={h.paused ? 'icon:play' : 'icon:pause'} size={26} fallback={h.paused ? '▶' : 'II'} />
        </button>
      </div>

      <div className="hud-bottom">
        {h.heroes.map((hero, i) => {
          const def = HEROES[hero.id];
          const sel = h.selectedHero === hero.uid;
          return (
            <div key={hero.uid} className={`hero-card ${sel ? 'sel' : ''} ${hero.dead ? 'dead' : ''}`}>
              <button className="hero-portrait" onClick={() => ctl.selectHero(hero.uid)} title={`${def.name} (${i + 1})`}>
                <SpriteIcon sprite={`portrait:${hero.id}`} size={58} fallback={def.name[0]} />
                <span className="hero-level">{hero.level}</span>
                {hero.dead && <span className="hero-respawn">{hero.respawn}</span>}
              </button>
              <div className="hero-bars">
                <div className="bar hp">
                  <i style={{ width: `${(hero.hp / hero.maxHp) * 100}%` }} />
                </div>
                <div className="bar xp">
                  <i style={{ width: `${Math.min(1, hero.xpFrac) * 100}%` }} />
                </div>
              </div>
              <button
                className={`skill power ${h.targeting?.kind === 'power' && h.targeting.hero === hero.uid ? 'aiming' : ''}`}
                disabled={hero.dead || hero.powerCd > 0}
                onClick={() => ctl.heroPower(hero.uid)}
                title={`${def.power.name}: ${def.power.blurb} (E)`}
              >
                <SpriteIcon sprite={`icon:${def.power.icon}`} size={40} fallback="★" />
                <Cooldown frac={hero.powerCd / hero.powerMax} />
              </button>
            </div>
          );
        })}
        <div className="spells">
          {h.spells.map((s, i) => (
            <button
              key={s.id}
              className={`skill spell ${h.targeting?.kind === 'spell' && h.targeting.id === s.id ? 'aiming' : ''}`}
              disabled={s.cd > 0}
              onClick={() => ctl.castSpell(s.id)}
              title={`${SPELLS[s.id].name}: ${SPELLS[s.id].blurb} (${i === 0 ? 'Q' : 'W'})`}
            >
              <SpriteIcon sprite={`icon:${s.id}`} size={50} fallback={SPELLS[s.id].name[0]} />
              <Cooldown frac={s.cd / s.max} />
              {s.cd > 0 && <span className="cd-num">{Math.ceil(s.cd)}</span>}
            </button>
          ))}
        </div>
      </div>

      {h.targeting && (
        <div className="hint">
          {h.targeting.kind === 'spell'
            ? `Click to cast ${SPELLS[h.targeting.id].name}${h.targeting.id === 'levy' ? ' on the road' : ''}`
            : h.targeting.kind === 'power'
              ? 'Click to unleash the hero power'
              : 'Click on the road to set the rally point'}
          <span> · Esc / right-click to cancel</span>
        </div>
      )}

      {h.waveHover && nextWave && (
        <div className="wave-tip" style={{ left: h.waveHover.x, top: h.waveHover.y + 30 }}>
          <div className="wave-tip-title">{h.wave === 0 ? 'Call the first wave' : `Call wave ${h.wave + 1} early`}</div>
          <div className="wave-tip-row">
            {Object.entries(
              nextWave.groups.reduce<Record<string, number>>((a, g) => ((a[g.enemy] = (a[g.enemy] ?? 0) + g.count), a), {}),
            ).map(([id, n]) => (
              <span key={id} className="wave-tip-enemy">
                <SpriteIcon sprite={`enemy:${ENEMIES[id].art}`} size={34} fit="feet" fallback={ENEMIES[id].name[0]} />×{n}
              </span>
            ))}
          </div>
          {h.bonus > 0 && <div className="wave-tip-bonus">+{h.bonus} gold</div>}
        </div>
      )}

      <Banner />
      <NewEnemyCard />

      {h.paused && (
        <div className="pause-overlay">
          <div className="panel pause-panel">
            <h2>Paused</h2>
            <button className="btn" onClick={() => ctl.setPaused(false)}>
              Resume
            </button>
            <button className="btn" onClick={() => startBattle()}>
              Restart level
            </button>
            {confirmQuit ? (
              <button className="btn danger" onClick={onQuit}>
                Really quit? Progress in this battle is lost
              </button>
            ) : (
              <button className="btn" onClick={() => setConfirmQuit(true)}>
                Quit to map
              </button>
            )}
            <p className="keys">Keys: N next wave · Q/W spells · E hero power · 1/2 heroes · F speed · P pause</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Banner() {
  const b = useHud((s) => s.banner);
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!b) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), 2400);
    return () => clearTimeout(t);
  }, [b?.key]);
  if (!b || !show) return null;
  return (
    <div className={`banner ${b.boss ? 'boss' : ''}`} key={b.key}>
      <div className="banner-text">{b.text}</div>
      {b.sub && <div className="banner-sub">{b.sub}</div>}
    </div>
  );
}

function NewEnemyCard() {
  const id = useHud((s) => s.newEnemy);
  useEffect(() => {
    if (!id) return;
    const t = setTimeout(() => useHud.setState({ newEnemy: null }), 9000);
    return () => clearTimeout(t);
  }, [id]);
  if (!id) return null;
  const e = ENEMIES[id];
  return (
    <div className="new-enemy panel" onClick={() => useHud.setState({ newEnemy: null })}>
      <div className="new-enemy-tag">New enemy!</div>
      <SpriteIcon sprite={`enemy:${e.art}`} size={84} fit="feet" animate state="walk" fallback={e.name[0]} />
      <div>
        <div className="new-enemy-name">{e.name}</div>
        <div className="new-enemy-blurb">{e.blurb}</div>
      </div>
    </div>
  );
}
