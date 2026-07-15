import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../lib/i18n';

gsap.registerPlugin(ScrollTrigger);

/**
 * ScrollScene — GSAP pinned + scrubbed timeline with label snapping.
 * The section pins while a 4-act choreography scrubs with the scrollbar:
 *   "draw"  → concentric arcs & lashes draw themselves in
 *   "eye"   → the eye opens, iris scales in, pupil sweeps
 *   "spin"  → circular type ring whips a full turn, satellite orbits
 *   "word"  → giant VISION watermark blooms, rails slam in from sides
 * Snapping eases to the closest label when scrolling stops.
 */
export default function ScrollScene() {
  const root = useRef<HTMLElement>(null);
  const { lang } = useLang();
  const word = lang === 'IT' ? 'VISIONE' : 'VISION';

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);

      // prepare stroked paths for draw-in
      (q('.draw-in') as unknown as SVGGeometryElement[]).forEach((el) => {
        const len = el.getTotalLength?.() ?? 600;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          pin: true,
          start: 'top top',
          end: '+=2600',
          scrub: 1,
          snap: {
            snapTo: 'labels',
            duration: { min: 0.2, max: 3 },
            delay: 0.2,
            ease: 'power1.inOut',
          },
        },
      });

      tl.addLabel('start')
        // ACT 1 — draw
        .to(q('.draw-in'), {
          strokeDashoffset: 0,
          duration: 1.2,
          stagger: 0.08,
          ease: 'none',
        })
        .from(q('.tick'), { scale: 0, transformOrigin: 'center', stagger: 0.05, duration: 0.3 }, '<0.4')

        .addLabel('eye')
        // ACT 2 — the eye opens
        .from(q('.eye-outline'), { scaleY: 0.04, transformOrigin: '50% 50%', duration: 0.8, ease: 'power2.out' })
        .from(q('.iris'), { scale: 0.3, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.6 }, '<0.2')
        .to(q('.pupil-group'), { x: -38, duration: 0.4, ease: 'power1.inOut' })
        .to(q('.pupil-group'), { x: 38, duration: 0.6, ease: 'power1.inOut' })
        .to(q('.pupil-group'), { x: 0, duration: 0.4, ease: 'power1.inOut' })

        .addLabel('spin')
        // ACT 3 — type ring whips a full turn, satellite orbits
        .to(q('.type-ring'), { rotation: 360, transformOrigin: '50% 50%', duration: 2, ease: 'none' })
        .to(
          q('.satellite'),
          { rotation: 360, transformOrigin: '300px 300px', duration: 2, ease: 'none' },
          '<'
        )
        .to(q('.dash-ring'), { rotation: -180, transformOrigin: '50% 50%', duration: 2, ease: 'none' }, '<')

        .addLabel('word')
        // ACT 4 — watermark blooms, rails slam in
        .from(q('.big-word'), { scale: 0.55, autoAlpha: 0, duration: 1, ease: 'power2.out' })
        .from(q('.rail-l'), { xPercent: -40, autoAlpha: 0, duration: 1 }, '<')
        .from(q('.rail-r'), { xPercent: 40, autoAlpha: 0, duration: 1 }, '<')
        .to(q('.scene-svg'), { scale: 0.92, duration: 0.8, ease: 'power1.inOut' }, '<0.3')

        .addLabel('end');
    }, root);

    return () => ctx.revert();
  }, [lang]);

  return (
    <section
      ref={root}
      aria-hidden="true"
      className="relative flex h-[100svh] flex-col justify-center overflow-hidden border-t border-paper/15"
    >
      {/* kinetic rails */}
      <div className="rail-l display pointer-events-none whitespace-nowrap text-[7vw] leading-none text-paper/10">
        Design — Typography — Motion — Identity — Design — Typography — Motion — Identity
      </div>

      <div className="relative mx-auto my-6 w-[72vw] max-w-[480px] md:w-[46vh]">
        <svg viewBox="0 0 600 600" fill="none" className="scene-svg w-full">
          <defs>
            <path id="textcircle" d="M 300,300 m -195,0 a 195,195 0 1,1 390,0 a 195,195 0 1,1 -390,0" />
          </defs>

          {/* concentric arcs (drawn in ACT 1) */}
          <circle className="draw-in" cx="300" cy="300" r="265" stroke="rgba(255,255,255,0.25)" strokeWidth="1" />
          <circle className="draw-in dash-ring" cx="300" cy="300" r="235" stroke="rgba(255,255,255,0.3)" strokeWidth="1.2" strokeDasharray="4 10" />
          <circle className="draw-in" cx="300" cy="300" r="160" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />

          {/* rotating circular type (ACT 3) */}
          <g className="type-ring">
            <text
              fill="rgba(255,255,255,0.75)"
              style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '19px', letterSpacing: '0.42em' }}
            >
              <textPath href="#textcircle" startOffset="0%">
                BRAND • DIGITAL • DESIGN • STUDIO • LF_ & _LIMITED® •
              </textPath>
            </text>
          </g>

          {/* orbiting satellite (ACT 3) */}
          <g className="satellite">
            <circle cx="300" cy="65" r="7" fill="#fff" />
            <circle cx="300" cy="65" r="16" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
          </g>

          {/* the eye (ACT 2) */}
          <g>
            <path
              className="eye-outline"
              d="M 190 300 Q 300 210 410 300 Q 300 390 190 300 Z"
              stroke="rgba(255,255,255,0.9)"
              strokeWidth="2"
              fill="none"
            />
            <g className="pupil-group">
              <g className="iris">
                <circle cx="300" cy="300" r="46" stroke="rgba(255,255,255,0.9)" strokeWidth="2" fill="none" />
                <circle cx="300" cy="300" r="18" fill="#fff" />
                <circle cx="310" cy="290" r="5" fill="#000" />
              </g>
            </g>
            {/* lashes (drawn in ACT 1) */}
            {[-60, -30, 0, 30, 60].map((a) => (
              <line
                key={a}
                className="draw-in"
                x1={300 + Math.sin((a * Math.PI) / 180) * 118}
                y1={300 - Math.cos((a * Math.PI) / 180) * 82}
                x2={300 + Math.sin((a * Math.PI) / 180) * 142}
                y2={300 - Math.cos((a * Math.PI) / 180) * 102}
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="1.5"
              />
            ))}
          </g>

          {/* crosshair ticks (pop in ACT 1) */}
          {[0, 90, 180, 270].map((a) => (
            <line
              key={a}
              className="tick"
              x1="300" y1="18" x2="300" y2="38"
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="1.5"
              transform={`rotate(${a} 300 300)`}
            />
          ))}
        </svg>

        {/* watermark word (ACT 4) */}
        <span className="big-word display pointer-events-none absolute left-1/2 top-1/2 -z-10 -translate-x-1/2 -translate-y-1/2 text-[20vw] text-paper/[0.06] md:text-[11rem]">
          {word}
        </span>
      </div>

      <div className="rail-r display pointer-events-none whitespace-nowrap text-right text-[7vw] leading-none text-paper/10">
        Packaging — Editorial — Web — Art Direction — Packaging — Editorial — Web — Art Direction
      </div>

      {/* progress hint */}
      <span className="mono absolute bottom-6 left-1/2 -translate-x-1/2 text-paper/40">
        ( Scroll to conduct )
      </span>
    </section>
  );
}
