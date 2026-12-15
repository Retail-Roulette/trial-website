import { useState } from 'react';
import { useInView } from '../../hooks/useInView.js';

/**
 * Fades and lifts its content into place the first time it scrolls into view.
 * Use `delay` to stagger items in a row (e.g. 0, 100, 200 ms) so they arrive one after another.
 *
 * @param {object} props
 * @param {string} [props.as='div']  which HTML element to render (li, article, section…)
 * @param {number} [props.delay=0]   milliseconds to wait before animating
 * @param {string} [props.className]
 */
export function Reveal({ as: Tag = 'div', delay = 0, className = '', children, ...rest }) {
  const [ref, inView] = useInView();
  const [done, setDone] = useState(false);

  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? 'is-visible' : ''} ${done ? 'is-done' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms` }}
      // When the entrance finishes, remove the stagger delay so later hover effects aren't delayed.
      onTransitionEnd={(event) => {
        if (inView && event.target === event.currentTarget) setDone(true);
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
