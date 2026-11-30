// The ring menu around a build pad or tower: build options, upgrades,
// specialisations, abilities, rally and sell. Hover previews range + details.

import { useState } from 'react';
import { FAMILIES, FAMILY_NAME, baseTower, towerSummary } from '@/game/data/towers';
import { towerRange } from '@/game/sim/towers';
import { sellValue } from '@/game/sim/world';
import type { AbilityDef, Family, TowerDef } from '@/game/types';
import { SpriteIcon } from '@/ui/shared/SpriteIcon';
import { BattleController, useHud } from './controller';

interface Opt {
  key: string;
  angle: number;
  icon: string;
  fallback: string;
  cost: number | null;
  title: string;
  body: string;
  extra?: string;
  disabled?: boolean;
  pips?: [number, number];
  range?: number;
  onBuy: () => void;
  kind?: 'sell' | 'rally' | 'lock';
}

const R = 66;

export function TowerMenu({ ctl }: { ctl: BattleController }) {
  const menu = useHud((s) => s.menu);
  const anchor = useHud((s) => s.anchor);
  const gold = useHud((s) => s.gold);
  useHud((s) => s.rev);
  const [hover, setHover] = useState<string | null>(null);
  const [armed, setArmed] = useState<string | null>(null);
  if (!menu || !anchor) return null;
  const w = ctl.world;
  const opts: Opt[] = [];

  if (menu.kind === 'build') {
    const angles: Record<Family, number> = { archer: -135, militia: -45, mage: 135, artillery: 45 };
    for (const f of FAMILIES) {
      const d = baseTower(f);
      opts.push({ key: f, angle: angles[f], icon: `icon:${f}`, fallback: FAMILY_NAME[f][0], cost: d.cost, title: d.name, body: d.blurb, extra: towerSummary(d), range: d.range, onBuy: () => ctl.build(f) });
    }
  } else {
    const t = w.towers.find((x) => x.id === menu.tower);
    if (!t) return null;
    const ups = ctl.upgradesFor(t.id);
    if (t.def.tier < 3) {
      if (ups.length) {
        const u = ups[0];
        opts.push({ key: u.id, angle: -90, icon: `icon:${t.def.family}`, fallback: '▲', cost: u.cost, title: `Upgrade: ${u.name}`, body: u.blurb, extra: towerSummary(u), range: u.range, onBuy: () => ctl.upgradeTo(u.id) });
      } else opts.push({ key: 'lock', angle: -90, icon: 'icon:lock', fallback: '🔒', cost: null, title: 'Upgrade locked', body: 'Higher tiers unlock later in the campaign.', disabled: true, onBuy: () => {}, kind: 'lock' });
    } else if (t.def.tier === 3) {
      const specs = ups;
      if (specs.length) {
        const angs = [-160, -115, -65, -20];
        specs.forEach((s: TowerDef, i) =>
          opts.push({ key: s.id, angle: angs[i], icon: `tower:${s.art}`, fallback: s.name[0], cost: s.cost, title: s.name, body: s.blurb, extra: `${towerSummary(s)} · Abilities: ${s.abilities!.map((a) => a.name).join(', ')}`, range: s.range, onBuy: () => ctl.upgradeTo(s.id) }),
        );
      } else opts.push({ key: 'lock', angle: -90, icon: 'icon:lock', fallback: '🔒', cost: null, title: 'Specialisations locked', body: 'The tower-wrights arrive later in the campaign.', disabled: true, onBuy: () => {}, kind: 'lock' });
    } else {
      t.def.abilities!.forEach((a: AbilityDef, i) => {
        const rank = t.ab[a.id] ?? 0;
        const cost = ctl.abilityCost(a.id);
        opts.push({
          key: a.id,
          angle: i === 0 ? -125 : -55,
          icon: `icon:${a.icon}`,
          fallback: a.name[0],
          cost,
          title: `${a.name}${rank ? ` (rank ${rank})` : ''}`,
          body: cost === null ? a.describe(rank) : `Next: ${a.describe(rank + 1)}`,
          disabled: cost === null,
          pips: [rank, a.costs.length],
          onBuy: () => ctl.buyAbility(a.id),
        });
      });
    }
    if (t.def.soldiers) opts.push({ key: 'rally', angle: 160, icon: 'icon:rally', fallback: '⚑', cost: null, title: 'Rally point', body: 'Move where the soldiers stand guard (within the dashed range).', onBuy: () => ctl.startRally(), kind: 'rally' });
    opts.push({ key: 'sell', angle: 90, icon: 'icon:sell', fallback: '$', cost: null, title: `Sell for ${sellValue(w, t.id)} gold`, body: 'Refunds 60% of everything spent on this tower.', onBuy: () => ctl.sell(), kind: 'sell', extra: `+${sellValue(w, t.id)}` });
  }

  const shown = opts.find((o) => o.key === (hover ?? armed));
  const click = (o: Opt, touch: boolean) => {
    if (o.disabled) return;
    if (touch && armed !== o.key) {
      setArmed(o.key);
      if (o.range) ctl.previewRange(o.range);
      return;
    }
    setArmed(null);
    setHover(null);
    ctl.previewRange(null);
    o.onBuy();
  };
  const sel = menu.kind === 'tower' ? w.towers.find((x) => x.id === menu.tower) : undefined;

  return (
    <div className="ring" style={{ left: anchor.x, top: anchor.y }} onPointerDown={(e) => e.stopPropagation()}>
      <div className="ring-circle" />
      {opts.map((o) => {
        const a = (o.angle * Math.PI) / 180;
        const poor = o.cost !== null && o.cost > gold;
        return (
          <button
            key={o.key}
            className={`ring-opt ${o.kind ?? ''} ${poor ? 'poor' : ''} ${o.disabled ? 'off' : ''} ${armed === o.key ? 'armed' : ''}`}
            style={{ left: Math.cos(a) * R, top: Math.sin(a) * R }}
            onPointerEnter={() => {
              setHover(o.key);
              if (o.range) ctl.previewRange(o.range);
            }}
            onPointerLeave={() => {
              setHover(null);
              ctl.previewRange(null);
            }}
            onPointerUp={(e) => click(o, e.pointerType === 'touch')}
          >
            <SpriteIcon sprite={o.icon} size={o.icon.startsWith('tower:') ? 46 : 40} fallback={o.fallback} />
            {o.cost !== null && <span className="price">{o.cost}</span>}
            {o.kind === 'sell' && <span className="price sell">{o.extra}</span>}
            {o.pips && (
              <span className="pips">
                {Array.from({ length: o.pips[1] }, (_, i) => (
                  <i key={i} className={i < o.pips![0] ? 'on' : ''} />
                ))}
              </span>
            )}
          </button>
        );
      })}
      {shown && (
        <div className={`ring-card ${anchor.y < 260 ? 'below' : ''}`}>
          <div className="ring-card-title">{shown.title}</div>
          <div className="ring-card-body">{shown.body}</div>
          {shown.extra && shown.kind !== 'sell' && <div className="ring-card-extra">{shown.extra}</div>}
          {shown.cost !== null && <div className={`ring-card-cost ${shown.cost > gold ? 'poor' : ''}`}>{shown.cost} gold</div>}
        </div>
      )}
      {!shown && sel && (
        <div className={`ring-card small ${anchor.y < 260 ? 'below' : ''}`}>
          <div className="ring-card-title">{sel.def.name}</div>
          <div className="ring-card-extra">
            {towerSummary(sel.def)} · range {Math.round(towerRange(sel))}
          </div>
        </div>
      )}
    </div>
  );
}

