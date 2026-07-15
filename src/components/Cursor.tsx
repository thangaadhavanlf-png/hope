import { useEffect, useRef, useState } from 'react';

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [hovering, setHovering] = useState(false);
  const pos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const move = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      const target = (e.target as HTMLElement).closest('[data-cursor], a, button') as HTMLElement | null;
      if (target) {
        setHovering(true);
        setLabel(target.getAttribute('data-cursor') || '');
      } else {
        setHovering(false);
        setLabel('');
      }
    };

    let raf = 0;
    const loop = () => {
      ringPos.current.x += (pos.current.x - ringPos.current.x) * 0.16;
      ringPos.current.y += (pos.current.y - ringPos.current.y) * 0.16;
      if (dot.current)
        dot.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px) translate(-50%,-50%)`;
      if (ring.current)
        ring.current.style.transform = `translate(${ringPos.current.x}px, ${ringPos.current.y}px) translate(-50%,-50%)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener('mousemove', move);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', move);
    };
  }, []);

  return (
    <>
      <div
        ref={dot}
        className="pointer-events-none fixed left-0 top-0 z-[100] hidden h-2 w-2 rounded-full bg-paper mix-blend-difference md:block"
      />
      <div
        ref={ring}
        className={`pointer-events-none fixed left-0 top-0 z-[99] hidden items-center justify-center rounded-full mix-blend-difference transition-[width,height,background] duration-300 md:flex ${
          label
            ? 'h-20 w-20 bg-paper'
            : hovering
              ? 'h-14 w-14 border border-paper bg-transparent'
              : 'h-9 w-9 border border-paper bg-transparent'
        }`}
      >
        {label && (
          <span className="mono text-[0.6rem] font-medium text-ink">{label}</span>
        )}
      </div>
    </>
  );
}
