// Runs one battle: fixed-step simulation loop, input -> commands, sim events
// -> audio / HUD, and the hand-off to the results screen. React reads a
// throttled snapshot (useHud); it never re-renders per frame.

import { create } from 'zustand';
import { HERO_XP, HEROES, SPELLS } from '@/game/data/heroes';
import { baseTower, upgradesFrom } from '@/game/data/towers';
import { bodyY } from '@/game/sim/combat';
import type { World } from '@/game/sim/state';
import {
  abilityCost,
  build,
  buyAbility,
  callWave,
  castHeroPower,
  castSpell,
  createWorld,
  earlyBonus,
  moveHero,
  sell,
  setRally,
  snapToRoad,
  starsFor,
  step,
  STEP,
  upgrade,
} from '@/game/sim/world';
import type { Family, LevelDef } from '@/game/types';
import { play } from '@/audio/sfx';
import { playMusic, trackForLevel } from '@/audio/music';
import { BattleRenderer, emptyView, waveBadges, type ViewState } from '@/render/renderer';
import { finishBattle } from '@/store/flow';
import { getSaveDoc, heroXp, recordBattle } from '@/store/saveStore';

export type Targeting = { kind: 'spell'; id: string } | { kind: 'power'; hero: number } | { kind: 'rally'; tower: number } | null;
export type Menu = { kind: 'build'; spot: number } | { kind: 'tower'; tower: number } | null;
export type Info = { kind: 'enemy'; id: number } | { kind: 'tower'; id: number } | { kind: 'hero'; id: number } | null;

export interface HeroSnap {
  uid: number;
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  level: number;
  xpFrac: number;
  dead: boolean;
  respawn: number;
  powerCd: number;
  powerMax: number;
}

export interface Hud {
  gold: number;
  lives: number;
  maxLives: number;
  wave: number;
  waves: number;
  nextWaveT: number | null;
  bonus: number;
  speed: 1 | 2;
  paused: boolean;
  spells: { id: string; cd: number; max: number }[];
  heroes: HeroSnap[];
  selectedHero: number;
  menu: Menu;
  /** Menu anchor in CSS px (relative to the battle container). */
  anchor: { x: number; y: number } | null;
  targeting: Targeting;
  info: Info;
  banner: { text: string; sub?: string; key: number; boss?: boolean } | null;
  newEnemy: string | null;
  waveHover: { x: number; y: number } | null;
  /** Bumped whenever the world changes shape (towers built, sold...). */
  rev: number;
}

const blankHud = (): Hud => ({
  gold: 0,
  lives: 0,
  maxLives: 20,
  wave: 0,
  waves: 0,
  nextWaveT: null,
  bonus: 0,
  speed: 1,
  paused: false,
  spells: [],
  heroes: [],
  selectedHero: 0,
  menu: null,
  anchor: null,
  targeting: null,
  info: null,
  banner: null,
  newEnemy: null,
  waveHover: null,
  rev: 0,
});

export const useHud = create<Hud>(() => blankHud());

export class BattleController {
  world: World;
  renderer: BattleRenderer;
  view: ViewState = emptyView();
  private raf = 0;
  private last = 0;
  private acc = 0;
  private speed: 1 | 2 = 1;
  private paused = false;
  private hudT = 0;
  private endT = -1;
  private seen = new Set<string>();
  private startedAt = performance.now();
  private bannerKey = 0;
  private disposed = false;

  constructor(
    private canvas: HTMLCanvasElement,
    readonly level: LevelDef,
    party: string[],
  ) {
    const save = getSaveDoc();
    this.world = createWorld(level, { heroes: party.map((id) => ({ id, xp: heroXp(save, id) })) });
    this.renderer = new BattleRenderer(canvas, this.world);
    this.seen = new Set(save.seen);
    useHud.setState({ ...blankHud(), maxLives: level.lives, waves: level.waves.length, selectedHero: this.world.heroes[0] ?? 0 });
    this.view.selectedHero = this.world.heroes[0] ?? 0;
    this.pushHud(true);
    const boss = level.waves.some((wv) => wv.groups.some((g) => ['grubnak', 'murk', 'pyrrhax', 'morvane'].includes(g.enemy)));
    playMusic(trackForLevel(level.index, false));
    this.bossTrack = boss;
    (window as unknown as { __rg: unknown }).__rg = { world: this.world, controller: this, toPage: (x: number, y: number) => this.toPage(x, y) };
  }

  private bossTrack = false;

  start(): void {
    this.last = performance.now();
    const loop = (now: number) => {
      if (this.disposed) return;
      this.frame(now);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
  }

  resize(cssW: number, cssH: number): void {
    this.renderer.resize(cssW, cssH, Math.min(2, window.devicePixelRatio || 1));
    this.pushHud(true);
  }

  toPage(x: number, y: number): [number, number] {
    const r = this.canvas.getBoundingClientRect();
    const c = this.renderer.toCss(x, y);
    return [r.left + c.x, r.top + c.y];
  }

  // ------------------------------------------------------------ loop

  private frame(now: number): void {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    const w = this.world;
    if (!this.paused) {
      this.acc += dt * this.speed;
      let n = 0;
      while (this.acc >= STEP && n < 12) {
        step(w);
        this.acc -= STEP;
        n++;
      }
      if (n >= 12) this.acc = 0;
    }
    this.handleEvents();
    this.renderer.draw(this.view, now / 1000);
    this.hudT -= dt;
    if (this.hudT <= 0) {
      this.hudT = 0.1;
      this.pushHud();
    }
    if (w.outcome && this.endT < 0) this.endT = now;
    if (this.endT >= 0 && now - this.endT > 1600) {
      this.endT = Infinity;
      this.finish();
    }
  }

  private handleEvents(): void {
    const w = this.world;
    for (const ev of w.events) {
      if (ev.type === 'sfx') play(ev.name, ev.vol ?? 1);
      else if (ev.type === 'wave') {
        const wave = w.level.waves[ev.index];
        const ids = [...new Set(wave.groups.map((g) => g.enemy))];
        const boss = ids.find((id) => ['grubnak', 'murk', 'pyrrhax', 'morvane'].includes(id));
        const fresh = ids.find((id) => !this.seen.has(id));
        for (const id of ids) this.seen.add(id);
        if (boss) playMusic('boss');
        this.banner(boss ? 'The boss approaches!' : `Wave ${ev.index + 1}`, boss ? undefined : `of ${w.level.waves.length}`, !!boss);
        if (fresh) useHud.setState({ newEnemy: fresh });
      } else if (ev.type === 'heroLevel') this.banner(`${HEROES[ev.hero].name.split(' ')[0]} reached level ${ev.level}!`);
      else if (ev.type === 'won') {
        play('victory');
      } else if (ev.type === 'lost') play('defeat');
    }
    w.events.length = 0;
    void this.bossTrack;
  }

  private banner(text: string, sub?: string, boss?: boolean): void {
    useHud.setState({ banner: { text, sub, key: ++this.bannerKey, boss } });
  }

  private finish(): void {
    const w = this.world;
    const xp: Record<string, number> = {};
    const levelUps: Record<string, number> = {};
    for (const id of w.heroes) {
      const u = w.units.find((x) => x.id === id);
      if (!u?.hero) continue;
      xp[u.hero.def.id] = u.hero.xpGained;
      levelUps[u.hero.def.id] = u.hero.level;
    }
    const won = w.outcome === 'won';
    const stars = starsFor(w);
    recordBattle(w.level.id, { won, stars, lives: w.lives, xp, seen: [...this.seen], ms: performance.now() - this.startedAt });
    finishBattle({ won, stars, lives: w.lives, kills: w.stats.kills, xp, levelUps });
  }

  pushHud(force = false): void {
    const w = this.world;
    const heroes: HeroSnap[] = w.heroes
      .map((id) => w.units.find((u) => u.id === id)!)
      .filter(Boolean)
      .map((u) => {
        const h = u.hero!;
        const lvlBase = h.level <= 1 ? 0 : HERO_XP[h.level - 2];
        const lvlNext = HERO_XP[h.level - 1] ?? lvlBase;
        return {
          uid: u.id,
          id: h.def.id,
          name: h.def.name,
          hp: Math.ceil(u.hp),
          maxHp: Math.ceil(u.maxHp),
          level: h.level,
          xpFrac: lvlNext > lvlBase ? (h.xp - lvlBase) / (lvlNext - lvlBase) : 1,
          dead: u.dead,
          respawn: u.dead ? Math.max(0, Math.ceil(h.def.respawn - u.deadT)) : 0,
          powerCd: Math.max(0, h.powerCd),
          powerMax: h.def.power.cooldown,
        };
      });
    const s = useHud.getState();
    const anchor = this.menuAnchor(s.menu);
    const patch: Partial<Hud> = {
      gold: w.gold,
      lives: w.lives,
      wave: w.waveIndex,
      nextWaveT: w.nextWaveT,
      bonus: earlyBonus(w),
      speed: this.speed,
      paused: this.paused,
      spells: Object.keys(SPELLS).map((id) => ({ id, cd: w.spells[id], max: SPELLS[id].cooldown })),
      heroes,
      anchor,
    };
    if (force) patch.rev = s.rev + 1;
    useHud.setState(patch);
  }

  private menuAnchor(menu: Menu): { x: number; y: number } | null {
    if (!menu) return null;
    const w = this.world;
    let x = 0;
    let y = 0;
    if (menu.kind === 'build') [x, y] = w.level.spots[menu.spot];
    else {
      const t = w.towers.find((tt) => tt.id === menu.tower);
      if (!t) return null;
      x = t.x;
      y = t.y - 30;
    }
    const c = this.renderer.toCss(x, y);
    return { x: c.x, y: c.y };
  }

  // ------------------------------------------------------------ commands (UI)

  setMenu(menu: Menu): void {
    this.view.selectedSpot = menu?.kind === 'build' ? menu.spot : -1;
    this.view.selectedTower = menu?.kind === 'tower' ? menu.tower : 0;
    this.view.previewRange = null;
    useHud.setState({ menu, anchor: this.menuAnchor(menu), info: menu?.kind === 'tower' ? { kind: 'tower', id: menu.tower } : useHud.getState().info });
  }

  closeMenu(): void {
    this.setMenu(null);
    useHud.setState({ info: null });
  }

  build(family: Family): void {
    const m = useHud.getState().menu;
    if (m?.kind !== 'build') return;
    if (build(this.world, m.spot, family)) {
      const t = this.world.towers[this.world.towers.length - 1];
      this.setMenu(null);
      useHud.setState({ info: null });
      this.view.selectedTower = 0;
      void t;
    } else play('click', 0.5);
    this.pushHud(true);
  }

  upgradeTo(id: string): void {
    const m = useHud.getState().menu;
    if (m?.kind !== 'tower') return;
    if (upgrade(this.world, m.tower, id)) this.setMenu(null);
    this.pushHud(true);
  }

  buyAbility(ab: string): void {
    const m = useHud.getState().menu;
    if (m?.kind !== 'tower') return;
    buyAbility(this.world, m.tower, ab);
    this.pushHud(true);
  }

  sell(): void {
    const m = useHud.getState().menu;
    if (m?.kind !== 'tower') return;
    sell(this.world, m.tower);
    this.setMenu(null);
    useHud.setState({ info: null });
    this.pushHud(true);
  }

  previewRange(r: number | null): void {
    const m = useHud.getState().menu;
    if (!m || r === null) {
      this.view.previewRange = null;
      return;
    }
    const [x, y] = m.kind === 'build' ? this.world.level.spots[m.spot] : (() => {
      const t = this.world.towers.find((tt) => tt.id === m.tower)!;
      return [t.x, t.y];
    })();
    this.view.previewRange = { x, y, r };
  }

  startRally(): void {
    const m = useHud.getState().menu;
    if (m?.kind !== 'tower') return;
    this.setTargeting({ kind: 'rally', tower: m.tower });
    this.view.selectedTower = m.tower;
    useHud.setState({ menu: null, anchor: null });
  }

  setTargeting(t: Targeting): void {
    useHud.setState({ targeting: t });
    if (!t) this.view.aim = null;
    else if (t.kind === 'spell') this.view.aim = { radius: SPELLS[t.id].radius, color: t.id === 'starfall' ? '#ff9a3a' : '#7fb0ff', valid: true };
    else if (t.kind === 'power') {
      const u = this.world.units.find((x) => x.id === t.hero);
      this.view.aim = { radius: u?.hero?.def.power.radius ?? 80, color: '#f2c14e', valid: true };
    } else this.view.aim = { radius: 18, color: '#7fb0ff', valid: true };
  }

  castSpell(id: string): void {
    if (this.world.spells[id] > 0) return;
    const cur = useHud.getState().targeting;
    if (cur?.kind === 'spell' && cur.id === id) this.setTargeting(null);
    else {
      this.closeMenu();
      this.setTargeting({ kind: 'spell', id });
    }
  }

  heroPower(uid: number): void {
    const u = this.world.units.find((x) => x.id === uid);
    if (!u?.hero || u.dead || u.hero.powerCd > 0) return;
    const cur = useHud.getState().targeting;
    if (cur?.kind === 'power' && cur.hero === uid) this.setTargeting(null);
    else {
      this.closeMenu();
      this.setTargeting({ kind: 'power', hero: uid });
    }
  }

  selectHero(uid: number): void {
    this.view.selectedHero = uid;
    this.closeMenu();
    useHud.setState({ selectedHero: uid, info: { kind: 'hero', id: uid } });
  }

  callWave(): void {
    if (callWave(this.world)) this.pushHud(true);
  }

  togglePause(): void {
    this.paused = !this.paused;
    this.pushHud();
  }

  setPaused(p: boolean): void {
    this.paused = p;
    this.pushHud();
  }

  toggleSpeed(): void {
    this.speed = this.speed === 1 ? 2 : 1;
    this.pushHud();
  }

  cancel(): void {
    if (useHud.getState().targeting) this.setTargeting(null);
    else this.closeMenu();
  }

  // ------------------------------------------------------------ pointer

  pointerMove(cssX: number, cssY: number): void {
    const p = this.renderer.toWorld(cssX, cssY);
    const w = this.world;
    this.view.mouse = { x: p.x, y: p.y, inside: p.x >= 0 && p.y >= 0 && p.x <= 1280 && p.y <= 720 };
    const t = useHud.getState().targeting;
    if (t && this.view.aim) {
      if (t.kind === 'spell' && t.id === 'levy') this.view.aim.valid = !!snapToRoad(w, p.x, p.y);
      else if (t.kind === 'rally') {
        const tw = w.towers.find((x) => x.id === t.tower);
        this.view.aim.valid = !!tw && Math.hypot(p.x - tw.x, p.y - tw.y) <= tw.def.range && !!snapToRoad(w, p.x, p.y, 90);
      } else this.view.aim.valid = true;
    }
    this.view.hoverSpot = w.level.spots.findIndex(([x, y], i) => !w.spots[i] && ((p.x - x) / 34) ** 2 + ((p.y - y) / 18) ** 2 <= 1);
    this.view.hoverEnemy = this.enemyAt(p.x, p.y)?.id ?? 0;
    const badge = waveBadges(w).find((b) => Math.hypot(b.x - p.x, b.y - 26 - p.y) < 24);
    this.view.hoverWave = !!badge && (w.waveIndex === 0 || w.nextWaveT !== null);
    const wh = this.view.hoverWave && badge ? this.renderer.toCss(badge.x, badge.y - 26) : null;
    const cur = useHud.getState().waveHover;
    if ((wh === null) !== (cur === null) || (wh && cur && (wh.x !== cur.x || wh.y !== cur.y))) useHud.setState({ waveHover: wh });
    this.canvas.style.cursor = this.view.hoverWave || this.view.hoverSpot >= 0 || this.towerAt(p.x, p.y) || this.heroAt(p.x, p.y) || t ? 'pointer' : 'default';
  }

  private enemyAt(x: number, y: number) {
    let best: World['enemies'][number] | undefined;
    let bd = Infinity;
    for (const e of this.world.enemies) {
      if (e.dead || e.leaked) continue;
      const r = e.def.radius * (e.def.scale ?? 1) + 6;
      const d = Math.hypot(e.x - x, bodyY(e) - y);
      if (d < r && d < bd) {
        bd = d;
        best = e;
      }
    }
    return best;
  }

  private towerAt(x: number, y: number) {
    return this.world.towers.find((t) => Math.abs(t.x - x) < 32 && y > t.y - 84 && y < t.y + 14);
  }

  private heroAt(x: number, y: number) {
    return this.world.heroes.map((id) => this.world.units.find((u) => u.id === id)!).find((u) => u && !u.dead && Math.hypot(u.x - x, u.y - 16 - y) < 22);
  }

  pointerDown(cssX: number, cssY: number): void {
    const w = this.world;
    const p = this.renderer.toWorld(cssX, cssY);
    if (p.x < 0 || p.y < 0 || p.x > 1280 || p.y > 720) return;
    const t = useHud.getState().targeting;
    if (t) {
      let ok = false;
      if (t.kind === 'spell') ok = castSpell(w, t.id, p.x, p.y);
      else if (t.kind === 'power') ok = castHeroPower(w, t.hero, p.x, p.y);
      else if (t.kind === 'rally') {
        const tw = w.towers.find((x) => x.id === t.tower);
        const road = snapToRoad(w, p.x, p.y, 90);
        ok = !!tw && !!road && Math.hypot(p.x - tw.x, p.y - tw.y) <= tw.def.range && setRally(w, t.tower, p.x, p.y);
      }
      if (ok) {
        this.setTargeting(null);
        this.view.selectedTower = 0;
      } else play('click', 0.4);
      this.pushHud(true);
      return;
    }
    const badge = waveBadges(w).find((b) => Math.hypot(b.x - p.x, b.y - 26 - p.y) < 24);
    if (badge && (w.waveIndex === 0 || w.nextWaveT !== null)) {
      this.callWave();
      return;
    }
    const hero = this.heroAt(p.x, p.y);
    if (hero) {
      this.selectHero(hero.id);
      play('click', 0.5);
      return;
    }
    const tower = this.towerAt(p.x, p.y);
    if (tower) {
      play('click', 0.5);
      this.setMenu({ kind: 'tower', tower: tower.id });
      return;
    }
    const spot = w.level.spots.findIndex(([x, y], i) => !w.spots[i] && ((p.x - x) / 36) ** 2 + ((p.y - y) / 20) ** 2 <= 1);
    if (spot >= 0) {
      play('click', 0.5);
      this.setMenu({ kind: 'build', spot });
      return;
    }
    const enemy = this.enemyAt(p.x, p.y);
    if (enemy) {
      this.setMenu(null);
      useHud.setState({ info: { kind: 'enemy', id: enemy.id } });
      return;
    }
    // Empty ground: move the selected hero, or just close menus.
    const hs = useHud.getState();
    if (hs.menu) {
      this.closeMenu();
      return;
    }
    const heroUid = this.view.selectedHero;
    const hu = w.units.find((u) => u.id === heroUid);
    if (hu && !hu.dead) {
      moveHero(w, heroUid, p.x, p.y);
      play('rally', 0.6);
    }
    useHud.setState({ info: null });
  }

  // helpers for the UI
  canAfford(cost: number): boolean {
    return this.world.gold >= cost;
  }
  abilityCost(ab: string): number | null {
    const m = useHud.getState().menu;
    return m?.kind === 'tower' ? abilityCost(this.world, m.tower, ab) : null;
  }
  upgradesFor(towerId: number) {
    const t = this.world.towers.find((x) => x.id === towerId);
    return t ? upgradesFrom(t.def.id, this.world.level.maxTier) : [];
  }
  baseCost(f: Family): number {
    return baseTower(f).cost;
  }
}
