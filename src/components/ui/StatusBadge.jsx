const STYLES = {
  past: { label: 'Shipped', className: 'bg-white text-ink' },
  current: { label: 'Now Shipping', className: 'bg-terracotta text-white' },
  upcoming: { label: 'Upcoming', className: 'bg-sage text-cream' },
};

/** Small pill showing whether a city box is past, current, or upcoming. */
export function StatusBadge({ status }) {
  const { label, className } = STYLES[status] ?? STYLES.upcoming;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold shadow-sm ${className}`}>
      {label}
    </span>
  );
}
