import { useLang } from '../lib/i18n';
import { Asterisk } from './ScrollGlyphs';

import ScrambleText from './ScrambleText';
import Depth3DText from './Depth3DText';

export default function Contact() {
  const { t } = useLang();
  return (
    <section id="contact" className="relative overflow-hidden px-5 py-28 md:px-10 md:py-44">
      <Asterisk className="pointer-events-none absolute -right-8 top-1/2 h-32 w-32 -translate-y-1/2 text-paper/20 md:right-10 md:h-56 md:w-56" />
      <p className="mono relative z-10 mb-10 text-paper/50 pointer-events-none">({t.menuContact})</p>
      <div className="relative z-10 max-w-5xl">
        <Depth3DText
          key={t.contactTitle}
          as="h2"
          className="display text-[12vw] md:text-[7vw]"
        >
          {t.contactTitle}
        </Depth3DText>
      </div>

      <div className="relative z-10 mt-16 flex flex-col gap-10 border border-paper/25 bg-ink/70 p-6 backdrop-blur-sm md:flex-row md:items-center md:justify-between md:p-10">
        <div className="relative z-10">
          <p className="mono mb-4 text-paper/50">(Email)</p>
          <a
            href="mailto:hello@lf-limited.studio"
            data-cursor="✉"
            className="group inline-block"
          >
            <span className="display-outline display block text-[7vw] transition-colors duration-500 group-hover:text-paper md:text-[3.2vw]" style={{ WebkitTextStroke: '1px #fff' }}>
              <ScrambleText rescrambleOnHover duration={1200}>{t.email}</ScrambleText>
            </span>
            <span className="mt-3 block h-px w-full origin-left scale-x-0 bg-paper transition-transform duration-500 group-hover:scale-x-100" />
          </a>
        </div>

        <div className="relative z-10 flex flex-col items-start gap-5 md:items-end">
          <a href="mailto:hello@lf-limited.studio" data-cursor="→" className="btn-flat mono px-10 py-4 text-paper">
            {t.contactCta} ↗
          </a>
          <div className="flex gap-3">
            {['Instagram', 'Behance', 'LinkedIn'].map((s) => (
              <a key={s} href="#contact" className="btn-flat mono px-4 py-2 text-paper/80" data-cursor="">
                {s}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
