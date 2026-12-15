import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, useInView } from '../../hooks/useInView.js';

/** Ease-out cubic: counts quickly at first, then slows as it lands on the final number. */
const easeOut = (t) => 1 - (1 - t) ** 3;

/**
 * Animated number. It counts up from 0 the first time it scrolls into view, and animates
 * smoothly from the old value to the new one whenever `value` changes (like when a price updates).
 *
 * Screen readers get the final value right away from a visually hidden copy;
 * the animated digits are hidden from them so they aren't read out mid-count.
 *
 * @param {object} props
 * @param {number} props.value                  the number to land on
 * @param {(n: number) => string} [props.format] turns the in-between number into text (defaults to whole numbers with commas)
 * @param {number} [props.duration=1400]         animation length in ms
 * @param {string} [props.className]
 */
export function CountUp({ value, format = (n) => Math.round(n).toLocaleString('en-US'), duration = 1400, className = '' }) {
  const [ref, inView] = useInView({ threshold: 0.5 });
  const [display, setDisplay] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    if (!inView) return undefined;
    if (prefersReducedMotion()) {
      current.current = value;
      setDisplay(value);
      return undefined;
    }

    const from = current.current;
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const t = Math.min(1, (now - start) / duration);
      const next = from + (value - from) * easeOut(t);
      current.current = next;
      setDisplay(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      <span aria-hidden="true">{format(display)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
