// Synthesized sound effects (WebAudio). No audio files. The context is
// created on the first user gesture; every name maps to a tiny recipe.

import { usePrefs } from '@/store/prefsStore';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfxBus: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
const last = new Map<string, number>();
let voices = 0;

export function audio(): AudioContext | null {
  if (ctx) return ctx;
  try {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = usePrefs.getState().sfx * 0.6;
    sfxBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    usePrefs.subscribe((p) => {
      if (sfxBus) sfxBus.gain.value = p.sfx * 0.6;
    });
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      if (document.hidden) void ctx.suspend();
      else void ctx.resume();
    });
  } catch {
    ctx = null;
  }
  return ctx;
}

export const masterBus = () => master;

interface Tone {
  type?: OscillatorType;
  f0: number;
  f1?: number;
  dur: number;
  vol?: number;
  at?: number;
  attack?: number;
}

function tone(t: Tone): void {
  if (!ctx || !sfxBus) return;
  const now = ctx.currentTime + (t.at ?? 0);
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = t.type ?? 'sine';
  o.frequency.setValueAtTime(t.f0, now);
  if (t.f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, t.f1), now + t.dur);
  const v = t.vol ?? 0.2;
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(v, now + (t.attack ?? 0.005));
  g.gain.exponentialRampToValueAtTime(0.0001, now + t.dur);
  o.connect(g).connect(sfxBus);
  o.start(now);
  o.stop(now + t.dur + 0.05);
  voices++;
  o.onended = () => voices--;
}

interface Noise {
  dur: number;
  vol?: number;
  type?: BiquadFilterType;
  f0: number;
  f1?: number;
  q?: number;
  at?: number;
}

function noise(n: Noise): void {
  if (!ctx || !sfxBus || !noiseBuf) return;
  const now = ctx.currentTime + (n.at ?? 0);
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  s.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = ctx.createBiquadFilter();
  f.type = n.type ?? 'bandpass';
  f.frequency.setValueAtTime(n.f0, now);
  if (n.f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, n.f1), now + n.dur);
  f.Q.value = n.q ?? 1;
  const g = ctx.createGain();
  g.gain.setValueAtTime(n.vol ?? 0.3, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + n.dur);
  s.connect(f).connect(g).connect(sfxBus);
  s.start(now, Math.random() * 0.5);
  s.stop(now + n.dur + 0.05);
  voices++;
  s.onended = () => voices--;
}

const r = (a: number, b: number) => a + Math.random() * (b - a);

const RECIPES: Record<string, (v: number) => void> = {
  bow: (v) => {
    noise({ dur: 0.12, vol: 0.25 * v, type: 'bandpass', f0: 2400, f1: 900, q: 2 });
    tone({ type: 'triangle', f0: r(420, 480), f1: 220, dur: 0.08, vol: 0.08 * v });
  },
  volley: (v) => {
    for (let i = 0; i < 5; i++) noise({ dur: 0.14, vol: 0.14 * v, f0: 2600, f1: 800, q: 2, at: i * 0.05 });
  },
  ballista: (v) => {
    tone({ type: 'sawtooth', f0: 160, f1: 60, dur: 0.18, vol: 0.12 * v });
    noise({ dur: 0.16, vol: 0.25 * v, f0: 1400, f1: 400, q: 1.5 });
  },
  deadeye: (v) => {
    noise({ dur: 0.2, vol: 0.3 * v, f0: 4000, f1: 800, q: 3 });
    tone({ type: 'square', f0: 900, f1: 1800, dur: 0.12, vol: 0.05 * v });
  },
  zap: (v) => {
    tone({ type: 'sine', f0: r(700, 820), f1: 1600, dur: 0.18, vol: 0.12 * v });
    tone({ type: 'triangle', f0: 1200, f1: 2400, dur: 0.12, vol: 0.05 * v, at: 0.03 });
  },
  cannon: (v) => {
    tone({ type: 'sine', f0: 140, f1: 40, dur: 0.35, vol: 0.4 * v });
    noise({ dur: 0.3, vol: 0.3 * v, type: 'lowpass', f0: 1200, f1: 200 });
  },
  boom: (v) => {
    tone({ type: 'sine', f0: 90, f1: 30, dur: 0.5, vol: 0.45 * v });
    noise({ dur: 0.45, vol: 0.35 * v, type: 'lowpass', f0: 1800, f1: 120 });
  },
  starfall: (v) => {
    noise({ dur: 0.6, vol: 0.35 * v, type: 'lowpass', f0: 2400, f1: 100 });
    tone({ type: 'sine', f0: 120, f1: 30, dur: 0.6, vol: 0.4 * v });
  },
  thunder: (v) => {
    noise({ dur: 0.25, vol: 0.4 * v, type: 'highpass', f0: 3000, f1: 800 });
    tone({ type: 'square', f0: 60, f1: 40, dur: 0.2, vol: 0.08 * v });
  },
  flame: (v) => noise({ dur: 0.3, vol: 0.18 * v, type: 'bandpass', f0: 600, f1: 300, q: 0.6 }),
  fire: (v) => {
    noise({ dur: 0.6, vol: 0.3 * v, type: 'bandpass', f0: 500, f1: 200, q: 0.5 });
    tone({ type: 'sawtooth', f0: 110, f1: 70, dur: 0.4, vol: 0.06 * v });
  },
  splat: (v) => noise({ dur: 0.2, vol: 0.3 * v, type: 'lowpass', f0: 900, f1: 150 }),
  clang: (v) => {
    tone({ type: 'square', f0: r(900, 1300), f1: 500, dur: 0.07, vol: 0.05 * v });
    noise({ dur: 0.06, vol: 0.12 * v, type: 'highpass', f0: 2500 });
  },
  death: (v) => tone({ type: 'triangle', f0: r(500, 640), f1: 160, dur: 0.2, vol: 0.08 * v }),
  bigdeath: (v) => {
    tone({ type: 'sawtooth', f0: 200, f1: 50, dur: 0.6, vol: 0.12 * v });
    noise({ dur: 0.5, vol: 0.2 * v, type: 'lowpass', f0: 800, f1: 100 });
  },
  leak: (v) => {
    tone({ type: 'square', f0: 330, dur: 0.15, vol: 0.08 * v });
    tone({ type: 'square', f0: 220, dur: 0.25, vol: 0.08 * v, at: 0.13 });
  },
  build: (v) => {
    for (let i = 0; i < 3; i++) noise({ dur: 0.08, vol: 0.2 * v, type: 'bandpass', f0: 700 + i * 150, q: 3, at: i * 0.09 });
    tone({ type: 'triangle', f0: 523, dur: 0.15, vol: 0.08 * v, at: 0.28 });
    tone({ type: 'triangle', f0: 784, dur: 0.25, vol: 0.08 * v, at: 0.36 });
  },
  upgrade: (v) => {
    [523, 659, 784, 1046].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.16, vol: 0.08 * v, at: i * 0.06 }));
  },
  sell: (v) => {
    tone({ type: 'sine', f0: 1318, dur: 0.08, vol: 0.08 * v });
    tone({ type: 'sine', f0: 1046, dur: 0.12, vol: 0.08 * v, at: 0.07 });
  },
  coin: (v) => tone({ type: 'sine', f0: 1568, f1: 2093, dur: 0.08, vol: 0.05 * v }),
  rally: (v) => tone({ type: 'triangle', f0: 660, f1: 880, dur: 0.12, vol: 0.07 * v }),
  horn: (v) => {
    tone({ type: 'sawtooth', f0: 220, dur: 0.5, vol: 0.08 * v, attack: 0.05 });
    tone({ type: 'sawtooth', f0: 330, dur: 0.45, vol: 0.06 * v, attack: 0.05, at: 0.12 });
  },
  wavehorn: (v) => {
    tone({ type: 'sawtooth', f0: 147, dur: 0.9, vol: 0.1 * v, attack: 0.08 });
    tone({ type: 'sawtooth', f0: 220, dur: 0.7, vol: 0.07 * v, attack: 0.08, at: 0.25 });
  },
  cast: (v) => [523, 784, 1046].forEach((f, i) => tone({ type: 'sine', f0: f, dur: 0.18, vol: 0.07 * v, at: i * 0.05 })),
  shield: (v) => tone({ type: 'sine', f0: 400, f1: 900, dur: 0.3, vol: 0.08 * v }),
  slam: (v) => {
    tone({ type: 'sine', f0: 110, f1: 40, dur: 0.3, vol: 0.35 * v });
    noise({ dur: 0.2, vol: 0.25 * v, type: 'lowpass', f0: 900, f1: 150 });
  },
  charge: (v) => noise({ dur: 0.3, vol: 0.2 * v, type: 'bandpass', f0: 300, f1: 900, q: 0.8 }),
  hex: (v) => {
    tone({ type: 'sawtooth', f0: 300, f1: 120, dur: 0.4, vol: 0.06 * v });
    tone({ type: 'sine', f0: 900, f1: 300, dur: 0.4, vol: 0.05 * v });
  },
  summon: (v) => tone({ type: 'sawtooth', f0: 110, f1: 220, dur: 0.4, vol: 0.06 * v }),
  vines: (v) => noise({ dur: 0.35, vol: 0.18 * v, type: 'bandpass', f0: 400, f1: 1200, q: 1 }),
  blizzard: (v) => noise({ dur: 0.8, vol: 0.2 * v, type: 'highpass', f0: 1500, f1: 3000 }),
  flare: (v) => tone({ type: 'sine', f0: 600, f1: 1800, dur: 0.35, vol: 0.1 * v }),
  unmake: (v) => {
    tone({ type: 'sine', f0: 1200, f1: 80, dur: 0.4, vol: 0.12 * v });
    noise({ dur: 0.2, vol: 0.15 * v, type: 'highpass', f0: 3000 });
  },
  hawk: (v) => tone({ type: 'triangle', f0: 2200, f1: 1400, dur: 0.3, vol: 0.08 * v }),
  levelup: (v) => [659, 784, 988, 1318].forEach((f, i) => tone({ type: 'square', f0: f, dur: 0.12, vol: 0.05 * v, at: i * 0.07 })),
  herodown: (v) => [440, 370, 294].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.25, vol: 0.08 * v, at: i * 0.15 })),
  respawn: (v) => [392, 523, 659].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.2, vol: 0.07 * v, at: i * 0.08 })),
  click: (v) => tone({ type: 'sine', f0: 880, dur: 0.04, vol: 0.06 * v }),
  victory: (v) => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.3, vol: 0.09 * v, at: i * 0.14 })),
  defeat: (v) => [392, 349, 311, 262].forEach((f, i) => tone({ type: 'triangle', f0: f, dur: 0.4, vol: 0.09 * v, at: i * 0.25 })),
};

/** Play a named effect (throttled so busy maps don't turn into noise). */
export function play(name: string, vol = 1): void {
  const c = audio();
  if (!c || c.state !== 'running') {
    if (c && c.state === 'suspended') void c.resume();
    return;
  }
  const fn = RECIPES[name];
  if (!fn) return;
  const now = c.currentTime;
  const minGap = name === 'clang' || name === 'bow' || name === 'death' || name === 'zap' ? 0.06 : 0.03;
  if ((last.get(name) ?? -1) > now - minGap) return;
  if (voices > 40) return;
  last.set(name, now);
  fn(vol);
}
