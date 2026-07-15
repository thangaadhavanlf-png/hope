import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, Moon, Sun, Monitor, Dices } from 'lucide-react';
import {
  BACKDROPS,
  PALETTES,
  TEXTURES,
  SIMS,
  FONTS,
  SIM_PARAM_DEFS,
  themeState,
  setMode,
  setBackdrop,
  setPalette,
  setTexture,
  setSim,
  setFont,
  setParam,
  resetParams,
  randomizeTheme,
  restoreTheme,
  useThemeVersion,
  type Mode,
} from '../lib/themeStore';

const MODES: { id: Mode; icon: typeof Moon; label: string }[] = [
  { id: 'dark', icon: Moon, label: 'Dark' },
  { id: 'light', icon: Sun, label: 'White' },
  { id: 'system', icon: Monitor, label: 'System' },
];

/**
 * ThemePanel — full appearance control:
 * mode (dark / white / system), backdrop tint, background texture,
 * particle simulator and particle palette + randomizer.
 */
export default function ThemePanel() {
  const [open, setOpen] = useState(false);
  useThemeVersion();

  useEffect(() => {
    restoreTheme();
  }, []);

  return (
    <div className="fixed bottom-6 left-5 z-50 md:left-10" data-no-drag>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent
            className="mb-3 max-h-[70svh] w-72 overflow-y-auto overscroll-contain border border-paper/25 bg-ink/90 p-4 backdrop-blur-md"
          >
            {/* mode */}
            <p className="mono mb-3 text-paper/50">(Mode)</p>
            <div className="grid grid-cols-3 gap-1.5">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  data-cursor=""
                  onClick={() => setMode(m.id)}
                  className={`flex flex-col items-center gap-1.5 border py-2.5 transition-colors ${
                    themeState.mode === m.id
                      ? 'border-paper bg-paper/10'
                      : 'border-paper/15 hover:border-paper/40'
                  }`}
                >
                  <m.icon size={15} className="text-paper" />
                  <span className="mono text-paper/70">{m.label}</span>
                </button>
              ))}
            </div>

            {/* backdrop tints (dark mode only) */}
            {themeState.dark && (
              <>
                <p className="mono mb-3 mt-5 text-paper/50">(Backdrop)</p>
                <div className="grid grid-cols-6 gap-2">
                  {BACKDROPS.map((b, i) => (
                    <button
                      key={b.name}
                      title={b.name}
                      data-cursor=""
                      onClick={() => setBackdrop(i)}
                      className={`h-8 w-8 border transition-transform hover:scale-110 ${
                        themeState.backdrop === i ? 'border-paper' : 'border-paper/25'
                      }`}
                      style={{ background: b.ink }}
                    />
                  ))}
                </div>
              </>
            )}

            {/* textures */}
            <p className="mono mb-3 mt-5 text-paper/50">(Texture)</p>
            <div className="grid grid-cols-3 gap-1.5">
              {TEXTURES.map((tx, i) => (
                <button
                  key={tx.name}
                  data-cursor=""
                  onClick={() => setTexture(i)}
                  className={`border px-1 py-2 transition-colors ${
                    themeState.texture === i
                      ? 'border-paper bg-paper/10'
                      : 'border-paper/15 hover:border-paper/40'
                  }`}
                >
                  <span className="mono block text-center text-paper/75">{tx.name}</span>
                </button>
              ))}
            </div>

            {/* simulators */}
            <p className="mono mb-3 mt-5 text-paper/50">(Simulator)</p>
            <div className="flex flex-col gap-1.5">
              {SIMS.map((s, i) => (
                <button
                  key={s.name}
                  data-cursor=""
                  onClick={() => setSim(i)}
                  className={`flex items-center justify-between border px-3 py-2 text-left transition-colors ${
                    themeState.sim === i
                      ? 'border-paper bg-paper/10'
                      : 'border-paper/15 hover:border-paper/40'
                  }`}
                >
                  <span className="mono text-paper/85">{s.name}</span>
                  <span className="mono text-paper/35">0{i + 1}</span>
                </button>
              ))}
            </div>

            {/* font themes */}
            <p className="mono mb-3 mt-5 text-paper/50">(Typography)</p>
            <div className="flex flex-col gap-1.5">
              {FONTS.map((f, i) => (
                <button
                  key={f.name}
                  data-cursor=""
                  onClick={() => setFont(i)}
                  className={`flex items-center justify-between border px-3 py-2 text-left transition-colors ${
                    themeState.font === i
                      ? 'border-paper bg-paper/10'
                      : 'border-paper/15 hover:border-paper/40'
                  }`}
                >
                  <span
                    className="text-sm uppercase text-paper"
                    style={{ fontFamily: f.family, fontWeight: f.weight, letterSpacing: f.tracking }}
                  >
                    Aa—{f.name}
                  </span>
                </button>
              ))}
            </div>

            {/* simulation parameters */}
            <div className="mt-5 flex items-center justify-between">
              <p className="mono text-paper/50">(Parameters)</p>
              <button data-cursor="" onClick={resetParams} className="mono text-paper/40 underline-offset-2 hover:text-paper hover:underline">
                Reset
              </button>
            </div>
            <div className="mt-3 flex flex-col gap-3">
              {SIM_PARAM_DEFS.map((d) => (
                <label key={d.key} className="block">
                  <span className="mono flex justify-between text-paper/70">
                    <span>{d.label}</span>
                    <span className="text-paper/40">{themeState.params[d.key].toFixed(d.step < 1 ? 2 : 0)}</span>
                  </span>
                  <input
                    type="range"
                    min={d.min}
                    max={d.max}
                    step={d.step}
                    value={themeState.params[d.key]}
                    onChange={(e) => setParam(d.key, parseFloat(e.target.value))}
                    className="theme-slider mt-1.5 w-full"
                  />
                </label>
              ))}
            </div>

            {/* palettes */}
            <p className="mono mb-3 mt-5 text-paper/50">(Particles)</p>
            <div className="flex flex-col gap-1.5">
              {PALETTES.map((p, i) => (
                <button
                  key={p.name}
                  data-cursor=""
                  onClick={() => setPalette(i)}
                  className={`flex items-center gap-3 border px-2 py-1.5 text-left transition-colors ${
                    themeState.palette === i
                      ? 'border-paper bg-paper/10'
                      : 'border-paper/15 hover:border-paper/40'
                  }`}
                >
                  <span className="h-3 w-10 shrink-0" style={{ background: p.swatch }} />
                  <span className="mono text-paper/80">{p.name}</span>
                </button>
              ))}
            </div>

            {/* randomize */}
            <button
              data-cursor=""
              onClick={randomizeTheme}
              className="mono mt-5 flex w-full items-center justify-center gap-2 border border-paper/40 py-3 text-paper transition-colors hover:bg-paper hover:text-ink"
            >
              <Dices size={15} /> Randomize
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setOpen(!open)}
        aria-label="Theme settings"
        data-cursor=""
        className="flex h-12 w-12 items-center justify-center border border-paper/30 bg-ink/80 text-paper backdrop-blur-md transition-colors hover:bg-paper hover:text-ink"
      >
        {open ? <X size={18} /> : <SlidersHorizontal size={18} />}
      </button>
    </div>
  );
}
