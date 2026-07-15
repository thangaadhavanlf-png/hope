import { useEffect, useRef } from 'react';
import { useInView } from 'framer-motion';
import { scramble } from '../lib/scramble';

/**
 * ScrambleText — decodes its text with random glyphs when scrolled
 * into view (anime.js driven). Re-runs when the text changes (IT/EN).
 * With `rescrambleOnHover`, pointer enter replays the decode.
 */
export default function ScrambleText({
  children,
  className = '',
  duration = 900,
  rescrambleOnHover = false,
}: {
  children: string;
  className?: string;
  duration?: number;
  rescrambleOnHover?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });

  useEffect(() => {
    if (!inView || !ref.current) return;
    const anim = scramble(ref.current, children, duration);
    return () => {
      anim.cancel();
    };
  }, [inView, children, duration]);

  const onEnter = () => {
    if (rescrambleOnHover && ref.current) scramble(ref.current, children, duration * 0.7);
  };

  return (
    <span ref={ref} className={className} onMouseEnter={onEnter}>
      {children}
    </span>
  );
}
