import { useInView } from '../../hooks/useInView.js';

const COLORS = {
  sunny: 'var(--color-sunny)',
  leaf: 'var(--color-leaf-light)',
  tomato: 'var(--color-tomato-light)',
  white: '#ffffff',
};

/**
 * Highlighter-pen effect: a colored stroke sweeps under the words when they scroll into view,
 * drawing the eye to the key phrase in a heading.
 *
 * @param {{ color?: 'sunny'|'leaf'|'tomato'|'white', className?: string, children: React.ReactNode }} props
 */
export function Marker({ color = 'sunny', className = '', children }) {
  const [ref, inView] = useInView({ threshold: 0.6 });
  return (
    <span ref={ref} className={`marker ${inView ? 'is-visible' : ''} ${className}`} style={{ '--marker-color': COLORS[color] }}>
      {children}
    </span>
  );
}
