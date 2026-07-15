import { useRef, useState, useEffect, lazy, Suspense } from 'react';
import { useScroll, useSpring, useMotionValueEvent } from 'framer-motion';

const Swarm = lazy(() => import('./Swarm'));

/**
 * SwarmBackground — the instanced particle swarm as a fixed, full-page
 * background. One WebGL canvas behind the entire site; the camera orbit
 * scrubs with total page scroll, so the bottleneck slowly revolves as
 * you travel from hero to footer.
 */
export default function SwarmBackground() {
  const scrollRef = useRef(0);
  const monoRef = useRef(0);
  const [ready, setReady] = useState(false);

  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 55, damping: 22 });
  useMotionValueEvent(smooth, 'change', (v) => {
    scrollRef.current = v;
  });

  // B&W zone: from the [data-mono-start] card (Maison Volt) to the
  // bottom of [data-mono-end] (end of the packaging/editorial grid).
  useEffect(() => {
    let raf = 0;
    const check = () => {
      const start = document.querySelector('[data-mono-start]');
      const end = document.querySelector('[data-mono-end]');
      if (start && end) {
        const vh = window.innerHeight;
        const s = start.getBoundingClientRect();
        const e = end.getBoundingClientRect();
        // active while the zone overlaps the middle of the viewport
        const inZone = s.top < vh * 0.7 && e.bottom > vh * 0.3;
        monoRef.current = inZone ? 1 : 0;
      }
      raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, []);

  // defer mounting until after first paint so the hero text lands instantly
  useEffect(() => {
    const id = window.setTimeout(() => setReady(true), 300);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      {ready && (
        <Suspense fallback={null}>
          <Swarm scrollRef={scrollRef} monoRef={monoRef} />
        </Suspense>
      )}
      {/* global vignette to keep edges quiet and type seated */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 35%, color-mix(in srgb, var(--color-ink) 55%, transparent) 100%)',
        }}
      />
    </div>
  );
}
