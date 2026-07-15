import { useMemo, createElement, type ElementType, type ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';

/**
 * SplitText — splits a string into words/chars wrapped in overflow-hidden
 * masks, then orchestrates a staggered rise reveal when scrolled into view.
 *
 * mode="chars" : every character animates (headlines)
 * mode="words" : every word animates (body / subheads)
 */

const charVariants: Variants = {
  hidden: { y: '115%', rotate: 6 },
  show: {
    y: '0%',
    rotate: 0,
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  },
};

const wordVariants: Variants = {
  hidden: { y: '120%' },
  show: {
    y: '0%',
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function SplitText({
  children,
  as: Tag = 'span',
  mode = 'chars',
  className = '',
  stagger = 0.028,
  delay = 0,
  once = true,
}: {
  children: string;
  as?: ElementType;
  mode?: 'chars' | 'words';
  className?: string;
  stagger?: number;
  delay?: number;
  once?: boolean;
}) {
  const words = useMemo(() => children.split(' '), [children]);
  const variants = mode === 'chars' ? charVariants : wordVariants;

  const inner: ReactNode = (
      <motion.span
        className="inline"
        initial="hidden"
        whileInView="show"
        viewport={{ once, margin: '-12% 0px' }}
        transition={{ staggerChildren: stagger, delayChildren: delay }}
        aria-hidden="true"
      >
        {words.map((word, wi) => (
          <span key={wi} className="inline-block whitespace-nowrap">
            {mode === 'chars' ? (
              word.split('').map((ch, ci) => (
                <span key={ci} className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em] align-bottom">
                  <motion.span variants={charVariants} className="inline-block origin-bottom-left">
                    {ch}
                  </motion.span>
                </span>
              ))
            ) : (
              <span className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
                <motion.span variants={variants} className="inline-block">
                  {word}
                </motion.span>
              </span>
            )}
            {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </motion.span>
  );

  return createElement(Tag, { className, 'aria-label': children }, inner);
}
