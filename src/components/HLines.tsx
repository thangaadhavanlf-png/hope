/**
 * HLines — fixed overlay of transparent horizontal hairlines spanning
 * the viewport, giving the whole site a subtle editorial grid rhythm.
 */
export default function HLines() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[4] text-paper"
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, currentColor 0 1px, transparent 1px calc(100svh / 8))',
        opacity: 0.05,
      }}
    />
  );
}
