import { useEffect, useRef } from 'react';

/**
 * Abstract floating 3D rings spiral rendered on 2D canvas
 * with perspective projection. Monochrome wireframe.
 */
export default function RingsCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let w = 0, h = 0, dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const onMouse = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouse);

    const RINGS = 34;
    const SEGS = 90;
    const start = performance.now();

    const render = () => {
      const t = (performance.now() - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const base = Math.min(w, h) * 0.36;
      const fov = 560;

      // gentle rotation influenced by mouse
      const rotX = 0.9 + mouse.current.y * 0.18 + Math.sin(t * 0.15) * 0.08;
      const rotY = t * 0.18 + mouse.current.x * 0.25;

      const sinX = Math.sin(rotX), cosX = Math.cos(rotX);
      const sinY = Math.sin(rotY), cosY = Math.cos(rotY);

      for (let i = 0; i < RINGS; i++) {
        const p = i / RINGS;
        // spiral: rings travel along an axis while radius pulses
        const phase = (p * Math.PI * 2 + t * 0.35) % (Math.PI * 2);
        const axis = Math.sin(phase) * base * 0.85;
        const radius = base * (0.55 + 0.45 * Math.cos(phase * 0.5)) * (0.85 + 0.15 * Math.sin(t * 0.5 + i));
        const twist = p * Math.PI * 1.5 + t * 0.22;

        ctx.beginPath();
        for (let s = 0; s <= SEGS; s++) {
          const a = (s / SEGS) * Math.PI * 2;
          // ring in local space, slightly twisted
          let x = Math.cos(a) * radius;
          let y = Math.sin(a) * radius * Math.cos(twist * 0.3);
          let z = axis + Math.sin(a) * radius * Math.sin(twist * 0.3) * 0.4;

          // rotate Y
          let x1 = x * cosY - z * sinY;
          let z1 = x * sinY + z * cosY;
          // rotate X
          let y2 = y * cosX - z1 * sinX;
          let z2 = y * sinX + z1 * cosX;

          const scale = fov / (fov + z2 + base * 1.6);
          const px = cx + x1 * scale;
          const py = cy + y2 * scale;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        const depth = (Math.sin(phase) + 1) / 2;
        ctx.strokeStyle = `rgba(255,255,255,${0.05 + depth * 0.28})`;
        ctx.lineWidth = 0.6 + depth * 0.9;
        ctx.stroke();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouse);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
