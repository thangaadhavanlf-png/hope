import { useEffect, useRef, useState } from 'react';
import { animate, splitText, stagger, utils } from 'animejs';

/**
 * Loader — anime.js v4 clip-mask character rise.
 *
 * Each character of the wordmark is wrapped in an `overflow: hidden` clip
 * mask (splitText `chars: { wrap: 'clip' }`), then animated on the Y axis:
 * it rises from below the mask (100% → 0%), holds for 750ms, then exits
 * upward (-100%). Staggered by 50ms per char and looped forever — the
 * classic anime.js "rolling reveal" loading animation.
 *
 * The animation is wired into the existing loader lifecycle: a percentage
 * counter climbs to 100% over ~2.1s, the panel slides up at ~2.35s, and
 * `onDone` fires at ~3.15s so App.tsx can unmount the loader.
 */
export default function Loader({ onDone }: { onDone: () => void }) {
  const pRef = useRef<HTMLParagraphElement>(null);
  const [leaving, setLeaving] = useState(false);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const $p = pRef.current!;

    // anime.js v4 splitText — wrap each character in a clip mask so we can
    // hide chars below their own mask and "roll" them up into view.
    // NOTE: the original snippet used `splitText('p', ...)` (a string
    // selector) which would match EVERY <p> on the page. We target the ref
    // instead so only the wordmark is split.
    const split = splitText($p, {
      chars: { wrap: 'clip' },
    });

    // The clip-rise loop — chars enter from below, hold, then exit upward.
    // Keyframes:
    //   1) y: ['100%', '0%']  — rise up from behind the clip mask
    //   2) y: '-100%'          — exit upward (delayed 750ms, eased in(3))
    // Staggered 50ms per char, looping forever.
    const anim = animate(split.chars, {
      y: [
        { to: ['100%', '0%'] },
        { to: '-100%', delay: 750, ease: 'in(3)' },
      ],
      duration: 750,
      ease: 'out(3)',
      delay: stagger(50),
      loop: true,
    });

    // percentage counter — climbs to 100% over ~2.1s
    const t0 = performance.now();
    const iv = window.setInterval(() => {
      const p = Math.min(100, Math.round(((performance.now() - t0) / 2100) * 100));
      setPct(p);
      if (p >= 100) window.clearInterval(iv);
    }, 40);

    // lifecycle: slide the panel up at 2.35s, hand off to App at 3.15s
    const t2 = window.setTimeout(() => setLeaving(true), 2350);
    const t3 = window.setTimeout(onDone, 3150);

    document.body.style.overflow = 'hidden';

    return () => {
      anim.pause();
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearInterval(iv);
      document.body.style.overflow = '';
      // reset any inline transform anime.js left on chars before reverting
      utils.set(split.chars, { y: 0 });
      // restore the original <p> contents (removes the clip-mask wrappers)
      split.revert();
    };
  }, [onDone]);

  const strip = 'LF_LIMITED_12_ • BRAND • DIGITAL • DESIGN • STUDIO • ';

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-ink text-paper transition-transform duration-[800ms] ease-[cubic-bezier(0.76,0,0.24,1)]"
      style={{ transform: leaving ? 'translateY(-100%)' : 'translateY(0)' }}
    >
      {/* ghost mega-type */}
      <span className="display pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[34vw] text-paper/[0.04]">
        12_
      </span>

      {/* scanlines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05]"
        style={{ background: 'repeating-linear-gradient(0deg, currentColor 0 1px, transparent 1px 5px)' }}
      />

      {/* marquee strips */}
      <div className="absolute top-6 w-[200%] overflow-hidden border-y border-paper/15 py-2">
        <div className="marquee-track flex w-max whitespace-nowrap">
          {[0, 1].map((k) => (
            <span key={k} className="mono text-paper/60">{strip.repeat(4)}</span>
          ))}
        </div>
      </div>
      <div className="absolute bottom-16 w-[200%] overflow-hidden border-y border-paper/15 py-2" style={{ transform: 'scaleX(-1)' }}>
        <div className="marquee-track flex w-max whitespace-nowrap">
          {[0, 1].map((k) => (
            <span key={k} className="mono text-paper/60" style={{ transform: 'scaleX(-1)' }}>{strip.repeat(4)}</span>
          ))}
        </div>
      </div>

      {/* rotating rings */}
      <svg className="pointer-events-none absolute h-[130vmin] w-[130vmin] animate-[spin_40s_linear_infinite] text-paper/15" viewBox="0 0 100 100" fill="none">
        <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="0.2" strokeDasharray="1 3" />
        <circle cx="50" cy="50" r="38" stroke="currentColor" strokeWidth="0.2" />
        <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="0.2" strokeDasharray="4 2" />
      </svg>

      {/* corner ticks */}
      {[['top-5 left-5'], ['top-5 right-5'], ['bottom-5 left-5'], ['bottom-5 right-5']].map(([pos]) => (
        <span key={pos} className={`mono absolute ${pos} text-paper/40`}>+</span>
      ))}

      {/* THE WORDMARK — anime.js v4 clip-mask character rise.
          splitText wraps each char in a clip mask; the y: [100%→0%→-100%]
          keyframe (staggered + looped) makes chars roll up from below. */}
      <div className="relative z-10 px-6">
        <p
          ref={pRef}
          className="display text-center text-[12vw] leading-none md:text-[7.5vw]"
        >
          LF_ LIMITED_ 12_
        </p>
      </div>

      <p className="mono relative z-10 mt-8 text-paper/60">By Thangam — LF_ &amp; _LIMITED®</p>

      {/* counter */}
      <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-4">
        <span className="mono text-paper/40">( Loading )</span>
        <span className="display text-2xl">{String(pct).padStart(3, '0')}%</span>
      </div>
    </div>
  );
}
