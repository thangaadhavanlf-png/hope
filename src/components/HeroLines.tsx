import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/**
 * HeroLines — layered SVG line architecture for the hero:
 * - Perspective "floor" grid converging to a vanishing point.
 * - Diagonal cross-beams drawing themselves on load.
 * - Corner crosshairs + frame ticks (viewfinder aesthetic).
 * - A vertical + horizontal cursor-tracking crosshair with coordinates.
 */

export function HeroFrame() {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    show: (d: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: { delay: d, duration: 1.4, ease: [0.22, 1, 0.36, 1] as const },
    }),
  };

  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      {/* perspective floor grid — verticals converging to center */}
      {[8, 20, 32, 44, 56, 68, 80, 92].map((x, i) => (
        <motion.line
          key={`v${x}`}
          x1={x} y1={100} x2={50 + (x - 50) * 0.18} y2={62}
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          variants={draw}
          initial="hidden"
          animate="show"
          custom={0.8 + i * 0.05}
        />
      ))}
      {/* floor horizontals with perspective spacing */}
      {[64, 67, 71, 76.5, 84, 94].map((y, i) => (
        <motion.line
          key={`h${y}`}
          x1={0} y1={y} x2={100} y2={y}
          stroke={`rgba(255,255,255,${0.05 + i * 0.018})`}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          variants={draw}
          initial="hidden"
          animate="show"
          custom={1.1 + i * 0.06}
        />
      ))}

      {/* diagonal cross-beams */}
      <motion.line
        x1={0} y1={0} x2={38} y2={100}
        stroke="rgba(255,255,255,0.08)" strokeWidth="1" vectorEffect="non-scaling-stroke"
        variants={draw} initial="hidden" animate="show" custom={0.5}
      />
      <motion.line
        x1={100} y1={0} x2={62} y2={100}
        stroke="rgba(255,255,255,0.08)" strokeWidth="1" vectorEffect="non-scaling-stroke"
        variants={draw} initial="hidden" animate="show" custom={0.6}
      />
      <motion.line
        x1={0} y1={38} x2={100} y2={30}
        stroke="rgba(255,255,255,0.12)" strokeWidth="1" vectorEffect="non-scaling-stroke"
        variants={draw} initial="hidden" animate="show" custom={0.4}
      />
    </svg>
  );
}

export function HeroTicks() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      {/* corner crosshairs */}
      {[
        { x: '24px', y: '88px' },
        { x: 'calc(100% - 24px)', y: '88px' },
        { x: '24px', y: 'calc(100% - 24px)' },
        { x: 'calc(100% - 24px)', y: 'calc(100% - 24px)' },
      ].map((c, i) => (
        <g key={i}>
          <line x1={c.x} y1={`calc(${c.y} - 10px)`} x2={c.x} y2={`calc(${c.y} + 10px)`} stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
          <line x1={`calc(${c.x} - 10px)`} y1={c.y} x2={`calc(${c.x} + 10px)`} y2={c.y} stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

export function HeroCrosshair() {
  const vRef = useRef<SVGLineElement>(null);
  const hRef = useRef<SVGLineElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const labelRef = useRef<SVGTextElement>(null);
  const pos = useRef({ x: -200, y: -200, sx: -200, sy: -200 });

  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    let raf = 0;
    const onMove = (e: MouseEvent) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
    };
    window.addEventListener('mousemove', onMove);

    const loop = () => {
      const p = pos.current;
      p.sx += (p.x - p.sx) * 0.1;
      p.sy += (p.y - p.sy) * 0.1;
      if (vRef.current) {
        vRef.current.setAttribute('x1', String(p.sx));
        vRef.current.setAttribute('x2', String(p.sx));
      }
      if (hRef.current) {
        hRef.current.setAttribute('y1', String(p.sy));
        hRef.current.setAttribute('y2', String(p.sy));
      }
      if (dotRef.current) {
        dotRef.current.setAttribute('cx', String(p.sx));
        dotRef.current.setAttribute('cy', String(p.sy));
      }
      if (labelRef.current) {
        labelRef.current.setAttribute('x', String(p.sx + 14));
        labelRef.current.setAttribute('y', String(p.sy - 12));
        labelRef.current.textContent = `X:${Math.round(p.sx)} Y:${Math.round(p.sy)}`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <svg className="pointer-events-none absolute inset-0 hidden h-full w-full md:block" aria-hidden="true">
      <line ref={vRef} x1="-200" y1="0" x2="-200" y2="100%" stroke="rgba(255,255,255,0.16)" strokeWidth="1" strokeDasharray="6 6" />
      <line ref={hRef} x1="0" y1="-200" x2="100%" y2="-200" stroke="rgba(255,255,255,0.16)" strokeWidth="1" strokeDasharray="6 6" />
      <circle ref={dotRef} cx="-200" cy="-200" r="3" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1" />
      <text
        ref={labelRef}
        fill="rgba(255,255,255,0.45)"
        style={{ fontFamily: 'IBM Plex Mono, monospace', fontSize: '9px', letterSpacing: '0.1em' }}
      />
    </svg>
  );
}
