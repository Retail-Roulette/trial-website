import { Reveal } from './Reveal.jsx';

/** Eyebrow pill colors. Each pairing passes WCAG AA contrast. */
const EYEBROW_TONES = {
  tomato: 'bg-tomato-light text-tomato-dark',
  leaf: 'bg-leaf-light text-leaf-dark',
  sunny: 'bg-sunny text-ink',
  white: 'bg-white text-ink',
};

/**
 * The colored-pill label + big rounded headline at the top of every section.
 * Always renders an <h2>, keeping the page's heading outline in order (one <h1> in the hero, then <h2>s).
 * The whole block fades up into place when it scrolls into view.
 *
 * @param {object} props
 * @param {string} props.id  id for the <h2>, so the <section> can reference it with aria-labelledby
 * @param {string} props.eyebrow  short label above the title
 * @param {React.ReactNode} props.title
 * @param {string} [props.description]
 * @param {'left'|'center'} [props.align]
 * @param {boolean} [props.inverted]  white text for colored or dark backgrounds
 * @param {'tomato'|'leaf'|'sunny'|'white'} [props.tone]  eyebrow pill color
 */
export function SectionHeading({ id, eyebrow, title, description, align = 'center', inverted = false, tone = 'tomato' }) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';
  return (
    <Reveal className={`max-w-3xl ${alignment}`}>
      <p className={`inline-block rounded-full px-4 py-1.5 text-xs font-extrabold tracking-[0.18em] uppercase ${EYEBROW_TONES[tone]}`}>
        {eyebrow}
      </p>
      <h2
        id={id}
        className={`mt-4 font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl ${
          inverted ? 'text-white' : 'text-ink'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p className={`mt-5 text-base leading-relaxed sm:text-lg ${inverted ? 'text-white' : 'text-ink-soft'}`}>{description}</p>
      )}
    </Reveal>
  );
}
