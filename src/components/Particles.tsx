import { useEffect, useRef } from 'react';

/* ================================================================
   SIMULATOR 1 — ConstellationField
   Physics: inertial particles with velocity damping, cursor gravity
   well (attracts at range / repels up close), neighbor linking lines
   whose opacity follows distance. Monochrome starfield tone.
   ================================================================ */
export function ConstellationField({
  className = '',
  count = 110,
  color = '255,255,255',
}: {
  className?: string;
  count?: number;
  color?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let w = 0, h = 0, dpr = 1;
    const mouse = { x: -9999, y: -9999 };

    type P = { x: number; y: number; vx: number; vy: number; r: number };
    let parts: P[] = [];

    const seed = () => {
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: 0.8 + Math.random() * 1.6,
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!parts.length) seed();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    window.addEventListener('mousemove', onMove);

    const LINK = 130;

    const render = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of parts) {
        // cursor gravity well: attract mid-range, repel close
        const dx = mouse.x - p.x;
        const dy = mouse.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 260) {
          const dir = d < 70 ? -1 : 1; // repel inside 70px, attract outside
          const f = dir * ((1 - d / 260) * 0.06);
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;

        // wrap
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
      }

      // links
      for (let i = 0; i < parts.length; i++) {
        for (let j = i + 1; j < parts.length; j++) {
          const a = parts[i], b = parts[j];
          const dx = a.x - b.x;
          if (dx > LINK || dx < -LINK) continue;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(${color},${(1 - d / LINK) * 0.16})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // dots
      for (const p of parts) {
        const dm = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        const glow = dm < 200 ? (1 - dm / 200) * 0.6 : 0;
        ctx.fillStyle = `rgba(${color},${0.35 + glow})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + glow * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
    };
  }, [count, color]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/* ================================================================
   SIMULATOR 2 — InkFlowField
   Physics: particles advected through a pseudo-curl-noise vector
   field, leaving fading trails (ink-in-water tone). Cursor injects
   a swirling vortex into the field.
   ================================================================ */
export function InkFlowField({
  className = '',
  count = 500,
  color = '0,0,0',
  fade = '255,255,255',
}: {
  className?: string;
  count?: number;
  color?: string;
  fade?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let w = 0, h = 0, dpr = 1;
    const mouse = { x: -9999, y: -9999 };

    type P = { x: number; y: number; px: number; py: number; life: number };
    let parts: P[] = [];

    const spawn = (p?: P): P => {
      const n: P = p ?? ({} as P);
      n.x = Math.random() * w;
      n.y = Math.random() * h;
      n.px = n.x;
      n.py = n.y;
      n.life = 60 + Math.random() * 160;
      return n;
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = `rgba(${fade},1)`;
      ctx.fillRect(0, 0, w, h);
      parts = Array.from({ length: count }, () => spawn());
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    window.addEventListener('mousemove', onMove);

    // layered-sine pseudo curl noise field
    const field = (x: number, y: number, t: number) => {
      const s = 0.0035;
      let a =
        Math.sin(x * s + t * 0.25) * Math.cos(y * s * 1.3 - t * 0.2) * Math.PI +
        Math.sin((x + y) * s * 0.5 + t * 0.15) * Math.PI * 0.5;

      // cursor vortex injection
      const dx = x - mouse.x;
      const dy = y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < 220 && d > 0.001) {
        const swirl = (1 - d / 220) * 2.4;
        a += (Math.atan2(dy, dx) + Math.PI / 2) * swirl - a * swirl * 0.5;
      }
      return a;
    };

    const start = performance.now();

    const render = () => {
      const t = (performance.now() - start) / 1000;

      // translucent wash = fading trails
      ctx.fillStyle = `rgba(${fade},0.06)`;
      ctx.fillRect(0, 0, w, h);

      ctx.lineWidth = 1;
      for (const p of parts) {
        const a = field(p.x, p.y, t);
        const sp = 1.4;
        p.px = p.x;
        p.py = p.y;
        p.x += Math.cos(a) * sp;
        p.y += Math.sin(a) * sp;
        p.life -= 1;

        const dm = Math.hypot(mouse.x - p.x, mouse.y - p.y);
        const glow = dm < 200 ? (1 - dm / 200) * 0.25 : 0;
        ctx.strokeStyle = `rgba(${color},${0.16 + glow})`;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        if (p.life <= 0 || p.x < -20 || p.x > w + 20 || p.y < -20 || p.y > h + 20) {
          spawn(p);
        }
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
    };
  }, [count, color, fade]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
