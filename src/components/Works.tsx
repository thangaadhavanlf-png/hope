import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, type MotionValue } from 'framer-motion';
import { useLang } from '../lib/i18n';
import { Asterisk, ZigZag } from './ScrollGlyphs';
import { PluckDivider } from './InteractiveLines';
import GlowLines from './GlowLines';
import SplitText from './SplitText';
import ScrambleText from './ScrambleText';
import { CircuitPath } from './AnimeArt';

type Project = {
  img: string;
  title: string;
  cat: string;
  year: string;
  ratio: string;
  monoStart?: boolean;
  monoEnd?: boolean;
};

/* Masonry: 3 columns, each with its own lerp-smoothed parallax speed.
   Odd columns drift up, the middle drifts down — the grid breathes. */
const columns: Project[][] = [
  [
    { img: '/work/01.jpg', title: 'Prisma Editions', cat: 'Branding, Editorial', year: '2025', ratio: 'aspect-[3/4]' },
    { img: '/work/04.jpg', title: 'Maison Volt', cat: 'Branding, Campaign', year: '2024', ratio: 'aspect-[3/4]' },
  ],
  [
    { img: '/work/02.jpg', title: 'Aurora Lab', cat: 'Packaging, Art Direction', year: '2025', ratio: 'aspect-[4/3]' },
    { img: '/work/05.jpg', title: 'Hyperflux', cat: 'Web Design, Motion', year: '2023', ratio: 'aspect-[4/5]' },
  ],
  [
    { img: '/work/03.jpg', title: 'Rivista Nove', cat: 'Editorial, Print Design', year: '2024', ratio: 'aspect-[4/5]' },
    { img: '/work/06.jpg', title: 'Studio Cera', cat: 'Packaging, Web Design', year: '2023', ratio: 'aspect-[3/4]' },
  ],
];

const SPEEDS = [-90, 70, -140]; // px of parallax drift per column

function Card({ p, index, colIndex }: { p: Project; index: number; colIndex: number }) {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // inner image counter-parallax (lerped)
  const imgY = useSpring(useTransform(scrollYProgress, [0, 1], ['-8%', '8%']), {
    stiffness: 90,
    damping: 28,
  });

  return (
    <motion.article
      ref={ref}
      className="group"
      data-cursor={t.view.toUpperCase()}
      {...(p.monoStart ? { 'data-mono-start': true } : {})}
      {...(p.monoEnd ? { 'data-mono-end': true } : {})}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ staggerChildren: 0.12, delayChildren: colIndex * 0.08 }}
    >
      <a href="#contact" className="block">
        {/* image: clip-path curtain reveal + scale settle */}
        <motion.div
          variants={{
            hidden: { clipPath: 'inset(100% 0% 0% 0%)' },
            show: {
              clipPath: 'inset(0% 0% 0% 0%)',
              transition: { duration: 1.1, ease: [0.76, 0, 0.24, 1] },
            },
          }}
          className={`glow-frame relative overflow-hidden ${p.ratio}`}
          data-glow
        >
          <motion.div
            variants={{
              hidden: { scale: 1.35 },
              show: { scale: 1, transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1] } },
            }}
            className="absolute inset-0"
          >
            <motion.img
              src={p.img}
              alt={p.title}
              loading="lazy"
              style={{ y: imgY }}
              className="work-img absolute -inset-y-[10%] h-[120%] w-full object-cover"
            />
          </motion.div>
          <span className="flat-chip mono absolute left-4 top-4 z-10 px-3 py-1.5">
            /{String(index + 1).padStart(2, '0')}
          </span>
          <div className="flat-chip absolute inset-x-0 bottom-0 z-10 translate-y-full border-x-0 border-b-0 px-4 py-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0">
            <div className="flex items-center justify-between">
              <span className="mono">{p.cat}</span>
              <span className="mono opacity-60">{p.year} ↗</span>
            </div>
          </div>
        </motion.div>

        {/* meta: staggered rise after the image */}
        <div className="mt-5 border-t border-paper/25 pt-4">
          <div className="flex items-baseline justify-between gap-4 overflow-hidden">
            <motion.h3
              variants={{
                hidden: { y: '110%' },
                show: { y: '0%', transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
              }}
              className="display text-2xl transition-transform duration-500 group-hover:translate-x-3 md:text-3xl"
            >
              {p.title}
            </motion.h3>
            <motion.span
              variants={{
                hidden: { y: '130%' },
                show: { y: '0%', transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
              }}
              className="mono shrink-0 text-paper/50"
            >
              {p.year}
            </motion.span>
          </div>
          <motion.div
            variants={{
              hidden: { scaleX: 0 },
              show: { scaleX: 1, transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } },
            }}
            className="mt-3 origin-left border-t border-paper/10 pt-3"
          >
            <p className="mono text-paper/60">
              <ScrambleText rescrambleOnHover duration={700}>{p.cat}</ScrambleText>
            </p>
          </motion.div>
        </div>
      </a>
    </motion.article>
  );
}

function MasonryColumn({
  items,
  colIndex,
  progress,
}: {
  items: Project[];
  colIndex: number;
  progress: MotionValue<number>;
}) {
  // lerp-smoothed column drift
  const y = useSpring(useTransform(progress, [0, 1], [SPEEDS[colIndex] * -1, SPEEDS[colIndex]]), {
    stiffness: 60,
    damping: 24,
    mass: 0.6,
  });

  return (
    <motion.div
      style={{ y }}
      className={`flex flex-col gap-16 md:gap-24 ${colIndex === 1 ? 'md:pt-28' : colIndex === 2 ? 'md:pt-14' : ''}`}
    >
      {items.map((p, i) => (
        <Card key={p.title} p={p} index={colIndex + i * 3} colIndex={colIndex} />
      ))}
    </motion.div>
  );
}

export default function Works() {
  const { t } = useLang();
  const gridRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ['start end', 'end start'] });

  const [first, ...rest] = t.selectedWorks.split(' ');

  return (
    <section id="works" className="relative px-5 pb-28 pt-28 md:px-10 md:pt-40">
      <GlowLines />
      <Asterisk className="absolute right-6 top-10 h-16 w-16 text-paper/40 md:right-16 md:top-16 md:h-28 md:w-28" />
      <ZigZag className="absolute bottom-10 left-1/2 h-6 w-56 -translate-x-1/2 text-paper/30 md:w-80" />

      <div className="mb-14 flex items-end justify-between border-b border-paper/20 pb-6 md:mb-24">
        <h2 className="display text-[11vw] md:text-[6vw]">
          <SplitText key={first} mode="chars" stagger={0.035}>{first}</SplitText>{' '}
          <SplitText key={rest.join('')} mode="chars" stagger={0.035} delay={0.25} className="display-outline">
            {rest.join(' ')}
          </SplitText>
        </h2>
        <span className="mono mb-2 hidden text-paper/50 md:block">(2023 — 2025)</span>
      </div>

      {/* orchestrated masonry — columns drift at different lerped speeds */}
      <div ref={gridRef} className="grid grid-cols-1 gap-16 md:grid-cols-3 md:gap-10">
        {columns.map((col, i) => (
          <MasonryColumn key={i} items={col} colIndex={i} progress={scrollYProgress} />
        ))}
      </div>

      <CircuitPath className="mt-20 -mx-5 text-paper md:-mx-10 md:mt-32" />

      <PluckDivider label="Pluck me" className="mt-6 -mx-5 text-paper md:-mx-10 md:mt-10" />

      <div className="mt-10 flex justify-center md:mt-14" data-mono-start>
        <a href="#contact" data-cursor="→" className="btn-flat mono px-12 py-5 text-paper">
          {t.viewAll} ↗
        </a>
      </div>
    </section>
  );
}
