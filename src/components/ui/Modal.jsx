import { X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap.js';

/**
 * Accessible modal dialog shell.
 * - role="dialog" + aria-modal tell screen readers that the rest of the page is inactive
 * - Escape, the close button, or a backdrop click all close it
 * - Focus is trapped inside while it's open (see useFocusTrap)
 *
 * @param {object} props
 * @param {() => void} props.onClose
 * @param {string} props.labelledBy  id of the heading that names the dialog
 * @param {string} [props.describedBy]  id of text that describes the dialog
 * @param {React.ReactNode} props.children
 */
export function Modal({ onClose, labelledBy, describedBy, children }) {
  const panelRef = useFocusTrap(true, onClose);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      {/* Backdrop: clicking it closes the dialog. It's hidden from assistive tech because Escape and the close button cover that. */}
      <div className="absolute inset-0 animate-fade-in bg-ink/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className="relative max-h-[92vh] w-full max-w-2xl animate-pop-in overflow-y-auto rounded-t-3xl bg-cream shadow-2xl focus:outline-none sm:rounded-3xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 rounded-full bg-sand p-2 text-ink transition hover:bg-sand-dark"
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        {children}
      </div>
    </div>
  );
}
