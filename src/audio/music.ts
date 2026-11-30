// Procedural music: one looping 16-bar piece per track, scheduled ahead with
// WebAudio. Each track has its own key, mode, tempo, chords and groove; the
// melody is built from a seeded motif so it repeats like a real tune.

import { usePrefs } from '@/store/prefsStore';
import { audio, masterBus } from './sfx';

export type Track = 'title' | 'act1' | 'act2' | 'act3' | 'finale' | 'boss';

interface Style {
  bpm: number;
  root: number; // midi
  mode: number[];
  chords: number[]; // scale degrees, one per 2 bars (8 entries = 16 bars)
  lead: OscillatorType;
  drums: 'march' | 'shuffle' | 'soft' | 'war';
  seed: number;
}

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const DORIAN = [0, 2, 3, 5, 7, 9, 10];

const STYLES: Record<Track, Style> = {
  title: { bpm: 96, root: 62, mode: MAJOR, chords: [0, 4, 5, 3, 0, 4, 3, 4], lead: 'triangle', drums: 'soft', seed: 7 },
  act1: { bpm: 118, root: 60, mode: MAJOR, chords: [0, 3, 4, 0, 5, 3, 4, 4], lead: 'square', drums: 'march', seed: 11 },
  act2: { bpm: 100, root: 57, mode: DORIAN, chords: [0, 3, 0, 6, 0, 3, 4, 4], lead: 'triangle', drums: 'shuffle', seed: 23 },
  act3: { bpm: 126, root: 55, mode: MINOR, chords: [0, 5, 2, 6, 0, 5, 6, 4], lead: 'sawtooth', drums: 'war', seed: 31 },
  finale: { bpm: 112, root: 50, mode: MINOR, chords: [0, 5, 3, 4, 0, 5, 6, 4], lead: 'sawtooth', drums: 'war', seed: 41 },
  boss: { bpm: 138, root: 52, mode: MINOR, chords: [0, 0, 5, 5, 3, 3, 4, 4], lead: 'square', drums: 'war', seed: 53 },
};

const freq = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

let bus: GainNode | null = null;
let current: Track | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let nextTime = 0;
let step = 0;
let notes: (number | null)[] = [];

function rng(seed: number) {
  let s = seed * 2654435761;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** 16 bars of eighth notes: motif A (2 bars), variation, B, A-cadence. */
function compose(st: Style): (number | null)[] {
  const r = rng(st.seed);
  const motif: (number | null)[] = [];
  for (let i = 0; i < 16; i++) motif.push(r() < 0.22 ? null : Math.floor(r() * 5) + (i % 4 === 0 ? 0 : Math.floor(r() * 3) - 1));
  const out: (number | null)[] = [];
  for (let bar2 = 0; bar2 < 8; bar2++) {
    const chord = st.chords[bar2];
    const varied = bar2 % 4 === 1 || bar2 % 4 === 3;
    for (let i = 0; i < 16; i++) {
      let n = motif[i];
      if (n !== null && varied && i >= 8) n += r() < 0.5 ? 1 : -1;
      if (bar2 === 7 && i >= 12) n = i === 12 ? 2 : i === 14 ? 0 : null;
      out.push(n === null ? null : chord + n);
    }
  }
  return out;
}

function noteOf(st: Style, degree: number, octave = 0): number {
  const len = st.mode.length;
  const o = Math.floor(degree / len);
  const d = ((degree % len) + len) % len;
  return st.root + st.mode[d] + 12 * (o + octave);
}

function voice(type: OscillatorType, f: number, t: number, dur: number, vol: number, detune = 0, lp = 0): void {
  const c = audio()!;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.value = f;
  o.detune.value = detune;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.setValueAtTime(vol, t + dur * 0.6);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node: AudioNode = o;
  if (lp) {
    const f2 = c.createBiquadFilter();
    f2.type = 'lowpass';
    f2.frequency.value = lp;
    o.connect(f2);
    node = f2;
  }
  node.connect(g).connect(bus!);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function drum(kind: 'kick' | 'snare' | 'hat', t: number, vol: number): void {
  const c = audio()!;
  if (kind === 'kick') {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g).connect(bus!);
    o.start(t);
    o.stop(t + 0.25);
    return;
  }
  const len = kind === 'snare' ? 0.12 : 0.04;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = kind === 'snare' ? 'bandpass' : 'highpass';
  f.frequency.value = kind === 'snare' ? 1800 : 7000;
  const g = c.createGain();
  g.gain.value = vol;
  s.connect(f).connect(g).connect(bus!);
  s.start(t);
}

function schedule(): void {
  const c = audio();
  if (!c || !current) return;
  const st = STYLES[current];
  const eighth = 60 / st.bpm / 2;
  while (nextTime < c.currentTime + 0.4) {
    const i = step % notes.length;
    const bar2 = Math.floor(i / 16);
    const inBar = i % 8;
    const chord = st.chords[bar2];
    const n = notes[i];
    if (n !== null) voice(st.lead, freq(noteOf(st, n, 1)), nextTime, eighth * 0.9, st.lead === 'sawtooth' ? 0.035 : 0.05, 4, st.lead === 'sawtooth' ? 2200 : 0);
    if (inBar === 0 || inBar === 4) voice('triangle', freq(noteOf(st, chord, -1)), nextTime, eighth * 3.6, 0.12);
    if (i % 16 === 0) for (const k of [0, 2, 4]) voice('sawtooth', freq(noteOf(st, chord + k, 0)), nextTime, eighth * 15.5, 0.018, (k - 2) * 6, 1200);
    const dv = st.drums === 'soft' ? 0.5 : 1;
    if (st.drums === 'march') {
      if (inBar % 4 === 0) drum('kick', nextTime, 0.35);
      if (inBar === 2 || inBar === 6) drum('snare', nextTime, 0.12);
      drum('hat', nextTime, 0.03);
    } else if (st.drums === 'shuffle') {
      if (inBar === 0 || inBar === 5) drum('kick', nextTime, 0.3);
      if (inBar === 4) drum('snare', nextTime, 0.1);
      if (inBar % 2 === 0) drum('hat', nextTime, 0.03);
    } else if (st.drums === 'war') {
      if (inBar % 2 === 0) drum('kick', nextTime, 0.33);
      if (inBar === 4) drum('snare', nextTime, 0.14);
      if (inBar === 7) drum('snare', nextTime, 0.07);
      drum('hat', nextTime, 0.025);
    } else if (inBar === 0) drum('kick', nextTime, 0.2 * dv);
    nextTime += eighth;
    step++;
  }
}

export function playMusic(track: Track): void {
  const c = audio();
  if (!c) return;
  if (!bus) {
    bus = c.createGain();
    bus.gain.value = usePrefs.getState().music * 0.5;
    bus.connect(masterBus()!);
    usePrefs.subscribe((p) => {
      if (bus) bus.gain.setTargetAtTime(p.music * 0.5, c.currentTime, 0.1);
    });
  }
  if (current === track) return;
  current = track;
  notes = compose(STYLES[track]);
  step = 0;
  nextTime = c.currentTime + 0.1;
  if (!timer) timer = setInterval(schedule, 120);
}

export function stopMusic(): void {
  current = null;
  if (timer) clearInterval(timer);
  timer = null;
}

export function trackForLevel(index: number, boss: boolean): Track {
  if (boss) return 'boss';
  if (index <= 3) return 'act1';
  if (index <= 6) return 'act2';
  if (index <= 9) return 'act3';
  return 'finale';
}
