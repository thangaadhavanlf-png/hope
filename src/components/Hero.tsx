import { motion } from 'framer-motion';
import RingsCanvas from './RingsCanvas';
import { HeroFrame, HeroTicks, HeroCrosshair } from './HeroLines';
import { MorphPolygon } from './AnimeArt';
import ScrambleText from './ScrambleText';
import { useLang } from '../lib/i18n';

const lineAnim = {
  hidden: { y: '110%' },
  show: (i: number) => ({
    y: '0%',
    transition: { delay: 0.15 + i * 0.12, duration: 1, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export default function Hero() {
  const { t } = useLang();
  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pb-6 md:min-h-[112svh]"
    >
      <RingsCanvas />
      <HeroFrame />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/40 via-transparent to-ink/50" />
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.6, duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute right-8 top-[24%] z-10 hidden text-paper/50 md:block"
      >
        <MorphPolygon className="h-28 w-28 lg:h-36 lg:w-36" />
      </motion.div>
      <HeroCrosshair />
      <HeroTicks />

      {/* top meta row */}
      <div className="relative z-10 flex items-end justify-between px-5 pt-24 md:px-10 md:pt-28">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="mono text-paper/60"
        >
          <ScrambleText rescrambleOnHover>EST. 2016 — MILANO / AMSTERDAM</ScrambleText>
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.15, duration: 0.8 }}
          className="mono hidden text-paper/60 md:block"
        >
          <ScrambleText rescrambleOnHover duration={1100}>45.4642° N, 9.1900° E</ScrambleText>
        </motion.p>
      </div>

      {/* giant statement — full-bleed edge-to-edge */}
      <div className="relative z-10">
        <h1 className="display text-[17.5vw] leading-[0.84] md:text-[14vw]">
          <span className="block overflow-hidden px-5 md:px-10">
            <motion.span custom={0} variants={lineAnim} initial="hidden" animate="show" className="block">
              {t.heroLine1}
              <span className="align-top text-[0.22em]">®</span>
            </motion.span>
          </span>
          <span className="block overflow-hidden px-5 md:px-10">
            <motion.span
              custom={1}
              variants={lineAnim}
              initial="hidden"
              animate="show"
              className="display-outline block md:pl-[10vw]"
            >
              {t.heroLine2}
            </motion.span>
          </span>
          <span className="block overflow-hidden px-5 md:px-10">
            <motion.span custom={2} variants={lineAnim} initial="hidden" animate="show" className="block">
              {t.heroLine3}
            </motion.span>
          </span>
        </h1>

        {/* animated rule + sub copy row */}
        <div className="mt-8 px-5 md:mt-12 md:px-10">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.8, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="h-px w-full origin-left bg-paper/30"
          />
          <div className="mt-5 flex flex-col justify-between gap-4 md:flex-row md:items-start">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.8 }}
              className="mono max-w-md leading-relaxed text-paper/70"
            >
              {t.heroSub}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.15, duration: 0.8 }}
              className="mono flex items-center gap-8 text-paper/50"
            >
              <ScrambleText rescrambleOnHover>Branding</ScrambleText>
              <ScrambleText rescrambleOnHover duration={1000}>Packaging</ScrambleText>
              <ScrambleText rescrambleOnHover duration={1100}>Editorial</ScrambleText>
              <ScrambleText rescrambleOnHover duration={1200}>Web</ScrambleText>
            </motion.div>
          </div>
        </div>
      </div>

      {/* bottom row */}
      <div className="relative z-10 flex items-end justify-between px-5 pb-4 md:px-10">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="flex flex-col items-center gap-3"
        >
          <span className="mono text-paper/60">{t.scroll}</span>
          <div className="h-14 w-px overflow-hidden bg-paper/20">
            <div className="scroll-line h-full w-full bg-paper" />
          </div>
        </motion.div>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mono text-paper/60"
        >
          ↓ 06 {t.selectedWorks}
        </motion.span>
      </div>
    </section>
  );
}
