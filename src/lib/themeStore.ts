import { useSyncExternalStore } from 'react';

/**
 * Global theme store — mode (dark/white/system), backdrop tints,
 * background textures, particle palettes and particle simulators.
 * Plain mutable module so the WebGL frame-loop reads palette state
 * without React re-renders; React components subscribe via version.
 */

export type Mode = 'dark' | 'light' | 'system';

export type Backdrop = { name: string; ink: string };
export type Palette = { name: string; hueA: number; hueB: number; sat: number; swatch: string };
export type Texture = { name: string; image: string; size: string; opacity: number };
export type Sim = { name: string; hud: string };
export type FontTheme = { name: string; family: string; tracking: string; weight: number; stretch: string };

export const BACKDROPS: Backdrop[] = [
  { name: 'Noir', ink: '#000000' },
  { name: 'Midnight', ink: '#070d1f' },
  { name: 'Espresso', ink: '#170e07' },
  { name: 'Forest', ink: '#061309' },
  { name: 'Plum', ink: '#150722' },
  { name: 'Oxblood', ink: '#1a0608' },
];

/* hue ramp runs hueA (hot core) → hueB (cold rim) */
export const PALETTES: Palette[] = [
  { name: 'Relativistic', hueA: 0.08, hueB: 0.66, sat: 1.0, swatch: 'linear-gradient(90deg,#ffb347,#ff4fa3,#3b6cff)' },
  { name: 'Monochrome', hueA: 0, hueB: 0, sat: 0.0, swatch: 'linear-gradient(90deg,#ffffff,#555)' },
  { name: 'Aurora', hueA: 0.38, hueB: 0.52, sat: 0.9, swatch: 'linear-gradient(90deg,#7dffb3,#19e3d1,#0a7cff)' },
  { name: 'Sunset', hueA: 0.02, hueB: 0.88, sat: 0.95, swatch: 'linear-gradient(90deg,#ffdd55,#ff5533,#c33bff)' },
  { name: 'Glacier', hueA: 0.5, hueB: 0.64, sat: 0.85, swatch: 'linear-gradient(90deg,#c8fbff,#3ec5ff,#2b3bff)' },
  { name: 'Ultraviolet', hueA: 0.72, hueB: 0.92, sat: 0.95, swatch: 'linear-gradient(90deg,#b28cff,#e34fff,#ff4fd0)' },
];

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)' opacity='0.7'/%3E%3C/svg%3E\")";

export const TEXTURES: Texture[] = [
  { name: 'None', image: 'none', size: 'auto', opacity: 0 },
  { name: 'Grain', image: GRAIN, size: '160px 160px', opacity: 0.16 },
  {
    name: 'Grid',
    image:
      'linear-gradient(currentColor 1px, transparent 1px), linear-gradient(90deg, currentColor 1px, transparent 1px)',
    size: '64px 64px',
    opacity: 0.07,
  },
  {
    name: 'Dots',
    image: 'radial-gradient(currentColor 1px, transparent 1.5px)',
    size: '22px 22px',
    opacity: 0.12,
  },
  {
    name: 'Scanlines',
    image: 'repeating-linear-gradient(0deg, currentColor 0 1px, transparent 1px 4px)',
    size: 'auto',
    opacity: 0.06,
  },
  {
    name: 'Diagonal',
    image: 'repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 14px)',
    size: 'auto',
    opacity: 0.08,
  },
];

export const SIMS: Sim[] = [
  { name: 'Singularity', hud: 'SIM.04 — ACCRETION DISK' },
  { name: 'Chronos Ribbon', hud: 'SIM.05 — HYPER-DIMENSION' },
  { name: 'Matrix Rain', hud: 'SIM.06 — CODE CASCADE' },
  { name: 'Dodecahedron', hud: 'SIM.07 — GOLDEN SOLID' },
];

export const FONTS: FontTheme[] = [
  { name: 'Modern Geometric', family: '"Montserrat", sans-serif', tracking: '-0.02em', weight: 800, stretch: '100%' },
  { name: 'Brutalist Display', family: '"Archivo", sans-serif', tracking: '-0.03em', weight: 800, stretch: '115%' },
  { name: 'Futuristic Tech', family: '"Orbitron", sans-serif', tracking: '0.02em', weight: 800, stretch: '100%' },
  { name: 'Luxury Editorial', family: '"Playfair Display", serif', tracking: '-0.01em', weight: 700, stretch: '100%' },
];

/* editable simulation parameters */
export const SIM_PARAM_DEFS = [
  { key: 'speed', label: 'Particle Speed', min: 0.1, max: 3, step: 0.1 },
  { key: 'temporalFlow', label: 'Temporal Flow', min: 0.1, max: 2, step: 0.05 },
  { key: 'hyperDimension', label: 'Hyper-Dimension', min: 1, max: 10, step: 0.1 },
  { key: 'coreRadius', label: 'Core Radius', min: 20, max: 150, step: 1 },
  { key: 'quantumTurbulence', label: 'Quantum Turbulence', min: 0, max: 20, step: 0.5 },
  { key: 'rotation', label: 'Rotation', min: 0, max: 3, step: 0.05 },
] as const;

export type SimParams = {
  speed: number;
  temporalFlow: number;
  hyperDimension: number;
  coreRadius: number;
  quantumTurbulence: number;
  rotation: number;
};

export const DEFAULT_PARAMS: SimParams = {
  speed: 1,
  temporalFlow: 0.7,
  hyperDimension: 4.2,
  coreRadius: 75,
  quantumTurbulence: 8.5,
  rotation: 1,
};

export const themeState = {
  mode: 'dark' as Mode,
  backdrop: 0,
  palette: 0,
  texture: 0,
  sim: 0,
  font: 1, // Brutalist by default (current look)
  params: { ...DEFAULT_PARAMS } as SimParams,
  dark: true, // resolved
  inkColor: '#000000',
};

/* ---- subscription ---- */
let version = 0;
const listeners = new Set<() => void>();
export const subscribeTheme = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
export const getThemeVersion = () => version;
const notify = () => {
  version++;
  listeners.forEach((fn) => fn());
};
export const useThemeVersion = () => useSyncExternalStore(subscribeTheme, getThemeVersion);

/* ---- appliers ---- */
const persist = () => {
  try {
    localStorage.setItem(
      'lf-theme',
      JSON.stringify({
        mode: themeState.mode,
        backdrop: themeState.backdrop,
        palette: themeState.palette,
        texture: themeState.texture,
        sim: themeState.sim,
        font: themeState.font,
        params: themeState.params,
      })
    );
  } catch {
    /* ignore */
  }
};

const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null;

export function applyColors() {
  const dark =
    themeState.mode === 'dark' || (themeState.mode === 'system' && (mq?.matches ?? true));
  themeState.dark = dark;
  const ink = dark ? BACKDROPS[themeState.backdrop].ink : '#f4f2ec';
  const paper = dark ? '#ffffff' : '#0d0d0d';
  themeState.inkColor = ink;
  const root = document.documentElement;
  root.style.setProperty('--color-ink', ink);
  root.style.setProperty('--color-paper', paper);
}

export function setMode(m: Mode) {
  themeState.mode = m;
  applyColors();
  persist();
  notify();
}
export function setBackdrop(i: number) {
  themeState.backdrop = i;
  applyColors();
  persist();
  notify();
}
export function setPalette(i: number) {
  themeState.palette = i;
  persist();
  notify();
}
export function setTexture(i: number) {
  themeState.texture = i;
  persist();
  notify();
}
export function setSim(i: number) {
  themeState.sim = i;
  persist();
  notify();
}
export function applyFont() {
  const f = FONTS[themeState.font];
  const root = document.documentElement;
  root.style.setProperty('--font-display', f.family);
  root.style.setProperty('--display-tracking', f.tracking);
  root.style.setProperty('--display-weight', String(f.weight));
  root.style.setProperty('--display-stretch', f.stretch);
}
export function setFont(i: number) {
  themeState.font = i;
  applyFont();
  persist();
  notify();
}
export function setParam(key: keyof SimParams, value: number) {
  themeState.params[key] = value;
  persist();
  notify();
}
export function resetParams() {
  themeState.params = { ...DEFAULT_PARAMS };
  persist();
  notify();
}

export function randomizeTheme() {
  themeState.backdrop = Math.floor(Math.random() * BACKDROPS.length);
  themeState.palette = Math.floor(Math.random() * PALETTES.length);
  themeState.texture = Math.floor(Math.random() * TEXTURES.length);
  themeState.sim = Math.floor(Math.random() * SIMS.length);
  themeState.font = Math.floor(Math.random() * FONTS.length);
  applyColors();
  applyFont();
  persist();
  notify();
}

export function restoreTheme() {
  try {
    const raw = localStorage.getItem('lf-theme');
    if (raw) {
      const s = JSON.parse(raw);
      if (['dark', 'light', 'system'].includes(s.mode)) themeState.mode = s.mode;
      if (s.backdrop >= 0 && s.backdrop < BACKDROPS.length) themeState.backdrop = s.backdrop;
      if (s.palette >= 0 && s.palette < PALETTES.length) themeState.palette = s.palette;
      if (s.texture >= 0 && s.texture < TEXTURES.length) themeState.texture = s.texture;
      if (s.sim >= 0 && s.sim < SIMS.length) themeState.sim = s.sim;
      if (s.font >= 0 && s.font < FONTS.length) themeState.font = s.font;
      if (s.params) themeState.params = { ...DEFAULT_PARAMS, ...s.params };
    }
  } catch {
    /* ignore */
  }
  applyColors();
  applyFont();
  notify();
}

/* react to OS scheme changes while in system mode */
mq?.addEventListener('change', () => {
  if (themeState.mode === 'system') {
    applyColors();
    notify();
  }
});
