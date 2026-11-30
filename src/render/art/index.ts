// Loads every art module so each one can call registerSprite / registerTowerArt.
// New painters just need to live under src/render/art/**; no registry edits.

const modules = import.meta.glob('./**/*.ts', { eager: true });

export const ART_MODULES = Object.keys(modules).filter((k) => !k.endsWith('/index.ts'));
