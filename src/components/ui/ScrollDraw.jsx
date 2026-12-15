import { useEffect, useRef } from 'react';
import { prefersReducedMotion, useInView } from '../../hooks/useInView.js';

/**
 * A hand-drawn style arrow or connector line that draws itself.
 *
 *   trigger="scroll"  the line grows in step with scrolling, which ties the drawing to the reader's progress
 *   trigger="view"    the line draws once, on its own, when it first appears (good for things above the fold)
 *
 * How the drawing trick works: pathLength="1" makes the path's length exactly 1 unit, so a dash of
 * length 1 with dashoffset 1 hides it completely, and dashoffset 0 shows it completely. Anything in
 * between draws part of the line.
 *
 * @param {object} props
 * @param {string} props.d          SVG path data for the line
 * @param {string} [props.head]     SVG path data for the arrowhead (shown once the line finishes)
 * @param {string} props.viewBox
 * @param {string} [props.color]
 * @param {number} [props.strokeWidth]
 * @param {'scroll'|'view'} [props.trigger]
 * @param {string} [props.className]
 */
export function ScrollDraw({ d, head, viewBox, color = 'currentColor', strokeWidth = 3, trigger = 'scroll', className = '' }) {
  const pathRef = useRef(null);
  const headRef = useRef(null);
  const [viewRef, inView] = useInView({ threshold: 0.5 });

  // Applies a drawing progress from 0 (hidden) to 1 (fully drawn) directly to the SVG.
  const apply = (progress) => {
    if (pathRef.current) pathRef.current.style.strokeDashoffset = `${1 - progress}`;
    headRef.current?.classList.toggle('is-visible', progress > 0.96);
  };

  useEffect(() => {
    if (prefersReducedMotion()) {
      apply(1);
      return undefined;
    }

    if (trigger === 'view') {
      if (!inView) return undefined;
      let frame;
      let start;
      const tick = (now) => {
        start ??= now;
        const t = Math.min(1, (now - start) / 900);
        apply(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(frame);
    }

    // trigger === 'scroll': progress follows the element's position in the viewport.
    // 0 when it enters near the bottom of the screen, 1 by the time it reaches the upper-middle.
    let frame = null;
    const update = () => {
      frame = null;
      const element = viewRef.current;
      if (!element) return;
      const { top } = element.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.92 - top) / (vh * 0.5)));
      apply(progress);
    };
    const onScroll = () => {
      // requestAnimationFrame batches scroll events so we update at most once per frame.
      if (frame === null) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [trigger, inView, viewRef]);

  return (
    <svg ref={viewRef} viewBox={viewBox} className={className} fill="none" aria-hidden="true" focusable="false">
      <path
        ref={pathRef}
        d={d}
        pathLength="1"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ strokeDasharray: 1, strokeDashoffset: 1 }}
      />
      {head && (
        <path
          ref={headRef}
          d={head}
          className="draw-head"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}
