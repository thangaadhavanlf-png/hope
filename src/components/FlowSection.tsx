import { useLang } from '../lib/i18n';
import { SIMS, themeState, useThemeVersion } from '../lib/themeStore';
import ScrambleText from './ScrambleText';
import Depth3DText from './Depth3DText';

/**
 * FlowSection — a fully transparent "window" onto the global particle
 * swarm background: no panels, no fills, just type floating in the
 * simulation at its most visible moment.
 */
export default function FlowSection() {
  const { t } = useLang();
  useThemeVersion();

  return (
    <section id="flow" className="relative h-[110svh] overflow-hidden border-t border-paper/15">
      {/* copy floating directly in the simulation */}
      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center">
        <p className="mono mb-6 text-paper/50">
          <ScrambleText duration={1100}>{t.flowKicker}</ScrambleText>
        </p>
        <div className="pointer-events-auto max-w-4xl">
          <Depth3DText key={t.flowTitle} as="h2" className="display text-[11vw] md:text-[6vw]">
            {t.flowTitle}
          </Depth3DText>
        </div>
        <p className="mono mt-8 max-w-md leading-relaxed text-paper/60">{t.flowBody}</p>
      </div>

      {/* HUD corners */}
      <div className="mono pointer-events-none absolute left-5 top-6 text-paper/40 md:left-10">
        {SIMS[themeState.sim].hud}
      </div>
      <div className="mono pointer-events-none absolute right-5 top-6 text-paper/40 md:right-10">
        N = 14.000
      </div>
      <div className="mono pointer-events-none absolute bottom-6 left-5 text-paper/40 md:left-10">
        SPIN 3.0 / WARP 1.2
      </div>
      <div className="mono pointer-events-none absolute bottom-6 right-5 text-paper/40 md:right-10">
        ( Drag to spin — scroll to orbit )
      </div>
    </section>
  );
}
