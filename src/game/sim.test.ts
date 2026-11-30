import { describe, expect, it } from 'vitest';
import { LEVELS } from '@/levels';
import { runBot } from './bot';
import { TOWERS, upgradesFrom } from './data/towers';
import { PathGeom } from './path';
import { hurtEnemy, spawnEnemy } from './sim/combat';
import { build, buyAbility, callWave, createWorld, sell, sellValue, starsFor, step, upgrade } from './sim/world';
import { validateLevel } from './validate';

describe('paths', () => {
  it('passes through its control points and has sane length', () => {
    const g = new PathGeom('t', [[0, 0], [100, 0], [200, 0]]);
    expect(g.length).toBeGreaterThan(195);
    expect(g.length).toBeLessThan(205);
    const mid = g.at(100);
    expect(Math.abs(mid.x - 100)).toBeLessThan(2);
    expect(Math.abs(mid.y)).toBeLessThan(1);
  });
});

describe('combat', () => {
  it('armour reduces physical damage but not magic', () => {
    const w = createWorld(LEVELS[0]);
    const e = spawnEnemy(w, 'ironhide', 0);
    const phys = hurtEnemy(w, e, 100, 'physical');
    const mag = hurtEnemy(w, e, 100, 'magic');
    expect(phys).toBeCloseTo(30);
    expect(mag).toBeCloseTo(100);
  });
});

describe('towers', () => {
  it('every tier-3 tower lists four specialisations with two abilities each', () => {
    for (const t of Object.values(TOWERS).filter((x) => x.tier === 3)) {
      expect(t.next).toHaveLength(4);
      for (const id of t.next!) expect(TOWERS[id].abilities).toHaveLength(2);
    }
  });

  it('respects the level tier cap and refunds on sell', () => {
    const w = createWorld({ ...LEVELS[0], maxTier: 2, gold: 2000 });
    expect(build(w, 0, 'archer')).toBe(true);
    const t = w.towers[0];
    expect(upgrade(w, t.id, 'archer2')).toBe(true);
    expect(upgradesFrom('archer2', 2)).toHaveLength(0);
    expect(upgrade(w, t.id, 'archer3')).toBe(false);
    const refund = sellValue(w, t.id);
    const before = w.gold;
    expect(sell(w, t.id)).toBe(true);
    expect(w.gold).toBe(before + refund);
    expect(w.spots[0]).toBe(0);
  });

  it('every specialisation fights without crashing', () => {
    for (const spec of Object.values(TOWERS).filter((x) => x.tier === 4)) {
      const w = createWorld({ ...LEVELS[0], maxTier: 4, gold: 99999 });
      build(w, 4, spec.family);
      const t = w.towers[0];
      upgrade(w, t.id, `${spec.family}2`);
      upgrade(w, t.id, `${spec.family}3`);
      expect(upgrade(w, t.id, spec.id)).toBe(true);
      for (const a of spec.abilities!) for (let r = 0; r < a.costs.length; r++) expect(buyAbility(w, t.id, a.id)).toBe(true);
      callWave(w);
      for (let i = 0; i < 60 * 40; i++) step(w);
      expect(w.stats.kills).toBeGreaterThan(0);
    }
  });
});

describe('levels', () => {
  for (const level of LEVELS) {
    it(`${level.id} validates`, () => {
      expect(validateLevel(level)).toEqual([]);
    });

    it(`${level.id}: the bot can win it`, () => {
      const w = createWorld(level, { heroes: [{ id: 'brenna', xp: 0 }] });
      const r = runBot(w);
      console.log(`${level.id} bot: ${r.outcome} with ${r.lives}/${level.lives} lives in ${r.time}s, stars ${starsFor(w)} — ${r.towers.join(', ')}`);
      expect(r.outcome).toBe('won');
    });

    it(`${level.id}: doing nothing loses`, () => {
      const w = createWorld(level);
      const r = runBot(w, { idle: true });
      expect(r.outcome).toBe('lost');
    });
  }
});
