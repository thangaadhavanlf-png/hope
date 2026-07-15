import { useEffect, useRef } from 'react';
import { animate, svg } from 'animejs';

/* ================================================================
   LiquidFilter — global feTurbulence/feDisplacementMap filter,
   perpetually animated by anime.js. Applied to project images on
   hover via CSS `filter: url(#liquidFX)` — the image ripples like
   liquid while the grayscale melts away.
   ================================================================ */
export function LiquidFilter() {
  useEffect(() => {
    const anim = animate(['#liquidFX feTurbulence', '#liquidFX feDisplacementMap'], {
      baseFrequency: 0.012,
      scale: 22,
      alternate: true,
      loop: true,
      duration: 2200,
      ease: 'inOutSine',
    });
    return () => {
      anim.cancel();
    };
  }, []);

  return (
    <svg className="pointer-events-none absolute h-0 w-0" aria-hidden="true">
      <defs>
        <filter id="liquidFX">
          <feTurbulence type="fractalNoise" baseFrequency="0.004" numOctaves="2" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/* ================================================================
   MorphPolygon — a wireframe hexagon that continuously morphs into
   a collapsed star and back (anime.js points morphing).
   ================================================================ */
export function MorphPolygon({ className = '' }: { className?: string }) {
  const ref = useRef<SVGPolygonElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const anim = animate(ref.current, {
      points: '64 68.64 8.574 100 63.446 67.68 64 4 64.554 67.68 119.426 100',
      alternate: true,
      loop: true,
      duration: 2600,
      ease: 'inOutQuad',
    });
    const spin = animate(ref.current.parentElement as unknown as SVGElement, {
      rotate: 360,
      duration: 24000,
      loop: true,
      ease: 'linear',
    });
    return () => {
      anim.cancel();
      spin.cancel();
    };
  }, []);

  return (
    <svg viewBox="0 0 128 128" fill="none" className={className} aria-hidden="true">
      <g style={{ transformOrigin: '64px 64px' }}>
        <polygon
          ref={ref}
          points="64 128 8.574 96 8.574 32 64 0 119.426 32 119.426 96"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          strokeLinejoin="round"
        />
      </g>
      <circle cx="64" cy="64" r="3" fill="currentColor" />
    </svg>
  );
}

/* ================================================================
   CircuitPath — a full-width waveform track. A diamond "probe"
   travels the path via anime.js motion path while the line draws
   itself in sync (svg.createDrawable + svg.createMotionPath).
   ================================================================ */
export function CircuitPath({ className = '' }: { className?: string }) {
  const pathRef = useRef<SVGPathElement>(null);
  const probeRef = useRef<SVGGElement>(null);

  useEffect(() => {
    if (!pathRef.current || !probeRef.current) return;
    const DUR = 9000;

    const travel = animate(probeRef.current, {
      ease: 'linear',
      duration: DUR,
      loop: true,
      ...svg.createMotionPath(pathRef.current),
    });

    const [drawable] = svg.createDrawable(pathRef.current);
    drawable.draw = '0 0';
    const draw = animate(drawable, {
      draw: ['0 0', '0 1', '1 1'],
      ease: 'linear',
      duration: DUR,
      loop: true,
    });

    return () => {
      travel.cancel();
      draw.cancel();
    };
  }, []);

  return (
    <div className={`pointer-events-none ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 140" fill="none" className="w-full" preserveAspectRatio="none">
        {/* ghost track */}
        <path
          d="M 0 70 L 150 70 L 190 25 L 260 115 L 330 25 L 400 115 L 440 70 L 620 70 L 660 30 L 700 70 L 900 70 L 940 110 L 980 70 L 1200 70"
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
        {/* drawn line */}
        <path
          ref={pathRef}
          d="M 0 70 L 150 70 L 190 25 L 260 115 L 330 25 L 400 115 L 440 70 L 620 70 L 660 30 L 700 70 L 900 70 L 940 110 L 980 70 L 1200 70"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* traveling probe */}
        <g ref={probeRef}>
          <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" fill="currentColor" />
          <circle r="14" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" fill="none" />
        </g>
      </svg>
    </div>
  );
}
