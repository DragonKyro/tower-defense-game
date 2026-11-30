// Dev server with hot reload OFF, for stable headless checks while other
// processes are editing files (HMR would full-reload the page mid-test):
//   npx vite --config scripts/vite.nohmr.mjs --port 5321
//   BASE=http://127.0.0.1:5321/tower-defense-game/ node scripts/drive.mjs …
import { defineConfig, mergeConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import base from '../vite.config.ts';

export default mergeConfig(base, defineConfig({ root: fileURLToPath(new URL('..', import.meta.url)), server: { hmr: false } }));
