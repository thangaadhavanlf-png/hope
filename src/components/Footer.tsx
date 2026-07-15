import { motion } from 'framer-motion';
import { useLang } from '../lib/i18n';
import { PluckDivider } from './InteractiveLines';

const chars = 'LF_&_LIMITED'.split('');

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="overflow-hidden px-5 pb-6 pt-4 md:px-10">
      <PluckDivider className="-mx-5 mb-6 text-paper md:-mx-10" />
      <div className="flex items-end justify-between">
        {/* orchestrated split wordmark — chars rise through mask with settle */}
        <motion.p
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-8% 0px' }}
          transition={{ staggerChildren: 0.06 }}
          className="display flex text-[11.5vw] leading-[0.8] md:text-[10vw]"
          aria-label="LF_ & _LIMITED"
        >
          {chars.map((c, i) => (
            <span key={i} className="inline-block overflow-hidden">
              <motion.span
                variants={{
                  hidden: { y: '110%', rotate: 8 },
                  show: {
                    y: '0%',
                    rotate: 0,
                    transition: { duration: 1, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
                className="inline-block origin-bottom-left"
              >
                {c}
              </motion.span>
            </span>
          ))}
          <motion.sup
            variants={{
              hidden: { opacity: 0, scale: 0 },
              show: { opacity: 1, scale: 1, transition: { delay: 0.6, duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
            }}
            className="text-[0.35em]"
          >
            ®
          </motion.sup>
        </motion.p>
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="mt-8 flex items-center justify-between border-t border-paper/10 pt-5"
      >
        <p className="mono text-paper/50">© 2025 LF_ & _LIMITED® — {t.footerRights}</p>
        <a href="#top" className="mono text-paper/50 transition-colors hover:text-paper" data-cursor="↑">
          Top ↑
        </a>
      </motion.div>
    </footer>
  );
}
