import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLang } from '../lib/i18n';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { t, lang, toggle } = useLang();

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const links = [
    { label: t.menuWorks, href: '#works', num: '01' },
    { label: t.menuStudio, href: '#studio', num: '02' },
    { label: t.menuContact, href: '#contact', num: '03' },
  ];

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 mix-blend-difference">
        <div className="flex items-center justify-between px-5 py-5 md:px-10">
          <a href="#top" className="display text-lg tracking-tight text-paper md:text-xl" data-cursor="">
            LF_<span className="mx-1 opacity-60">&</span>_LIMITED<sup className="text-[0.5em]">®</sup>
          </a>
          <span className="mono hidden -translate-x-6 text-paper/50 md:block">By Thangam — Milano / Amsterdam</span>
          <button
            onClick={() => setOpen(!open)}
            aria-label="Menu"
            data-cursor=""
            className="group relative flex h-10 w-12 flex-col items-end justify-center gap-[7px]"
          >
            <span className={`h-[2px] bg-paper transition-all duration-500 ${open ? 'w-8 translate-y-[4.5px] rotate-45' : 'w-8 group-hover:w-5'}`} />
            <span className={`h-[2px] bg-paper transition-all duration-500 ${open ? 'w-8 -translate-y-[4.5px] -rotate-45' : 'w-5 group-hover:w-8'}`} />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-paper text-ink"
          >
            <div />
            <nav className="px-5 md:px-10">
              {links.map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ y: 80, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 + i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="border-t border-ink/15"
                >
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    data-cursor="→"
                    className="group flex items-baseline justify-between py-4 md:py-6"
                  >
                    <span className="display text-[13vw] leading-none transition-transform duration-500 group-hover:translate-x-4 md:text-[6.5vw]">
                      {l.label}
                    </span>
                    <span className="mono text-ink/40">/{l.num}</span>
                  </a>
                </motion.div>
              ))}
              <div className="border-t border-ink/15" />
            </nav>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex items-center justify-between px-5 pb-8 md:px-10"
            >
              <span className="mono text-ink/50">Milano — Amsterdam</span>
              <button
                onClick={toggle}
                data-cursor=""
                className="mono flex items-center gap-2 border border-ink px-6 py-3 transition-colors hover:bg-ink hover:text-paper"
              >
                <span className={lang === 'IT' ? 'font-medium' : 'opacity-40'}>IT</span>
                <span className="opacity-40">/</span>
                <span className={lang === 'EN' ? 'font-medium' : 'opacity-40'}>EN</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
