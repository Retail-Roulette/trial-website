/**
 * "Skip to main content" link (WCAG 2.4.1 Bypass Blocks).
 * It's visually hidden until a keyboard user presses Tab, then it appears in the top-left corner.
 */
export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:font-semibold focus:text-cream focus:shadow-lg"
    >
      Skip to main content
    </a>
  );
}
