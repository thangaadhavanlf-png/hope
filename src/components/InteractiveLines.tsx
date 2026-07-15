import { useEffect, useRef } from 'react';

/* ================================================================
   ElasticLine — a horizontal "string" you can pluck with the cursor.
   The line bends toward the pointer while hovering and snaps back
   with a springy oscillation on leave. Pure rAF spring physics.
   ================================================================ */
export function ElasticLine({ className = '' }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const el = wrap.current!;
    const p = path.current!;
    let raf = 0;
    let hovering = false;

    // spring state for the bezier control point (y offset + x position)
    let cy = 0, vy = 0, targetY = 0;
    let cx = 0.5, targetX = 0.5;

    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const relX = (e.clientX - r.left) / r.width;
      const relY = e.clientY - (r.top + r.height / 2);
      // only "grab" the string when the cursor is near it
      if (Math.abs(relY) < r.height / 2) {
        hovering = true;
        targetX = Math.min(0.9, Math.max(0.1, relX));
        targetY = Math.max(-r.height, Math.min(r.height, relY * 2.2));
      }
    };
    const onLeave = () => {
      hovering = false;
      targetY = 0;
    };

    const tick = () => {
      // stiff spring while grabbed, loose bouncy spring on release
      const k = hovering ? 0.18 : 0.045;
      const damp = hovering ? 0.62 : 0.9;
      vy += (targetY - cy) * k;
      vy *= damp;
      cy += vy;
      cx += (targetX - cx) * 0.15;

      const r = el.getBoundingClientRect();
      const w = r.width || 1;
      const mid = 50;
      p.setAttribute(
        'd',
        `M 0 ${mid} Q ${cx * w} ${mid + cy} ${w} ${mid}`
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <div ref={wrap} className={`relative h-24 w-full ${className}`} aria-hidden="true">
      <svg className="absolute inset-0 h-full w-full overflow-visible" preserveAspectRatio="none">
        <path
          ref={path}
          d="M 0 50 Q 300 50 600 50"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/* ================================================================
   LineField — an immersive field of horizontal lines that warp and
   repel around the cursor like a magnetic fluid. Canvas-based for
   performance. Monochrome.
   ================================================================ */
export function LineField({
  className = '',
  lines = 24,
  color = '255,255,255',
}: {
  className?: string;
  lines?: number;
  color?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let w = 0, h = 0, dpr = 1;
    const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Track on window so overlaid text/links never block the interaction
    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x >= -80 && x <= r.width + 80 && y >= -80 && y <= r.height + 80) {
        mouse.x = x;
        mouse.y = y;
      } else {
        mouse.x = -9999;
        mouse.y = -9999;
      }
    };
    window.addEventListener('mousemove', onMove);

    const SEGS = 110;
    const start = performance.now();

    const render = () => {
      const t = (performance.now() - start) / 1000;
      // smooth-follow the cursor for fluid trailing warp
      mouse.sx += (mouse.x - mouse.sx) * 0.12;
      mouse.sy += (mouse.y - mouse.sy) * 0.12;

      ctx.clearRect(0, 0, w, h);
      const radius = Math.min(w, h) * 0.35;

      for (let i = 0; i < lines; i++) {
        const baseY = (h / (lines + 1)) * (i + 1);
        ctx.beginPath();
        for (let s = 0; s <= SEGS; s++) {
          const x = (s / SEGS) * w;
          // idle breathing wave
          let y = baseY + Math.sin(x * 0.008 + t * 0.8 + i * 0.45) * 3;

          // cursor repulsion with smooth gaussian-ish falloff
          const dx = x - mouse.sx;
          const dy = baseY - mouse.sy;
          const dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const force = (1 - dist / radius) ** 2;
            y += (dy / (Math.abs(dy) + 12)) * force * 70;
          }
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        // lines near cursor glow brighter
        const dLine = Math.abs(baseY - mouse.sy);
        const glow = dLine < radius ? (1 - dLine / radius) * 0.55 : 0;
        ctx.strokeStyle = `rgba(${color},${0.14 + glow})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
    };
  }, [lines, color]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/* ================================================================
   PluckDivider — labeled section divider built on ElasticLine with
   crosshair end-caps. Invites interaction.
   ================================================================ */
export function PluckDivider({
  label,
  className = '',
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div className={`relative px-5 md:px-10 ${className}`} data-cursor="✦">
      <div className="flex items-center gap-4">
        <span className="h-2 w-2 shrink-0 rotate-45 border border-current opacity-50" />
        <ElasticLine className="flex-1" />
        <span className="h-2 w-2 shrink-0 rotate-45 border border-current opacity-50" />
      </div>
      {label && (
        <span className="mono pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 px-3 opacity-40">
          {label}
        </span>
      )}
    </div>
  );
}
