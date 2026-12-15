import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Accessibility helper for dialogs and drawers. While `active` is true it:
 *   - moves focus into the container (first input if there is one, otherwise the container)
 *   - keeps Tab / Shift+Tab cycling inside the container (a "focus trap")
 *   - calls onClose when Escape is pressed
 *   - locks page scrolling behind the overlay
 *   - returns focus to the element that opened it once it closes
 *
 * @param {boolean} active  whether the trap is on
 * @param {() => void} onClose  called when the user presses Escape
 * @returns a ref to attach to the container element
 */
export function useFocusTrap(active, onClose) {
  const containerRef = useRef(null);

  // Keep the latest onClose in a ref, so the effect doesn't re-run when the parent re-renders.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!active) return undefined;

    const container = containerRef.current;
    const previouslyFocused = document.activeElement;

    const firstField = container?.querySelector('input, select, textarea');
    (firstField ?? container)?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !container) return;

      const focusable = Array.from(container.querySelectorAll(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && (document.activeElement === first || document.activeElement === container)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [active]);

  return containerRef;
}
