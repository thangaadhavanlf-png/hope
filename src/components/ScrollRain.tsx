import { useEffect, useRef } from 'react';

/**
 * ScrollRain — SVG line rain driven by scrolling. Every scroll tick
 * spawns falling line streaks whose speed and count follow scroll
 * velocity; idle = no rain, fast scroll = downpour. Streaks fall,
 * stretch with speed, and fade out. Direction flips with scroll.
 */
type Drop = {
  el: SVGLineElement;
  x: number;
  y: number;
  len: number;
  speed: number;
  life: number;
  maxLife: number;
};

const MAX_DROPS = 90;

export default function ScrollRain() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current!;
    const ns = 'http://www.w3.org/2000/svg';
    const drops: Drop[] = [];
    const pool: SVGLineElement[] = [];

    let lastScroll = window.scrollY;
    let velocity = 0;
    let raf = 0;

    const getLine = () => {
      const el = pool.pop() ?? document.createElementNS(ns, 'line');
      el.setAttribute('stroke', 'currentColor');
      el.setAttribute('stroke-linecap', 'round');
      svg.appendChild(el);
      return el;
    };

    const release = (d: Drop) => {
      d.el.remove();
      pool.push(d.el);
    };

    const spawn = (v: number) => {
      if (drops.length >= MAX_DROPS) return;
      const dir = Math.sign(v) || 1;
      const mag = Math.min(Math.abs(v), 60);
      const el = getLine();
      const d: Drop = {
        el,
        x: Math.random() * window.innerWidth,
        y: dir > 0 ? -60 - Math.random() * 200 : window.innerHeight + 60 + Math.random() * 200,
        len: 24 + mag * 2.2 + Math.random() * 40,
        speed: dir * (10 + mag * 0.9 + Math.random() * 8),
        life: 0,
        maxLife: 50 + Math.random() * 40,
      };
      el.setAttribute('stroke-width', String(0.8 + Math.random() * 0.9));
      drops.push(d);
    };

    const tick = () => {
      const y = window.scrollY;
      const dy = y - lastScroll;
      lastScroll = y;
      // smooth velocity
      velocity += (dy - velocity) * 0.2;

      // spawn proportional to speed
      const speed = Math.abs(velocity);
      if (speed > 0.6) {
        const n = Math.min(6, Math.ceil(speed / 6));
        for (let i = 0; i < n; i++) spawn(velocity);
      }

      const H = window.innerHeight;
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.y += d.speed;
        d.life++;
        const fade = Math.max(0, 1 - d.life / d.maxLife);
        d.el.setAttribute('x1', String(d.x));
        d.el.setAttribute('x2', String(d.x));
        d.el.setAttribute('y1', String(d.y));
        d.el.setAttribute('y2', String(d.y + d.len * (d.speed > 0 ? 1 : -1)));
        d.el.setAttribute('opacity', String(fade * 0.8));
        if (d.life >= d.maxLife || d.y > H + 300 || d.y < -300) {
          release(d);
          drops.splice(i, 1);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      drops.forEach((d) => d.el.remove());
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[6] h-full w-full text-paper"
    />
  );
}
