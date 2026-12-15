/**
 * The small-label + serif-headline pattern at the top of every section.
 * Always renders an <h2>, keeping the page's heading outline in order (one <h1> in the hero, then <h2>s).
 *
 * @param {object} props
 * @param {string} props.id  id for the <h2>, so the <section> can reference it with aria-labelledby
 * @param {string} props.eyebrow  small uppercase label above the title
 * @param {React.ReactNode} props.title
 * @param {string} [props.description]
 * @param {'left'|'center'} [props.align]
 * @param {boolean} [props.inverted]  light text for dark backgrounds
 */
export function SectionHeading({ id, eyebrow, title, description, align = 'center', inverted = false }) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';
  return (
    <div className={`max-w-2xl ${alignment}`}>
      <p
        className={`text-xs font-bold tracking-[0.2em] uppercase ${inverted ? 'text-terracotta-light' : 'text-terracotta-dark'}`}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`mt-3 font-serif text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl ${
          inverted ? 'text-cream' : 'text-ink'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-4 text-base leading-relaxed sm:text-lg ${inverted ? 'text-cream/85' : 'text-ink-soft'}`}>
          {description}
        </p>
      )}
    </div>
  );
}
