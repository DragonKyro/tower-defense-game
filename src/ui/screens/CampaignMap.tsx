// The realm map: a painted parchment-and-sea map of Lanternmere with a flag
// per level (stars earned, locked/unlocked) and the hero party picker.

import { useEffect, useRef, useState } from 'react';
import { HEROES, HERO_IDS, HERO_MAX_LEVEL, heroLevel } from '@/game/data/heroes';
import { sampleClosed, type Pt } from '@/game/path';
import { prand } from '@/render/art/kit';
import { drawSprite, hasSprite } from '@/render/sprites';
import { ACTS, LEVELS, LEVEL_BY_ID } from '@/levels';
import { play } from '@/audio/sfx';
import { playMusic } from '@/audio/music';
import { go, openLevel } from '@/store/flow';
import { heroUnlocked, heroXp, isUnlocked, setParty, totalStars, useSave } from '@/store/saveStore';
import { CloudChip, SettingsModal } from '@/ui/shared/Settings';
import { SpriteIcon } from '@/ui/shared/SpriteIcon';
import '@/render/art';

const MW = 1280;
const MH = 720;

function blob(ctx: CanvasRenderingContext2D, pts: Pt[]): Path2D {
  const s = sampleClosed(pts, 8);
  const p = new Path2D();
  p.moveTo(s[0][0], s[0][1]);
  for (const q of s) p.lineTo(q[0], q[1]);
  p.closePath();
  void ctx;
  return p;
}

function paintMap(cv: HTMLCanvasElement): void {
  const res = 1.5;
  cv.width = MW * res;
  cv.height = MH * res;
  const ctx = cv.getContext('2d')!;
  ctx.scale(res, res);
  const rnd = prand(4242);
  // Sea.
  const sea = ctx.createLinearGradient(0, 0, 0, MH);
  sea.addColorStop(0, '#2f6f9a');
  sea.addColorStop(1, '#245878');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, MW, MH);
  ctx.strokeStyle = 'rgba(200,235,255,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 120; i++) {
    const x = rnd() * MW;
    const y = rnd() * MH;
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.quadraticCurveTo(x, y - 4, x + 8, y);
    ctx.stroke();
  }
  // Land.
  const land: Pt[] = [
    [70, 160], [170, 70], [360, 60], [560, 90], [760, 50], [980, 70], [1170, 110], [1240, 260], [1220, 470], [1150, 640], [940, 680],
    [700, 650], [500, 690], [300, 660], [120, 600], [50, 420],
  ];
  const lp = blob(ctx, land);
  ctx.save();
  ctx.translate(0, 8);
  ctx.fillStyle = 'rgba(120,200,230,0.45)';
  ctx.lineWidth = 26;
  ctx.strokeStyle = 'rgba(140,210,235,0.35)';
  ctx.stroke(lp);
  ctx.restore();
  ctx.fillStyle = '#e9d6a4';
  ctx.fill(lp);
  ctx.save();
  ctx.clip(lp);
  // Regions.
  const region = (pts: Pt[], col: string, alpha = 0.85) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = col;
    ctx.fill(blob(ctx, pts));
    ctx.globalAlpha = 1;
  };
  region([[0, 100], [300, 40], [520, 120], [560, 320], [440, 470], [220, 520], [0, 480]], '#8fbf55');
  region([[340, 420], [600, 360], [800, 420], [820, 620], [560, 720], [300, 700]], '#5f8f6a');
  region([[620, 0], [1000, 0], [1080, 160], [960, 300], [700, 300], [560, 180]], '#e8eef4');
  region([[760, 330], [1000, 300], [1060, 470], [940, 640], [780, 600]], '#6a5048');
  region([[1040, 120], [1280, 80], [1280, 720], [1040, 720], [980, 480]], '#4a3f66');
  // Texture flecks.
  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle = `rgba(60,40,20,${0.04 + rnd() * 0.05})`;
    ctx.fillRect(rnd() * MW, rnd() * MH, 1.5, 1.5);
  }
  // Mountains (north-east).
  for (let i = 0; i < 16; i++) {
    const x = 640 + rnd() * 420;
    const y = 60 + rnd() * 220;
    const s = 22 + rnd() * 26;
    ctx.fillStyle = '#8f9bb0';
    ctx.strokeStyle = '#2b1a12';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - s, y + s * 0.6);
    ctx.lineTo(x, y - s * 0.8);
    ctx.lineTo(x + s, y + s * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.35, y - s * 0.25);
    ctx.lineTo(x, y - s * 0.8);
    ctx.lineTo(x + s * 0.35, y - s * 0.25);
    ctx.lineTo(x + s * 0.1, y - s * 0.12);
    ctx.lineTo(x - s * 0.12, y - s * 0.3);
    ctx.closePath();
    ctx.fill();
  }
  // Volcano.
  ctx.fillStyle = '#3a2a26';
  ctx.beginPath();
  ctx.moveTo(840, 520);
  ctx.lineTo(910, 400);
  ctx.lineTo(940, 400);
  ctx.lineTo(1010, 520);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff7a2a';
  ctx.beginPath();
  ctx.ellipse(925, 402, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ff9a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(920, 405);
  ctx.quadraticCurveTo(905, 450, 880, 515);
  ctx.stroke();
  // Trees and marsh decor via sprites when available.
  const sprite = (k: string, x: number, y: number, s: number, v: number) => {
    if (hasSprite(k)) drawSprite(ctx, k, x, y, { scale: s, variant: v });
  };
  for (let i = 0; i < 40; i++) sprite(rnd() < 0.6 ? 'decor:oak' : 'decor:pine', 40 + rnd() * 480, 80 + rnd() * 400, 0.42, i);
  for (let i = 0; i < 14; i++) sprite('decor:reeds', 380 + rnd() * 400, 450 + rnd() * 220, 0.7, i);
  for (let i = 0; i < 10; i++) sprite('decor:snowpine', 600 + rnd() * 400, 80 + rnd() * 220, 0.4, i);
  for (let i = 0; i < 10; i++) sprite('decor:deadtree', 1060 + rnd() * 200, 180 + rnd() * 480, 0.42, i);
  for (let i = 0; i < 6; i++) sprite('decor:crystal', 1080 + rnd() * 180, 250 + rnd() * 400, 0.5, i);
  // River.
  ctx.strokeStyle = '#5aa8d8';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(520, 70);
  ctx.bezierCurveTo(480, 220, 600, 330, 520, 470);
  ctx.bezierCurveTo(470, 560, 520, 640, 480, 700);
  ctx.stroke();
  ctx.restore();
  // Coastline ink.
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 3;
  ctx.stroke(lp);
  // Region names.
  ctx.font = 'italic 700 22px Georgia, "Palatino Linotype", serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(60,36,18,0.55)';
  ctx.fillText('The Westvale', 230, 140);
  ctx.fillText('The Drowned Fen', 600, 690);
  ctx.fillText('The Frostpine Range', 850, 46);
  ctx.fillStyle = 'rgba(255,220,170,0.6)';
  ctx.fillText('Emberforge', 930, 560);
  ctx.fillStyle = 'rgba(220,200,255,0.6)';
  ctx.fillText('The Hollow Wood', 1150, 110);
  // Compass.
  ctx.save();
  ctx.translate(130, 640);
  ctx.strokeStyle = '#5a3a22';
  ctx.fillStyle = '#f2c14e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.lineTo(7, 0);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function CampaignMap() {
  const cv = useRef<HTMLCanvasElement>(null);
  const doc = useSave((s) => s.doc);
  const [settings, setSettings] = useState(false);
  useEffect(() => {
    if (cv.current) paintMap(cv.current);
    playMusic('title');
  }, []);
  const party = doc.party;
  const toggleHero = (id: string) => {
    play('click', 0.6);
    if (party.includes(id)) {
      if (party.length > 1) setParty(party.filter((x) => x !== id));
    } else setParty(party.length >= 2 ? [party[1], id] : [...party, id]);
  };
  const nodes = LEVELS.map((l) => ({ l, open: isUnlocked(doc, l.id), rec: doc.levels[l.id] }));
  const nextUp = nodes.find((n) => n.open && !n.rec?.wins)?.l.id;

  return (
    <div className="campaign">
      <div className="map-frame">
        <canvas ref={cv} className="map-canvas" />
        <svg className="map-trail" viewBox={`0 0 ${MW} ${MH}`} preserveAspectRatio="none">
          {nodes.slice(1).map(({ l, open }, i) => {
            const a = nodes[i].l.map;
            return (
              <line
                key={l.id}
                x1={a[0] * MW}
                y1={a[1] * MH}
                x2={l.map[0] * MW}
                y2={l.map[1] * MH}
                className={open ? 'trail open' : 'trail'}
              />
            );
          })}
        </svg>
        {nodes.map(({ l, open, rec }) => {
          const boss = l.waves.some((w) => w.groups.some((g) => ['grubnak', 'murk', 'pyrrhax', 'morvane'].includes(g.enemy)));
          return (
            <button
              key={l.id}
              className={`map-node ${open ? 'open' : 'locked'} ${rec?.wins ? 'won' : ''} ${nextUp === l.id ? 'next' : ''} ${boss ? 'boss' : ''}`}
              style={{ left: `${l.map[0] * 100}%`, top: `${l.map[1] * 100}%` }}
              disabled={!open}
              onClick={() => {
                play('click');
                openLevel(l.id);
              }}
              title={open ? `${l.index}. ${l.name}` : 'Locked'}
            >
              <span className="flag">
                <b>{boss ? '☠' : l.index}</b>
              </span>
              <span className="stars">
                {[1, 2, 3].map((s) => (
                  <i key={s} className={(rec?.stars ?? 0) >= s ? 'on' : ''}>
                    ★
                  </i>
                ))}
              </span>
              <span className="node-name">{open ? l.name : '???'}</span>
            </button>
          );
        })}
      </div>

      <div className="campaign-side panel">
        <div className="side-head">
          <button className="btn small" onClick={() => go('title')}>
            ◂ Title
          </button>
          <span className="star-total">★ {totalStars(doc)} / {LEVELS.length * 3}</span>
          <button className="btn small" onClick={() => setSettings(true)}>
            ⚙
          </button>
        </div>
        <h3>Your heroes</h3>
        <p className="muted">Pick up to two to take into battle. Heroes keep their experience between levels.</p>
        <div className="hero-pick">
          {HERO_IDS.map((id) => {
            const h = HEROES[id];
            const ok = heroUnlocked(doc, id);
            const lvl = heroLevel(heroXp(doc, id));
            return (
              <button key={id} className={`hero-opt ${party.includes(id) ? 'in' : ''} ${ok ? '' : 'locked'}`} disabled={!ok} onClick={() => toggleHero(id)}>
                <SpriteIcon sprite={`portrait:${id}`} size={64} grey={!ok} fallback={h.name[0]} />
                <div>
                  <b>{ok ? h.name : '???'}</b>
                  <small>{ok ? `${h.title} · level ${lvl}${lvl >= HERO_MAX_LEVEL ? ' (max)' : ''}` : `Joins after ${LEVEL_BY_ID[h.unlockAfter]?.name ?? 'later'}`}</small>
                </div>
              </button>
            );
          })}
        </div>
        <h3>Acts</h3>
        <ul className="acts">
          {ACTS.map((a) => {
            const done = a.levels.filter((id) => doc.levels[id]?.wins).length;
            return (
              <li key={a.id}>
                <b>{a.name}</b> <small>{done}/{a.levels.length}</small>
              </li>
            );
          })}
        </ul>
        <div className="side-foot">
          <CloudChip />
        </div>
      </div>
      {settings && <SettingsModal onClose={() => setSettings(false)} />}
    </div>
  );
}
