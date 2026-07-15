import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

/** Lerp-eased count-up that triggers on scroll into view. */
export default function CountUp({
  value,
  suffix = '',
  className = '',
  duration = 1600,
}: {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: '-15% 0px' });
  const [display, setDisplay] = useState('00');

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      const n = Math.round(value * eased);
      setDisplay(String(n).padStart(2, '0'));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <p ref={ref} className={className}>
      {display}
      {suffix}
    </p>
  );
}
