import { useEffect, useRef } from 'react';

/**
 * GlowLines — an overlay field of lines covering the whole Works grid.
 * - Lines warp fluidly around the cursor.
 * - A bright horizontal "scan line" sweeps through the section with scroll.
 * - When the lines (cursor field or scan line) touch a [data-glow] image,
 *   the image ignites: grayscale melts away and a white glow blooms.
 * Must be placed inside a position:relative parent.
 */
export default function GlowLines() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const parent = canvas.parentElement!;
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

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    window.addEventListener('mousemove', onMove);

    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    const SEGS = 100;
    const start = performance.now();

    const render = () => {
      const t = (performance.now() - start) / 1000;
      mouse.sx += (mouse.x - mouse.sx) * 0.12;
      mouse.sy += (mouse.y - mouse.sy) * 0.12;

      ctx.clearRect(0, 0, w, h);

      // ---- scroll-driven scan line ----
      const pRect = parent.getBoundingClientRect();
      const vh = window.innerHeight;
      const prog = clamp((vh * 0.85 - pRect.top) / (vh * 0.7 + pRect.height), 0, 1);
      const scanY = prog * h;

      // ---- line field ----
      const gap = 72;
      const count = Math.ceil(h / gap);
      const radius = 260;

      for (let i = 0; i <= count; i++) {
        const baseY = i * gap + gap / 2;
        // lines near the scan line ripple harder
        const dScan = Math.abs(baseY - scanY);
        const scanBoost = dScan < 180 ? (1 - dScan / 180) : 0;

        ctx.beginPath();
        for (let s = 0; s <= SEGS; s++) {
          const x = (s / SEGS) * w;
          let y =
            baseY +
            Math.sin(x * 0.006 + t * 0.7 + i * 0.5) * (2.5 + scanBoost * 10) +
            Math.sin(x * 0.02 - t * 1.4 + i) * scanBoost * 6;

          const dx = x - mouse.sx;
          const dy = baseY - mouse.sy;
          const dist = Math.hypot(dx, dy);
          if (dist < radius) {
            const force = (1 - dist / radius) ** 2;
            y += (dy / (Math.abs(dy) + 14)) * force * 80;
          }
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const dCursor = Math.abs(baseY - mouse.sy);
        const cursorGlow = dCursor < radius ? (1 - dCursor / radius) * 0.5 : 0;
        ctx.strokeStyle = `rgba(255,255,255,${0.08 + cursorGlow + scanBoost * 0.4})`;
        ctx.lineWidth = 1 + scanBoost * 0.6;
        ctx.stroke();
      }

      // ---- the scan line itself ----
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.15, 'rgba(255,255,255,0.9)');
      grad.addColorStop(0.85, 'rgba(255,255,255,0.9)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.shadowColor = 'rgba(255,255,255,0.9)';
      ctx.shadowBlur = 18;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(w, scanY);
      ctx.stroke();
      ctx.restore();
      // tick marks on the scan line
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      for (let x = 40; x < w; x += Math.max(120, w / 8)) {
        ctx.fillRect(x, scanY - 4, 1.5, 8);
      }

      // ---- ignite images the lines touch ----
      const cRect = canvas.getBoundingClientRect();
      const scanAbs = cRect.top + scanY;
      const els = parent.querySelectorAll<HTMLElement>('[data-glow]');
      els.forEach((el) => {
        const r = el.getBoundingClientRect();

        // proximity of cursor field (nearest point on rect)
        const nx = clamp(mouse.sx + cRect.left, r.left, r.right);
        const ny = clamp(mouse.sy + cRect.top, r.top, r.bottom);
        const dCur = Math.hypot(mouse.sx + cRect.left - nx, mouse.sy + cRect.top - ny);
        const gCur = clamp(1 - dCur / 240, 0, 1);

        // proximity of the scan line
        const dScanEl = scanAbs < r.top ? r.top - scanAbs : scanAbs > r.bottom ? scanAbs - r.bottom : 0;
        const gScan = clamp(1 - dScanEl / 160, 0, 1);

        const hovered = el.closest('.group')?.matches(':hover') ? 1 : 0;
        const g = Math.max(gCur, gScan, hovered);
        el.style.setProperty('--glow', g.toFixed(3));
        el.style.boxShadow =
          g > 0.02
            ? `0 0 ${(g * 70).toFixed(0)}px rgba(255,255,255,${(g * 0.35).toFixed(3)}), 0 0 ${(g * 18).toFixed(0)}px rgba(255,255,255,${(g * 0.25).toFixed(3)})`
            : 'none';
      });

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
    />
  );
}
