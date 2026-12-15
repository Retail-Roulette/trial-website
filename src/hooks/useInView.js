import { useEffect, useRef, useState } from 'react';

/**
 * Reports when an element scrolls into view, using IntersectionObserver
 * (far cheaper than listening to every scroll event).
 *
 * @param {object} [options]
 * @param {number} [options.threshold=0.2]  how much of the element must be visible (0–1)
 * @param {string} [options.rootMargin]      grow/shrink the viewport box, e.g. '0px 0px -10% 0px'
 * @param {boolean} [options.once=true]      stop watching after the first time it appears
 * @returns {[React.RefObject, boolean]}     attach the ref to the element; the boolean is true once visible
 */
export function useInView({ threshold = 0.2, rootMargin = '0px 0px -8% 0px', once = true } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    // Older browsers without IntersectionObserver just show everything.
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return [ref, inView];
}

/** True when the visitor has asked their OS to minimize animation. */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
