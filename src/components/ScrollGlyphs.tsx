import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/**
 * Scroll-reactive SVG glyphs — decorative marks that rotate / draw
 * themselves as they cross the viewport. Dropped between sections.
 */

export function Asterisk({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-90, 90]);
  const scale = useTransform(scrollYProgress, [0, 0.35], [0.4, 1]);

  return (
    <div ref={ref} className={`pointer-events-none ${className}`} aria-hidden="true">
      <motion.svg
        style={{ rotate, scale }}
        width="100%"
        height="100%"
        viewBox="0 0 100 100"
        fill="none"
      >
        {[0, 30, 60, 90, 120, 150].map((a) => (
          <line
            key={a}
            x1="50" y1="6" x2="50" y2="94"
            stroke="currentColor"
            strokeWidth="2.5"
            transform={`rotate(${a} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="10" fill="var(--glyph-bg, #000)" stroke="currentColor" strokeWidth="2.5" />
      </motion.svg>
    </div>
  );
}

export function ConcentricTarget({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const draw = useTransform(scrollYProgress, [0.05, 0.5], [0, 1]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 120]);

  return (
    <div ref={ref} className={`pointer-events-none ${className}`} aria-hidden="true">
      <motion.svg style={{ rotate }} width="100%" height="100%" viewBox="0 0 100 100" fill="none">
        {[44, 33, 22, 11].map((r) => (
          <motion.circle
            key={r}
            cx="50" cy="50" r={r}
            stroke="currentColor"
            strokeWidth="1.5"
            style={{ pathLength: draw }}
          />
        ))}
        <line x1="50" y1="0" x2="50" y2="14" stroke="currentColor" strokeWidth="1.5" />
        <line x1="50" y1="86" x2="50" y2="100" stroke="currentColor" strokeWidth="1.5" />
      </motion.svg>
    </div>
  );
}

export function ZigZag({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const draw = useTransform(scrollYProgress, [0.1, 0.6], [0, 1]);

  return (
    <div ref={ref} className={`pointer-events-none ${className}`} aria-hidden="true">
      <svg width="100%" height="100%" viewBox="0 0 300 40" fill="none" preserveAspectRatio="none">
        <motion.path
          d="M0 20 L25 4 L50 36 L75 4 L100 36 L125 4 L150 36 L175 4 L200 36 L225 4 L250 36 L275 4 L300 20"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          style={{ pathLength: draw }}
        />
      </svg>
    </div>
  );
}
