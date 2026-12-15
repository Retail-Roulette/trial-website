/**
 * Decorative geometric shapes (circles, half-moons, squiggles, plus signs) used as playful accents.
 * They're purely visual, so they're hidden from screen readers and never block clicks.
 * Position them with Tailwind classes, e.g. <Shape type="circle" className="absolute top-10 left-4 h-16 w-16 text-sunny" />.
 * Shapes use currentColor, so a text-* class sets their color.
 */
const SHAPES = {
  circle: <circle cx="50" cy="50" r="50" fill="currentColor" />,
  ring: <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="14" />,
  half: <path d="M0 60 A50 50 0 0 1 100 60 Z" fill="currentColor" />,
  triangle: <path d="M50 6 L96 90 H4 Z" fill="currentColor" strokeLinejoin="round" />,
  plus: <path d="M38 0h24v38h38v24H62v38H38V62H0V38h38z" fill="currentColor" />,
  squiggle: (
    <path
      d="M4 50 C 16 20, 28 20, 38 50 S 60 80, 72 50 S 90 20, 96 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="10"
      strokeLinecap="round"
    />
  ),
  star: (
    <path
      d="M50 2 L61 38 L98 38 L68 60 L79 96 L50 74 L21 96 L32 60 L2 38 L39 38 Z"
      fill="currentColor"
      strokeLinejoin="round"
    />
  ),
};

/**
 * @param {{ type: keyof SHAPES, className?: string, drift?: boolean, delay?: number }} props
 *   drift  adds a slow floating motion (disabled automatically for reduced-motion users)
 */
export function Shape({ type, className = '', drift = false, delay = 0 }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`pointer-events-none ${drift ? 'shape-drift' : ''} ${className}`}
      style={drift ? { animationDelay: `${delay}s` } : undefined}
      aria-hidden="true"
      focusable="false"
    >
      {SHAPES[type]}
    </svg>
  );
}
