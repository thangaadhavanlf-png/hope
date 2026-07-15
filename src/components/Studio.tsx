import { motion } from 'framer-motion';
import { useLang } from '../lib/i18n';
import { ConcentricTarget } from './ScrollGlyphs';
import { InkFlowField } from './Particles';
import SplitText from './SplitText';
import Depth3DText from './Depth3DText';
import CountUp from './CountUp';
import { useRef } from 'react';
import { useScroll, useTransform, useSpring, useVelocity } from 'framer-motion';

export default function Studio() {
  const { t } = useLang();
  const stats = [
    { n: 9, suffix: '', label: t.yearsLabel },
    { n: 120, suffix: '+', label: t.projectsLabel },
    { n: 27, suffix: '', label: t.awardsLabel },
  ];
  const services = ['Brand Identity', 'Packaging', 'Editorial & Print', 'Web Design', 'Art Direction', 'Motion & 3D'];

  // scroll-velocity-reactive marquee: scrolling fast skews & shifts the band
  const marqueeRef = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const skew = useSpring(useTransform(velocity, [-2000, 0, 2000], [-8, 0, 8]), {
    stiffness: 120,
    damping: 30,
  });
  const { scrollYProgress } = useScroll({ target: marqueeRef, offset: ['start end', 'end start'] });
  const slide = useSpring(useTransform(scrollYProgress, [0, 1], ['0%', '-14%']), {
    stiffness: 60,
    damping: 24,
  });

  return (
    <section id="studio" className="border-y border-paper/15 bg-paper text-ink">
      {/* velocity-reactive marquee */}
      <div ref={marqueeRef} className="overflow-hidden border-b border-ink/10 py-4">
        <motion.div style={{ skewX: skew, x: slide }} className="marquee-track flex w-max whitespace-nowrap">
          {[0, 1].map((k) => (
            <span key={k} className="display flex text-3xl md:text-5xl">
              {Array.from({ length: 6 }).map((_, i) => (
                <span key={i} className="px-4">
                  LF_ & _LIMITED® <span className="display-outline" style={{ WebkitTextStroke: '1.5px #000' }}>Studio</span> —
                </span>
              ))}
            </span>
          ))}
        </motion.div>
      </div>

      <div className="relative grid grid-cols-1 gap-16 px-5 py-24 md:grid-cols-12 md:px-10 md:py-36">
        <InkFlowField className="absolute inset-0 h-full w-full opacity-50" count={320} />
        <ConcentricTarget className="absolute bottom-8 right-6 h-24 w-24 text-ink/25 md:bottom-16 md:right-16 md:h-40 md:w-40" />
        <div className="relative z-10 md:col-span-7">
          <div data-mono-end>
            <Depth3DText
              key={`title-${t.studioTitle}`}
              as="h2"
              className="display text-[9vw] md:text-[4.2vw]"
            >
              {t.studioTitle}
            </Depth3DText>
          </div>
          <SplitText
            key={`body-${t.studioTitle}`}
            as="p"
            mode="words"
            stagger={0.008}
            delay={0.2}
            className="mt-8 block max-w-xl text-base leading-relaxed text-ink/70 md:text-lg"
          >
            {t.studioBody}
          </SplitText>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14 grid grid-cols-3 gap-6 border-t border-ink/15 pt-8"
          >
            {stats.map((s) => (
              <div key={s.label}>
                <CountUp value={s.n} suffix={s.suffix} className="display text-4xl md:text-6xl" />
                <p className="mono mt-2 text-ink/50">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="relative z-10 md:col-span-4 md:col-start-9">
          <p className="mono mb-6 text-ink/50">({t.services})</p>
          <ul>
            {services.map((s, i) => (
              <motion.li
                key={s}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="group flex items-baseline justify-between border-t border-ink/15 py-4 last:border-b"
                data-cursor=""
              >
                <span className="display text-xl transition-transform duration-400 group-hover:translate-x-2 md:text-2xl">{s}</span>
                <span className="mono text-ink/40">0{i + 1}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
