/**
 * Brand mark: a postage-stamp square with a perforated border around an open box.
 * The SVG is decorative (aria-hidden) because the "Marlowby" wordmark next to it carries the name.
 *
 * @param {{ inverted?: boolean }} props  inverted = light text for dark backgrounds
 */
export function Logo({ inverted = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" width="36" height="36" className="h-9 w-9 shrink-0" aria-hidden="true" focusable="false">
        <rect x="2" y="2" width="36" height="36" rx="7" fill="#CF2A2A" />
        <rect
          x="5.5"
          y="5.5"
          width="29"
          height="29"
          rx="4"
          fill="none"
          stroke="#FAF8F5"
          strokeWidth="1.4"
          strokeDasharray="2 2.2"
        />
        <path
          d="M12 16.5 20 12.5 28 16.5 28 25.5 20 29.5 12 25.5Z M12 16.5 20 20.5 28 16.5 M20 20.5V29.5"
          fill="none"
          stroke="#FAF8F5"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`font-display text-2xl font-semibold tracking-tight ${inverted ? 'text-cream' : 'text-ink'}`}>
        Marlowby
      </span>
    </span>
  );
}
