import { useEffect, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

/**
 * Full-page SVG scroll art:
 * - A continuous line that draws itself from the very top of the page
 *   to the footer as you scroll, weaving left/right through sections.
 * - Node markers (circles / crosshairs) that pop in along the journey.
 * - A fixed scroll-progress ring with live percentage.
 * Rendered with mix-blend-difference so it stays visible on both the
 * black sections and the white Studio section.
 */

const NODES = [
  { x: 50, y: 78, r: 2.2 },   // hero exit
  { x: 12, y: 210, r: 2.8 },  // works start
  { x: 88, y: 340, r: 2.2 },  // mid works
  { x: 18, y: 470, r: 2.8 },  // works end
  { x: 82, y: 610, r: 2.2 },  // studio
  { x: 30, y: 760, r: 2.8 },  // contact
  { x: 50, y: 920, r: 3.4 },  // footer
];

// Winding path top → bottom in a 100 x 1000 coordinate space
const PATH = `
  M 50 0
  L 50 60
  C 50 100, 10 120, 12 170
  C 14 215, 60 230, 78 270
  C 96 310, 88 320, 88 340
  C 88 385, 20 400, 18 450
  C 16 495, 70 520, 82 570
  C 92 612, 82 630, 70 665
  C 56 705, 28 715, 30 760
  C 32 805, 60 830, 50 880
  L 50 1000
`;

export default function ScrollArt() {
  const [docH, setDocH] = useState(0);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 70, damping: 22, mass: 0.4 });

  // decorative rotation driven by scroll
  const spin = useTransform(scrollYProgress, [0, 1], [0, 360]);
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const measure = () => setDocH(document.documentElement.scrollHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    const unsub = scrollYProgress.on('change', (v) => setPct(Math.round(v * 100)));
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      unsub();
    };
  }, [scrollYProgress]);

  return (
    <>
      {/* ---- full-page self-drawing line ---- */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-30 w-full mix-blend-difference"
        style={{ height: docH || '100%' }}
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 100 1000"
          preserveAspectRatio="none"
          fill="none"
        >
          {/* ghost track */}
          <path
            d={PATH}
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
            strokeDasharray="2 6"
          />
          {/* drawn line */}
          <motion.path
            d={PATH}
            stroke="#ffffff"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            style={{ pathLength: progress }}
          />

          {/* node markers popping in along the journey */}
          {NODES.map((n, i) => {
            const at = (n.y / 1000) * 0.92;
            return <Node key={i} node={n} at={at} progress={progress} />;
          })}
        </svg>
      </div>

      {/* ---- fixed progress ring ---- */}
      <div className="pointer-events-none fixed bottom-6 right-5 z-50 hidden mix-blend-difference md:block">
        <svg width="72" height="72" viewBox="0 0 72 72" fill="none">
          <circle cx="36" cy="36" r="30" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
          <motion.circle
            cx="36"
            cy="36"
            r="30"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
            style={{ pathLength: progress, rotate: -90 }}
            transform-origin="36 36"
          />
          {/* rotating asterisk */}
          <motion.g style={{ rotate: spin }} transform-origin="36 36">
            {[0, 45, 90, 135].map((a) => (
              <line
                key={a}
                x1="36" y1="28" x2="36" y2="44"
                stroke="rgba(255,255,255,0.5)"
                strokeWidth="1"
                transform={`rotate(${a} 36 36)`}
              />
            ))}
          </motion.g>
        </svg>
        <span className="mono absolute inset-0 flex items-center justify-center text-[0.55rem] text-paper">
          {pct}%
        </span>
      </div>
    </>
  );
}

function Node({
  node,
  at,
  progress,
}: {
  node: { x: number; y: number; r: number };
  at: number;
  progress: ReturnType<typeof useSpring>;
}) {
  const scale = useTransform(progress, [at - 0.02, at + 0.03], [0, 1]);
  const rot = useTransform(progress, [at, 1], [0, 180]);

  return (
    <motion.g style={{ scale, rotate: rot }} transform-origin={`${node.x} ${node.y}`}>
      {/* outer ring — compensate for non-uniform viewBox scaling via ellipse */}
      <ellipse
        cx={node.x}
        cy={node.y}
        rx={node.r}
        ry={node.r * 0.62}
        stroke="#fff"
        strokeWidth="1"
        vectorEffect="non-scaling-stroke"
        fill="none"
      />
      <ellipse cx={node.x} cy={node.y} rx={node.r * 0.28} ry={node.r * 0.17} fill="#fff" />
      {/* crosshair ticks */}
      <line x1={node.x - node.r * 1.9} y1={node.y} x2={node.x - node.r * 1.2} y2={node.y} stroke="#fff" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1={node.x + node.r * 1.2} y1={node.y} x2={node.x + node.r * 1.9} y2={node.y} stroke="#fff" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </motion.g>
  );
}
