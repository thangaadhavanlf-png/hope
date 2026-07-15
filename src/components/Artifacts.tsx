import { motion } from 'framer-motion';
import { useLang } from '../lib/i18n';
import { InkFlowField } from './Particles';
import SplitText from './SplitText';
import ScrambleText from './ScrambleText';
import Depth3DText from './Depth3DText';

/**
 * Artifacts — physical residue of the studio's process, floating on an
 * ink-flow particle field. The tone here is softer: paper white, drifting
 * ink filaments, polaroid-like tilted frames with tape marks.
 */
export default function Artifacts() {
  const { t } = useLang();

  const items = [
    { img: '/artifacts/a1.jpg', caption: t.artifact1, tilt: '-2.5deg', y: 'md:mt-0' },
    { img: '/artifacts/a2.jpg', caption: t.artifact2, tilt: '1.8deg', y: 'md:mt-20' },
    { img: '/artifacts/a3.jpg', caption: t.artifact3, tilt: '-1.2deg', y: 'md:mt-8' },
  ];

  return (
    <section id="artifacts" className="relative overflow-hidden border-y border-ink/10 bg-paper text-ink">
      {/* ink-in-water particle simulation */}
      <InkFlowField className="absolute inset-0 h-full w-full opacity-70" count={420} />

      <div className="relative z-10 px-5 py-24 md:px-10 md:py-36">
        <div className="mb-4 flex items-end justify-between">
          <SplitText
            key={t.artifactsTitle}
            as="h2"
            mode="chars"
            stagger={0.03}
            className="display block text-[11vw] md:text-[6vw]"
          >
            {t.artifactsTitle}
          </SplitText>
          <span className="mono mb-2 hidden text-ink/40 md:block">(Process)</span>
        </div>
        <p className="mono max-w-md text-ink/60">
          <ScrambleText duration={1200}>{t.artifactsSub}</ScrambleText>
        </p>

        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {items.map((a, i) => (
            <motion.figure
              key={a.img}
              initial={{ opacity: 0, y: 60, rotate: 0 }}
              whileInView={{ opacity: 1, y: 0, rotate: parseFloat(a.tilt) }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ delay: i * 0.15, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ rotate: 0, scale: 1.02 }}
              className={`group relative bg-white p-3 pb-14 shadow-[0_18px_50px_rgba(0,0,0,0.18)] ${a.y}`}
              data-cursor="✦"
            >
              {/* tape */}
              <span className="absolute -top-3 left-1/2 z-10 h-6 w-24 -translate-x-1/2 rotate-[-3deg] bg-ink/10 backdrop-blur-[1px]" />
              <div className="relative aspect-[4/5] overflow-hidden">
                <img
                  src={a.img}
                  alt={a.caption}
                  loading="lazy"
                  className="h-full w-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0"
                />
              </div>
              <figcaption className="mono absolute bottom-4 left-4 right-4 flex items-baseline justify-between text-ink/60">
                <span>{a.caption}</span>
                <span className="opacity-50">N.{String(i + 1).padStart(3, '0')}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        {/* colophon — brief description of this website */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10% 0px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-24 grid grid-cols-1 gap-8 border-t border-ink/15 pt-10 md:grid-cols-12 md:mt-32"
        >
          <div className="md:col-span-3">
            <p className="mono text-ink/50">({t.colophonTitle})</p>
          </div>
          <div className="md:col-span-7">
            <Depth3DText
              key={t.colophonBody}
              as="p"
              className="text-base leading-relaxed text-ink/75 md:text-xl"
            >
              {t.colophonBody}
            </Depth3DText>
            <div className="mono mt-8 flex flex-wrap gap-x-8 gap-y-2 text-ink/40">
              <span>React 19</span>
              <span>Canvas 2D</span>
              <span>GSAP ScrollTrigger</span>
              <span>Lenis</span>
              <span>anime.js</span>
              <span>Framer Motion</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
