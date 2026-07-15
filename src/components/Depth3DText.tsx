import { useEffect, useRef } from 'react';
import { createTimeline, splitText, stagger, utils } from 'animejs';

/**
 * Depth3DText — anime.js splitText with real 3D perspective.
 * The paragraph lives in a 600px-perspective space (preserve-3d).
 * On scroll into view, a timeline rotates the block in 3D while each
 * word flies in from z-depth with a random-origin stagger — the exact
 * splitText / stagger(…, { from: 'random' }) technique.
 * Pointer movement tilts the whole block on rotateX/rotateY.
 */
export default function Depth3DText({
  children,
  className = '',
  as: Tag = 'p',
  tilt = true,
}: {
  children: string;
  className?: string;
  as?: 'p' | 'h2' | 'h3';
  tilt?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const $wrap = wrapRef.current;
    const $text = textRef.current;
    if (!$wrap || !$text) return;

    $text.textContent = children;
    const split = splitText($text, {});

    // hide until in view
    utils.set(split.words, { opacity: 0, translateZ: '5rem' });
    utils.set($text, { rotateX: -14, rotateY: 10 });

    let played = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played) return;
        played = true;
        io.disconnect();

        createTimeline({ defaults: { ease: 'inOutQuad' } })
          .add($text, { rotateX: 0, rotateY: 0, duration: 1100 }, 0)
          .add(
            split.words,
            {
              translateZ: { from: '5rem', to: '0rem' },
              opacity: { from: 0, to: 1 },
              duration: 750,
              delay: stagger(40, { from: 'random' }),
            },
            0
          );
      },
      { rootMargin: '-12% 0px' }
    );
    io.observe($wrap);

    // pointer 3D tilt
    let raf = 0;
    const target = { rx: 0, ry: 0 };
    const cur = { rx: 0, ry: 0 };
    const loop = () => {
      cur.rx += (target.rx - cur.rx) * 0.08;
      cur.ry += (target.ry - cur.ry) * 0.08;
      if (played) {
        $text.style.transform = `rotateX(${cur.rx}deg) rotateY(${cur.ry}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    const onMove = (e: MouseEvent) => {
      const r = $wrap.getBoundingClientRect();
      target.ry = ((e.clientX - r.left) / r.width - 0.5) * 14;
      target.rx = -((e.clientY - r.top) / r.height - 0.5) * 10;
    };
    const onLeave = () => {
      target.rx = 0;
      target.ry = 0;
    };
    if (tilt) {
      raf = requestAnimationFrame(loop);
      $wrap.addEventListener('mousemove', onMove);
      $wrap.addEventListener('mouseleave', onLeave);
    }

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      $wrap.removeEventListener('mousemove', onMove);
      $wrap.removeEventListener('mouseleave', onLeave);
      split.revert();
    };
  }, [children, tilt]);

  return (
    <div ref={wrapRef} style={{ perspective: '600px' }}>
      <Tag
        ref={textRef as never}
        className={className}
        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
      >
        {children}
      </Tag>
    </div>
  );
}
