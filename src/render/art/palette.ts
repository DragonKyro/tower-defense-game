// Shared palette. Warm storybook colours: saturated, slightly warm shadows,
// creamy highlights. Painters may invent colours, but reach for these first
// so the whole game reads as one set.

export const INK = '#2b1a12'; // outline: dark warm brown, never pure black
export const INK_SOFT = '#4a2f20';

export const C = {
  // skin
  skin: '#f2c69b',
  skinShade: '#d39a6f',
  goblin: '#8fc04a',
  goblinShade: '#5f8d2c',
  orc: '#6f9a4a',
  orcShade: '#4b6e31',
  troll: '#7fa37a',
  trollShade: '#567a54',
  // cloth
  red: '#d2453b',
  redShade: '#9c2b27',
  blue: '#3f74c9',
  blueShade: '#2a4f93',
  navy: '#283a6b',
  green: '#4f9a45',
  greenShade: '#356e30',
  purple: '#7d4fb8',
  purpleShade: '#56338a',
  cream: '#f4e6c4',
  creamShade: '#d5bf91',
  brown: '#8a5a34',
  brownShade: '#5e3b21',
  leather: '#a0683a',
  leatherShade: '#71461f',
  // metal
  steel: '#c9d3df',
  steelShade: '#8a97a9',
  steelLight: '#f3f7fb',
  iron: '#6b6f7a',
  ironShade: '#464953',
  gold: '#f2c14e',
  goldShade: '#c38a24',
  goldLight: '#fff0b8',
  bronze: '#c98545',
  bronzeShade: '#8f5926',
  // stone & wood
  stone: '#b9b2a4',
  stoneShade: '#857e72',
  stoneLight: '#ded8cb',
  stoneDark: '#5f5a52',
  wood: '#a66e3c',
  woodShade: '#734823',
  woodLight: '#cf9a62',
  roofRed: '#c8473a',
  roofRedShade: '#8e2f27',
  roofBlue: '#4a73b8',
  roofBlueShade: '#2f4e86',
  thatch: '#d9b25a',
  thatchShade: '#a7832f',
  // nature
  grass: '#86b94a',
  grassShade: '#5f9135',
  grassLight: '#b3d86a',
  leaf: '#4f9a3a',
  leafShade: '#2f6b2a',
  leafLight: '#8cc955',
  dirt: '#d8b27a',
  dirtShade: '#b08654',
  dirtLight: '#ecd3a0',
  water: '#4aa3d8',
  waterShade: '#2f78b0',
  waterLight: '#a9e1f5',
  snow: '#eef5fb',
  snowShade: '#b8cde0',
  lava: '#ff7a2a',
  lavaLight: '#ffd36a',
  // magic
  arcane: '#9a6cff',
  arcaneLight: '#e2d4ff',
  frost: '#8fdcff',
  frostLight: '#e8fbff',
  necro: '#7ee08a',
  necroDark: '#2f5d3c',
  fire: '#ff8a2a',
  fireLight: '#ffe08a',
  gloom: '#3a2a55',
  gloomLight: '#8a6fc0',
  hex: '#c04ad8',
};

export type Hex = string;

const clampByte = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
function parse(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)];
}
const toHex = (r: number, g: number, b: number) => `#${[r, g, b].map((x) => clampByte(x).toString(16).padStart(2, '0')).join('')}`;

/** Mix two colours (t = 0 → a, 1 → b). */
export function mix(a: Hex, b: Hex, t: number): Hex {
  const [r1, g1, b1] = parse(a);
  const [r2, g2, b2] = parse(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
/** Darken toward a warm shadow. */
export const shade = (c: Hex, t = 0.3) => mix(c, '#2b1830', t);
/** Lighten toward warm cream. */
export const tint = (c: Hex, t = 0.3) => mix(c, '#fff6dc', t);
export function rgba(c: Hex, a: number): string {
  const [r, g, b] = parse(c);
  return `rgba(${r},${g},${b},${a})`;
}
