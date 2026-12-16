/**
 * Brand mark: the Marlowby box logo (an open box with a city skyline, Capitol dome, map pin and "M") plus the wordmark.
 * The image has empty alt text because the "Marlowby" wordmark next to it already gives the name.
 * BASE_URL keeps the path right on GitHub Pages, where the site lives under /trial-website/.
 *
 * @param {{ inverted?: boolean }} props  inverted = light text for dark backgrounds
 */
export function Logo({ inverted = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        src={`${import.meta.env.BASE_URL}logo.png`}
        alt=""
        width="45"
        height="44"
        className={`h-11 w-auto shrink-0 ${inverted ? 'rounded-xl bg-cream p-1' : ''}`}
        decoding="async"
      />
      <span className={`font-display text-2xl font-semibold tracking-tight ${inverted ? 'text-cream' : 'text-ink'}`}>
        Marlowby
      </span>
    </span>
  );
}
